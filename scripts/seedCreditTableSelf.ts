// scripts/seedCreditTableSelf.ts
//
// Идемпотентно: «Кредит по таблице: сам» — практика после разбора (ЕГЭ №16, SCENEWALK,
// lib/scene-lessons/creditTableSelf.tsx). Встаёт сразу после «Кредита по таблице».

import db from "@/db/drizzle"
import { sql } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const TITLE = 'Кредит по таблице: сам'
const HINT = 'ЕГЭ №16, кредит на 12 месяцев под 4%: ученик сам заполняет таблицу (долг k/12 A, долг + % = долг · 1,04, выплата = долг с процентами минус долг следующей строки), складывает отдельно слагаемые с Aq и с A (суммы 78 и 66) и решает A/12 · (78 · 1,04 − 66) = 31 500'

async function main() {
    const prev = await db.query.t_lessons.findFirst({ where: (l, { eq }) => eq(l.title, 'Кредит по таблице') })
    if (!prev) throw new Error('урок «Кредит по таблице» не найден')
    let lesson = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, prev.t_unitId), eq(l.title, TITLE)) })
    if (!lesson) {
        await db.execute(sql`UPDATE t_lessons SET "order" = "order" + 1 WHERE t_unit_id = ${prev.t_unitId} AND "order" > ${prev.order}`)
        const [l] = await db.insert(t_lessons).values({ id: 541, title: TITLE, t_unitId: prev.t_unitId, order: (prev.order ?? 1) + 1, badge: '№16' } as any).returning()
        lesson = l as any
        await db.insert(t_challenges).values({
            t_lessonId: lesson!.id, type: 'SCENEWALK' as any, question: TITLE, order: 1, points: 10,
            author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
        })
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 2, badge = '№16' WHERE id = ${lesson!.id}`)
    console.log(`«${TITLE}» id=${lesson!.id}, unit=${prev.t_unitId}`)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
