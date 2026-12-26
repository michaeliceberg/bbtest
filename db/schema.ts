// db/schema.ts

import { relations } from 'drizzle-orm';
import { boolean, date, integer, json, jsonb, pgEnum, pgTable, primaryKey, real, serial, text, timestamp, unique } from 'drizzle-orm/pg-core';

// ===== TYPES =====

export interface progressType {
	[index_progress: number]: {
		date: string;
		hw: number[];
		selfDoneRight: number;
		selfDoneWrong: number;
		dateReady: string;
		hearts: number;
		pts: number;
		gems: number;
	};
}[]

export interface SuperType {
	[index_super: number]: {
		course: string;
		progress: progressType;
	};
}[]

// ===== ENUMS =====

// INSERT/SCROLL — только рендер-типы для M_ASC (как уже ASSIST/CONNECT),
// INSERT/SCROLL раньше были чисто рендер-выбором для M_ASC (никогда не
// писались в БД как отдельный type) — теперь их тоже можно сохранить
// напрямую (см. CLAUDE.md "Явный выбор рендер-типа для M_ASC-подобных
// задач"), поэтому оба добавлены в реальный Postgres-enum ниже.
// "HOT" — "горячий вопрос" (см. CLAUDE.md): чисто клиентский render-тип,
// как раньше были INSERT/SCROLL до того, как их закрепили в Postgres-enum
// (см. историю в CLAUDE.md) — задачи с этим типом никогда не читаются из
// t_challenges.type, а собираются на лету в page.tsx из отдельной таблицы
// t_hot_questions, поэтому миграция самого pgEnum "type" тут не нужна.
export type allTypesCT = "M_ASC" | "SELECT" | "ASSIST" | "CONNECT" | "SLIDER" | "CONSTRUCT" | "WORKBOOK" | "R ASSIST" | "R CONNECT" | "R SLIDER" | "GEOSIN" | "RUSSIANDICTANT" | "SWIPE" | "KEYBOARD" | "INSERT" | "SCROLL" | "HOT" | "CHECK" | "PICMATCH" | "MULTISTEP" | "SPEED" | "FRACTRICK" | "DIAGRAM" | "TRIGTABLE" | "UNITCIRCLE" | "VIETA" | "SINWALK" | "LOGWALK" | "LOGDEFWALK" | "LOGSUBWALK" | "LOGPOWWALK" | "LOGSWAPWALK" | "LOGDIVWALK" | "LOGCOMBOWALK" | "LOGFLIPWALK" | "FARADAYWALK" | "DIRWALK" | "LENZWALK" | "SINCOSDEFWALK" | "LEGFINDWALK" | "HYPFINDWALK" | "SIMWALK" | "TRIGSCWALK" | "TRIGTGWALK" | "TRIGCIRCWALK" | "REDFORMWALK" | "TTPWALK" | "STEREOWALK" | "TRIGANSWALK" | "VIETAWALK" | "CIRCLEWALK" | "AREA6WALK" | "POWWALK" | "SECTWALK" | "PROPWALK" | "LINEWALK" | "MENELAUSWALK" | "SCENEWALK";

export const challengesEnum = pgEnum("type", [
	"M_ASC", "SELECT", "ASSIST", "CONNECT", "SLIDER", "CONSTRUCT", "WORKBOOK",
	"R ASSIST", "R CONNECT", "R SLIDER", "GEOSIN", "RUSSIANDICTANT", "SWIPE", "KEYBOARD",
	"INSERT", "SCROLL", "CHECK", "PICMATCH", "MULTISTEP", "SPEED", "FRACTRICK", "DIAGRAM", "SCENEWALK"
]);


// export const challengesEnum = pgEnum("type");

export const t_challengesEnum = pgEnum("type", [
	"M_ASC", "SELECT", "ASSIST", "CONNECT", "SLIDER", "CONSTRUCT", "WORKBOOK",
	"R ASSIST", "R CONNECT", "R SLIDER", "GEOSIN", "RUSSIANDICTANT", "SWIPE", "KEYBOARD",
	"INSERT", "SCROLL", "CHECK", "PICMATCH", "MULTISTEP", "SPEED", "FRACTRICK", "DIAGRAM", "TRIGTABLE", "UNITCIRCLE", "VIETA", "SINWALK", "LOGWALK", "LOGDEFWALK", "LOGSUBWALK", "LOGPOWWALK", "LOGSWAPWALK", "LOGDIVWALK", "LOGCOMBOWALK", "LOGFLIPWALK", "FARADAYWALK", "DIRWALK", "LENZWALK", "SINCOSDEFWALK", "LEGFINDWALK", "HYPFINDWALK", "SIMWALK", "TRIGSCWALK", "TRIGTGWALK", "TRIGCIRCWALK", "REDFORMWALK", "TTPWALK", "STEREOWALK", "TRIGANSWALK", "VIETAWALK", "CIRCLEWALK", "AREA6WALK", "POWWALK", "SECTWALK", "PROPWALK", "LINEWALK", "MENELAUSWALK", "SCENEWALK"
]);

// ===== COURSES =====

export const courses = pgTable('courses', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	imageSrc: text('image_src').notNull(),
});

// ===== USER PROGRESS (глобальный) =====

export const userProgress = pgTable('user_progress', {
	userId: text('user_id').primaryKey(),
	userName: text('user_name').notNull().default('User'),
	// Цель на ЕГЭ (тестовый балл), выбранная на экране «Мой путь»; null — ещё не выбрана.
	egeTarget: integer('ege_target'),
	// Баллометр: откалиброванная дата цели и программа (сетов в неделю)
	ballometerGoalDate: timestamp('ballometer_goal_date'),
	ballometerSetsWeek: integer('ballometer_sets_week'),
	// Вуз-цель (id из lib/vuzList.ts) — табличка на вершине «Башни ЕГЭ».
	targetVuz: text('target_vuz'),
	// Котик в ангаре (components/hangar-cat.tsx): 0 — нет, 1 — мяукает у входа (после первой задачи задачника), 2 — живёт на картонке.
	catStage: integer('cat_stage').notNull().default(0),
	catFridgeFixed: boolean('cat_fridge_fixed').notNull().default(false), // холодильник котика починен (999 монет)
	catName: text('cat_name'),
	// еда котика в холодильнике (lib/catFood.ts), сколько штук куплено
	catMilk: integer('cat_milk').notNull().default(0),
	catSausage: integer('cat_sausage').notNull().default(0),
	catSourcream: integer('cat_sourcream').notNull().default(0),
	catFish: integer('cat_fish').notNull().default(0),
	// кормление котика (actions/cat.ts feedCat): день последнего кормления по Москве, серия дней подряд и лучшая серия
	catFedDate: date('cat_fed_date'),
	// Когда кормили последний раз (сытость над котиком убывает за сутки; lib/catMice.ts)
	catFedAt: timestamp('cat_fed_at', { withTimezone: true }),
	catFeedStreak: integer('cat_feed_streak').notNull().default(0),
	catFeedBest: integer('cat_feed_best').notNull().default(0),
	// Зелья толстости, выпитые котиком (actions/cat.ts buyFatPotion): размер котика и место в рейтинге (lib/catFood.ts)
	catFat: integer('cat_fat').notNull().default(0),
	userImageSrc: text('user_image_src').notNull().default('/mascot.svg'),
	// день (по Москве), когда в последний раз собран урожай с трофея (actions/trophies.ts)
	trophyHarvestDate: date('trophy_harvest_date'),
	// «Приём на должность дворника» пройден (components/janitor-hire.tsx); null — покажем при входе
	janitorHiredAt: timestamp('janitor_hired_at'),
	activeCourseId: integer('active_course_id').references(() => courses.id, { onDelete: 'cascade' }),
	hearts: integer('hearts').notNull().default(100), // жизни задачника, максимум MAX_LIVES (lib/lives.ts)
	heartsRefillDay: date('hearts_refill_day'), // день (по Москве) последнего утреннего пополнения (lib/livesRefill.ts)
	points: integer('points').notNull().default(0),
	gems: integer('gems').notNull().default(0), // 👈 ДОБАВЛЕНО глобальные гемы
	// Заморозки серии (как в Duolingo): покупаются за гемы (lib/streakFreeze.ts), тратятся сами, если пропущен день.
	streakFreezes: integer('streak_freezes').notNull().default(0),
	// Опыт (XP) для системы уровней — в отличие от points/gems НИКОГДА не
	// тратится (не валюта, а кумулятивный счётчик прогресса), поэтому не
	// может просто переиспользовать поле points. Начисляется 1:1 (см.
	// XP_MULTIPLIER в lib/xp.ts) за верные ответы в курсах, завершение
	// уроков тренажёра и получение наград за достижения — общий множитель
	// в одном месте, чтобы позже можно было подкрутить баланс разом.
	// Уровень выводится из xp на лету (см. getLevelInfo), не хранится
	// отдельным полем.
	xp: integer('xp').notNull().default(0),
	// Кусочки пиццы из кейсов тренажёра (components/CaseReel.tsx) — общий
	// счётчик на пользователя, 0-8 (MAX_PIZZA_SLICES в lib/caseRewards.ts).
	// Собрал все 8 — открывается право заказать настоящую пиццу (сама
	// логика заказа — отдельная, ещё не реализованная фича). Выпадение
	// сверх 8 конвертируется в бонусные монеты (см. actions/open-case.ts),
	// чтобы "лишний" дроп не пропадал зря.
	pizzaSlices: integer('pizza_slices').notNull().default(0),
	// Короткий код приглашения (ggege.ru/i/КОД) — вместо userId (там телефон)
	// в ссылках. И позывной ученика для приглашений. Оба заводятся лениво,
	// см. lib/invite.ts.
	inviteCode: text('invite_code').unique(),
	nickname: text('nickname'),
	isAdmin: integer('is_admin').notNull().default(0),
	classId: integer('class_id').references(() => classes.id, { onDelete: 'cascade' }),
	isOnMeme: integer('is_on_meme').notNull().default(1),
	
	// @deprecated - используй userDailyStats и userCourseProgress вместо этого
	courseProgress: json('course_progress').$type<SuperType>().notNull().default([
		{
			course: "book1",
			progress: [{
				date: "date1",
				hw: [10, 0, 0],
				selfDoneRight: 0,
				selfDoneWrong: 0,
				dateReady: "",
				hearts: 0,
				pts: 0,
				gems: 0,
			}]
		}
	]),
	// "Ударный час" — цепочка подряд завершённых уроков тренажёра БЕЗ
	// остановки (см. actions/roll-lesson-case.ts, CHAIN_WINDOW_MS) и с
	// ограниченным числом ошибок суммарно по всей цепочке — по прямой
	// просьбе пользователя: дошёл до 3/4/5 уроков подряд с ≤2 ошибками —
	// гарантированный mythic-кейс на каждом из этих рубежей. Сбрасывается
	// (count=1, mistakes=текущий урок), если пауза между завершениями
	// уроков превышает окно, ИЛИ накопленные ошибки уже не позволяют
	// пройти следующий рубеж (мistakes только растут, специальный сброс
	// по превышению не нужен — недостижимый рубеж просто никогда не
	// сработает, см. комментарий в actions/roll-lesson-case.ts).
	trainerChainCount: integer('trainer_chain_count').notNull().default(0),
	trainerChainMistakes: integer('trainer_chain_mistakes').notNull().default(0),
	trainerChainLastAt: timestamp('trainer_chain_last_at'),
	// Самый высокий рубеж (3/4/5), уже выдавший гарантированный mythic
	// ВНУТРИ текущей цепочки — не даёт повторно награждать за тот же
	// рубеж, если пользователь продолжает цепочку дальше без начала новой.
	trainerChainMilestone: integer('trainer_chain_milestone').notNull().default(0),
	// «Штурм» (lib/storm.ts): горячие 10 минут раз в день со случайным шансом после урока.
	// storm_until — конец штурма, storm_lessons — уроков за штурм, storm_day — день последнего штурма (МСК),
	// storm_rewarded — мифический кейс за 3 урока уже выдан. Создано прямым SQL.
	stormUntil: timestamp('storm_until', { withTimezone: true }),
	stormLessons: integer('storm_lessons').notNull().default(0),
	stormDay: text('storm_day'),
	stormRewarded: boolean('storm_rewarded').notNull().default(false),
	// Бейдж-галочка "амбассадор" — реальные ученики-евангелисты, продвигающие
	// приложение среди одноклассников (по прямой договорённости с
	// пользователем). Выдаётся вручную точечным SQL, автоматики нет.
	isAmbassador: boolean('is_ambassador').notNull().default(false),
	// Подписка PRO активна до этой даты (null — нет подписки). Выдаёт оплата (ЮKassa) или админ вручную.
	proUntil: timestamp('pro_until'),
	// Фаза 2 реферальной воронки (2026-09-29) — кто пригласил этого
	// пользователя (raw userId из реферальной ссылки ?ref=<userId>, см.
	// lib/referral.ts/components/referral-catcher.tsx), проставляется один
	// раз при первом создании userProgress (actions/user-progress.ts,
	// upsertUserProgress). Задел на Фазу 3 (банды) — там же пригодится.
	invitedByUserId: text('invited_by_user_id'),
	// "Мистическая" декоративная валюта — назначение сознательно не
	// раскрыто пользователю (видимый счётчик с интригой, по прямой просьбе
	// пользователя), капает из кейсов как редкий доп. дроп (lib/caseRewards.ts).
	ggStickers: integer('gg_stickers').notNull().default(0),
	// Промокод Додо Пиццы, назначенный автоматически при достижении 8/8
	// pizzaSlices (lib/caseApply.ts, applyResolvedReward) — атомарно забран
	// из dodo_promo_codes ниже. Null, пока не собраны все 8 кусочков.
	dodoPromoCode: text('dodo_promo_code'),
	// Промокод на абонемент в спортзал — выдаётся, когда собран паззл из 8 кусочков (lib/ddx.ts).
	ddxPromoCode: text('ddx_promo_code'),
	// Дробная часть пиццы в восьмых (0–7) — реферальная лестница даёт ½ и ¼
	// кусочка (lib/referralRewards.ts). Набралось 8/8 — превращается в целый кусочек.
	pizzaEighths: integer('pizza_eighths').notNull().default(0),
	// Когда приглашённый прошёл 3 разбора электродинамики и по ветке раздали
	// пиццу (lib/referralRewards.ts). Null — ещё не раздавали.
	referralRewardedAt: timestamp('referral_rewarded_at'),
	// Откуда пришёл (первое касание): cookie ggVid / ggUtm (lib/attribution.ts), пишется при регистрации.
	visitorId: text('visitor_id'),
	utmSource: text('utm_source'),
	utmMedium: text('utm_medium'),
	utmCampaign: text('utm_campaign'),
	utmContent: text('utm_content'),
	landing: text('landing'),
	// Дата регистрации (первого создания userProgress). Добавлена 2026-09-30 для
	// /admin/funnel — у пользователей, созданных раньше, NULL.
	createdAt: timestamp('created_at').defaultNow(),
});

// Пул промокодов Додо Пиццы для автовыдачи при 8/8 кусочков пиццы —
// плейсхолдер-коды на 100 строк (scripts/seed-dodo-codes.ts), заменяются
// на настоящие позже точечным UPDATE/новым сидом той же таблицы, без
// правок кода выдачи (см. applyResolvedReward в lib/caseApply.ts).
// Начисления реферальной пиццы: level 0 — сам приглашённый (1–2 кусочка),
// 1 — тот, кто его пригласил (1 кусочек), 2 — ½, 3 — ¼. seenAt — показан
// экран «Тебе кэшбэк от …» (только для level ≥ 1).
export const referralRewards = pgTable('referral_rewards', {
	id: serial('id').primaryKey(),
	beneficiaryUserId: text('beneficiary_user_id').notNull(),
	sourceUserId: text('source_user_id').notNull(),
	level: integer('level').notNull(),
	eighths: integer('eighths').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	seenAt: timestamp('seen_at'),
});

// Одноразовые ключи от кейсов: сервер выдаёт ключ за реальное событие
// (завершён урок, угадан горячий вопрос и т.п.), открыть кейс без ключа
// нельзя (actions/open-key-case.ts). tier = редкость ключа/кейса.
export const caseKeys = pgTable('case_keys', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	tier: text('tier').notNull(),
	source: text('source').notNull(),
	sourceRef: text('source_ref'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	usedAt: timestamp('used_at'),
});

// Монеты за звёзды пошагового разбора: одна строка на звезду (lib/walkStarsServer.ts)
export const walkStarCoins = pgTable('walk_star_coins', {
	userId: text('user_id').notNull(),
	tLessonId: integer('t_lesson_id').notNull(),
	star: integer('star').notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	pk: primaryKey({ columns: [table.userId, table.tLessonId, table.star] }),
}));

// Вещи гуся, которые принадлежат ученику (каталог и цены — lib/wardrobe.ts)
export const userAvatarItems = pgTable('user_avatar_items', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	item: text('item').notNull(),
	source: text('source').notNull(), // janitor | shop | case | career
	paidCoins: integer('paid_coins').notNull().default(0),
	paidGems: integer('paid_gems').notNull().default(0),
	// рост трофея профессии: сколько уроков тренажёра пройдено, пока он стоял рядом (lib/trophies.ts)
	growth: integer('growth').notNull().default(0),
	createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
	uniqueUserItem: unique('unique_user_avatar_item').on(table.userId, table.item),
}));

export const dodoPromoCodes = pgTable('dodo_promo_codes', {
	id: serial('id').primaryKey(),
	code: text('code').notNull().unique(),
	assignedToUserId: text('assigned_to_user_id'),
	assignedAt: timestamp('assigned_at'),
	createdAt: timestamp('created_at').defaultNow(),
});

// Паззл «абонемент в спортзал» (2026-10-10): 9 разных кусочков (3×3) выпадают из мифических и МЕГА кейсов
// (шанс как у пиццы). qty — сколько штук этого кусочка у ученика (2 повтора можно слить в недостающий),
// placed — кусочек уже вставлен на своё место в рамке песочницы (/gym). Логика — lib/ddx.ts.
export const ddxPieces = pgTable('ddx_pieces', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	piece: integer('piece').notNull(),
	qty: integer('qty').notNull().default(0),
	placed: boolean('placed').notNull().default(false),
	updatedAt: timestamp('updated_at').defaultNow(),
}, (t) => ({ uniqueUserPiece: unique('ddx_pieces_user_piece').on(t.userId, t.piece) }));

export const ddxPromoCodes = pgTable('ddx_promo_codes', {
	id: serial('id').primaryKey(),
	code: text('code').notNull().unique(),
	assignedToUserId: text('assigned_to_user_id'),
	assignedAt: timestamp('assigned_at'),
	createdAt: timestamp('created_at').defaultNow(),
});

// ===== USER COURSE PROGRESS (прогресс по конкретному курсу) =====

export const userCourseProgress = pgTable('user_course_progress', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	courseId: integer('course_id').references(() => courses.id),
	
	points: integer('points').notNull().default(0),
	gems: integer('gems').notNull().default(0),
	progressPercent: integer('progress_percent').notNull().default(0),
	
	streak: integer('streak').notNull().default(0),
	longestStreak: integer('longest_streak').notNull().default(0),
	lastActiveDate: timestamp('last_active_date'),
	
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
	uniqueUserCourse: unique('unique_user_course').on(table.userId, table.courseId),
}));

// ===== USER DAILY STATS (ежедневная статистика по курсам) =====

export const userDailyStats = pgTable('user_daily_stats', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	courseId: integer('course_id').notNull().references(() => courses.id),
	date: timestamp('date').notNull(),
	
	pointsEarned: integer('points_earned').notNull().default(0),
	gemsEarned: integer('gems_earned').notNull().default(0),
	gemsSpent: integer('gems_spent').notNull().default(0),
	
	challengesDone: integer('challenges_done').notNull().default(0),
	challengesRight: integer('challenges_right').notNull().default(0),
	challengesWrong: integer('challenges_wrong').notNull().default(0),
	
	hwAssigned: integer('hw_assigned').notNull().default(0),
	hwDone: integer('hw_done').notNull().default(0),
	hwCompleted: boolean('hw_completed').default(false),
	
	// 🔥 ДОБАВИТЬ ЭТУ СТРОЧКУ:
	hwChallengeIds: text('hw_challenge_ids'), // строка с ID задач через запятую
	
	accuracy: real('accuracy').default(0),
	
	lastActivityAt: timestamp('last_activity_at').notNull().defaultNow(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
	
}, (table) => ({
	uniqueUserCourseDate: unique('unique_user_course_date').on(table.userId, table.courseId, table.date),
}));

// ===== UNITS =====

export const units = pgTable('units', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	description: text('description').notNull(),
	imageSrc: text('image_src').notNull(),
	courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }).notNull(),
	order: integer('order').notNull(),
});

// ===== LESSONS =====

export const lessons = pgTable('lessons', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	unitId: integer('unit_id').references(() => units.id, { onDelete: 'cascade' }).notNull(),
	order: integer('order').notNull(),
});

// ===== CHALLENGES =====

export const challenges = pgTable('challenges', {
	id: serial('id').primaryKey(),
	lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }).notNull(),
	type: challengesEnum('type').notNull(),
	question: text('question').notNull(),
	order: integer('order').notNull(),
	points: integer('points').notNull(),
	author: text('author').notNull(),
	difficulty: text('difficulty').notNull(),
	imageSrc: text('image_src').notNull(),
});

// ===== CHALLENGE OPTIONS =====

export const challengeOptions = pgTable('challenge_options', {
	id: serial('id').primaryKey(),
	challengeId: integer('challenge_id').references(() => challenges.id, { onDelete: 'cascade' }).notNull(),
	text: text('text').notNull(),
	correct: boolean('correct').notNull(),
	imageSrc: text('image_src'),
	audioSrc: text('audio_src'),
});

// ===== CHALLENGE SKILL TAGS =====
// Связь many-to-many: одна задача (challenge) из course может требовать
// несколько мини-скилов (t_units — темы тренажёра) из тренажёра, и один
// и тот же скил нужен для многих разных задач — поэтому отдельная
// join-таблица, а не поле на challenges.
// Указывает на t_unit (тему), а НЕ на t_lesson (этап внутри темы) — с
// переходом на модель "юнит = тема, урок = этап" у одной темы всегда
// 4 этапа, и привязка задачи course к какому-то ОДНОМУ конкретному этапу
// была бы произвольной; вся тема целиком — осмысленная гранулярность.
// ===== КАРТА ЕГЭ («Мой путь») =====
// Задания экзамена (станции карты): предмет, номер, название, первичные баллы, часть.
export const egeTasks = pgTable('ege_tasks', {
	id: serial('id').primaryKey(),
	subject: text('subject').notNull(), // 'math_profile' | …
	num: integer('num').notNull(),
	title: text('title').notNull(),
	points: integer('points').notNull(),
	part: integer('part').notNull(),
});
// Что готовит к заданию: kind 'unit' — юнит задачника (units.id), 't_unit' — тема тренажёра (t_units.id).
export const egeTaskLinks = pgTable('ege_task_links', {
	id: serial('id').primaryKey(),
	taskId: integer('task_id').references(() => egeTasks.id, { onDelete: 'cascade' }).notNull(),
	kind: text('kind').notNull(),
	refId: integer('ref_id').notNull(),
});

// «Ход» по башне ЕГЭ (/path/move): 1 урок тренажёра + N задач задачника одного
// задания экзамена. step: 'trainer' → 'tasks' → 'done'. fromPrimary — копилка до хода.
export const egeMoves = pgTable('ege_moves', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	taskNum: integer('task_num').notNull(),
	tLessonId: integer('t_lesson_id'),
	// Второй урок тренажёра («основное блюдо» сета, пока задачи задания под брезентом). Прямой SQL, 2026-11-05.
	tLessonId2: integer('t_lesson_id2'),
	challengeIds: text('challenge_ids').notNull().default(''),
	// Сколько задач нужно решить ВЕРНО (неверную заменяем другой задачей того же задания).
	// null у ходов до 2026-10-09 — тогда цель = исходное число задач.
	targetTasks: integer('target_tasks'),
	step: text('step').notNull().default('trainer'),
	fromPrimary: real('from_primary').notNull().default(0),
	// Итог сета для финального экрана: копилка без сделанного в сете и с ним (lib/egeMove.ts getSetResult). Прямой SQL, 2026-12-05.
	setBefore: real('set_before'),
	setAfter: real('set_after'),
	caseClaimed: boolean('case_claimed').notNull().default(false),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	finishedAt: timestamp('finished_at'),
});

// Диагностика «Мой путь» (lib/egeDiagnostic.ts): по 1–2 вопроса на задание ЕГЭ.
// plan — [{num, easy, hard}] (id задач задачника). Таблицы созданы прямым SQL.
export const egeDiagnostics = pgTable('ege_diagnostics', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	subject: text('subject').notNull(),
	status: text('status').notNull().default('active'), // active | done | postponed
	plan: jsonb('plan').notNull().default([]),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	finishedAt: timestamp('finished_at'),
});

export const egeDiagnosticAnswers = pgTable('ege_diagnostic_answers', {
	id: serial('id').primaryKey(),
	diagnosticId: integer('diagnostic_id').references(() => egeDiagnostics.id, { onDelete: 'cascade' }).notNull(),
	taskNum: integer('task_num').notNull(),
	level: integer('level').notNull(), // 1 — обычный вопрос, 2 — посложнее
	challengeId: integer('challenge_id').notNull(),
	answer: text('answer'),
	result: text('result').notNull(), // right | wrong | skip
	createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const challengeSkillTags = pgTable('challenge_skill_tags', {
	id: serial('id').primaryKey(),
	challengeId: integer('challenge_id').references(() => challenges.id, { onDelete: 'cascade' }).notNull(),
	tUnitId: integer('t_unit_id').references(() => t_units.id, { onDelete: 'cascade' }).notNull(),
});

// ===== CHALLENGE PROGRESS =====

export const challengeProgress = pgTable('challenge_progress', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	challengeId: integer('challenge_id').references(() => challenges.id, { onDelete: 'cascade' }).notNull(),
	completed: boolean('completed').notNull().default(false),
	doneRight: boolean('done_right').notNull().default(false),
	dateDone: timestamp('date_done').notNull().defaultNow(),
});

// ===== USER SUBSCRIPTION =====

export const userSubscription = pgTable("user_subscription", {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull().unique(),
	stripeCustomerId: text('stripe_customer_id').notNull().unique(),
	stripeSubscriptionId: text('stripe_subscription_id').notNull().unique(),
	stripePriceId: text('stripe_price_id').notNull(),
	stripeCurrentPeriodEnd: timestamp('stripe_current_period_end').notNull(),
});



// ===== USER HOMEWORK =====

export const userHomework = pgTable('user_homework', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }),
    
    // Для задачника (challenges) - может быть null
    challengeIds: text('challenge_ids'),  // ← убрать .notNull()
    
    // Для тренажера (t_lessons) - может быть null
    tLessonIds: text('t_lesson_ids'),     // ← добавить новую колонку
    
    totalCount: integer('total_count').notNull().default(0),
    assignedAt: timestamp('assigned_at').notNull(),
    dueDate: timestamp('due_date').notNull(),
    
    status: text('status').notNull().default('pending'),
    completedAt: timestamp('completed_at'),
    
    correctCount: integer('correct_count').notNull().default(0),
    wrongCount: integer('wrong_count').notNull().default(0),
    
    lastNotifiedAt: timestamp('last_notified_at'),
    
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),

    // 🔥 Тип домашнего задания: 'teacher' (от учителя) или 'daily' (ежедневный челлендж)
    type: text('type').notNull().default('teacher'),

    // Связь с выдачей ДЗ классу (classesHw) — чтобы таблица учителя могла
    // читать тот же status/correctCount, что видит ученик и бот для
    // родителей, вместо отдельного пересчёта по датам.
    classHwId: integer('class_hw_id').references(() => classesHw.id, { onDelete: 'set null' }),
});


// Добавь индексы для быстрых запросов
export const userHomeworkIndexes = [
    `CREATE INDEX IF NOT EXISTS idx_user_homework_user_id ON user_homework(user_id);`,
    `CREATE INDEX IF NOT EXISTS idx_user_homework_course_id ON user_homework(course_id);`,
    `CREATE INDEX IF NOT EXISTS idx_user_homework_status ON user_homework(status);`,
    `CREATE INDEX IF NOT EXISTS idx_user_homework_due_date ON user_homework(due_date);`,
    `CREATE INDEX IF NOT EXISTS idx_user_homework_user_status ON user_homework(user_id, status);`,
];




export const userHomeworkRelations = relations(userHomework, ({ one }) => ({
    user: one(userProgress, {
        fields: [userHomework.userId],
        references: [userProgress.userId],
    }),
    course: one(courses, {
        fields: [userHomework.courseId],
        references: [courses.id],
    }),
}));









// ===== TRAINER (ТРЕНАЖЕР) =====

export const t_courses = pgTable('t_courses', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	imageSrc: text('image_src').notNull(),
	// Какому основному курсу (course) соответствует этот предмет тренажёра
	// — чтобы /trainer мог сам открыться на предмете активного курса
	// юзера, без ручного выбора. Nullable — предмет тренажёра технически
	// может существовать без привязки к courses.
	courseId: integer('course_id').references(() => courses.id),
	// Класс (9/10/11) — живёт НА УРОВНЕ t_course, а не как t_unit внутри
	// одного трейнера: класс определяет, какие courses/trainers целиком
	// входят в подписку ("Физика-9" и "Физика-10" — разные t_courses,
	// а не один t_course с переключателем класса внутри). t_unit внутри
	// одного t_course — это ТОЛЬКО тема (Динамика/Кинематика/...), без
	// класса. Nullable — не все t_courses обязательно классово-привязаны.
	grade: integer('grade'),
});

export const t_units = pgTable('t_units', {
	id: serial('id').primaryKey(),
	// Разборы перенесены в задачник (2026-12-26): тема скрыта на карте тренажёра, но уроки живы по прямой ссылке.
	hidden: boolean('hidden').notNull().default(false),
	title: text('title').notNull(),
	description: text('description').notNull(),
	imageSrc: text('image_src').notNull(),
	t_courseId: integer('t_course_id').references(() => t_courses.id, { onDelete: 'cascade' }).notNull(),
	order: integer('order').notNull(),
	// Межюнитная зависимость (по прямой просьбе пользователя, тема
	// "Математика-11" — цепочка "Тригонометрическая окружность" →
	// {"Таблица 30,45,60", "Геометрия: sin,cos,tg"} → "Как записать ответ").
	// Nullable — у подавляющего большинства юнитов не используется (темы
	// друг от друга по умолчанию не зависят, см. CLAUDE.md). Пока задан
	// unlockAfterTUnitId — юнит целиком залочен, пока в юните-предке НЕ
	// достигнуты 100% (см. GetTUnitCompletionPercent в usefulFunctions.ts)
	// по лессонам с order<=unlockAfterLessonOrder (если задан) либо по
	// ВСЕМ лессонам предка (если unlockAfterLessonOrder=null).
	unlockAfterTUnitId: integer('unlock_after_t_unit_id'),
	unlockAfterLessonOrder: integer('unlock_after_lesson_order'),
	// Название блока, в который визуально сгруппирован юнит на карте
	// скиллов (соседние юниты с одинаковым block_title — один сворачиваемый блок).
	blockTitle: text('block_title'),
});

export const t_lessons = pgTable('t_lessons', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	t_unitId: integer('t_unit_id').references(() => t_units.id, { onDelete: 'cascade' }).notNull(),
	order: integer('order').notNull(),
	// Точечная ДОПОЛНИТЕЛЬНАЯ блокировка ОДНОГО конкретного этапа поверх
	// уже существующей последовательной разблокировки внутри своего юнита
	// (см. UNLOCK_THRESHOLD в trainer-grade-tree.tsx) — например, этап 8
	// "Тригонометрической окружности" ждёт не только этап 7 СВОЕГО юнита,
	// но и юнит "Таблица 30,45,60" целиком. Nullable — почти нигде не
	// используется, семантика "предок должен быть на 100%" та же, что и у
	// t_units.unlockAfterTUnitId выше (у лессона нет своего "order" среза
	// предка — только "весь предок целиком", он и не нужен для текущего
	// кейса).
	extraUnlockAfterTUnitId: integer('extra_unlock_after_t_unit_id'),
	// Короткая подпись под плиткой этапа на карте (/trainer): 1–2 строки
	// (\n — перенос), например «π = 180°». Nullable — подписи только у части этапов.
	badge: text('badge'),
	// Что урок учит (формулы, приёмы) — для «Билда на задачу», нейросеть видит это рядом с названием урока.
	aiHint: text('ai_hint'),
	// Картинка-превью урока для панели сета («что в финале урока»), путь от public/; пусто — берём из заданий урока
	previewSrc: text('preview_src'),
	// Для какой части ЕГЭ урок: 1 — база (первая часть), 2 — вторая часть. Плашка рядом с «Урок» на карте /trainer.
	egePart: integer('ege_part'),
});

// "Горячий вопрос" — редкий (см. вероятность в page.tsx) факультативный
// вопрос-оценка реальной величины ("Сколько весит мышь?"), привязан к
// ТЕМЕ (t_unit), не к конкретному этапу/уроку — может выпасть в любом
// уроке этой темы. correctValue — целое число в единице unit (без запятой,
// "г"/"кг"/"т" и т.п. — единица уже подобрана куратором под порядок
// величины конкретного факта).
export const t_hot_questions = pgTable('t_hot_questions', {
	id: serial('id').primaryKey(),
	t_unitId: integer('t_unit_id').references(() => t_units.id, { onDelete: 'cascade' }).notNull(),
	question: text('question').notNull(),
	correctValue: integer('correct_value').notNull(),
	unit: text('unit').notNull(),
});

// ===== СПРАВОЧНИК (страница /reference) =====
//
// Просматриваемый список формул/величин по теме — "ученик 11 класса
// открывает и глазами просматривает всё по теме". Не новый контент:
// строки извлечены (см. scripts/seedPhysicsReference.ts) из уже
// существующих "Термины: ..." уроков тренажёра (t_challenges) — та же
// физика, что уже используется для словарных M_ASC-вопросов, просто
// показана как обычный список для чтения, а не как квиз.
export const referenceEntries = pgTable('reference_entries', {
	id: serial('id').primaryKey(),
	courseId: integer('course_id').references(() => courses.id, { onDelete: 'cascade' }).notNull(),
	topic: text('topic').notNull(),       // напр. "Динамика" — для фильтра по теме
	label: text('label').notNull(),       // человеко-читаемое название формулы, напр. "Сила тяжести"
	symbol: text('symbol').notNull(),     // LaTeX без $, напр. "F_{тяж}"
	name: text('name'),                   // именительный падеж величины (из "Что такое $X$?"), может отсутствовать
	unit: text('unit'),                   // LaTeX/текст единицы (из "В чём измеряется $X$?"), может отсутствовать
	formula: text('formula').notNull(),   // LaTeX правой части, напр. "mg"
	imageSrc: text('image_src'),          // зарезервировано под иллюстрацию к формуле — пока не рисовались
	order: integer('order').notNull().default(0),
});

export const t_challenges = pgTable('t_challenges', {
	id: serial('id').primaryKey(),
	t_lessonId: integer('lesson_id').references(() => t_lessons.id, { onDelete: 'cascade' }).notNull(),
	type: t_challengesEnum('type').notNull(),
	question: text('question').notNull(),
	order: integer('order').notNull(),
	points: integer('points').notNull(),
	author: text('author').notNull(),
	numRans: text('num_r_ans').notNull(),
	difficulty: text('difficulty').notNull(),
	imageSrc: text('image_src').notNull(),
	// Этап (1-4) внутри темы урока — темы (t_lesson) друг от друга не
	// зависят и открыты сразу, а вот внутри одной темы этапы открываются
	// последовательно по мере тренировки именно этой темы.
	stage: integer('stage').notNull().default(1),
	// Только для type='MULTISTEP' — JSON-массив шагов (см. MultistepStep в
	// app/t-lesson/[t_lessonId]/page.tsx): каждый шаг — своя подсказка,
	// формула и правильный ответ, вводимый пользователем цифрами.
	// Nullable — у всех остальных типов не используется.
	multistepData: text('multistep_data'),
	// Только для type='FRACTRICK' — JSON с данными "трюка умножения/деления
	// на унитарную дробь" (см. FracTrickData в app/t-lesson/[t_lessonId]/page.tsx):
	// N, оператор, десятичная дробь, ответ, цвета для визуального
	// соответствия чисел. Nullable — у всех остальных типов не используется.
	fracTrickData: text('frac_trick_data'),
	// Только для type='TRIGTABLE' — JSON с таблицей значений тригонометрии
	// (см. TrigTableData в app/t-lesson/[t_lessonId]/page.tsx): подписи
	// строк/столбцов, полная сетка значений (LaTeX-фрагменты без "$") и
	// список пропусков (row/col), которые пользователь заполняет вариантами
	// снизу. Nullable — у всех остальных типов не используется.
	trigTableData: text('trig_table_data'),
	// Только для type='UNITCIRCLE' — JSON с данными тригонометрического
	// круга (см. UnitCircleData в app/t-lesson/[t_lessonId]/page.tsx):
	// режим (locate/select), список точек-магнитов (LaTeX-подпись угла +
	// позиция в радианах) и индексы верных точек. Nullable — у всех
	// остальных типов не используется.
	unitCircleData: text('unit_circle_data'),
	// Только для type='VIETA' — JSON с данными теоремы Виета (см.
	// VietaData в app/t-lesson/[t_lessonId]/page.tsx): целевые product/
	// sum, пул числовых вариантов, верная пара корней и (опционально)
	// коэффициенты a/b/c исходного квадратного уравнения — если заданы,
	// перед подбором корней показывается анимированный разбор
	// "уравнение → a/b/c → формулы Виета → числа". Nullable — у всех
	// остальных типов не используется.
	vietaData: text('vieta_data'),
});

export const t_challengeOptions = pgTable('t_challenge_options', {
	id: serial('id').primaryKey(),
	t_challengeId: integer('t_challenge_id').references(() => t_challenges.id, { onDelete: 'cascade' }).notNull(),
	text: text('text').notNull(),
	correct: boolean('correct').notNull(),
	imageSrc: text('image_src'),
	audioSrc: text('audio_src'),
});

export const t_lessonProgress = pgTable('t_lesson_progress', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	t_lessonId: integer('t_lesson_id').references(() => t_lessons.id, { onDelete: 'cascade' }).notNull(),
	doneRightPercent: integer('done_right_percent').notNull().default(0),
	doneRight: integer('done_right').notNull().default(0),
	doneWrong: integer('done_wrong').notNull().default(0),
	dateDone: timestamp('date_done').notNull().defaultNow(),
	trainingPts: integer('training_pts').notNull().default(0),
	// Какой этап темы тренировали в этой попытке. NULL у старых записей,
	// сделанных до появления этапов внутри темы.
	stage: integer('stage'),
	// За это прохождение кейс и «Штурм» уже разыграны (actions/plan-lesson-case.ts).
	casePlanned: boolean('case_planned').notNull().default(false),
});

// ===== CLASSES =====

export const classes = pgTable('classes', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	imageSrc: text('image_src').notNull(),
	courseListIds: text('course_list_ids'),
	tCourseListIds: text('t_course_list_ids'),
});

export const classesHw = pgTable('classes_hw', {
	id: serial('id').primaryKey(),
	task: text('task'),
	taskTrainer: text('task_trainer'),
	dateHw: timestamp('date_hw').notNull().defaultNow(),
	classId: integer('class_id').references(() => classes.id, { onDelete: 'cascade' }).notNull(),
});

// =============================================
// ========== ОТНОШЕНИЯ (RELATIONS) ============
// =============================================

// COURSES RELATIONS
export const coursesRelations = relations(courses, ({ many }) => ({
	userProgress: many(userProgress),
	units: many(units),
	userCourseProgress: many(userCourseProgress),
	userDailyStats: many(userDailyStats),
}));

// USER PROGRESS RELATIONS (глобальный)
export const userProgressRelations = relations(userProgress, ({ one, many }) => ({
	activeCourse: one(courses, {
		fields: [userProgress.activeCourseId],
		references: [courses.id],
	}),
	class: one(classes, {
		fields: [userProgress.classId],
		references: [classes.id],
	}),
	courseProgress: many(userCourseProgress),
	dailyStats: many(userDailyStats),
}));

// USER COURSE PROGRESS RELATIONS
export const userCourseProgressRelations = relations(userCourseProgress, ({ one }) => ({
	user: one(userProgress, {
		fields: [userCourseProgress.userId],
		references: [userProgress.userId],
	}),
	course: one(courses, {
		fields: [userCourseProgress.courseId],
		references: [courses.id],
	}),
}));

// USER DAILY STATS RELATIONS
export const userDailyStatsRelations = relations(userDailyStats, ({ one }) => ({
	user: one(userProgress, {
		fields: [userDailyStats.userId],
		references: [userProgress.userId],
	}),
	course: one(courses, {
		fields: [userDailyStats.courseId],
		references: [courses.id],
	}),
}));

// UNITS RELATIONS
export const unitsRelations = relations(units, ({ many, one }) => ({
	course: one(courses, {
		fields: [units.courseId],
		references: [courses.id],
	}),
	lessons: many(lessons),
}));

// LESSONS RELATIONS
export const lessonsRelations = relations(lessons, ({ one, many }) => ({
	unit: one(units, {
		fields: [lessons.unitId],
		references: [units.id],
	}),
	challenges: many(challenges),
}));

// CHALLENGES RELATIONS
export const challengesRelations = relations(challenges, ({ one, many }) => ({
	lesson: one(lessons, {
		fields: [challenges.lessonId],
		references: [lessons.id],
	}),
	challengeOptions: many(challengeOptions),
	challengeProgress: many(challengeProgress),
	skillTags: many(challengeSkillTags),
}));

// CHALLENGE OPTIONS RELATIONS
export const challengeOptionsRelations = relations(challengeOptions, ({ one }) => ({
	challenge: one(challenges, {
		fields: [challengeOptions.challengeId],
		references: [challenges.id],
	}),
}));

// CHALLENGE SKILL TAGS RELATIONS
export const challengeSkillTagsRelations = relations(challengeSkillTags, ({ one }) => ({
	challenge: one(challenges, {
		fields: [challengeSkillTags.challengeId],
		references: [challenges.id],
	}),
	t_unit: one(t_units, {
		fields: [challengeSkillTags.tUnitId],
		references: [t_units.id],
	}),
}));

// CHALLENGE PROGRESS RELATIONS
export const challengeProgressRelations = relations(challengeProgress, ({ one }) => ({
	challenge: one(challenges, {
		fields: [challengeProgress.challengeId],
		references: [challenges.id],
	}),
	user: one(userProgress, {
		fields: [challengeProgress.userId],
		references: [userProgress.userId],
	}),
}));









// TRAINER COURSES RELATIONS
export const t_coursesRelations = relations(t_courses, ({ many, one }) => ({
	t_units: many(t_units),
	course: one(courses, {
		fields: [t_courses.courseId],
		references: [courses.id],
	}),
}));

// TRAINER UNITS RELATIONS
export const t_unitsRelations = relations(t_units, ({ many, one }) => ({
	t_course: one(t_courses, {
		fields: [t_units.t_courseId],
		references: [t_courses.id],
	}),
	t_lessons: many(t_lessons),
	skillTagsOfChallenges: many(challengeSkillTags),
	t_hot_questions: many(t_hot_questions),
}));

export const t_hot_questionsRelations = relations(t_hot_questions, ({ one }) => ({
	t_unit: one(t_units, {
		fields: [t_hot_questions.t_unitId],
		references: [t_units.id],
	}),
}));

// TRAINER LESSONS RELATIONS
export const t_lessonsRelations = relations(t_lessons, ({ one, many }) => ({
	t_unit: one(t_units, {
		fields: [t_lessons.t_unitId],
		references: [t_units.id],
	}),
	t_challenges: many(t_challenges),
	t_lessonProgress: many(t_lessonProgress),
}));

// // TRAINER CHALLENGES RELATIONS (ВРОДЕ РАБОТАЛО)
// export const t_challengesRelations = relations(t_challenges, ({ one, many }) => ({
// 	t_lesson: one(t_lessons, {
// 		fields: [t_challenges.t_lessonId],
// 		references: [t_lessons.id],
// 	}),
// 	t_challengeOptions: many(t_challengeOptions),
// 	t_lessonProgress: many(t_lessonProgress),
// }));

// TRAINER CHALLENGES RELATIONS (ИСПРАВЛЕНО)
export const t_challengesRelations = relations(t_challenges, ({ one, many }) => ({
  t_lesson: one(t_lessons, {
    fields: [t_challenges.t_lessonId],
    references: [t_lessons.id],
  }),
  t_challengeOptions: many(t_challengeOptions),
  // ❌ Удалите эту строку - t_lessonProgress не относится к t_challenges
  // t_lessonProgress: many(t_lessonProgress),
}));




// TRAINER CHALLENGE OPTIONS RELATIONS
export const t_challengeOptionsRelations = relations(t_challengeOptions, ({ one }) => ({
	t_challenge: one(t_challenges, {
		fields: [t_challengeOptions.t_challengeId],
		references: [t_challenges.id],
	}),
}));

// TRAINER LESSON PROGRESS RELATIONS
export const t_lessonProgressRelations = relations(t_lessonProgress, ({ one }) => ({
	t_lesson: one(t_lessons, {
		fields: [t_lessonProgress.t_lessonId],
		references: [t_lessons.id],
	}),
	user: one(userProgress, {
		fields: [t_lessonProgress.userId],
		references: [userProgress.userId],
	}),
}));

// CLASSES RELATIONS
export const classesRelations = relations(classes, ({ many }) => ({
	userProgress: many(userProgress),
	classesHw: many(classesHw),
}));

// CLASSES HW RELATIONS
export const classesHwRelations = relations(classesHw, ({ one }) => ({
	class: one(classes, {
		fields: [classesHw.classId],
		references: [classes.id],
	}),
}));

// =============================================
// ========== ИНДЕКСЫ (для миграций) ==========
// =============================================

export const indexes = {
	userDailyStats: [
		`CREATE INDEX IF NOT EXISTS idx_user_daily_stats_date ON user_daily_stats(date);`,
		`CREATE INDEX IF NOT EXISTS idx_user_daily_stats_user_id ON user_daily_stats(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_user_daily_stats_course_date ON user_daily_stats(course_id, date);`,
		`CREATE INDEX IF NOT EXISTS idx_user_daily_stats_user_course_date ON user_daily_stats(user_id, course_id, date);`,
	],
	userCourseProgress: [
		`CREATE INDEX IF NOT EXISTS idx_user_course_progress_user_id ON user_course_progress(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_user_course_progress_course_id ON user_course_progress(course_id);`,
	],
	challengeProgress: [
		`CREATE INDEX IF NOT EXISTS idx_challenge_progress_user_id ON challenge_progress(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_challenge_progress_challenge_id ON challenge_progress(challenge_id);`,
		`CREATE INDEX IF NOT EXISTS idx_challenge_progress_date ON challenge_progress(date_done);`,
	],
	t_lessonProgress: [
		`CREATE INDEX IF NOT EXISTS idx_t_lesson_progress_user_id ON t_lesson_progress(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_t_lesson_progress_t_lesson_id ON t_lesson_progress(t_lesson_id);`,
	],
		userHomework: [
		`CREATE INDEX IF NOT EXISTS idx_user_homework_user_id ON user_homework(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_user_homework_course_id ON user_homework(course_id);`,
		`CREATE INDEX IF NOT EXISTS idx_user_homework_status ON user_homework(status);`,
		`CREATE INDEX IF NOT EXISTS idx_user_homework_due_date ON user_homework(due_date);`,
		`CREATE INDEX IF NOT EXISTS idx_user_homework_user_status ON user_homework(user_id, status);`,
		`CREATE INDEX IF NOT EXISTS idx_user_homework_user_course_due ON user_homework(user_id, course_id, due_date);`,
	],

};




// Таблицы родителей и Telegram рассылки родителям
//
export const parentLinks = pgTable('parent_links', {
    id: serial('id').primaryKey(),
    studentId: text('student_id').notNull().references(() => userProgress.userId, { onDelete: 'cascade' }),
    parentTelegramId: text('parent_telegram_id').notNull(), // Telegram ID родителя как текст
    parentName: text('parent_name'),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow(),
    lastNotifiedAt: timestamp('last_notified_at'),
});

export const parentLinksRelations = relations(parentLinks, ({ one }) => ({
    student: one(userProgress, {
        fields: [parentLinks.studentId],
        references: [userProgress.userId],
    }),
}));




// КВЕСТЫ ДЛЯ ТРЕНАЖЕРА (ежедневное задание в тренажере)
//
export const trainerQuests = pgTable('trainer_quests', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    tCourseId: integer('t_course_id').references(() => t_courses.id),  // ← tCourseId!
    date: timestamp('date').notNull(),
    
    tLessonIds: text('t_lesson_ids').notNull(),
    completedCount: integer('completed_count').notNull().default(0),
    totalCount: integer('total_count').notNull().default(0),
    isCompleted: boolean('is_completed').default(false),
    completedAt: timestamp('completed_at'),

    // Доп. дневные квесты для экрана "промежуточных наград" (см.
    // components/trainer-quest-rewards-screen.tsx) — растут по мере
    // прохождения ЛЮБЫХ уроков темы за сегодня, независимо от того,
    // входят ли эти уроки в основной "квест из N уроков" выше (tLessonIds).
    // Оба с фиксированной целью 2 (см. actions/generate-trainer-quest.ts,
    // reportLessonQuestSignals).
    streak5Count: integer('streak5_count').notNull().default(0),
    perfectLessonCount: integer('perfect_lesson_count').notNull().default(0),
    // Квест «КОМБО 8 в трёх уроках» (2026-09-25): число уроков сегодня с серией 8+.
    combo8Count: integer('combo8_count').notNull().default(0),
    // Ключи квестов, за которые кейс уже забран сегодня (CSV: streak,perfect,combo8,hw).
    claimedQuests: text('claimed_quests').notNull().default(''),

    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
});

// Квест-поинты (2026-09-25): +1 за каждый выполненный квест дня экрана квестов
// тренажёра. Одна строка = один квест в один день (уникально по user+key+date) —
// лог для аналитики активности по месяцам («за сентябрь: N»).
export const questPoints = pgTable('quest_points', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    questKey: text('quest_key').notNull(),
    date: timestamp('date').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
});

// Стрик по тренажеру
export const trainerStreaks = pgTable('trainer_streaks', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    tCourseId: integer('t_course_id').references(() => t_courses.id),  // ← tCourseId!
    currentStreak: integer('current_streak').default(0),
    longestStreak: integer('longest_streak').default(0),
    lastCompletedDate: timestamp('last_completed_date'),
    updatedAt: timestamp('updated_at').defaultNow(),
});












// db/schema.ts

export const achievements = pgTable('achievements', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),           // "Домашняя крыса"
    description: text('description'),       // "Выполни первое домашнее задание"
    category: text('category').notNull(),   // "homework", "streak", "trainer", "special"
    requirement: integer('requirement').notNull(), // сколько нужно
    rewardPoints: integer('reward_points').default(10),
    rewardGems: integer('reward_gems').default(5),
    imageSrc: text('image_src'),
    isHidden: boolean('is_hidden').default(false),
    sortOrder: integer('sort_order').default(0),
});

export const userAchievements = pgTable('user_achievements', {
    userId: text('user_id').notNull(),
    achievementId: integer('achievement_id').references(() => achievements.id),
    progress: integer('progress').notNull().default(0),
    isCompleted: boolean('is_completed').default(false),
    completedAt: timestamp('completed_at'),
    claimed: boolean('claimed').default(false),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.achievementId] }),
}));













// Ачивки нового типа (каталог в lib/achievementsCatalog.ts, награды-«стим-стиль» без выдачи):
// строка = «пользователь разблокировал ачивку key». seen=false — тост ещё не показан.
export const achievementUnlocks = pgTable('achievement_unlocks', {
    userId: text('user_id').notNull(),
    key: text('key').notNull(),
    unlockedAt: timestamp('unlocked_at').notNull().defaultNow(),
    seen: boolean('seen').notNull().default(false),
    // Когда забрана награда за ачивку (клик на странице «Ачивки»); null — ещё не забрана.
    claimedAt: timestamp('claimed_at'),
    // Выдана без всплывашки (мелочь или лимит новичка): лежит в коллекции, награду можно забрать.
    muted: boolean('muted').notNull().default(false),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.key] }),
}));

// Открытые подсказки уроков (actions/hints.ts): ref — 't:<t_lessons.id>' или 'u:<lessons.id>'.
// free — подсказал сытый котик (не больше одной в день, day — по Москве).
export const hintUnlocks = pgTable('hint_unlocks', {
    userId: text('user_id').notNull(),
    ref: text('ref').notNull(),
    free: boolean('free').notNull().default(false),
    day: date('day').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.ref] }),
}));

// Счётчики для ачивок «за количество» (например, открыто сундуков).
export const achievementCounters = pgTable('achievement_counters', {
    userId: text('user_id').notNull(),
    key: text('key').notNull(),
    value: integer('value').notNull().default(0),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.key] }),
}));

// Типы шахт (можно улучшать)
export const mineTypes = pgTable('mine_types', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(), // "Копейка", "Серебряная шахта", "Золотая шахта"
    gemPerDay: integer('gem_per_day').notNull().default(1),
    priceGems: integer('price_gems').notNull(),
    pricePoints: integer('price_points').notNull(),
    imageSrc: text('image_src'),
    requiredStreak: integer('required_streak').default(0),
});


// Шахты пользователя
export const userMines = pgTable('user_mines', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    mineTypeId: integer('mine_type_id').references(() => mineTypes.id),
    purchaseDate: timestamp('purchase_date').defaultNow(),
    lastCollectedAt: timestamp('last_collected_at').defaultNow(),
    totalCollected: integer('total_collected').notNull().default(0),
    
    // Уровень шахты (если прокачка)
    level: integer('level').notNull().default(1),
});


// db/schema.ts

export const userMinesRelations = relations(userMines, ({ one }) => ({
    mineType: one(mineTypes, {
        fields: [userMines.mineTypeId],
        references: [mineTypes.id],
    }),
}));


// ===== ПРИВЯЗКА СПОСОБОВ ВХОДА (VK / Telegram / звонок) К ОДНОМУ АККАУНТУ =====
//
// userProgress.userId раньше был "сырым" id провайдера (VK-номер, phone:...,
// tg:...) — из-за этого один и тот же человек, зайдя другим способом,
// получал новый пустой аккаунт. identities — связка
// (provider, providerAccountId) -> canonical userId. Новый canonical id
// генерируется при первом входе конкретным способом; существующие
// аккаунты "усыновлены" через scripts/backfill-identities.ts без переноса
// данных.
export const identities = pgTable('identities', {
    id: serial('id').primaryKey(),
    provider: text('provider').notNull(), // 'vk' | 'telegram' | 'phone-call'
    providerAccountId: text('provider_account_id').notNull(),
    userId: text('user_id').notNull(), // canonical id, = userProgress.userId
    createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
    uniqueProviderAccount: unique('unique_provider_account').on(table.provider, table.providerAccountId),
}));


// Заказы пиццы
export const pizzaOrders = pgTable('pizza_orders', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    orderDate: timestamp('order_date').defaultNow(),
    deliveryAddress: text('delivery_address').notNull(),
    deliveryTime: timestamp('delivery_time').notNull(),
    phoneNumber: text('phone_number').notNull(),
    status: text('status').notNull().default('pending'), // pending, confirmed, delivered, cancelled
    gemsSpent: integer('gems_spent').notNull(),
    streakAtOrder: integer('streak_at_order').notNull(),
});




// Анонимный диагностический тест (математика/физика) — воронка без
// регистрации: 7-8 вопросов, взятых из тренажёра (t_challenges), снятых
// "снимком" в момент сидирования скриптом scripts/seedDiagnosticTest.ts
// (текст вопроса + варианты + правильный ответ скопированы как есть,
// без runtime-зависимости от сложного рендер-пайплайна тренажёра).
export const diagnosticQuestions = pgTable('diagnostic_questions', {
	id: serial('id').primaryKey(),
	subject: text('subject').notNull(), // 'math' | 'physics'
	order: integer('order').notNull(),
	t_unitId: integer('t_unit_id').references(() => t_units.id, { onDelete: 'set null' }),
	t_unitTitle: text('t_unit_title').notNull(),
	// Первый (по order) урок-этап этой темы в тренажёре — прямая ссылка
	// для CTA на экране результата ("открыть тренажёр по слабой теме").
	firstTLessonId: integer('first_t_lesson_id'),
	t_challengeId: integer('t_challenge_id'), // источник, для трассировки/пересидирования, без FK
	question: text('question').notNull(),
	// Только для заданий типа DIAGRAM (например "Геометрия: sin/cos/tg") —
	// имя файла в public/trainer-images/, как и у t_challenges.imageSrc.
	imageSrc: text('image_src'),
	// JSON.stringify([{text, correct}, ...]) — самодостаточный снимок,
	// не завязан на живой t_challengeOptions.
	optionsJson: text('options_json').notNull(),
	createdAt: timestamp('created_at').defaultNow(),
});

// Лиды диагностического теста. Изначально собирали номер телефона —
// заменено на "вступи в Telegram-бота" (t.me/BOT?start=diag_TOKEN, см.
// actions/diagnostic.ts/startDiagnosticTelegramLead и app/api/telegram/
// webhook/route.ts/performDiagnosticBind): один тап вместо набора номера,
// сразу верифицируемо через webhook (в отличие от простой подписки на
// канал), и даёт канал связи для будущей рассылки разборов задач.
// `phone` оставлен nullable (не удалён) — старые лиды всё ещё его хранят.
export const diagnosticLeads = pgTable('diagnostic_leads', {
	id: serial('id').primaryKey(),
	subject: text('subject').notNull(),
	phone: text('phone'),
	score: integer('score').notNull(),
	totalQuestions: integer('total_questions').notNull(),
	weakUnitTitle: text('weak_unit_title'),
	utmSource: text('utm_source'),
	utmMedium: text('utm_medium'),
	utmCampaign: text('utm_campaign'),
	// Кейс уже открыт (actions/open-diagnostic-case.ts) — не даёт открыть
	// повторно на одном и том же лиде.
	caseOpened: boolean('case_opened').notNull().default(false),
	// Одноразовый токен диплинка — создаётся сразу при заходе на экран
	// результата (см. клиент), позволяет отдать пользователю ссылку
	// t.me/BOT?start=diag_<token> сразу, без ожидания сервера по клику.
	telegramStartToken: text('telegram_start_token'),
	telegramChatId: text('telegram_chat_id'),
	telegramVerifiedAt: timestamp('telegram_verified_at'),
	// Имя/username из Telegram-профиля пользователя (message.chat.*
	// на момент /start diag_TOKEN) — чтобы уведомление админу и сам лид
	// в БД были не просто "кто-то подключился", а конкретный человек,
	// с кем можно связаться (username кликабелен как t.me/username).
	telegramFirstName: text('telegram_first_name'),
	telegramLastName: text('telegram_last_name'),
	telegramUsername: text('telegram_username'),
	// "На какой балл планируешь сдать ЕГЭ?" — последний, необязательный
	// вопрос теста (не влияет на score/weakUnit), см. diagnostic-client.tsx.
	// Nullable — старые лиды, засеянные до этой фичи, его не имеют.
	targetScore: integer('target_score'),
	utmContent: text('utm_content'),
	// Связь с аккаунтом: тот же браузер (visitor_id) при регистрации — lib/attribution.ts.
	visitorId: text('visitor_id'),
	userId: text('user_id'),
	createdAt: timestamp('created_at').defaultNow(),
});

// Анонимный доступ к ОДНОМУ бесплатному пробному уроку тренажёра
// (сейчас — t_lesson id=485, "Направление магнитного поля", см.
// PUBLIC_TRIAL_T_LESSON_ID в app/t-lesson/[t_lessonId]/page.tsx). Тот же
// принцип, что diagnosticLeads/openDiagnosticCase выше (никакой сессии,
// идентичность чисто по `id`), но с ключевым отличием: кейс открывается и
// показывает приз СРАЗУ по завершении урока (без Telegram-гейта), и приз
// сохраняется тут же (reward_kind/reward_amount), а не перевыпадает при
// каждом заходе — чтобы после регистрации можно было перенести именно
// ЭТОТ, уже показанный приз на реальный аккаунт (см. actions/guest-
// lesson.ts, claimGuestLeadReward). claimedByUserId/claimedAt проставляются
// один раз в момент такого переноса.
export const guestLessonLeads = pgTable('guest_lesson_leads', {
	id: serial('id').primaryKey(),
	tLessonId: integer('t_lesson_id').notNull(),
	nickname: text('nickname').notNull(),
	// Выбор на экране "Что тебе заходит?" (lib/vibes.ts), id через запятую.
	vibes: text('vibes'),
	caseOpened: boolean('case_opened').notNull().default(false),
	rewardKind: text('reward_kind'),
	rewardAmount: integer('reward_amount'),
	claimedByUserId: text('claimed_by_user_id'),
	claimedAt: timestamp('claimed_at'),
	visitorId: text('visitor_id'),
	utmSource: text('utm_source'),
	utmMedium: text('utm_medium'),
	utmCampaign: text('utm_campaign'),
	utmContent: text('utm_content'),
	landing: text('landing'),
	createdAt: timestamp('created_at').defaultNow(),
});

// Фаза 3 реферальной воронки (2026-09-29, MVP-срез, см. CLAUDE.md) — банды.
// Приглашение переиспользует ту же реферальную ссылку/cookie, что и Фаза 2
// (lib/referral.ts, actions/user-progress.ts) — эти таблицы только хранят
// саму банду и членство/роли, никакой отдельной механики приглашения нет.
export const gangs = pgTable('gangs', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	emoji: text('emoji').notNull().default('🔥'),
	// Цвет эмблемы (hex из GANG_COLORS), null у старых банд.
	color: text('color'),
	// Исторический факт "кто создал" — НЕ источник правды "кто сейчас глава"
	// (это gangMembers.role==='leader', см. ниже). В MVP лидерство не
	// передаётся и банда не удаляется, поэтому на практике они всегда совпадают.
	creatorUserId: text('creator_user_id').notNull(),
	createdAt: timestamp('created_at').defaultNow(),
});

// UNIQUE на userId — один пользователь состоит ровно в одной банде
// одновременно (простое правило для MVP, без явной проверки в коде).
export const gangMembers = pgTable('gang_members', {
	id: serial('id').primaryKey(),
	gangId: integer('gang_id').notNull().references(() => gangs.id, { onDelete: 'cascade' }),
	userId: text('user_id').notNull().unique(),
	// 'leader' | 'kapo' | 'member' — обычная text-колонка, не enum (тот же
	// принцип конвенции, что и у category в achievements/lessonType и т.п.).
	role: text('role').notNull().default('member'),
	joinedAt: timestamp('joined_at').defaultNow(),
});

export const gangsRelations = relations(gangs, ({ many }) => ({
	members: many(gangMembers),
}));

export const gangMembersRelations = relations(gangMembers, ({ one }) => ({
	gang: one(gangs, {
		fields: [gangMembers.gangId],
		references: [gangs.id],
	}),
}));


// db/schema.ts - добавить в файл после определения таблиц

// Индексы
// export const indexes = {

// };

// В миграции или при инициализации БД выполнить:
// for (const index of Object.values(indexes)) {
//   await db.execute(index);
// }
// Ошибки пользователя по конкретным задачам тренажёра — используются
// босс-экзаменом (слабые места выпадают чаще). wrong_count растёт на ошибке,
// уменьшается на верном ответе.
export const tChallengeMistakes = pgTable('t_challenge_mistakes', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	t_challengeId: integer('t_challenge_id').references(() => t_challenges.id, { onDelete: 'cascade' }).notNull(),
	wrongCount: integer('wrong_count').notNull().default(0),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Недельная битва банд (2026-09-30). Неделя — пн 00:00–вс 24:00 по
// времени БД (Europe/Moscow), считается date_trunc('week', ...) в SQL
// (lib/gangWeek.ts). Итоги прошлой недели подводятся "лениво" — при первом
// заходе на /gang или /gangs после её окончания.
export const gangWeekWinners = pgTable('gang_week_winners', {
	weekStart: timestamp('week_start').primaryKey(),
	// null — на неделе ни одна банда не набрала очков, награды нет.
	gangId: integer('gang_id').references(() => gangs.id, { onDelete: 'set null' }),
	score: integer('score').notNull().default(0),
	settledAt: timestamp('settled_at').defaultNow(),
});

// Приз победителям недели — редкий кейс каждому участнику банды-победителя
// (состав на момент подведения итогов). claimed — кейс уже открыт.
export const gangWeekRewards = pgTable('gang_week_rewards', {
	id: serial('id').primaryKey(),
	weekStart: timestamp('week_start').notNull(),
	userId: text('user_id').notNull(),
	gangId: integer('gang_id'),
	claimed: boolean('claimed').notNull().default(false),
	claimedAt: timestamp('claimed_at'),
});

// Оценка урока учеником («Насколько понятен был урок?», 1–4) — показывается
// после пошаговых разборов (*WALK). user_id null — гость пробного урока.
// comment — «что было непонятно», только для плохих оценок.
export const lessonRatings = pgTable('lesson_ratings', {
	id: serial('id').primaryKey(),
	tLessonId: integer('t_lesson_id').notNull().references(() => t_lessons.id, { onDelete: 'cascade' }),
	userId: text('user_id'),
	score: integer('score').notNull(),
	comment: text('comment'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Проверка спроса на подписку PRO (2026-10-10, «фейковая дверь», app/(main)/pro):
// event 'view' — открыл экран с ценой, 'want' — нажал «Хочу PRO» (одна строка на ученика).
// Денег не берём; создано прямым SQL (уникальный индекс на user_id WHERE event = 'want').
export const proInterest = pgTable('pro_interest', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	event: text('event').notNull(),
	source: text('source'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Оплаты PRO через ЮKassa (2026-10-27, lib/proPayments.ts). Создано прямым SQL, даты с часовым поясом.
// applied_at — PRO уже продлён по этой оплате (защита от двойного продления: webhook + проверка со страницы).
export const proPayments = pgTable('pro_payments', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	ykPaymentId: text('yk_payment_id').unique(),
	amountRub: integer('amount_rub').notNull(),
	days: integer('days').notNull(),
	status: text('status').notNull().default('new'),
	test: boolean('test').notNull().default(false),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	paidAt: timestamp('paid_at', { withTimezone: true }),
	appliedAt: timestamp('applied_at', { withTimezone: true }),
	// Чек в «Мой налог» (lib/moyNalog.ts): uuid и ссылка; receipt_error — почему не пробился (тогда пробить вручную).
	receiptUuid: text('receipt_uuid'),
	receiptUrl: text('receipt_url'),
	receiptError: text('receipt_error'),
});

// Вход в «Мой налог» для автоматических чеков (одна строка id = 1). Создано прямым SQL.
export const nalogAuth = pgTable('nalog_auth', {
	id: integer('id').primaryKey(),
	inn: text('inn'),
	deviceId: text('device_id'),
	refreshToken: text('refresh_token'),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// События воронки по посетителю (cookie ggVid): 'visit' — первый заход или переход по utm-метке,
// 'trial_start' — гость открыл пробный урок, 'register' — завёл аккаунт. lib/attribution.ts, /admin/funnel.
export const visitorEvents = pgTable('visitor_events', {
	id: serial('id').primaryKey(),
	visitorId: text('visitor_id').notNull(),
	userId: text('user_id'),
	event: text('event').notNull(),
	path: text('path'),
	utmSource: text('utm_source'),
	utmMedium: text('utm_medium'),
	utmCampaign: text('utm_campaign'),
	utmContent: text('utm_content'),
	referrer: text('referrer'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
});

// «Сфоткай задачу» (2026-10-15, lib/photoTask.ts): каждый разбор фото — строка. Само фото не храним.
// error — если разбор не удался (такие не считаются в дневной лимит). Создано прямым SQL.
export const photoTaskRequests = pgTable('photo_task_requests', {
	id: serial('id').primaryKey(),
	userId: text('user_id').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	model: text('model'),
	escalated: boolean('escalated').notNull().default(false),
	readable: boolean('readable'),
	confidence: text('confidence'),
	problemText: text('problem_text'),
	topics: jsonb('topics'),
	lessonIds: jsonb('lesson_ids'),
	missingTopics: jsonb('missing_topics'),
	inputTokens: integer('input_tokens'),
	outputTokens: integer('output_tokens'),
	bonusLessonIds: jsonb('bonus_lesson_ids'),
	error: text('error'),
});

// «Урок по теме сделан» (админка /admin/build-topics): ученикам с этой темой в missing_topics — ачивка «Соавтор».
export const photoTopicCovered = pgTable('photo_topic_covered', {
	id: serial('id').primaryKey(),
	topic: text('topic').notNull(),
	lessonId: integer('lesson_id').notNull(),
	createdAt: timestamp('created_at').notNull().defaultNow(),
});
