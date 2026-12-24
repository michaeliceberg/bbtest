// scripts/seedEGEOne.ts
// Идемпотентно: тема «№1: все типы» (блок «ЕГЭ 1», сразу после «Базовой планиметрии») и 21 разбор на SCENEWALK
// (lib/scene-lessons/egeOneA/B/C.tsx) по видеоразбору всех типов первого задания. Новые уроки дописывать в конец LESSONS.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = '№1: все типы'
const AFTER_UNIT = 'Базовая планиметрия'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 1, тип 1: косинус по гипотенузе и катету с корнем', hint: 'прямоугольный треугольник, AB = 10, BC = √19, cos A = прилежащий катет AC на гипотенузу; AC² = 100 − 19 = 81, AC = 9, ответ 0,9' },
    { title: 'ЕГЭ 1, тип 2: угол ACB известен, найти угол AOD', hint: 'AC и BD диаметры, ACB = 41°; OC = OB радиусы, треугольник COB равнобедренный, углы при основании по 41°, COB = 180° − 82° = 98°, AOD вертикальный ему, ответ 98' },
    { title: 'ЕГЭ 1, тип 3: синус по гипотенузе и катету с корнем', hint: 'AB = 10, AC = √51, sin A = противолежащий катет BC на гипотенузу; BC² = 100 − 51 = 49, BC = 7, ответ 0,7' },
    { title: 'ЕГЭ 1, тип 4: дуга известна, найти угол при касательной', hint: 'CA касается окружности, дуга AB = 66° = центральный угол AOB; радиус OA перпендикулярен касательной, в треугольнике AOC угол ACO = 90° − 66° = 24°' },
    { title: 'ЕГЭ 1, тип 5: синус, катет с корнем из 91', hint: 'AB = 10, AC = √91, BC² = 100 − 91 = 9, BC = 3, sin A = 3 : 10 = 0,3' },
    { title: 'ЕГЭ 1, тип 6: вписанный четырёхугольник, угол ABC как сумма', hint: 'ABD = 61°, CAD = 37°; углы CAD и CBD опираются на дугу CD, равны, CBD = 37°; ABC = ABD + DBC = 98°' },
    { title: 'ЕГЭ 1, тип 7: косинус, пифагорова тройка 3, 4, 5', hint: 'AB = 5, BC = 4, AC = 3 (тройка 3, 4, 5), cos A = AC : AB = 3 : 5 = 0,6' },
    { title: 'ЕГЭ 1, тип 8: радиус описанной окружности по теореме синусов', hint: 'AB = 3√2, угол C = 135°; AB : sin 135° = 2R, sin 135° = sin 45° = √2/2, 3√2 : (√2/2) = 6, R = 3' },
    { title: 'ЕГЭ 1, тип 9: угол AOD известен, найти угол ACB', hint: 'AOD = 16°, COB вертикальный, тоже 16°; треугольник COB равнобедренный (радиусы), углы при основании (180° − 16°) : 2 = 82°' },
    { title: 'ЕГЭ 1, тип 10: вписанный четырёхугольник, угол ABD как разность', hint: 'ABC = 98°, CAD = 44°; CBD = CAD = 44° (одна дуга CD); ABD = 98° − 44° = 54°' },
    { title: 'ЕГЭ 1, тип 11: площадь трапеции в параллелограмме', hint: 'площадь 28, E середина AD; диагональ BD делит пополам: 14; медиана BE делит треугольник ABD пополам: 7; трапеция BCDE = 14 + 7 = 21' },
    { title: 'ЕГЭ 1, тип 12: площадь трапеции при средней линии', hint: 'площадь ABC = 24, DE средняя линия, коэффициент подобия 2, площади в 4 раза: CDE = 6, трапеция ABED = 24 − 6 = 18' },
    { title: 'ЕГЭ 1, тип 13: вписанный четырёхугольник, противоположный угол', hint: 'BAD = 136°, противоположные углы вписанного четырёхугольника дают 180°, BCD = 44°' },
    { title: 'ЕГЭ 1, тип 14: угол между биссектрисой и медианой', hint: 'угол B = 21°; биссектриса делит прямой угол на 45° и 45°; медиана к гипотенузе равна её половине, CMB равнобедренный, MCB = 21°; DCM = 45° − 21° = 24°' },
    { title: 'ЕГЭ 1, тип 15: центральный угол на 28° больше вписанного', hint: 'вписанный x, дуга 2x; центральный x + 28 равен дуге; x + 28 = 2x, x = 28, центральный 56' },
    { title: 'ЕГЭ 1, тип 16: две высоты треугольника', hint: 'стороны 15 и 18, высота к 18 равна 10, площадь ½ · 18 · 10 = 90; ½ · 15 · h = 90, h = 12' },
    { title: 'ЕГЭ 1, тип 17: два угла известны, найти больший из оставшихся', hint: 'вписанный четырёхугольник, углы 99° и 117°; против них 180° − 99° = 81° и 180° − 117° = 63°; больший 81' },
    { title: 'ЕГЭ 1, тип 18: две высоты параллелограмма', hint: 'стороны 18 и 20, высота к меньшей 10, площадь 18 · 10 = 180; 20 · h = 180, h = 9' },
    { title: 'ЕГЭ 1, тип 19: площадь малого треугольника при средней линии', hint: 'площадь ABC = 24, DE средняя линия, коэффициент подобия 2, площадь CDE = 24 : 4 = 6' },
    { title: 'ЕГЭ 1, тип 20: угол известен, найти дугу', hint: 'ACO = 57°, радиус OA перпендикулярен касательной, AOC = 90° − 57° = 33°, центральный угол равен дуге AB = 33°' },
    { title: 'ЕГЭ 1, тип 21: периметр четырёхугольника с вписанной окружностью', hint: 'AB = 10, CD = 17; суммы противоположных сторон равны: AB + CD = BC + AD = 27; периметр 27 + 27 = 54' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const after = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${AFTER_UNIT}`))[0]
        const order = (after?.order ?? 1000) + 1
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${order}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${order}, 'ЕГЭ 1') RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (id) {
            await db.execute(sql`UPDATE t_lessons SET "order" = ${i}, ai_hint = ${l.hint} WHERE id = ${id}`)
        } else {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, '№1 ЕГЭ', ${l.hint}, 1) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 1
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
