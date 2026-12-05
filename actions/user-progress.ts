'use server';

import { notifyUnveilReady } from '@/lib/hangar';
import db from '@/db/drizzle';
import { getCourseById, getUserProgress, getGangMembership } from '@/db/queries';
import { challengeProgress, challenges, t_challenges, t_lessonProgress, userProgress, gangMembers } from '@/db/schema';
import { getAccessibleTLesson } from '@/lib/trainerAccess';
import {
	BOSS_EXAM_QUESTIONS, EXTRA_QUESTIONS_MARGIN, MAX_LESSONS_PER_10_MIN, MAX_LESSONS_PER_DAY,
	SAME_LESSON_MIN_GAP_SEC, TRAINER_LESSON_TRAINING_PTS,
} from '@/lib/trainerLimits';
import { auth } from '@/lib/auth';
// import { auth, currentUser } from '@clerk/nextjs/server';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { linkVisitorToUser, logVisitorEvent, readAttribution } from '@/lib/attribution';
import { xpForAmount, getLevelUpInfo } from '@/lib/xp';
import { grantLevelCaseKeys } from '@/lib/levelCase';
import { grantWalkStars } from '@/lib/walkStarsServer'
import { WALK_STARS } from '@/lib/walkStars'
import { growWornTrophy } from '@/lib/trophyServer';
import { recalculateAchievements } from './check-achievements';
import { syncAchievements, syncInviterOf, unlockAchievements } from '@/lib/achievements';
import { bumpCourseStreak } from '@/lib/streak';
import { REFERRAL_COOKIE } from '@/lib/referral';
import { grantReferralChainRewards, type ReferralWelcomeGift } from '@/lib/referralRewards';
import { ALL_TRACK_LESSONS } from '@/lib/trialTracks';
import { pickGuestNickname } from '@/lib/nickname';
import { newAvatarUrl } from '@/lib/avatar';
import { getEgeGain, type EgeGain } from '@/lib/egeMap';
import { notifyParentsEgeGain } from '@/lib/parentNotify';

const POINTS_TO_REFILL = 10

export const upsertUserProgress = async (courseId: number) => {
	
	const session = await auth();  
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}	
	const userId = session.user.id;


	


	if (!userId) {
		throw new Error('Вы не авторизированны!');
	}

	const course = await getCourseById(courseId);

	if (!course) {
		throw new Error('Курс не найден!');
	}

	// TODO: once units and lessons are added
	// if (!course.units.length || !course.units[0].lessons.length) throw new Error('Курс пуст!');

	const existingUserProgress = await getUserProgress();

	if (existingUserProgress) {
		// Имя и аватар — то, что пользователь сам задал в /account, при
		// смене курса их трогать нельзя (иначе слетает кастомизация).
		await db.update(userProgress).set({
			activeCourseId: courseId,
		}). where(eq(userProgress.userId, userId))

		revalidatePath('/courses');
		revalidatePath('/learn');
		redirect('/learn');
	}

	// Реферальная атрибуция (Фаза 2, 2026-09-29) — cookie ставится
	// components/referral-catcher.tsx при заходе по ?ref=<userId>
	// (lib/referral.ts). Читаем ДО инсерта, т.к. это гарантированно первая
	// когда-либо запись userProgress для userId (existingUserProgress
	// проверен выше) — единственный правильный момент атрибуции.
	const cookieStore = cookies();
	const referredBy = cookieStore.get(REFERRAL_COOKIE)?.value || null;
	// Антифрод — сам себя не реферишь (тот же userId по какой-то причине).
	const invitedByUserId = referredBy && referredBy !== userId ? referredBy : null;
	const attribution = readAttribution();

	await db.insert(userProgress).values({
		userId,
		activeCourseId: courseId,
		// Новому ученику сразу придумываем весёлый позывной и персонажа-аватарку
		// (раньше имя бралось из входа — у входа по звонку это просто номер
		// телефона). Поменять имя бесплатно, аватарку за монеты — в /account.
		userName: pickGuestNickname(),
		userImageSrc: newAvatarUrl(),
		invitedByUserId,
		visitorId: attribution.visitorId,
		utmSource: attribution.touch?.source ?? null,
		utmMedium: attribution.touch?.medium ?? null,
		utmCampaign: attribution.touch?.campaign ?? null,
		utmContent: attribution.touch?.content ?? null,
		landing: attribution.touch?.landing ?? null,
	});

	// Связь «гость → аккаунт»: события и лиды этого браузера теперь принадлежат ученику (lib/attribution.ts).
	if (attribution.visitorId) {
		await linkVisitorToUser(attribution.visitorId, userId).catch(() => {});
		await logVisitorEvent(attribution.visitorId, 'register', { userId, touch: attribution.touch }).catch(() => {});
	}

	if (invitedByUserId) {
		cookieStore.delete(REFERRAL_COOKIE);

		// Пицца по приглашению теперь НЕ при регистрации, а когда новичок пройдёт
		// 3 разбора электродинамики (lib/referralRewards.ts, вызывается из
		// upsertTrainerLessonProgress ниже) — и ему, и вверх по ветке.

		// Банды (Фаза 3, MVP, 2026-09-29) — та же ссылка/cookie удваивается
		// как приглашение в банду, ЕСЛИ у реферера роль leader/kapo. Обычный
		// участник (role='member') или человек без банды по той же ссылке
		// даёт только персональный бонус выше — вступления не происходит
		// вовсе, никакой отдельной проверки прав не нужно.
		const referrerMembership = await getGangMembership(invitedByUserId);
		if (referrerMembership && (referrerMembership.role === 'leader' || referrerMembership.role === 'kapo')) {
			await db.insert(gangMembers).values({
				gangId: referrerMembership.gangId,
				userId,
				role: 'member',
			}).onConflictDoNothing();
		}
	}

	// Ачивки: «Привет, мир» + (если пришёл по ссылке) приглашающему — «Агитатор».
	await unlockAchievements(userId, ['hello_world'], { seen: false }).catch(() => {});
	if (invitedByUserId) await syncAchievements(invitedByUserId).catch(() => {});

	revalidatePath('/courses');
	revalidatePath('/learn');
	redirect('/learn');
};




export const upsertUserName = async (nickName: string) => {
	const session = await auth();  
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}	
	const userId = session.user.id;


	const existingUserProgress = await getUserProgress();

	if (existingUserProgress) {
		await db.update(userProgress).set({
			userName: nickName || session.user.name || 'Ученик',
		}). where(eq(userProgress.userId, userId))

		revalidatePath('/courses');
		revalidatePath('/learn');
		redirect('/leaderboard');
	}

	revalidatePath('/courses');
	revalidatePath('/learn');
	redirect('/leaderboard');
};



export const upsertIsOnMeme = async (isOnMeme: number) => {
	const session = await auth();  
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}	
	const userId = session.user.id;

	const existingUserProgress = await getUserProgress();

	if (existingUserProgress) {
		await db.update(userProgress).set({
			isOnMeme: isOnMeme,
		}). where(eq(userProgress.userId, userId))
		
		revalidatePath('/courses');
		revalidatePath('/learn');
		redirect('/leaderboard');
	}

	revalidatePath('/courses');
	revalidatePath('/learn');
	redirect('/leaderboard');
};







export const upsertUserAvatar = async (userImgSrc: string) => {
	const session = await auth();  
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}	
	const userId = session.user.id;

	const existingUserProgress = await getUserProgress();

	if (existingUserProgress) {
		await db.update(userProgress).set({
			userImageSrc: userImgSrc || 'cats/cat1.jpg',
		}). where(eq(userProgress.userId, userId))
		
		revalidatePath('/courses');
		revalidatePath('/learn');
		redirect('/leaderboard');
	}

	revalidatePath('/courses');
	revalidatePath('/learn');
	redirect('/leaderboard');
};








export const reduceHearts = async (challengeId: number)=>{
	const session = await auth();  
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}	
	const userId = session.user.id;

	const currentUserProgress = await getUserProgress()
	// TODO:

	const challenge = await db.query.challenges.findFirst({
		where: eq(challenges.id, challengeId)
	})

	if (!challenge) {
		throw new Error("Задание не найдено!")
	}

	const lessonId = challenge.lessonId

	const existingChallengeProgress = await db.query.challengeProgress.findFirst({
		where: and(
			eq(challengeProgress.userId, userId),
			eq(challengeProgress.challengeId, challengeId),
		),
	})

	const isPractice = !!existingChallengeProgress

	if (isPractice) {
		return {error: 'practice'}
	}

	if (!currentUserProgress){
		throw new Error("Прогресс не найден! Хау дид ю ивен гет ту зис поинт?")
	}

	// TODO:

	if (currentUserProgress.hearts === 0) {
		return { error: "hearts"}
	}

	await db.update(userProgress).set({
		hearts: Math.max(currentUserProgress.hearts - 1, 0),
	}). where(eq(userProgress.userId, userId))

	revalidatePath("/shop")
	revalidatePath("/learn")
	revalidatePath("/progress")
	revalidatePath("/leaderboard")
	revalidatePath(`/lesson.${lessonId}`)
}

export const refillHearts = async () => {
	const currentUserProgress = await getUserProgress()

	if (!currentUserProgress) {
		throw new Error("Прогресс не найден!")
	}

	if (currentUserProgress.hearts === 5) {
		throw new Error('У вас уже максимальное количество жизней')
	}

	if (currentUserProgress.points < POINTS_TO_REFILL) {
		throw new Error("Не хватает очков!")
	}

	await db.update(userProgress).set({
		hearts: 5,
		// hearts: 500,
		points: currentUserProgress.points - POINTS_TO_REFILL
	}).where(eq(userProgress.userId, currentUserProgress.userId))
	revalidatePath('/shop')
	revalidatePath('/learn')
	revalidatePath('/progress')
	revalidatePath('/leaderboard')
}




// Целое число в пределах [0, max]; всё прочее (NaN, дроби, минусы) приводится к допустимому.
const clampInt = (value: unknown, max: number) => {
	const n = Math.floor(Number(value));
	return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
};

export const upsertTrainerLessonProgress = async (
	t_lessonId: number,
	doneRightPercent: number,
	clientTrainingPts: number,
	clientDoneRight: number,
	clientDoneWrong: number,
	stage?: number | null,
) => {

	const session = await auth();
	// Проверяем авторизацию
	if (!session?.user?.id) {
	  throw new Error('Вы не авторизованы!');
	}
	const userId = session.user.id;

	// Присланное клиентом проверяем: урок должен существовать и быть открыт ученику,
	// а числа — не больше того, что урок реально может дать (lib/trainerLimits.ts).
	const lesson = await getAccessibleTLesson(userId, t_lessonId);
	if (!lesson) {
		throw new Error('Урок недоступен!');
	}
	const [{ n: challengeCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(t_challenges)
		.where(eq(t_challenges.t_lessonId, t_lessonId));
	const maxQuestions = Math.max(challengeCount, BOSS_EXAM_QUESTIONS) + EXTRA_QUESTIONS_MARGIN;
	const doneRight = clampInt(clientDoneRight, maxQuestions);
	const doneWrong = clampInt(clientDoneWrong, maxQuestions - doneRight);
	const requestedPts = clampInt(clientTrainingPts, TRAINER_LESSON_TRAINING_PTS);

	// Лимит частоты. Блокировка по ученику — чтобы пачка одновременных вызовов не проскочила проверку.
	const saved = await db.transaction(async (tx) => {
		await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${'t-lesson:' + userId}))`);
		const rows = await tx.execute(sql`
			SELECT count(*)::int AS day,
				count(*) FILTER (WHERE date_done > now() - interval '10 minutes')::int AS recent,
				count(*) FILTER (WHERE t_lesson_id = ${t_lessonId} AND training_pts > 0
					AND date_done > now() - make_interval(secs => ${SAME_LESSON_MIN_GAP_SEC}))::int AS same
			FROM t_lesson_progress
			WHERE user_id = ${userId} AND date_done > now() - interval '24 hours'
		`);
		const used = rows[0] as unknown as { day: number; recent: number; same: number };
		if (used.same > 0 || used.recent >= MAX_LESSONS_PER_10_MIN || used.day >= MAX_LESSONS_PER_DAY) return false;
		await tx.insert(t_lessonProgress).values({
			userId,
			t_lessonId,
			doneRightPercent: clampInt(doneRightPercent, 100),
			trainingPts: requestedPts,
			doneRight,
			doneWrong,
			stage: Number.isInteger(stage) ? clampInt(stage, 1000) : null,
		});
		return true;
	});
	// Слишком часто — ничего не записываем и не начисляем.
	const trainingPts = saved ? requestedPts : 0;

	// trainingPts>0 — только настоящее завершение основного прохода (см.
	// вызовы в TQUIZ.tsx: сбросы/ранние выходы шлют 0, чтобы не давать
	// опыт за незавершённую попытку). userProgress здесь раньше вообще не
	// трогалась — очки/гемы за тренажёр не начислялись никогда, только
	// XP теперь делает это первым.
	let leveledUp = false;
	let newLevel: number | undefined;
	let levelUpGems = 0;
	let levelsGained = 0;
	let streakExtended = false;
    let streakFrozenDays = 0;
	let newStreak: number | undefined;
	let referralGift: ReferralWelcomeGift | null = null;
	let unveilReady: { num: number; title: string }[] = [];

	if (trainingPts > 0) {
		const earnedXp = xpForAmount(trainingPts);
		const currentUserProgress = await db.query.userProgress.findFirst({
			where: eq(userProgress.userId, userId),
		});
		const xpBefore = currentUserProgress?.xp ?? 0;
		const levelUpInfo = getLevelUpInfo(xpBefore, xpBefore + earnedXp);
		leveledUp = levelUpInfo.leveledUp;
		newLevel = levelUpInfo.newLevel;
		levelUpGems = levelUpInfo.gemsAwarded;
		levelsGained = levelUpInfo.levelsGained;
		await grantLevelCaseKeys(userId, levelUpInfo.newLevel, levelUpInfo.levelsGained);

		await db.update(userProgress)
			.set({
				xp: sql`${userProgress.xp} + ${earnedXp}`,
				gems: sql`${userProgress.gems} + ${levelUpGems}`,
			})
			.where(eq(userProgress.userId, userId));

		// Первое прохождение разбора: добираем звёзды, не начисленные по ходу (короткий разбор, обрыв связи).
		await db.execute(sql`SELECT count(*)::int AS n FROM t_lesson_progress WHERE user_id = ${userId} AND t_lesson_id = ${t_lessonId} AND training_pts > 0`)
			.then((r) => (Number((r as unknown as { n: number }[])[0]?.n) === 1 ? grantWalkStars(userId, t_lessonId, WALK_STARS.length, false) : 0))
			.catch((e) => console.error('[walk-stars] top-up failed', e))

		// трофей, стоящий рядом с гусём, растёт от пройденных уроков
		await growWornTrophy(userId).catch((e) => console.error('[trophies] growth failed', e));

		// "Ударный режим" — по решению пользователя урок тренажёра
		// продлевает ТОТ ЖЕ курсовый стрик, что и задачи в задачнике
		// (см. lib/streak.ts, actions/challenge-progress.ts) — не
		// отдельный тренажёрный стрик. Привязанного курса может не быть
		// (t_courses.courseId nullable, см. db/schema.ts) — тогда просто
		// нечего продлевать, тихо пропускаем.
		const linkedCourseId = lesson.t_unit.t_course?.courseId;
		if (linkedCourseId) {
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const streakResult = await bumpCourseStreak(userId, linkedCourseId, today);
			streakExtended = streakResult.extended;
            streakFrozenDays = streakResult.frozenDays;
			newStreak = streakResult.streak;
		}

		// Приглашённый прошёл все 3 разбора электродинамики — раздаём пиццу ему
		// и вверх по ветке (один раз).
		if (ALL_TRACK_LESSONS.includes(t_lessonId)) {
			referralGift = await grantReferralChainRewards(userId).catch(() => null);
		}

		// Тема начата — в ангаре можно снять брезент: скажем об этом на финальном экране урока
		unveilReady = await notifyUnveilReady(userId, t_lessonId).catch(() => []);
	}

	revalidatePath('/trainer');
	revalidatePath('/achievements');
	// revalidatePath('/learn');
	// redirect('/trainer');

	const newAchievements = await recalculateAchievements(userId);
	// Новые ачивки (Steam-стиль): считаем по данным; тост подхватит клиент (fetchUnseenAchievements).
	if (trainingPts > 0) {
		await syncAchievements(userId).catch(() => {});
		await syncInviterOf(userId).catch(() => {});
	}

	// Сколько раз пройден урок (завершённых основных проходов) — для
	// бесконечного босс-экзамена: счётчик побед и редкий сундук за каждые 3.
	const winsRows = await db.select({ n: sql<number>`count(*)::int` }).from(t_lessonProgress)
		.where(and(eq(t_lessonProgress.userId, userId), eq(t_lessonProgress.t_lessonId, t_lessonId), sql`${t_lessonProgress.trainingPts} > 0`));
	const bossWins = winsRows[0]?.n ?? 0;

	// «+N к прогнозу ЕГЭ» — только за ПЕРВОЕ прохождение урока (повтор освоенность не меняет).
	let egeGain: EgeGain | null = null;
	if (trainingPts > 0 && bossWins === 1) {
		egeGain = await getEgeGain(userId, 't_unit', lesson.t_unitId).catch(() => null);
		void notifyParentsEgeGain(userId, egeGain).catch(() => null);
	}

	return { leveledUp, newLevel, levelUpGems, levelsGained, newAchievements, streakExtended, streakFrozenDays, newStreak, bossWins, referralGift, egeGain, unveilReady };
};



































// 'use server';

// import db from '@/db/drizzle';
// import { getCourseById, getUserProgress } from '@/db/queries';
// import { challengeProgress, challenges, t_lessonProgress, userProgress } from '@/db/schema';
// import { auth, currentUser } from '@clerk/nextjs/server';
// import { and, eq } from 'drizzle-orm';
// import { revalidatePath } from 'next/cache';
// import { redirect } from 'next/navigation';

// const POINTS_TO_REFILL = 10

// export const upsertUserProgress = async (courseId: number) => {
// 	const { userId } = await auth();
// 	const user = await currentUser();

	

// 	if (!userId || !user) {
// 		throw new Error('Вы не авторизированны!');
// 	}

// 	const course = await getCourseById(courseId);

// 	if (!course) {
// 		throw new Error('Курс не найден!');
// 	}

// 	// TODO: once units and lessons are added
// 	// if (!course.units.length || !course.units[0].lessons.length) throw new Error('Курс пуст!');

// 	const existingUserProgress = await getUserProgress();

// 	if (existingUserProgress) {
// 		await db.update(userProgress).set({
// 			activeCourseId: courseId,
// 			userName: user.firstName || 'User',
// 			userImageSrc: user.imageUrl || '/mascot.svg',
// 		}). where(eq(userProgress.userId, userId))
		
// 		revalidatePath('/courses');
// 		revalidatePath('/learn');
// 		redirect('/learn');
// 	}

// 	await db.insert(userProgress).values({
// 		userId,
// 		activeCourseId: courseId,
// 		userName: user.firstName || 'User',
// 		userImageSrc: user.imageUrl || '/mascot.svg',
// 	});

// 	revalidatePath('/courses');
// 	revalidatePath('/learn');
// 	redirect('/learn');
// };




// export const upsertUserName = async (nickName: string) => {
// 	const { userId } = await auth();
// 	const user = await currentUser();

// 	if (!userId || !user) {
// 		throw new Error('Вы не авторизированны!');
// 	}

// 	const existingUserProgress = await getUserProgress();

// 	if (existingUserProgress) {
// 		await db.update(userProgress).set({
// 			userName: nickName || user.firstName || 'User',
// 		}). where(eq(userProgress.userId, userId))
		
// 		revalidatePath('/courses');
// 		revalidatePath('/learn');
// 		redirect('/leaderboard');
// 	}

// 	revalidatePath('/courses');
// 	revalidatePath('/learn');
// 	redirect('/leaderboard');
// };



// export const upsertIsOnMeme = async (isOnMeme: number) => {
// 	const { userId } = await auth();
// 	const user = await currentUser();

// 	if (!userId || !user) {
// 		throw new Error('Вы не авторизированны!');
// 	}

// 	const existingUserProgress = await getUserProgress();

// 	if (existingUserProgress) {
// 		await db.update(userProgress).set({
// 			isOnMeme: isOnMeme,
// 		}). where(eq(userProgress.userId, userId))
		
// 		revalidatePath('/courses');
// 		revalidatePath('/learn');
// 		redirect('/leaderboard');
// 	}

// 	revalidatePath('/courses');
// 	revalidatePath('/learn');
// 	redirect('/leaderboard');
// };







// export const upsertUserAvatar = async (userImgSrc: string) => {
// 	const { userId } = await auth();
// 	const user = await currentUser();

// 	if (!userId || !user) {
// 		throw new Error('Вы не авторизированны!');
// 	}

// 	const existingUserProgress = await getUserProgress();

// 	if (existingUserProgress) {
// 		await db.update(userProgress).set({
// 			userImageSrc: userImgSrc || 'cats/cat1.jpg',
// 		}). where(eq(userProgress.userId, userId))
		
// 		revalidatePath('/courses');
// 		revalidatePath('/learn');
// 		redirect('/leaderboard');
// 	}

// 	revalidatePath('/courses');
// 	revalidatePath('/learn');
// 	redirect('/leaderboard');
// };








// export const reduceHearts = async (challengeId: number)=>{
// 	const {userId} = await auth()
// 	if (!userId){
// 		throw new Error("Вы не авторизованы!")
// 	}

// 	const currentUserProgress = await getUserProgress()
// 	// TODO:

// 	const challenge = await db.query.challenges.findFirst({
// 		where: eq(challenges.id, challengeId)
// 	})

// 	if (!challenge) {
// 		throw new Error("Задание не найдено!")
// 	}

// 	const lessonId = challenge.lessonId

// 	const existingChallengeProgress = await db.query.challengeProgress.findFirst({
// 		where: and(
// 			eq(challengeProgress.userId, userId),
// 			eq(challengeProgress.challengeId, challengeId),
// 		),
// 	})

// 	const isPractice = !!existingChallengeProgress

// 	if (isPractice) {
// 		return {error: 'practice'}
// 	}

// 	if (!currentUserProgress){
// 		throw new Error("Прогресс не найден! Хау дид ю ивен гет ту зис поинт?")
// 	}

// 	// TODO:

// 	if (currentUserProgress.hearts === 0) {
// 		return { error: "hearts"}
// 	}

// 	await db.update(userProgress).set({
// 		hearts: Math.max(currentUserProgress.hearts - 1, 0),
// 	}). where(eq(userProgress.userId, userId))

// 	revalidatePath("/shop")
// 	revalidatePath("/learn")
// 	revalidatePath("/progress")
// 	revalidatePath("/leaderboard")
// 	revalidatePath(`/lesson.${lessonId}`)
// }

// export const refillHearts = async () => {
// 	const currentUserProgress = await getUserProgress()

// 	if (!currentUserProgress) {
// 		throw new Error("Прогресс не найден!")
// 	}

// 	if (currentUserProgress.hearts === 5) {
// 		throw new Error('У вас уже максимальное количество жизней')
// 	}

// 	if (currentUserProgress.points < POINTS_TO_REFILL) {
// 		throw new Error("Не хватает очков!")
// 	}

// 	await db.update(userProgress).set({
// 		hearts: 5,
// 		// hearts: 500,
// 		points: currentUserProgress.points - POINTS_TO_REFILL
// 	}).where(eq(userProgress.userId, currentUserProgress.userId))
// 	revalidatePath('/shop')
// 	revalidatePath('/learn')
// 	revalidatePath('/progress')
// 	revalidatePath('/leaderboard')
// }




// export const upsertTrainerLessonProgress = async (
// 	t_lessonId: number, 
// 	doneRightPercent: number, 
// 	trainingPts: number,
// 	doneRight: number,
// 	doneWrong: number,
// ) => {

// 	const { userId } = await auth();
// 	const user = await currentUser();

// 	if (!userId || !user) {
// 		throw new Error('Вы не авторизированны!');
// 	}


// 	await db.insert(t_lessonProgress).values({
// 		userId: userId,
// 		t_lessonId: t_lessonId,
// 		doneRightPercent: doneRightPercent,
// 		trainingPts: trainingPts,
// 		doneRight: doneRight,
// 		doneWrong: doneWrong,
// 	});


// 	revalidatePath('/trainer');
// 	// revalidatePath('/learn');
// 	// redirect('/trainer');
	
// };