// scripts/seedExamLesson883.ts
// Идемпотентно: реальное задание ЕГЭ 2026 (№19, две операции над цифрами) — урок задачника в разделе «19. Числа и их свойства»
// (units.id = 147) сразу после разборов задач. Название урока с пометкой «Реальный ЕГЭ 2026», challenge.question — ключ разбора в реестре.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const UNIT = 147
const KEY = 'ЕГЭ 19, задача: две операции над цифрами'
const TITLE = 'Реальный ЕГЭ 2026: две операции над цифрами'
const AFTER_TITLE = 'ЕГЭ 19, задача: три числа и суммы цифр' // последний из разборов

async function main() {
    const rows = (r: unknown) => r as { id: number; order: number }[]
    const have = rows(await db.execute(sql`SELECT id, "order" FROM lessons WHERE unit_id = ${UNIT} AND title = ${TITLE}`))[0]
    if (have) { console.log('уже есть', have); return }
    const after = rows(await db.execute(sql`SELECT id, "order" FROM lessons WHERE unit_id = ${UNIT} AND title = ${AFTER_TITLE}`))[0]
    const order = after.order + 1
    await db.execute(sql`UPDATE lessons SET "order" = "order" + 1 WHERE unit_id = ${UNIT} AND "order" >= ${order}`)
    const id = rows(await db.execute(sql`INSERT INTO lessons (title, unit_id, "order") VALUES (${TITLE}, ${UNIT}, ${order}) RETURNING id`))[0].id
    await db.execute(sql`INSERT INTO challenges (lesson_id, type, question, "order", points, author, difficulty, image_src)
        VALUES (${id}, 'SCENEWALK', ${KEY}, 1, 10, 'ЕГЭ Математика', '', '')`)
    console.log(`урок задачника ${id}, порядок ${order}`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
