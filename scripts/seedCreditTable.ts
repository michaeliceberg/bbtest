// scripts/seedCreditTable.ts
//
// Идемпотентно: третий урок раздела «Проценты» — «Кредит по таблице» (ЕГЭ №16, SCENEWALK, lib/scene-lessons/creditTable.tsx).
// Встаёт сразу после «Вкладов и кредитов».

import db from "@/db/drizzle"
import { sql } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const TITLE = 'Кредит по таблице'
const HINT = 'ЕГЭ №16, кредит с равными долями: таблица из трёх столбцов — долг (24/24 A, 23/24 A, …, 0), долг + проценты (умножаем на q = 1 + r/100), выплаты (второй столбец минус следующая строка первого, по диагонали); платежи за нужный год — нужные строки, складываем слагаемые отдельно с Aq и отдельно с A, суммы подряд идущих чисел — (первое + последнее) пополам на количество'

async function main() {
    const prev = await db.query.t_lessons.findFirst({ where: (l, { eq }) => eq(l.title, 'Вклады и кредиты') })
    if (!prev) throw new Error('урок «Вклады и кредиты» не найден')
    let lesson = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, prev.t_unitId), eq(l.title, TITLE)) })
    if (!lesson) {
        const [l] = await db.insert(t_lessons).values({ title: TITLE, t_unitId: prev.t_unitId, order: (prev.order ?? 1) + 1, badge: '№16' } as any).returning()
        lesson = l as any
        await db.insert(t_challenges).values({
            t_lessonId: lesson!.id, type: 'SCENEWALK' as any, question: TITLE, order: 1, points: 10,
            author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
        })
    }
    await db.execute(sql`UPDATE t_lessons SET ai_hint = ${HINT}, ege_part = 2, badge = '№16' WHERE id = ${lesson!.id}`)
    const siblings = await db.execute(sql`SELECT id, title, "order" FROM t_lessons WHERE t_unit_id = ${prev.t_unitId} ORDER BY "order", id`)
    console.log(`«${TITLE}» id=${lesson!.id}, unit=${prev.t_unitId}`)
    console.log(JSON.stringify((siblings as any).rows ?? siblings))
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
