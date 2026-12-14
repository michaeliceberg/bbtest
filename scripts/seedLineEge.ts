// scripts/seedLineEge.ts
// Идемпотентно: урок «Прямая» разделён на два. t_lesson 515 остаётся про k и b, задачи ЕГЭ №11 переехали в урок 540
// (LINE_EGE_LESSON в lib/scene-lessons/line.tsx) той же темы, сразу после 515. Id задан заранее — на него
// ссылается превью на карте. Запускать после деплоя: пока ключа нет в реестре, движок покажет чужой урок.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const LINE = 515
const LESSON = 540
const TITLE = 'Прямая в ЕГЭ №11'
const HINT_LINE = 'прямая y = kx + b: k это наклон (вверх k > 0, вниз k < 0, ровно k = 0), k = клетки вверх / клетки вправо; b — где прямая режет ось Oy; знак входит в число: y = 3x − 7, значит b = −7'
const HINT_EGE = 'задачи ЕГЭ №11 про прямую f(x) = kx + b: найти k по двум отмеченным точкам (вверх делить на вправо или системой из двух уравнений), подставить точку и найти b, затем найти f(x) или x'

async function main() {
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT_LINE} WHERE id = ${LINE}`)
    await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
        SELECT ${LESSON}, ${TITLE}, t_unit_id, "order" + 1, '№11 ЕГЭ', ${HINT_EGE}, 1 FROM t_lessons WHERE id = ${LINE}
        ON CONFLICT (id) DO UPDATE SET ai_hint = EXCLUDED.ai_hint`)
    const ch = await db.execute(sql`SELECT id FROM t_challenges WHERE lesson_id = ${LESSON}`)
    if (!(ch as unknown as unknown[]).length) {
        await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
            VALUES (${LESSON}, 'SCENEWALK', ${TITLE}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
    }
    console.log(`Урок ${LESSON} создан`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
