'use client'

// Два урока про прямую (SCENEWALK, ЕГЭ №11): «y = kx + b» (t_lesson 515, что такое k и b) и «Прямая в ЕГЭ №11»
// (t_lesson 540, задачи из задачника). Переделка старого LINEWALK по образцу урока про производную:
// крупные клетки, мало слов, всё действием. Наклон на клетках и игры «найди / собери / построй» берём из derivativeMeaning.
// Цвета: k (наклон, число перед x) — фиолетовый, b (где прямая режет ось y) — зелёный. Слово «старт» не используем:
// в школе и на ЕГЭ его нет. Шаги: шаг вправо — жёлтый, вверх — синий, вниз — красный.

import { useEffect, useId, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { After, ChoiceGame, Note, shuffleOptions, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { RememberPlate, useWalkthroughCombo } from '@/components/geometry/WalkthroughLog'
import { MathText } from '@/components/geometry/plain-math'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { bounce, DARK, FONT, GOLD, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import {
    DOWN, UP, R, PickSlopeGame, SlopeFractionGame, SlopeQuest, SlopeZoom, sticker, storyFig, storyStage_, line, frac, TiltDemo, K,
} from './derivativeMeaning'
import type { SceneLesson, SceneTrial } from './types'

const SLOPE = GGEGE_PALETTE.purple.button   // число перед x — наклон
const B_COL = GGEGE_PALETTE.green.button    // b: где прямая режет ось y
const WHITE = '#F2F7FB'
const OK = '#A1D151'
const num = (n: number) => String(n).replace('-', '−').replace('.', ',')
// «y = 2x − 1»
const eq = (k: number, b: number) => `y = ${k === 1 ? '' : k === -1 ? '−' : num(k)}x${b === 0 ? '' : b > 0 ? ` + ${num(b)}` : ` − ${num(-b)}`}`
const tex = (k: number, b: number) => `$y = ${k === 1 ? '' : k === -1 ? '-' : String(k).replace('.', '{,}')}x${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}$`

// ===== Крупная сетка с осями =====
const S = 56
export type Win = { x: [number, number]; y: [number, number] }
const WIN: Win = { x: [-2, 3], y: [-3, 4] }
type Ln = { k: number; b: number; color?: string; faded?: boolean }
type Proj = { X: (x: number) => number; Y: (y: number) => number }

// from/to — своя область у ветки (гиперболу нельзя вести через x = 0)
export type Cv = { f: (x: number) => number; color?: string; from?: number; to?: number }
// spotY — цвет, которым горит ось y; сетка и ось x при этом бледнеют
export const Axes = ({ lines = [], curves = [], win = WIN, max = 280, spotY, big, children, over, hideGrid, hideAxes }: { lines?: Ln[]; curves?: Cv[]; win?: Win; max?: number; spotY?: string; big?: boolean; children?: (p: Proj) => React.ReactNode; over?: (p: Proj) => React.ReactNode; hideGrid?: boolean; hideAxes?: boolean }) => {
    const axesFade = { opacity: hideAxes ? 0 : 1, transition: 'opacity .6s' }
    const clip = `ln${useId().replace(/:/g, '')}`
    const [x0, x1] = win.x, [y0, y1] = win.y
    const cols = x1 - x0, rows = y1 - y0
    const X = (x: number) => (x - x0) * S, Y = (y: number) => (y1 - y) * S
    const xs = Array.from({ length: cols + 1 }, (_, i) => x0 + i)
    const ys = Array.from({ length: rows + 1 }, (_, i) => y0 + i)
    const tick = { fontSize: big ? 26 : 19, fontWeight: big ? 900 : 800, fill: big ? '#D5DEE4' : '#8B98A1', stroke: DARK, strokeWidth: 6, strokeLinejoin: 'round' as const, paintOrder: 'stroke', style: FONT }
    return (
        <svg viewBox={`-16 -16 ${cols * S + 32} ${rows * S + 32}`} className="w-full select-none overflow-visible" style={{ maxWidth: max }}>
            <defs><clipPath id={clip}><rect x={-4} y={-4} width={cols * S + 8} height={rows * S + 8} /></clipPath></defs>
            <g style={{ opacity: spotY ? 0.25 : 1, transition: 'opacity .5s' }}>
            <g style={{ opacity: hideGrid ? 0 : 1, transition: 'opacity .6s' }}>
            {xs.map((x) => <line key={`v${x}`} x1={X(x)} y1={0} x2={X(x)} y2={rows * S} stroke="#2C3B44" strokeWidth={1.5} />)}
            {ys.map((y) => <line key={`h${y}`} x1={0} y1={Y(y)} x2={cols * S} y2={Y(y)} stroke="#2C3B44" strokeWidth={1.5} />)}
            </g>
            <g style={axesFade}>
            <line x1={0} y1={Y(0)} x2={cols * S + 10} y2={Y(0)} stroke="#8B98A1" strokeWidth={3} />
            <path d={`M ${cols * S + 10} ${Y(0)} l -10 -6 M ${cols * S + 10} ${Y(0)} l -10 6`} stroke="#8B98A1" strokeWidth={3} strokeLinecap="round" />
            </g>
            </g>
            <g style={axesFade}>
            <line x1={X(0)} y1={rows * S} x2={X(0)} y2={-10} stroke={spotY ?? '#8B98A1'} strokeWidth={spotY ? 7 : 3} />
            <path d={`M ${X(0)} -10 l -6 10 M ${X(0)} -10 l 6 10`} stroke={spotY ?? '#8B98A1'} strokeWidth={spotY ? 5 : 3} strokeLinecap="round" />
            </g>
            <g clipPath={`url(#${clip})`}>
                {lines.map((l, i) => {
                    const d = `M ${X(x0 - 2)} ${Y(l.k * (x0 - 2) + l.b)} L ${X(x1 + 2)} ${Y(l.k * (x1 + 2) + l.b)}`
                    return <motion.path key={i} stroke={l.color ?? WHITE} strokeWidth={6} strokeLinecap="round" fill="none"
                        style={{ opacity: l.faded ? 0.3 : 1 }} initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.7 }} />
                })}
                {curves.map((c, i) => {
                    // выше и ниже поля значения прижимаем: всё равно обрежется, а путь остаётся коротким
                    const d = Array.from({ length: 97 }, (_, j) => {
                        const from = c.from ?? x0
                        const x = from + (j / 96) * ((c.to ?? x1) - from)
                        return `${j ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(Math.max(y0 - 6, Math.min(y1 + 6, c.f(x)))).toFixed(1)}`
                    }).join(' ')
                    return <motion.path key={`c${i}`} stroke={c.color ?? WHITE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none"
                        initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.7 }} />
                })}
            </g>
            {children?.({ X, Y })}
            {/* подписи осей — последним слоем, поверх любых графиков и точек, с тёмной обводкой */}
            <g pointerEvents="none" style={axesFade}>
                <g style={{ opacity: spotY ? 0.25 : 1, transition: 'opacity .5s' }}>
                    <text x={cols * S + 4} y={Y(0) - 12} textAnchor="end" {...tick}>x</text>
                    {xs.filter((x) => x !== 0 && x > x0 && x < x1).map((x) => <text key={`x${x}`} x={X(x)} y={Y(0) + (big ? 28 : 22)} textAnchor="middle" {...tick}>{num(x)}</text>)}
                </g>
                <text x={X(0) + 12} y={4} {...tick} fill={spotY ?? tick.fill}>y</text>
                {ys.filter((y) => y !== 0 && y > y0 && y < y1).map((y) => <text key={`y${y}`} x={X(0) - (big ? 13 : 17)} y={Y(y) + (big ? 9 : 7)} textAnchor="end" {...tick}>{num(y)}</text>)}
            </g>
            {over && <g pointerEvents="none">{over({ X, Y })}</g>}
        </svg>
    )
}
export const Point = ({ x, y, color }: { x: number; y: number; color: string }) => (
    <motion.circle cx={x} cy={y} r={11} fill={color} stroke="#131D22" strokeWidth={3}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={bounce} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
)
export const Label = ({ x, y, text, color, anchor = 'start' }: { x: number; y: number; text: string; color: string; anchor?: 'start' | 'middle' | 'end' }) => (
    <motion.text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={28} fontWeight={900} fill={color}
        stroke={DARK} strokeWidth={7} paintOrder="stroke" style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
        initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.2 }}>{text}</motion.text>
)
export const bigButton = 'rounded-xl border-2 border-b-4 active:border-b-0 border-[#C07C2B] bg-[#F09B38] px-5 py-2.5 font-black text-[#151F24]'
export const chipClass = 'rounded-xl border-2 border-b-4 active:border-b-0 py-3 text-2xl font-black text-[#F2F7FB]'
export const chipStyle = (bad: boolean) => ({ background: bad ? '#3A1F1E' : '#1F2C32', borderColor: bad ? DOWN : '#37464F', opacity: bad ? 0.6 : 1 })
export const question = 'w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB]'

// ===== Сцена 1: прокатиться по горке =====
const HILLS: Ln[] = [{ k: 1, b: 1 }, { k: -1, b: 1 }]
const RideGame = ({ onDone }: { onDone: () => void }) => {
    const [i, setI] = useState(0)
    const [state, setState] = useState<'idle' | 'ride' | 'done'>('idle')
    const l = HILLS[i]
    const color = l.k > 0 ? UP : DOWN
    const go = () => {
        playJustClick(); setState('ride')
        setTimeout(() => {
            setState('done')
            if (i === HILLS.length - 1) setTimeout(onDone, 900)
        }, 1900)
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <Axes lines={[l]}>{({ X, Y }) => {
                const from = { cx: X(-2), cy: Y(l.k * -2 + l.b) - 14 }, to = { cx: X(2), cy: Y(l.k * 2 + l.b) - 14 }
                return <motion.circle key={i} r={15} fill={GOLD} stroke="#131D22" strokeWidth={3}
                    initial={from} animate={state === 'idle' ? from : to} transition={{ duration: 1.7, ease: 'easeInOut' }} />
            }}</Axes>
            <div className="min-h-[36px] text-2xl font-black text-[#F2F7FB]">
                {state === 'done' && <>Прямая идёт <Mk c={color}>{l.k > 0 ? 'вверх' : 'ВНИЗ'}</Mk></>}
            </div>
            {state === 'idle' && <button type="button" onClick={go} className={bigButton}>{i === 0 ? 'Поехали вверх' : 'Вжух вниз'}</button>}
            {state === 'done' && i < HILLS.length - 1 && <button type="button" onClick={() => { playJustClick(); setI(i + 1); setState('idle') }} className={bigButton}>В другую сторону</button>}
        </div>
    )
}

// Вопрос игры с картинкой: сначала слова, под ними крупная сетка
const View = ({ children, k, b }: { children: React.ReactNode; k: number; b: number }) => (
    <div className="w-full flex flex-col items-center gap-2 text-xl md:text-2xl">
        <div>{children}</div>
        <Axes lines={[{ k, b }]} max={240} />
    </div>
)
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

const DIRS = ['Вверх', 'Вниз', 'Ровно']
// small: с длинной подписью «Резко вниз» три плитки всё равно стоят в один ряд
const dirRound = (k: number, b: number, correct: string, ok: string, options = DIRS): ChoiceRound => ({
    prompt: `dir${k}`, options, small: options !== DIRS, correct, ok, hint: 'Веди пальцем слева направо',
    view: <View k={k} b={b}>Куда идёт <HandUnderline c={SLOPE}>прямая</HandUnderline>?</View>,
})
const bRound = (k: number, b: number, options: number[]): ChoiceRound => ({
    prompt: `b${k}${b}`, options: options.map((o) => `$${o}$`), correct: `$${b}$`, hint: 'Где прямая режет ось y?', ok: `b = ${num(b)}. Засчитано`,
    view: <View k={k} b={b}>Чему равно <Mk c={B_COL}>b</Mk>?</View>,
})

// ===== Общая формула: y = kx + b, под ней примеры столбиком — k под k, b под b =====
const Frac = ({ top, bottom }: { top: number; bottom: number }) => (
    <span className="inline-flex flex-col items-center align-middle text-2xl leading-none">
        <span>{top}</span><span className="my-[2px] h-[3px] w-full rounded" style={{ background: DARK }} /><span>{bottom}</span>
    </span>
)
type Row = { k: React.ReactNode; sign: string; b: string }
const ROWS_EX: Row[] = [
    { k: '2', sign: '+', b: '1' },
    { k: '−5', sign: '+', b: '7' },
    { k: <Frac top={1} bottom={3} />, sign: '', b: '−4' },   // минус входит в b
]
const FormulaRow = ({ k, sign, b }: Row) => (
    <>
        <span className="text-right whitespace-nowrap">y =</span>
        <span className="flex justify-center"><Mk c={SLOPE}>{k}</Mk></span>
        <span>x</span>
        <span className="text-center">{sign}</span>
        <span className="flex justify-start"><Mk c={B_COL}>{b}</Mk></span>
    </>
)
const FormulaTable = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)   // 1 подпись «наклон» · 2.. примеры
    const last = 1 + ROWS_EX.length
    useEffect(() => {
        if (n >= last) { const t = setTimeout(onDone, 1000); return () => clearTimeout(t) }
        const t = setTimeout(() => setN(n + 1), n === 0 ? 900 : 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    const grid = 'grid grid-cols-[68px_52px_24px_36px_58px] items-center justify-center'
    return (
        <motion.div className="w-full rounded-2xl border-2 border-[#3A464E] bg-[#161F23] py-4 flex flex-col items-center gap-3 text-[#F2F7FB] font-black"
            initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>
            <div className={`${grid} text-4xl`}><FormulaRow k="k" sign="+" b="b" /></div>
            <div className={`${grid} -mt-2 h-[20px] text-base`}>
                <span /><span className="flex justify-center whitespace-nowrap" style={{ color: SLOPE, opacity: n >= 1 ? 1 : 0 }}>(наклон)</span>
            </div>
            <div className="h-[3px] w-[80%] rounded bg-[#2C3B44]" />
            {ROWS_EX.map((row, i) => (
                <motion.div key={i} className={`${grid} min-h-[52px] text-3xl`} initial={false}
                    animate={n >= i + 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }} transition={bounce}>
                    {n >= i + 2 && <FormulaRow {...row} />}
                </motion.div>
            ))}
        </motion.div>
    )
}

// Мини-игра «найди k»: про b пока не спрашиваем — его объясняет следующий этап
const askK = (formula: string, options: string[], correct: string, ok: string): ChoiceRound => ({
    prompt: formula, options, correct, ok, hint: 'k стоит перед x. Знак бери с собой',
    view: (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-3xl whitespace-nowrap"><MathText>{formula}</MathText></div>
            <div className="text-2xl">Чему равно <Mk c={SLOPE}>k</Mk>?</div>
        </div>
    ),
})

// ===== Что такое b на графике: по очереди формула → вопрос → чертёж → горит ось y → дуга → число → b =====
const SHOWB_MS = [900, 1000, 1700, 1000, 800, 900]
const ShowB = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)   // 0 формула · 1 вопрос · 2 чертёж · 3 горит ось y · 4 дуга · 5 число на оси · 6 буква b
    useEffect(() => {
        if (n >= SHOWB_MS.length) { const t = setTimeout(onDone, 1400); return () => clearTimeout(t) }
        const t = setTimeout(() => setN(n + 1), SHOWB_MS[n])
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    const pop = { initial: { scale: 0 }, animate: { scale: 1 }, transition: bounce, style: { transformBox: 'fill-box' as const, transformOrigin: 'center' } }
    const mark = (x: number, y: number, w: number, h: number, text: string, size: number) => (
        <motion.g {...pop}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill={B_COL} />
            <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={DARK} style={FONT}>{text}</text>
        </motion.g>
    )
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = 2x + <Mk c={B_COL}>1</Mk></div>
            <motion.div className={question} initial={false} animate={{ opacity: n >= 1 ? 1 : 0 }}>А что такое <span className="inline-block rounded-[3px] px-[5px]" style={{ background: B_COL, color: DARK }}>b</span> на графике?</motion.div>
            <div className="w-full flex justify-center min-h-[367px]">
                {n >= 2 && <Axes lines={[{ k: 2, b: 1 }]} max={270} spotY={n >= 3 ? B_COL : undefined}>{({ X, Y }) => (
                    <>
                        {n >= 4 && <motion.path d={`M ${X(-1.45)} ${Y(2.65) + 32} Q ${X(-1.45)} ${Y(1)} ${X(-1.45) + 40} ${Y(1)} L ${X(0) - 52} ${Y(1)} m -13 -12 l 13 12 l -13 12`}
                            stroke={B_COL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />}
                        {n >= 5 && <><Point x={X(0)} y={Y(1)} color={B_COL} />{mark(X(0) - 30, Y(1), 28, 34, '1', 28)}</>}
                        {n >= 6 && mark(X(-1.45), Y(2.65), 46, 52, 'b', 40)}
                    </>
                )}</Axes>}
            </div>
        </div>
    )
}

// ===== Двигаем прямую кнопками =====
const TARGETS = [3, -2]
const MoveGame = ({ onDone }: { onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [b, setB] = useState(0)
    const [moved, setMoved] = useState(false)   // до первого нажатия в формуле стоит буква b
    const target = TARGETS[r]
    const done = b === target
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => {
            if (r + 1 >= TARGETS.length) { onDone(); return }
            setR(r + 1)
        }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    const move = (d: number) => { if (!done) { playJustClick(); setMoved(true); setB((v) => Math.max(-3, Math.min(3, v + d))) } }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <TrialDifficulty n={r + 1} total={TARGETS.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2">
                    <div className="text-4xl font-black text-[#F2F7FB] whitespace-nowrap">
                        y = x {(!moved || b >= 0) && '+ '}
                        <motion.span key={moved ? b : 'b'} className="inline-block rounded-[3px] px-[8px]" style={{ background: B_COL, color: DARK }}
                            initial={{ scale: 1.8 }} animate={{ scale: 1 }} transition={bounce}>{moved ? num(b) : 'b'}</motion.span>
                    </div>
                    <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={question}>
                        Сделай <span className="text-3xl"><Mk c={B_COL}>b = {num(target)}</Mk></span>
                    </motion.div>
                    <Axes lines={[{ k: 1, b }]} max={250}>{({ X, Y }) => <motion.circle r={11} fill={B_COL} stroke="#131D22" strokeWidth={3} initial={false} animate={{ cx: X(0), cy: Y(b) }} transition={bounce} />}</Axes>
                </div>
            }><TrialCounter n={r + 1} total={TARGETS.length} /></TrialDifficulty>
            {done
                ? <Note ok>{target > 0 ? 'Повелитель прямых' : 'Минус 2: прямая ушла в подвал'}</Note>
                : <div className="grid grid-cols-2 gap-3 w-full max-w-[340px]">
                    <button type="button" onClick={() => move(1)} className={`${chipClass} flex items-center justify-center gap-1`} style={chipStyle(false)}><ChevronUp className="w-6 h-6" />Выше</button>
                    <button type="button" onClick={() => move(-1)} className={`${chipClass} flex items-center justify-center gap-1`} style={chipStyle(false)}><ChevronDown className="w-6 h-6" />Ниже</button>
                </div>}
        </div>
    )
}

// «y = [k]x + [b]»: пустые места пунктиром, «−» перед отрицательным b вместо «+»
const Slot = ({ v, color, active }: { v: string | null; color: string; active: boolean }) => v !== null
    ? <motion.span className="inline-block rounded-[3px] px-[8px]" style={{ background: color, color: DARK }} initial={{ scale: 2.4, y: -20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={bounce}>{v}</motion.span>
    : <span className="inline-flex h-[46px] min-w-[48px] items-center justify-center rounded-md border-[3px] border-dashed text-2xl" style={{ borderColor: color, color, opacity: active ? 1 : 0.35 }}>
        <span className={active ? 'animate-slot-label' : undefined} style={{ ['--slot-c' as string]: color } as React.CSSProperties}>?</span>
    </span>
const Equation = ({ k, b, step }: { k: number | null; b: number | null; step: 'k' | 'b' | null }) => (
    <div className="flex items-center justify-center gap-2 text-3xl md:text-4xl font-black text-[#F2F7FB]">
        <span>y</span><span>=</span>
        <span className="inline-flex items-center gap-1"><Slot v={k === null ? null : num(k)} color={SLOPE} active={step === 'k'} /><span>x</span></span>
        <span>{b !== null && b < 0 ? '−' : '+'}</span>
        <Slot v={b === null ? null : num(Math.abs(b))} color={B_COL} active={step === 'b'} />
    </div>
)

// ===== Читаем прямую по рисунку: сначала b, потом k =====
const BUILD: { k: number; b: number; ks: number[]; bs: number[] }[] = [
    { k: -2, b: 3, ks: [-2, 2, 3, -3], bs: [3, -3, -2, 1] },
    { k: 3, b: -2, ks: [3, -3, -2, 2], bs: [-2, 2, 3, 1] },
    { k: 0.5, b: 1, ks: [0.5, 2, -0.5, 1], bs: [1, -1, 2, 0.5] },
    { k: -1, b: -1, ks: [-1, 1, -2, 2], bs: [-1, 1, 2, -2] },
]
const BUILD_OK = ['Считано с лёту', 'Имба', 'Половинка тоже наклон', 'Прямая раскрыта']
const BuildEq = ({ onDone }: { onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [k, setK] = useState<number | null>(null)
    const [b, setB] = useState<number | null>(null)
    const [bad, setBad] = useState<number[]>([])
    const [missed, setMissed] = useState(false)
    const combo = useWalkthroughCombo()
    const [orders] = useState(() => BUILD.map((x) => ({ ks: shuffleOptions(x.ks, x.k), bs: shuffleOptions(x.bs, x.b) })))
    const round = BUILD[r]
    const done = k !== null && b !== null
    const stage = b === null ? 'b' : k === null ? 'k' : null
    const tap = (v: number) => {
        if (done || bad.includes(v)) return
        if (v !== (stage === 'k' ? round.k : round.b)) { setBad([...bad, v]); setMissed(true); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        playJustClick(); setBad([])
        if (stage === 'b') { setB(v); return }
        setK(v); showAnswerMeme(true); combo(!missed)
        setTimeout(() => {
            if (r + 1 >= BUILD.length) { onDone(); return }
            setR(r + 1); setK(null); setB(null); setMissed(false)
        }, 2200)
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <TrialDifficulty n={r + 1} total={BUILD.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2">
                    <motion.div key={`q${r}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={question}>
                        Чему равно <Mk key={stage ?? 'k'} c={stage === 'b' ? B_COL : SLOPE}>{stage === 'b' ? 'b' : 'k'}</Mk>?
                    </motion.div>
                    <Axes key={`g${r}`} lines={[{ k: round.k, b: round.b, color: done ? OK : WHITE }]} />
                </div>
            }><TrialCounter n={r + 1} total={BUILD.length} /></TrialDifficulty>
            <Equation key={r} k={k} b={b} step={stage} />
            {stage && (
                <>
                    <div key={`${r}${stage}`} className="drop-in-options grid grid-cols-4 gap-2 w-full max-w-[340px]">
                        {(stage === 'k' ? orders[r].ks : orders[r].bs).map((v) => (
                            <button key={v} type="button" onClick={() => tap(v)} disabled={bad.includes(v)} className={chipClass} style={chipStyle(bad.includes(v))}>{num(v)}</button>
                        ))}
                    </div>
                </>
            )}
            {done && <Note ok>{BUILD_OK[r]}</Note>}
            {!done && bad.length > 0 && <Note ok={false}>{stage === 'k' ? 'k это наклон: вверх делить на вправо' : 'Где прямая режет ось y?'}</Note>}
        </div>
    )
}

export const Ready = ({ onDone, children }: { onDone: () => void; children: React.ReactNode }) => {
    useEffect(() => { const t = setTimeout(onDone, 1100); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <>{children}</>
}
const custom = (label: string, render: (done: () => void) => React.ReactNode): Part => ({ t: 'custom', label, render })
// строка остаётся яркой, пока идут игры под ней
const kept = (p: Part): Part => (p.t === 'custom' ? { ...p, keep: true } : p)
// «ЗАПОМНИ»: знак наклона буквой k, справа схема прямой — вверх, вниз, ровно (рисуются по очереди слева направо)
const SIGN_ROWS = [
    { word: 'Вверх', sign: '> 0', d: 'M 6 38 L 58 6', color: UP },
    { word: 'Вниз', sign: '< 0', d: 'M 6 6 L 58 38', color: DOWN },
    { word: 'Ровно', sign: '= 0', d: 'M 6 22 L 58 22', color: GOLD },
]
const SignPlate = ({ onDone }: { onDone: () => void }) => (
    <>
        <RememberPlate title="ЗАПОМНИ">
            <div className="flex flex-col items-center gap-2 text-xl font-black text-[#F2F7FB]">
                {SIGN_ROWS.map(({ word, sign, d, color }, i) => (
                    <div key={word} className="grid grid-cols-[134px_48px] items-center gap-2">
                        <span className="whitespace-nowrap text-left">{word}: <span className="inline-block rounded-[3px] px-[6px]" style={{ background: SLOPE, color: DARK }}>k</span> {sign}</span>
                        <svg viewBox="0 0 64 44" className="w-[48px] h-[33px]">
                            <motion.path d={d} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none"
                                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.45, delay: 0.3 + i * 0.5 }} />
                        </svg>
                    </div>
                ))}
            </div>
        </RememberPlate>
        <After ms={2200} onDone={onDone} />
    </>
)

// ===== Задачи ЕГЭ №11 из задачника (уроки «Линейная функция по графику»): чертежи и ответы те же =====
type Pt = [number, number]
type EgeTask = { a: Pt; b: Pt; win: Win; text: string }
const TASK_1: EgeTask = { a: [-1, -3], b: [3, 4], win: { x: [-3, 4], y: [-4, 5] }, text: 'На рисунке изображён график функции f(x) = kx + b. Найдите f(−5).' }
const TASK_2: EgeTask = { a: [-2, 4], b: [2, 1], win: { x: [-4, 4], y: [-1, 6] }, text: 'На рисунке изображён график функции f(x) = kx + b. Найдите f(−16).' }
const TASK_3: EgeTask = { a: [-3, -3], b: [1, 2], win: { x: [-4, 3], y: [-4, 4] }, text: 'На рисунке изображён график функции f(x) = kx + b. Найдите x, при котором f(x) = 10,75.' }
const TRIAL_F9: EgeTask = TASK_3
const TRIAL_F12: EgeTask = { a: [-4, -2], b: [4, 1], win: { x: [-5, 5], y: [-3, 3] }, text: '' }
const slopeOf = ({ a, b }: EgeTask) => (b[1] - a[1]) / (b[0] - a[0])
const startOf = (t: EgeTask) => t.a[1] - slopeOf(t) * t.a[0]

// Чертёж задачи: прямая и две отмеченные точки; run / rise — пунктирные катеты от A, names — буквы и координаты
const TaskFig = ({ task, max = 270, run, rise, names, coords }: { task: EgeTask; max?: number; run?: boolean; rise?: boolean; names?: boolean; coords?: boolean }) => {
    const { a, b, win } = task
    const k = slopeOf(task)
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const c = dy > 0 ? UP : DOWN
    return (
        <Axes lines={[{ k, b: startOf(task) }]} win={win} max={max}>{({ X, Y }) => (
            <>
                {run && <motion.line x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(a[1])} stroke={GOLD} strokeWidth={7} strokeDasharray="8 9" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
                {run && <Label x={(X(a[0]) + X(b[0])) / 2} y={Y(a[1]) + (dy > 0 ? 26 : -26)} text={num(dx)} color={GOLD} anchor="middle" />}
                {rise && <motion.line x1={X(b[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={c} strokeWidth={7} strokeDasharray="8 9" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
                {rise && <Label x={X(b[0]) + 16} y={(Y(a[1]) + Y(b[1])) / 2} text={num(Math.abs(dy))} color={c} />}
                <Point x={X(a[0])} y={Y(a[1])} color={GOLD} />
                <Point x={X(b[0])} y={Y(b[1])} color={GOLD} />
                {names && <Label x={X(a[0]) - 16} y={Y(a[1]) - 22} text="A" color={GOLD} anchor="end" />}
                {names && <Label x={X(b[0]) - 16} y={Y(b[1]) - 22} text={coords ? `B (${num(b[0])}; ${num(b[1])})` : 'B'} color={GOLD} anchor="end" />}
            </>
        )}</Axes>
    )
}

// Решение по шагам: вопрос → выбрал → на чертеже и под ним появляется результат
export type Step = { q: React.ReactNode; options: string[]; correct: string; hint: string; line?: string; long?: boolean }
const Pick = ({ step, onRight, onWrong }: { step: Step; onRight: () => void; onWrong: () => void }) => {
    const [order] = useState(() => shuffleOptions(step.options, step.correct))
    const [bad, setBad] = useState<string[]>([])
    const [ok, setOk] = useState(false)
    const tap = (v: string) => {
        if (ok || bad.includes(v)) return
        if (v !== step.correct) { setBad([...bad, v]); onWrong(); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setOk(true); playJustClick(); showAnswerMeme(true); setTimeout(onRight, 900)
    }
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={question}>{step.q}</motion.div>
            <div className={`drop-in-options grid gap-2 w-full max-w-[360px] ${step.long ? 'grid-cols-1' : 'grid-cols-3'}`}>
                {order.map((v) => (
                    <button key={v} type="button" onClick={() => tap(v)} disabled={bad.includes(v)} className={`${chipClass} !text-xl`}
                        style={ok && v === step.correct ? { background: '#2B3F1E', borderColor: OK } : chipStyle(bad.includes(v))}><MathText>{v}</MathText></button>
                ))}
            </div>
            {!ok && bad.length > 0 && <Note ok={false}>{step.hint}</Note>}
        </div>
    )
}
type StepTaskProps = { text: string; figure: (done: number) => React.ReactNode; steps: Step[]; answer: string; ok: string; n: number; total: number; onDone: () => void }
export const StepTask = ({ text, figure, steps, answer, ok, n, total, onDone }: StepTaskProps) => {
    const [s, setS] = useState(0)
    const [missed, setMissed] = useState(false)
    const combo = useWalkthroughCombo()
    const finished = s >= steps.length
    useEffect(() => {
        if (!finished) return
        combo(!missed)
        const t = setTimeout(onDone, 1200)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [finished])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full rounded-2xl border border-[#4B3A6B] bg-[#1F2930] px-4 py-3 text-left text-[17px] leading-[1.5] font-medium text-[#F2F7FB]"><MathText>{text}</MathText></div>
            <TrialDifficulty n={n} total={total} noLamp figure={<div className="w-full flex justify-center">{figure(s)}</div>}>
                <TrialCounter n={n} total={total} />
            </TrialDifficulty>
            {steps.slice(0, s).map((st, i) => st.line && (
                <motion.div key={i} className="text-2xl font-black text-[#F2F7FB] text-center" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: finished || i === s - 1 ? 1 : 0.55 }} transition={bounce}>
                    <MathText>{st.line}</MathText>
                </motion.div>
            ))}
            {!finished
                ? <Pick key={s} step={steps[s]} onRight={() => setS(s + 1)} onWrong={() => setMissed(true)} />
                : (
                    <>
                        <motion.div className="text-4xl font-black text-[#F2F7FB]" initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>Ответ: <Mk c={OK}>{answer}</Mk></motion.div>
                        <Note ok>{ok}</Note>
                    </>
                )}
        </div>
    )
}
const LineTask = ({ task, ...rest }: Omit<StepTaskProps, 'text' | 'figure'> & { task: EgeTask }) => (
    <StepTask {...rest} text={task.text} figure={(s) => <TaskFig task={task} max={230} run={s >= 2} rise={s >= 3} names coords={s >= 1} />} />
)

const COORD_HINT = 'Сначала вбок по x, потом вверх по y'
const RIGHT_Q = <>Сколько клеток <Mk c={GOLD}>вправо</Mk> от A до B?</>
const STEPS_1: Step[] = [
    { q: <>Где стоит точка B?</>, options: ['(3; 4)', '(4; 3)', '(3; −4)'], correct: '(3; 4)', hint: COORD_HINT },
    { q: RIGHT_Q, options: ['4', '3', '5'], correct: '4', hint: 'Считай от A: от −1 до 3' },
    { q: <>Сколько <Mk c={UP}>вверх</Mk>?</>, options: ['7', '6', '4'], correct: '7', hint: 'От −3 до 4' },
    { q: <>Наклон: <HandUnderline c={SLOPE}>7 : 4</HandUnderline></>, options: ['1,75', '0,57', '−1,75'], correct: '1,75', hint: 'Вверх делим на вправо', line: '$k = 7 : 4 = 1{,}75$' },
    { q: <>Подставили B: <MathText>{'$4 = 1{,}75 \\cdot 3 + b$'}</MathText><br />b = ?</>, options: ['−1,25', '1,25', '9,25'], correct: '−1,25', hint: '4 минус 5,25', line: '$f(x) = 1{,}75x - 1{,}25$' },
    { q: <>Подставляем <Mk c={GOLD}>−5</Mk>. f(−5) = ?</>, options: ['−10', '−7,5', '−8,75'], correct: '−10', hint: '1,75 · (−5) = −8,75. И ещё минус 1,25', line: '$f(-5) = 1{,}75 \\cdot (-5) - 1{,}25$' },
]
const STEPS_2: Step[] = [
    { q: <>Где точка B?</>, options: ['(2; 1)', '(1; 2)', '(−2; 1)'], correct: '(2; 1)', hint: COORD_HINT },
    { q: RIGHT_Q, options: ['4', '2', '3'], correct: '4', hint: 'От −2 до 2' },
    { q: <>Сколько <Mk c={DOWN}>ВНИЗ</Mk>?</>, options: ['3', '4', '5'], correct: '3', hint: 'От 4 до 1' },
    { q: <>Наклон?</>, options: ['−0,75', '0,75', '−1,5'], correct: '−0,75', hint: 'Вниз — минус. 3 разделить на 4', line: '$k = -3 : 4 = -0{,}75$' },
    { q: <>Подставь B: <MathText>{'$1 = -0{,}75 \\cdot 2 + b$'}</MathText><br />b = ?</>, options: ['2,5', '−0,5', '−2,5'], correct: '2,5', hint: '1 = −0,75 · 2 + b', line: '$f(x) = -0{,}75x + 2{,}5$' },
    { q: <>f(−16) = ?</>, options: ['14,5', '−9,5', '12'], correct: '14,5', hint: 'Минус на минус даёт плюс: 12 + 2,5', line: '$f(-16) = -0{,}75 \\cdot (-16) + 2{,}5$' },
]
const STEPS_3: Step[] = [
    { q: <>Где точка B?</>, options: ['(1; 2)', '(2; 1)', '(−1; 2)'], correct: '(1; 2)', hint: COORD_HINT },
    { q: RIGHT_Q, options: ['4', '3', '2'], correct: '4', hint: 'От −3 до 1' },
    { q: <>Сколько <Mk c={UP}>вверх</Mk>?</>, options: ['5', '4', '2'], correct: '5', hint: 'От −3 до 2' },
    { q: <>Наклон?</>, options: ['1,25', '0,8', '−1,25'], correct: '1,25', hint: '5 разделить на 4', line: '$k = 5 : 4 = 1{,}25$' },
    { q: <>Подставь B: <MathText>{'$2 = 1{,}25 \\cdot 1 + b$'}</MathText><br />b = ?</>, options: ['0,75', '−0,75', '3,25'], correct: '0,75', hint: '2 = 1,25 · 1 + b', line: '$f(x) = 1{,}25x + 0{,}75$' },
    { q: <>Теперь ищем x: <MathText>{'$10{,}75 = 1{,}25x + 0{,}75$'}</MathText></>, options: ['8', '9,2', '10'], correct: '8', hint: 'Сначала убери 0,75, потом раздели', line: '$10 = 1{,}25x$' },
]

// ===== Способ 1: две точки → система из двух уравнений =====
const SYSTEM: { btn: string; line: string; note: string }[] = [
    { btn: 'Подставить точку A', line: '$-3 = k \\cdot (-1) + b$', note: 'A (−1; −3)' },
    { btn: 'Подставить точку B', line: '$4 = k \\cdot 3 + b$', note: 'B (3; 4)' },
    { btn: 'Вычесть из второго первое', line: '$7 = 4k$', note: 'b исчезла' },
    { btn: 'Разделить на 4', line: '$k = 1{,}75$', note: 'наклон найден' },
]
const SystemDemo = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)
    useEffect(() => {
        if (n < SYSTEM.length) return
        const t = setTimeout(onDone, 1000)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = <span style={{ color: SLOPE }}>k</span>x + <span style={{ color: B_COL }}>b</span></div>
            {SYSTEM.slice(0, n).map((x, i) => (
                <motion.div key={i} className="flex flex-col items-center text-2xl md:text-3xl font-black text-[#F2F7FB]" initial={{ y: -20, scale: 1.6, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={bounce}>
                    <MathText>{x.line}</MathText>
                    <span className="text-sm text-[#8A99A3]">{x.note}</span>
                </motion.div>
            ))}
            {n < SYSTEM.length && <button type="button" onClick={() => { playJustClick(); setN(n + 1) }} className={bigButton}>{SYSTEM[n].btn}</button>}
        </div>
    )
}

const scenes: Scene[] = [
    {
        title: 'Вверх или вниз', next: 'Читаю горки слева направо', parts: [
            { t: 'say', text: 'Прямая — это горка. Катнёмся?' },
            sticker(R(20)),
            custom('Прокатиться', (d) => <RideGame onDone={d} />),
            { t: 'ack', label: 'Горки бывают вверх, а бывают вниз' },
            choice([
                dirRound(2, 0, 'Вверх', 'Вверх. Настроение тоже'),
                dirRound(-1, 1, 'Вниз', 'Вниз. Как заряд на уроке'),
                dirRound(0, 2, 'Ровно', 'Ровно. Кот разлёгся'),
                dirRound(-3, 0, 'Резко вниз', 'Вниз, и очень резко', ['Вверх', 'Резко вниз', 'Ровно']),
            ]),
        ],
    },
    {
        title: 'Наклон', next: 'Давай ещё потренируемся', parts: [
            kept(line('У прямых бывает разный наклон')),
            storyFig(1, 3, 250),
            line('Давай узнаем её ', { u: 'наклон', c: SLOPE }),
            { t: 'pause', ms: 900 },
            storyStage_(1),
            { t: 'pause', ms: 2400 },
            line('Вправо на ', { m: '1', c: GOLD }),
            { t: 'ack', label: 'Понял, вправо на 1' },
            storyStage_(2),
            { t: 'pause', ms: 4200 },
            line('Вверх на ', { m: '3', c: UP }),
            { t: 'ack', label: 'Понял, вверх на 3' },
            frac(1, 3, true),
        ],
    },
    {
        title: 'Теперь сам', next: 'Больше k — круче наклон', parts: [
            { t: 'say', text: 'Теперь сам. Звучит как изи' },
            sticker('/diff-catdogs/easy-12.webp'),
            kept(line('Найдём тут наклон ', { m: 'k', c: SLOPE }, ':')),
            custom('Найди наклон', (d) => <SlopeQuest run={1} rise={2} onDone={d} />),
            custom('Собери наклон', (d) => <SlopeFractionGame run={1} rise={2} onDone={d} hints k />),
            custom('Наклоны', (d) => <TiltDemo onDone={d} k />),
            line('Больше ', { m: 'k', c: SLOPE }, ': круче горка'),
            clipPart('gosling-hand'),
            custom('Построй сам', (d) => <PickSlopeGame onDone={d} rounds={[
                { k: 4, base: [1, 1], prompt: 'Выбери точку:', goal: <>наклон <K /> = 4</>, ok: <><K /> = 4. Почти стена</> },
                { k: 1, base: [1, 1], prompt: 'Теперь', goal: <>наклон <K /> = 1</>, ok: <><K /> = 1. Чилл-горка</> },
            ]} />),
        ],
    },
    {
        title: 'Вниз', next: 'Минус не потеряю', parts: [
            { t: 'say', text: 'А если горка вниз?' },
            kept(line('Найдём наклон ', { m: 'k', c: SLOPE }, ':')),
            custom('Найди наклон', (d) => <SlopeQuest run={1} rise={-3} onDone={d} />),
            { t: 'pause', ms: 600 },
            line('Вниз — значит ', { m: 'минус', c: DOWN }),
            { t: 'ack', label: 'Понял, ВНИЗ значит МИНУС' },
            custom('Собери наклон', (d) => <SlopeFractionGame run={1} rise={-3} onDone={d} k />),
            custom('Построй сам', (d) => <PickSlopeGame onDone={d} rounds={[
                { k: -4, base: [1, 5], prompt: 'Выбери точку:', goal: <>наклон <K /> = −4</>, ok: <><K /> = −4. Ух, понеслась</> },
                { k: -1, base: [1, 5], prompt: 'Теперь', goal: <>наклон <K /> = −1</>, ok: <><K /> = −1. Мягкий спуск</> },
            ]} />),
            { t: 'custom', plain: true, render: (d) => <SignPlate onDone={d} /> },
        ],
    },
    {
        title: 'Слабый наклон', next: 'Полклетки мне по силам', parts: [
            { t: 'custom', plain: true, keep: true, render: (d) => <Ready onDone={d}><div className={question}>Бывает слабый наклон</div></Ready> },
            kept(line('Давай найдём ', { m: 'k', c: SLOPE }, ':')),
            custom('Найди наклон', (d) => <SlopeQuest run={2} rise={1} onDone={d} />),
            custom('Собери наклон', (d) => <SlopeFractionGame run={2} rise={1} onDone={d} k />),
            line('Да, ', { m: 'k', c: SLOPE }, ' бывает меньше 1'),
            { t: 'pause', ms: 700 },
            line('Наклон вверх, но слабый'),
            sticker('/diff-catdogs/norm-3.webp'),
        ],
    },
    {
        title: 'Общая формула', next: 'А что такое b?', parts: [
            { t: 'say', text: 'У прямой есть общая формула' },
            { t: 'custom', plain: true, render: (d) => <FormulaTable onDone={d} /> },
            { t: 'ack', label: 'Понял, k — это наклон' },
            { t: 'say', text: 'Теперь найди сам' },
            choice([
                askK('$y = 3x - 7$', ['$3$', '$-7$', '$-3$'], '$3$', 'k = 3. Стоит прямо перед x'),
                askK('$y = -\\dfrac{1}{8}x + 2$', ['$-\\dfrac{1}{8}$', '$\\dfrac{1}{8}$', '$2$'], '$-\\dfrac{1}{8}$', 'Дробь с минусом тоже k'),
                askK('$y = x - \\dfrac{1}{2}$', ['$1$', '$-\\dfrac{1}{2}$', '$0$'], '$1$', 'k = 1. Единичка-невидимка поймана'),
            ]),
        ],
    },
    {
        title: 'b на графике', next: 'Понял, b — это где пересекаем ось y', parts: [
            custom('Где b', (d) => <ShowB onDone={d} />),
        ],
    },
    {
        title: 'Читаем b', next: 'Рулю прямыми', parts: [
            { t: 'say', text: 'Найди b на графике' },
            choice([
                bRound(1, 2, [2, -2, 1]),
                bRound(-1, -1, [-1, 1, 0]),
            ]),
            { t: 'say', text: 'Теперь покрутим b' },
            custom('Двигай', (d) => <MoveGame onDone={d} />),
        ],
    },
    {
        title: 'Читаем прямую', next: 'Читаю прямые как мемы', parts: [
            { t: 'say', text: 'Всё вместе: b и k' },
            sticker('/diff-catdogs/hard-12.webp'),
            custom('Читаем прямую', (d) => <BuildEq onDone={d} />),
            clipPart('cillian-oppenheimer'),
        ],
    },
]

// Второй урок (t_lesson 540): задачи ЕГЭ №11 про прямую
const egeScenes: Scene[] = [
    {
        title: 'Задача ЕГЭ', next: 'Значит, будем считать', parts: [
            { t: 'say', text: 'А теперь босс из ЕГЭ' },
            { t: 'ege', num: 11, text: TASK_1.text },
            { t: 'custom', plain: true, render: (d) => <Ready onDone={d}><TaskFig task={TASK_1} names /></Ready> },
            { t: 'say', text: 'Где тут b? Между клетками' },
            sticker('/diff-catdogs/hard-3.webp'),
        ],
    },
    {
        title: 'Способ 1: система', next: 'Понял, а чит-код есть?', parts: [
            { t: 'say', text: 'Две точки — два уравнения' },
            custom('Система', (d) => <SystemDemo onDone={d} />),
            { t: 'say', text: 'Работает всегда. Но долго' },
        ],
    },
    {
        title: 'Чит-код: наклон', next: 'Чит-код установлен', parts: [
            { t: 'say', text: 'Наклон виден по клеткам' },
            custom('Решаем f(−5)', (d) => <LineTask task={TASK_1} steps={STEPS_1} answer="−10" ok="Та же 1,75, но без системы" n={1} total={3} onDone={d} />),
            { t: 'remember', title: 'ЧИТ-КОД', lines: ['1. Наклон: вверх делить на вправо', '2. Подставь точку: найдёшь b', '3. Подставь то, что спрашивают'] },
            clipPart('saltbae'),
        ],
    },
    {
        title: 'Теперь сам', next: 'Минус на минус дружу', parts: [
            { t: 'say', text: 'Теперь горка вниз' },
            custom('Решаем f(−16)', (d) => <LineTask task={TASK_2} steps={STEPS_2} answer="14,5" ok="Чисто сделано" n={2} total={3} onDone={d} />),
            clipPart('johnson'),
        ],
    },
    {
        title: 'Найди x', next: 'ЕГЭ не такой страшный', parts: [
            { t: 'say', text: 'Бывает наоборот: ищут x' },
            custom('Найди x', (d) => <LineTask task={TASK_3} steps={STEPS_3} answer="8" ok="x или y: подставляй то, что дали" n={3} total={3} onDone={d} />),
            clipPart('dicaprio-django'),
        ],
    },
]

// ===== Проверим себя =====
const Fig = ({ lines }: { lines: Ln[] }) => <Axes lines={lines} max={230} />
const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial => ({ tag: 'Прямая', hideTag: true, text, options, answer, hint, figure, noHint: true })
const TwoLines = () => (
    <Axes>{({ X, Y }) => (
        <>
            <motion.path d={`M ${X(-2)} ${Y(-1)} L ${X(3)} ${Y(1.5)}`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
            <motion.path d={`M ${X(-1)} ${Y(-3)} L ${X(1)} ${Y(3)}`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
            <Label x={X(2.4)} y={Y(1.9)} text="A" color={GOLD} anchor="middle" />
            <Label x={X(1.45)} y={Y(3)} text="B" color={GOLD} anchor="middle" />
        </>
    )}</Axes>
)

export const LINE_LESSON: SceneLesson = {
    question: 'y = kx + b',
    mascot: 'Прямая',
    last: 'Прямые мои',
    scenes,
    trials: [
        T('Какая это прямая?', [tex(2, 1), tex(-2, 1), tex(1, 2)], tex(2, 1), 'Сначала b на оси y, потом шаг вправо', <Fig lines={[{ k: 2, b: 1 }]} />),
        T('А тут какая прямая?', [tex(-1, 2), tex(1, 2), tex(2, -1)], tex(-1, 2), 'Горка вниз — перед x минус', <Fig lines={[{ k: -1, b: 2 }]} />),
        T('Какая прямая идёт вниз?', ['$y = -4x + 9$', '$y = 4x - 9$', '$y = x - 1$'], '$y = -4x + 9$', 'Смотри на число перед x'),
        T('Чему равно b: $y = 5x + 3$?', ['$3$', '$5$', '$-3$'], '$3$', 'b стоит без x'),
        T('Какая прямая круче?', ['B', 'A', 'Равны'], 'B', 'За один шаг вправо кто поднялся выше?', <TwoLines />),
        T('Прямая ровная, как мотивация в понедельник. Наклон?', ['$0$', '$1$', '$-1$', 'Ложусь рядом'], '$0$', 'Ни вверх, ни вниз'),
        T('Горка вниз, а у тебя в ответе плюс. Что делаем?', ['Ставим минус', 'Плачем в подушку', 'Переворачиваем телефон', 'Пишем прямой в личку'], 'Ставим минус', 'Вниз — значит минус', <Fig lines={[{ k: -2, b: 1 }]} />),
        T('Запиши эту прямую', [tex(0.5, -1), tex(2, -1), tex(0.5, 1)], tex(0.5, -1), 'Вправо 2, вверх 1. Это половинка', <Fig lines={[{ k: 0.5, b: -1 }]} />),
        { tag: 'Десерт', hideTag: true, text: 'Твоя прямая после этого урока?', options: ['Только вверх, к 100 баллам', 'Уже на 80, дальше растём', 'Прямо в вуз без поворотов', 'Вниз, но на диван'], answer: 'Только вверх, к 100 баллам', hint: '', allCorrect: true, noHint: true },
    ],
}

export const LINE_EGE_LESSON: SceneLesson = {
    question: 'Прямая в ЕГЭ №11',
    mascot: 'Прямая',
    last: 'Задачи по прямой мои',
    scenes: egeScenes,
    trials: [
        T('Чему равно k?', ['$0{,}375$', '$-0{,}375$', '$\\dfrac{8}{3}$'], '$0{,}375$', 'Вверх 3, вправо 8. Раздели', <TaskFig task={TRIAL_F12} max={230} />),
        T('ЕГЭ: найдите f(12)', ['$4$', '$5$', '$2$'], '$4$', 'Вверх 3 на 8 вправо. Потом подставь точку', <TaskFig task={TRIAL_F12} max={230} />),
        T('$f(x) = 2x + 3$. При каком x будет $f(x) = 11$?', ['$4$', '$25$', '$7$'], '$4$', 'Убери 3, потом раздели на 2'),
        T('ЕГЭ: найдите f(−9)', ['$-10{,}5$', '$-11{,}5$', '$-9{,}5$'], '$-10{,}5$', 'f(x) = 1,25x + 0,75', <TaskFig task={TRIAL_F9} max={230} />),
        T('b вышло дробным и некрасивым. Что делаем?', ['Считаем дальше, так можно', 'Плачем в тетрадь', 'Стираем всю задачу', 'Делаем вид, что это целое'], 'Считаем дальше, так можно', 'Дроби тоже люди'),
        { tag: 'Десерт', hideTag: true, text: 'Увидишь прямую на ЕГЭ. Твоя реакция?', options: ['Изи балл, забираю', 'Уже считаю клетки', 'Подмигну ей как старой знакомой', 'Сделаю вид, что мы не знакомы'], answer: 'Изи балл, забираю', hint: '', allCorrect: true, noHint: true },
    ],
}
