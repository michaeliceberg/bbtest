// Идемпотентно: тема «ЕГЭ 11: графики» (12 типов задач, разборы SCENEWALK в lib/scene-lessons/ege11.tsx).
// id уроков заданы явно: по ним подписи на карте (components/lesson-map-labels.ts). Задание №11 — ege_task_links.task_id 12.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 11: графики'
const BLOCK = 'ЕГЭ 11 Графики'
const LESSONS: { id: number; title: string; hint: string }[] = [
    { id: 867, title: 'ЕГЭ 11: прямая', hint: 'y=2x−1, f(7)=13. Ответ 13' },
    { id: 868, title: 'ЕГЭ 11: две прямые', hint: 'y=x+4 и y=2x, x=4. Ответ 4' },
    { id: 869, title: 'ЕГЭ 11: парабола', hint: 'x²−3x+2, f(−2)=12. Ответ 12' },
    { id: 870, title: 'ЕГЭ 11: гипербола', hint: 'k=2, f(10)=0,2. Ответ 0,2' },
    { id: 871, title: 'ЕГЭ 11: гипербола с минусом', hint: 'k=−4, f(10)=−0,4. Ответ −0,4' },
    { id: 872, title: 'ЕГЭ 11: показательная вверх', hint: 'a=2, f(3)=8. Ответ 8' },
    { id: 873, title: 'ЕГЭ 11: показательная вниз', hint: 'a=1/2, f(−4)=16. Ответ 16' },
    { id: 874, title: 'ЕГЭ 11: логарифм вверх', hint: 'a=2, log₂8=3. Ответ 3' },
    { id: 875, title: 'ЕГЭ 11: логарифм вниз', hint: 'a=1/2, f(8)=−3. Ответ −3' },
    { id: 876, title: 'ЕГЭ 11: корень и прямая', hint: '2√x=x/2, x=16. Ответ 16' },
    { id: 877, title: 'ЕГЭ 11: парабола и прямая', hint: 'x²−x=3x, x=4. Ответ 4' },
    { id: 878, title: 'ЕГЭ 11: гипербола и прямая', hint: '8/x=x/4−1, x=8. Ответ 8' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; title?: string; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        // сразу после темы «ЕГЭ 10: практика»
        const after = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE id = 67`))[0].order!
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
                VALUES (${l.id}, ${l.title}, ${unit}, ${i}, '№11 ЕГЭ', ${l.hint}, 1)`)
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${l.id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${l.id}: ${l.title}`)
    }
    // ручные id не двигают последовательность — поправляем, чтобы следующий INSERT не упал
    await db.execute(sql`SELECT setval(pg_get_serial_sequence('t_lessons','id'), (SELECT max(id) FROM t_lessons))`)
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 12, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 12 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
