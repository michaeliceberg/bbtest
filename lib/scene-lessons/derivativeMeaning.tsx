'use client'

// Блок «Производная» → урок «Что такое производная» (SCENEWALK, ЕГЭ №9). Сценарий пользователя — без тангенсов:
//   наклон на клетчатой сетке: шаг вправо на 1 клетку → подъём на 2 (наклон 2), потом 3 (круче), 1,5 = 3 за 2 клетки;
//   игра «выбери вторую точку для наклона 5» (похвала: это матан первого курса физтеха);
//   вниз — красным, наклон отрицательный (−2), игра на −3;
//   волна-кривая: касательные в двух точках → наклон касательной и есть производная;
//   игра «у какой точки производная больше» (8 пар, есть и отрицательные) + «расставь по порядку».

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Note, type Scene } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import type { SceneLesson } from './types'

const UP = GGEGE_PALETTE.blue.button     // наклон вверх
const DOWN = '#DC605B'                   // наклон вниз
const FLAT = '#9AA7B0'
const GOLD = '#F2C35B'
const OK = '#A1D151'
const FONT = { fontFamily: 'var(--font-nunito), sans-serif' }

// ===== Сетка =====
const C = 30, COLS = 10, ROWS = 9
const GW = COLS * C, GH = ROWS * C
const gx = (x: number) => x * C
const gy = (y: number) => GH - y * C
type Pt = [number, number]
type GridLine = { k: number; color: string; faint?: boolean }
type Tri = { run: number; rise: number; color: string }

// Прямая через base с наклоном k, обрезанная по сетке
const lineEnds = (base: Pt, k: number): [Pt, Pt] => {
    const ts: number[] = []
    for (const x of [0, COLS]) ts.push(x - base[0])
    if (k !== 0) for (const y of [0, ROWS]) ts.push((y - base[1]) / k)
    const ins = ts.map((t) => [base[0] + t, base[1] + k * t] as Pt).filter(([x, y]) => x >= -1e-6 && x <= COLS + 1e-6 && y >= -1e-6 && y <= ROWS + 1e-6)
    ins.sort((a, b) => a[0] - b[0])
    return [ins[0], ins[ins.length - 1]]
}

const Grid = ({ children }: { children: React.ReactNode }) => (
 <svg viewBox={`-14 -10 ${GW + 28} ${GH + 26}`} className="w-full max-w-[380px] select-none overflow-visible">
        {Array.from({ length: COLS + 1 }, (_, i) => <line key={`v${i}`} x1={gx(i)} y1={0} x2={gx(i)} y2={GH} stroke="#26333B" strokeWidth={1} />)}
        {Array.from({ length: ROWS + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={gy(i)} x2={GW} y2={gy(i)} stroke="#26333B" strokeWidth={1} />)}
        {children}
 </svg>
)
const Dot = ({ p, color, r = 6.5 }: { p: Pt; color: string; r?: number }) => (
 <motion.circle cx={gx(p[0])} cy={gy(p[1])} r={r} fill={color} stroke="#131D22" strokeWidth={2.5}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
)
const DrawLine = ({ a, b, color, width = 4, dash, delay = 0 }: { a: Pt; b: Pt; color: string; width?: number; dash?: boolean; delay?: number }) => (
 <motion.path d={`M ${gx(a[0])} ${gy(a[1])} L ${gx(b[0])} ${gy(b[1])}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none"
        strokeDasharray={dash ? '6 6' : undefined}
        initial={dash ? { opacity: 0 } : { pathLength: 0 }} animate={dash ? { opacity: 1 } : { pathLength: 1 }} transition={{ duration: dash ? 0.4 : 0.8, delay }} />
)
const SvgLabel = ({ x, y, text, color, anchor = 'middle' }: { x: number; y: number; text: string; color: string; anchor?: 'start' | 'middle' | 'end' }) => (
 <motion.text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={17} fontWeight={900} fill={color}
        style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
        initial={{ opacity: 0, scale: 2.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 12, delay: 0.5 }}>{text}</motion.text>
)

// Треугольник «шаг вправо / подъём»: пунктир, подписи снизу и справа
const Triangle = ({ base, tri }: { base: Pt; tri: Tri }) => {
    const corner: Pt = [base[0] + tri.run, base[1]]
    const top: Pt = [base[0] + tri.run, base[1] + tri.rise]
    const up = tri.rise > 0
    return (
 <g>
 <DrawLine a={base} b={corner} color={GOLD} width={3} dash delay={0.2} />
 <DrawLine a={corner} b={top} color={tri.color} width={3} dash delay={0.5} />
 <SvgLabel x={(gx(base[0]) + gx(corner[0])) / 2} y={gy(base[1]) + (up ? 16 : -16)} text={`→ ${tri.run}`} color={GOLD} />
 <SvgLabel x={gx(corner[0]) + 10} y={(gy(corner[1]) + gy(top[1])) / 2} text={up ?`↑ ${tri.rise}` : `↓ ${-tri.rise}`} color={tri.color} anchor="start" />
 <Dot p={top} color={tri.color} />
 </g>
    )
}

// Картинка: бледные прошлые прямые + текущая + треугольник
const SlopeFig = ({ base, lines, tri }: { base: Pt; lines: GridLine[]; tri?: Tri }) => (
 <Grid>
        {lines.map((l, i) => {
            const [a, b] = lineEnds(base, l.k)
            return <DrawLine key={`${l.k}-${i}`} a={a} b={b} color={l.color} width={l.faint ? 3 : 4.5} {...(l.faint ? {} : {})} />
        })}
        {lines.filter((l) => l.faint).map((l, i) => {
            const [a, b] = lineEnds(base, l.k)
            return <path key={`f${i}`} d={`M ${gx(a[0])} ${gy(a[1])} L ${gx(b[0])} ${gy(b[1])}`} stroke="#161F23" strokeOpacity={0.6} strokeWidth={4} />
        })}
        {tri && <Triangle key={`${tri.run}-${tri.rise}`} base={base} tri={tri} />}
 <Dot p={base} color={GOLD} />
 </Grid>
)

// ===== Игра: выбери вторую точку, чтобы наклон был k =====
type PickRound = { k: number; base: Pt; prompt: string; ok: string }
const PickSlopeGame = ({ rounds, onDone }: { rounds: PickRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [bad, setBad] = useState<number | null>(null)
    const round = rounds[r]
    const color = round.k > 0 ? UP : DOWN
    const col = round.base[0] + 1
    const heights = Array.from({ length: ROWS + 1 }, (_, y) => y).filter((y) => y !== round.base[1])
    const good = round.base[1] + round.k
    const tap = (y: number) => {
        if (picked !== null) return
        if (y === good) {
            setPicked(y); setBad(null); playJustClick(); showAnswerMeme(true)
            setTimeout(() => {
                if (r + 1 >= rounds.length) { onDone(); return }
                setR(r + 1); setPicked(null)
            }, 3200)
        } else { setBad(y); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setTimeout(() => setBad((b) => (b === y ? null : b)), 900) }
    }
    const badRise = bad !== null ? bad - round.base[1] : 0
    return (
 <div className="w-full flex flex-col items-center gap-2">
 <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">
                {round.prompt} {rounds.length > 1 && <span className="text-sm font-bold text-[#5C6B73]">{r + 1}/{rounds.length}</span>}
 </motion.div>
 <Grid>
 <line x1={gx(col)} y1={0} x2={gx(col)} y2={GH} stroke={color} strokeOpacity={0.25} strokeWidth={10} />
                {picked !== null && (() => { const [a, b] = lineEnds(round.base, round.k); return <DrawLine a={a} b={b} color={color} width={4.5} /> })()}
                {picked !== null && <Triangle base={round.base} tri={{ run: 1, rise: round.k, color }} />}
                {picked === null && heights.map((y) => (
 <g key={y} onClick={() => tap(y)} style={{ cursor: 'pointer' }}>
 <circle cx={gx(col)} cy={gy(y)} r={13} fill="transparent" />
 <circle cx={gx(col)} cy={gy(y)} r={bad === y ? 8 : 6} fill={bad === y ? DOWN : '#3A464E'} stroke={bad === y ? DOWN : '#8FA3AE'} strokeWidth={2} />
 </g>
                ))}
 <Dot p={round.base} color={GOLD} />
 </Grid>
            {picked !== null
                ? <Note ok>{round.ok}</Note>
                : bad !== null && <Note ok={false}>{`Так получится ${badRise > 0 ? 'подъём' : 'спуск'} на ${Math.abs(badRise)} за 1 шаг. А нужно ${round.k > 0 ? 'подняться' : 'опуститься'} на ${Math.abs(round.k)}`}</Note>}
 </div>
    )
}

// ===== Волна и касательные =====
const WX = (x: number) => 18 + x * 30          // x ∈ [0, 10]
const WY = (y: number) => 222 - y * 27         // y ∈ [0, 8]
const f = (x: number) => 2.6 * Math.sin(0.8 * x) + 4
const df = (x: number) => 2.08 * Math.cos(0.8 * x)
const WAVE = Array.from({ length: 101 }, (_, i) => { const x = i / 10; return `${i ? 'L' : 'M'} ${WX(x).toFixed(1)} ${WY(f(x)).toFixed(1)}` }).join(' ')
const tanColor = (x: number) => (Math.abs(df(x)) < 0.25 ? FLAT : df(x) > 0 ? UP : DOWN)
const Tangent = ({ x, len = 46, delay = 0 }: { x: number; len?: number; delay?: number }) => {
    const sx = 30, sy = -27 * df(x)     // направление в экранных единицах на единицу x
    const n = Math.hypot(sx, sy)
    const ux = (sx / n) * len, uy = (sy / n) * len
    const px = WX(x), py = WY(f(x))
    return (
 <motion.path d={`M ${px - ux} ${py - uy} L ${px + ux} ${py + uy}`} stroke={tanColor(x)} strokeWidth={4} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay }} />
    )
}
const Wave = ({ children }: { children: React.ReactNode }) => (
 <svg viewBox="0 0 336 240" className="w-full max-w-[400px] select-none overflow-visible">
 <line x1={6} y1={WY(0)} x2={330} y2={WY(0)} stroke="#3A464E" strokeWidth={2} />
 <path d={WAVE} stroke="#F2F7FB" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {children}
 </svg>
)
const WavePoint = ({ x, label, color = GOLD, onClick, ring }: { x: number; label?: string; color?: string; onClick?: () => void; ring?: string }) => (
 <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
 <circle cx={WX(x)} cy={WY(f(x))} r={20} fill="transparent" />
        {ring && <circle cx={WX(x)} cy={WY(f(x))} r={13} fill="none" stroke={ring} strokeWidth={3} />}
 <circle cx={WX(x)} cy={WY(f(x))} r={7} fill={color} stroke="#131D22" strokeWidth={2.5} />
        {label && <text x={WX(x)} y={WY(f(x)) - 22} textAnchor="middle" fontSize={18} fontWeight={900} fill={color} style={FONT}>{label}</text>}
 </g>
)
const TwoTangentsFig = ({ show }: { show: number }) => (
 <Wave>
        {show >= 1 && <Tangent x={0.3} len={52} />}
        {show >= 2 && <Tangent x={1.4} len={52} />}
 <WavePoint x={0.3} label="A" />
 <WavePoint x={1.4} label="B" />
 </Wave>
)

// Игра «у какой точки производная больше»
type CmpRound = { xs: number[]; order?: boolean }
const LETTERS = ['A', 'B', 'C']
const CompareGame = ({ rounds, onDone }: { rounds: CmpRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [drawn, setDrawn] = useState(false)
    const [seq, setSeq] = useState<number[]>([])   // для «по порядку»
    const [ok, setOk] = useState(false)
    const [bad, setBad] = useState<number | null>(null)
    const round = rounds[r]
    const sortedUp = [...round.xs].sort((a, b) => df(a) - df(b))
    const next = () => {
        if (r + 1 >= rounds.length) { onDone(); return }
        setR(r + 1); setDrawn(false); setSeq([]); setOk(false); setBad(null)
    }
    const win = () => { setOk(true); showAnswerMeme(true); setTimeout(next, 1900) }
    const fail = (x: number) => { setBad(x); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setTimeout(() => setBad((b) => (b === x ? null : b)), 900) }
    const tap = (x: number) => {
        if (!drawn || ok) return
        if (round.order) {
            if (seq.includes(x)) return
            if (sortedUp[seq.length] === x) { const s = [...seq, x]; setSeq(s); playJustClick(); if (s.length === round.xs.length) win() }
            else fail(x)
        } else {
            const best = sortedUp[sortedUp.length - 1]
            if (x === best) { setSeq([x]); win() } else fail(x)
        }
    }
    const val = (x: number) => (Math.round(df(x) * 10) / 10).toString().replace('.', ', ')
    return (
 <div className="w-full flex flex-col items-center gap-2">
 <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">
                {round.order ? 'Нажми точки от МЕНЬШЕЙ производной к БОЛЬШЕЙ' : 'У какой точки производная БОЛЬШЕ? '}
 <span className="ml-1 text-sm font-bold text-[#5C6B73]">{r + 1}/{rounds.length}</span>
 </motion.div>
 <Wave>
                {drawn && round.xs.map((x, i) => <Tangent key={`${r}-${x}`} x={x} delay={i * 0.25} />)}
                {round.xs.map((x, i) => {
                    const n = seq.indexOf(x)
                    return <WavePoint key={`${r}-p${x}`} x={x} label={round.order && n >= 0 ?`${LETTERS[i]}·${n + 1}` : LETTERS[i]}
                        onClick={() => tap(x)} ring={bad === x ? DOWN : n >= 0 ? OK : undefined} />
                })}
 </Wave>
            {!drawn
                ? <button type="button" onClick={() => { setDrawn(true); playJustClick() }}
                    className="rounded-xl border-2 border-b-4 active:border-b-0 border-[#C07C2B] bg-[#F09B38] px-5 py-2.5 font-black text-[#151F24]"> Провести касательные</button>
                : !ok && <div className="text-sm font-bold text-[#8FA3AE]">Синяя — вверх (+), красная — вниз (−). Нажми на точку</div>}
            {ok && <Note ok>{round.xs.map((x, i) => `${LETTERS[i]}: ${val(x)}`).join(' ')} </Note>}
            {bad !== null && <Note ok={false}>{df(bad) < 0 ? 'Красная идёт вниз — это минус. Минус всегда меньше плюса' : 'Смотри, какая круче идёт ВВЕРХ'}</Note>}
 </div>
    )
}

const BASE: Pt = [2, 1]
const scenes: Scene[] = [
    {
        title: 'Что такое наклон', next: 'Наклон понял', parts: [
            { t: 'say', text: '¡Hola, амиго! Сейчас поймём, что такое производная. Без формул, честно' },
            { t: 'fig', node: <SlopeFig base={BASE} lines={[{ k: 2, color: UP }]} /> },
            { t: 'say', text: 'Вот прямая на клетках. Насколько она крутая? ' },
            { t: 'fig', node: <SlopeFig base={BASE} lines={[{ k: 2, color: UP }]} tri={{ run: 1, rise: 2, color: UP }} /> },
            { t: 'say', text: 'Шагнули вправо на 1 клетку — поднялись на 2. Значит, наклон 2' },
        ],
    },
    {
        title: 'Круче', next: 'Скалодром понял', parts: [
            { t: 'fig', node: <SlopeFig base={BASE} lines={[{ k: 2, color: UP, faint: true }, { k: 3, color: UP }]} tri={{ run: 1, rise: 3, color: UP }} /> },
            { t: 'say', text: 'А тут шаг вправо — и подъём на 3. Наклон 3' },
            { t: 'say', text: 'Наклон 2 — лестница в общаге. Наклон 3 — уже скалодром  Чем больше наклон, тем КРУЧЕ' },
            { t: 'remember', title: 'НАКЛОН', lines: ['Насколько поднялись за 1 клетку вправо', 'Больше наклон — круче прямая'] },
        ],
    },
    {
        title: 'Полтора', next: 'Шагаю по 2', parts: [
            { t: 'fig', node: <SlopeFig base={BASE} lines={[{ k: 1.5, color: UP }]} tri={{ run: 2, rise: 3, color: UP }} /> },
            { t: 'say', text: 'А если за 1 клетку поднимаемся на полторы? Удобнее шагнуть на 2 клетки' },
            { t: 'say', text: 'За 2 клетки поднялись на 3. Делим: 3 : 2 = 1,5' },
            { t: 'card', title: 'Наклон', tex: '\\text{наклон} = \\dfrac{\\text{подъём}}{\\text{шаг вправо}}' },
        ],
    },
    {
        title: 'Наклон 5', next: 'Я студент физтеха!', parts: [
            { t: 'say', text: 'Твоя очередь! Первая точка уже стоит. Выбери вторую' },
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: 5, base: BASE, prompt: 'Через какую точку провести прямую, чтобы наклон был 5? ', ok: '¡Caramba! Шаг вправо, подъём на 5 — наклон 5 ' },
                    { k: 4, base: BASE, prompt: 'А теперь наклон 4', ok: 'Наклон 4, всё по фактам' },
                ]} />,
            },
            { t: 'say', text: 'Слушай. Ты только что делал то, что проходят на первом курсе физтеха, на матане. Наклон — это и есть ПРОИЗВОДНАЯ. Ты уже почти студент!' },
        ],
    },
    {
        title: 'Вниз', next: 'Ледянка понятна', parts: [
            { t: 'fig', node: <SlopeFig base={[2, 7]} lines={[{ k: -2, color: DOWN }]} tri={{ run: 1, rise: -2, color: DOWN }} /> },
            { t: 'say', text: 'А если шагнули вправо и пошли ВНИЗ? Это горка на ледянке' },
            { t: 'say', text: 'Шаг вправо — спуск на 2. Наклон МИНУС 2. Вниз рисуем красным' },
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: -3, base: [2, 7], prompt: 'Выбери точку, чтобы наклон был −3', ok: 'Наклон −3, крутая горка' },
                ]} />,
            },
            { t: 'remember', title: 'ЗАПОМНИ!', lines: ['Вверх (вправо) → наклон плюс', 'Вниз → наклон минус', 'Ровно, горизонтально → наклон 0'] },
        ],
    },
    {
        title: 'Касательная', next: 'Это и есть производная', parts: [
            { t: 'say', text: 'А если линия кривая, как волна? ' },
            { t: 'fig', node: <TwoTangentsFig show={0} /> },
            { t: 'say', text: 'Приложим к точке A линейку. Это КАСАТЕЛЬНАЯ: она касается волны в одной точке' },
            { t: 'fig', node: <TwoTangentsFig show={1} /> },
            { t: 'say', text: 'В точке A крутой подъём. А в точке B, повыше? ' },
            { t: 'fig', node: <TwoTangentsFig show={2} /> },
            { t: 'say', text: 'Касательная в B положе. Наклон меньше' },
            { t: 'remember', title: 'ЭТО И ЕСТЬ ПРОИЗВОДНАЯ', lines: ['Производная в точке = наклон касательной', 'Круто вверх → большая производная', 'Вниз → отрицательная, на вершине → 0'] },
        ],
    },
    {
        title: 'Где больше? ', next: 'Наклоны чую глазами', parts: [
            { t: 'say', text: 'Теперь на глаз, без клеток. Проводим касательные и сравниваем' },
            {
                t: 'custom', label: 'Сравни наклоны', render: (done) => <CompareGame onDone={done} rounds={[
                    { xs: [0.3, 1.2] }, { xs: [1.2, 2.0] }, { xs: [2.9, 2.0] }, { xs: [3.9, 5.5] },
                    { xs: [6.6, 7.6] }, { xs: [4.6, 2.9] }, { xs: [8.6, 1.2] }, { xs: [5.5, 2.0] },
                    { xs: [3.9, 2.0, 7.6], order: true }, { xs: [6.6, 2.9, 1.2], order: true },
                ]} />,
            },
            { t: 'say', text: '¡Hasta la victoria! Теперь график производной в ЕГЭ №9 тебе не страшен' },
        ],
    },
]

const T = (text: string, options: string[], answer: string, hint: string) => ({ tag: 'Наклон', text, options, answer, hint })

export const DERIV_MEANING: SceneLesson = {
    question: 'Что такое производная',
    mascot: 'Наклон — это производная',
    last: 'Наклоны мои!',
    scenes,
    trials: [
        T('Шаг вправо на 1 клетку — подъём на 4. Какой наклон? ', ['$4$', '$1$', '$-4$'], '$4$', 'Подъём за 1 клетку вправо'),
        T('Шаг вправо на 2 клетки — спуск на 6. Какой наклон? ', ['$-3$', '$3$', '$-6$'], '$-3$', 'Спуск — минус. $6 : 2 = 3$ '),
        T('Шаг вправо на 2 клетки — подъём на 1. Какой наклон? ', ['$0{,}5$', '$2$', '$1$'], '$0{,}5$', '$1 : 2 = 0{,}5$ '),
        T('Касательная идёт вниз. Производная в этой точке…', ['$< 0$', '$> 0$', '$= 0$'], '$< 0$', 'Вниз — это минус'),
        T('На самой вершине горки касательная горизонтальна. Производная…', ['$= 0$', '$> 0$', '$< 0$'], '$= 0$', 'Ровная линия — наклон 0 '),
        T('У какой прямой наклон больше: 2 или −5? ', ['$2$', '$-5$'], '$2$', 'Плюс всегда больше минуса, хоть −5 и круче'),
    ],
}
