// Тема «Степени и корни» (t_unit 40): три урока переведены с POWWALK на SCENEWALK,
// добавлены «Корни и дробная степень» и «Все правила разом». Контент — lib/scene-lessons/powers.tsx.
// Идемпотентно: id уроков и заданий 507–509 сохраняются (прогресс учеников не теряется).
import db from "@/db/drizzle"
import { eq, sql } from "drizzle-orm"
import { t_challenges } from "@/db/schema"

const UNIT = 40
const LESSONS = [
    { id: 507, title: 'Что такое степень', q: 'Степени: что это', badge: 'aᵐ · aⁿ' },
    { id: 508, title: 'Степень в степени и деление', q: 'Степени: этажи', badge: '(aᵐ)ⁿ · aᵐ : aⁿ' },
    { id: 509, title: 'Нулевая и отрицательная степень', q: 'Степени: ноль и минус', badge: 'a⁰ = 1 · a⁻ⁿ' },
    { id: 542, title: 'Корни и дробная степень', q: 'Степени: корни', badge: '√ = ½' },
    { id: 543, title: 'Степени: все правила разом', q: 'Степени: всё вместе', badge: 'всё разом' },
]

async function main() {
    for (let i = 0; i < LESSONS.length; i++) {
        const l = LESSONS[i]
        await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ege_part)
            VALUES (${l.id}, ${l.title}, ${UNIT}, ${i + 1}, ${l.badge}, 1)
            ON CONFLICT (id) DO UPDATE SET "order" = ${i + 1}`)
        const old = await db.query.t_challenges.findFirst({ where: (c, { eq }) => eq(c.t_lessonId, l.id) })
        if (old) await db.update(t_challenges).set({ type: 'SCENEWALK' as any, question: l.q }).where(eq(t_challenges.id, old.id))
        else await db.insert(t_challenges).values({
            t_lessonId: l.id, type: 'SCENEWALK' as any, question: l.q, order: 1, points: 10,
            author: 'ЕГЭ Математика', numRans: '1', difficulty: '', imageSrc: '',
        })
        console.log(l.id, l.title, old ? 'обновлён' : 'создан')
    }
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
