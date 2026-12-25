// scripts/seedEge14Theory.ts
// Идемпотентно: тема «ЕГЭ 14: теория» (стереометрия для задания 14, пошаговые разборы на SCENEWALK, lib/scene-lessons/ege14*.tsx).
// Новые уроки дописывать в конец LESSONS — порядок по индексу. Привязка к заданию 14 (task_id 15).
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 14: теория'
const BLOCK = 'ЕГЭ 14 Теория'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 14: куб и параллелепипед', hint: 'вершины, рёбра, грани куба; объём как основание на высоту; диагональ квадрата и диагональ куба по теореме Пифагора; полная и боковая поверхность; кирпич 2×3×6: объём 36, диагональ 7, поверхность 72' },
    { title: 'ЕГЭ 14: призма и пирамида', hint: 'объём призмы — основание на высоту, пирамиды — треть от этого; боковая поверхность призмы — периметр на высоту; правильная пирамида: высота в центр основания, апофема в середину стороны, катеты 3 и 4 дают апофему 5' },
    { title: 'ЕГЭ 14: цилиндр, конус, шар', hint: 'цилиндр r=3 h=5: основание 9π, объём 45π, боковая 30π; конус r=3 h=4: образующая 5, объём 12π, боковая 15π; шар r=3: объём 36π, поверхность 36π' },
    { title: 'ЕГЭ 14: прямая и плоскость под 90°', hint: 'признак перпендикулярности прямой и плоскости: две пересекающиеся прямые плоскости; тогда прямая перпендикулярна любой прямой плоскости; теорема о трёх перпендикулярах: наклонная, проекция, прямая в плоскости' },
    { title: 'ЕГЭ 14: перпендикулярные плоскости', hint: 'признак: плоскость, проходящая через перпендикуляр к другой плоскости, перпендикулярна ей; в правильной пирамиде плоскости SAC и SBD содержат высоту и перпендикулярны основанию' },
    { title: 'ЕГЭ 14: параллельные плоскости', hint: 'признак: две пересекающиеся прямые одной плоскости параллельны двум прямым другой; плоскости A₁BD и CB₁D₁ в кубе параллельны; третья плоскость режет параллельные по параллельным прямым' },
    { title: 'ЕГЭ 14: угол между скрещивающимися прямыми', hint: 'сдвигаем одну прямую в точку на другой и мерим получившийся угол; AB₁ и BC₁ в кубе: треугольник AB₁D₁ равносторонний, угол 60°; тот же ответ через координаты: скалярное произведение 1, длины √2, косинус 1/2' },
    { title: 'ЕГЭ 14: угол между прямой и плоскостью', hint: 'угол между прямой и плоскостью — угол между прямой и её проекцией (тенью); перпендикуляр SO, тень OA, угол SAO; SO=4, OA=3, SA=5, синус 4/5; диагональ грани куба и пол: 45°' },
    { title: 'ЕГЭ 14: угол между плоскостями', hint: 'линия пересечения, в каждой плоскости перпендикуляр к ней, угол между перпендикулярами; пол и сечение ABC₁D₁ в кубе: 45°; через площади: косинус равен площади проекции на площадь сечения, 4 : 4√2' },
    { title: 'ЕГЭ 14: расстояние от точки до плоскости', hint: 'расстояние — перпендикуляр к плоскости; в пирамиде высота к гипотенузе SOM: 3·4:5 = 12/5; параллельная прямая: любая её точка одинаково далеко; метод объёмов: 18·6:3 = 36 и 18√3·d:3 = 36, d = 2√3' },
]

async function main() {
    const rows = (r: unknown) => r as { id: number; order?: number }[]
    let unit = rows(await db.execute(sql`SELECT id FROM t_units WHERE t_course_id = ${T_COURSE} AND title = ${UNIT_TITLE}`))[0]?.id
    if (!unit) {
        const mx = rows(await db.execute(sql`SELECT max("order") AS "order" FROM t_units WHERE t_course_id = ${T_COURSE}`))[0].order ?? 0
        unit = rows(await db.execute(sql`INSERT INTO t_units (title, description, image_src, t_course_id, "order", block_title)
            VALUES (${UNIT_TITLE}, ${UNIT_TITLE}, '', ${T_COURSE}, ${mx + 1}, ${BLOCK}) RETURNING id`))[0].id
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
    // Привязка к заданию 14 (task_id 15), иначе блок не виден в разделе «Стереометрия» на карте ЕГЭ
    await db.execute(sql`INSERT INTO ege_task_links (task_id, kind, ref_id) SELECT 15, 't_unit', ${unit} WHERE NOT EXISTS (SELECT 1 FROM ege_task_links WHERE task_id = 15 AND kind = 't_unit' AND ref_id = ${unit})`)
    console.log('Тема', unit)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
