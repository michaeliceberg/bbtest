'use client'

// ЕГЭ №14, задача 2 из видео (1:02:56): правильная четырёхугольная пирамида, плоскость CKM ⊥ плоскости ABC.
// Условие читается и рисуется (condDraw3), решение сценами со шпаргалкой, планиметрия на плоских чертежах.

import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { bounce, DARK, FONT, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, figOf, line, makeStory, mid, pause, pyramid, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type V3,
} from './stereoKit'
import { ch, condDraw3, FloorFig, padPart, pf, rd, t1, wrap, type FloorProps, type PadState } from './ege14Tasks'

// ---------- Сечение SBD: плоский чертёж (B слева, D справа, S над серединой O) ----------
const R2 = Math.SQRT2
const TW: Record<string, [number, number]> = {
    B: [0, 0], H: [24 * R2 / 7, 0], O: [4 * R2, 0], D: [8 * R2, 0], S: [4 * R2, Math.sqrt(17)],
    K: [(4 * R2) * 6 / 7, Math.sqrt(17) * 6 / 7],
}
const TS = 24, TX = 34, TY = 22, TH = Math.sqrt(17) * TS
const tp = (k: string) => ({ x: TX + TS * TW[k][0], y: TY + TH - TS * TW[k][1] })
type TriProps = { names?: string[]; lines?: { a: string; b: string; color: string; w?: number }[]; texts?: { at: string; text: string; color: string; dx?: number; dy?: number }[]; rights?: string[] }
const TriFig = ({ names = ['B', 'O', 'D', 'S'], lines = [], texts = [], rights = [] }: TriProps) => (
    <svg viewBox={`0 0 ${2 * TX + TS * 8 * R2} ${2 * TY + TH + 12}`} className="w-full max-w-[330px] select-none overflow-visible">
        <path d={`M ${tp('B').x} ${tp('B').y} L ${tp('D').x} ${tp('D').y} L ${tp('S').x} ${tp('S').y} Z`} fill="none" stroke="#C9D3D9" strokeWidth={2.5} strokeLinejoin="round" />
        {lines.map((l, i) => <motion.path key={`${l.a}${l.b}${l.color}${i}`} d={`M ${tp(l.a).x} ${tp(l.a).y} L ${tp(l.b).x} ${tp(l.b).y}`} stroke={l.color} strokeWidth={l.w ?? 5} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />)}
        {rights.map((k) => { const p = tp(k); return <motion.path key={k} d={`M ${p.x - 10} ${p.y - 1} L ${p.x - 10} ${p.y - 10} L ${p.x - 1} ${p.y - 10}`} fill="none" stroke="#F2F7FB" strokeWidth={3} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} /> })}
        {names.filter((k) => ['H', 'K'].includes(k)).map((k) => <circle key={`d${k}`} cx={tp(k).x} cy={tp(k).y} r={5} fill="#F2F7FB" stroke={DARK} strokeWidth={2} />)}
        {names.map((k, i) => {
            const p = tp(k), o = k === 'S' ? [0, -16] : k === 'K' ? [-14, -8] : k === 'B' ? [-14, 4] : k === 'D' ? [14, 4] : [0, 18]
            return <motion.text key={k} x={p.x + o[0]} y={p.y + o[1]} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke"
                style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: (i % 4) * 0.4 }}>{k}</motion.text>
        })}
        {texts.map((t, i) => { const p = tp(t.at); return <motion.text key={`${t.text}${i}`} x={p.x + (t.dx ?? 0)} y={p.y + (t.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={t.color} stroke={DARK} strokeWidth={4} paintOrder="stroke"
            style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.3 }}>{t.text}</motion.text> })}
    </svg>
)

// ===================== Задача 2 =====================
const H0 = Math.sqrt(17) / 8
const PYR0 = pyramid(H0, 150)
const PYR = { ...PYR0, off: { ...PYR0.off, K: [-17, 0] as [number, number], M: [-15, 8] as [number, number], O: [14, 12] as [number, number] } }
const Vp = PYR.V
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const EX: Record<string, V3> = { O: [0.5, 0.5, 0], M: lerp3(Vp.A, Vp.B, 0.25), K: lerp3(Vp.S, Vp.B, 1 / 7), H: [3 / 7, 4 / 7, 0] }
const WORLD2: Record<string, [number, number]> = { A: [0, 0], D: [1, 0], C: [1, 1], B: [0, 1], M: [0, 0.25], O: [0.5, 0.5], H: [3 / 7, 4 / 7] }
const ALL = ['A', 'B', 'C', 'D', 'S', 'O', 'M', 'K']
const SEG_CM = { a: 'C', b: 'M', color: C_SECOND }
const SEG_CK = { a: 'C', b: 'K', color: C_SECOND, w: 4 }
const SEG_KM = { a: 'K', b: 'M', color: C_SECOND, w: 4 }
const SEG_SO = { a: 'S', b: 'O', color: C_GREEN, dash: true }
const SEG_KH = { a: 'K', b: 'H', color: C_FIND, dash: true }
const SEG_BD = { a: 'B', b: 'D', color: C_PLANE, w: 4 }
const PLANE = { pts: ['C', 'K', 'M'], color: C_FIRST, op: 0.3 }
const FLOOR = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.25 }

const T8 = { at: mid(Vp.A, Vp.D), text: '8', dy: 22, small: true }
const T7 = { at: mid(Vp.S, Vp.A), text: '7', dx: 14, dy: 26, small: true }
const T2 = { at: mid(Vp.A, EX.M), text: '2', dx: -2, dy: -22, small: true }
const T1 = { at: mid(Vp.S, EX.K), text: '1', dx: 18, dy: 0, small: true }
const COND2 = '{{c|В правильной четырёхугольной пирамиде $SABCD$ сторона основания $AB$ равна $8$, а боковое ребро $SA$ равно $7$.}}\n{{m|На рёбрах $AB$ и $SB$ отмечены точки $M$ и $K$ соответственно, причём $AM = 2$, $SK = 1$.}}\n{{a|а) Докажите, что плоскость $CKM$ перпендикулярна плоскости $ABC$.}}'
const COL2 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const q0 = makeStory(), q1 = makeStory()
const f3 = makeStory<FloorProps>(), f4 = makeStory<{ names?: string[]; lines?: TriProps['lines']; texts?: TriProps['texts']; rights?: string[] }>()
const pa = makeStory<PadState>(), pb = makeStory<PadState>(), pc = makeStory<PadState>()
const PA = ['Нужно: $CKM \\perp ABC$', 'Через перпендикуляр к полу']
const PB = ['$AB = 8$', '$AM = 2$, $MB = 6$']
const PC = ['$SK = 1$, $KB = 6$', '$SO \\perp$ полу']

const task2Scenes: Scene[] = [
    condDraw3({
        text: COND2, colors: COL2, st: q0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ['A', 'B', 'C', 'D', 'S'], texts: [T8, T7] }, wait: 2300 },
                { step: ch(rd('Куда падает высота пирамиды?', ['В центр квадрата', 'В вершину A', 'В середину AB'], 'Пирамида правильная: высота падает в центр основания', 'Высота SO падает в центр O')), wait: 400 },
                { patch: { letters: ['A', 'B', 'C', 'D', 'S', 'O'], dots: [{ at: 'O', color: C_FIND }], segs: [SEG_SO] }, wait: 1800 },
            ],
            m: [
                { patch: { letters: [...ALL.slice(0, 6), 'M'], dots: [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }], texts: [T8, T7, T2] }, wait: 1800 },
                { step: ch(rd('Чему равен отрезок MB?', ['6', '2', '8'], 'Вся AB равна 8, AM равна 2', 'MB = 8 − 2 = 6')), wait: 300 },
                { patch: { letters: ALL, dots: [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }, { at: 'K', color: C_GREEN }], texts: [T8, T7, T2, T1] }, wait: 1800 },
                { step: ch(rd('Чему равен отрезок KB?', ['6', '1', '7'], 'Всё ребро SB равно 7, SK равно 1', 'KB = 7 − 1 = 6')), wait: 300 },
            ],
            a: [
                { patch: { polys: [FLOOR, PLANE], segs: [SEG_SO, SEG_CM, SEG_CK, SEG_KM] }, wait: 2000 },
            ],
        },
    }),
    {
        title: 'Что нужно доказать', next: 'Осталось: KH параллельна SO', parts: [
            { t: 'say', text: 'Докажем CKM ⊥ ABC', keep: true },
            padPart(pa, PA),
            fig(q1, { solid: PYR, extra: EX, letters: ALL, dots: [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }, { at: 'K', color: C_GREEN }], polys: [FLOOR, PLANE], segs: [SEG_CM, SEG_CK, SEG_KM] }, 800),
            deck(
                line(<>Плоскости <Mk c={C_FIRST}>CKM</Mk> нужна прямая под 90° к полу</>, 2000),
                pf(pa, PA, [1]),
                askTap({
                    st: q1, solid: PYR, extra: EX, prompt: <>Нажми на высоту пирамиды <Mk c={C_GREEN}>SO</Mk></>,
                    targets: [T('S', 'O'), T('S', 'A'), T('S', 'B'), T('K', 'B')], answers: [0],
                    patch: () => ({ segs: [SEG_SO, SEG_CM, SEG_CK, SEG_KM] }),
                    ok: () => 'SO стоит под 90° к полу',
                    why: () => 'Высота идёт из S в центр O',
                }),
                pf(pa, [...PA, '$SO \\perp$ полу']),
                line(<>Пересечём <Mk c={C_SECOND}>CM</Mk> и <Mk c={C_PLANE}>BD</Mk>: получим точку H</>, 2200),
                upd(q1, { letters: [...ALL, 'H'], dots: [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }, { at: 'K', color: C_GREEN }, { at: 'H', color: C_FIND }], segs: [SEG_SO, SEG_CM, SEG_CK, SEG_KM, SEG_BD] }),
                line(<>H лежит на CM, значит прямая <Mk c={C_FIND}>KH</Mk> лежит в плоскости CKM</>, 2400),
                upd(q1, { segs: [SEG_SO, SEG_CM, SEG_CK, SEG_KM, SEG_BD, SEG_KH] }),
                pf(pa, [...PA, '$SO \\perp$ полу', '$KH$ лежит в $CKM$'], [2]),
                ch(rd('SO ⊥ полу. Когда и KH ⊥ полу?', ['Если KH параллельна SO', 'Если KH = SO', 'Если KH ⊥ SO'], 'Параллельная прямая к перпендикуляру тоже стоит под 90° к полу', 'Нужно: KH параллельна SO')),
                pf(pa, [...PA, '$SO \\perp$ полу', '$KH$ лежит в $CKM$', 'Нужно: KH параллельна SO'], [3]),
            ),
        ],
    },
    {
        title: 'Пол: находим OH', next: 'Нашёл OH и HB', parts: [
            { t: 'say', text: 'Смотрим на пол сверху', keep: true },
            padPart(pb, PB),
            figOf(f3, { names: ['A', 'B', 'C', 'D'], world: WORLD2 }, (p) => <FloorFig {...p} />, 1800),
            deck(
                upd(f3, { names: ['A', 'B', 'C', 'D', 'M'], lines: [{ a: 'C', b: 'M', color: C_SECOND }], world: WORLD2 }),
                pause(1800),
                line(<>Диагональ <Mk c={C_PLANE}>BD</Mk> пересекает CM в точке H</>, 2200),
                upd(f3, { names: ['A', 'B', 'C', 'D', 'M', 'H', 'O'], lines: [{ a: 'C', b: 'M', color: C_SECOND }, { a: 'B', b: 'D', color: C_PLANE }] }),
                pause(1500),
                pf(pb, PB, [0]),
                ch(rd('Чему равна диагональ квадрата со стороной 8?', ['$8\\sqrt{2}$', '$16$', '$8$'], 'Диагональ квадрата — сторона, умноженная на корень из двух', 'BD = 8√2')),
                pf(pb, [...PB, '$BD = 8\\sqrt{2}$', '$OB = 4\\sqrt{2}$']),
                line(<>Сравним <Mk c={C_FIRST}>△MHB</Mk> и <Mk c={C_FIND}>△DHC</Mk></>, 1800),
                upd(f3, { tris: [{ pts: ['M', 'H', 'B'], color: C_FIRST }, { pts: ['D', 'H', 'C'], color: C_FIND }] }),
                ch(rd('Углы при точке H в этих треугольниках…', ['Вертикальные', 'Смежные', 'Прямые'], 'Две прямые пересеклись в H, углы напротив друг друга', 'Углы при H равны')),
                ch(rd('MB параллельна DC. Углы MBH и CDH — это…', ['Накрест лежащие', 'Вертикальные', 'Соответственные'], 'BD — секущая при параллельных MB и DC', 'Углы MBH и CDH равны')),
                ch(rd('Два угла равны. Треугольники…', ['Подобны', 'Равны', 'Равнобедренные'], 'Два угла равны двум углам: подобие', '△MHB ∼ △DHC')),
                pf(pb, [...PB, '$BD = 8\\sqrt{2}$', '$OB = 4\\sqrt{2}$', '$\\triangle MHB \\sim \\triangle DHC$'], [1, 4]),
                ch(rd('Чему равно DH : BH, если DC = 8, MB = 6?', ['4 : 3', '3 : 4', '8 : 3'], 'DH : BH = DC : MB = 8 : 6 = 4 : 3', 'DH : BH = 4 : 3')),
                pf(pb, [...PB, '$BD = 8\\sqrt{2}$', '$OB = 4\\sqrt{2}$', '$\\triangle MHB \\sim \\triangle DHC$', '$DH : BH = 4 : 3$'], [2, 5]),
                ch(rd('BD — это 7 частей. Чему равна BH — три части?', ['$\\frac{24\\sqrt{2}}{7}$', '$\\frac{8\\sqrt{2}}{7}$', '$3\\sqrt{2}$'], 'Одна часть $\\frac{8\\sqrt{2}}{7}$, три части в три раза больше', 'BH = 24√2 / 7')),
                pf(pb, [...PB, '$BD = 8\\sqrt{2}$', '$OB = 4\\sqrt{2}$', '$\\triangle MHB \\sim \\triangle DHC$', '$DH : BH = 4 : 3$', '$BH = \\frac{24\\sqrt{2}}{7}$'], [3, 6]),
                ch(rd('Чему равна OH = OB − BH?', ['$\\frac{4\\sqrt{2}}{7}$', '$\\frac{24\\sqrt{2}}{7}$', '$\\frac{4\\sqrt{2}}{3}$'], '$4\\sqrt{2} = \\frac{28\\sqrt{2}}{7}$, минус $\\frac{24\\sqrt{2}}{7}$', 'OH = 4√2 / 7')),
                pf(pb, [...PB, '$BD = 8\\sqrt{2}$', '$OB = 4\\sqrt{2}$', '$\\triangle MHB \\sim \\triangle DHC$', '$DH : BH = 4 : 3$', '$BH = \\frac{24\\sqrt{2}}{7}$', '$OH = \\frac{4\\sqrt{2}}{7}$']),
            ),
        ],
    },
    {
        title: 'Параллельны KH и SO', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Смотрим на сечение SBD', keep: true },
            padPart(pc, PC),
            figOf(f4, { names: ['B', 'O', 'D', 'S'], lines: [{ a: 'S', b: 'O', color: C_GREEN }] }, (p) => <TriFig {...p} />, 1500),
            deck(
                upd(f4, { names: ['B', 'H', 'O', 'D', 'S', 'K'], lines: [{ a: 'S', b: 'O', color: C_GREEN }, { a: 'K', b: 'H', color: C_FIND }] }),
                pause(1800),
                pf(pc, PC, [0]),
                ch(rd('Чему равно отношение SK : KB?', ['1 : 6', '6 : 1', '1 : 7'], 'SK = 1, KB = 6', 'SK : KB = 1 : 6')),
                pf(pc, [...PC, '$SK : KB = 1 : 6$', '$OH = \\frac{4\\sqrt{2}}{7}$', '$HB = \\frac{24\\sqrt{2}}{7}$'], [3, 4]),
                ch(rd('А чему равно отношение OH : HB?', ['1 : 6', '1 : 3', '1 : 4'], '$\\frac{4\\sqrt{2}}{7}$ в 6 раз меньше, чем $\\frac{24\\sqrt{2}}{7}$', 'OH : HB = 1 : 6')),
                pf(pc, [...PC, '$SK : KB = 1 : 6$', '$OH : HB = 1 : 6$'], [2, 3]),
                ch(rd('Отношения равны. Значит, KH и SO…', ['Параллельны', 'Перпендикулярны', 'Равны'], 'Обратная теорема о пропорциональных отрезках', 'KH параллельна SO')),
                upd(f4, { rights: ['O'] }),
                pf(pc, [...PC, '$SK : KB = 1 : 6$', '$OH : HB = 1 : 6$', 'KH параллельна SO'], [1, 4]),
                ch(rd('SO ⊥ полу и KH параллельна SO. Тогда KH…', ['Перпендикулярна полу', 'Параллельна полу', 'Лежит в полу'], 'Прямая, параллельная перпендикуляру, тоже стоит под 90°', 'KH ⊥ полу')),
                pf(pc, [...PC, '$SK : KB = 1 : 6$', '$OH : HB = 1 : 6$', 'KH параллельна SO', '$KH \\perp$ полу']),
                ch(rd('KH ⊥ полу и KH лежит в CKM. Плоскость CKM…', ['Перпендикулярна плоскости ABC', 'Параллельна плоскости ABC', 'Пересекает ABC под 45°'], 'Плоскость через перпендикуляр к другой плоскости перпендикулярна ей', 'CKM ⊥ ABC')),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Плоскость через прямую под 90° к полу', 'стоит под 90° к полу'] },
        ],
    },
]

export const E14_TASK2: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида CKM ⊥ ABC',
    mascot: 'Пирамида и высота',
    last: 'Задача 2 решена',
    scenes: task2Scenes,
    trials: [
        t1('Плоскость SAC проходит через высоту SO. Она…', ['Перпендикулярна основанию', 'Параллельна основанию', 'Пересекает основание под 45°'], 'Перпендикулярна основанию', 'Плоскость через прямую под 90° к полу', wrap(<SolidFig solid={PYR} extra={EX} letters={['A', 'B', 'C', 'D', 'S', 'O']} polys={[FLOOR, { pts: ['S', 'A', 'C'], color: C_FIRST, op: 0.3 }]} segs={[SEG_SO]} />)),
        t1('Треугольники MHB и DHC подобны. Какие стороны параллельны?', ['MB и DC', 'MH и DH', 'HB и HC'], 'MB и DC', 'Это стороны квадрата AB и DC', wrap(<FloorFig world={WORLD2} names={['A', 'B', 'C', 'D', 'M', 'H', 'O']} tris={[{ pts: ['M', 'H', 'B'], color: C_FIRST }, { pts: ['D', 'H', 'C'], color: C_FIND }]} lines={[{ a: 'C', b: 'M', color: C_SECOND }, { a: 'B', b: 'D', color: C_PLANE }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты после этой пирамиды?', options: ['Плоскость стоит, я тоже', 'Высота есть, паники нет', 'Подобие нашёл, радуюсь', 'Пол и потолок теперь друзья'], answer: 'Плоскость стоит, я тоже', hint: '', allCorrect: true, noHint: true },
    ],
}
void HandUnderline
