'use client'

// Общий «стенд» уроков про параметр (ЕГЭ №18): ползунок a, график меняется вживую, цели «сделай так, чтобы…».
// Параметр — всегда фиолетовый маркер (роль «ищем»), подвижная линия — тоже фиолетовая, неподвижная кривая — белая.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Note } from '@/components/geometry/scene-engine'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { bounce, DARK, GOLD, HandUnderline } from '@/components/geometry/plot-kit'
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

export const ParamChip = ({ v }: { v: number }) => (
    <motion.span key={v} className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: DARK }}
        initial={{ scale: 1.9, y: -14 }} animate={{ scale: 1, y: 0 }} transition={bounce}>{num(v)}</motion.span>
)

// Сама буква-параметр: такая же фиолетовая плашка, чтобы связать «a» в уравнении и её значение
const ParamLetter = () => <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: DARK }}>a</span>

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
    // Вступление до ползунка: ученик кнопками меняет a, и прямая переезжает вслед за числом
    intro?: number[]
    max?: number
    onDone: () => void
}

export const ParamGame = ({ win, range, step, init, eq, line, curves = [], pivot, extra, dots, info, goals, letter, intro, max = 345, onDone }: ParamGameProps) => {
    const [a, setA] = useState(init)
    const [r, setR] = useState(0)
    const [shown, setShown] = useState(0)      // сколько значений из вступления уже показано
    const [lineA, setLineA] = useState(init)   // во вступлении прямая едет чуть позже числа: сначала смотрим на a
    const inIntro = !!intro && shown <= intro.length - 1
    const goal = goals[r]
    const done = !inIntro && goal.ok(a)
    const [settled, setSettled] = useState(!intro)
    useEffect(() => {
        if (!intro) { setLineA(a); return }
        if (settled) { setLineA(a); return }
        const t = setTimeout(() => setLineA(a), 650)
        return () => clearTimeout(t)
    }, [a, intro, settled])
    // после последнего значения даём рассмотреть картинку и только потом открываем ползунок
    useEffect(() => {
        if (!intro || shown < intro.length) return
        const t = setTimeout(() => setSettled(true), 1600)
        return () => clearTimeout(t)
    }, [shown, intro])
    const waiting = !!intro && !settled
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= goals.length) doneRef.current(); else setR(r + 1) }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    const started = !intro || shown > 0
    const ln = line?.(intro && !settled ? lineA : a)
    const flat = !!ln && ln.k === 0
    const seg = ln ? clipLine(ln.k, ln.b, win) : null
    const pv = typeof pivot === 'function' ? pivot(a) : pivot
    const cvs = typeof curves === 'function' ? curves(a) : curves
    const pts = dots?.(a) ?? []
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {waiting ? (
                <div className="w-full text-center text-2xl font-black text-[#F2F7FB]">
                    <ParamLetter /> — это <HandUnderline c={PARAM}>параметр</HandUnderline>
                    <div className="text-lg mt-1">Число, которое может меняться</div>
                </div>
            ) : (
                <TrialDifficulty n={r + 1} total={goals.length}>
                    <TrialCounter n={r + 1} total={goals.length} />
                    <div className="w-full text-center text-xl font-black text-[#F2F7FB] pr-14">
                        <motion.div key={r} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><HandUnderline c={PARAM}>{goal.text}</HandUnderline></motion.div>
                    </div>
                </TrialDifficulty>
            )}
            {letter ? (
                <div className="flex items-center justify-center gap-7 text-3xl font-black text-[#F2F7FB] h-[48px]">
                    <span>{eq(<ParamLetter />, a)}</span>
                    {started && <span className="flex items-center gap-2"><ParamLetter /> = <ParamChip v={a} /></span>}
                </div>
            ) : <div className="text-3xl font-black text-[#F2F7FB] h-[44px]">{eq(<ParamChip v={a} />, a)}</div>}
            <Axes big win={win} max={Math.min(max, 370 * (win.x[1] - win.x[0]) / (win.y[1] - win.y[0]))} curves={cvs}>{({ X, Y }) => (
                <>
                    {extra?.(a, { X, Y })}
                    {seg && started && (() => {
                        // горизонталь рисуем на высоте 0 и сдвигаем transform-ом: переезд с отскоком
                        const dy = flat ? Y(ln!.b) - Y(0) : 0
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
                    {goal.target && !waiting && <>
                        <motion.circle cx={X(goal.target.x)} cy={Y(goal.target.y)} r={13} fill="none" stroke={GOLD} strokeWidth={3}
                            animate={{ scale: [1, 1.6, 1], opacity: [1, 0.3, 1] }} transition={{ duration: 1.3, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                        <Point x={X(goal.target.x)} y={Y(goal.target.y)} color={GOLD} />
                    </>}
                    {pts.map((p, i) => <Point key={i} x={X(p.x)} y={Y(p.y)} color={HIT} />)}
                </>
            )}</Axes>
            <div className="min-h-[28px] text-lg font-black text-[#F2F7FB] text-center">{info?.(a)}</div>
            {waiting ? (
                <div className="min-h-[56px] flex items-center justify-center">
                    {shown < intro!.length && lineA === a && (
                        <button type="button" onClick={() => { setA(intro![shown]); setShown(shown + 1); playJustClick() }}
                            className="rounded-2xl border-b-4 active:border-b-0 px-6 py-3 text-xl font-black"
                            style={{ background: PARAM, borderColor: GGEGE_PALETTE.purple.bottom, color: DARK }}>
                            {shown === 0 ? 'Пусть' : 'А теперь'} a = {num(intro![shown])}
                        </button>
                    )}
                </div>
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
