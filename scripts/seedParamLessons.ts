// scripts/seedParamLessons.ts
// Идемпотентно: тема «Параметр: графики» (блок «Параметр», перед «ЕГЭ 16») и 24 урока на SCENEWALK
// (lib/scene-lessons/paramLines.tsx, paramShift.tsx, paramCircle.tsx, paramAbs.tsx, paramTrough.tsx, paramParabolaAbs.tsx, paramReflect.tsx, paramRegions.tsx, paramTangent.tsx, paramCircleTangent.tsx, paramDerivTangent.tsx, paramSqrt.tsx, paramEquations.tsx, paramLeading.tsx, paramAllX.tsx, paramModulus.tsx, paramSymmetry.tsx), связь с заданием ЕГЭ №18.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = 'Параметр: графики'
const LESSONS: { title: string; badge: string; hint: string }[] = [
    { title: 'Двигаем прямую', badge: '№18 ЕГЭ', hint: 'параметр как число: y = a — горизонталь, y = 2x + a — параллельный сдвиг, пересечения с графиком = решения' },
    { title: 'Крутим прямую', badge: '№18 ЕГЭ', hint: 'пучок прямых: y = ax через (0;0), y = ax + 2 через (0;2), y = a(x − 2) через (2;0), y = a(x + 2) + 2 через (−2;2)' },
    { title: 'Двигаем параболу', badge: '№18 ЕГЭ', hint: 'y = x² + a вверх-вниз, y = (x − a)² вправо-влево (знак в скобке наоборот), корни x² + a = 0 как пересечения с осью x' },
    { title: 'Двигаем гиперболу', badge: '№18 ЕГЭ', hint: 'y = 1/x + a — горизонтальная асимптота y = a, y = 1/(x − a) — вертикальная x = a, подбор параметра под точку' },
    { title: 'Двигаем окружность', badge: '№18 ЕГЭ', hint: 'окружность (x − a)² + (y + 2)² = 4: центр едет по прямой y = −2, x² + y² = a² радиус |a|, пересечения с прямой и осью y' },
    { title: 'Полуокружность', badge: '№18 ЕГЭ', hint: 'y = √(9 − x²) только верхняя половина окружности, корень не бывает отрицательным, сравнение с целой окружностью' },
    { title: 'Двигаем уголок', badge: '№18 ЕГЭ', hint: 'модуль-уголок: y = |x| + a вверх-вниз, y = |x − a| + 2 вершина бежит по прямой y = 2, y = a|x + 3| + 1 меняет раствор, минус переворачивает, пересечения с прямой' },
    { title: 'Корыто и ромб', badge: '№18 ЕГЭ', hint: 'корыто y = |x − 1| + |x + 2| с плоским дном между −2 и 1, ромб |x| + |y| = 2, 3|x| + 4|y| = 12, равные числа дают квадрат, пересечения прямой y = a с ромбом' },
    { title: 'Парабола с модулем', badge: '№18 ЕГЭ', hint: 'y = |x² − 2x − 3|: нижняя часть параболы переворачивается вверх, получается W; прямая y = a даёт 0, 2, 3 или 4 корня: 3 корня при a = 4 на макушке горба' },
    { title: 'Отражённые графики', badge: '№18 ЕГЭ', hint: 'модуль отражает часть графика ниже оси x вверх: y = |1/x − 1| касается оси в x = 1; (x + 2)² + (|y| − 5)² = 16 — две окружности с центрами (−2; 5) и (−2; −5)' },
    { title: 'Области на плоскости', badge: '№18 ЕГЭ', hint: 'неравенство — закрашенная область: больше — выше линии, меньше — ниже, строгий знак — линия пунктиром, нестрогий — линия входит; круг (x − 2)² + (y − 3)² ≤ 4 и вне круга > 9' },
    { title: 'Касание прямой и параболы', badge: '№18 ЕГЭ', hint: 'касание — одна общая точка, дискриминант равен нулю; y = 3x + a касается y = x² − 5x + 3 при a = −13 в точке (4; −1)' },
    { title: 'Параметр на оси', badge: '№18 ЕГЭ', hint: 'выражаем a: x² − 2x + a = 0 даёт a = −x² + 2x; прямая a = const ездит по параболе, выколотая точка x ≠ 0 съедает корень при a = 0, один корень при a = 0 и a = 1' },
    { title: 'Касание окружности', badge: '№18 ЕГЭ', hint: 'прямая касается окружности, когда расстояние от центра до прямой равно радиусу: d = |Ax0 + By0 + C| / √(A² + B²); для (x + 2)² + (y + 2)² = 65 и y = a(x − 5) + 2 получаем (4a + 7)² = 0, a = −7/4' },
    { title: 'Касание через производную', badge: '№18 ЕГЭ', hint: 'в точке касания равны и значения, и производные: y = −4x + 4a + 3 и y = x² + 2x − 3; наклон −4 даёт 2x + 2 = −4, x = −3, значение 0, 12 + 4a + 3 = 0, a = −3,75' },
    { title: 'Корень и параметр', badge: '№18 ЕГЭ', hint: 'корень: число снаружи двигает вверх-вниз, число под корнем — вбок наоборот; −√x вниз, √−x влево; √x = a имеет один корень при a ≥ 0 и ни одного при a < 0' },
    { title: 'Линейное уравнение с параметром', badge: '№18 ЕГЭ', hint: 'a²x − 5a = 9x − 15 даёт x(a² − 9) = 5a − 15; при a = 3 получается 0·x = 0 (любой x), при a = −3 получается 0·x = −30 (решений нет), иначе одно решение x = 5/(a + 3)' },
    { title: 'Сколько корней у квадратного', badge: '№18 ЕГЭ', hint: 'x² + 2(a + 1)x + 9a − 5 = 0: D = 4a² − 28a + 24, нули a = 1 и a = 6; два корня при a < 1 и a > 6, один при a = 1 и a = 6, ни одного при 1 < a < 6' },
    { title: 'Корни правее числа', badge: '№18 ЕГЭ', hint: 'оба корня x² − 2(a + 1)x + 9a − 5 = 0 больше 5: D ≥ 0, вершина a + 1 > 5, f(5) = 10 − a > 0; ответ 6 ≤ a < 10' },
    { title: 'Параметр при x²', badge: '№18 ЕГЭ', hint: '(2a + 3)x² − 2ax + a − 2 = 0, ровно два решения: при a = −3/2 уравнение линейное (один корень), иначе D = −4a² + 4a + 24 > 0, a ∈ (−2; 3); ответ (−2; −3/2) ∪ (−3/2; 3)' },
    { title: 'Неравенство при всех x', badge: '№18 ЕГЭ', hint: 'x² − 2(a + 1)x + 9a − 5 > 0 при всех x: парабола ветвями вверх целиком над осью, D = 4(a − 1)(a − 6) < 0, ответ 1 < a < 6; со знаком ≥ края входят' },
    { title: 'Уравнения с модулем', badge: '№18 ЕГЭ', hint: '|x| = 5 даёт два корня, |x| = −5 ни одного; |x − 3| = x/2 + c раскрываем двумя способами, до двух корней, один корень при c = −1,5 (вершина уголка)' },
    { title: 'Неравенства с модулем', badge: '№18 ЕГЭ', hint: '|x| < 3 — отрезок −3 < x < 3, |x| > 3 — два луча; |x| < −3 решений нет, |x| > −2 любой x' },
    { title: 'Симметрия корней', badge: '№18 ЕГЭ', hint: 'инвариантность: x² + (a + 4)² = |x − 4 − a| + |x + a + 4| не меняется при замене x на −x, корни идут парами, единственный корень только 0; |a + 4|(|a + 4| − 2) = 0 даёт a = −4, −2, −6; проверка: a = −4 даёт корни 0 и ±2, ответ a = −6 и a = −2' },
    { title: 'Замена 5 в степени x', badge: '№18 ЕГЭ', hint: 'замена t = 5^x в 25^x − 2(a + 1)·5^x + 9a − 5 = 0: t всегда больше нуля; два x — два разных положительных t; условия D = 4(a − 1)(a − 6) > 0, вершина a + 1 > 0, значение в нуле 9a − 5 > 0 (строго, нуль не годится); ответ 5/9 < a < 1 или a > 6' },
    { title: 'Корень и неравенство', badge: '№18 ЕГЭ', hint: 'иррациональные уравнения: корень равен выражению — выражение не меньше нуля (√(2x − 7) = x − 21 даёт 16 и 28, подходит 28); корень равен корню — проверяем одно подкоренное (√(x − 4) = √(x² − 5x + 1) даёт 1 и 5, подходит 5); неравенства без таблицы: √(x + 2) > 5 даёт x > 23, √(x + 2) ≤ 3 даёт −2 ≤ x ≤ 7' },
    { title: 'Корни в промежутке', badge: '№18 ЕГЭ', hint: 'x² − 2(a + 1)x + 9a − 5 = 0, оба корня в (−6; 6): D ≥ 0, вершина a + 1 между −6 и 6 (−7 < a < 5), f(−6) = 43 + 21a > 0, f(6) = 19 − 3a > 0 (строго); пересечение даёт −43/21 < a ≤ 1' },
    { title: 'Линейное неравенство', badge: '№18 ЕГЭ', hint: '(a² − a)x < 3 − 3a: a = 0 — любой x, a = 1 — нет решений; a < 0 или a > 1 — делим на плюс, x < −3/a; 0 < a < 1 — делим на минус, знак разворачивается, x > −3/a' },
    { title: 'Положительные корни', badge: '№18 ЕГЭ', hint: '(a + 1)x² − (2a + 1)x + a − 2 = 0, корни положительные: a = −1 — уравнение линейное, x = 3 подходит; a > −1 — ветви вверх, D = 8a + 9 ≥ 0, вершина правее нуля, f(0) = a − 2 > 0, значит a > 2; a < −1 — ветви вниз, f(0) < 0 верно, D ≥ 0, значит −9/8 ≤ a < −1; ответ −9/8 ≤ a ≤ −1 или a > 2' },
    { title: 'Ограниченность', badge: '№18 ЕГЭ', hint: '⁴√(a⁴ + x⁴) = cos(x/2) + a² − 2a + 1, единственное решение: x → −x не меняет уравнение, корни идут парами, единственный корень x = 0; |a| = a² − 2a + 2 даёт a = 1 и a = 2; проверка ограниченностью: слева не меньше |a|, справа не больше |a|, равенство только при x = 0; ответ a = 1 и a = 2' },
    { title: 'Монотонность', badge: '№18 ЕГЭ', hint: 'возрастающая функция пересекает горизонталь один раз; корень на [1; 3] ⇔ h(1) ≤ 0 ≤ h(3); пример: 2^x + x = a, значения на краях 3 и 11, ответ 3 ≤ a ≤ 11' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const ege16 = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = 'ЕГЭ 16'`))[0]
        const order = ege16 ? ege16.order! : 1000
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
                VALUES (${next}, ${l.title}, ${unit}, ${i}, ${l.badge}, ${l.hint}, 2) RETURNING id`))[0].id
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
