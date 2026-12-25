// scripts/seedDeriv8Practice.ts
// Идемпотентно: тема «ЕГЭ 8: практика» (16 типов задач №8, разборы SCENEWALK в lib/scene-lessons/deriv8Lessons.tsx).
// id уроков заданы явно: по ним подписи на карте (components/lesson-map-labels.ts). Задание 8 — task_id 9.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 8: практика'
const BLOCK = 'ЕГЭ 8 Практика'
const LESSONS: { id: number; title: string; hint: string }[] = [
    { id: 817, title: 'ЕГЭ 8: где производная минус', hint: 'Дан график самой функции и точки. Производная отрицательна там, где график идёт вниз; выше или ниже оси неважно. Идём по точкам слева направо. Ответ 4' },
    { id: 818, title: 'ЕГЭ 8: касательная идёт вниз', hint: 'f′(x0) равна наклону касательной. Берём две точки в узлах клетки, вправо 5, вниз 2, касательная убывает, значит минус. Ответ −0,4' },
    { id: 819, title: 'ЕГЭ 8: где производная плюс', hint: 'График самой функции. Производная положительна там, где график идёт вверх. Ответ 2' },
    { id: 820, title: 'ЕГЭ 8: касательная идёт вверх', hint: 'Наклон касательной по двум узлам: вправо 5, вверх 8, 8:5. Ответ 1,6' },
    { id: 821, title: 'ЕГЭ 8: сколько точек экстремума', hint: 'График производной. Точки экстремума там, где он пересекает ось x, считаем только на отрезке [−17; −4]. Вершины графика производной не экстремумы. Ответ 4' },
    { id: 822, title: 'ЕГЭ 8: где функция убывает', hint: 'График производной. Функция убывает там, где производная ниже оси. Куда идёт сама линия, неважно. Ответ 6' },
    { id: 823, title: 'ЕГЭ 8: наибольшая производная', hint: 'График функции. Производная наибольшая там, где график круче всего поднимается. Ответ −1' },
    { id: 824, title: 'ЕГЭ 8: где функция возрастает', hint: 'График производной. Функция возрастает там, где производная выше оси. Ответ 4' },
    { id: 825, title: 'ЕГЭ 8: наибольшее значение на отрезке', hint: 'График производной. На отрезке [−7; −5] производная отрицательна, функция убывает, наибольшее значение на левом конце. Ответ −7' },
    { id: 826, title: 'ЕГЭ 8: сколько корней у производной', hint: 'График функции. f′ = 0 в вершинах и ямах, пересечения с осью x не считаем. На отрезке [−7; 2] пять таких точек. Ответ 5' },
    { id: 827, title: 'ЕГЭ 8: наименьшая производная', hint: 'График функции. Производная наименьшая там, где график круче всего спускается. Ответ −1' },
    { id: 828, title: 'ЕГЭ 8: найди точку экстремума', hint: 'График производной. На отрезке [1; 6] он пересекает ось в точке 4. В ответ пишем саму точку, а не количество. Ответ 4' },
    { id: 829, title: 'ЕГЭ 8: точки минимума', hint: 'График производной. Минимум там, где знак меняется с минуса на плюс, на отрезке [−4; 9]. Ответ 4' },
    { id: 830, title: 'ЕГЭ 8: точки максимума', hint: 'График производной. Максимум там, где знак меняется с плюса на минус, на отрезке [−11; 4]. Ответ 2' },
    { id: 831, title: 'ЕГЭ 8: корень производной', hint: 'График функции. f′ = 0 в яме, корень это x этой точки. Ответ −2' },
    { id: 832, title: 'ЕГЭ 8: наименьшее значение на отрезке', hint: 'График производной. На отрезке [−5; −2] производная положительна, функция растёт, наименьшее значение на левом конце. Ответ −5' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; title?: string; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        // сразу после темы «Производная»
        const after = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE id = 48`))[0].order!
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${after}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '/unit-pics/derivative.svg', ${T_COURSE}, ${after + 1}, ${BLOCK}) RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        const have = rows(await db.execute(sql`SELECT title FROM t_lessons WHERE id = ${l.id}`))[0]
        if (have && have.title !== l.title) throw new Error(`id ${l.id} занят уроком «${have.title}»`)
        if (!have) {
            await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${l.id}, ${l.title}, ${unit}, ${i}, '№8 ЕГЭ', ${l.hint}, 1)`)
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${l.id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${l.id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 9, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 9 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
