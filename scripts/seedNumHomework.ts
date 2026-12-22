// scripts/seedNumHomework.ts
// Идемпотентно: тема «№19: домашка» (блок «ЕГЭ 19 Домашка») и 24 разбора-аналога из листа «Домашка №19» на SCENEWALK
// (lib/scene-lessons/numHw*.tsx), связь с заданием ЕГЭ №19. Новые уроки дописывать в конец LESSONS.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = '№19: домашка'
const HINT = 'Разбор домашней задачи №19 (аналог задачи практики): условие, пункты а, б, в, ответ и идея решения. Помогай подсказками, не выдавай ответ сразу.'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 19, домашка 1: произведение любых двух', hint: HINT },
    { title: 'ЕГЭ 19, домашка 2: 24 и 30 монет', hint: HINT },
    { title: 'ЕГЭ 19, домашка 3: число минус сумма цифр', hint: HINT },
    { title: 'ЕГЭ 19, домашка 4: чётные и на 9', hint: HINT },
    { title: 'ЕГЭ 19, домашка 5: 11 чисел, средние 7 и 16', hint: HINT },
    { title: 'ЕГЭ 19, домашка 6: линейка в 16, 100 и 300', hint: HINT },
    { title: 'ЕГЭ 19, домашка 8: плюс десятки, умноженные на 30', hint: HINT },
    { title: 'ЕГЭ 19, домашка 9: пара (a + b; a − b)', hint: HINT },
    { title: 'ЕГЭ 19, домашка 10: красные и зелёные числа', hint: HINT },
    { title: 'ЕГЭ 19, домашка 11: числа из цифр 1 и 6', hint: HINT },
    { title: 'ЕГЭ 19, домашка 12: числа на 4 и на 8', hint: HINT },
    { title: 'ЕГЭ 19, домашка 13: вычёркиваем цифру', hint: HINT },
    { title: 'ЕГЭ 19, домашка 14: фотографии Маши и Наташи', hint: HINT },
    { title: 'ЕГЭ 19, домашка 15: доля девочек в классе', hint: HINT },
    { title: 'ЕГЭ 19, домашка 16: подряд идущие и кратность', hint: HINT },
    { title: 'ЕГЭ 19, домашка 17: три коробки 64 и 77', hint: HINT },
    { title: 'ЕГЭ 19, домашка 18: единицы и знаки плюс', hint: HINT },
    { title: 'ЕГЭ 19, домашка 19: ход с дробью', hint: HINT },
    { title: 'ЕГЭ 19, домашка 20: камни в две кучи', hint: HINT },
    { title: 'ЕГЭ 19, домашка 21: 100 чисел и сумма 5100', hint: HINT },
    { title: 'ЕГЭ 19, домашка 22: две школы и средний балл', hint: HINT },
    { title: 'ЕГЭ 19, домашка 23: среднее любых четырёх или семи', hint: HINT },
    { title: 'ЕГЭ 19, домашка 24: сумма произведений цифр', hint: HINT },
    { title: 'ЕГЭ 19, домашка 25: числа по кругу', hint: HINT },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const last = rows(await db.execute(sql`SELECT max("order") AS "order" FROM t_units WHERE t_course_id = ${T_COURSE}`))[0]
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${(last.order ?? 0) + 1}, 'ЕГЭ 19 Домашка') RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (id) {
            await db.execute(sql`UPDATE t_lessons SET "order" = ${i}, ai_hint = ${l.hint} WHERE id = ${id}`)
        } else {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, '№19 ЕГЭ', ${l.hint}, 2) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 19
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
