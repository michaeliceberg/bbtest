'use client'

// ЕГЭ №14, задача 3 из видео (1:12:08): правильная четырёхугольная пирамида, плоскость OMK параллельна прямой SA.
// Признак параллельности прямой и плоскости; в треугольнике ASC отрезок OM — средняя линия.

import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { bounce, DARK, FONT, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, figOf, line, makeStory, mid, pause, pyramid, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type V3,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'

// ---------- Треугольник ASC (плоский): основание AC, O — середина, S над O ----------
const R2 = Math.SQRT2
const AW: Record<string, [number, number]> = { A: [-R2, 0], C: [R2, 0], O: [0, 0], S: [0, Math.sqrt(14)], M: [R2 / 2, Math.sqrt(14) / 2] }
const AS = 40, AX = 40 + R2 * AS, AY = 26, AH = Math.sqrt(14) * AS
const ap = (k: string) => ({ x: AX + AS * AW[k][0], y: AY + AH - AS * AW[k][1] })
type AscProps = { names?: string[]; lines?: { a: string; b: string; color: string; w?: number }[]; ticks?: { a: string; b: string }[]; texts?: { at: string; text: string; color: string; dx?: number; dy?: number }[] }
const AscFig = ({ names = ['A', 'C', 'S'], lines = [], ticks = [], texts = [] }: AscProps) => (
    <svg viewBox={`0 0 ${2 * AX} ${2 * AY + AH + 14}`} className="w-full max-w-[300px] select-none overflow-visible">
        <path d={`M ${ap('A').x} ${ap('A').y} L ${ap('C').x} ${ap('C').y} L ${ap('S').x} ${ap('S').y} Z`} fill="none" stroke="#C9D3D9" strokeWidth={2.5} strokeLinejoin="round" />
        {lines.map((l, i) => <motion.path key={`${l.a}${l.b}${l.color}${i}`} d={`M ${ap(l.a).x} ${ap(l.a).y} L ${ap(l.b).x} ${ap(l.b).y}`} stroke={l.color} strokeWidth={l.w ?? 5} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />)}
        {ticks.map((t, i) => {
            const p = ap(t.a), q = ap(t.b), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy) || 1
            return <motion.line key={`${t.a}${t.b}${i}`} x1={mx - (dy / n) * 7} y1={my + (dx / n) * 7} x2={mx + (dy / n) * 7} y2={my - (dx / n) * 7} stroke="#F2F7FB" strokeWidth={3} strokeLinecap="round"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />
        })}
        {names.filter((k) => ['O', 'M'].includes(k)).map((k) => <circle key={`d${k}`} cx={ap(k).x} cy={ap(k).y} r={5} fill="#F2F7FB" stroke={DARK} strokeWidth={2} />)}
        {names.map((k, i) => {
            const p = ap(k), o = k === 'S' ? [0, -16] : k === 'A' ? [-14, 6] : k === 'C' ? [14, 6] : k === 'M' ? [16, -8] : [0, 18]
            return <motion.text key={k} x={p.x + o[0]} y={p.y + o[1]} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke"
                style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: (i % 4) * 0.4 }}>{k}</motion.text>
        })}
        {texts.map((t, i) => { const p = ap(t.at); return <motion.text key={`${t.text}${i}`} x={p.x + (t.dx ?? 0)} y={p.y + (t.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={t.color} stroke={DARK} strokeWidth={4} paintOrder="stroke"
            style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.3 }}>{t.text}</motion.text> })}
    </svg>
)

// ===================== Задача 3 =====================
const PYR0 = pyramid(Math.sqrt(14) / 2, 150)
const Vp = PYR0.V
const PYR = { ...PYR0, off: { ...PYR0.off, O: [14, 12] as [number, number], M: [16, -4] as [number, number], K: [14, 10] as [number, number] } }
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const EX: Record<string, V3> = { O: [0.5, 0.5, 0], M: mid(Vp.S, Vp.C), K: lerp3(Vp.B, Vp.C, 0.75) }
const ALL = ['A', 'B', 'C', 'D', 'S', 'O', 'M', 'K']
const DOTS = [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }, { at: 'K', color: C_GREEN }]
const SEG_SA = { a: 'S', b: 'A', color: C_FIRST, w: 6 }
const SEG_OM = { a: 'O', b: 'M', color: C_SECOND }
const SEG_OK = { a: 'O', b: 'K', color: C_PLANE, w: 4 }
const SEG_MK = { a: 'M', b: 'K', color: C_PLANE, w: 4 }
const FLOOR = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.2 }
const PLANE = { pts: ['O', 'M', 'K'], color: C_SECOND, op: 0.3 }
const TXT = [{ at: mid(Vp.B, EX.K), text: '3', dx: 0, dy: 20, small: true }, { at: mid(EX.K, Vp.C), text: '1', dx: 14, dy: 14, small: true }]

const COND3 = '{{c|В правильной четырёхугольной пирамиде $SABCD$ точка $O$ — центр основания, $AB = 2$, $SO = \\sqrt{14}$.}}\n{{m|Точка $M$ — середина ребра $SC$, точка $K$ делит ребро $BC$ в отношении $BK : KC = 3 : 1$.}}\n{{a|а) Докажите, что плоскость $OMK$ параллельна прямой $SA$.}}'
const COL3 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const r0 = makeStory(), r1 = makeStory()
const g1 = makeStory<AscProps>()
const pd = makeStory<PadState>(), pe = makeStory<PadState>()
const PD = ['Нужно: SA параллельна OMK', 'Признак: SA параллельна прямой в OMK']
const PE = ['O — центр квадрата', 'M — середина SC']

const task3Scenes: Scene[] = [
    condDraw3({
        text: COND3, colors: COL3, st: r0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ['A', 'B', 'C', 'D', 'S'] }, wait: 2000 },
                { step: ch(rd('Где лежит центр квадрата?', ['На пересечении диагоналей', 'В середине AB', 'В вершине A'], 'Центр квадрата — там, где пересекаются диагонали', 'O — на пересечении диагоналей')), wait: 400 },
                { patch: { letters: ['A', 'B', 'C', 'D', 'S', 'O'], dots: [DOTS[0]], segs: [{ a: 'A', b: 'C', color: C_FIND, w: 3 }, { a: 'B', b: 'D', color: C_FIND, w: 3 }] }, wait: 1800 },
            ],
            m: [
                { patch: { letters: ['A', 'B', 'C', 'D', 'S', 'O', 'M'], dots: [DOTS[0], DOTS[1]] }, wait: 1800 },
                { step: ch(rd('Что значит «M — середина SC»?', ['SM = MC', 'SM вдвое больше MC', 'SM ⊥ MC'], 'Середина делит ребро пополам', 'SM = MC')), wait: 300 },
                { patch: { letters: ALL, dots: DOTS, texts: TXT }, wait: 1800 },
                { step: ch(rd('Во сколько раз BK больше KC?', ['В 3 раза', 'В 4 раза', 'В 2 раза'], 'BK : KC = 3 : 1', 'BK втрое больше KC')), wait: 300 },
            ],
            a: [
                { patch: { polys: [FLOOR, PLANE], segs: [SEG_OM, SEG_OK, SEG_MK, SEG_SA] }, wait: 2200 },
            ],
        },
    }),
    {
        title: 'Что нужно найти', next: 'Ищу параллельную прямую', parts: [
            { t: 'say', text: 'Докажем SA ∥ плоскости OMK'.replace('∥', 'параллельна'), keep: true },
            padPart(pd, PD),
            fig(r1, { solid: PYR, extra: EX, letters: ALL, dots: DOTS, polys: [FLOOR, PLANE], segs: [SEG_OM, SEG_OK, SEG_MK, SEG_SA] }, 800),
            deck(
                line(<>Нужна прямая в плоскости <Mk c={C_SECOND}>OMK</Mk>, параллельная <Mk c={C_FIRST}>SA</Mk></>, 2400),
                pf(pd, PD, [1]),
                askTap({
                    st: r1, solid: PYR, extra: EX, prompt: <>Нажми на сторону треугольника OMK, которая <HandUnderline c={C_FIND}>может</HandUnderline> быть параллельна SA</>,
                    targets: [T('O', 'M'), T('O', 'K'), T('M', 'K')], answers: [0],
                    patch: () => ({ segs: [SEG_OM, SEG_OK, SEG_MK, SEG_SA] }),
                    ok: () => 'OM лежит в одной плоскости с SA',
                    why: () => 'Эта сторона уходит в сторону от SA. Ищем OM',
                }),
                ch(rd('OM и SA лежат в одной плоскости. В какой?', ['ASC', 'ABC', 'SBC'], 'O на AC, M на SC: обе точки в плоскости ASC', 'Плоскость ASC')),
                pf(pd, [...PD, 'OM и SA в плоскости ASC'], [2]),
            ),
        ],
    },
    {
        title: 'Треугольник ASC', next: 'OM параллельна SA', parts: [
            { t: 'say', text: 'Смотрим на треугольник ASC', keep: true },
            padPart(pe, PE),
            figOf(g1, { names: ['A', 'C', 'S'] }, (p) => <AscFig {...p} />, 1500),
            deck(
                upd(g1, { names: ['A', 'C', 'S', 'O', 'M'], lines: [{ a: 'O', b: 'M', color: C_SECOND }, { a: 'S', b: 'A', color: C_FIRST }] }),
                pause(1800),
                pf(pe, PE, [0]),
                ch(rd('O — центр квадрата. Что это за точка на AC?', ['Середина AC', 'Конец AC', 'Точка около A'], 'Диагонали квадрата делятся точкой пересечения пополам', 'AO = OC')),
                upd(g1, { ticks: [{ a: 'A', b: 'O' }, { a: 'O', b: 'C' }] }),
                pf(pe, [...PE, 'AO = OC'], [1]),
                ch(rd('M — середина SC, O — середина AC. Тогда OM — это…', ['Средняя линия', 'Высота', 'Биссектриса'], 'Отрезок между серединами двух сторон', 'OM — средняя линия △ASC')),
                upd(g1, { ticks: [{ a: 'A', b: 'O' }, { a: 'O', b: 'C' }, { a: 'S', b: 'M' }, { a: 'M', b: 'C' }] }),
                pf(pe, [...PE, 'AO = OC', 'OM — средняя линия']),
                ch(rd('Средняя линия параллельна третьей стороне. Какой?', ['SA', 'AC', 'SC'], 'Третья сторона — та, что не касается этих двух середин', 'OM параллельна SA')),
                pf(pe, [...PE, 'AO = OC', 'OM — средняя линия', 'OM параллельна SA']),
            ),
        ],
    },
    {
        title: 'Вывод по признаку', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'SA параллельна OM', keep: true },
            padPart(pd, [...PD, 'OM и SA в плоскости ASC', 'OM параллельна SA'], [2]),
            fig(r1, { solid: PYR, extra: EX, letters: ALL, dots: DOTS, polys: [FLOOR, PLANE], segs: [SEG_OM, SEG_OK, SEG_MK, SEG_SA] }, 800),
            deck(
                ch(rd('SA лежит в плоскости OMK?', ['Нет', 'Да'], 'Точки S и A не лежат в плоскости OMK', 'SA не лежит в плоскости OMK')),
                ch(rd('SA параллельна OM, а OM лежит в OMK. Значит, SA…', ['Параллельна плоскости OMK', 'Лежит в плоскости OMK', 'Пересекает плоскость OMK'], 'Признак: прямая, параллельная прямой в плоскости, параллельна плоскости', 'SA параллельна плоскости OMK')),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Прямая вне плоскости, параллельная', 'прямой в этой плоскости,', 'параллельна всей плоскости'] },
        ],
    },
]

export const E14_TASK3: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида OMK параллельна SA',
    mascot: 'Средняя линия и плоскость',
    last: 'Задача 3 решена',
    scenes: task3Scenes,
    trials: [
        t1('M и N — середины SB и SC. Что с MN и плоскостью ABC?', ['Параллельна', 'Лежит в ней', 'Пересекает её'], 'Параллельна', 'MN — средняя линия △SBC, она параллельна BC, а BC лежит в ABC', wrap(<SolidFig solid={PYR} extra={{ M: mid(Vp.S, Vp.B), N: mid(Vp.S, Vp.C) }} letters={['A', 'B', 'C', 'D', 'S', 'M', 'N']} polys={[FLOOR]} segs={[{ a: 'M', b: 'N', color: C_FIRST }, { a: 'B', b: 'C', color: C_SECOND }]} />)),
        t1('В △ASC точка M — середина SC, O — середина AC. Чему параллельна OM?', ['SA', 'AC', 'SC'], 'SA', 'Средняя линия параллельна третьей стороне', wrap(<AscFig names={['A', 'C', 'S', 'O', 'M']} lines={[{ a: 'O', b: 'M', color: C_SECOND }]} ticks={[{ a: 'A', b: 'O' }, { a: 'O', b: 'C' }, { a: 'S', b: 'M' }, { a: 'M', b: 'C' }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Что у тебя с SA после этой задачи?', options: ['Мы параллельны, не пересекаемся', 'SA в сторону, я к баллам', 'Средняя линия — моя линия', 'Лечу по касательной в вуз'], answer: 'Мы параллельны, не пересекаемся', hint: '', allCorrect: true, noHint: true },
    ],
}
void upd
