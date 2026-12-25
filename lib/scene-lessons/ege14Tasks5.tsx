'use client'

// ЕГЭ №14, задача 5 из видео (1:30:30): пирамида SABCD, в основании прямоугольник, SA — высота.
// а) SA перпендикулярна двум пересекающимся прямым пола; б) угол между скрещивающимися SC и BD: параллельный перенос и теорема косинусов.

import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { bounce, DARK, FONT, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, figOf, line, makeStory, mid, pause as pause0, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type Seg, type Solid, type V3,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'

// Пирамида: основание — прямоугольник 8 × 6 (AB вправо, AD уходит вглубь), S прямо над A. Масштаб: 8 → 1.
const H = Math.sqrt(21) / 8
const PYR: Solid = {
    V: { A: [0, 0, 0], B: [1, 0, 0], C: [1, 0.75, 0], D: [0, 0.75, 0], S: [0, 0, H] },
    size: 200,
    faces: [['A', 'B', 'C', 'D'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'D'], ['S', 'D', 'A']],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D']],
    off: { A: [-12, 13], B: [14, 13], C: [15, -6], D: [-12, -8], S: [-12, -10], O: [8, 14], E: [-14, 0] },
}
const Vp = PYR.V
const EX: Record<string, V3> = { O: [0.375, 0.5, 0], E: mid(Vp.S, Vp.A) }
const ALL = ['A', 'B', 'C', 'D', 'S']
const ALLB = ['A', 'B', 'C', 'D', 'S', 'O', 'E']
const FLOOR = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.2 }
const SEG_SA = { a: 'S', b: 'A', color: C_FIRST, w: 6 }
const SEG_AB = { a: 'A', b: 'B', color: C_SECOND, w: 5 }
const SEG_AD = { a: 'A', b: 'D', color: C_GREEN, w: 5 }
const SEG_SB = { a: 'S', b: 'B', color: C_FIND, w: 5 }
const SEG_SD = { a: 'S', b: 'D', color: C_FIND, w: 5 }
const SEG_SC = { a: 'S', b: 'C', color: C_FIRST, w: 6 }
const SEG_BD = { a: 'B', b: 'D', color: C_SECOND, w: 6 }
const SEG_AC = { a: 'A', b: 'C', color: C_PLANE, w: 3 }
const SEG_OE = { a: 'O', b: 'E', color: C_FIRST, w: 5 }
const SEG_OD = { a: 'O', b: 'D', color: C_SECOND, w: 5 }
const SEG_ED = { a: 'E', b: 'D', color: C_FIND, w: 5 }
const ODOT = { at: 'O', color: C_FIND }
const EDOT = { at: 'E', color: C_GREEN }

const COND5 = '{{c|В основании четырёхугольной пирамиды $SABCD$ лежит прямоугольник $ABCD$ со сторонами $AB = 8$ и $BC = 6$.}}\n{{m|Длины боковых рёбер: $SA = \\sqrt{21}$, $SB = \\sqrt{85}$, $SD = \\sqrt{57}$.}}\n{{a|а) Докажите, что $SA$ — высота пирамиды.}}'
const COL5 = { c: C_SECOND, m: C_GREEN, a: C_FIND }
const T8 = { at: mid(Vp.A, Vp.B), text: '8', dx: 0, dy: 16, small: true }
const T6 = { at: mid(Vp.B, Vp.C), text: '6', dx: 14, dy: 0, small: true }

const s0 = makeStory(), s1 = makeStory(), s2 = makeStory(), s3 = makeStory(), s4 = makeStory(), s5 = makeStory(), s6 = makeStory(), s7 = makeStory(), s8 = makeStory(), s9 = makeStory()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['SA — высота, если SA ⊥ полу', 'Признак: ⊥ двум прямым пола через A']


// ---------- Плоский треугольник (EOD, EAD): точки в «мире», y вверх ----------
export type FlatProps = {
    extra?: string[]
    pts: Record<string, [number, number]>
    order: string[]
    sides?: { a: string; b: string; color: string; label?: string }[]
    arc?: { at: string; text: string; color: string } | null
    right?: string | null
}
export const FlatTri = ({ pts, order, extra = [], sides = [], arc = null, right = null }: FlatProps) => {
    const xs = order.map((k) => pts[k][0]), ys = order.map((k) => pts[k][1])
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
    const sc = Math.min(230 / w, 150 / h), pad = 40
    const P = (k: string) => ({ x: pad + (pts[k][0] - Math.min(...xs)) * sc, y: pad + (Math.max(...ys) - pts[k][1]) * sc })
    const cx = order.reduce((t, k) => t + P(k).x, 0) / order.length, cy = order.reduce((t, k) => t + P(k).y, 0) / order.length
    const out = (x: number, y: number, d: number) => { const dx = x - cx, dy = y - cy, n = Math.hypot(dx, dy) || 1; return { x: x + (dx / n) * d, y: y + (dy / n) * d } }
    const poly = order.map((k, i) => `${i ? 'L' : 'M'} ${P(k).x} ${P(k).y}`).join(' ') + ' Z'
    const arcPath = (() => {
        if (!arc) return null
        const i = order.indexOf(arc.at), a = P(order[(i + order.length - 1) % order.length]), b = P(order[(i + 1) % order.length]), o = P(arc.at)
        const u = (q: { x: number; y: number }) => { const n = Math.hypot(q.x - o.x, q.y - o.y); return { x: (q.x - o.x) / n, y: (q.y - o.y) / n } }
        const ua = u(a), ub = u(b), r = 26
        const cross = ua.x * ub.y - ua.y * ub.x
        return { d: `M ${o.x + ua.x * r} ${o.y + ua.y * r} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${o.x + ub.x * r} ${o.y + ub.y * r}`, tx: o.x + (ua.x + ub.x) * 20, ty: o.y + (ua.y + ub.y) * 20, o }
    })()
    const rightPath = (() => {
        if (!right) return null
        const i = order.indexOf(right), a = P(order[(i + order.length - 1) % order.length]), b = P(order[(i + 1) % order.length]), o = P(right)
        const u = (q: { x: number; y: number }) => { const n = Math.hypot(q.x - o.x, q.y - o.y); return { x: (q.x - o.x) / n * 12, y: (q.y - o.y) / n * 12 } }
        const ua = u(a), ub = u(b)
        return `M ${o.x + ua.x} ${o.y + ua.y} L ${o.x + ua.x + ub.x} ${o.y + ua.y + ub.y} L ${o.x + ub.x} ${o.y + ub.y}`
    })()
    const txtStyle = { ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties
    return (
        <svg viewBox={`0 0 ${2 * pad + w * sc} ${2 * pad + h * sc}`} className="w-full max-w-[460px] select-none overflow-visible">
            <path d={poly} fill="none" stroke="#C9D3D9" strokeWidth={2.5} strokeLinejoin="round" />
            {sides.map((sd) => <motion.path key={`${sd.a}${sd.b}${sd.color}`} d={`M ${P(sd.a).x} ${P(sd.a).y} L ${P(sd.b).x} ${P(sd.b).y}`} stroke={sd.color} strokeWidth={5} strokeLinecap="round" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />)}
            {arcPath && arc && <motion.path d={arcPath.d} stroke={arc.color} strokeWidth={4} fill="none" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />}
            {arcPath && arc && <motion.text x={arcPath.tx} y={arcPath.ty} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={arc.color} stroke={DARK} strokeWidth={4} paintOrder="stroke" style={txtStyle} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.5 }}>{arc.text}</motion.text>}
            {rightPath && <path d={rightPath} fill="none" stroke="#F2F7FB" strokeWidth={2.5} />}
            {sides.filter((sd) => sd.label).map((sd) => {
                const m = out((P(sd.a).x + P(sd.b).x) / 2, (P(sd.a).y + P(sd.b).y) / 2, 16)
                return <motion.text key={`l${sd.a}${sd.b}${sd.label}`} x={m.x} y={m.y} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={sd.color} stroke={DARK} strokeWidth={4} paintOrder="stroke" style={txtStyle} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.5 }}>{sd.label}</motion.text>
            })}
            {extra.map((k) => <circle key={`x${k}`} cx={P(k).x} cy={P(k).y} r={4.5} fill="#F2F7FB" stroke={DARK} strokeWidth={2} />)}
            {[...order, ...extra].map((k, i) => { const q = out(P(k).x, P(k).y, extra.includes(k) ? 14 : 16); return <motion.text key={k} x={q.x} y={q.y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke" style={txtStyle} initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: i * 0.4 }}>{k.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d])}</motion.text> })}
        </svg>
    )
}
const A5 = Math.acos(14 / 55)
const EOD_PTS: Record<string, [number, number]> = { O: [0, 0], D: [5, 0], E: [5.5 * Math.cos(A5), 5.5 * Math.sin(A5)] }
const EOD0: FlatProps = { pts: EOD_PTS, order: ['E', 'O', 'D'], sides: [], arc: { at: 'O', text: '?', color: C_FIND } }
const EAD_PTS: Record<string, [number, number]> = { A: [0, 0], D: [6, 0], E: [0, Math.sqrt(21) / 2] }
const EAD0: FlatProps = { pts: EAD_PTS, order: ['E', 'A', 'D'], sides: [], right: 'A' }
const fl1 = makeStory<FlatProps>(), fl2 = makeStory<FlatProps>(), fl3 = makeStory<FlatProps>()

const BASE = { solid: PYR, extra: EX, letters: ALL, polys: [FLOOR] }

// Проверка прямого угла по обратной теореме Пифагора (угол SAB, потом SAD)
const rightScene = (st: ReturnType<typeof makeStory>, v: 'B' | 'D', side: string, sideSq: number, hyp: string, hypSq: number, segs: Seg[], next: string): Scene => ({
    title: `Угол SA${v}`, next, parts: [
        { t: 'say', text: `Проверим угол SA${v}`, keep: true },
        padPart(pa, PA, [0]),
        fig(st, { ...BASE, segs, }, 800),
        deck(
            line(<>Смотрим на треугольник <Mk c={C_FIND}>SA{v}</Mk></>, 1800),
            ch(rd(`Чему равно $SA^2 + ${side}^2$?`, [`$21 + ${sideSq} = ${21 + sideSq}$`, `$21 + ${Math.sqrt(sideSq)} = ${21 + Math.sqrt(sideSq)}$`, `$\\sqrt{21} + ${Math.sqrt(sideSq)}$`], `Квадрат $\\sqrt{21}$ — это 21, квадрат ${Math.sqrt(sideSq)} — это ${sideSq}`, `$SA^2 + ${side}^2 = ${21 + sideSq}$`)),
            pf(pa, [...PA, '$SA^2 = 21$', `$${side}^2 = ${sideSq}$`], [2, 3]),
            ch(rd(`А чему равно $${hyp}^2$?`, [`$${hypSq}$`, `$\\sqrt{${hypSq}}$`, `$${hypSq * 2}$`], `${hyp} равно корню из ${hypSq}, значит квадрат равен ${hypSq}`, `$${hyp}^2 = ${hypSq}$`)),
            pf(pa, [...PA, '$SA^2 = 21$', `$${side}^2 = ${sideSq}$`, `$${hyp}^2 = ${hypSq}$`], [4]),
            ch(rd('Сумма квадратов двух сторон равна квадрату третьей. Тогда угол…', ['Прямой', 'Острый', 'Тупой'], 'Обратная теорема Пифагора', `Угол SA${v} прямой`)),
            upd(st, { rights: [{ at: 'A', u: 'S', v }] }),
        ),
    ],
})

const task5Scenes: Scene[] = [
    condDraw3({
        text: COND5, colors: COL5, st: s0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ALL }, wait: 1500 },
                { patch: { texts: [T8, T6] }, wait: 1600 },
                { step: ch(rd('Чему равна сторона CD?', ['8', '6', '10'], 'У прямоугольника противоположные стороны равны', 'CD = AB = 8')), wait: 400 },
            ],
            m: [
                { patch: { segs: [SEG_SA, SEG_SB, SEG_SD] }, wait: 2200 },
            ],
            a: [
                { patch: { polys: [FLOOR], segs: [SEG_SA] }, wait: 2200 },
            ],
        },
    }),
    {
        title: 'Что нужно доказать', next: 'Проверяю угол SAB', parts: [
            { t: 'say', text: 'Докажем: SA — высота', keep: true },
            padPart(pa, PA),
            fig(s1, { ...BASE, segs: [SEG_SA] }, 800),
            deck(
                line(<>Высота — это перпендикуляр к <Mk c={C_PLANE}>полу</Mk>. Нужны две прямые пола</>, 2600),
                pf(pa, PA, [1]),
                askTap({
                    st: s1, solid: PYR, extra: EX, prompt: <>Нажми на <HandUnderline c={C_FIND}>первую</HandUnderline> прямую пола через A</>,
                    targets: [T('A', 'B'), T('B', 'C'), T('C', 'D')], answers: [0],
                    patch: () => ({ segs: [SEG_SA, SEG_AB] }),
                    ok: () => 'AB лежит на полу и выходит из A',
                    why: () => 'Эта прямая не проходит через A. Ищем AB',
                }),
                askTap({
                    st: s1, solid: PYR, extra: EX, prompt: <>Нажми на <HandUnderline c={C_FIND}>вторую</HandUnderline> прямую пола через A</>,
                    targets: [T('A', 'D'), T('B', 'C'), T('C', 'D')], answers: [0],
                    patch: () => ({ segs: [SEG_SA, SEG_AB, SEG_AD] }),
                    ok: () => 'AD тоже на полу и пересекает AB в точке A',
                    why: () => 'Эта прямая не проходит через A. Ищем AD',
                }),
            ),
        ],
    },
    rightScene(s2, 'B', 'AB', 64, 'SB', 85, [SEG_SA, SEG_AB, SEG_SB], 'Проверяю угол SAD'),
    rightScene(s3, 'D', 'AD', 36, 'SD', 57, [SEG_SA, SEG_AD, SEG_SD], 'SA перпендикулярна двум прямым'),
    {
        title: 'Вывод по признаку', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'SA ⊥ AB и SA ⊥ AD', keep: true },
            padPart(pa, [...PA, 'SA ⊥ AB', 'SA ⊥ AD'], [1]),
            fig(s4, { ...BASE, segs: [SEG_SA, SEG_AB, SEG_AD], rights: [{ at: 'A', u: 'S', v: 'B' }, { at: 'A', u: 'S', v: 'D' }] }, 800),
            deck(
                ch(rd('AB и AD пересекаются в точке A и лежат на полу. Тогда SA…', ['Перпендикулярна полу', 'Лежит на полу', 'Параллельна полу'], 'Признак перпендикулярности прямой и плоскости', 'SA перпендикулярна плоскости ABCD')),
                ch(rd('Перпендикуляр к полу из вершины — это…', ['Высота пирамиды', 'Медиана', 'Апофема'], 'Высота — перпендикуляр от вершины к основанию', 'SA — высота пирамиды')),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Прямая перпендикулярна двум', 'пересекающимся прямым плоскости —', 'значит, перпендикулярна плоскости'] },
        ],
    },
    {
        title: 'Скрещивающиеся прямые', next: 'Делаю параллельный перенос', parts: [
            { t: 'say', text: 'б) Найдём угол между SC и BD', keep: true },
            padPart(pb, ['$SA = \\sqrt{21}$ — высота', '$AB = 8$, $AD = 6$']),
            fig(s5, { ...BASE, segs: [SEG_SC, SEG_BD] }, 800),
            deck(
                ch(rd('Прямые SC и BD пересекаются?', ['Нет, они скрещиваются', 'Да', 'Они параллельны'], 'SC выходит из вершины, BD лежит на полу, общей точки нет', 'SC и BD скрещиваются')),
                pf(pb, ['$SA = \\sqrt{21}$ — высота', '$AB = 8$, $AD = 6$', 'Скрещиваются: нужен перенос'], [2]),
                ch(rd('Как найти угол между скрещивающимися прямыми?', ['Перенести одну так, чтобы пересеклись', 'Измерить транспортиром', 'Сложить длины'], 'Параллельный перенос не меняет угол', 'Переносим одну из прямых')),
            ),
        ],
    },
    {
        title: 'Параллельный перенос', next: 'Нужен треугольник EOD', parts: [
            { t: 'say', text: 'Переносим SC в точку O', keep: true },
            padPart(pb, ['Скрещиваются: нужен перенос', 'O — пересечение диагоналей']),
            fig(s6, { ...BASE, letters: ALL, segs: [SEG_SC, SEG_BD, SEG_AC] }, 800),
            deck(
                upd(s6, { letters: ALLB.filter((k) => k !== 'E'), dots: [ODOT] }),
                pause0(1400),
                ch(rd('Диагонали прямоугольника в точке O…', ['Делятся пополам', 'Перпендикулярны', 'Равны 8 и 6'], 'Свойство прямоугольника', 'O — середина AC')),
                pf(pb, ['Скрещиваются: нужен перенос', 'O — середина AC и BD'], [1]),
                ch(rd('Через O проведём прямую, параллельную SC. Она пройдёт через середину SA. Как её назвать?', ['E', 'F', 'K'], 'Любая буква подойдёт, возьмём E', 'Назовём точку E')),
                upd(s6, { letters: ALLB, dots: [ODOT, EDOT], segs: [SEG_SC, SEG_BD, SEG_AC, SEG_OE] }),
                pf(pb, ['Скрещиваются: нужен перенос', 'O — середина AC и BD', 'OE параллельна SC, E — середина SA'], [2]),
                ch(rd('Угол между SC и BD равен углу между OE и BD. Какой это угол?', ['EOD', 'AOD', 'SOC'], 'OE параллельна SC, BD та же', 'Нужен угол EOD')),
                upd(s6, { arcs: [{ at: 'O', u: 'E', v: 'D', color: C_FIND, text: '?' }] }),
            ),
        ],
    },
    {
        title: 'Стороны OD и OE', next: 'Осталась сторона ED', parts: [
            { t: 'say', text: 'Найдём стороны треугольника EOD', keep: true },
            padPart(pb, ['Нужен угол EOD']),
            figOf(fl1, EOD0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Чему равна диагональ BD, если стороны 8 и 6?', ['10', '14', '2'], 'Теорема Пифагора: 64 + 36 = 100', 'BD = 10')),
                pf(pb, ['Нужен угол EOD', 'BD = 10'], [1]),
                ch(rd('А чему равна OD?', ['5', '10', '3'], 'O — середина BD', 'OD = 5')),
                upd(fl1, { sides: [{ a: 'O', b: 'D', color: C_SECOND, label: '5' }] }),
                pf(pb, ['Нужен угол EOD', 'BD = AC = 10', 'OD = 5'], [2]),
                ch(rd('В прямоугольном треугольнике SAC катеты $\\sqrt{21}$ и 10. Чему равно $SC^2$?', ['121', '31', '79'], '21 + 100 = 121', 'SC = 11')),
                pf(pb, ['Нужен угол EOD', 'BD = AC = 10', 'OD = 5', 'SC = 11'], [3]),
                ch(rd('OE — средняя линия треугольника ASC. Чему равна OE?', ['$\\frac{11}{2}$', '11', '22'], 'Средняя линия — половина третьей стороны SC', 'OE = 11/2')),
                upd(fl1, { sides: [{ a: 'O', b: 'D', color: C_SECOND, label: '5' }, { a: 'O', b: 'E', color: C_FIRST, label: '11/2' }] }),
                pf(pb, ['Нужен угол EOD', 'BD = AC = 10', 'OD = 5', 'SC = 11', '$OE = \\frac{11}{2}$'], [4]),
            ),
        ],
    },
    {
        title: 'Сторона ED', next: 'Применяю теорему косинусов', parts: [
            { t: 'say', text: 'Осталась сторона ED', keep: true },
            padPart(pb, ['$OD = 5$', '$OE = \\frac{11}{2}$', '$AD = 6$']),
            figOf(fl2, EAD0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Какой угол в треугольнике EAD прямой?', ['EAD', 'AED', 'ADE'], 'SA перпендикулярна полу, а AD на полу', 'Угол A прямой')),
                ch(rd('Чему равна AE, если E — середина SA?', ['$\\frac{\\sqrt{21}}{2}$', '$\\sqrt{21}$', '$\\frac{21}{2}$'], 'Половина от $\\sqrt{21}$', 'AE = √21 / 2')),
                upd(fl2, { sides: [{ a: 'A', b: 'D', color: C_GREEN, label: '6' }, { a: 'A', b: 'E', color: C_FIRST, label: '√21/2' }] }),
                pf(pb, ['$OD = 5$', '$OE = \\frac{11}{2}$', '$AD = 6$', '$AE = \\frac{\\sqrt{21}}{2}$'], [3]),
                ch(rd('Чему равно $ED^2 = AE^2 + AD^2$?', ['$\\frac{165}{4}$', '$\\frac{57}{4}$', '$36$'], '$\\frac{21}{4} + 36 = \\frac{21 + 144}{4}$', 'ED² = 165 / 4')),
                upd(fl2, { sides: [{ a: 'A', b: 'D', color: C_GREEN, label: '6' }, { a: 'A', b: 'E', color: C_FIRST, label: '√21/2' }, { a: 'E', b: 'D', color: C_FIND, label: '√165/2' }] }),
                pf(pb, ['$OD = 5$', '$OE = \\frac{11}{2}$', '$ED^2 = \\frac{165}{4}$'], [2]),
            ),
        ],
    },
    {
        title: 'Теорема косинусов', next: 'Пункт б) готов', parts: [
            { t: 'say', text: 'Все три стороны EOD известны', keep: true },
            padPart(pb, ['$OD^2 = 25$', '$OE^2 = \\frac{121}{4}$', '$ED^2 = \\frac{165}{4}$']),
            figOf(fl3, { ...EOD0, sides: [{ a: 'O', b: 'D', color: C_SECOND, label: '5' }, { a: 'O', b: 'E', color: C_FIRST, label: '11/2' }, { a: 'E', b: 'D', color: C_FIND, label: '√165/2' }] }, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Есть три стороны, ищем угол. Какую теорему применим?', ['Теорему косинусов', 'Теорему Пифагора', 'Теорему синусов'], 'Через три стороны косинус угла выражается теоремой косинусов', 'Теорема косинусов')),
                ch(rd('Чему равно $25 + \\frac{121}{4} - \\frac{165}{4}$?', ['14', '11', '36'], '$\\frac{121 - 165}{4} = -11$, и $25 - 11 = 14$', 'Числитель равен 14')),
                pf(pb, ['Числитель = 14'], [0]),
                ch(rd('Чему равно $2 \\cdot 5 \\cdot \\frac{11}{2}$?', ['55', '110', '27,5'], 'Двойки сокращаются: $5 \\cdot 11$', 'Знаменатель равен 55')),
                pf(pb, ['Числитель = 14', 'Знаменатель = 55', '$\\cos = \\frac{14}{55}$'], [2]),
                ch(rd('Косинус положительный. Угол…', ['Острый — это ответ', 'Тупой — берём 180° − угол', 'Прямой'], 'Угол между прямыми всегда острый, а положительный косинус даёт острый угол', 'Ответ: $\\arccos\\frac{14}{55}$')),
            ),
            { t: 'remember', title: 'УГОЛ МЕЖДУ ПРЯМЫМИ', lines: ['Угол между прямыми — острый', 'Если косинус получился −1/2,', 'в ответ пишем arccos 1/2'] },
        ],
    },
]

export const E14_TASK5: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида SA — высота, угол между SC и BD',
    mascot: 'Высота и угол между скрещивающимися',
    last: 'Задача 5 решена',
    scenes: task5Scenes,
    trials: [
        t1('SA перпендикулярна AB и AD. Что это значит для SA и плоскости ABCD?', ['Перпендикулярна ей', 'Лежит в ней', 'Параллельна ей'], 'Перпендикулярна ей', 'AB и AD пересекаются и лежат в ABCD — это признак', wrap(<SolidFig solid={PYR} extra={EX} letters={ALL} polys={[FLOOR]} segs={[SEG_SA, SEG_AB, SEG_AD]} rights={[{ at: 'A', u: 'S', v: 'B' }, { at: 'A', u: 'S', v: 'D' }]} />)),
        t1('O — центр основания, E — середина SA. Чему параллельна OE?', ['SC', 'SB', 'SD'], 'SC', 'OE — средняя линия треугольника ASC', wrap(<SolidFig solid={PYR} extra={EX} letters={ALLB} polys={[FLOOR]} dots={[ODOT, EDOT]} segs={[SEG_AC, SEG_OE, SEG_SC]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты после скрещивающихся прямых?', options: ['Теперь мы с баллами пересекаемся', 'Перенёс проблемы параллельно', 'Угол острый, настроение тоже', 'SA — моя высота, держусь'], answer: 'Теперь мы с баллами пересекаемся', hint: '', allCorrect: true, noHint: true },
    ],
}
void HandUnderline
