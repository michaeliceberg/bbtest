// Идемпотентно: тренажёр «ЕГЭ Физика» (t_course 21) → раздел «Электричество» (block_title) → тема «Конденсатор»
// (после «Электростатики») → урок «Что такое конденсатор» (SCENEWALK, контент — lib/scene-lessons/capacitor.tsx).
import 'dotenv/config'
import db from '../db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 21
const BLOCK = 'Электричество'
const UNIT = 'Конденсатор'
const AFTER = 'Электростатика'
const TITLE = 'Что такое конденсатор'
const LESSON_ID = 884 // зарезервирован из t_lessons_id_seq: по нему подпись на карте (lesson-map-labels.ts)
const HINT = 'конденсатор: две пластины площадью S на расстоянии d, ёмкость C = εε₀S/d (фарады), ε — диэлектрическая проницаемость (в воздухе 1), ε₀ = 8,85·10⁻¹² Ф/м. Заряд Q (кулоны): на одной пластине плюс, на другой минус. Поле E между пластинами направлено от плюса к минусу, E = U/d (В/м). Энергия W = Q²/(2C) = CU²/2 = QU/2 (джоули)'

type Row = { id: number; order: number }

;(async () => {
    let [unit] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT}`)) as unknown as Row[]
    if (!unit) {
        const [prev] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${AFTER}`)) as unknown as Row[]
        if (!prev) throw new Error(`Нет темы «${AFTER}»`)
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${prev.order}`)
        ;[unit] = (await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT}, '', '/topic-stickers/capacitor.svg', ${T_COURSE}, ${prev.order + 1}, ${BLOCK}) RETURNING id, "order"`)) as unknown as Row[]
    }
    let [lesson] = (await db.execute(sql`SELECT id, "order" FROM t_lessons WHERE t_unit_id = ${unit.id} AND title = ${TITLE}`)) as unknown as Row[]
    if (!lesson) {
        ;[lesson] = (await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge) VALUES (${LESSON_ID}, ${TITLE}, ${unit.id}, 1, 'Конденсатор') RETURNING id, "order"`)) as unknown as Row[]
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src, stage)
            VALUES (${lesson.id}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Физика', '1', '', '', 1)`)
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 1 WHERE id = ${lesson.id}`)
    console.log('unit', unit.id, 'order', unit.order, 'lesson', lesson.id)
    process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
