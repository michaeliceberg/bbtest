import 'server-only'

// lib/egeMap.ts
//
// «Мой путь» — карта заданий ЕГЭ и прогноз балла (2026-10-08).
// Каждое задание экзамена — станция. Освоенность станции считаем из того, что уже есть:
//   • задачник — решённые верно задачи привязанных юнитов (completed && done_right);
//     чтобы станцию можно было «закрыть», цель — не все задачи юнита, а TARGET_SOLVED штук;
//   • тренажёр — доля пройденных уроков привязанных тем (training_pts > 0).
// Оба источника есть → 60% задачник + 40% тренажёр. Во второй части, где пока есть только
// тренажёр, засчитываем не больше четверти баллов: теория есть, а развёрнутых задач ещё нет.
// Копилка = Σ (баллы задания × освоенность), переводим в тестовый балл по шкале
// (шкалы 2027 ещё нет — берём 2026, поэтому на экране «≈»).

import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { primaryToTest } from '@/lib/egeScale'
import { getDiagScores } from '@/lib/egeDiagnostic'
import { TASK_PREREQS, TOPIC_PREREQS, PREREQ_TOPIC_IDS, PREREQ_TASK_MASTERY, PREREQ_TOPIC_DONE, type Prereq } from '@/lib/egeOrder'
export { primaryToTest }

export const TARGET_SOLVED = 25
const COURSE_WEIGHT = 0.6
const PART2_TRAINER_ONLY_CAP = 0.25
// Диагностика (lib/egeDiagnostic.ts): оценка задания идёт в освоенность, пока своих данных мало.
// Вес = 1 − (задачи + 2·уроки тренажёра этого задания) / DIAG_FADE; освоенность = max(практика, оценка·вес).
const DIAG_FADE = 12
const diagWeight = (courseSolved: number, trainerDone: number) => Math.max(0, 1 - (courseSolved + 2 * trainerDone) / DIAG_FADE)
const withDiag = (practice: number, diag: number | null, courseSolved: number, trainerDone: number) =>
    diag === null ? practice : Math.max(practice, diag * diagWeight(courseSolved, trainerDone))

export type EgeStation = {
    num: number
    title: string
    points: number
    part: number
    status: 'soon' | 'open'
    mastery: number // 0..1
    earned: number // первичных баллов в копилке
    courseSolved: number
    courseTarget: number
    trainerDone: number
    trainerTotal: number
    trainerOnly: boolean
    // куда идти, чтобы продвинуться
    lessonHref: string | null
    trainerHref: string | null
    lessonTitle: string | null
    trainerTitle: string | null
    courseLeft: number // сколько задач ещё можно решить до «закрытия» станции
    unitIds: number[] // юниты задачника этого задания
    diag: number | null // оценка диагностики 0..1 (null — не проверяли)
    diagWeight: number
    tUnitIds: number[] // темы тренажёра этого задания
}
// «Следующий ход»: конкретные шаги и сколько он добавит к прогнозу.
export type EgeMove = {
    station: EgeStation
    trainerLesson: { href: string; title: string } | null
    tasks: { href: string; count: number; title: string } | null
    fromTest: number
    toTest: number
    fromPrimary: number
    toPrimary: number
    // ход выбран из-за пререквизита (lib/egeOrder.ts): «Сначала …: без этого №14 не взять»
    reason: string | null
    // ход — урок темы тренажёра-фундамента, а не самого задания
    topic: { id: number; title: string } | null
}
export type EgeMap = {
    subject: string
    stations: EgeStation[]
    primary: number
    primaryMax: number
    test: number
    next: EgeStation | null
    move: EgeMove | null
    // после диагностики — прогноз диапазоном, пока своих данных мало
    testLo: number
    testHi: number
    hasDiag: boolean
}

type Row = Record<string, unknown>

type UnitStat = { total: number; solved: number; nextLesson: number | null; nextTitle: string | null }
type TStat = { total: number; done: number; nextLesson: number | null; nextTitle: string | null; title: string }

async function loadEgeData(userId: string, subject: string) {
    const tasks = (await db.execute(sql`
        SELECT t.id, t.num, t.title, t.points, t.part,
            coalesce(json_agg(json_build_object('kind', l.kind, 'ref', l.ref_id)) FILTER (WHERE l.id IS NOT NULL), '[]') AS links
        FROM ege_tasks t LEFT JOIN ege_task_links l ON l.task_id = t.id
        WHERE t.subject = ${subject}
        GROUP BY t.id ORDER BY t.num`)) as unknown as Row[]

    const unitIds = new Set<number>(), tUnitIds = new Set<number>(PREREQ_TOPIC_IDS)
    for (const t of tasks) for (const l of t.links as { kind: string; ref: number }[]) (l.kind === 'unit' ? unitIds : tUnitIds).add(Number(l.ref))

    // задачник: всего задач и решено верно — по юнитам; плюс первый урок с нерешёнными задачами
    const unitStats = new Map<number, UnitStat>()
    if (unitIds.size) {
        const ids = [...unitIds]
        const rows = (await db.execute(sql`
            SELECT l.unit_id, l.id AS lesson_id, l."order", l.title,
                count(c.id) AS total,
                count(cp.id) FILTER (WHERE cp.completed AND cp.done_right) AS solved
            FROM lessons l
            JOIN challenges c ON c.lesson_id = l.id
            LEFT JOIN challenge_progress cp ON cp.challenge_id = c.id AND cp.user_id = ${userId}
            WHERE l.unit_id IN ${sql.raw(`(${ids.join(',')})`)}
            GROUP BY l.unit_id, l.id, l."order", l.title
            ORDER BY l.unit_id, l."order"`)) as unknown as Row[]
        for (const r of rows) {
            const u = Number(r.unit_id)
            const cur = unitStats.get(u) ?? { total: 0, solved: 0, nextLesson: null, nextTitle: null }
            cur.total += Number(r.total)
            cur.solved += Number(r.solved)
            if (cur.nextLesson === null && Number(r.solved) < Number(r.total)) { cur.nextLesson = Number(r.lesson_id); cur.nextTitle = String(r.title) }
            unitStats.set(u, cur)
        }
    }

    // тренажёр: уроки тем и пройденные; первый непройденный урок
    const tStats = new Map<number, TStat>()
    if (tUnitIds.size) {
        const ids = [...tUnitIds]
        const rows = (await db.execute(sql`
            SELECT tl.t_unit_id, tl.id, tl."order", tl.title, (SELECT u.title FROM t_units u WHERE u.id = tl.t_unit_id) AS unit_title,
                EXISTS (SELECT 1 FROM t_lesson_progress p WHERE p.t_lesson_id = tl.id AND p.user_id = ${userId} AND p.training_pts > 0) AS done
            FROM t_lessons tl
            WHERE tl.t_unit_id IN ${sql.raw(`(${ids.join(',')})`)}
            ORDER BY tl.t_unit_id, tl."order", tl.id`)) as unknown as Row[]
        for (const r of rows) {
            const u = Number(r.t_unit_id)
            const cur = tStats.get(u) ?? { total: 0, done: 0, nextLesson: null, nextTitle: null, title: String(r.unit_title ?? '') }
            cur.total += 1
            if (r.done) cur.done += 1
            else if (cur.nextLesson === null) { cur.nextLesson = Number(r.id); cur.nextTitle = String(r.title) }
            tStats.set(u, cur)
        }
    }

    const diag = await getDiagScores(userId, subject)
    return { tasks, unitStats, tStats, diag }
}

type EgeData = Awaited<ReturnType<typeof loadEgeData>>

function computeStations(data: EgeData): EgeStation[] {
    const { tasks, unitStats, tStats, diag } = data
    return tasks.map((t): EgeStation => {
        const links = t.links as { kind: string; ref: number }[]
        const units = links.filter((l) => l.kind === 'unit').map((l) => Number(l.ref))
        const tunits = links.filter((l) => l.kind === 't_unit').map((l) => Number(l.ref))
        let courseSolved = 0, courseTarget = 0, trainerDone = 0, trainerTotal = 0
        let lessonHref: string | null = null, trainerHref: string | null = null
        let lessonTitle: string | null = null, trainerTitle: string | null = null
        for (const u of units) {
            const st = unitStats.get(u)
            if (!st || st.total === 0) continue
            courseTarget += Math.min(st.total, TARGET_SOLVED)
            courseSolved += Math.min(st.solved, Math.min(st.total, TARGET_SOLVED))
            if (!lessonHref && st.nextLesson) { lessonHref = `/lesson/${st.nextLesson}`; lessonTitle = st.nextTitle }
        }
        for (const u of tunits) {
            const st = tStats.get(u)
            if (!st || st.total === 0) continue
            trainerTotal += st.total
            trainerDone += st.done
            if (!trainerHref && st.nextLesson) { trainerHref = `/t-lesson/${st.nextLesson}`; trainerTitle = st.nextTitle }
        }
        const hasCourse = courseTarget > 0, hasTrainer = trainerTotal > 0
        const c = hasCourse ? courseSolved / courseTarget : 0
        const tr = hasTrainer ? trainerDone / trainerTotal : 0
        const part = Number(t.part)
        const trainerOnly = !hasCourse && hasTrainer
        const practice = hasCourse && hasTrainer ? COURSE_WEIGHT * c + (1 - COURSE_WEIGHT) * tr
            : hasCourse ? c
            : hasTrainer ? (part === 2 ? tr * PART2_TRAINER_ONLY_CAP : tr)
            : 0
        const dScore = diag.get(Number(t.num)) ?? null
        const mastery = withDiag(practice, dScore, courseSolved, trainerDone)
        const points = Number(t.points)
        return {
            num: Number(t.num), title: String(t.title), points, part,
            status: hasCourse || hasTrainer ? 'open' : 'soon',
            mastery, earned: points * mastery,
            courseSolved, courseTarget, trainerDone, trainerTotal, trainerOnly,
            lessonHref, trainerHref, lessonTitle, trainerTitle,
            courseLeft: Math.max(0, courseTarget - courseSolved),
            unitIds: units, tUnitIds: tunits,
            diag: dScore, diagWeight: dScore === null ? 0 : diagWeight(courseSolved, trainerDone),
        }
    })
}

// «Что решать сегодня»: больше всего ещё не взятых баллов (с учётом потолка тренажёра)
const room = (x: EgeStation) => x.points * ((x.trainerOnly && x.part === 2 ? PART2_TRAINER_ONLY_CAP : 1) - x.mastery)
const isCandidate = (x: EgeStation) => x.status === 'open' && room(x) > 0.05 && !!(x.lessonHref || x.trainerHref)

// Первый невыполненный пререквизит (рекурсивно до самого нижнего). Задание, по которому
// сейчас нечего делать (нет уроков/задач), не блокирует — иначе застряли бы навсегда.
type Blocker = { kind: 'task'; station: EgeStation } | { kind: 'topic'; id: number; stat: TStat }
function firstUnmet(prereqs: Prereq[], stations: EgeStation[], tStats: Map<number, TStat>, seen: Set<string>): Blocker | null {
    for (const p of prereqs) {
        const key = 'task' in p ? `task:${p.task}` : `topic:${p.tUnit}`
        if (seen.has(key)) continue
        seen.add(key)
        if ('task' in p) {
            const st = stations.find((x) => x.num === p.task)
            if (!st || !isCandidate(st) || st.mastery >= PREREQ_TASK_MASTERY) continue
            return firstUnmet(TASK_PREREQS[p.task] ?? [], stations, tStats, seen) ?? { kind: 'task', station: st }
        }
        const ts = tStats.get(p.tUnit)
        if (!ts || ts.total === 0 || ts.nextLesson === null || ts.done / ts.total >= PREREQ_TOPIC_DONE) continue
        return firstUnmet(TOPIC_PREREQS[p.tUnit] ?? [], stations, tStats, seen) ?? { kind: 'topic', id: p.tUnit, stat: ts }
    }
    return null
}

function buildEgeMap(subject: string, data: EgeData): EgeMap {
    const stations = computeStations(data)
    const primary = stations.reduce((s, x) => s + x.earned, 0)
    const primaryMax = stations.reduce((s, x) => s + x.points, 0)
    // сначала первая часть (быстрые и честные баллы), вторая — когда первая почти закрыта
    const candidates = stations.filter(isCandidate)
    const part1 = candidates.filter((x) => x.part === 1)
    const best = (part1.length ? part1 : candidates).sort((a, b) => room(b) - room(a))[0] ?? null
    const test = primaryToTest(primary)
    // методика: не берём задание раньше его фундамента (lib/egeOrder.ts)
    let move: EgeMove | null = null
    if (best) {
        const blocker = firstUnmet(TASK_PREREQS[best.num] ?? [], stations, data.tStats, new Set([`task:${best.num}`]))
        if (!blocker) move = buildMove(best, primary, test)
        else if (blocker.kind === 'task') {
            const st = blocker.station
            move = { ...buildMove(st, primary, test), reason: `Сначала №${st.num} «${st.title}»: без этого №${best.num} не взять` }
        } else {
            move = buildTopicMove(blocker.id, blocker.stat, best, stations, data, primary, test)
        }
    }
    const next = move?.station ?? null
    // неуверенность: та часть копилки, что держится на диагностике
    const hasDiag = stations.some((x) => x.diag !== null)
    // «верно на один из двух» — самая неуверенная оценка; 0 и 1 почти уверенные
    const u = hasDiag ? Math.max(0.5, stations.reduce((acc, x) => acc + (x.diag === null ? 0 : x.points * x.diagWeight * (x.diag > 0 && x.diag < 1 ? 0.25 : 0.05)), 0)) : 0
    return {
        subject, stations, primary, primaryMax, test, next, move,
        testLo: primaryToTest(Math.max(0, primary - u)), testHi: primaryToTest(primary + u), hasDiag,
    }
}

export async function getEgeMap(userId: string, subject = 'math_profile'): Promise<EgeMap> {
    return buildEgeMap(subject, await loadEgeData(userId, subject))
}

// «+N к прогнозу»: сколько первичных баллов дал только что засчитанный урок тренажёра
// (kind 't_unit') или верно решённая задача задачника (kind 'unit'). Прогресс уже записан —
// «до» считаем, вычтя эту одну единицу из статистики юнита/темы.
// stepsToNext — сколько ещё таких же уроков/задач (с тем же приростом) до следующего тестового балла.
export type EgeGain = { primary: number; fromTest: number; toTest: number; taskNum: number; taskTitle: string; stepsToNext: number | null; kind: 'unit' | 't_unit'; totalPrimary?: number; primaryMax?: number }

// Наименьший первичный балл (дробный), при котором тестовый станет больше test.
const primaryForNextTest = (fromPrimary: number, test: number) => {
    let lo = fromPrimary, hi = 33
    if (primaryToTest(hi) <= test) return null
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (primaryToTest(mid) > test) hi = mid; else lo = mid }
    return hi
}
export async function getEgeGain(userId: string, kind: 'unit' | 't_unit', refId: number, subject = 'math_profile'): Promise<EgeGain | null> {
    const linked = (await db.execute(sql`
        SELECT 1 FROM ege_task_links l JOIN ege_tasks t ON t.id = l.task_id
        WHERE l.kind = ${kind} AND l.ref_id = ${refId} AND t.subject = ${subject} LIMIT 1`)) as unknown as Row[]
    if (!linked.length) return null
    const data = await loadEgeData(userId, subject)
    const after = buildEgeMap(subject, data)
    const unitStats = new Map(data.unitStats), tStats = new Map(data.tStats)
    if (kind === 'unit') {
        const u = unitStats.get(refId)
        if (!u || u.solved <= 0) return null
        unitStats.set(refId, { ...u, solved: u.solved - 1 })
    } else {
        const u = tStats.get(refId)
        if (!u || u.done <= 0) return null
        tStats.set(refId, { ...u, done: u.done - 1 })
    }
    const before = buildEgeMap(subject, { ...data, unitStats, tStats })
    const primary = after.primary - before.primary
    if (primary < 0.005) return null
    const station = after.stations.find((st) => (kind === 'unit' ? st.unitIds : st.tUnitIds).includes(refId)
        && st.earned - (before.stations.find((b) => b.num === st.num)?.earned ?? 0) > 0)
    const nextP = primaryForNextTest(after.primary, after.test)
    const stepsToNext = nextP === null ? null : Math.max(1, Math.ceil((nextP - after.primary) / primary))
    return { primary, fromTest: before.test, toTest: after.test, taskNum: station?.num ?? 0, taskTitle: station?.title ?? '', stepsToNext, kind, totalPrimary: after.primary, primaryMax: after.primaryMax }
}

// Вклад одного сета в копилку: карта как есть и та же карта без пройденного в нём (уроки, впервые пройденные в сете,
// и верно решённые его задачи). Считаем на одних и тех же уроках и заданиях, поэтому добавление новых уроков на сайт
// не делает вклад отрицательным; угасание оценки диагностики тоже не уводит «было» выше «стало».
export async function getEgeSetValue(userId: string, newLessonIds: number[], solvedIds: number[], subject = 'math_profile') {
    const data = await loadEgeData(userId, subject)
    const after = buildEgeMap(subject, data).primary
    const unitStats = new Map(data.unitStats), tStats = new Map(data.tStats)
    if (newLessonIds.length) {
        const rows = (await db.execute(sql`SELECT t_unit_id AS u FROM t_lessons WHERE id IN ${sql.raw(`(${newLessonIds.join(',')})`)}`)) as unknown as Row[]
        for (const r of rows) {
            const st = tStats.get(Number(r.u))
            if (st) tStats.set(Number(r.u), { ...st, done: Math.max(0, st.done - 1) })
        }
    }
    if (solvedIds.length) {
        const rows = (await db.execute(sql`SELECT l.unit_id AS u FROM challenges c JOIN lessons l ON l.id = c.lesson_id WHERE c.id IN ${sql.raw(`(${solvedIds.join(',')})`)}`)) as unknown as Row[]
        for (const r of rows) {
            const st = unitStats.get(Number(r.u))
            if (st) unitStats.set(Number(r.u), { ...st, solved: Math.max(0, st.solved - 1) })
        }
    }
    const before = buildEgeMap(subject, { ...data, unitStats, tStats }).primary
    return { before: Math.min(before, after), after }
}

// Освоенность станции после хода: +1 урок тренажёра и +k задач задачника.
const masteryAfter = (s: EgeStation, addTrainer: number, addTasks: number) => {
    const hasCourse = s.courseTarget > 0, hasTrainer = s.trainerTotal > 0
    const c = hasCourse ? Math.min(1, (s.courseSolved + addTasks) / s.courseTarget) : 0
    const t = hasTrainer ? Math.min(1, (s.trainerDone + addTrainer) / s.trainerTotal) : 0
    const practice = hasCourse && hasTrainer ? COURSE_WEIGHT * c + (1 - COURSE_WEIGHT) * t
        : hasCourse ? c
        : s.part === 2 ? t * PART2_TRAINER_ONLY_CAP : t
    return withDiag(practice, s.diag, s.courseSolved + addTasks, s.trainerDone + addTrainer)
}

// Ход подбираем так, чтобы прыжок дал хотя бы +1 тестовый балл: урок тренажёра (если есть)
// и задачи задачника по 5, 10, 15… штук (не больше, чем осталось до «закрытия» станции).
function buildMove(s: EgeStation, primary: number, test: number): EgeMove {
    const addTrainer = s.trainerHref ? 1 : 0
    const maxTasks = s.lessonHref ? s.courseLeft : 0
    let tasks = 0
    let toPrimary = primary - s.earned + s.points * masteryAfter(s, addTrainer, 0)
    if (maxTasks > 0) {
        for (tasks = Math.min(5, maxTasks); ; tasks = Math.min(tasks + 5, maxTasks)) {
            toPrimary = primary - s.earned + s.points * masteryAfter(s, addTrainer, tasks)
            if (primaryToTest(toPrimary) > test || tasks >= maxTasks) break
        }
    }
    return {
        station: s,
        trainerLesson: s.trainerHref ? { href: s.trainerHref, title: s.trainerTitle ?? 'урок тренажёра' } : null,
        tasks: tasks > 0 && s.lessonHref ? { href: s.lessonHref, count: tasks, title: s.lessonTitle ?? 'задачи' } : null,
        fromTest: test, toTest: Math.max(test, primaryToTest(toPrimary)),
        fromPrimary: primary, toPrimary,
        reason: null, topic: null,
    }
}

// Ход в тему-фундамент: 1 урок этой темы тренажёра. Прирост копилки — честный пересчёт карты
// (тема может входить сразу в несколько заданий, а может пока ни в одно).
function buildTopicMove(id: number, stat: TStat, target: EgeStation, stations: EgeStation[], data: EgeData, primary: number, test: number): EgeMove {
    const tStats = new Map(data.tStats)
    tStats.set(id, { ...stat, done: stat.done + 1 })
    const toPrimary = computeStations({ ...data, tStats }).reduce((s, x) => s + x.earned, 0)
    // этаж башни: задание, куда эта тема входит (первое по номеру), иначе то, ради которого идём
    const station = stations.filter((x) => x.status === 'open' && x.tUnitIds.includes(id)).sort((a, b) => a.num - b.num)[0] ?? target
    return {
        station,
        trainerLesson: { href: `/t-lesson/${stat.nextLesson}`, title: stat.nextTitle ?? 'урок тренажёра' },
        tasks: null,
        fromTest: test, toTest: Math.max(test, primaryToTest(toPrimary)),
        fromPrimary: primary, toPrimary: Math.max(primary, toPrimary),
        reason: `Сначала «${stat.title}»: без этого №${target.num} не взять`,
        topic: { id, title: stat.title },
    }
}
