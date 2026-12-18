// scripts/seedPlanLessons.ts
// Идемпотентно: тема «Базовая планиметрия» (блок «Базовая планиметрия», перед блоком «Планиметрия») и уроки на SCENEWALK
// (lib/scene-lessons/plan*.tsx). Новые уроки дописывать в конец LESSONS — порядок по индексу.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = 'Базовая планиметрия'
const LESSONS: { title: string; badge: string; hint: string }[] = [
    { title: 'Прямая, отрезок, луч', badge: 'База', hint: 'прямая без начала и конца, отрезок с двумя концами, луч с началом и без конца; через две точки проходит одна прямая' },
    { title: 'Виды углов', badge: 'База', hint: 'угол — два луча из одной точки; острый меньше 90°, прямой 90° (квадратик), тупой от 90° до 180°, развёрнутый 180°' },
    { title: 'Смежные и вертикальные углы', badge: 'База', hint: 'смежные углы лежат рядом на прямой и дают 180°; вертикальные углы напротив друг друга и равны' },
    { title: 'Перпендикулярные прямые', badge: 'База', hint: 'перпендикулярные прямые образуют четыре прямых угла по 90°, значок ⊥' },
    { title: 'Признаки равенства треугольников', badge: 'База', hint: 'равные треугольники накладываются; три признака: две стороны и угол между ними, сторона и два прилежащих угла, три стороны; зачем: равны все остальные элементы' },
    { title: 'Медиана, биссектриса и высота', badge: 'База', hint: 'медиана делит сторону пополам, биссектриса делит угол пополам, высота падает под 90°; в тупоугольном треугольнике высота падает на продолжение стороны' },
    { title: 'Равнобедренный и равносторонний треугольники', badge: 'База', hint: 'боковые стороны равны, углы при основании равны, медиана к основанию совпадает с высотой и биссектрисой; в равностороннем каждый угол 60°' },
    { title: 'Параллельные прямые', badge: 'База', hint: 'параллельные не пересекаются, значок ∥; секущая даёт 8 углов; накрест лежащие равны, соответственные равны, внутренние односторонние в сумме 180°' },
    { title: 'Признаки параллельности прямых', badge: 'База', hint: 'если накрест лежащие углы равны, или соответственные равны, или односторонние в сумме 180°, то прямые параллельны' },
    { title: 'Теорема о сумме углов треугольника', badge: 'База', hint: 'сумма углов треугольника 180°; доказательство: прямая через вершину параллельно основанию, три угла лежат на одной прямой' },
    { title: 'Внешний угол треугольника', badge: 'База', hint: 'внешний угол смежный с углом треугольника; равен сумме двух углов, не смежных с ним' },
    { title: 'Виды треугольников', badge: 'База', hint: 'остроугольный, тупоугольный, прямоугольный; два тупых угла быть не могут; катеты у прямого угла, гипотенуза напротив него и самая длинная' },
    { title: 'Соотношения между сторонами и углами треугольника', badge: 'База', hint: 'против большего угла лежит большая сторона и наоборот; гипотенуза против угла 90° самая длинная; равные углы — равные стороны' },
    { title: 'Неравенство треугольника', badge: 'База', hint: 'каждая сторона меньше суммы двух других: 3, 4, 5 бывает, 3, 4, 8 не бывает (3 + 4 = 7 меньше 8)' },
    { title: 'Свойства прямоугольного треугольника', badge: 'База', hint: 'острые углы дают 90°; катет против 30° вдвое меньше гипотенузы (равносторонний со стороной 10 и высотой); обратное тоже верно' },
    { title: 'Признаки равенства прямоугольных треугольников', badge: 'База', hint: 'два катета; катет и острый угол; гипотенуза и острый угол; гипотенуза и катет; все сводятся к обычным признакам' },
    { title: 'Расстояние от точки до прямой', badge: 'База', hint: 'расстояние — длина перпендикуляра, наклонная длиннее; между параллельными прямыми расстояние везде одно' },
    { title: 'Параллелограмм и его свойства', badge: 'База', hint: 'противоположные стороны и углы равны, диагонали делятся пополам, соседние углы дают 180°' },
    { title: 'Признаки параллелограмма', badge: 'База', hint: 'пять признаков, хватит любого одного: диагонали пополам, стороны попарно равны или параллельны, две стороны равны и параллельны, углы попарно равны' },
    { title: 'Прямоугольник, ромб, квадрат', badge: 'База', hint: 'прямоугольник: углы 90°, диагонали равны; ромб: стороны равны, диагонали перпендикулярны и делят углы пополам; квадрат: всё сразу' },
    { title: 'Трапеция', badge: 'База', hint: 'основания параллельны, боковые нет; равнобедренная: боковые равны, углы при основании равны, диагонали равны; углы при боковой стороне дают 180°' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const first = rows(await db.execute(sql`SELECT "order" FROM t_units WHERE t_course_id = ${T_COURSE} AND block_title = 'Планиметрия' ORDER BY "order" LIMIT 1`))[0]
        const order = first ? first.order! : 1000
        await db.execute(sql`UPDATE t_units SET "order" = "order" + 1 WHERE t_course_id = ${T_COURSE} AND "order" >= ${order}`)
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${order}, ${UNIT_TITLE}) RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (!id) {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, ${l.badge}, ${l.hint}, 1) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id)
        SELECT t.id, 't_unit', ${unit} FROM ege_tasks t WHERE t.subject = 'math_profile' AND t.num IN (1, 17)
          AND NOT EXISTS (SELECT 1 FROM ege_task_links l WHERE l.task_id = t.id AND l.kind = 't_unit' AND l.ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
