// scripts/seedParabola.ts
// Идемпотентно: тема «Парабола» (блок «Графики», сразу после «Прямой») и урок 538 «y = ax² + bx + c»
// на SCENEWALK (lib/scene-lessons/parabola.tsx), связь с заданием ЕГЭ №11. Id урока задан заранее —
// на него ссылается превью на карте (components/lesson-previews-data.ts).
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const LINE_UNIT = 43
const UNIT_TITLE = 'Парабола'
const LESSON = 538
const TITLE = 'y = ax² + bx + c'
const AI_HINT = 'парабола y = ax² + bx + c: a > 0 ветви вверх, a < 0 вниз, больше |a| — уже, c — пересечение с осью Oy; задачи ЕГЭ №11: подставить две отмеченные точки, вычесть уравнения, найти неизвестные коэффициенты и посчитать f(x); (−3)² = 9, а −3² = −9'

async function main() {
    const found = await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`)
    let unit = (found as unknown as { id: number }[])[0]?.id
    if (!unit) {
        const after = await db.execute(sql`SELECT "order" FROM t_units WHERE id = ${LINE_UNIT}`)
        const order = (after as unknown as { order: number }[])[0].order + 1
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${order}`)
        const created = await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${order}, 'Графики') RETURNING id`)
        unit = (created as unknown as { id: number }[])[0].id
    }
    await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
        VALUES (${LESSON}, ${TITLE}, ${unit}, 1, '№11 ЕГЭ', ${AI_HINT}, 1)
        ON CONFLICT (id) DO UPDATE SET ai_hint = EXCLUDED.ai_hint`)
    const ch = await db.execute(sql`SELECT id FROM t_challenges WHERE lesson_id = ${LESSON}`)
    if (!(ch as unknown as unknown[]).length) {
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
            VALUES (${LESSON}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 11
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log(`Тема ${unit}, урок ${LESSON}`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
