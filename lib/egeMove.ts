import 'server-only'

// lib/egeMove.ts
//
// «Ход» по башне ЕГЭ (/path → /move/[id]): 1 урок тренажёра + N задач задачника
// одного задания экзамена. Шаги: 'trainer' → 'tasks' → 'done'.
// Задача «сделана» в ходе, когда на неё ответили (верно или нет); в копилку
// идут только верные — неверную можно перерешать через 24 часа, как в задачнике.

import { sql, and, eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { egeMoves, questPoints, userProgress } from '@/db/schema'
import { getEgeMap, getEgeSetValue } from '@/lib/egeMap'
import { getTrainerKeysByTask } from '@/lib/egeTrainerLinks'
import type { LessonCaseTier } from '@/lib/caseRewards'

export type EgeMoveRow = typeof egeMoves.$inferSelect
type Row = Record<string, unknown>

// Незаконченный ход старше 3 дней не продолжаем — соберём новый.
const ACTIVE_MOVE_MAX_AGE_DAYS = 3

export const moveChallengeIds = (m: EgeMoveRow) => m.challengeIds.split(',').filter(Boolean).map(Number)

export async function getEgeMove(id: number, userId: string): Promise<EgeMoveRow | null> {
    const m = await db.query.egeMoves.findFirst({ where: and(eq(egeMoves.id, id), eq(egeMoves.userId, userId)) })
    return m ?? null
}

export async function getActiveEgeMove(userId: string): Promise<EgeMoveRow | null> {
    const rows = (await db.execute(sql`
        SELECT id FROM ege_moves
        WHERE user_id = ${userId} AND step <> 'done'
          AND created_at > now() - make_interval(days => ${ACTIVE_MOVE_MAX_AGE_DAYS})
        ORDER BY id DESC LIMIT 1`)) as unknown as Row[]
    return rows[0] ? getEgeMove(Number(rows[0].id), userId) : null
}

// Собирает новый ход по «следующему ходу» карты: конкретный урок тренажёра
// (если вся тема пройдена — повторяем первый урок темы) и конкретные задачи
// задачника — ещё не решённые верно и не решавшиеся в последние 24 часа.
export async function createEgeMove(userId: string): Promise<EgeMoveRow | null> {
    const map = await getEgeMap(userId)
    const mv = map.move
    if (!mv) return null
    const st = mv.station

    let tLessonId: number | null = null
    const href = mv.trainerLesson?.href.match(/\/t-lesson\/(\d+)/)
    if (href) tLessonId = Number(href[1])
    else if (st.tUnitIds.length) {
        const r = (await db.execute(sql`
            SELECT id FROM t_lessons WHERE t_unit_id = ${st.tUnitIds[0]} ORDER BY "order", id LIMIT 1`)) as unknown as Row[]
        if (r[0]) tLessonId = Number(r[0].id)
    }

    // Задачи задания ещё под брезентом (тренажёры к нему не пройдены, задач не решено — как в ангаре, lib/hangar.ts):
    // сет из двух уроков тренажёра — закуска и основное, без задач.
    let tLessonId2: number | null = null
    let lockedLessons = false
    let ids: number[] = []
    const keys = (await getTrainerKeysByTask(userId))[st.num] ?? []
    const locked = keys.length > 0 && keys.filter((k) => k.percent > 0).length < keys.length && st.courseSolved === 0
    if (locked) {
        const unitIds = keys.map((k) => k.tUnitId)
        const r = (await db.execute(sql`
            SELECT tl.id FROM t_lessons tl
            WHERE tl.t_unit_id IN ${sql.raw(`(${unitIds.join(',')})`)}
              AND NOT EXISTS (SELECT 1 FROM t_lesson_progress p WHERE p.t_lesson_id = tl.id AND p.user_id = ${userId} AND p.training_pts > 0)
            ORDER BY array_position(${sql.raw(`ARRAY[${unitIds.join(',')}]`)}, tl.t_unit_id), tl."order", tl.id
            LIMIT 2`)) as unknown as Row[]
        if (r[0]) {
            tLessonId = Number(r[0].id)
            tLessonId2 = r[1] ? Number(r[1].id) : null
            lockedLessons = true
        }
        // Непройденных уроков в этих темах не осталось — «брезент» не держим, даём обычный сет с задачами
        // (2026-12-02: у ученика был сет «тренажёр + без задач» на уже пройденном уроке, задачник не открывался).
    }
    if (!lockedLessons) ids = await pickMoveTasks(userId, st.unitIds, mv.tasks?.count ?? 0, [])
    if (!tLessonId && ids.length === 0) return null
    // Сет без задач с уже пройденным уроком — это «пройди тот же урок ещё раз за сундук»: не собираем (2026-12-02, фарм сундуков).
    if (tLessonId && !tLessonId2 && ids.length === 0) {
        const passed = (await db.execute(sql`
            SELECT 1 FROM t_lesson_progress WHERE user_id = ${userId} AND t_lesson_id = ${tLessonId} AND training_pts > 0 LIMIT 1`)) as unknown as Row[]
        if (passed.length > 0) return null
    }

    const [row] = await db.insert(egeMoves).values({
        userId, taskNum: st.num, tLessonId, tLessonId2,
        challengeIds: ids.join(','),
        targetTasks: ids.length,
        step: tLessonId ? 'trainer' : 'tasks',
        fromPrimary: map.primary,
        // Время пишем из приложения, как и challenge_progress.date_done (колонки без
        // часового пояса): иначе сравнение «ответил после начала хода» съезжает на часы.
        createdAt: new Date(),
    }).returning()
    return row
}

export function nextStepAfter(m: EgeMoveRow, from: string): string {
    if (from === 'trainer' && m.tLessonId2) return 'trainer2'
    if (from === 'trainer' || from === 'trainer2') return moveChallengeIds(m).length ? 'tasks' : 'done'
    return 'done'
}

// Сет закрыт — единственная точка: шаг 'done', +10 очков и запись в quest_points (битва банд +2,
// бонус за приглашение). Атомарно по шагу: награда выдаётся один раз. Возвращает false, если шаг уже сменился.
export const SET_POINT_REWARD = 10
export async function finishEgeMove(m: EgeMoveRow, from: string): Promise<boolean> {
    const done = await db.update(egeMoves)
        .set({ step: 'done', finishedAt: new Date() })
        .where(and(eq(egeMoves.id, m.id), eq(egeMoves.step, from)))
        .returning({ id: egeMoves.id })
    if (done.length === 0) return false
    await db.update(userProgress).set({ points: sql`${userProgress.points} + ${SET_POINT_REWARD}` }).where(eq(userProgress.userId, m.userId))
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    await db.insert(questPoints).values({ userId: m.userId, questKey: `set-${m.id}`, date: today }).onConflictDoNothing()
    // числа финального экрана фиксируем сразу; не вышло — посчитаются при открытии экрана
    await getSetResult(m).catch((e) => console.error('[ege-move] set result failed', e))
    return true
}

// Что сет добавил в копилку (первичные баллы): считается один раз и запоминается в ходе.
export async function getSetResult(m: EgeMoveRow): Promise<{ before: number; after: number }> {
    const fresh = await getEgeMove(m.id, m.userId)
    if (fresh && fresh.setBefore !== null && fresh.setAfter !== null) return { before: fresh.setBefore, after: fresh.setAfter }
    // created_at пишет приложение (UTC), date_done урока — БД в своём поясе (см. lib/setBar.ts)
    const since = sql`(${m.createdAt.toISOString()}::timestamptz AT TIME ZONE current_setting('TimeZone'))`
    const newLessons: number[] = []
    for (const id of [m.tLessonId, m.tLessonId2]) {
        if (!id) continue
        const r = (await db.execute(sql`
            SELECT coalesce(bool_or(date_done >= ${since}), false) AS now, coalesce(bool_or(date_done < ${since}), false) AS earlier
            FROM t_lesson_progress WHERE user_id = ${m.userId} AND t_lesson_id = ${id} AND training_pts > 0`)) as unknown as Row[]
        // повтор уже пройденного урока в копилку ничего не добавляет
        if (r[0]?.now && !r[0]?.earlier) newLessons.push(id)
    }
    const ids = moveChallengeIds(m)
    const solved = ids.length ? ((await db.execute(sql`
        SELECT DISTINCT challenge_id AS id FROM challenge_progress
        WHERE user_id = ${m.userId} AND done_right AND challenge_id IN ${sql.raw(`(${ids.join(',')})`)}
          AND date_done >= ${m.createdAt.toISOString()}`)) as unknown as Row[]).map((r) => Number(r.id)) : []
    const res = await getEgeSetValue(m.userId, newLessons, solved)
    await db.update(egeMoves).set({ setBefore: res.before, setAfter: res.after }).where(and(eq(egeMoves.id, m.id), eq(egeMoves.step, 'done')))
    return res
}

// Сундук сета растёт с числом сетов, съеденных за день (по Москве): 1-й — обычный, 2-й — редкий, 3-й и дальше — мифический.
// finished_at пишется из приложения (UTC без часового пояса), поэтому +3 часа.
export const SET_TIER_BY_COUNT: LessonCaseTier[] = ['common', 'rare', 'mythic']
export const setTierOf = (n: number): LessonCaseTier => SET_TIER_BY_COUNT[Math.min(Math.max(n, 1), SET_TIER_BY_COUNT.length) - 1]

/** Номер этого сета среди съеденных сегодня (для незаконченного — каким он будет, если доесть). */
export async function setNumberToday(userId: string, m: EgeMoveRow | null): Promise<number> {
    const rows = (await db.execute(sql`
        SELECT count(*)::int AS n FROM ege_moves
        WHERE user_id = ${userId} AND step = 'done' AND finished_at IS NOT NULL
          AND (finished_at + interval '3 hours')::date = (now() AT TIME ZONE 'Europe/Moscow')::date
          ${m && m.step === 'done' ? sql`AND id <= ${m.id}` : sql``}`)) as unknown as Row[]
    const n = Number(rows[0]?.n ?? 0)
    return m && m.step === 'done' ? Math.max(1, n) : n + 1
}

// Задачи хода в той же форме, что getLesson().challenges (для app/lesson/quiz.tsx),
// в порядке, заданном в ходе.
export async function getMoveChallenges(m: EgeMoveRow, userId: string) {
    const ids = moveChallengeIds(m)
    if (!ids.length) return []
    const rows = await db.query.challenges.findMany({
        where: (c, { inArray }) => inArray(c.id, ids),
        with: {
            challengeOptions: true,
            challengeProgress: { where: (cp, { eq: e }) => e(cp.userId, userId) },
            skillTags: { with: { t_unit: { with: { t_lessons: { orderBy: (t, { asc }) => [asc(t.order)] } } } } },
        },
    })
    const byId = new Map(rows.map((r) => [r.id, r]))
    return ids.map((id) => byId.get(id)).filter((c): c is NonNullable<typeof c> => !!c).map((c) => ({
        ...c,
        completed: c.challengeProgress.length > 0 && c.challengeProgress.every((p) => p.completed),
    }))
}

// Законченный ход с ещё не открытым кейсом (ученик ушёл с финала хода) — плашка на «Моём пути».
export async function getUnclaimedMoveCase(userId: string): Promise<{ id: number; taskNum: number } | null> {
    const rows = (await db.execute(sql`
        SELECT id, task_num FROM ege_moves
        WHERE user_id = ${userId} AND step = 'done' AND NOT case_claimed
        ORDER BY id DESC LIMIT 1`)) as unknown as Row[]
    return rows[0] ? { id: Number(rows[0].id), taskNum: Number(rows[0].task_num) } : null
}

// Задачи для хода: ещё не решённые верно и не решавшиеся последние сутки, не из exclude.
// preferNumeric — сначала задачи с числовым ответом (их в ходе даём клавиатурой, наугад не подобрать).
async function pickMoveTasks(userId: string, units: number[], count: number, exclude: number[], preferNumeric = false): Promise<number[]> {
    if (count <= 0 || !units.length) return []
    const ex = exclude.length ? sql.raw(`AND c.id NOT IN (${exclude.join(',')})`) : sql``
    const numericFirst = preferNumeric
        ? sql.raw(`(c.type = 'ASSIST' AND EXISTS (SELECT 1 FROM challenge_options o WHERE o.challenge_id = c.id AND o.correct AND trim(o.text) ~ '^-?[0-9]+([.,][0-9]+)?$')) DESC,`)
        : sql``
    const rows = (await db.execute(sql`
        SELECT c.id FROM challenges c JOIN lessons l ON l.id = c.lesson_id
        WHERE l.unit_id IN ${sql.raw(`(${units.join(',')})`)} ${ex}
          AND NOT EXISTS (SELECT 1 FROM challenge_progress cp WHERE cp.challenge_id = c.id AND cp.user_id = ${userId}
                          AND (cp.done_right OR cp.date_done > now() - interval '24 hours'))
        ORDER BY ${numericFirst} array_position(${sql.raw(`ARRAY[${units.join(',')}]`)}, l.unit_id), l."order", c."order", c.id
        LIMIT ${count}`)) as unknown as Row[]
    return rows.map((r) => Number(r.id))
}

const unitsOfTask = async (taskNum: number): Promise<number[]> => {
    const rows = (await db.execute(sql`
        SELECT l.ref_id FROM ege_task_links l JOIN ege_tasks t ON t.id = l.task_id
        WHERE t.num = ${taskNum} AND t.subject = 'math_profile' AND l.kind = 'unit'`)) as unknown as Row[]
    return rows.map((r) => Number(r.ref_id))
}

export const moveTarget = (m: EgeMoveRow) => m.targetTasks ?? moveChallengeIds(m).length

// Состояние задач хода: ответ засчитывается, если дан после начала хода.
export async function moveTaskStatus(m: EgeMoveRow, userId: string) {
    const ids = moveChallengeIds(m)
    const target = moveTarget(m)
    if (!ids.length) return { target, correct: 0, wrong: 0, pending: 0 }
    const rows = (await db.execute(sql`
        SELECT challenge_id, bool_or(done_right) AS right FROM challenge_progress
        WHERE user_id = ${userId} AND challenge_id IN ${sql.raw(`(${ids.join(',')})`)}
          AND date_done >= ${m.createdAt.toISOString()}
        GROUP BY challenge_id`)) as unknown as Row[]
    const correct = rows.filter((r) => r.right).length
    const wrong = rows.length - correct
    return { target, correct, wrong, pending: ids.length - rows.length }
}

// Ошибки в ходе заменяем задачами-близнецами того же задания (пока не наберётся target верных).
// Возвращает, сколько задач добавлено; 0 — замен не нужно или задачи задания закончились.
export async function addMoveReplacements(m: EgeMoveRow, userId: string): Promise<number> {
    const st = await moveTaskStatus(m, userId)
    const need = st.target - st.correct - st.pending
    if (need <= 0) return 0
    const ids = moveChallengeIds(m)
    const extra = await pickMoveTasks(userId, await unitsOfTask(m.taskNum), need, ids, true)
    if (!extra.length) return 0
    await db.update(egeMoves)
        .set({ challengeIds: [...ids, ...extra].join(','), targetTasks: st.target })
        .where(eq(egeMoves.id, m.id))
    return extra.length
}

// Есть ли ещё задачи-близнецы для замены ошибок (иначе ошибку перерешиваем в самом ходе).
export async function moveHasTwins(m: EgeMoveRow, userId: string): Promise<boolean> {
    return (await pickMoveTasks(userId, await unitsOfTask(m.taskNum), 1, moveChallengeIds(m))).length > 0
}
