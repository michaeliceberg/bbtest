// Идемпотентно: тема «ЕГЭ 10: практика» (16 текстовых задач банка ФИПИ, разборы SCENEWALK в lib/scene-lessons/ege10A|B.tsx).
// id уроков заданы явно: по ним подписи на карте (components/lesson-map-labels.ts). Задание №10 — ege_task_links.task_id 11.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 10: практика'
const BLOCK = 'ЕГЭ 10 Практика'
const LESSONS: { id: number; title: string; hint: string }[] = [
    { id: 851, title: 'ЕГЭ 10: два сплава', hint: '0,45(x+30)+0,2x=0,4(2x+30), x=10, третий сплав 50 кг. Ответ 50' },
    { id: 852, title: 'ЕГЭ 10: средняя скорость', hint: 'Весь путь 115+135+80=330 на всё время 6 ч. Ответ 55' },
    { id: 853, title: 'ЕГЭ 10: теплоход по реке', hint: '80/(x+2)+80/(x−2)+4=13, x=18. Ответ 18' },
    { id: 854, title: 'ЕГЭ 10: весь рейс', hint: 'x/28+x/26=27, x=364 в одну сторону, рейс 728. Ответ 728' },
    { id: 855, title: 'ЕГЭ 10: двое рабочих', hint: '198/(x−7)−198/x=7, x=18. Ответ 18' },
    { id: 856, title: 'ЕГЭ 10: скорость течения', hint: '168/(13−x)−168/(13+x)=2, x=1. Ответ 1' },
    { id: 857, title: 'ЕГЭ 10: баржа на озере', hint: '264/x=264/(x+2)+1, x=22. Ответ 22' },
    { id: 858, title: 'ЕГЭ 10: катер по часам', hint: '35/(x+3)+35/(x−3)+4=8, x=18. Ответ 18' },
    { id: 859, title: 'ЕГЭ 10: две трубы', hint: '112/(x−6)−112/x=6, x=14. Ответ 14' },
    { id: 860, title: 'ЕГЭ 10: два теплохода', hint: '168/x−168/(x+2)=2, x=12. Ответ 12' },
    { id: 861, title: 'ЕГЭ 10: велопробег', hint: '80/x−80/(x+2)=2, x=8. Ответ 8' },
    { id: 862, title: 'ЕГЭ 10: плот и яхта', hint: 'Плот 92:4=23 ч, яхта 20 ч: 192/(x+4)+192/(x−4)=20, x=20. Ответ 20' },
    { id: 863, title: 'ЕГЭ 10: два поезда', hint: '(85+35) км/ч за 30 с это 1000 м, минус 250. Ответ 750' },
    { id: 864, title: 'ЕГЭ 10: Катя и Настя', hint: '1/x+1/42=1/24, x=56. Ответ 56' },
    { id: 865, title: 'ЕГЭ 10: встреча на дороге', hint: 'Второй 240 км за 3 ч, первый ехал 4 ч, 260:4. Ответ 65' },
    { id: 866, title: 'ЕГЭ 10: два раствора', hint: '40x+25y=19,5 и x+y=0,72, x=0,1. Ответ 10' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; title?: string; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        // сразу после темы «ЕГЭ 9: практика»
        const after = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE id = 66`))[0].order!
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
                VALUES (${l.id}, ${l.title}, ${unit}, ${i}, '№10 ЕГЭ', ${l.hint}, 1)`)
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${l.id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${l.id}: ${l.title}`)
    }
    // ручные id не двигают последовательность — поправляем, чтобы следующий INSERT не упал
    await db.execute(sql`SELECT setval(pg_get_serial_sequence('t_lessons','id'), (SELECT max(id) FROM t_lessons))`)
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 11, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 11 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
