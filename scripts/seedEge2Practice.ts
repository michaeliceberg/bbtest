// Идемпотентно: тема «ЕГЭ 2: векторы» (4 прототипа, разборы SCENEWALK в lib/scene-lessons/ege2.tsx).
// id уроков заданы явно: по ним подписи на карте (components/lesson-map-labels.ts). Задание №2 — ege_task_links.task_id 2.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 2: векторы'
const BLOCK = 'ЕГЭ 2 Векторы'
const LESSONS: { id: number; title: string; hint: string }[] = [
    { id: 879, title: 'ЕГЭ 2: произведение по координатам', hint: '86. Домашка: 62, 82, 63' },
    { id: 880, title: 'ЕГЭ 2: через косинус', hint: 'длина·длина·cos. 7,5; домашка 10,5' },
    { id: 881, title: 'ЕГЭ 2: по клеткам', hint: 'конец минус начало. 71; домашка 41' },
    { id: 882, title: 'ЕГЭ 2: длина вектора', hint: 'a+4b, Пифагор. 11; домашка 8' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; title?: string; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        // перед темой «ЕГЭ 8: практика»
        const after = rows(await db.execute(sql`SELECT "order" - 1 AS "order" FROM t_units WHERE id = 65`))[0].order!
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${after}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${after + 1}, ${BLOCK}) RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        const have = rows(await db.execute(sql`SELECT title FROM t_lessons WHERE id = ${l.id}`))[0]
        if (have && have.title !== l.title) throw new Error(`id ${l.id} занят уроком «${have.title}»`)
        if (!have) {
            await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${l.id}, ${l.title}, ${unit}, ${i}, '№2 ЕГЭ', ${l.hint}, 1)`)
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${l.id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${l.id}: ${l.title}`)
    }
    // ручные id не двигают последовательность — поправляем, чтобы следующий INSERT не упал
    await db.execute(sql`SELECT setval(pg_get_serial_sequence('t_lessons','id'), (SELECT max(id) FROM t_lessons))`)
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 2, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 2 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
