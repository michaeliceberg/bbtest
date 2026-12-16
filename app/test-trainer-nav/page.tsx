// Варианты меню тренажёра по номерам заданий ЕГЭ (1–19) вместо списка «Юниты». Темы и уроки настоящие,
// проценты прохождения придуманы, чтобы видеть, как выглядит прогресс. Нажатия никуда не ведут.
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { Variants, type NavTask } from './variants'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

export default async function Page() {
    const rows = (await db.execute(sql`
        SELECT t.num, t.title, t.part, u.id AS unit_id, u.title AS unit_title,
            (SELECT json_agg(json_build_object('id', tl.id, 'title', tl.title) ORDER BY tl."order") FROM t_lessons tl WHERE tl.t_unit_id = u.id) AS lessons
        FROM ege_tasks t
        LEFT JOIN ege_task_links l ON l.task_id = t.id AND l.kind = 't_unit'
        LEFT JOIN t_units u ON u.id = l.ref_id
        WHERE t.subject = 'math_profile'
        ORDER BY t.num, u."order", u.id`)) as unknown as Row[]
    const tasks: NavTask[] = []
    for (const r of rows) {
        const num = Number(r.num)
        let task = tasks.find((x) => x.num === num)
        if (!task) tasks.push(task = { num, title: String(r.title), part: Number(r.part), units: [] })
        if (r.unit_id != null) task.units.push({
            id: Number(r.unit_id), title: String(r.unit_title),
            lessons: (r.lessons as { id: number; title: string }[] | null) ?? [],
        })
    }
    return <Variants tasks={tasks} />
}
