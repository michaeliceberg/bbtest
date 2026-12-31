'use client'

// Общий «стенд» уроков про параметр (ЕГЭ №18): ползунок a, график меняется вживую, цели «сделай так, чтобы…».
// Параметр — всегда фиолетовый маркер (роль «ищем»), подвижная линия — тоже фиолетовая, неподвижная кривая — белая.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pointer } from 'lucide-react'
import { Note } from '@/components/geometry/scene-engine'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { bounce, DARK, FONT, GOLD, HandUnderline } from '@/components/geometry/plot-kit'
import { playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { Axes, Point, type Cv, type Win } from './line'

export const PARAM = GGEGE_PALETTE.purple.button
export const HIT = GGEGE_PALETTE.green.button
export const num = (n: number) => String(n).replace('-', '−').replace('.', ',')

// Подвижная линия y = kx + b, обрезанная по окну
const clipLine = (k: number, b: number, win: Win): [number, number, number, number] | null => {
    let xa = win.x[0], xb = win.x[1]
    if (k !== 0) {
        const t1 = (win.y[0] - b) / k, t2 = (win.y[1] - b) / k
        xa = Math.max(xa, Math.min(t1, t2)); xb = Math.min(xb, Math.max(t1, t2))
    } else if (b < win.y[0] || b > win.y[1]) return null
    if (xa > xb) return null
    return [xa, k * xa + b, xb, k * xb + b]
}

// whole: параметр тянется плавно (шаг 0,1), а подпрыгивает только на целых значениях
export const ParamChip = ({ v, whole }: { v: number; whole?: boolean }) => {
    const calm = whole && !Number.isInteger(v)
    return (
        <motion.span key={calm ? 'between' : v} className="inline-block rounded-[3px] px-[8px] tabular-nums" style={{ background: PARAM, color: DARK }}
            initial={calm ? false : { scale: 1.9, y: -14 }} animate={{ scale: 1, y: 0 }} transition={bounce}>{num(v)}</motion.span>
    )
}

// Сама буква-параметр: такая же фиолетовая плашка, чтобы связать «a» в уравнении и её значение
export const ParamLetter = () => <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: DARK }}>a</span>

// Бегунок параметра a, как в Desmos: дорожка с делениями и числами, текущее число на шкале подпрыгивает.
const KNOB = 26
const ParamScale = ({ range, step, value, onChange, locked, draw, marks = true, hint, onHintEnd }: { range: [number, number]; step: number; value: number; onChange: (v: number) => void; locked: boolean; draw?: boolean; marks?: boolean; hint?: boolean; onHintEnd?: () => void }) => {
    // деления и числа только целые, бегунок ходит с шагом step
    const ticks = Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i)
    const at = (v: number) => {
        const p = (v - range[0]) / (range[1] - range[0])
        return `calc(${p * 100}% + ${(0.5 - p) * KNOB}px)`
    }
    return (
        <div className="relative w-full pr-[34px]">
            {/* дорожка со стрелкой выходит правее последнего числа: это ось a */}
            <motion.div className="absolute left-0 right-0 top-[16px] h-[3px] origin-left" initial={{ scaleX: draw ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7 }}>
                <div className="absolute left-0 right-[6px] h-full rounded-full bg-[#8B98A1]" />
                <div className="absolute right-0 top-1/2 -mt-[6px] h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-[#8B98A1]" />
            </motion.div>
            <span className="absolute right-[2px] top-[22px] text-xl font-black italic" style={{ color: PARAM }}>a</span>
            <div className="relative h-[66px] w-full">
                {ticks.map((t, i) => (
                    <motion.div key={t} className="absolute top-[11px] -ml-[18px] flex w-[36px] flex-col items-center gap-3" style={{ left: at(t) }}
                        initial={draw === undefined ? false : { opacity: 0, y: -8 }} animate={marks ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }} transition={{ delay: i * 0.09 }}>
                        <span className="h-[13px] w-[2px] rounded-full bg-[#8B98A1]" />
                        {t === value
                            ? <span className="relative z-10 rounded-[4px] px-[7px] text-xl font-black leading-7" style={{ background: PARAM, color: DARK }}>{num(t)}</span>
                            : <span className="text-lg font-black leading-7 text-[#D5DEE4]">{num(t)}</span>}
                    </motion.div>
                ))}
                <div className="absolute top-[4px] -ml-[13px] h-[26px] w-[26px] rounded-full border-[3px] border-[#10181C]" style={{ left: at(value), background: PARAM, opacity: marks ? 1 : 0, transition: `opacity .3s ${draw === undefined ? 0 : ticks.length * 0.09}s` }} />
                {/* бледная рука у бегунка: показывает, что его тянут влево-вправо, и сама исчезает */}
                {hint && (
                    <motion.div aria-hidden className="pointer-events-none absolute top-[22px] -ml-[17px] text-[#F2F7FB]" style={{ left: at(value) }}
                        initial={{ opacity: 0, x: 0 }} animate={{ opacity: [0, 0.55, 0.55, 0.55, 0.55, 0.55, 0], x: [0, -34, 34, -34, 34, 0, 0] }}
                        transition={{ duration: 4.6, delay: 0.5, ease: 'easeInOut' }} onAnimationComplete={onHintEnd}>
                        <Pointer size={44} strokeWidth={2.2} />
                    </motion.div>
                )}
                <input type="range" aria-label="a" min={range[0]} max={range[1]} step={step} value={value} disabled={locked}
                    onChange={(e) => {
                        const v = Math.round(Number(e.target.value) * 10) / 10 || 0
                        onChange(v)
                        if (Number.isInteger(v)) playJustClick()
                    }}
                    className="absolute left-0 top-[-8px] h-[74px] w-full cursor-pointer appearance-none opacity-0 [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none" />
            </div>
        </div>
    )
}

// Число на оси y там, где её режет прямая: подпрыгивает при каждом новом значении
const YMark = ({ x, y, v }: { x: number; y: number; v: number }) => {
    const whole = Number.isInteger(v)
    const w = whole ? 46 : 64
    return (
        <motion.g key={whole ? v : 'between'} initial={whole ? { scale: 2.2 } : false} animate={{ scale: 1 }} transition={{ ...bounce, delay: 0.12 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={x - 10 - w} y={y - 21} width={w} height={42} rx={7} fill={PARAM} stroke={DARK} strokeWidth={3} />
            <text x={x - 10 - w / 2} y={y + 1} textAnchor="middle" dominantBaseline="central" fontSize={whole ? 32 : 28} fontWeight={900} fill={DARK} style={FONT}>{num(v)}</text>
        </motion.g>
    )
}

// Подпись сцены печатается по буквам; 'pause' — остановка, чтобы дочитать первую половину
export type Piece = string | 'pause' | { a: true } | { u: string }
const size = (p: Piece) => p === 'pause' ? 0 : typeof p === 'string' ? p.length : 'u' in p ? p.u.length : 1
const TypedCaption = ({ pieces, onDone }: { pieces: Piece[]; onDone: () => void }) => {
    const [n, setN] = useState(0)
    const total = pieces.reduce((sum, p) => sum + size(p), 0)
    const done = useRef(onDone)
    done.current = onDone
    useEffect(() => {
        if (n >= total) { done.current(); return }
        let at = 0, wait = 60
        for (const p of pieces) { if (p === 'pause' && at === n && n > 0) wait = 1300; at += size(p) }
        const t = setTimeout(() => setN(n + 1), wait)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    // ненапечатанное уже занимает место: строки не переезжают
    const typed = (text: string, shown: number) => <>{text.slice(0, shown)}<span className="invisible">{text.slice(shown)}</span></>
    let at = 0
    return (
        <>
            {pieces.map((p, i) => {
                const shown = Math.max(0, n - at)
                at += size(p)
                if (p === 'pause') return null
                if (typeof p === 'string') return <span key={i}>{typed(p, shown)}</span>
                if ('a' in p) return <span key={i} className={shown ? undefined : 'invisible'}><ParamLetter /></span>
                return shown >= p.u.length
                    ? <HandUnderline key={i} c={PARAM}>{p.u}</HandUnderline>
                    : <span key={i} className="inline-block whitespace-nowrap">{typed(p.u, shown)}</span>
            })}
        </>
    )
}

// Свободная сцена «что такое параметр»: без заданий, ученик просто двигает a и смотрит на прямую.
// Кнопка дальше открывается после `need` пройденных делений.
export const ParamPlay = ({ win, range, step, init, eq, line, pivot, note, need = 8, caption, onDone }: {
    win: Win; range: [number, number]; step: number; init: number; need?: number; caption: Piece[]
    eq: [string, string]                  // куски уравнения до и после буквы a
    line: (a: number) => { k: number; b: number }; onDone: () => void
    pivot?: Pt                            // прямая крутится вокруг точки: вместо числа на оси y рисуем эту точку
    note?: string                         // подпись под уравнением, пока горит a
}) => {
    const [a, setA] = useState(init)
    // 0 слова → 1 уравнение → 2 клетки → 3 оси → 4 прямая → 5 «a = 1» → 6 ось a → 7 числа на ней → 8 «подвигай» и рука
    const [stage, setStage] = useState(0)
    // пока горит a в уравнении, всё остальное бледное (как в уроке 466)
    const [focus, setFocus] = useState(false)
    // всё остальное начинается, когда подпись допечатана
    const [typed, setTyped] = useState(false)
    useEffect(() => {
        if (!typed) return
        const at = [500, 3700, 4500, 5400, 7200, 8200, 9200, 10900]
        const timers = [
            ...at.map((ms, i) => setTimeout(() => setStage(i + 1), ms)),
            setTimeout(() => setFocus(true), 1300),
            setTimeout(() => setFocus(false), 3200),
        ]
        return () => timers.forEach(clearTimeout)
    }, [typed])
    const dim = { opacity: focus ? 0.18 : 1, transition: 'opacity .3s, transform .3s' }
    // соседи a чуть расступаются, пока она увеличена
    const side = (dx: number) => ({ ...dim, display: 'inline-block', whiteSpace: 'pre' as const, transform: focus ? `translateX(${dx}px)` : undefined })
    const show = (n: number) => ({ opacity: stage >= n ? 1 : 0, transition: 'opacity .5s' })
    const [hand, setHand] = useState(true)
    const moved = useRef(0)
    const finished = useRef(false)
    const change = (v: number) => {
        moved.current += Math.abs(v - a)
        setA(v)
        setHand(false)
        if (!finished.current && moved.current >= need) { finished.current = true; setTimeout(onDone, 700) }
    }
    const ln = line(a)
    const seg = clipLine(ln.k, ln.b, win)
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <div className="w-full text-center text-xl font-black leading-7 text-[#F2F7FB]"><div style={dim}><TypedCaption pieces={caption} onDone={() => setTyped(true)} /></div></div>
            <div className="text-2xl font-black text-[#F2F7FB]" style={show(1)}>
                <span style={side(-8)}>{eq[0]}</span>
                <span className="mx-[2px] inline-block transition-transform duration-300" style={{ transform: focus ? 'scale(1.5)' : undefined }}><ParamLetter /></span>
                <span style={side(8)}>{eq[1]}</span>
            </div>
            {note && <div className="-mt-1 min-h-[28px] text-xl font-black" style={{ color: PARAM, opacity: stage >= 2 || focus ? 1 : 0, transition: 'opacity .3s' }}>{note}</div>}
            <Axes big win={win} max={300} hideGrid={stage < 2} hideAxes={stage < 3}
                over={!pivot && stage >= 5 && ln.b >= win.y[0] && ln.b <= win.y[1] ? ({ X, Y }) => <YMark x={X(0)} y={Y(ln.b)} v={ln.b} /> : undefined}>{({ X, Y }) => stage >= 4 && seg && (
                <>
                    <motion.path d={`M${X(seg[0])} ${Y(seg[1])} L${X(seg[2])} ${Y(seg[3])}`} stroke={DARK} strokeWidth={13} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
                    <motion.path d={`M${X(seg[0])} ${Y(seg[1])} L${X(seg[2])} ${Y(seg[3])}`} stroke={PARAM} strokeWidth={6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
                    {pivot ? <Point x={X(pivot.x)} y={Y(pivot.y)} color="#F2F7FB" />
                        : stage >= 5 && <circle cx={X(0)} cy={Y(ln.b)} r={8} fill={PARAM} stroke={DARK} strokeWidth={3} />}
                </>
            )}</Axes>
            <div className="w-full px-1 pt-1">
                <div className="flex h-[36px] items-center justify-center gap-2 text-2xl font-black text-[#F2F7FB]" style={show(5)}>
                    {stage >= 5 && <><ParamLetter /> = <ParamChip v={a} whole /></>}
                </div>
                <div style={show(6)}>
                    <ParamScale key={stage >= 6 ? 'on' : 'off'} draw={stage >= 6} marks={stage >= 7} hint={stage >= 8 && hand} onHintEnd={() => setHand(false)}
                        range={range} step={step} value={a} onChange={change} locked={stage < 8} />
                </div>
            </div>
            <div className="min-h-[28px] text-xl font-black text-[#F2F7FB]" style={show(8)}>Подвигай параметр <ParamLetter /></div>
        </div>
    )
}

export type ParamGoal = { text: React.ReactNode; ok: (a: number) => boolean; note: string; target?: { x: number; y: number } }
type Pt = { x: number; y: number }
export type ParamGameProps = {
    win: Win
    range: [number, number]
    step: number
    init: number
    eq: (chip: React.ReactNode, a: number) => React.ReactNode  // подпись уравнения, на месте a — фиолетовый маркер (a — число, если нужен знак)
    line?: (a: number) => { k: number; b: number }            // подвижная прямая
    curves?: Cv[] | ((a: number) => Cv[])                     // кривые (подвижные — функцией от a)
    pivot?: Pt | ((a: number) => Pt)                          // точка: центр пучка или вершина
    extra?: (a: number, p: { X: (x: number) => number; Y: (y: number) => number }) => React.ReactNode   // пунктиры-асимптоты и т.п.
    dots?: (a: number) => { x: number; y: number }[]          // точки пересечения (зелёные)
    info?: (a: number) => React.ReactNode                     // строка под графиком («Точек пересечения: 2»)
    goals: ParamGoal[]
    // Показать, что a — параметр: в уравнении стоит буква, рядом «a = …», на подвижной прямой едет «y = a»
    letter?: boolean
    // Панель под графиком, как в Desmos: уравнение, «a = …» и бегунок с числами; текущее значение прыгает,
    // а там, где прямая режет ось y, это же число прыгает на оси
    scale?: boolean
    caption?: React.ReactNode    // строка над заданием («a — это параметр»)
    max?: number
    fixed?: React.ReactNode      // уравнение неподвижной кривой (окружность, парабола) в панели рядом с прямой
    count?: [number, number]     // номер и всего упражнений, когда серия собрана из разных чертежей
    onDone: () => void
}

export const ParamGame = ({ win, range, step, init, eq, line, curves = [], pivot, extra, dots, info, goals, letter, scale, caption, max = 345, fixed, count, onDone }: ParamGameProps) => {
    const [a, setA] = useState(init)
    const [r, setR] = useState(0)
    const goal = goals[r]
    const [num1, total] = count ?? [r + 1, goals.length]
    // на плавной шкале цель засчитываем, когда значение удержали, а не проскочили на ходу
    const ok = goal.ok(a)
    const [held, setHeld] = useState(-1)
    useEffect(() => {
        if (!scale || !ok) return
        const t = setTimeout(() => setHeld(r), 600)
        return () => clearTimeout(t)
    }, [scale, ok, r, a])
    const done = scale ? held === r : ok
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= goals.length) doneRef.current(); else setR(r + 1) }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    const ln = line?.(a)
    const flat = !!ln && ln.k === 0
    const seg = ln ? clipLine(ln.k, ln.b, win) : null
    const pv = typeof pivot === 'function' ? pivot(a) : pivot
    const cvs = typeof curves === 'function' ? curves(a) : curves
    const pts = dots?.(a) ?? []
    return (
        <div className={`w-full flex flex-col items-center ${scale ? 'gap-2' : 'gap-3'}`}>
            {caption && <div className="w-full text-center text-2xl font-black text-[#F2F7FB]">{caption}</div>}
                <TrialDifficulty n={num1} total={total}>
                    <TrialCounter n={num1} total={total} />
                    <div className="w-full text-center text-xl font-black text-[#F2F7FB] pr-14">
                        <motion.div key={r} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><HandUnderline c={PARAM}>{goal.text}</HandUnderline></motion.div>
                    </div>
            </TrialDifficulty>
            {scale ? null : letter ? (
                <div className="flex items-center justify-center gap-7 text-3xl font-black text-[#F2F7FB] h-[48px]">
                    <span>{eq(<ParamLetter />, a)}</span>
                    {<span className="flex items-center gap-2"><ParamLetter /> = <ParamChip v={a} /></span>}
                </div>
            ) : <div className="text-3xl font-black text-[#F2F7FB] h-[44px]">{eq(<ParamChip v={a} />, a)}</div>}
            <Axes big win={win} max={Math.min(max, (scale ? 270 : 370) * (win.x[1] - win.x[0]) / (win.y[1] - win.y[0]))} curves={cvs}
                over={scale && !dots && ln && ln.b >= win.y[0] && ln.b <= win.y[1] ? ({ X, Y }) => <YMark x={X(0)} y={Y(ln.b)} v={ln.b} /> : undefined}>{({ X, Y }) => (
                <>
                    {extra?.(a, { X, Y })}
                    {seg && (() => {
                        // горизонталь рисуем на высоте 0 и сдвигаем transform-ом: переезд с отскоком
                        const dy = flat && !scale ? Y(ln!.b) - Y(0) : 0
                        const y1 = Y(seg[1]) - dy, y2 = Y(seg[3]) - dy
                        return (
                            <motion.g initial={{ y: dy }} animate={{ y: dy }} transition={bounce}>
                                <line x1={X(seg[0])} y1={y1} x2={X(seg[2])} y2={y2} stroke={DARK} strokeWidth={13} strokeLinecap="round" />
                                <line x1={X(seg[0])} y1={y1} x2={X(seg[2])} y2={y2} stroke={PARAM} strokeWidth={6} strokeLinecap="round" />
                                {letter && flat && <text x={X(seg[2]) - 30} y={y2 - 10} textAnchor="end" fontSize={28} fontWeight={900} fill={PARAM} stroke={DARK} strokeWidth={7} paintOrder="stroke">y = {num(ln!.b)}</text>}
                            </motion.g>
                        )
                    })()}
                    {pv && <Point x={X(pv.x)} y={Y(pv.y)} color="#F2F7FB" />}
                    {goal.target && <>
                        <motion.circle cx={X(goal.target.x)} cy={Y(goal.target.y)} r={13} fill="none" stroke={GOLD} strokeWidth={3}
                            animate={{ scale: [1, 1.6, 1], opacity: [1, 0.3, 1] }} transition={{ duration: 1.3, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                        <Point x={X(goal.target.x)} y={Y(goal.target.y)} color={GOLD} />
                    </>}
                    {pts.map((p, i) => <Point key={i} x={X(p.x)} y={Y(p.y)} color={HIT} />)}
                    {scale && !dots && ln && ln.b >= win.y[0] && ln.b <= win.y[1] && <circle cx={X(0)} cy={Y(ln.b)} r={8} fill={PARAM} stroke={DARK} strokeWidth={3} />}
                </>
            )}</Axes>
            {!scale && <div className="min-h-[28px] text-lg font-black text-[#F2F7FB] text-center">{info?.(a)}</div>}
            {scale ? (
                <>
                    <div className="w-full overflow-hidden rounded-xl border-2 border-[#37464F] bg-[#1B262C]">
                        <div className="flex items-center justify-center gap-6 border-b-2 border-[#37464F] py-1 text-2xl font-black text-[#F2F7FB]">
                            {fixed && <span className="text-xl">{fixed}</span>}
                            <span>{eq(<ParamLetter />, a)}</span>
                        </div>
                        <div className="flex items-center justify-center gap-6 pt-1 text-2xl font-black text-[#F2F7FB]">
                            <span className="flex items-center gap-2"><ParamLetter /> = <ParamChip v={a} whole /></span>
                            {info && <span className="text-xl" style={{ color: HIT }}>{info(a)}</span>}
                        </div>
                        <div className="px-4"><ParamScale range={range} step={step} value={a} onChange={setA} locked={done} /></div>
                    </div>
                    {done && <Note ok>{goal.note}</Note>}
                </>
            ) : done ? <Note ok>{goal.note}</Note> : (
                <div className="w-full max-w-[320px] flex items-center gap-3">
                    <span className="text-xl font-black" style={{ color: PARAM }}>{num(range[0])}</span>
                    <input type="range" min={range[0]} max={range[1]} step={step} value={a}
                        onChange={(e) => { setA(Number(e.target.value)); playJustClick() }}
                        className="flex-1 h-3 cursor-pointer appearance-none rounded-full bg-[#2C3B44] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#10181C] [&::-webkit-slider-thumb]:bg-[#CE82FF] [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#10181C] [&::-moz-range-thumb]:bg-[#CE82FF]" />
                    <span className="text-xl font-black" style={{ color: PARAM }}>{num(range[1])}</span>
                </div>
            )}
        </div>
    )
}
