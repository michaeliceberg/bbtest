// scripts/seedNumTasks.ts
// Идемпотентно: тема «№19: разборы задач» (блок «ЕГЭ 19») и 11 разборов задач целиком на SCENEWALK
// (lib/scene-lessons/numTasks.tsx), связь с заданием ЕГЭ №19. Новые уроки дописывать в конец LESSONS.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = '№19: разборы задач'
const LESSONS: { title: string; hint: string; badge?: string }[] = [
    { title: 'ЕГЭ 19, задача: A · S = 1105', hint: 'трёхзначное A и сумма цифр S: A·S = 1105 = 5·13·17, S не больше 27, S = 5, A = 221 (да); 1106 = 2·7·79, перебор S даёт нет; в) наименьшее больше 1503: остатки на 9 отсекают 1505 и 1506, 1504 не получается, 1507 = 137·11' },
    { title: 'ЕГЭ 19, задача: 11 чисел и среднее', hint: 'среднее шести наименьших 5 (сумма 30), шести наибольших 15 (сумма 90); а) наименьшее 3: минимум 33 больше 30, нет; б) среднее 9: шестое число 21, а не больше 12, нет; в) S − B = (120 − B)/11 − B, наименьшее B = 8, ответ 24/11' },
    { title: 'ЕГЭ 19, задача: 100 чисел и сумма 5120', hint: 'минимум 5050; а) с числом 230 минимум 5180, нет; б) без числа 14 минимум 5137, нет; в) четыре кратных 14: минимум 5104, до 5120 добавили 16 (103 стало 119), ответ 4' },
    { title: 'ЕГЭ 19, задача: карточки и произведение сумм', hint: 'числа 1, −2, −3, 4, −5, 7, −8, 9 на карточках с двух сторон; а) нет противоположных чисел, 0 нет; б) нечётных 5, чётных 3: все суммы нечётными не бывают, 1 нет; в) чётных сумм не меньше двух, произведение делится на 4, ответ 4' },
    { title: 'ЕГЭ 19, задача: арифметическая прогрессия', hint: 'а) сумма крайних равна удвоенному среднему члену, чётное, 99 нет; б) шесть членов, сумма крайних 9: шаг 1, 2, 3, 4, 5, 6, 7 не получается, ответ 2, 3, 4, 5, 6, 7; в) среднее 6,5: первый + последний = 13, шаг 1, первый 1, 12 членов' },
    { title: 'ЕГЭ 19, задача: частное числа и суммы цифр', hint: 'трёхзначное не кратное 100: 810 : 9 = 90 (да); 88 нет (4a = 26b + 29c); наибольшее частное 91 при 910' },
    { title: 'ЕГЭ 19, задача: ходы из чисел 2 и 3', hint: 'ходы (a+b; 2a−1) или (a+b; 2b−1); а) 2,3 → 3,5 → 5,8 → 9,13; б) меньшее число растёт: 2, 3, 5, 9, 17 … 513, после 200 ходов 400 нет; в) разность меняет чётность, после 513 ходов чётная, ноль нельзя, наименьшая 2' },
    { title: 'ЕГЭ 19, задача: три коробки с камнями', hint: 'коробки 97, 104, 0; ход: по камню из двух коробок в третью; всего 201; а) три хода переносят 3 камня, да; б) остатки при делении на 3 разные и остаются разными, 201 в третьей нет; в) остатки 1, 2, 0: в третьей наибольшее 198' },
    { title: 'ЕГЭ 19, задача: цифры и кратность 45', hint: 'цифры 0, 1, 2, 3, 5, 7, 9; A трёхзначное, B четырёхзначное, оба кратны 45 (на 5 и на 9); а) 270 + 1935 = 2205, да; б) 3435: сумма цифр 15 не делится на 9, нет' },
    { title: 'ЕГЭ 19, задача: десять чисел и целые средние', hint: '10 чисел, среднее любых 3, 4, 5 или 6 целое, одно число 30 033; все числа дают одинаковые остатки при 3, 4, 5, 6 (остатки 0, 1, 3, 3); а) 303 нет; б) отношение 31 нет; в) наименьшее n = 9' },
    { title: 'ЕГЭ 19, задача: три числа и суммы цифр', hint: 'второе число равно сумме цифр первого, третье сумме цифр второго; а) 420: 407 + 11 + 2; б) 419: нет (остатки при делении на 9)' },
    { title: 'ЕГЭ 19, задача: две операции над цифрами', badge: 'Реальный ЕГЭ 2026', hint: 'реальное задание ЕГЭ (sdamgia 701582): двузначные числа, 1-я операция десятки +2 единицы −5 даёт +15, 2-я десятки −2 единицы +2 даёт −18; а) все изменения кратны 3, 128 нет; б) равные суммы: 15n = 18(m − n), 11n = 6m, m кратно 11, 25 нет; в) m = 11k, пакет 6 по 15 и 5 по 30 весит не меньше 240, 240k < 1198, k = 4, ответ 44, пример 24 числа 15 и 20 чисел 30' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const last = rows(await db.execute(sql`SELECT max("order") AS "order" FROM t_units WHERE t_course_id = ${T_COURSE}`))[0]
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${(last.order ?? 0) + 1}, 'ЕГЭ 19') RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (id) {
            await db.execute(sql`UPDATE t_lessons SET "order" = ${i}, ai_hint = ${l.hint}, badge = ${l.badge ?? '№19 ЕГЭ'} WHERE id = ${id}`)
        } else {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, ${l.badge ?? '№19 ЕГЭ'}, ${l.hint}, 2) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num = 19
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
