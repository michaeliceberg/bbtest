// scripts/seedSumWalkLesson.ts
//
// Идемпотентный сид: в юнит «Пропорция» (ЕГЭ Математика, t_course 5) добавляет урок «Перебрасываем слагаемые»
// (PROPWALK, режим «слагаемые» выбирается по слову «слагаем» в названии задания — см. type-propwalk.tsx).

import db from "@/db/drizzle"
import { eq, sql } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const T_COURSE = 5
const UNIT_TITLE = "Пропорция"
const LESSON_TITLE = "Перебрасываем слагаемые"
const AI_HINT = 'выразить букву из суммы или разности: a + b = c → b = c − a, a = b − c → c = b − a; слагаемое переходит через знак равно и меняет знак (плюс на минус, минус на плюс); в конце буква должна остаться одна и со знаком плюс'

async function main() {
    const unit = await db.query.t_units.findFirst({ where: (u, { and, eq }) => and(eq(u.t_courseId, T_COURSE), eq(u.title, UNIT_TITLE)) })
    if (!unit) throw new Error('Юнит «Пропорция» не найден')
    const existing = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, unit.id), eq(l.title, LESSON_TITLE)) })
    if (existing) { await db.delete(t_lessons).where(eq(t_lessons.id, existing.id)); console.log(`Старый урок ${existing.id} удалён`) }
    const all = await db.query.t_lessons.findMany({ where: (l, { eq }) => eq(l.t_unitId, unit.id), orderBy: (l, { asc }) => asc(l.order) })
    const order = all.length ? all[all.length - 1].order + 1 : 1
    const [lesson] = await db.insert(t_lessons).values({ title: LESSON_TITLE, t_unitId: unit.id, order, badge: "a + b = c" } as any).returning({ id: t_lessons.id })
    await db.insert(t_challenges).values({
        t_lessonId: lesson.id, type: 'PROPWALK' as any, question: LESSON_TITLE, order: 1, points: 10,
        author: "ЕГЭ Математика", numRans: '1', difficulty: '', imageSrc: '',
    })
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${AI_HINT} WHERE id = ${lesson.id}`)
    console.log(`Урок «${LESSON_TITLE}» создан id=${lesson.id}, order=${order}`)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
