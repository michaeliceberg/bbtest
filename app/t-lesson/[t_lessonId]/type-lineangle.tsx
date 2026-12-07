// app/t-lesson/[t_lessonId]/type-lineangle.tsx
//
// Урок «Угол прямой и плоскости» (505, тип STEREOWALK). Переделан 2026-12-03 в стиле ТТП: всё определение —
// в первой сцене на одном чертеже (плоскость → наклонная → «?» → перпендикуляр → тень → угол → ЗАПОМНИ),
// дальше только действия: «Наклони сам» → «Где тень?» → «Где угол?» → куб → «Собери формулу» → задача ЕГЭ → квиз.
// Цвета как в ТТП: плоскость песочная, наклонная фиолетовая, тень чёрная, угол оранжевый.

'use client'

import { useEffect, useRef, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { motion } from 'framer-motion'
import 'katex/dist/katex.min.css'
import type { QuestionType } from './page'
import {
    pickWrongTryPhrase, LocalAnswerConfetti, CORRECT_COLOR, WRONG_COLOR, useWalkthroughCombo, RememberPlate,
    AdminSceneMap, MAP_INTRO_COLOR, MAP_PRACTICE_COLOR, type AdminMapEntry,
} from '@/components/geometry/WalkthroughLog'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import {
    Sticker, TypedLineWithParts, SceneBox, AckBtn, Blk, ConceptPhase, ConceptQuizPhase, QuizAnswerButton, CubeTtp, SHD,
    P3, VB_W, VB_H, useAfterPerp, useLater, PLANES, projK, type Plane, PLANE_RX, PLANE_RY, CXW, CYW,
    type ConceptQuizItem, type SceneProps, type CubeArrow, type QCand, type QK,
} from './type-ttpwalk'
import { TrialDifficulty, type DifficultyLayout } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'

const SLANT = GGEGE_PALETTE.purple.button
const ANG = GGEGE_PALETTE.orange.button
const PLANE = '#E3CB94'
const INK = '#F2F7FB'
const HALO = '#10181C'
const NEU = '#9AA7B0'
const DEG = Math.PI / 180

export const useTimers = () => {
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    return (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
}

// ===================================================================
// ЧЕРТЁЖ: плоскость, наклонная из O, перпендикуляр, тень, дуги.
// Тень идёт по направлению 28° на земле — в этой проекции оно ровно горизонтально, поэтому
// угол на экране равен настоящему (нарисовано 30° — и глаз видит 30°).
// ===================================================================
const AZ = 28
const LEN = 6.4
type Pt = { x: number; y: number }
export const OVAL = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2
    const p = P3(CXW + PLANE_RX * Math.cos(a), CYW + PLANE_RY * Math.sin(a), 0)
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`
}).join(' ')

const geo = (deg: number, mirror: boolean, len = LEN) => {
    const o = mirror ? { x: 8.8, y: 5 } : { x: 3.2, y: 2 }
    const sg = mirror ? -1 : 1
    const floor = (rel: number, r: number) => {
        const a = (AZ + rel) * DEG
        return P3(o.x + sg * r * Math.cos(a), o.y + sg * r * Math.sin(a), 0)
    }
    const s = len * Math.cos(deg * DEG), h = len * Math.sin(deg * DEG)
    const a = AZ * DEG
    return {
        O: P3(o.x, o.y, 0),
        H: floor(0, s),
        T: P3(o.x + sg * s * Math.cos(a), o.y + sg * s * Math.sin(a), h),
        floor, s,
        // конец прямой под углом rel так, чтобы на экране она была той же длины, что и тень
        even: (rel: number) => {
            const O = P3(o.x, o.y, 0), u0 = floor(0, 1), u = floor(rel, 1)
            const k = Math.hypot(u0.x - O.x, u0.y - O.y) / Math.hypot(u.x - O.x, u.y - O.y)
            return floor(rel, s * Math.min(1.9, k))
        },
    }
}
const screenAng = (o: Pt, p: Pt) => Math.atan2(p.y - o.y, p.x - o.x)
export const arcGeo = (o: Pt, p: Pt, q: Pt, r: number) => {
    const a1 = screenAng(o, p)
    let da = screenAng(o, q) - a1
    while (da > Math.PI) da -= 2 * Math.PI
    while (da < -Math.PI) da += 2 * Math.PI
    const at = (a: number, rr: number) => ({ x: o.x + rr * Math.cos(a), y: o.y + rr * Math.sin(a) })
    const s = at(a1, r), e = at(a1 + da, r)
    return { d: `M${s.x.toFixed(1)},${s.y.toFixed(1)} A${r},${r} 0 0 ${da > 0 ? 1 : 0} ${e.x.toFixed(1)},${e.y.toFixed(1)}`, mid: at(a1 + da / 2, r), lab: (rr: number) => at(a1 + da / 2, rr) }
}

export const Txt = ({ p, text, color = INK, size = 20, delay = 0, still = false }: { p: Pt; text: string; color?: string; size?: number; delay?: number; still?: boolean }) => (
    <g transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`}>
        <motion.g initial={still ? false : { scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.55, duration: 0.8, delay }}>
            <text textAnchor="middle" y={size * 0.34} fontSize={size} fontWeight={900} fill={color} stroke={HALO} strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">{text}</text>
        </motion.g>
    </g>
)
export const RightAt = ({ o, p, q, color = INK, size = 13, delay = 0 }: { o: Pt; p: Pt; q: Pt; color?: string; size?: number; delay?: number }) => {
    const u = (t: Pt) => { const l = Math.hypot(t.x - o.x, t.y - o.y) || 1; return { x: ((t.x - o.x) / l) * size, y: ((t.y - o.y) / l) * size } }
    const a = u(p), b = u(q)
    return (
        <motion.path d={`M${o.x + a.x},${o.y + a.y} L${o.x + a.x + b.x},${o.y + a.y + b.y} L${o.x + b.x},${o.y + b.y}`}
            fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay }} />
    )
}

type Cand = { id: string; state: 'idle' | 'ok' | 'bad' }
const stateColor = (s: Cand['state'], idle: string) => (s === 'ok' ? CORRECT_COLOR : s === 'bad' ? WRONG_COLOR : idle)

type FigProps = {
    deg: number; mirror?: boolean; slant?: boolean; perp?: boolean; shadow?: boolean
    arc?: string | null; still?: boolean
    // линии на плоскости из O: rel — угол к тени
    lines?: (Cand & { rel: number })[]; onLine?: (id: string) => void
    // дуги-кандидаты: 'shadow' — с тенью, 'line' — с чужой прямой, 'perp' — с перпендикуляром
    arcs?: (Cand & { kind: 'shadow' | 'line' | 'perp'; n: number })[]; onArc?: (id: string) => void
    sides?: { slant?: string; shadow?: string; perp?: string }
    onDrag?: (deg: number) => void
    otherRel?: number
}
export const LineFig = ({ deg, mirror = false, slant = true, perp = false, shadow = false, arc = null, still = false, lines, onLine, arcs, onArc, sides, onDrag, otherRel = -50 }: FigProps) => {
    const g = geo(deg, mirror)
    const { O, H, T } = g
    const ref = useRef<SVGSVGElement>(null)
    // чужая прямая для «Где угол?»: на экране всегда 108 px, куда бы ни шла
    const other = (() => {
        const u = g.floor(otherRel, 1)
        const k = 108 / Math.hypot(u.x - O.x, u.y - O.y)
        return { x: O.x + (u.x - O.x) * k, y: O.y + (u.y - O.y) * k }
    })()
    const drag = (e: React.PointerEvent) => {
        const ctm = ref.current?.getScreenCTM()
        if (!ctm || !onDrag) return
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
        const raw = Math.atan2(O.y - p.y, (p.x - O.x) * (mirror ? -1 : 1)) / DEG
        let d = Math.max(0, Math.min(90, raw))
        const stop = Math.round(d / 15) * 15
        if (Math.abs(d - stop) < 5) d = stop
        onDrag(Math.round(d))
    }
    // при перетаскивании линии двигаются без анимаций появления
    const live = !!onDrag
    // по очереди: наклонная → пунктир → тень → угол
    const quick = still || live
    const { lead, shadowOn } = useAfterPerp(perp, shadow, quick)
    const after = useLater(shadowOn, 800, quick)
    const angleOn = !shadow || after
    const draw = (from: Pt, to: Pt) => ({ initial: still || live ? false as const : { x2: from.x, y2: from.y }, animate: { x2: to.x, y2: to.y }, transition: { duration: live ? 0 : 0.8, ease: 'easeInOut' as const } })
    const drawPerp = { ...draw(T, H), transition: { duration: live ? 0 : 0.8, delay: quick ? 0 : lead, ease: 'easeInOut' as const } }
    return (
        <svg ref={ref} viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible', touchAction: onDrag ? 'none' : undefined }}>
            <motion.polygon points={OVAL} fill={hexToRgba(PLANE, 0.16)} stroke={hexToRgba(PLANE, 0.8)} strokeWidth={2} strokeLinejoin="round"
                initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} />
            {lines?.map((l) => {
                const end = g.even(l.rel)
                const col = stateColor(l.state, NEU)
                const n = { x: O.x + (end.x - O.x) * 1.15, y: O.y + (end.y - O.y) * 1.15 }
                return (
                    <g key={l.id} onClick={() => l.state === 'idle' && onLine?.(l.id)} style={{ cursor: l.state === 'idle' ? 'pointer' : 'default' }}>
                        {l.state === 'idle' && <motion.line x1={O.x} y1={O.y} x2={end.x} y2={end.y} stroke={NEU} strokeWidth={15} strokeLinecap="round" animate={{ opacity: [0.05, 0.4, 0.05] }} transition={{ duration: 1.5, repeat: Infinity }} />}
                        <line x1={O.x} y1={O.y} x2={end.x} y2={end.y} stroke={col} strokeWidth={5} strokeLinecap="round" />
                        <line x1={O.x} y1={O.y} x2={n.x} y2={n.y} stroke="transparent" strokeWidth={30} strokeLinecap="round" />
                        <circle cx={end.x} cy={end.y} r={5} fill={col} />
                    </g>
                )
            })}
            {shadowOn && g.s > 0.15 && (
                <motion.line x1={O.x} y1={O.y} stroke="#000" strokeOpacity={0.85} strokeWidth={10} strokeLinecap="round"
                    initial={still || live ? false : { x2: O.x, y2: O.y }} animate={{ x2: H.x, y2: H.y }} transition={live ? { duration: 0 } : { type: 'spring', bounce: 0.55, duration: 1 }} />
            )}
            {shadowOn && g.s <= 0.15 && <circle cx={O.x} cy={O.y} r={10} fill="#000" />}
            {arcs && <line x1={O.x} y1={O.y} x2={other.x} y2={other.y} stroke={NEU} strokeWidth={4} strokeLinecap="round" />}
            {perp && deg > 3 && (
                <>
                    <motion.line x1={T.x} y1={T.y} stroke={INK} strokeOpacity={0.8} strokeWidth={3} strokeDasharray="7 6" strokeLinecap="round" {...drawPerp} />
                    {g.s > 0.8 && <RightAt o={H} p={T} q={O} delay={quick ? 0 : lead + 0.8} />}
                </>
            )}
            {slant && <motion.line x1={T.x} y1={T.y} stroke={SLANT} strokeWidth={6} strokeLinecap="round" {...draw(T, O)} />}
            {slant && <circle cx={O.x} cy={O.y} r={5} fill={INK} />}
            {slant && <Txt p={{ x: O.x + (mirror ? 17 : -17), y: O.y + 13 }} text="O" size={17} still={still} />}
            {perp && g.s > 0.8 && deg > 3 && <Txt p={{ x: H.x + (mirror ? -16 : 16), y: H.y + 12 }} text="H" size={17} still={quick} delay={lead + 0.8} />}
            {arc && angleOn && deg === 90 && <RightAt o={O} p={T} q={g.floor(0, 2)} color={ANG} size={24} />}
            {arc && angleOn && deg > 0 && deg < 90 && (() => {
                const a = arcGeo(O, H, T, 46)
                // подпись снаружи дуги, а если там она налезает на пунктир — внутри угла
                const out = a.lab(68)
                const fits = !perp || Math.abs(out.x - O.x) + arc.length * 7 + 6 < Math.abs(H.x - O.x)
                return (
                    <>
                        <motion.path d={a.d} fill="none" stroke={ANG} strokeWidth={5} strokeLinecap="round" initial={still || live ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
                        <Txt p={fits ? out : { x: a.lab(27).x + (arc.length > 1 ? (mirror ? -5 : 5) : 0), y: a.lab(27).y + (arc.length > 1 ? 2 : 0) }} text={arc} color={ANG} size={fits ? 22 : arc.length > 1 ? 17 : 20} delay={0.4} still={quick} />
                    </>
                )
            })()}
            {angleOn && sides?.slant && <Txt p={{ x: (O.x + T.x) / 2 + (mirror ? 18 : -18), y: (O.y + T.y) / 2 - 14 }} text={sides.slant} color={SLANT} size={18} still={still} />}
            {angleOn && sides?.perp && <Txt p={{ x: H.x + (mirror ? -24 : 24), y: (H.y + T.y) / 2 }} text={sides.perp} size={18} still={still} />}
            {angleOn && sides?.shadow && <Txt p={{ x: (O.x + H.x) / 2, y: (O.y + H.y) / 2 + 20 }} text={sides.shadow} size={18} still={still} />}
            {angleOn && arcs?.map((c) => {
                const a = c.kind === 'shadow' ? arcGeo(O, H, T, 46) : c.kind === 'line' ? arcGeo(O, other, T, 82) : arcGeo(T, O, H, 40)
                const col = stateColor(c.state, '#F2C35B')
                return (
                    <g key={c.id} onClick={() => c.state === 'idle' && onArc?.(c.id)} style={{ cursor: c.state === 'idle' ? 'pointer' : 'default' }}>
                        <path d={a.d} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" />
                        <path d={a.d} fill="none" stroke="transparent" strokeWidth={18} />
                        <circle cx={a.mid.x} cy={a.mid.y} r={13} fill={c.state === 'idle' ? HALO : col} stroke={col} strokeWidth={2.5} />
                        <text x={a.mid.x} y={a.mid.y + 5} textAnchor="middle" fontSize={15} fontWeight={900} fill={c.state === 'idle' ? col : HALO}>{c.n}</text>
                    </g>
                )
            })}
            {onDrag && (
                <g onPointerDown={(e) => { try { (e.currentTarget as Element).setPointerCapture(e.pointerId) } catch { /* ведём по move */ } }}
                    onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') drag(e) }} style={{ cursor: 'grab', touchAction: 'none' }}>
                    <circle cx={T.x} cy={T.y} r={32} fill="transparent" />
                    <motion.circle cx={T.x} cy={T.y} r={18} fill="none" stroke={SLANT} strokeWidth={2.5} animate={{ opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 1.3, repeat: Infinity }} />
                    <circle cx={T.x} cy={T.y} r={10} fill={SLANT} stroke={HALO} strokeWidth={2} />
                </g>
            )}
        </svg>
    )
}

export const Counter = ({ i, n, figure, show, layout }: { i: number; n: number; figure?: React.ReactNode; show?: boolean; layout?: DifficultyLayout }) => (
    <TrialDifficulty n={i} total={n} figure={figure} show={show} layout={layout}><TrialCounter n={i} total={n} /></TrialDifficulty>
)
export const Wrong = ({ text }: { text: string }) => <div className="flex w-full items-center justify-center rounded-xl bg-[#DC605B22] px-4 py-2 font-bold text-[#DC605B]">{text}</div>
export const Good = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center font-extrabold" style={{ color: CORRECT_COLOR }}>{children}</motion.div>
)

// Варианты ответа: порядок случайный (компонент появляется только после действий ученика).
export const Options = ({ options, correct, onRight, cols = 3 }: { options: string[]; correct: string; onRight: () => void; cols?: 2 | 3 }) => {
    const [order] = useState(() => {
        const o = [...options].sort(() => Math.random() - 0.5)
        // верный не на первом месте чаще, чем положено
        if (o[0] === correct && Math.random() < 0.5) o.push(o.shift()!)
        return o
    })
    const [bad, setBad] = useState<string[]>([])
    const [ok, setOk] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const registerCombo = useWalkthroughCombo()
    const pick = (o: string) => {
        if (ok || bad.includes(o)) return
        if (o === correct) { registerCombo(bad.length === 0); setOk(true); setWrong(null); onRight() }
        else { registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, o]); setWrong(pickWrongTryPhrase()) }
    }
    return (
        <div className="w-full flex flex-col gap-2">
            <div className={cn('drop-in-options grid w-full gap-3', cols === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
                {order.map((o) => (
                    <QuizAnswerButton key={o} state={ok && o === correct ? 'correct' : bad.includes(o) ? 'wrong' : 'idle'} disabled={ok || bad.includes(o)} onClick={() => pick(o)}>
                        <MathText>{o}</MathText>
                    </QuizAnswerButton>
                ))}
            </div>
            {wrong && !ok && <Wrong text={wrong} />}
        </div>
    )
}

// ===================================================================
// 1. ОДНА СЦЕНА: всё определение на одном чертеже
// ===================================================================
const MainScene = ({ onSettled }: SceneProps) => {
    // 0 чертёж · 1 «это» · 2 вопрос · 3 кнопка · 4 пунктир · 5 тень · 6 угол · 7 запомни
    const [st, setSt] = useState(0)
    const later = useTimers()
    const go = (n: number, ms = 0) => later(() => setSt((s) => Math.max(s, n)), ms)
    useEffect(() => { go(1, 1500) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const start = () => { setSt(4) }
    return (
        <SceneBox>
            <LineFig deg={50} perp={st >= 4} shadow={st >= 5} arc={st >= 6 ? 'φ' : st >= 2 && st < 4 ? '?' : null} />
            {st >= 1 && (
                <Blk dim={st >= 4}>
                    <TypedLineWithParts parts={[{ text: 'Это ' }, { sticker: 'наклонная', color: SLANT }, { text: ' воткнулась в плоскость' }]} onSettled={() => go(2, 600)} />
                </Blk>
            )}
            {st >= 2 && (
                <Blk dim={st >= 4}>
                    <TypedLineWithParts parts={[{ text: 'Какой между ними ' }, { sticker: 'угол', color: ANG }, { text: '? 🤔' }]} onSettled={() => go(3, 700)} />
                </Blk>
            )}
            {st === 3 && <AckBtn label="Показывай" onClick={start} />}
            {st >= 4 && (
                <Blk dim={st >= 5}>
                    <TypedLineWithParts parts={[{ text: 'Из верхней точки — перпендикуляр вниз' }]} onSettled={() => go(5, 700)} />
                </Blk>
            )}
            {st >= 5 && (
                <Blk dim={st >= 7}>
                    <TypedLineWithParts parts={[{ text: 'Получилась ' }, { sticker: 'тень', ...SHD }, { text: ' (проекция)' }]} onSettled={() => go(6, 900)} />
                </Blk>
            )}
            {st >= 6 && (
                <Blk dim={st >= 7}>
                    <TypedLineWithParts parts={[{ sticker: 'Угол', color: ANG }, { text: ' меряем с ' }, { sticker: 'тенью', ...SHD }]} onSettled={() => { go(7, 1100); later(() => onSettled?.('Угол ищем с тенью'), 2600) }} />
                </Blk>
            )}
            {st >= 7 && (
                <>
                    <RememberPlate>
                        <span>Угол наклонной и плоскости —</span>
                        <span>это угол между <span style={{ color: SLANT }}>наклонной</span></span>
                        <span>и её <span className="rounded-[3px] px-[3px]" style={{ background: '#0A1013' }}>тенью</span></span>
                    </RememberPlate>
                    <LocalAnswerConfetti />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 2. НАКЛОНИ САМ: тянем верх прямой, три цели
// ===================================================================
const GOALS = [
    { deg: 30, done: 'Пологая наклонная — маленький угол' },
    { deg: 90, done: 'Тень стала точкой: это 90°' },
    { deg: 0, done: 'Наклонная легла на плоскость: 0°' },
]
const TiltScene = ({ onSettled }: SceneProps) => {
    const [deg, setDeg] = useState(60)
    const [goal, setGoal] = useState(0)
    const [hit, setHit] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const g = GOALS[goal]
    useEffect(() => {
        if (hit || done || deg !== GOALS[goal].deg) return
        setHit(true); registerCombo(true)
        later(() => {
            if (goal + 1 >= GOALS.length) { setDone(true); return }
            setGoal((x) => x + 1); setHit(false)
        }, 2400)
    }, [deg]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <SceneBox>
            {!done && <Counter i={goal + 1} n={GOALS.length} />}
            {!done && (
                <motion.div key={goal} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }} className="text-2xl font-black text-[#F2F7FB]">
                    Сделай <span style={{ color: ANG }}>{g.deg}°</span>
                </motion.div>
            )}
            <LineFig deg={deg} perp shadow arc={`${deg}°`} onDrag={hit || done ? undefined : setDeg} still />
            {!hit && !done && <div className="text-sm font-bold text-[#9AA7B0]">Тяни фиолетовую точку</div>}
            {hit && !done && <Good>{g.done}</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ sticker: 'Угол', color: ANG }, { text: ' бывает от 0° до 90°' }]} onSettled={() => onSettled?.('Кручу углы как хочу')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 3. ГДЕ ТЕНЬ? — из трёх прямых на плоскости
// ===================================================================
const SHADOW_ROUNDS = [
    { deg: 55, mirror: false, others: [52, -48] },
    { deg: 38, mirror: true, others: [-55, 45] },
    { deg: 65, mirror: false, others: [-40, -85] },
]
const WhereShadowScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const r = SHADOW_ROUNDS[round]
    const items = [{ id: 'ok', rel: 0 }, ...r.others.map((rel, i) => ({ id: `n${i}`, rel }))]
    const lines = typed && !done ? items.map((l) => ({ ...l, state: (solved && l.id === 'ok' ? 'ok' : bad.includes(l.id) ? 'bad' : 'idle') as Cand['state'] })) : undefined
    const tap = (id: string) => {
        if (solved) return
        if (id === 'ok') {
            registerCombo(bad.length === 0); setSolved(true); setWrong(null)
            later(() => {
                if (round + 1 >= SHADOW_ROUNDS.length) { setDone(true); return }
                setRound((x) => x + 1); setBad([]); setSolved(false)
            }, 4400)
        } else {
            registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase())
        }
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={SHADOW_ROUNDS.length} show={!!(typed && !done)} figure={<LineFig key={round} deg={r.deg} mirror={r.mirror} lines={lines} onLine={tap} perp={solved || done} shadow={solved || done} arc={solved || done ? '' + r.deg + '°' : null} />} />
            <Blk dim={done}>
                <TypedLineWithParts parts={[{ key: 'Где' }, { text: ' ' }, { sticker: 'тень', ...SHD }, { text: ' этой ' }, { sticker: 'наклонной', color: SLANT }, { text: '?' }]} onSettled={() => later(() => setTyped(true), 300)} />
            </Blk>
            {wrong && !solved && !done && <Wrong text={wrong} />}
            {solved && !done && <Good>Прямо под ней</Good>}
            {done && <TypedLineWithParts parts={[{ sticker: 'Тень', ...SHD }, { text: ' — ровно под наклонной' }]} onSettled={() => onSettled?.('Тень не спрячется')} />}
        </SceneBox>
    )
}

// ===================================================================
// 4. ГДЕ УГОЛ? — три дуги, верная только с тенью
// ===================================================================
const ARC_ROUNDS = [
    { deg: 52, mirror: false, otherRel: -50, order: ['line', 'shadow', 'perp'] as const },
    { deg: 40, mirror: true, otherRel: 85, order: ['perp', 'line', 'shadow'] as const },
]
const ARC_WHY = { line: 'Это угол с чужой линией', perp: 'Это угол с перпендикуляром', shadow: '' }
const WhereAngleScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const r = ARC_ROUNDS[round]
    const drawn = useLater(true, 3300)
    const arcs = typed && !solved && !done
        ? r.order.map((kind, i) => ({ id: kind, kind, n: i + 1, state: (bad.includes(kind) ? 'bad' : 'idle') as Cand['state'] }))
        : undefined
    const tap = (id: string) => {
        if (solved) return
        if (id === 'shadow') {
            registerCombo(bad.length === 0); setSolved(true); setWrong(null)
            later(() => {
                if (round + 1 >= ARC_ROUNDS.length) { setDone(true); return }
                setRound((x) => x + 1); setBad([]); setSolved(false)
            }, 2600)
        } else {
            registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(ARC_WHY[id as 'line' | 'perp'])
        }
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={ARC_ROUNDS.length} show={!!(typed && !done)} figure={<LineFig key={round} deg={r.deg} mirror={r.mirror} otherRel={r.otherRel} perp shadow arcs={arcs} onArc={tap} arc={solved || done ? 'φ' : null} />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ key: 'Где' }, { text: ' ' }, { sticker: 'угол', color: ANG }, { text: ' с плоскостью?' }]} onSettled={() => later(() => setTyped(true), 300)} />}
            </Blk>
            {wrong && !solved && !done && <Wrong text={wrong} />}
            {solved && !done && <Good>Между прямой и тенью</Good>}
            {done && <TypedLineWithParts parts={[{ text: 'Остальные ' }, { sticker: 'углы', color: ANG }, { text: ' — самозванцы' }]} onSettled={() => onSettled?.('Самозванцев вижу')} />}
        </SceneBox>
    )
}

// ===================================================================
// 5. КУБ: сначала тапаем тень на полу, потом называем угол
// ===================================================================
// plane — грань вместо пола; tg — спрашиваем не градусы, а тангенс; flat — куда рисовать уголок 90°
type CubeRound = { ar: CubeArrow; cands: { id: string; to: QK }[]; shadowTo: QK; deg: string; options: string[]; why: string; plane?: Plane; tg?: boolean; flat?: [number, number, number] }
const CUBE_ROUNDS: CubeRound[] = [
    { ar: { foot: 'a', top: 'd1' }, shadowTo: 'd', cands: [{ id: 'ok', to: 'd' }, { id: 'n1', to: 'c' }, { id: 'n2', to: 'b' }], deg: '45°', options: ['30°', '45°', '90°'], why: 'Диагональ квадрата — 45°' },
    { ar: { foot: 'd', top: 'c1' }, shadowTo: 'c', cands: [{ id: 'n1', to: 'a' }, { id: 'ok', to: 'c' }, { id: 'n2', to: 'b' }], deg: '45°', options: ['45°', '60°', '0°'], why: 'Опять диагональ квадрата' },
    { ar: { foot: 'a', top: 'a1' }, shadowTo: 'a', cands: [], deg: '90°', options: ['0°', '45°', '90°'], why: 'Ребро стоит прямо: 90°' },
]
const makeCubeScene = (rounds: CubeRound[], summary: React.ComponentProps<typeof TypedLineWithParts>['parts'], nextLabel: string) => function CubeGame({ onSettled }: SceneProps) {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [found, setFound] = useState(false)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const r = rounds[round]
    const pl = r.plane ? PLANES[r.plane] : null
    const vertical = r.cands.length === 0
    useEffect(() => { if (typed && vertical) later(() => setAsk(true), 600) }, [typed, round]) // eslint-disable-line react-hooks/exhaustive-deps
    const cands: QCand[] = typed && !found && !vertical
        ? r.cands.map((c) => ({ id: c.id, a: r.ar.foot, b: c.to, seg: true, state: bad.includes(c.id) ? 'bad' : 'idle' }))
        : []
    const tap = (id: string) => {
        if (id === 'ok') {
            registerCombo(bad.length === 0); setFound(true); setWrong(null); later(() => setAsk(true), 2800)
        } else {
            registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase())
        }
    }
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= rounds.length) { setDone(true); return }
            setRound((x) => x + 1); setTyped(false); setBad([]); setFound(false); setAsk(false); setSolved(false)
        }, 2800)
    }
    return (
        <SceneBox>
            <TrialDifficulty n={round + 1} total={rounds.length} show={!!(!done)} layout="overlay" figure={<CubeTtp key={round} plane={r.plane} letters={!!r.plane} hide={r.ar.foot === 'a' && !r.plane ? ['b'] : []} arrow={r.ar} cands={cands} onCand={tap} perp={found && !vertical} shadow={found && !vertical}
                vArc={solved || (ask && !vertical) ? { foot: r.ar.foot, top: r.ar.top, to: vertical ? r.ar.foot : r.shadowTo, flat: r.flat, label: solved && !r.tg ? r.deg : solved ? 'φ' : '?' } : null} />}><TrialCounter n={round + 1} total={rounds.length} note={pl?.name} /></TrialDifficulty>
            <Blk dim={done}>
                {!ask
                    ? <TypedLineWithParts key={`q1-${round}`} parts={[{ text: `Плоскость — ${pl ? pl.name : 'пол'}. ` }, ...(vertical ? [{ text: 'Смотри на наклонную' }] : [{ text: 'Где ' }, { sticker: 'тень', ...SHD }, { text: '?' }])]} onSettled={() => later(() => setTyped(true), 300)} />
                    : <TypedLineWithParts key={`q2-${round}`} parts={[{ key: 'Чему равен' }, { text: r.tg ? ' tg ' : ' ' }, { sticker: r.tg ? 'угла' : 'угол', color: ANG }, { text: '?' }]} />}
            </Blk>
            {wrong && !found && !done && <Wrong text={wrong} />}
            {ask && !done && <Options key={`o-${round}`} options={r.options} correct={r.deg} onRight={right} />}
            {solved && !done && <Good>{r.why}</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={summary} onSettled={() => onSettled?.(nextLabel)} />
                </>
            )}
        </SceneBox>
    )
}
const CubeScene = makeCubeScene(CUBE_ROUNDS, [{ text: 'В кубе ' }, { sticker: 'тень', ...SHD }, { text: ' — отрезок на полу' }], 'Куб расколот')

// 5б. Плоскость — уже не пол: стенки и потолок
const WALL_ROUNDS: CubeRound[] = [
    { plane: 'right', ar: { foot: 'd', top: 'a1' }, shadowTo: 'd1', cands: [{ id: 'ok', to: 'd1' }, { id: 'n1', to: 'c' }, { id: 'n2', to: 'c1' }], deg: '45°', options: ['45°', '90°', '30°'], why: 'Опять диагональ квадрата: 45°' },
    { plane: 'back', ar: { foot: 'c', top: 'd1' }, shadowTo: 'c1', cands: [{ id: 'n1', to: 'b' }, { id: 'ok', to: 'c1' }, { id: 'n2', to: 'b1' }], deg: '45°', options: ['60°', '45°', '0°'], why: 'Стена сменилась, а 45° остались' },
    { plane: 'left', ar: { foot: 'a', top: 'd' }, shadowTo: 'a', cands: [], flat: [0, 0, 1], deg: '90°', options: ['0°', '90°', '45°'], why: 'Ребро торчит прямо из стенки' },
    { plane: 'front', ar: { foot: 'a1', top: 'b' }, shadowTo: 'a', cands: [{ id: 'n1', to: 'd' }, { id: 'n2', to: 'd1' }, { id: 'ok', to: 'a' }], deg: '45°', options: ['30°', '45°', '90°'], why: 'Диагональ боковой грани: 45°' },
    { plane: 'ceil', ar: { foot: 'a1', top: 'c' }, shadowTo: 'c1', cands: [{ id: 'n1', to: 'd1' }, { id: 'ok', to: 'c1' }, { id: 'n2', to: 'b1' }], tg: true, deg: '$\\dfrac{1}{\\sqrt{2}}$', options: ['$\\dfrac{1}{\\sqrt{2}}$', '$\\sqrt{2}$', '$1$'], why: 'Ребро делить на диагональ грани' },
]
const WallScene = makeCubeScene(WALL_ROUNDS, [{ text: 'Плоскостью работает ' }, { bold: 'любая' }, { text: ' стенка' }], 'Кручу куб в голове')

// 5в. Угадай, на какой стенке тень
type Guess = { plane: Plane; ar: CubeArrow; options: Plane[] }
const GUESS_ROUNDS: Guess[] = [
    { plane: 'right', ar: { foot: 'd', top: 'b1' }, options: ['right', 'floor', 'back'] },
    { plane: 'ceil', ar: { foot: 'c1', top: 'a' }, options: ['front', 'ceil', 'left'] },
    { plane: 'back', ar: { foot: 'b', top: 'd1' }, options: ['floor', 'right', 'back'] },
]
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
const GuessScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const r = GUESS_ROUNDS[round]
    const drawn = useLater(true, 3300)
    useEffect(() => { later(() => setAsk(true), round === 0 ? 4600 : 3000) }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= GUESS_ROUNDS.length) { setDone(true); return }
            setRound((x) => x + 1); setAsk(false); setSolved(false)
        }, 2600)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={GUESS_ROUNDS.length} layout="overlay" figure={<CubeTtp key={round} plane={r.plane} showFace={solved || done} letters arrow={r.ar} perp shadow />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ key: 'На какую грань' }, { text: ' легла ' }, { sticker: 'тень', ...SHD }, { text: '?' }]} />}
            </Blk>
            {ask && !done && <Options key={`o-${round}`} options={r.options.map((p) => cap(PLANES[p].name))} correct={cap(PLANES[r.plane].name)} onRight={right} />}
            {solved && !done && <Good>Туда упирается пунктир</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Куда пунктир — там и ' }, { sticker: 'тень', ...SHD }]} onSettled={() => onSettled?.('Вижу сквозь стены')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 6. СОБЕРИ ФОРМУЛУ: треугольник «наклонная — тень — перпендикуляр»
// ===================================================================
type Side = 'slant' | 'shadow' | 'perp'
const SIDE: Record<Side, { word: string; bg: string; ink: string }> = {
    slant: { word: 'наклонная', bg: SLANT, ink: HALO },
    shadow: { word: 'тень', bg: '#0A1013', ink: INK },
    perp: { word: 'перпендикуляр', bg: INK, ink: HALO },
}
const FORMULAS: { fn: string; top: Side; bottom: Side }[] = [
    { fn: 'sin', top: 'perp', bottom: 'slant' },
    { fn: 'cos', top: 'shadow', bottom: 'slant' },
    { fn: 'tg', top: 'perp', bottom: 'shadow' },
]
const Word = ({ s }: { s: Side }) => (
    <motion.span initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
        className="inline-block rounded-[3px] px-[5px] font-extrabold" style={{ background: SIDE[s].bg, color: SIDE[s].ink, boxShadow: s === 'shadow' ? 'inset 0 0 0 1px rgba(242,247,251,0.3)' : undefined }}>
        {SIDE[s].word}
    </motion.span>
)
const Slot = ({ value, active }: { value: Side | null; active: boolean }) => (
    <span className="flex h-10 w-40 items-center justify-center rounded-lg border-2 border-dashed" style={{ borderColor: value ? CORRECT_COLOR : SLANT, opacity: value || active ? 1 : 0.35 }}>
        {value ? <Word s={value} /> : <span className={cn('text-xl font-black', active && 'animate-slot-label')} style={{ color: SLANT }}>?</span>}
    </span>
)
const FormulaScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [got, setGot] = useState(0) // сколько мест заполнено
    const [bad, setBad] = useState<Side[]>([])
    const [wrong, setWrong] = useState<string | null>(null)
    const [ready, setReady] = useState(false)
    const [done, setDone] = useState(false)
    const [order, setOrder] = useState<Side[]>(['shadow', 'perp', 'slant'])
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const f = FORMULAS[round]
    const drawn = useLater(true, 3300)
    useEffect(() => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)) }, [round, got])
    const pick = (s: Side) => {
        const need = got === 0 ? f.top : f.bottom
        if (s !== need) { registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, s]); setWrong(pickWrongTryPhrase()); return }
        registerCombo(bad.length === 0); setBad([]); setWrong(null); setGot(got + 1)
        if (got === 1) later(() => {
            if (round + 1 >= FORMULAS.length) { setDone(true); return }
            setRound((x) => x + 1); setGot(0)
        }, 2000)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={FORMULAS.length} show={!!(ready && !done)} figure={<LineFig deg={42} perp shadow arc="φ" />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ text: 'Угол живёт в прямоугольном треугольнике' }]} onSettled={() => later(() => setReady(true), 500)} />}
            </Blk>
            {ready && !done && (
                <>
                    <div key={round} className="flex items-center justify-center gap-3 text-xl font-black text-[#F2F7FB]">
                        <span>{f.fn} <span style={{ color: ANG }}>φ</span> =</span>
                        <span className="flex flex-col items-center gap-1.5">
                            <Slot value={got >= 1 ? f.top : null} active={got === 0} />
                            <span className="h-[3px] w-44 rounded-full bg-[#F2F7FB]" />
                            <Slot value={got >= 2 ? f.bottom : null} active={got === 1} />
                        </span>
                    </div>
                    {got < 2 && (
                        <div key={`t-${round}-${got}`} className="drop-in-options flex w-full flex-wrap justify-center gap-2">
                            {order.map((s) => (
                                <button key={s} type="button" disabled={bad.includes(s)} onClick={() => pick(s)}
                                    className={cn('rounded-xl border-2 px-3 py-2.5 text-base font-black', bad.includes(s) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]')}>
                                    {SIDE[s].word}
                                </button>
                            ))}
                        </div>
                    )}
                    {wrong && got < 2 && <Wrong text={wrong} />}
                    {got === 2 && <Good>Собрано</Good>}
                </>
            )}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Нашёл две стороны — нашёл ' }, { sticker: 'угол', color: ANG }]} onSettled={() => onSettled?.('Треугольник мой')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 7. СЧИТАЕМ УГОЛ по числам
// ===================================================================
const NUM_ROUNDS: { deg: number; mirror: boolean; sides: { slant?: string; shadow?: string; perp?: string }; correct: string; options: string[]; why: string }[] = [
    { deg: 30, mirror: false, sides: { slant: '10', perp: '5' }, correct: '30°', options: ['30°', '45°', '60°'], why: 'sin φ = 5 / 10 — это 30°' },
    { deg: 45, mirror: true, sides: { shadow: '7', perp: '7' }, correct: '45°', options: ['30°', '45°', '90°'], why: 'tg φ = 7 / 7 = 1 — это 45°' },
    { deg: 60, mirror: false, sides: { slant: '8', shadow: '4' }, correct: '60°', options: ['30°', '45°', '60°'], why: 'cos φ = 4 / 8 — это 60°' },
]
const NumbersScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const r = NUM_ROUNDS[round]
    const drawn = useLater(true, 3300)
    useEffect(() => { later(() => setAsk(true), round === 0 ? 4600 : 3600) }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= NUM_ROUNDS.length) { setDone(true); return }
            setRound((x) => x + 1); setAsk(false); setSolved(false)
        }, 2800)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={NUM_ROUNDS.length} show={!!(!done)} figure={<LineFig key={round} deg={r.deg} mirror={r.mirror} perp shadow sides={r.sides} arc={solved || done ? r.correct : '?'} />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ key: 'Чему равен' }, { text: ' ' }, { sticker: 'угол', color: ANG }, { text: '?' }]} />}
            </Blk>
            {ask && !done && <Options key={`o-${round}`} options={r.options} correct={r.correct} onRight={right} />}
            {solved && !done && <Good>{r.why}</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Теперь — настоящая задача' }]} onSettled={() => onSettled?.('Давай ЕГЭ')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 8. ЗАДАЧА ЕГЭ: диагональ куба и основание
// ===================================================================
const EGE_TEXT = '{{cube|Дан куб ABCDA₁B₁C₁D₁.}}\nНайдите тангенс угла между {{line|диагональю AC₁}} и {{plane|плоскостью ABCD}}.'
const EGE_AR: CubeArrow = { foot: 'a', top: 'c1' }
const EgeScene = ({ onSettled }: SceneProps) => {
    // 0 условие печатается · 1 кнопка-цель · 2 тень (тап) · 3 длина тени · 4 тангенс · 5 ответ
    const [st, setSt] = useState(0)
    const [focus, setFocus] = useState<string | null>(null)
    const [showOpts, setShowOpts] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [found, setFound] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    // порядок: вопрос → пауза → подсветка условия → варианты
    const step = (n: number, key: string) => { setSt(n); setShowOpts(false); setFocus(null); later(() => setFocus(key), 1000); later(() => setShowOpts(true), 1900) }
    const cands: QCand[] = st === 2 && showOpts && !found
        ? ([['ok', 'c'], ['n1', 'd'], ['n2', 'b']] as [string, QK][]).map(([id, to]) => ({ id, a: 'a', b: to, seg: true, state: bad.includes(id) ? 'bad' : 'idle' }))
        : []
    const tap = (id: string) => {
        if (id === 'ok') { registerCombo(bad.length === 0); setFound(true); setWrong(null); later(() => step(3, 'cube'), 3000) }
        else { registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase()) }
    }
    return (
        <SceneBox>
            <EgeTaskCard text={EGE_TEXT} typed focus={focus} onTyped={() => later(() => setSt(1), 600)} />
            {st >= 1 && <CubeTtp letters hide={['b']} edge={st >= 3 ? { a: 'c', b: 'c1', text: '1', side: 'right' } : null} arrow={EGE_AR} cands={cands} onCand={tap} perp={found} shadow={found}
                vArc={st >= 2 && found ? { foot: 'a', top: 'c1', label: 'φ' } : null} />}
            {st === 1 && <AckBtn label="Найти тангенс" onClick={() => step(2, 'plane')} />}
            {st === 2 && <TypedLineWithParts key="s2" parts={[{ key: 'Где' }, { text: ' ' }, { sticker: 'тень', ...SHD }, { text: ' диагонали?' }]} />}
            {st === 2 && wrong && !found && <Wrong text={wrong} />}
            {st === 3 && (
                <>
                    <TypedLineWithParts key="s3" parts={[{ text: 'Пусть ребро 1. ' }, { sticker: 'Тень', ...SHD }, { text: ' AC = ?' }]} />
                    {showOpts && <Options key="o3" options={['$\\sqrt{2}$', '$2$', '$1$']} correct={'$\\sqrt{2}$'} onRight={() => later(() => step(4, 'line'), 1500)} />}
                </>
            )}
            {st === 4 && (
                <>
                    <TypedLineWithParts key="s4" parts={[{ text: 'Перпендикуляр CC₁ = 1. tg ' }, { sticker: 'φ', color: ANG }, { text: ' = ?' }]} />
                    {showOpts && <Options key="o4" cols={2} options={['$\\dfrac{1}{\\sqrt{2}}$', '$\\sqrt{2}$', '$1$', '$\\dfrac{1}{\\sqrt{3}}$']} correct={'$\\dfrac{1}{\\sqrt{2}}$'} onRight={() => later(() => setSt(5), 1200)} />}
                </>
            )}
            {st >= 5 && (
                <>
                    <LocalAnswerConfetti />
                    <div className="text-center text-xl font-black text-[#F2F7FB]"><MathText>{'$\\mathrm{tg}\\,\\varphi = \\dfrac{CC_1}{AC} = \\dfrac{1}{\\sqrt{2}}$'}</MathText></div>
                    <TypedLineWithParts parts={[{ text: 'Задача ЕГЭ решена 🔥' }]} onSettled={() => onSettled?.('Это было легально?')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// КВИЗ
// ===================================================================
const QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <><Sticker value="Угол" color={ANG} /> меряем между наклонной и…</>,
        renderOptions: () => ['Её тенью', 'Любой линией', 'Перпендикуляром'],
        correct: 0,
        feedback: 'Только тень. Она же проекция.',
    },
    {
        renderPrompt: () => <>Какой тут <Sticker value="угол" color={ANG} />?</>,
        renderFigure: () => <LineFig deg={90} perp shadow arc="?" still />,
        renderOptions: () => ['90°', '0°', '45°'],
        correct: 0,
        feedback: 'Стоит прямо, тень — точка. Это 90°.',
    },
    {
        renderPrompt: () => <>Наклонная легла на плоскость. <Sticker value="Угол" color={ANG} />?</>,
        renderFigure: () => <LineFig deg={0} shadow still />,
        renderOptions: () => ['0°', '90°', '180°'],
        correct: 0,
        feedback: 'Наклонная совпала со своей тенью: 0°.',
    },
    {
        renderPrompt: () => <><Sticker value="Угол" color={ANG} /> с полом?</>,
        renderFigure: () => <CubeTtp arrow={{ foot: 'd', top: 'a1' }} perp shadow still />,
        renderOptions: () => ['45°', '90°', '60°'],
        correct: 0,
        feedback: 'Диагональ грани-квадрата: 45°.',
    },
    {
        renderPrompt: () => <>Найди <Sticker value="угол" color={ANG} /></>,
        renderFigure: () => <LineFig deg={30} mirror perp shadow arc="?" sides={{ slant: '12', perp: '6' }} still />,
        renderOptions: () => ['30°', '60°', '45°'],
        correct: 0,
        feedback: 'sin φ = 6 / 12. Это 30°.',
    },
    {
        renderPrompt: () => <><Sticker value="Угол" color={ANG} /> с правой стенкой?</>,
        renderFigure: () => <CubeTtp plane="right" letters arrow={{ foot: 'c', top: 'b1' }} still />,
        renderOptions: () => ['45°', '90°', '30°'],
        correct: 0,
        feedback: 'Тень идёт по ребру CC₁, наклонная — диагональ задней грани.',
    },
    {
        renderPrompt: () => <><Sticker value="Угол" color={ANG} /> с потолком?</>,
        renderFigure: () => <CubeTtp plane="ceil" letters arrow={{ foot: 'd1', top: 'd' }} still />,
        renderOptions: () => ['90°', '0°', '45°'],
        correct: 0,
        feedback: 'Ребро BB₁ входит в потолок прямо.',
    },
    {
        renderPrompt: () => <>Тень потерялась. Что делаем?</>,
        renderOptions: () => ['Перпендикуляр', 'Объявление', 'Ждём полудня', 'Зовём кота'],
        correct: 0,
        feedback: 'Опускаем перпендикуляр — тень находится сразу.',
    },
    {
        renderPrompt: () => <>Под каким углом смотришь на задачи?</>,
        renderOptions: () => ['Свысока, все 90°', 'Под острым и дерзким', 'Прямо им в глаза', 'Под углом на 100 баллов'],
        correct: 0,
        allCorrect: true,
        feedback: 'Наклонная, тень, угол — всё твоё.',
    },
]

// ===================================================================
// Общий каркас стерео-урока: сцены → «Проверим себя» + админская карта этапов.
type Props = { question: QuestionType; onAnswer: (answer: string) => void; onComplete: (isCorrect: boolean) => void; isAdmin?: boolean }
export const StereoLesson = ({ scenes, labels, quiz, onAnswer, onComplete, isAdmin = false }: Props & { scenes: ((p: SceneProps) => JSX.Element)[]; labels: string[]; quiz: ConceptQuizItem[] }) => {
    const [view, setView] = useState({ phase: 'concept' as 'concept' | 'quiz', start: 0, nonce: 0 })
    const [cur, setCur] = useState(0)
    const finished = useRef(false)
    const finish = (hadMistake: boolean) => {
        if (finished.current) return
        finished.current = true
        onComplete(!hadMistake)
        onAnswer(hadMistake ? 'wrong' : 'right')
    }
    const jump = (key: string) => {
        const [phase, i] = key.split(':')
        setCur(0)
        setView((v) => ({ phase: phase as 'concept' | 'quiz', start: Number(i), nonce: v.nonce + 1 }))
    }
    const entries: AdminMapEntry[] = [
        ...scenes.map((_, i) => ({ dotKey: `s${i}`, label: labels[i], jumpKey: `concept:${i}`, isActive: view.phase === 'concept' && view.start + cur === i, color: MAP_INTRO_COLOR })),
        ...quiz.map((_, i) => ({ dotKey: `q${i}`, label: `Вопрос ${i + 1}/${quiz.length}`, jumpKey: `quiz:${i}`, isActive: view.phase === 'quiz' && view.start + cur === i, color: MAP_PRACTICE_COLOR })),
    ]
    return (
        <>
            <WalkProgress entries={entries} />
            {isAdmin && <AdminSceneMap enabled entries={entries} onJump={jump} />}
            {view.phase === 'concept'
                ? <ConceptPhase key={view.nonce} scenes={scenes.slice(view.start)} onStep={setCur} onDone={() => jump('quiz:0')} />
                : <ConceptQuizPhase key={view.nonce} items={quiz.slice(view.start)} onStep={setCur} onDone={finish} />}
        </>
    )
}

const SCENES = [MainScene, TiltScene, WhereShadowScene, WhereAngleScene, CubeScene, WallScene, GuessScene, FormulaScene, NumbersScene, EgeScene]
const SCENE_LABELS = ['Что такое угол', 'Наклони сам', 'Где тень?', 'Где угол?', 'Куб: пол', 'Куб: стенки и потолок', 'Угадай грань', 'Собери формулу', 'Считаем угол', 'Задача ЕГЭ']

export const TypeLineAngle = (props: Props) => <StereoLesson {...props} scenes={SCENES} labels={SCENE_LABELS} quiz={QUIZ} />
