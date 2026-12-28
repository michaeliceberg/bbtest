import 'server-only'
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { tLessonPassedSql } from '@/lib/tLessonPassed'

// Все темы тренажёра курса (вид «Темы» на стартовой странице задачника): группы по block_title, в каждой темы с прогрессом.
// Процент и «пройден» считаются так же, как в getTrainerKeysByTask (lib/egeTrainerLinks.ts).
export type TopicRow = { id: number; title: string; percent: number; doneLessons: number; totalLessons: number }
export type TopicGroup = { title: string; topics: TopicRow[] }

type Row = Record<string, unknown>

export async function getTrainerTopics(userId: string, courseId: number): Promise<TopicGroup[]> {
    const passed = tLessonPassedSql(userId, sql.raw('tl.id'))
    const rows = (await db.execute(sql`
        SELECT u.id, u.title, u.block_title,
            (SELECT count(*) FROM t_lessons tl WHERE tl.t_unit_id = u.id) AS total,
            (SELECT count(*) FROM t_lessons tl WHERE tl.t_unit_id = u.id AND ${passed}) AS done
        FROM t_units u
        JOIN t_courses c ON c.id = u.t_course_id
        WHERE c.course_id = ${courseId} AND u.hidden = false
          AND u.id NOT IN (1, 2, 3, 32) -- старые заготовки курса М9: «unit swipe», «Архив: тригонометрия», Sin Cos, дубль Виеты
        ORDER BY c.id, u."order", u.id`)) as unknown as Row[]
    const groups: TopicGroup[] = []
    for (const r of rows) {
        const total = Number(r.total)
        if (total === 0) continue
        const title = r.block_title ? String(r.block_title) : String(r.title)
        const topic: TopicRow = { id: Number(r.id), title: String(r.title), percent: Math.round((Number(r.done) / total) * 100), doneLessons: Number(r.done), totalLessons: total }
        const last = groups[groups.length - 1]
        // соседние темы с одним block_title — одна группа (как на карте тренажёра)
        if (last && last.title === title) last.topics.push(topic)
        else groups.push({ title, topics: [topic] })
    }
    return groups
}
