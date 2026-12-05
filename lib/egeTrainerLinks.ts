import 'server-only'
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { tLessonPassedSql } from '@/lib/tLessonPassed'

// Связи «тема тренажёра ↔ задание ЕГЭ» (ege_task_links kind='t_unit') + прогресс ученика по теме.
// Процент темы — как у медали на карте тренажёра (GetTUnitCompletionPercent): доля пройденных уроков темы
// (что такое «пройден» — lib/tLessonPassed.ts).

// nextLessonId — первый непройденный урок темы (всё пройдено — первый урок темы).
export type TrainerKey = { tUnitId: number; title: string; percent: number; doneLessons: number; totalLessons: number; nextLessonId: number | null; nextLessonTitle: string | null }

type Row = Record<string, unknown>

/** Номер задания ЕГЭ → темы тренажёра, которые к нему готовят (порядок — как в ege_task_links). */
export async function getTrainerKeysByTask(userId: string | null, subject = 'math_profile'): Promise<Record<number, TrainerKey[]>> {
    const passed = tLessonPassedSql(userId ?? '', sql.raw('tl.id'))
    const rows = (await db.execute(sql`
        SELECT t.num, u.id AS t_unit_id, u.title,
            (SELECT count(*) FROM t_lessons tl WHERE tl.t_unit_id = u.id) AS total,
            (SELECT count(*) FROM t_lessons tl WHERE tl.t_unit_id = u.id AND ${passed}) AS done,
            (SELECT tl.id FROM t_lessons tl WHERE tl.t_unit_id = u.id AND NOT ${passed} ORDER BY tl."order" LIMIT 1) AS next_lesson,
            (SELECT tl.title FROM t_lessons tl WHERE tl.t_unit_id = u.id AND NOT ${passed} ORDER BY tl."order" LIMIT 1) AS next_title,
            (SELECT tl.id FROM t_lessons tl WHERE tl.t_unit_id = u.id ORDER BY tl."order" LIMIT 1) AS first_lesson
        FROM ege_task_links l
        JOIN ege_tasks t ON t.id = l.task_id
        JOIN t_units u ON u.id = l.ref_id
        WHERE l.kind = 't_unit' AND t.subject = ${subject}
        ORDER BY t.num, l.id`)) as unknown as Row[]
    const out: Record<number, TrainerKey[]> = {}
    for (const r of rows) {
        const num = Number(r.num), total = Number(r.total)
        ;(out[num] ??= []).push({
            tUnitId: Number(r.t_unit_id),
            title: String(r.title),
            percent: total > 0 ? Math.round((Number(r.done) / total) * 100) : 0,
            doneLessons: Number(r.done),
            totalLessons: total,
            nextLessonTitle: r.next_title != null ? String(r.next_title) : null,
            nextLessonId: r.next_lesson != null ? Number(r.next_lesson) : r.first_lesson != null ? Number(r.first_lesson) : null,
        })
    }
    return out
}

/** Тема тренажёра → номера заданий ЕГЭ, к которым она готовит. */
export async function getEgeTasksByTUnit(subject = 'math_profile'): Promise<Record<number, number[]>> {
    const rows = (await db.execute(sql`
        SELECT l.ref_id, t.num FROM ege_task_links l JOIN ege_tasks t ON t.id = l.task_id
        WHERE l.kind = 't_unit' AND t.subject = ${subject} ORDER BY t.num`)) as unknown as Row[]
    const out: Record<number, number[]> = {}
    for (const r of rows) (out[Number(r.ref_id)] ??= []).push(Number(r.num))
    return out
}
