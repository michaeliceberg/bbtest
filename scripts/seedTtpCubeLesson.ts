// scripts/seedTtpCubeLesson.ts
//
// Юнит «Теорема о Трёх Перпендикулярах (ТТП)» (с 2026-12-03): 1 — «ТТП» (стрела, тень, линия),
// 2 — «ТТП в кубе» (те же стрела/тень/линия в кубе-комнате). Уроки «ТТП: разминка» и «ТТП: коротко» удалены.
// Тип TTPWALK, режим куба включается текстом вопроса «ТТП куб…» (см. type-ttpwalk.tsx). Идемпотентно.

import db from "@/db/drizzle"
import { and, eq, inArray } from "drizzle-orm"
import { t_lessons, t_challenges } from "@/db/schema"

const T_COURSE_ID = 5
const UNIT_TITLE = "Теорема о Трёх Перпендикулярах (ТТП)"
const MAIN_TITLE = "ТТП"
const LESSON_TITLE = "ТТП в кубе"
const REMOVED = ["ТТП: разминка", "ТТП: коротко"]

async function main() {
    const unit = await db.query.t_units.findFirst({ where: (u, { and, eq }) => and(eq(u.t_courseId, T_COURSE_ID), eq(u.title, UNIT_TITLE)) })
    if (!unit) throw new Error('Нет юнита ТТП')
    await db.delete(t_lessons).where(and(eq(t_lessons.t_unitId, unit.id), inArray(t_lessons.title, REMOVED)))
    await db.update(t_lessons).set({ order: 1 }).where(and(eq(t_lessons.t_unitId, unit.id), eq(t_lessons.title, MAIN_TITLE)))
    const old = await db.query.t_lessons.findFirst({ where: (l, { and, eq }) => and(eq(l.t_unitId, unit.id), eq(l.title, LESSON_TITLE)) })
    const values = {
        title: LESSON_TITLE, t_unitId: unit.id, order: 2, egePart: 2, previewSrc: '/lesson-previews/ttp-theorem.svg',
        aiHint: 'теорема о трёх перпендикулярах в кубе: наклонная (диагональ грани или куба) перпендикулярна прямой на полу ⇔ её проекция на пол перпендикулярна этой прямой; диагонали квадрата перпендикулярны',
    }
    let lessonId: number
    if (old) { await db.update(t_lessons).set(values).where(eq(t_lessons.id, old.id)); lessonId = old.id }
    else lessonId = (await db.insert(t_lessons).values(values).returning({ id: t_lessons.id }))[0].id
    await db.delete(t_challenges).where(eq(t_challenges.t_lessonId, lessonId))
    await db.insert(t_challenges).values({
        t_lessonId: lessonId, type: 'TTPWALK' as any, question: 'ТТП куб: стрела, тень и линия в кубе', order: 1, points: 10,
        author: "ЕГЭ Математика Профиль", numRans: '1', difficulty: '', imageSrc: '',
    })
    const all = await db.select({ id: t_lessons.id, title: t_lessons.title, order: t_lessons.order }).from(t_lessons).where(eq(t_lessons.t_unitId, unit.id)).orderBy(t_lessons.order)
    console.log(all)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
