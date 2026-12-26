// Идемпотентно: разборы ЕГЭ №4 и №5 (lib/scene-lessons/ege4.tsx, ege5.tsx) в задачнике. Прежние юниты становятся
// «Банк 4» и «Банк 5», новые встают перед ними. Запускать ПОСЛЕ деплоя: без кода урок открылся бы другим разбором.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'
import { EGE4_TITLES, EGE5_TITLES } from './ege45Titles'

const COURSE = 11
const SECTIONS = [
    { task: 4, old: 93, title: '4. Начала теории вероятностей', lessons: EGE4_TITLES },
    { task: 5, old: 100, title: '5. Вероятности сложных событий', lessons: EGE5_TITLES },
]

async function main() {
    const rows = <T>(r: unknown) => r as T[]
    for (const s of SECTIONS) {
        let unit = rows<{ id: number }>(await db.execute(sql`SELECT id FROM units WHERE course_id = ${COURSE} AND title = ${s.title} AND id <> ${s.old}`))[0]?.id
        if (!unit) {
            const old = rows<{ title: string; description: string; image_src: string; order: number }>(await db.execute(sql`SELECT title, description, image_src, "order" FROM units WHERE id = ${s.old}`))[0]
            if (old.title !== s.title) throw new Error(`юнит ${s.old} называется «${old.title}»`)
            await db.execute(sql`UPDATE units SET "order" = "order" + 1 WHERE course_id = ${COURSE} AND "order" >= ${old.order}`)
            await db.execute(sql`UPDATE units SET title = ${'Банк ' + s.title} WHERE id = ${s.old}`)
            unit = rows<{ id: number }>(await db.execute(sql`INSERT INTO units (title, description, image_src, course_id, "order")
                VALUES (${s.title}, ${old.description}, ${old.image_src}, ${COURSE}, ${old.order}) RETURNING id`))[0].id
            await db.execute(sql`UPDATE ege_task_links SET ref_id = ${unit} WHERE task_id = ${s.task} AND kind = 'unit' AND ref_id = ${s.old}`)
        }
        let i = 0
        for (const title of s.lessons) {
            i++
            if (rows(await db.execute(sql`SELECT id FROM lessons WHERE unit_id = ${unit} AND title = ${title}`)).length) continue
            const lesson = rows<{ id: number }>(await db.execute(sql`INSERT INTO lessons (title, unit_id, "order") VALUES (${title}, ${unit}, ${i}) RETURNING id`))[0].id
            const ch = rows<{ id: number }>(await db.execute(sql`INSERT INTO challenges (lesson_id, type, question, "order", points, author, difficulty, image_src)
                VALUES (${lesson}, 'SCENEWALK', ${title}, 1, 10, 'ЕГЭ Математика', '', '') RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO challenge_options (challenge_id, text, correct) VALUES (${ch}, 'Разобрано', true)`)
            console.log(`урок ${lesson}: ${title}`)
        }
        console.log(`Юнит ${unit}: ${s.title}`)
    }
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
