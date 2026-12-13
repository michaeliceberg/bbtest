// scripts/seedHyperbola.ts
// Идемпотентно: тема «Гипербола» (блок «Графики», сразу после «Параболы») и урок 539 «y = k/x + a»
// на SCENEWALK (lib/scene-lessons/hyperbola.tsx), связь с заданием ЕГЭ №11. Id урока задан заранее —
// на него ссылается превью на карте (components/lesson-previews-data.ts).
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const PARABOLA_UNIT = 52
const UNIT_TITLE = 'Гипербола'
const LESSON = 539
const TITLE = 'y = k/x + a'
const AI_HINT = 'гипербола y = k/x + a: две ветки, делить на 0 нельзя; k > 0 — правая ветка сверху, k < 0 — снизу; пунктир (асимптота) на высоте a; задачи ЕГЭ №11: a берём с пунктира, одну отмеченную точку подставляем и находим k, потом считаем f(x); деление на дробь: 4 : 1/3 = 4 · 3'

async function main() {
    const found = await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`)
    let unit = (found as unknown as { id: number }[])[0]?.id
    if (!unit) {
        const after = await db.execute(sql`SELECT "order" FROM t_units WHERE id = ${PARABOLA_UNIT}`)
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
