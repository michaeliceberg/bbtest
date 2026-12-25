// scripts/seedEge14Tasks.ts
// Идемпотентно: тема «ЕГЭ 14: задачи» (стереометрия для задания 14, пошаговые разборы на SCENEWALK, lib/scene-lessons/ege14*.tsx).
// Новые уроки дописывать в конец LESSONS — порядок по индексу. Привязка к заданию 14 (task_id 15).
import 'dotenv/config'
import db from '@/db/drizzle'
import { sql } from 'drizzle-orm'

const T_COURSE = 5
const UNIT_TITLE = 'ЕГЭ 14: задачи'
const BLOCK = 'ЕГЭ 14 Задачи'
const LESSONS: { title: string; hint: string }[] = [
    { title: 'ЕГЭ 14: задача, куб B₁N ⊥ CM', hint: 'куб, M и N — середины AB и AD; доказать B₁N ⊥ CM; BB₁ ⊥ полу, значит BB₁ ⊥ CM; на полу △NAB = △MBC по двум катетам, углы α и 90° − α, угол H = 90°, CM ⊥ BN; тогда CM ⊥ плоскости NBB₁ и CM ⊥ B₁N; быстрее по теореме о трёх перпендикулярах: BN — тень B₁N' },
    { title: 'ЕГЭ 14: задача, пирамида CKM ⊥ ABC', hint: 'правильная пирамида SABCD, AB=8, SA=7, AM=2, SK=1; плоскость CKM ⊥ ABC по признаку: KH ⊥ полу, где H — пересечение CM и BD; SO ⊥ полу, значит надо KH ∥ SO; △MHB ∼ △DHC: DH:HB = 4:3, BH = 24√2/7, OH = 4√2/7; SK:KB = OH:HB = 1:6, обратная теорема о пропорциональных отрезках' },
    { title: 'ЕГЭ 14: задача, пирамида OMK параллельна SA', hint: 'правильная пирамида SABCD, O — центр основания, M — середина SC, K на BC; доказать, что SA параллельна плоскости OMK; O — середина AC, M — середина SC, значит OM — средняя линия треугольника ASC и OM параллельна SA; признак: прямая вне плоскости, параллельная прямой в плоскости, параллельна самой плоскости' },
    { title: 'ЕГЭ 14: задача, пирамида MNK параллельна SBC', hint: 'правильная треугольная пирамида SABC, AB=12, SO=1, AM=AN=3, AK=7/4; AO=4√3, SA=7; AM:MB = AN:NC = AK:KS = 1:3; обратная теорема о пропорциональных отрезках: MN параллельна BC, MK параллельна SB; признак параллельности плоскостей: MNK параллельна SBC' },
    { title: 'ЕГЭ 14: задача, пирамида SA — высота, угол между SC и BD', hint: 'пирамида SABCD, основание прямоугольник AB=8, BC=6, SA=√21, SB=√85, SD=√57; SA²+AB²=SB², SA²+AD²=SD² — SA перпендикулярна AB и AD, значит высота; угол между скрещивающимися SC и BD: O — центр, E — середина SA, OE параллельна SC, угол EOD; OD=5, OE=11/2, ED=√165/2; cos EOD = 14/55; ответ arccos(14/55)' },
    { title: 'ЕГЭ 14: задача, параллелепипед, угол прямой BC₁ и плоскости', hint: 'прямоугольный параллелепипед AA1=8, AB=6, BC=15; угол между прямой BC1 и плоскостью A1BC = угол между наклонной и проекцией; C1H перпендикулярна CD1 по построению и BC (BC перпендикулярна грани DCC1D1) — значит C1H перпендикулярна плоскости; CD1=10, C1H=24/5, BC1=17; sin = 24/85; ответ arcsin(24/85)' },
    { title: 'ЕГЭ 14: задача, куб, угол между плоскостью α и гранью', hint: 'куб ребро 4, K на BB1, KB=3, плоскость α через K и C1 параллельна BD1; прямая из K параллельная BD1 падает на B1D1 в E, B1E:ED1=1:3; C1E пересекает A1B1 в P; PB1=4/3, A1P=8/3, A1P:PB1=2:1; угол между плоскостями: линия пересечения C1K, B1N перпендикулярна C1K, PN перпендикулярна C1K по теореме о трёх перпендикулярах; B1N=4/√17, tg PNB1 = √17/3; ответ arctg(√17/3)' },
    { title: 'ЕГЭ 14: задача, пирамида, расстояние от точки до плоскости', hint: 'правильная четырёхугольная пирамида SABCD, SA=√5, AB=2, M середина SC; BC параллельна плоскости ADM, ME средняя линия, E середина SB, значит B и S равноудалены; расстояние от B равно расстоянию от Q середины BC; SPQ равносторонний со стороной 2, T середина SQ, PT перпендикулярна SQ, QT перпендикулярна плоскости ADM, PT=√3, QT=1; ответ 1' },
    { title: 'ЕГЭ 14: задача, пирамида, расстояние между скрещивающимися прямыми', hint: 'правильная четырёхугольная пирамида SABCD, AB:SB=1:√2, плоскость α через D перпендикулярна SB, M=α∩SB; BD=√2·AB=SB=SD, треугольник SDB равносторонний, DM высота и медиана, M середина SB; расстояние между AC и DM: AC перпендикулярна плоскости SDB, OK параллельна BM (K на DM) общий перпендикуляр, OK средняя линия треугольника DBM; SO=6, сторона 4√3, BM=2√3, OK=√3; ответ √3' },
    { title: 'ЕГЭ 14: сечение параллелепипеда, плоскость через BD₁ параллельно AC', hint: 'построение сечения: плоскость содержит BD1 и параллельна AC; через B прямая параллельная AC выходит на продолжения DA и DC в точки E и K; ED1 пересекает AA1 в P, KD1 пересекает CC1 в Q; сечение BPD1Q' },
    { title: 'ЕГЭ 14: сечение призмы, плоскость параллельна AC через K и L', hint: 'построение сечения правильной треугольной призмы: KE параллельна AC, E на BC; E и L в одной грани; на верхней грани параллельная прямая из L даёт T на A1B1; сечение KELT, трапеция' },
    { title: 'ЕГЭ 14: сечение пирамиды, плоскость через MN перпендикулярно основанию', hint: 'построение сечения правильной треугольной пирамиды SABC: M, N середины SA, SB; SE, E середина AB; K=MN∩SE середина SE; KP параллельна SO; AB параллельна MN, значит основание режется по прямой FG через P параллельно AB; сечение MNGF' },
    { title: 'ЕГЭ 14: сечение пирамиды, плоскость через T параллельно AC и BD', hint: 'построение сечения правильной треугольной пирамиды DABC: AT:TD=2:1; TE параллельна AC в грани ADC, TK параллельна BD в грани ADB, KP параллельна AC в основании, EP соединяем; сечение TEPK параллелограмм' },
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
