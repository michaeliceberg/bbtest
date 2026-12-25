// Идемпотентно: тема «ЕГЭ 9: практика» (18 прикладных задач банка ФИПИ, разборы SCENEWALK в lib/scene-lessons/ege9A|B|C.tsx).
// id уроков заданы явно: по ним подписи на карте (components/lesson-map-labels.ts). Задание №9 — ege_task_links.task_id 10.
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 9: практика'
const BLOCK = 'ЕГЭ 9 Практика'
const LESSONS: { id: number; title: string; hint: string }[] = [
    { id: 833, title: 'ЕГЭ 9: объём газа', hint: 'Адиабата pV^(5/3)=6,4·10^6, p=2·10^5. Делим, получаем V^(5/3)=32=2^5, возводим в степень 3/5. Ответ 8' },
    { id: 834, title: 'ЕГЭ 9: линза и лампочка', hint: 'Формула линзы 1/d1+1/d2=1/30. Чтобы d1 было наименьшим, берём наибольшее d2=180. Ответ 36' },
    { id: 835, title: 'ЕГЭ 9: тормозной путь', hint: '90=24t−1,5t², t²−16t+60=0, корни 6 и 10, берём меньший. Ответ 6' },
    { id: 836, title: 'ЕГЭ 9: гудок тепловоза', hint: 'Эффект Доплера, разница гудков f−f0≥8, f=192/(1−v/300). Неравенство, v≥12. Ответ 12' },
    { id: 837, title: 'ЕГЭ 9: мотоциклист за городом', hint: '21=60t+9t², t=1/3 часа, в минутах 20. Ответ 20' },
    { id: 838, title: 'ЕГЭ 9: закон Ома', hint: 'I=U/R≤5 при U=220, R≥44. Ответ 44' },
    { id: 839, title: 'ЕГЭ 9: духовка и обогреватель', hint: 'Параллельное соединение 36R2/(36+R2)≥20, R2≥45. Ответ 45' },
    { id: 840, title: 'ЕГЭ 9: частота в приёмнике', hint: '170=160(c+8)/(c−11), c=315. Ответ 315' },
    { id: 841, title: 'ЕГЭ 9: удар двух тел', hint: '243=6·81·sin²α, sin²α=1/2, α=45°, спрашивают 2α. Ответ 90' },
    { id: 842, title: 'ЕГЭ 9: полёт мяча', hint: '1,6+13t−5t²≥6, корни 0,4 и 2,2, ответ — разность. Ответ 1,8' },
    { id: 843, title: 'ЕГЭ 9: бак с краном', hint: 'Вода вытекает до H=0: t²/72−2t/3+8=0, (t−24)²=0. Ответ 24' },
    { id: 844, title: 'ЕГЭ 9: батискаф', hint: '5=1500(f−299)/(f+299), f=301. Ответ 301' },
    { id: 845, title: 'ЕГЭ 9: распад изотопа', hint: '39=156·2^(−τ/8), 1/4=2^(−2), τ=16. Ответ 16' },
    { id: 846, title: 'ЕГЭ 9: нагрев прибора', hint: '1600+105t−5t²≤1870, корни 3 и 18, прибор отключают на 3-й минуте. Ответ 3' },
    { id: 847, title: 'ЕГЭ 9: лебёдка', hint: '2250=15t+3t², t²+5t−750=0, t=25. Ответ 25' },
    { id: 848, title: 'ЕГЭ 9: водолазный колокол', hint: '29430=10,9·3·300·log2(p2/1,4), логарифм равен 3, p2=11,2. Ответ 11,2' },
    { id: 849, title: 'ЕГЭ 9: источник тока', hint: '170=180R/(R+1), R=17. Ответ 17' },
    { id: 850, title: 'ЕГЭ 9: разгон автомобиля', hint: '70=√(2·l·3500), l=0,7 км. Ответ 0,7' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; title?: string; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        // сразу после темы «ЕГЭ 8: практика»
        const after = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE id = 65`))[0].order!
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" > ${after}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${after + 1}, ${BLOCK}) RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        const have = rows(await db.execute(sql`SELECT title FROM t_lessons WHERE id = ${l.id}`))[0]
        if (have && have.title !== l.title) throw new Error(`id ${l.id} занят уроком «${have.title}»`)
        if (!have) {
            await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${l.id}, ${l.title}, ${unit}, ${i}, '№9 ЕГЭ', ${l.hint}, 1)`)
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${l.id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${l.id}: ${l.title}`)
    }
    // ручные id не двигают последовательность — поправляем, чтобы следующий INSERT не упал
    await db.execute(sql`SELECT setval(pg_get_serial_sequence('t_lessons','id'), (SELECT max(id) FROM t_lessons))`)
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 10, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 10 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
