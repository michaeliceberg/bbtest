// scripts/seedPercentCredit.ts
//
// Идемпотентно: урок «Проценты» делится на два. Первый переименован в «Скидки и наценки»
// (вопрос задания прежний, прогресс сохраняется), второй — «Вклады и кредиты» (SCENEWALK, lib/scene-lessons/percent.tsx).

import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const FIRST = 'Скидки и наценки'

async function main() {
    const first = await db.query.t_challenges.findFirst({ where: (c, { eq }) => eq(c.question, 'Кредиты, банки, проценты') })
    if (!first) throw new Error('первый урок не найден')
    const base = await db.query.t_lessons.findFirst({ where: (l, { eq }) => eq(l.id, first.t_lessonId) })
    if (!base) throw new Error('урок не найден')
    await db.execute(sql`UPDATE t_lessons SET title = ${FIRST}, badge = '№11' WHERE id = ${base.id}`)

    // урок «Вклады и кредиты» убран с сайта (2026-12-16), копия в таблицах bak_lesson535_*
    console.log(`«${FIRST}» id=${base.id}`)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
