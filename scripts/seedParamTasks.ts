// scripts/seedParamTasks.ts
// Идемпотентно: переименовывает «Параметр: графики» → «Параметр: теория графики» и создаёт тему «Параметр: задачи ЕГЭ»
// (пошаговые разборы задач ЕГЭ №18 из сборки ФИПИ, lib/scene-lessons/paramTask*.tsx). Новые уроки дописывать в конец LESSONS.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const OLD_TITLE = 'Параметр: графики'
const THEORY_TITLE = 'Параметр: теория графики'
const UNIT_TITLE = 'Параметр: задачи ЕГЭ'
// n — номер задачи в сборке (порядок урока в теме), если не задан — порядковый номер в массиве
const LESSONS: { title: string; hint: string; n?: number }[] = [
    { title: 'ЕГЭ 18: система с корнем и парабола', hint: 'произведение равно нулю: парабола y = x² − 5x + 3 с ограничением y ≤ x + 3 (дуга между A(0;3) и B(6;9)) и прямая y = x + 3; двигаем y = 3x + a; ключевые прямые: касание a = −13, через B a = −9, через A a = 3; ответ {−13} ∪ [−9; 3)' },
    { n: 2, title: 'ЕГЭ 18: две окружности', hint: 'x² + y² = a² — окружность радиуса |a|; (x − 3)² + (y − 4)² = 16; два решения — две общие точки: 1 < |a| < 9; касание снаружи |a| + 4 = 5, изнутри |a| − 4 = 5; ответ (−9; −1) ∪ (1; 9)' },
    { n: 3, title: 'ЕГЭ 18: система с корнем и гиперболой', hint: '(y − 3)(xy − 3)·√(3 − x) = 0: луч y = 3 и гипербола y = 3/x левее x = 3 и вся вертикаль x = 3; прямая y = ax через начало; ключевые прямые через R(3;1), Q(3;3), P(1;3): a = 1/3, 1, 3; ответ (1/3; 1] ∪ {3}' },
    { n: 4, title: 'ЕГЭ 18: система неравенств на отрезке', hint: 'роли меняем: плоскость (x; a); a ≥ 4/(x − 1), a ≤ 2√(x − 2), a > 3x − 14, x от 4 до 5; на краю x = 5 нижняя граница 1 (выколота), верхняя 2√3; ответ (1; 2√3]' },
    { n: 5, title: 'ЕГЭ 18: прямая и две параболы', hint: '|y| = |x² − 2x|: две параболы y = x² − 2x и y = −x² + 2x; прямая y = a − x; касания a = −1/4 и a = 9/4 дают три точки, через (0;0) и (2;0) тоже три; ответ (−∞; −1/4) ∪ (9/4; +∞)' },
    { n: 6, title: 'ЕГЭ 18: корень, парабола и вращение прямой', hint: 'те же линии, что в первой задаче (прямая y = x + 3 и дуга AB); прямая y = a(x + 1) вращается вокруг (−1; 0); ключевые a = −1 (касание), 1 (параллельна), 9/7 (через B), 3 (через A); ответ {−1; 1} ∪ [9/7; 3)' },
    { n: 7, title: 'ЕГЭ 18: две прямые и круг на отрезке', hint: 'плоскость (x; a): a ≤ x/2, a ≤ 6 − x, (x − 3)² + a² < 9, x от 4 до 5; верх — точка (4; 2), низ — окружность при x = 4: −2√2; ответ (−2√2; 2]' },
    { n: 8, title: 'ЕГЭ 18: уравнение с модулем и две окружности', hint: 'модуль даёт две окружности радиуса 5 с центрами (4; 3) и (−3; 4), каждая на своей части границы a = 7x; ключевые a = −2, −1, 0, 7, 8, 9; ответ (−2; −1) ∪ (0; 7) ∪ (8; 9)' },
    { n: 17, title: 'ЕГЭ 18: логарифм и разность квадратов', hint: '(x + ln(x + a))² = (x − ln(x + a))²: разность квадратов даёт x·ln(x + a) = 0; корни x₁ = 0 (нужно a > 0) и x₂ = 1 − a (нужно 0 ≤ a ≤ 1); совпадают при a = 1; единственное решение при a = 0 и a ≥ 1' },
    { n: 18, title: 'ЕГЭ 18: дробь и знаменатель', hint: 'числитель 9x² − a² = 0 даёт x = ±a/3; корень не должен обнулять знаменатель: x₁ плох при a = −3 и 6, x₂ при a = −6 и 3; при a = 0 корни совпадают; ровно два корня при всех a, кроме −6, −3, 0, 3, 6' },
    { n: 9, title: 'ЕГЭ 18: прямая и ветви с модулем', hint: '2|y| = x² − 2x даёт две пары ветвей от точек A(0;0) и B(2;0) влево и вправо; двигаем y = 2x + a; ключевые: касания a = −4,5 и 0,5, через B a = −4, через A a = 0; ответ (−∞; −4,5) ∪ (−4; 0) ∪ (0,5; +∞)' },
    { n: 10, title: 'ЕГЭ 18: уголок и «линза»', hint: '4|y| = −x² − 8x — замкнутая линза от (−8;0) до (0;0); уголок y = |x − a| − 4, вершина едет по y = −4; ключевые a = −5, −4, −3 (касания и проход через концы); ответ (−5; −4) ∪ (−4; −3)' },
    { n: 11, title: 'ЕГЭ 18: окружность, корень и прямая', hint: 'произведение равно нулю: окружность (x+2)² + y² = 4 с условием 2x + y + 6 ≥ 0 (большая дуга) и прямая y = −2x − 6; двигаем y = x + a; касания a = 2 ± 2√2, через P a = 0, через Q a = 4,8; ответ {2 − 2√2} ∪ [0; 4,8] ∪ {2 + 2√2}' },
    { n: 12, title: 'ЕГЭ 18: ромб и корень', hint: '|y| + |x| = a — ромб, y = √(x + 4) — кривая из (−4;0), нужна верхняя половина ромба; ключевые a = 2 (вершина (0;a) на кривой), a = 4 (вершина (−a;0) в начале кривой), a = 17/4 (касание); ответ (2; 4) ∪ {17/4}' },
    { n: 13, title: 'ЕГЭ 18: гипербола, корень и пучок', hint: 'множество: прямая y = 2x − 12, левая ветвь гиперболы y = 2 − 12/x и её дуга между x = 1 и x = 6; пучок y = ax − 10 через (0;−10); ключевые a = 0, 5/3, 2, 3; ответ (−∞; 0) ∪ (0; 5/3] ∪ {2; 3}' },
    { n: 14, title: 'ЕГЭ 18: окружность, корень и пучок прямых', hint: 'то же множество, что в задаче 11; прямая y = a(x − 2) крутится вокруг (2;0); касания a = ±√3/3, через Q a = −3/14, через P a = 1/2; ответ {−√3/3} ∪ [−3/14; 1/2] ∪ {√3/3}' },
    { n: 15, title: 'ЕГЭ 18: модуль и две окружности', hint: 'плоскость (x; a): |x² + a² − 6x + 4a| = 2x − 2a даёт окружности (x−4)² + (a+3)² = 25 и (x−2)² + (a+1)² = 5 ниже прямой a = x; горизонталь a = const считает корни; ответ (−8; −1−√5) ∪ (0; 1) ∪ (−1+√5; 2)' },
    { n: 16, title: 'ЕГЭ 18: «колокол» и пучок прямых', hint: 'x(|y| + 1) = 2 даёт x = 2/(|y| + 1); x = 2 − a(y + 1) — прямая через (2; −1), при a = 0 вертикаль; касание при a = 1/2; ответ (−∞; 0] ∪ (1/2; +∞)' },
    { n: 19, title: 'ЕГЭ 18: система с корнями и окружность', hint: 'корень равен корню: a − y² = a − x² даёт x² − y² = 0, то есть x = y или x = −y; со вторым уравнением получаются пары (0;0), (3;3), (−1;1); каждая годится при a − y² ≥ 0, то есть a ≥ 0, a ≥ 9, a ≥ 1; ровно два решения при 1 ≤ a < 9' },
    { n: 20, title: 'ЕГЭ 18: корень равен квадрату', hint: '√(x⁴ − 4x² + 9a²) = x² + 2x − 3a: возводим в квадрат, остаётся 2x(x + 2)(2x − 3a) = 0; корни −2, 0 (годятся при a ≤ 0) и 3a/2 (при любых a); совпадения при a = −4/3 и a = 0; три решения при a < −4/3 и −4/3 < a < 0' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    await db.execute(sql`UPDATE t_units SET title = ${THEORY_TITLE}, description = ${THEORY_TITLE} WHERE t_course_id = ${T_COURSE} AND title = ${OLD_TITLE}`)
    const theory = rows(await db.execute(sql`SELECT id, "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${THEORY_TITLE}`))[0]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const order = (theory?.order ?? 1000) + 1
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${order}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${order}, 'Параметр') RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (!id) {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${l.n ?? i}, '№18 ЕГЭ', ${l.hint}, 2) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 18
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
