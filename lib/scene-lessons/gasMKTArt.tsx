'use client'

// Рисунки и мини-сцены урока «Уравнение Менделеева-Клапейрона» (gasMKT.tsx): баллон с молекулами, доска PV = νRT,
// чашка с сахаром, ложка. Одна величина — один цвет во всём уроке (C ниже), буквы выделены маркером.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { Typewriter } from '@/components/geometry/Typewriter'
import { Nu } from '@/components/geometry/formula-reveal'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import { Note, shuffleOptions } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { cn } from '@/lib/utils'

export const C = {
    V: GGEGE_PALETTE.blue.button,
    P: GGEGE_PALETTE.purple.button,
    T: GGEGE_PALETTE.orange.button,
    nu: GGEGE_PALETTE.green.button,
    R: GGEGE_PALETTE.teal.button,
} as const
export type Sym = keyof typeof C
const TEX: Record<Sym, string> = { V: 'V', P: 'P', T: 'T', nu: '\\nu', R: 'R' }
const DARK = '#10181C'
const INK = '#F2F7FB'
const ARROW = '#F2C35B'
const POP = { type: 'spring' as const, stiffness: 340, damping: 13 }
const FONT = 'var(--font-nunito), sans-serif'

// Буква величины на своём маркере
export const Letter = ({ s, className }: { s: Sym; className?: string }) => (
    <motion.span className={cn('inline-block rounded-[3px] px-[5px] leading-tight', className)} style={{ background: C[s], color: DARK }}
        initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>
        {s === 'nu' ? <span className="inline-flex h-[1.25em] items-center"><Nu /></span> : <MathText>{`$${TEX[s]}$`}</MathText>}
    </motion.span>
)

// Кнопка внутри сцены
export const Btn = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)}
            onClick={() => { playJustClick(); onClick() }}>{label}</button>
    </motion.div>
)

// ===== Молекулы: летают внутри прямоугольника, отскакивают; в дырку справа могут улететь =====
type Box = { x: number; y: number; w: number; h: number }
const seed = (i: number) => { const a = i * 2.39996 + 0.7; return { fx: (i * 0.618 + 0.13) % 1, fy: (i * 0.414 + 0.31) % 1, vx: Math.cos(a), vy: Math.sin(a) } }
const Molecules = ({ box, count, speed, hole, flash }: { box: Box; count: number; speed: number; hole?: { y: number; h: number }; flash?: boolean }) => {
    const ref = useRef<SVGGElement>(null)
    const flashRef = useRef<SVGCircleElement>(null)
    const R = 6
    useEffect(() => {
        const g = ref.current
        if (!g) return
        const ms = Array.from({ length: count }, (_, i) => {
            const s = seed(i)
            return { x: box.x + R + s.fx * (box.w - 2 * R), y: box.y + R + s.fy * (box.h - 2 * R), vx: s.vx, vy: s.vy, out: false }
        })
        let visible = true, raf = 0, last = 0, escaped = 0, lastFlash = 0
        const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting })
        io.observe(g)
        const tick = (now: number) => {
            raf = requestAnimationFrame(tick)
            const dt = Math.min(0.04, (now - (last || now)) / 1000)
            last = now
            if (!visible) return
            ms.forEach((m, i) => {
                const el = g.children[i] as SVGCircleElement
                m.x += m.vx * speed * dt; m.y += m.vy * speed * dt
                let hit = false
                if (m.out) { if (m.x > box.x + box.w + 90) el.style.opacity = '0' }
                else {
                    if (m.x < box.x + R) { m.x = box.x + R; m.vx = Math.abs(m.vx); hit = true }
                    if (m.x > box.x + box.w - R) {
                        // улетает только половина молекул
                        if (hole && m.y > hole.y && m.y < hole.y + hole.h && escaped < Math.floor(count / 2)) { m.out = true; escaped++; m.vy *= 0.25; m.vx = Math.max(0.8, m.vx) }
                        else { m.x = box.x + box.w - R; m.vx = -Math.abs(m.vx); hit = true }
                    }
                    if (m.y < box.y + R) { m.y = box.y + R; m.vy = Math.abs(m.vy); hit = true }
                    if (m.y > box.y + box.h - R) { m.y = box.y + box.h - R; m.vy = -Math.abs(m.vy); hit = true }
                    // чтобы молекулы нашли дырку, изредка направляем одну к ней
                    if (hole && hit && escaped < Math.floor(count / 2) && i % 2 === 0) {
                        const dx = box.x + box.w - m.x, dy = hole.y + hole.h / 2 - m.y, d = Math.hypot(dx, dy) || 1
                        m.vx = dx / d; m.vy = dy / d
                    }
                }
                el.setAttribute('cx', m.x.toFixed(1)); el.setAttribute('cy', m.y.toFixed(1))
                if (hit && flash && flashRef.current && now - lastFlash > 260) {
                    lastFlash = now
                    flashRef.current.setAttribute('cx', m.x.toFixed(1)); flashRef.current.setAttribute('cy', m.y.toFixed(1))
                    flashRef.current.animate?.([{ opacity: 0.9 }, { opacity: 0 }], { duration: 250 })
                }
            })
        }
        raf = requestAnimationFrame(tick)
        return () => { cancelAnimationFrame(raf); io.disconnect() }
    }, [count, speed, flash, box.x, box.y, box.w, box.h, hole?.y, hole?.h])
    return (
        <>
            <g ref={ref}>
                {Array.from({ length: count }, (_, i) => {
                    const s = seed(i)
                    return <circle key={i} cx={box.x + R + s.fx * (box.w - 2 * R)} cy={box.y + R + s.fy * (box.h - 2 * R)} r={R} fill="#9FE3FF" />
                })}
            </g>
            <circle ref={flashRef} r={11} fill="none" stroke={ARROW} strokeWidth={3} opacity={0} />
        </>
    )
}

// ===== Баллон =====
// Картинка public/gas-balloon.webp (растянута в ширину только ровной полосой). glass — «стеклянный»: видно молекулы.
// x, y, w, h — вся картинка с горлышком и ножками; корпус занимает по высоте от 12% до 94%.
const Balloon = ({ x, y, w, h, glass }: { x: number; y: number; w: number; h: number; glass: boolean }) => (
    <motion.image href="/gas-balloon.webp" x={x} y={y} width={w} height={h} preserveAspectRatio="none"
        initial={false} animate={{ opacity: glass ? 0.22 : 1 }} transition={{ duration: 1.1 }} />
)

// stage: 0 целый баллон; 1 стрелка и V; 2 стенки прозрачные, внутри молекулы; 3 удары о стенку и лупа;
// 4 давление P; 5 температура T.
const TANK: Box = { x: 24, y: 66, w: 166, h: 137 }
const VLabel = ({ x, y, s, on }: { x: number; y: number; s: Sym; on: boolean }) => (
    <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: on ? 1 : 0.35 }} transition={POP}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={x - 17} y={y - 19} width={34} height={36} rx={5} fill={C[s]} />
        <text x={x} y={y + 8} textAnchor="middle" fontSize={25} fontStyle="italic" fontWeight={900} fill={DARK} fontFamily="KaTeX_Math, serif">{s}</text>
    </motion.g>
)
const Pointer = ({ x1, y1, x2, y2, color }: { x1: number; y1: number; x2: number; y2: number; color: string }) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const p = (s: number) => `${x2 - Math.cos(a) * 12 + Math.sin(a) * 7 * s},${y2 - Math.sin(a) * 12 - Math.cos(a) * 7 * s}`
    return (
        <g>
            <motion.path d={`M${x1},${y1} L${x2 - Math.cos(a) * 9},${y2 - Math.sin(a) * 9}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45 }} />
            <motion.polygon points={`${x2},${y2} ${p(1)} ${p(-1)}`} fill={color} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} />
        </g>
    )
}
// Лупа: в газе всё хаотично, поэтому молекула прилетает к стенке под разными углами и отскакивает так же
// (угол падения равен углу отражения). Стенка толкается вправо в момент каждого удара.
const HITS = [
    { from: [232, 110], to: [232, 50] },     // снизу вверх
    { from: [232, 50], to: [232, 110] },     // сверху вниз
    { from: [222, 80], to: [222, 80] },      // прямо
] as const
const WALL = [276, 80] as const
const WallHits = () => {
    const [k, setK] = useState(0)
    const { from, to } = HITS[k % HITS.length]
    useEffect(() => { const t = setTimeout(() => setK((v) => v + 1), 1400); return () => clearTimeout(t) }, [k])
    return (
        <g key={k}>
            <motion.path d={`M${from[0]},${from[1]} L${WALL[0]},${WALL[1]} L${to[0]},${to[1]}`} fill="none" stroke="#9FE3FF" strokeWidth={2} strokeDasharray="3 6" opacity={0.45}
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'linear' }} />
            <motion.g initial={{ x: from[0], y: from[1] }} animate={{ x: [from[0], WALL[0], to[0]], y: [from[1], WALL[1], to[1]] }}
                transition={{ duration: 1.2, times: [0, 0.5, 1], ease: 'linear' }}>
                <circle r={12} fill="#9FE3FF" />
            </motion.g>
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0], x: [0, 0, 8, 10] }} transition={{ duration: 1.2, times: [0, 0.48, 0.64, 1] }}>
                <path d="M298 80 H312 M306 73 L314 80 L306 87" fill="none" stroke={C.P} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
        </g>
    )
}
// Ассоциативная картинка уравнения МДК: прозрачный баллон с молекулами
export const GasPicture = () => (
    <svg viewBox="0 0 150 128" className="h-auto w-full" style={{ maxWidth: 132 }} aria-hidden>
        <Balloon x={12} y={2} w={126} h={124} glass />
        <rect x={14} y={17} width={122} height={102} rx={17} fill="none" stroke="#C9D6DE" strokeWidth={3.5} />
        <Molecules box={PICTURE_BOX} count={10} speed={60} flash />
    </svg>
)
const PICTURE_BOX: Box = { x: 17, y: 20, w: 116, h: 96 }

export const Tank = ({ stage }: { stage: number }) => {
    const open = stage >= 2
    return (
        <svg viewBox="0 0 330 222" className="w-full h-auto" style={{ maxWidth: 420 }}>
            <Balloon x={15} y={38} w={184} h={180} glass={open} />
            <motion.rect x={18} y={60} width={178} height={148} rx={23} fill="none" stroke="#C9D6DE" strokeWidth={5}
                initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 1.1 }} />
            {open && <Molecules box={TANK} count={14} speed={stage >= 5 ? 95 : 65} flash={stage >= 3} />}

            {stage >= 1 && (
                <g>
                    {stage === 1 && <Pointer x1={258} y1={120} x2={170} y2={120} color={C.V} />}
                    <VLabel x={stage === 1 ? 278 : 44} y={stage === 1 ? 120 : 20} s="V" on={stage === 1} />
                </g>
            )}

            {/* лупа у стенки: молекула бьёт и толкает стенку */}
            {(stage === 3 || stage === 4) && (
                <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} style={{ transformOrigin: '196px 80px' }}>
                    <circle cx={196} cy={80} r={11} fill="none" stroke={ARROW} strokeWidth={2.5} />
                    <path d="M200 70 L262 22 M202 90 L262 138" stroke={ARROW} strokeWidth={1.5} />
                    <circle cx={265} cy={80} r={58} fill="#1F2C32" stroke={ARROW} strokeWidth={3} />
                    <rect x={288} y={38} width={8} height={84} rx={3} fill="#C9D6DE" />
                    <WallHits />
                </motion.g>
            )}
            {stage >= 4 && <VLabel x={stage === 4 ? 265 : 108} y={stage === 4 ? 172 : 20} s="P" on={stage === 4} />}

            {stage >= 5 && (
                <g>
                    <Pointer x1={262} y1={118} x2={182} y2={118} color={C.T} />
                    <VLabel x={282} y={118} s="T" on />
                </g>
            )}
        </svg>
    )
}

// Карточка буквы: [V] объём · измеряется в [м³]
export const LetterCard = ({ s, name, unit, note }: { s: Sym; name: string; unit: string; note?: string }) => (
    <motion.div className="w-full flex items-center justify-center gap-4 rounded-2xl border-2 px-4 py-2" style={{ borderColor: C[s], backgroundColor: '#161F23' }}
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: 0.5 }}>
        <Letter s={s} className="text-4xl" />
        <div className="text-left">
            <div className="text-xl font-black text-[#F2F7FB]">{name}</div>
            <div className="text-base font-bold text-[#9AA7B0]">{note ?? 'измеряется в'} <span className="text-xl font-black text-[#F2F7FB]"><MathText>{unit}</MathText></span></div>
        </div>
    </motion.div>
)

// ===== Короткая история по шагам: строка печатается → элемент → кнопка «Понял…». Всё на одном месте. =====
export type StoryStep = { at: number; text?: string; body?: React.ReactNode; btn?: string; ms?: number }
export const Story = ({ steps, fig, onDone }: { steps: StoryStep[]; fig: (at: number) => React.ReactNode; onDone: () => void }) => {
    const [i, setI] = useState(0)
    const [typed, setTyped] = useState(false)
    const [ready, setReady] = useState(false)
    const step = steps[i]
    const shown = typed || !step.text
    const last = i === steps.length - 1
    useEffect(() => {
        if (!shown) return
        const t = setTimeout(() => {
            if (last) onDone()
            else if (step.btn) setReady(true)
            else { setTyped(false); setI(i + 1) }
        }, step.ms ?? 1100)
        return () => clearTimeout(t)
    }, [shown, i]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {fig(step.at)}
            {step.text && (
                <div key={i} className="w-full text-center text-xl font-black text-[#F2F7FB]">
                    <Typewriter text={step.text} onDone={() => setTyped(true)} />
                </div>
            )}
            {shown && step.body && <div key={`b${i}`} className="w-full flex justify-center">{step.body}</div>}
            {ready && step.btn && !last && <Btn label={step.btn} onClick={() => { setReady(false); setTyped(false); setI(i + 1) }} />}
        </div>
    )
}

// ===== Доска PV = νRT =====
export type Mark = 'flat' | { up: boolean; n: string }
export type BoardState = { marks?: Partial<Record<Sym, Mark>>; left?: Mark | 'box'; right?: Mark | 'box' }
export const up = (n: string): Mark => ({ up: true, n })
export const down = (n: string): Mark => ({ up: false, n })

const MarkView = ({ m }: { m: Mark }) => m === 'flat'
    ? <motion.span className="block h-[5px] w-8 rounded-full" style={{ background: ARROW }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} />
    : (
        <motion.span className="flex items-center gap-0.5 text-2xl font-black leading-none" style={{ color: INK }}
            initial={{ y: m.up ? 14 : -14, scale: 2, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={POP}>
            <svg width="14" height="26" viewBox="0 0 14 26" aria-hidden style={{ transform: m.up ? undefined : 'scaleY(-1)' }}>
                <path d="M7 24V3M2 9L7 3L12 9" fill="none" stroke={ARROW} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {m.n}
        </motion.span>
    )

export const Board = ({ state = {}, focus, under }: { state?: BoardState; focus?: Sym[]; under?: Partial<Record<Sym, React.ReactNode>> }) => {
    const cell = (s: Sym) => (
        <div key={s} className="flex w-12 flex-col items-center transition-opacity duration-500" style={{ opacity: focus && !focus.includes(s) ? 0.28 : 1 }}>
            <Letter s={s} className="text-4xl" />
            <div className="flex h-9 items-center justify-center">
                {state.marks?.[s] && <MarkView m={state.marks[s]!} />}
                {under?.[s]}
            </div>
        </div>
    )
    const group = (g: Mark | 'box' | undefined, syms: Sym[]) => (
        <div className="flex flex-col items-center">
            <div className="flex h-8 items-end justify-center">{g && g !== 'box' && <MarkView m={g} />}</div>
            <div className="flex gap-1 rounded-2xl border-[3px] px-1 pt-2 transition-colors" style={{ borderColor: g ? ARROW : 'transparent' }}>{syms.map(cell)}</div>
        </div>
    )
    return (
        <div className="flex w-full items-start justify-center gap-1">
            {group(state.left, ['P', 'V'])}
            <div className="pt-10 text-3xl font-black text-[#F2F7FB]">=</div>
            {group(state.right, ['nu', 'R', 'T'])}
        </div>
    )
}

// ===== Задача: карточка условия → доска МДК, ученик сам ставит прочерки и стрелки =====
export type SolveStep = {
    line: string
    hi?: string                 // какой кусок {{ключ|…}} условия подсветить
    set?: BoardState            // что появляется на доске сразу
    focus?: Sym[]
    ask?: { options: string[]; correct: string; hint: string; after?: BoardState }
    btn?: string
}
const merge = (a: BoardState, b?: BoardState): BoardState => (b ? { ...a, ...b, marks: { ...a.marks, ...b.marks } } : a)

const Options = ({ options, correct, hint, onRight }: { options: string[]; correct: string; hint: string; onRight: () => void }) => {
    const [order, setOrder] = useState<string[] | null>(null)
    const [wrong, setWrong] = useState<string[]>([])
    const [done, setDone] = useState(false)
    useEffect(() => { setOrder(shuffleOptions(options, correct)) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    if (!order) return null
    return (
        <>
            <div className="drop-in-options grid w-full grid-cols-3 gap-2">
                {order.map((o) => (
                    <button key={o} type="button" disabled={done || wrong.includes(o)}
                        onClick={() => {
                            if (o === correct) { setDone(true); showAnswerMeme(true); onRight() }
                            else { setWrong((w) => [...w, o]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
                        }}
                        className={cn('min-h-[60px] rounded-xl border-2 border-b-4 px-1 text-2xl font-black transition-colors',
                            done && o === correct ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]'
                                : wrong.includes(o) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]'
                                    : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]')}>
                        <MathText>{o}</MathText>
                    </button>
                ))}
            </div>
            {!done && wrong.length > 0 && <Note ok={false}>{hint}</Note>}
        </>
    )
}

export const Solve = ({ task, steps, figure, onDone }: { task: string; steps: SolveStep[]; figure?: React.ReactNode; onDone: () => void }) => {
    const [i, setI] = useState(-1)                  // -1 — читаем условие
    const [typed, setTyped] = useState(false)
    const [answered, setAnswered] = useState(false)
    const [ready, setReady] = useState(false)
    const step = i >= 0 ? steps[i] : null
    const last = i === steps.length - 1
    let board: BoardState = {}
    for (let k = 0; k <= i; k++) {
        board = merge(board, steps[k].set)
        if (k < i || answered) board = merge(board, steps[k].ask?.after)
    }
    const next = () => { setI(i + 1); setTyped(false); setAnswered(false); setReady(false) }
    const settled = !!step && typed && (!step.ask || answered)
    useEffect(() => {
        if (!settled || !step) return
        const t = setTimeout(() => {
            if (last) onDone()
            else if (step.btn) setReady(true)
            else next()
        }, 1000)
        return () => clearTimeout(t)
    }, [settled]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {i < 0 && figure}
            <EgeTaskCard text={task} typed focus={step?.hi ?? null} onTyped={() => setReady(true)} />
            {i < 0 && ready && <Btn label="Решаем через МДК" onClick={next} />}
            {step && (
                <>
                    <Board state={board} focus={step.focus} />
                    <div key={i} className="w-full text-center text-xl font-black text-[#F2F7FB]">
                        <Typewriter text={step.line} onDone={() => setTyped(true)} />
                    </div>
                    {typed && step.ask && !ready && <Options key={`o${i}`} {...step.ask} onRight={() => setAnswered(true)} />}
                    {ready && step.btn && !last && <Btn label={step.btn} onClick={next} />}
                </>
            )}
        </div>
    )
}

// ===== Баллон с дыркой =====
const HOLE = { y: 68, h: 46 }
const HOLE_BOX: Box = { x: 40, y: 27, w: 180, h: 126 }
export const HoleTank = () => (
    <svg viewBox="0 0 330 168" className="w-full h-auto" style={{ maxWidth: 330 }}>
        <Balloon x={33} y={4} w={194} h={162} glass />
        {/* стенка с разрывом справа */}
        <rect x={218} y={HOLE.y} width={14} height={HOLE.h} fill="#161F23" />
        <path d={`M224 ${HOLE.y} V46 Q224 23 201 23 H59 Q36 23 36 46 V134 Q36 157 59 157 H201 Q224 157 224 134 V${HOLE.y + HOLE.h}`}
            fill="none" stroke="#C9D6DE" strokeWidth={5} strokeLinecap="round" />
        <Molecules box={HOLE_BOX} count={14} speed={80} hole={HOLE} />
        <text x={276} y={HOLE.y - 8} textAnchor="middle" fontSize={17} fontWeight={900} fill={ARROW} fontFamily={FONT}>дырка</text>
    </svg>
)

// ===== Чай или кофе, ложки сахара =====
const SUGAR = [1, 2, 3, 4]
const Spoon = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
    <g transform={`translate(${x},${y}) scale(${size})`}>
        <rect x={16} y={-4} width={48} height={8} rx={4} fill="#C9D6DE" />
        <ellipse cx={0} cy={0} rx={22} ry={15} fill="#C9D6DE" />
        <path d="M-16 -2 Q0 -22 16 -2 Q0 6 -16 -2Z" fill="#FFFFFF" />
    </g>
)
const Cup = ({ tea, spoons }: { tea: boolean | null; spoons: number }) => (
    <svg viewBox="0 0 300 170" className="w-full h-auto" style={{ maxWidth: 300 }}>
        {Array.from({ length: spoons }, (_, i) => (
            <motion.g key={i} initial={{ x: 0, y: -40, opacity: 0 }} animate={{ x: 0, y: [-40, 0, 46], opacity: [0, 1, 0] }}
                transition={{ duration: 1, delay: i * 0.55, times: [0, 0.45, 1] }}>
                <Spoon x={130} y={44} size={0.9} />
            </motion.g>
        ))}
        <path d="M84 70 H206 L194 148 Q192 158 180 158 H110 Q98 158 96 148 Z" fill="#E8EEF2" />
        <path d="M206 86 Q242 88 232 112 Q224 128 198 126" fill="none" stroke="#E8EEF2" strokeWidth={11} strokeLinecap="round" />
        <ellipse cx={145} cy={70} rx={61} ry={11} fill={tea === null ? '#5B666D' : tea ? '#C9782E' : '#5A3620'} stroke="#E8EEF2" strokeWidth={5} />
    </svg>
)
const BigBtn = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" onClick={() => { playJustClick(); onClick() }}
        className="min-h-[64px] rounded-xl border-2 border-b-4 active:border-b-2 border-[#3A464E] bg-[#161F23] text-2xl font-black text-[#F2F7FB] hover:border-[#4A90D9]">{children}</button>
)
export const SugarGame = ({ onDone }: { onDone: () => void }) => {
    const [tea, setTea] = useState<boolean | null>(null)
    const [n, setN] = useState<number | null>(null)
    const [beat, setBeat] = useState(0)
    useEffect(() => {
        if (n === null) return
        const wait = n * 550 + 800
        const a = setTimeout(() => setBeat(1), wait)
        const b = setTimeout(() => setBeat(2), wait + 2200)
        const c = setTimeout(onDone, wait + 4000)
        return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
    }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
    const word = n === 1 ? 'ложка' : 'ложки'
    const ask = tea === null ? 'Что предпочитаешь?' : n === null ? 'Сколько ложек сахара?' : null
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <Cup tea={tea} spoons={n ?? 0} />
            {ask && <div key={ask} className="w-full text-center text-2xl font-black text-[#F2F7FB]"><Typewriter text={ask} /></div>}
            {tea === null && (
                <div className="drop-in-options grid w-full grid-cols-2 gap-3">
                    <BigBtn onClick={() => setTea(true)}>Чай</BigBtn>
                    <BigBtn onClick={() => setTea(false)}>Кофе</BigBtn>
                </div>
            )}
            {tea !== null && n === null && (
                <div className="drop-in-options grid w-full grid-cols-4 gap-2">
                    {SUGAR.map((k) => <BigBtn key={k} onClick={() => setN(k)}>{k}</BigBtn>)}
                </div>
            )}
            {n !== null && beat >= 1 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: beat >= 2 ? 0.35 : 1 }} className="text-center text-lg font-black text-[#F2F7FB]">
                    Ты сказал «{n} {word}»,<br />а не «3 752 000 крупинок»
                </motion.div>
            )}
            {beat >= 2 && (
                <motion.div className="flex flex-col items-center gap-1" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>
                    <div className="flex items-center gap-2 text-4xl font-black text-[#F2F7FB]"><Letter s="nu" /> = {n}</div>
                    <div className="text-center text-lg font-black text-[#F2F7FB]">порции вещества<br />порция — это моль</div>
                </motion.div>
            )}
        </div>
    )
}

// Ложка крупным планом: песчинки-частицы внутри
export const BigSpoon = () => (
    <svg viewBox="0 0 300 150" className="w-full h-auto" style={{ maxWidth: 320 }}>
        <rect x={180} y={84} width={112} height={18} rx={9} fill="#C9D6DE" />
        <ellipse cx={110} cy={94} rx={92} ry={44} fill="#C9D6DE" />
        <ellipse cx={110} cy={90} rx={80} ry={34} fill="#8E9BA3" />
        {Array.from({ length: 170 }, (_, i) => {
            const r = Math.sqrt((i + 0.5) / 170), a = i * 2.39996
            const x = 110 + Math.cos(a) * r * 74
            const y = 86 + Math.sin(a) * r * 28 - (1 - r * r) * 30
            return (
                <motion.circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={3.6} fill="#FFFFFF" stroke="#B9C6CE" strokeWidth={0.6}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.006 }} />
            )
        })}
    </svg>
)

export const Spoons = ({ n }: { n: number }) => (
    <svg viewBox={`0 0 ${n * 96} 46`} className="mx-auto w-full h-auto" style={{ maxWidth: n * 68 }}>
        {Array.from({ length: n }, (_, i) => <Spoon key={i} x={i * 96 + 24} y={28} />)}
    </svg>
)
