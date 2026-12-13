// Идемпотентно: тренажёр «ЕГЭ Физика» (t_course 21) → новый раздел «Газ» (перед «Газ и нагрев») → урок
// «Уравнение Менделеева-Клапейрона» (SCENEWALK, контент — lib/scene-lessons/gasMKT.tsx). Заодно ai_hint и ege_part.
// ege_task_links не пишем: в ege_tasks есть только профильная математика, заданий физики там нет.
import 'dotenv/config'
import db from '../db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 21
const UNIT = 'Газ'
const BEFORE = 'Газ и нагрев'
const TITLE = 'Уравнение Менделеева-Клапейрона'
const HINT = 'уравнение Менделеева-Клапейрона (МДК) PV = νRT: P давление (Па, удары молекул о стенки), V объём (м³), T абсолютная температура (К), ν (ню) количество вещества в молях, не путать с μ; R = 8,31; в 1 моле N_A = 6·10²³ частиц. Задачи «во сколько раз изменится»: прочерк под тем, что не меняется, стрелки у меняющихся, правая и левая части меняются одинаково'

type Row = { id: number; order: number }

;(async () => {
    let [unit] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT}`)) as unknown as Row[]
    if (!unit) {
        const [next] = (await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${BEFORE}`)) as unknown as Row[]
        if (!next) throw new Error(`Нет темы «${BEFORE}»`)
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${next.order}`)
        ;[unit] = (await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order")
            VALUES (${UNIT}, '', '/topic-stickers/molecule-motion.svg', ${T_COURSE}, ${next.order}) RETURNING id, "order"`)) as unknown as Row[]
    }
    let [lesson] = (await db.execute(sql`SELECT id, "order" FROM t_lessons WHERE t_unit_id = ${unit.id} AND title = ${TITLE}`)) as unknown as Row[]
    if (!lesson) {
        ;[lesson] = (await db.execute(sql`INSERT INTO t_lessons (title, t_unit_id, "order", badge) VALUES (${TITLE}, ${unit.id}, 1, 'МДК') RETURNING id, "order"`)) as unknown as Row[]
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src, stage)
            VALUES (${lesson.id}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Физика', '1', '', '', 1)`)
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 1 WHERE id = ${lesson.id}`)
    console.log('unit', unit.id, 'order', unit.order, 'lesson', lesson.id)
    process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
