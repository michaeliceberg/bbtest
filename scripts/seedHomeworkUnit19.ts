// scripts/seedHomeworkUnit19.ts
// Идемпотентно: отдельный юнит задачника «19. Домашка: числа и их свойства» (рядом с «19. Числа и их свойства», units.id = 147);
// в него переезжают уроки «ЕГЭ 19, домашка N…». Страница /learn?task=19 показывает оба юнита.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"
const TITLE = '19. Домашка: числа и их свойства'
async function main() {
    const rows = (r: unknown) => r as any[]
    const base = rows(await db.execute(sql`SELECT id, course_id, "order" FROM units WHERE id = 147`))[0]
    let u = rows(await db.execute(sql`SELECT id FROM units WHERE title = ${TITLE}`))[0]?.id
    if (!u) {
        await db.execute(sql`UPDATE units SET "order" = "order" + 1 WHERE course_id = ${base.course_id} AND "order" > ${base.order}`)
        u = rows(await db.execute(sql`INSERT INTO units (title, description, image_src, course_id, "order") VALUES (${TITLE}, 'Домашние задачи №19: аналоги задач практики', '', ${base.course_id}, ${base.order + 1}) RETURNING id`))[0].id
    }
    await db.execute(sql`UPDATE lessons SET unit_id = ${u} WHERE title LIKE 'ЕГЭ 19, домашка%' AND unit_id IN (147, ${u})`)
    const ls = rows(await db.execute(sql`SELECT id FROM lessons WHERE unit_id = ${u} ORDER BY "order", id`))
    for (let i = 0; i < ls.length; i++) await db.execute(sql`UPDATE lessons SET "order" = ${i + 1} WHERE id = ${ls[i].id}`)
    console.log('юнит', u, 'уроков домашки', ls.length)
    console.log(rows(await db.execute(sql`SELECT count(*) FROM lessons WHERE unit_id = 147`)))
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
