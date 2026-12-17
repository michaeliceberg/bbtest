// lib/achievements.ts
//
// Серверное ядро ачиевок (Steam-стиль). НЕ server action (нет 'use server') — клиент не должен
// вызывать выдачу напрямую; публичные действия — actions/achievements.ts (по сессии).
// Каталог — lib/achievementsCatalog.ts.

import 'server-only';
import { CAT_DREAMS } from '@/lib/catDreams';
import db from '@/db/drizzle';
import { sql } from 'drizzle-orm';
import { ACHIEVEMENT_BY_KEY, ACHIEVEMENTS, NEWBIE_DAYS, NEWBIE_LOUD_KEYS, QUIET_KEYS, toDTO, type AchievementDTO } from '@/lib/achievementsCatalog';
import { HIDDEN_T_COURSE_IDS } from '@/lib/trainer-topic';
import { STEP_BY_STEP_CHALLENGE_TYPES } from '@/lib/trainerStageFlags';
import { ZN_DICT } from '@/lib/zaNauku';
import { wardrobeStateKeys } from '@/lib/wardrobeStateKeys';
import { isWalkTLessonSql } from '@/lib/tLessonPassed';

type Row = Record<string, unknown>;
const rows = async (q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as Row[];
const num = (v: unknown) => Number(v ?? 0);

const hiddenList = sql.raw(HIDDEN_T_COURSE_IDS.join(','));
const stepTypes = sql.raw(Array.from(STEP_BY_STEP_CHALLENGE_TYPES).map((t) => `'${t}'`).join(','));

// Выдаёт ачивки (повторно не выдаётся). Возвращает только НОВЫЕ. seen=true — тост показывать не нужно
// (тихая выдача при первичной сверке), seen=false — клиент подхватит и покажет тост.
export async function unlockAchievements(userId: string, keys: string[], opts: { seen?: boolean } = {}): Promise<AchievementDTO[]> {
	const order = (k: string) => ACHIEVEMENTS.findIndex((a) => a.key === k);
	const valid = Array.from(new Set(keys)).filter((k) => ACHIEVEMENT_BY_KEY[k]).sort((a, b) => order(a) - order(b));
	if (!valid.length) return [];
	const seen = opts.seen ?? false;

	// Новичок (первая неделя): громко только вехи и не больше одной за день; остальное тихо в коллекцию.
	const first = await rows(sql`SELECT min(unlocked_at) AS t FROM achievement_unlocks WHERE user_id = ${userId}`);
	const firstAt = first[0]?.t ? new Date(String(first[0].t)).getTime() : null;
	const newbie = firstAt === null || Date.now() - firstAt < NEWBIE_DAYS * 86400_000;
	let loudToday = 0;
	if (newbie) {
		const loudKeys = sql.raw(Array.from(NEWBIE_LOUD_KEYS).map((k) => `'${k}'`).join(','));
		const c = await rows(sql`
			SELECT count(*) AS n FROM achievement_unlocks
			WHERE user_id = ${userId} AND NOT muted AND key IN (${loudKeys})
				AND (unlocked_at AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Moscow' >= date_trunc('day', now() AT TIME ZONE 'Europe/Moscow')`);
		loudToday = num(c[0]?.n);
	}

	const out: AchievementDTO[] = [];
	for (const key of valid) {
		let muted = QUIET_KEYS.has(key);
		if (!muted && newbie) {
			if (!NEWBIE_LOUD_KEYS.has(key) || loudToday >= 1) muted = true;
			else loudToday++;
		}
		const r = await rows(sql`
			INSERT INTO achievement_unlocks (user_id, key, seen, muted) VALUES (${userId}, ${key}, ${seen || muted}, ${muted})
			ON CONFLICT (user_id, key) DO NOTHING RETURNING key`);
		if (r.length && !muted) out.push(toDTO(ACHIEVEMENT_BY_KEY[key]));
	}
	return out;
}

export async function bumpCounter(userId: string, key: string, delta = 1): Promise<number> {
	const r = await rows(sql`
		INSERT INTO achievement_counters (user_id, key, value) VALUES (${userId}, ${key}, ${delta})
		ON CONFLICT (user_id, key) DO UPDATE SET value = achievement_counters.value + ${delta} RETURNING value`);
	return num(r[0]?.value);
}

// Всё, что можно вывести из данных в базе (поэтому годится и для сверки задним числом).
export async function computeStateKeys(userId: string): Promise<string[]> {
	const keys: string[] = [];

	const up = await rows(sql`SELECT pizza_slices, dodo_promo_code, cat_stage, cat_feed_best, cat_fat, hearts FROM user_progress WHERE user_id = ${userId}`);
	if (up.length) {
		keys.push('hello_world');
		if (num(up[0].hearts) <= 0) keys.push('lives_rip');
		if (num(up[0].pizza_slices) >= 8 || up[0].dodo_promo_code) keys.push('pizza_full');
		if (num(up[0].cat_stage) >= 2) keys.push('cat_home');
		for (const d of [10, 50, 100]) if (num(up[0].cat_feed_best) >= d) keys.push(`cat_feed_${d}`);
		if (num(up[0].cat_fat) >= 1) keys.push('shop_potion');
	}
	keys.push(...(await wardrobeStateKeys(userId).catch(() => [])));

	// Уроки тренажёра: каждая строка t_lesson_progress с training_pts>0 — завершённое прохождение.
	const lp = await rows(sql`
		SELECT count(DISTINCT p.t_lesson_id) AS lessons,
			count(DISTINCT p.t_lesson_id) FILTER (WHERE c.course_id = 11) AS math_lessons,
			count(DISTINCT p.t_lesson_id) FILTER (WHERE c.course_id = 12) AS phys_lessons,
			bool_or(p.done_wrong = 0) AS clean_any,
			bool_or(p.done_wrong > 0) AS any_mistake,
			bool_or(l.title ILIKE '%босс-экзамен%') AS boss,
			bool_or(extract(hour FROM (p.date_done AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Moscow') >= 23) AS night,
			bool_or(extract(hour FROM (p.date_done AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Moscow') < 7) AS early
		FROM t_lesson_progress p
		JOIN t_lessons l ON l.id = p.t_lesson_id
		JOIN t_units u ON u.id = l.t_unit_id
		JOIN t_courses c ON c.id = u.t_course_id
		WHERE p.user_id = ${userId} AND p.training_pts > 0`);
	const L = lp[0] ?? {};
	const lessons = num(L.lessons);
	if (num(L.math_lessons) > 0) keys.push('first_math');
	if (num(L.phys_lessons) > 0) keys.push('first_physics');
	if (lessons >= 10) keys.push('lessons_10');
	if (lessons >= 50) keys.push('lessons_50');
	if (lessons >= 100) keys.push('lessons_100');
	if (L.clean_any) keys.push('lesson_clean');
	if (L.any_mistake) keys.push('first_mistake');
	if (L.boss) keys.push('boss_first');
	if (L.night) keys.push('night_owl');
	if (L.early) keys.push('early_bird');

	// 5 последних завершённых прохождений подряд без ошибок.
	const last5 = await rows(sql`
		SELECT done_wrong FROM t_lesson_progress WHERE user_id = ${userId} AND training_pts > 0
		ORDER BY date_done DESC, id DESC LIMIT 5`);
	if (last5.length === 5 && last5.every((r) => num(r.done_wrong) === 0)) keys.push('clean_5');

	// Прошёл разбор «Урок» (степбайстеп) без ошибок.
	const sc = await rows(sql`
		SELECT 1 FROM t_lesson_progress p
		WHERE p.user_id = ${userId} AND p.training_pts > 0 AND p.done_wrong = 0
			AND EXISTS (SELECT 1 FROM t_challenges ch WHERE ch.lesson_id = p.t_lesson_id AND ch.type::text IN (${stepTypes}))
		LIMIT 1`);
	if (sc.length) keys.push('step_clean');

	// Целая тема / весь тренажёр: все уроки пройдены (видимые курсы).
	const done = sql`(SELECT DISTINCT t_lesson_id FROM t_lesson_progress WHERE user_id = ${userId} AND training_pts > 0)`;
	const units = await rows(sql`
		SELECT u.id, count(l.id) AS total, count(d.t_lesson_id) AS done
		FROM t_units u
		JOIN t_courses c ON c.id = u.t_course_id AND c.id NOT IN (${hiddenList})
		JOIN t_lessons l ON l.t_unit_id = u.id
		LEFT JOIN ${done} d ON d.t_lesson_id = l.id
		GROUP BY u.id`);
	if (units.some((r) => num(r.total) >= 2 && num(r.done) === num(r.total))) keys.push('unit_done');
	for (const [courseId, key] of [[11, 'all_math'], [12, 'all_physics']] as const) {
		const r = await rows(sql`
			SELECT count(l.id) AS total, count(d.t_lesson_id) AS done
			FROM t_courses c
			JOIN t_units u ON u.t_course_id = c.id
			JOIN t_lessons l ON l.t_unit_id = u.id
			LEFT JOIN ${done} d ON d.t_lesson_id = l.id
			WHERE c.course_id = ${courseId} AND c.id NOT IN (${hiddenList})`);
		if (num(r[0]?.total) > 0 && num(r[0]?.done) === num(r[0]?.total)) keys.push(key);
	}

	// Серия дней (рекордная).
	const st = await rows(sql`SELECT COALESCE(MAX(longest_streak), 0) AS best FROM user_course_progress WHERE user_id = ${userId}`);
	const best = num(st[0]?.best);
	if (best >= 3) keys.push('streak_3');
	if (best >= 7) keys.push('streak_7');
	if (best >= 30) keys.push('streak_30');

	// Домашние задания (completed).
	const hw = await rows(sql`SELECT count(*) AS n FROM user_homework WHERE user_id = ${userId} AND status = 'completed'`);
	const hwN = num(hw[0]?.n);
	if (hwN >= 1) keys.push('hw_first');
	if (hwN >= 10) keys.push('hw_10');
	if (hwN >= 50) keys.push('hw_50');

	// Друзья и банды.
	const inv = await rows(sql`SELECT count(*) AS n FROM user_progress WHERE invited_by_user_id = ${userId}`);
	if (num(inv[0]?.n) > 0) keys.push('invite_first');
	const pl = await rows(sql`SELECT 1 FROM parent_links WHERE student_id = ${userId} AND is_active LIMIT 1`);
	if (pl.length) keys.push('parent_link');
	const fl = await rows(sql`
		SELECT 1 FROM user_progress f WHERE f.invited_by_user_id = ${userId}
			AND EXISTS (SELECT 1 FROM t_lesson_progress p WHERE p.user_id = f.user_id AND p.training_pts > 0) LIMIT 1`);
	if (fl.length) keys.push('friend_lesson');
	const g = await rows(sql`SELECT 1 FROM gangs WHERE creator_user_id = ${userId} LIMIT 1`);
	if (g.length) keys.push('gang_create');

	// Сундуки: история открытых кейсов — использованные ключи (case_keys, по редкости) и счётчик
	// chests_opened из барабана (там же кейсы квестов/хода/битвы банд, у которых ключей нет).
	const ck = await rows(sql`
		SELECT tier, count(*) AS n FROM case_keys WHERE user_id = ${userId} AND used_at IS NOT NULL GROUP BY tier`);
	let opened = 0;
	for (const r of ck) {
		opened += num(r.n);
		if (['common', 'rare', 'mythic', 'mega'].includes(String(r.tier))) keys.push(`chest_${r.tier}`);
	}
	const cc = await rows(sql`SELECT value FROM achievement_counters WHERE user_id = ${userId} AND key = 'chests_opened'`);
	if (Math.max(opened, num(cc[0]?.value)) >= 10) keys.push('chests_10');

	// Билд на задачу (photo_task_requests): сканы, «со звёздочкой», 0 уроков, собранный билд, соавтор.
	// Сбой этого блока не должен останавливать остальные ачивки ученика.
	const ph = await rows(sql`
		SELECT count(*) FILTER (WHERE error IS NULL AND readable) AS scans,
			bool_or(escalated AND readable) AS star,
			bool_or(readable AND jsonb_array_length(coalesce(lesson_ids, '[]'::jsonb)) = 0
				AND jsonb_array_length(coalesce(missing_topics, '[]'::jsonb)) > 0) AS explorer,
			bool_or(readable AND jsonb_array_length(coalesce(lesson_ids, '[]'::jsonb)) > 0 AND NOT EXISTS (
				SELECT 1 FROM jsonb_array_elements_text(lesson_ids) AS lid
				WHERE NOT EXISTS (SELECT 1 FROM t_lesson_progress p WHERE p.user_id = ${userId} AND p.training_pts > 0 AND p.t_lesson_id = lid::int)
			)) AS done,
			bool_or(EXISTS (SELECT 1 FROM photo_topic_covered c WHERE coalesce(missing_topics, '[]'::jsonb) ? c.topic)) AS coauthor
		FROM photo_task_requests WHERE user_id = ${userId}`).catch((e) => { console.error('[achievements] photo block failed', e); return [] as Awaited<ReturnType<typeof rows>>; });
	const P = ph[0] ?? {};
	const scans = num(P.scans);
	if (scans >= 1) keys.push('build_first');
	if (scans >= 10) keys.push('build_hunter_10');
	if (scans >= 50) keys.push('build_hunter_50');
	if (P.star) keys.push('build_star');
	if (P.explorer) keys.push('build_explorer');
	if (P.done) keys.push('build_done');
	if (P.coauthor) keys.push('build_coauthor');

	// «Непонятно» в разборах: первая отправка, отправка со своими словами, 5 разных уроков (не 5 нажатий — без фарма)
	const ur = await rows(sql`
		SELECT count(*) AS n, bool_or(has_comment) AS comment, count(DISTINCT path) AS lessons
		FROM unclear_reports WHERE user_id = ${userId}`);
	const U = ur[0] ?? {};
	if (num(U.n) >= 1) keys.push('unclear_first');
	if (U.comment) keys.push('unclear_comment');
	if (num(U.lessons) >= 5) keys.push('unclear_5');

	// «Крупицы»: разные слова, угаданные с первой попытки; три верных подряд — по последним трём ответам
	const dr = await rows(sql`
		SELECT count(DISTINCT word) FILTER (WHERE correct) AS words,
			(SELECT bool_and(correct) AND count(*) = 3 FROM (SELECT correct FROM fiztech_dict_answers
				WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 3) t) AS row3
		FROM fiztech_dict_answers WHERE user_id = ${userId}`);
	const D = dr[0] ?? {};
	if (num(D.words) >= 1) keys.push('dict_first');
	if (D.row3) keys.push('dict_row3');
	if (num(D.words) >= 10) keys.push('dict_10');
	if (num(D.words) >= 25) keys.push('dict_25');

	// Сны котика: разные решённые загадки и максимум решённых за одну ночь
	const cd = await rows(sql`
		SELECT count(DISTINCT dream_id) FILTER (WHERE correct) AS solved,
			coalesce((SELECT max(c) FROM (SELECT count(DISTINCT dream_id) AS c FROM cat_dream_answers
				WHERE user_id = ${userId} AND correct GROUP BY night_key) t), 0) AS night_max
		FROM cat_dream_answers WHERE user_id = ${userId}`);
	const CD = cd[0] ?? {};
	if (num(CD.solved) >= 1) keys.push('dream_first');
	if (num(CD.night_max) >= 5) keys.push('dream_night5');
	if (num(CD.solved) >= 10) keys.push('dream_10');
	if (num(CD.solved) >= 20) keys.push('dream_20');
	if (num(CD.solved) >= CAT_DREAMS.length) keys.push('dream_all');
	if (num(D.words) >= ZN_DICT.length) keys.push('dict_all');

	// Медали юнитов — та же логика, что на карте и в меню (GetTUnitCompletionPercent): урок засчитан, если пройден
	// с точностью ≥50% (пошаговый разбор — пройден до конца). Бронза — хоть один урок, серебро — половина, золото — все.
	const ml = await rows(sql`
		SELECT count(l.id) AS total, count(d.t_lesson_id) AS done
		FROM t_units u
		JOIN t_courses c ON c.id = u.t_course_id AND c.id NOT IN (${hiddenList})
		JOIN t_lessons l ON l.t_unit_id = u.id
		LEFT JOIN (SELECT DISTINCT p.t_lesson_id FROM t_lesson_progress p
			WHERE p.user_id = ${userId} AND p.training_pts > 0
				AND (p.done_right_percent >= 50 OR ${isWalkTLessonSql(sql.raw('p.t_lesson_id'))})) d ON d.t_lesson_id = l.id
		GROUP BY u.id`);
	let bronze = 0, silver = 0, gold = 0;
	for (const r of ml) {
		const t = num(r.total), d = num(r.done);
		if (!t || !d) continue;
		if (d >= t) gold++; else if (d / t >= 0.5) silver++; else bronze++;
	}
	if (bronze || silver || gold) keys.push('medal_bronze_first');
	if (silver || gold) keys.push('medal_silver_first');
	if (gold) keys.push('medal_gold_first');
	if (bronze && silver && gold) keys.push('medal_triple');
	if (bronze >= 5) keys.push('medal_bronze_5');
	if (gold >= 3) keys.push('medal_gold_3');
	if (gold >= 5) keys.push('medal_gold_5');

	// «Штурм» (lib/storm.ts, storm_runs)
	const storms = await rows(sql`
		SELECT count(*) AS runs, count(won_at) AS won,
			bool_or(won_at IS NOT NULL AND won_at <= started_at + interval '5 minutes') AS fast
		FROM storm_runs WHERE user_id = ${userId}`);
	if (storms.length) {
		if (num(storms[0].runs) >= 1) keys.push('storm_start');
		if (num(storms[0].won) >= 1) keys.push('storm_first');
		if (storms[0].fast) keys.push('storm_fast');
		if (num(storms[0].won) >= 5) keys.push('storm_5');
	}

	return keys;
}

// Сверка по данным: выдаёт то, что уже выполнено. Если у пользователя ещё нет ни одной ачивки
// (первый заход после появления системы) — выдаёт тихо, без потока тостов.
export async function syncAchievements(userId: string, opts: { silent?: boolean } = {}): Promise<AchievementDTO[]> {
	const existing = await rows(sql`SELECT 1 FROM achievement_unlocks WHERE user_id = ${userId} LIMIT 1`);
	const silent = opts.silent || existing.length === 0;
	let keys: string[] = [];
	try {
		keys = await computeStateKeys(userId);
	} catch (e) {
		console.error('[achievements] computeStateKeys failed', e);
		return [];
	}
	const fresh = await unlockAchievements(userId, keys, { seen: silent });
	// «Настоящий король» — когда получены все остальные.
	const cnt = await rows(sql`SELECT count(*) AS n FROM achievement_unlocks WHERE user_id = ${userId} AND key <> 'all_achievements'`);
	if (num(cnt[0]?.n) >= ACHIEVEMENTS.length - 1) {
		fresh.push(...(await unlockAchievements(userId, ['all_achievements'], { seen: silent })));
	}
	return fresh;
}

// Есть ли у пользователя ачивка (например, «Кот Шрёдингера» — после неё коробка из ангара пропадает).
export async function hasAchievement(userId: string, key: string): Promise<boolean> {
	const r = await rows(sql`SELECT 1 FROM achievement_unlocks WHERE user_id = ${userId} AND key = ${key} LIMIT 1`);
	return r.length > 0;
}

// Сколько наград за ачивки ещё не забрано (число на пункте меню «Ачивки»).
export async function countUnclaimedAchievements(userId: string): Promise<number> {
	const r = await rows(sql`SELECT count(*) AS n FROM achievement_unlocks WHERE user_id = ${userId} AND claimed_at IS NULL`);
	return num(r[0]?.n);
}

// Ачивка самого приглашающего, когда друг что-то сделал (тост покажется при его следующем заходе).
export async function syncInviterOf(userId: string): Promise<void> {
	const r = await rows(sql`SELECT invited_by_user_id AS inviter FROM user_progress WHERE user_id = ${userId}`);
	const inviter = r[0]?.inviter ? String(r[0].inviter) : null;
	if (inviter) await syncAchievements(inviter).catch(() => {});
}
