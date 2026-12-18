// scripts/seedPlan17.ts
// Идемпотентно: тема «ЕГЭ 17» (задачи второй части по планиметрии, пошаговые разборы на SCENEWALK, lib/scene-lessons/plan17*.tsx).
// Новые уроки дописывать в конец LESSONS — порядок по индексу.
import db from "@/db/drizzle"
import { sql } from "drizzle-orm"

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 17'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 17: диагонали трапеции', hint: 'сумма оснований и диагонали: сдвигаем диагональ, получаем параллелограмм и прямоугольный треугольник 6, 8, 10; высота к гипотенузе 6 · 8 : 10' },
    { title: 'ЕГЭ 17: две окружности в трапеции', hint: 'круг касается двух оснований: центр на средней линии; круг в угле: центр на биссектрисе; треугольник с прямым углом и медиана к гипотенузе' },
    { title: 'ЕГЭ 17: равные хорды в трапеции', hint: 'равные хорды одинаково далеко от центра, центр на биссектрисах всех углов; угол при центре 90°; высота к гипотенузе из кусков 18 и 8; высота трапеции вдвое больше' },
    { title: 'ЕГЭ 17: окружность и параллелограмм', hint: 'окружность через три вершины параллелограмма: вписанная трапеция равнобедренная, диагонали равны, BK = BE = AC; потом теорема синусов, угол 120°, отношение корень из 3' },
    { title: 'ЕГЭ 17: высота и биссектриса в описанной окружности', hint: 'равные дуги дают равные хорды; вписанные углы вдвое меньше дуг; угол вне круга равен полуразности дуг; катет против 30° вдвое меньше гипотенузы; площадь 36' },
    { title: 'ЕГЭ 17: параллелограмм и биссектриса', hint: 'накрест лежащие углы при параллельных, биссектриса, подобие по двум углам; равнобедренный треугольник с серединным перпендикуляром; тангенс двойного угла 4/3; ответ 22/3' },
    { title: 'ЕГЭ 17: окружность, вписанная в трапецию', hint: 'теорема о касательной и секущей: 8 · 8 = 16 · 4; касательные из одной точки равны; равнобедренный треугольник AMD; косинус по трём сторонам; уравнение (8 − x) : (8 + x) = 1/4; основания 16 и 9,6' },
    { title: 'ЕГЭ 17: две касающиеся окружности', hint: 'угол 90° опирается на диаметр; общая касательная и угол между касательной и хордой; соответственные углы дают параллельность; подобные треугольники 3x и 4x, гипотенуза 8, AC = 4,8' },
    { title: 'ЕГЭ 17: прямоугольник и перпендикуляр к диагонали', hint: 'перпендикуляр к диагонали и равные расстояния MB = MD; три угла по 30°; тангенс 30°; теорема косинусов в ACM; расстояние от центра до прямой через синус' },
    { title: 'ЕГЭ 17: трапеция и середина боковой стороны', hint: 'середина стороны: продолжаем AE до BC, получаем равные треугольники; медиана в подобных треугольниках; площади относятся как квадрат коэффициента 3/10; BC : AD = 3 : 7' },
    { title: 'ЕГЭ 17: две биссектрисы прямых углов', hint: 'два равных прямоугольных треугольника по катетам 3 и 5; биссектрисы равны, углы по 45° дают 90°; биссектриса делит гипотенузу как катеты 5 : 3; PQ = 15/4' },
    { title: 'ЕГЭ 17: равнобедренный треугольник и площади', hint: 'AB = BD: биссектриса BE это ещё высота и медиана; BE ∥ CK; подобие BED и CKD; площади через части 5y, 2y, 5z, 2z; ответ 30 : 19' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const mx = rows(await db.execute(sql`SELECT max("order") AS "order" FROM t_units WHERE t_course_id = ${T_COURSE}`))[0].order ?? 0
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${mx + 1}, NULL) RETURNING id`))[0].id
    }
    let i = 0
    for (const l of LESSONS) {
        i++
        let id = rows(await db.execute(sql`SELECT id FROM t_lessons WHERE t_unit_id = ${unit} AND title = ${l.title}`))[0]?.id
        if (!id) {
            const next = rows(await db.execute(sql`SELECT max(id) + 1 AS id FROM t_lessons`))[0].id
            id = rows(await db.execute(sql`INSERT INTO t_lessons (id, title, t_unit_id, "order", badge, ai_hint, ege_part)
                VALUES (${next}, ${l.title}, ${unit}, ${i}, 'Часть 2', ${l.hint}, 2) RETURNING id`))[0].id
            await db.execute(sql`INSERT INTO t_challenges (lesson_id, type, question, "order", points, author, num_r_ans, difficulty, image_src)
                VALUES (${id}, 'SCENEWALK', ${l.title}, 1, 10, 'ЕГЭ Математика', '1', '', '')`)
        }
        console.log(`урок ${id}: ${l.title}`)
    }
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
