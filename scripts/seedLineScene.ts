// scripts/seedLineScene.ts
// Идемпотентно: урок «y = kx + b» (t_lesson 515) переводится со старого LINEWALK на SCENEWALK
// (lib/scene-lessons/line.tsx). Урок не пересоздаётся, чтобы не потерять прогресс учеников.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const LESSON = 515
const AI_HINT = 'прямая y = kx + b: идёт вверх (k > 0) или вниз (k < 0), b — пересечение с осью Oy, k = клетки вверх / клетки вправо между двумя точками; задачи ЕГЭ №11: найти k по двум точкам (или системой из двух уравнений), подставить точку и найти b, затем найти f(x) или x'

async function main() {
    await db.execute(sql`UPDATE t_challenges SET type = 'SCENEWALK', question = 'y = kx + b' WHERE lesson_id = ${LESSON}`)
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${AI_HINT} WHERE id = ${LESSON}`)
    console.log(`Урок ${LESSON} переведён на SCENEWALK`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
