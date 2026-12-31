// Идемпотентно: тренажёр «ЕГЭ Физика» (t_course 21) → раздел «Электричество» (block_title) → тема «Электрический ток»
// (после «Конденсатора») → урок «Электрический ток» (SCENEWALK, контент — lib/scene-lessons/current.tsx).
import 'dotenv/config'
import db from '../db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 21
const BLOCK = 'Электричество'
const UNIT = 'Электрический ток'
const AFTER = 'Конденсатор'
const TITLE = 'Электрический ток'
const LESSON_ID = 885 // зарезервирован из t_lessons_id_seq: по нему подпись на карте (lesson-map-labels.ts)
const HINT = 'электрический ток — направленное движение зарядов; I = ΔQ/Δt (амперы, кулоны, секунды); направление тока условно против движения электронов. Резистор мешает току, сопротивление R в омах; напряжение U на нём в вольтах, закон Ома U = I·R. Электроны бьются об атомы решётки, поэтому резистор греется (ТЭН в чайнике)'

type Row = { id: number; order: number }

;(async () => {
    let [unit] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT}`)) as unknown as Row[]
    if (!unit) {
        const [prev] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${AFTER}`)) as unknown as Row[]
        if (!prev) throw new Error(`Нет темы «${AFTER}»`)
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${prev.order}`)
        ;[unit] = (await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT}, '', '/topic-stickers/circuit.svg', ${T_COURSE}, ${prev.order + 1}, ${BLOCK}) RETURNING id, "order"`)) as unknown as Row[]
    }
    let [lesson] = (await db.execute(sql`SELECT id, "order" FROM t_lessons WHERE t_unit_id = ${unit.id} AND title = ${TITLE}`)) as unknown as Row[]
    if (!lesson) {
        ;[lesson] = (await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge) VALUES (${LESSON_ID}, ${TITLE}, ${unit.id}, 1, 'Ток') RETURNING id, "order"`)) as unknown as Row[]
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src, stage)
            VALUES (${lesson.id}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Физика', '1', '', '', 1)`)
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 1 WHERE id = ${lesson.id}`)
    console.log('unit', unit.id, 'order', unit.order, 'lesson', lesson.id)
    process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
