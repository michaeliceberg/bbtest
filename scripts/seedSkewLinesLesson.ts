// Идемпотентно: блок «Стереометрия» (t_course 5) → тема «Расстояние между скрещивающимися прямыми»
// сразу после «Расстояние от точки до плоскости», один урок SCENEWALK (lib/scene-lessons/skewLines.tsx).
// Заодно ai_hint, ege_part = 2 и связь темы с заданием ЕГЭ №15.
import 'dotenv/config'
import db from '../db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const TITLE = 'Расстояние между скрещивающимися прямыми'
const AFTER = 'Расстояние от точки до плоскости'
const AI_HINT = 'расстояние между скрещивающимися прямыми, куб ABCDA1B1C1D1 с ребром 5, прямые DD1 и BC (не пересекаются и не параллельны). Способ 1: через DD1 плоскость, параллельная BC (передняя грань), расстояние от BC до неё = AB = 5. Способ 2: отрезок, перпендикулярный обеим прямым, это CD = 5'

type Row = { id: number; order: number }

;(async () => {
    await db.execute(sql`ALTER TYPE "type" ADD VALUE IF NOT EXISTS 'SCENEWALK'`)
    let [unit] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${TITLE}`)) as unknown as Row[]
    if (!unit) {
        const [prev] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${AFTER}`)) as unknown as Row[]
        if (!prev) throw new Error(`Нет темы «${AFTER}»`)
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${prev.order}`)
        ;[unit] = (await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${TITLE}, ${TITLE}, '', ${T_COURSE}, ${prev.order + 1}, 'Стереометрия') RETURNING id, "order"`)) as unknown as Row[]
    }
    let [lesson] = (await db.execute(sql`SELECT id, "order" FROM t_lessons WHERE t_unit_id = ${unit.id} AND title = ${TITLE}`)) as unknown as Row[]
    if (!lesson) {
        ;[lesson] = (await db.execute(sql`INSERT INTO t_lessons (title, t_unit_id, "order") VALUES (${TITLE}, ${unit.id}, 1) RETURNING id, "order"`)) as unknown as Row[]
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src, stage)
            VALUES (${lesson.id}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Математика Профиль', '1', '', '', 1)`)
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${AI_HINT}, ege_part = 2 WHERE id = ${lesson.id}`)
    await db.execute(sql`
        INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit.id} FROM ege_tasks t
        WHERE t.subject = 'math_profile' AND t.num = 15
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit.id})`)
    console.log('unit', unit.id, 'order', unit.order, 'lesson', lesson.id)
    process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
