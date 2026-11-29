// scripts/seedDushLogSum.ts
// Идемпотентно: необязательный урок «Душная теория» в теме «Логарифмы» (t_unit 16), SCENEWALK (lib/scene-lessons/dushLogSum.tsx).
// Ставится сразу после «Как вычитать логарифмы?» (там же объясняется, как пользоваться свойствами).
import db from "@/db/drizzle"
import { eq, sql } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const UNIT = 16
const TITLE = 'Душная теория: почему логарифмы так работают'
const AFTER = 'Как вычитать логарифмы?'

async function main() {
    await db.execute(sql.raw(`ALTER TYPE "type" ADD VALUE IF NOT EXISTS 'SCENEWALK'`))
    const old = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, UNIT), eq(l.title, TITLE)) })
    if (old) await db.delete(t_lessons).where(eq(t_lessons.id, old.id))
    const all = await db.query.t_lessons.findMany({ where: (l, { eq }) => eq(l.t_unitId, UNIT), orderBy: (l, { asc }) => asc(l.order) })
    const i = all.findIndex((l) => l.title === AFTER)
    const pos = i >= 0 ? i + 1 : all.length
    const [lesson] = await db.insert(t_lessons).values({ title: TITLE, t_unitId: UNIT, order: 999, badge: 'для душнил' } as any).returning({ id: t_lessons.id })
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${'необязательная теория: почему при сложении логарифмов числа перемножаются (двойки в степенях складываются), почему при вычитании делятся и почему степень выносится вперёд; почему разные основания нельзя склеить'} WHERE id = ${lesson.id}`)
    await db.insert(t_challenges).values({
        t_lessonId: lesson.id, type: 'SCENEWALK' as any, question: 'Душная теория: почему логарифмы так работают', order: 1, points: 10,
        author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
    })
    const ordered = [...all.slice(0, pos).map((l) => l.id), lesson.id, ...all.slice(pos).map((l) => l.id)]
    for (let k = 0; k < ordered.length; k++) await db.update(t_lessons).set({ order: k + 1 }).where(eq(t_lessons.id, ordered[k]))
    console.log(`«${TITLE}» id=${lesson.id}, order=${pos + 1}`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
