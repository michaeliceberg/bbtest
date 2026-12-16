import 'server-only'
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { handbookByLesson, handbookByNum, handbookByTUnit, type HandbookBlock } from '@/lib/egeHandbook'
import type { HintKind } from '@/lib/hintsConst'

type Row = Record<string, unknown>
const rows = async (q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as Row[]

const MATH_T_COURSE = 'ЕГЭ Математика'

/** Что подсказать на этом уроке. Пусто — подсказки нет, и кнопку не показываем. */
export async function getHintBlocks(kind: HintKind, lessonId: number): Promise<HandbookBlock[]> {
    if (kind === 'u') {
        // у типа задач есть своя подсказка — показываем только её
        if (handbookByLesson[lessonId]) return handbookByLesson[lessonId]
        // задачник: юнит урока привязан к заданию ЕГЭ (ege_task_links kind='unit')
        const r = await rows(sql`
            SELECT DISTINCT t.num FROM lessons l
            JOIN ege_task_links k ON k.kind = 'unit' AND k.ref_id = l.unit_id
            JOIN ege_tasks t ON t.id = k.task_id AND t.subject = 'math_profile'
            WHERE l.id = ${lessonId} ORDER BY t.num`)
        return Array.from(new Set(r.flatMap((x) => handbookByNum(Number(x.num))?.blocks ?? [])))
    }
    const r = await rows(sql`
        SELECT u.id AS unit_id, u.title AS unit_title, c.title AS course FROM t_lessons l
        JOIN t_units u ON u.id = l.t_unit_id JOIN t_courses c ON c.id = u.t_course_id
        WHERE l.id = ${lessonId}`)
    const unit = r[0]
    if (!unit) return []
    if (String(unit.course) === MATH_T_COURSE) return handbookByTUnit(Number(unit.unit_id))
    if (String(unit.course) !== 'ЕГЭ Физика') return []
    // физика: формулы темы из «Формул по темам» (reference_entries, тема называется как юнит тренажёра)
    const f = await rows(sql`
        SELECT r.label, r.symbol, r.formula FROM reference_entries r
        WHERE r.topic = ${String(unit.unit_title)} AND r.formula <> '' AND r.symbol <> '' ORDER BY r."order"`)
    if (!f.length) return []
    return [{ title: String(unit.unit_title), rules: f.map((x) => `${x.label}: $${x.symbol} = ${x.formula}$`) }]
}
