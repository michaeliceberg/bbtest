// scripts/seedParamTasks.ts
// Идемпотентно: переименовывает «Параметр: графики» → «Параметр: теория графики» и создаёт тему «Параметр: задачи ЕГЭ»
// (пошаговые разборы задач ЕГЭ №18 из сборки ФИПИ, lib/scene-lessons/paramTask*.tsx). Новые уроки дописывать в конец LESSONS.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const OLD_TITLE = 'Параметр: графики'
const THEORY_TITLE = 'Параметр: теория графики'
const UNIT_TITLE = 'Параметр: задачи ЕГЭ'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 18: система с корнем и парабола', hint: 'произведение равно нулю: парабола y = x² − 5x + 3 с ограничением y ≤ x + 3 (дуга между A(0;3) и B(6;9)) и прямая y = x + 3; двигаем y = 3x + a; ключевые прямые: касание a = −13, через B a = −9, через A a = 3; ответ {−13} ∪ [−9; 3)' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    await db.execute(sql`UPDATE t_units SET title = ${THEORY_TITLE}, description = ${THEORY_TITLE} WHERE t_course_id = ${T_COURSE} AND title = ${OLD_TITLE}`)
    const theory = rows(await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${THEORY_TITLE}`))[0]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const order = (theory?.order ?? 1000) + 1
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${order}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${order}, 'Параметр') RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (!id) {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, '№18 ЕГЭ', ${l.hint}, 2) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 18
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
