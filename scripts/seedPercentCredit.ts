// scripts/seedPercentCredit.ts
//
// Идемпотентно: урок «Проценты» делится на два. Первый переименован в «Скидки и наценки»
// (вопрос задания прежний, прогресс сохраняется), второй — «Вклады и кредиты» (SCENEWALK, lib/scene-lessons/percent.tsx).

import db from "@/db/drizzle"
import { sql } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const FIRST = 'Скидки и наценки'
const TITLE = 'Вклады и кредиты'
const HINT = 'проценты по шагам (ЕГЭ №10, №11, №13): +20% и −20% подряд = ×0,96, цена не возвращается; вклад и сложные проценты — каждый год умножаем на множитель; кредит: долг ×1,2 минус выплата; обратная задача — делим на множитель; на сколько процентов изменилась цена — новую делим на старую'

async function main() {
    const first = await db.query.t_challenges.findFirst({ where: (c, { eq }) => eq(c.question, 'Кредиты, банки, проценты') })
    if (!first) throw new Error('первый урок не найден')
    const base = await db.query.t_lessons.findFirst({ where: (l, { eq }) => eq(l.id, first.t_lessonId) })
    if (!base) throw new Error('урок не найден')
    await db.execute(sql`UPDATE t_lessons SET title = ${FIRST}, badge = '№11' WHERE id = ${base.id}`)

    let next = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, base.t_unitId), eq(l.title, TITLE)) })
    if (!next) {
        const [l] = await db.insert(t_lessons).values({ title: TITLE, t_unitId: base.t_unitId, order: (base.order ?? 1) + 1, badge: '№11 · №13' } as any).returning()
        next = l as any
        await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 1 WHERE id = ${next!.id}`)
        await db.insert(t_challenges).values({
            t_lessonId: next!.id, type: 'SCENEWALK' as any, question: TITLE, order: 1, points: 10,
            author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
        })
    }
    console.log(`«${FIRST}» id=${base.id}, «${TITLE}» id=${next!.id}`)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
