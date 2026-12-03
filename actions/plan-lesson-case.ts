// actions/plan-lesson-case.ts
//
// Конец урока тренажёра: СЕРВЕР решает, какой кейс (если вообще) положен, и
// выдаёт ключ нужной редкости. Тип этапа (сундук/мегасундук/мифический/экзамен)
// сервер считает сам по позиции и названию урока — клиент ничего не заявляет.
// Сам кейс открывается по ключу (actions/open-key-case.ts).

'use server';

import db from '@/db/drizzle';
import { t_hot_questions, t_lessonProgress } from '@/db/schema';
import { getAccessibleTLesson } from '@/lib/trainerAccess';
import { CASE_CLAIM_HOURS, MAX_HOT_KEYS_PER_DAY } from '@/lib/trainerLimits';
import { auth } from '@/lib/auth';
import { and, eq, sql } from 'drizzle-orm';
import { getStageFlags } from '@/lib/trainerStageFlags';
import { grantCaseKey, type GrantedKey } from '@/lib/caseKeys';
import { rollLessonCaseTier } from '@/lib/lessonCaseRoll';
import type { LessonCaseTier } from '@/lib/caseRewards';
import { advanceStorm, type StormState } from '@/lib/storm';
import { getSetBarData, isSetCourse } from '@/lib/setBar';
import { LESSON_CASE_TIER_ICON, LESSON_CASE_TIER_LABEL } from '@/lib/caseRewards';

// Подсказка про сет на экране итогов урока (в курсах с сетом).
export type SetFinishHint = { title: string; text: string; chest: string; chestLabel: string };

export type PlannedLessonCase = {
	key: GrantedKey | null;
	// «Штурм»: начался после этого урока / урок засчитан в штурм (lib/storm.ts)
	storm: StormState | null;
	// true — ключ выдан за STORM_GOAL уроков в штурме (мифический)
	stormMythic?: boolean;
	setHint?: SetFinishHint | null;
};

const EMPTY: PlannedLessonCase = { key: null, storm: null };
const today = () => new Date().toISOString().slice(0, 10);

export async function planLessonCase(t_lessonId: number): Promise<PlannedLessonCase> {
	const session = await auth();
	if (!session?.user?.id) return EMPTY;
	const userId = session.user.id;

	const lesson = await getAccessibleTLesson(userId, t_lessonId);
	if (!lesson) return EMPTY;
	// Кейс и «Штурм» — только за сохранённое прохождение урока и только один раз за каждое.
	const claimed = await db.execute(sql`
		UPDATE t_lesson_progress SET case_planned = true
		WHERE case_planned = false AND id = (
			SELECT id FROM t_lesson_progress
			WHERE user_id = ${userId} AND t_lesson_id = ${t_lessonId} AND training_pts > 0 AND case_planned = false
				AND date_done > now() - make_interval(hours => ${CASE_CLAIM_HOURS})
			ORDER BY id DESC LIMIT 1
		)
		RETURNING id
	`);
	if (!claimed.length) return EMPTY;
	const siblings = lesson.t_unit.t_lessons;
	const idx = Math.max(siblings.findIndex((l) => l.id === lesson.id), 0);
	const flags = getStageFlags(idx, siblings.length, lesson.title);
	const ref = `lesson:${t_lessonId}:${today()}`;

	// «Штурм» считаем за любой урок. 3 урока за 10 минут — гарантированный мифический, вместо обычного кейса.
	const storm = await advanceStorm(userId);
	if (storm?.mythicNow) {
		const key = await grantCaseKey(userId, 'mythic', 'storm', `storm:${today()}`);
		if (key) return { ...EMPTY, key, storm, stormMythic: true };
	}
	const base = { ...EMPTY, storm };

	// Фиксированные кейс-позиции карты скиллов.
	if (flags.isChest || flags.isMegaChest) {
		const tier: LessonCaseTier = flags.isMegaChest ? 'rare' : 'common';
		return { ...base, key: await grantCaseKey(userId, tier, 'stage', ref) };
	}
	// Босс-экзамен: за каждые 3 победы — редкий.
	if (flags.isExam) {
		const wins = await db.select({ n: sql<number>`count(*)::int` }).from(t_lessonProgress)
			.where(and(eq(t_lessonProgress.userId, userId), eq(t_lessonProgress.t_lessonId, t_lessonId), sql`${t_lessonProgress.trainingPts} > 0`));
		const n = wins[0]?.n ?? 0;
		if (n > 0 && n % 3 === 0) return { ...base, key: await grantCaseKey(userId, 'rare', 'exam', `${ref}:${n}`) };
		return base;
	}
	if (flags.isMythic) {
		// Мифический ключ за «мифическую контрольную» — один раз за всё время на ученика и урок. Раньше ссылка включала
		// дату (`lesson:id:день`), и ключ можно было получать каждый день снова и снова. Старые записи с датой тоже считаем.
		const mref = `lesson:${t_lessonId}`;
		const prev = await db.execute(sql`
			SELECT id, tier, used_at FROM case_keys
			WHERE user_id = ${userId} AND source = 'mythic-stage' AND (source_ref = ${mref} OR source_ref LIKE ${mref + ':%'})
			ORDER BY used_at IS NULL DESC, id LIMIT 1
		`);
		const row = prev[0] as { id: number | string; tier: string; used_at: unknown } | undefined;
		if (row) {
			// Не открытый ещё мифический ключ отдаём как есть; если уже был — повторное прохождение даёт обычный ключ
			// (раз в день на урок, общий дневной лимит ключей действует).
			if (!row.used_at) return { ...base, key: { keyId: Number(row.id), tier: row.tier as LessonCaseTier } };
			return { ...base, key: await grantCaseKey(userId, 'common', 'mythic-repeat', ref) };
		}
		return { ...base, key: await grantCaseKey(userId, 'mythic', 'mythic-stage', mref) };
	}

	const setCourse = isSetCourse(lesson.t_unit.t_course?.title);
	const tier = rollLessonCaseTier(!!storm?.counted);
	const key = tier ? await grantCaseKey(userId, tier, 'lesson', ref) : null;
	return {
		...base,
		key,
		setHint: setCourse ? await setFinishHint(userId, lesson.t_unit.t_course?.title) : null,
	};
}

async function setFinishHint(userId: string, courseTitle?: string | null): Promise<SetFinishHint | null> {
	const d = await getSetBarData(userId, courseTitle);
	if (!d) return null;
	const tier = LESSON_CASE_TIER_LABEL[d.tier].toLowerCase();
	const chest = LESSON_CASE_TIER_ICON[d.tier];
	const chestLabel = `${LESSON_CASE_TIER_LABEL[d.tier]} кейс`;
	if (d.step === 'none') return { title: 'Команданте накрыл сет!', text: `Три блюда — и ${tier} сундук. Жми полоску сета сверху`, chest, chestLabel };
	if (d.step === 'done') return d.caseClaimed ? null : { title: 'Сет съеден! 😋', text: `Забирай ${tier} сундук — он на полоске сета сверху`, chest, chestLabel };
	if (d.step === 'trainer') return { title: `Сет №${d.setNumber} ждёт`, text: `Закуска: «${d.trainerTitle ?? 'урок тренажёра'}» — и вперёд к ${d.tier === 'common' ? 'обычному' : d.tier === 'rare' ? 'редкому' : 'мифическому'} сундуку`, chest, chestLabel };
	if (d.step === 'trainer2') return { title: 'Закуска съедена! 🔥', text: `Основное — «${d.trainer2Title ?? 'урок тренажёра'}», и ${tier} сундук твой`, chest, chestLabel };
	const left = Math.max(0, d.tasksTotal - d.tasksDone);
	return { title: 'Закуска съедена! 🔥', text: `Основное — ${left} ${left === 1 ? 'задача' : left < 5 ? 'задачи' : 'задач'} задания №${d.taskNum}, и ${tier} сундук твой`, chest, chestLabel };
}

// Угадан «горячий вопрос» → ключ редкого кейса (не чаще раза на урок в день).
export async function grantHotQuestionKey(t_lessonId: number): Promise<GrantedKey | null> {
	const session = await auth();
	if (!session?.user?.id) return null;
	const userId = session.user.id;
	const lesson = await getAccessibleTLesson(userId, t_lessonId);
	if (!lesson) return null;
	// Горячий вопрос бывает только в темах, где он заведён, и только вместе с пройденным уроком.
	const hot = await db.query.t_hot_questions.findFirst({ where: eq(t_hot_questions.t_unitId, lesson.t_unitId), columns: { id: true } });
	if (!hot) return null;
	const rows = await db.execute(sql`
		SELECT
			EXISTS (SELECT 1 FROM t_lesson_progress WHERE user_id = ${userId} AND t_lesson_id = ${t_lessonId}
				AND training_pts > 0 AND date_done > now() - make_interval(hours => ${CASE_CLAIM_HOURS})) AS done,
			(SELECT count(*)::int FROM case_keys WHERE user_id = ${userId} AND source = 'hot'
				AND created_at >= date_trunc('day', now())) AS keys
	`);
	const check = rows[0] as unknown as { done: boolean; keys: number };
	if (!check.done || check.keys >= MAX_HOT_KEYS_PER_DAY) return null;
	return grantCaseKey(userId, 'rare', 'hot', `hot:${t_lessonId}:${today()}`);
}
