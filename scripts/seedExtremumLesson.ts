// Урок тренажёра «Максимум и минимум» (t_unit 48 «Производная», после «Как считать производную»).
// Контент — lib/scene-lessons/extremum.tsx. Идемпотентно.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"
import { t_challenges, t_lessons } from "@/db/schema"

async function main() {
    const title = 'Максимум и минимум'
    let lesson = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, 48), eq(l.title, title)) })
    if (!lesson) {
        await db.execute(sql`UPDATE t_lessons SET "order" = "order" + 1 WHERE t_unit_id = 48 AND "order" >= 3`)
        ;[lesson] = await db.insert(t_lessons).values({
            id: 544, title, t_unitId: 48, order: 3, badge: 'горки', egePart: 1,
            aiHint: 'Точка максимума и минимума функции x³: производная, корни производной, знаки, ответ (ЕГЭ №12)',
        }).returning()
        await db.insert(t_challenges).values({
            t_lessonId: lesson.id, type: 'SCENEWALK' as any, question: title, order: 1, points: 10,
            author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
        })
    }
    console.log('урок', lesson.id)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
