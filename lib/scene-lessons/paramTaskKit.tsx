'use client'

// «Стенд» разборов задач ЕГЭ №18 (параметр) по шаблону планиметрии (planKit/plan17kit):
// первая сцена — условие читается по словам, куски горят маркером и рядом рисуется график;
// дальше колода шагов под графиком: строки, мини-вопросы, вычисления, ползунок параметра (как в Desmos), нажатие на график.
// График не перерисовывается: меняется только spec (новые линии дорисовываются, ненужные бледнеют — `pale`).
// Цвета: параметр и подвижная линия — фиолетовый, неподвижные графики — белый/голубой, точки пересечения — зелёные, ключевое — золотой.

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { EgeTaskCard, readWords } from '@/components/geometry/ege-task-card'
import { AckButton, After, ChoiceGame, Note, type ChoiceRound, type Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { bounce, DARK, FONT, GOLD } from '@/components/geometry/plot-kit'
import { playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { NumLine, type NLSpec } from './paramNumLine'
import { CalcNotes, CalcOptions, Line, Prompt, useBringIntoView, type CalcRow } from './planKit'
import type { SceneTrial } from './types'

export const PC = {
    param: GGEGE_PALETTE.purple.button, blue: GGEGE_PALETTE.blue.button, orange: GGEGE_PALETTE.orange.button,
    green: GGEGE_PALETTE.green.button, teal: GGEGE_PALETTE.teal.button, white: '#F2F7FB', sky: '#7dd3fc', gold: GOLD,
}
export const nrm = (n: number) => String(Math.round(n * 1000) / 1000).replace('-', '−').replace('.', ',')

// ---------- Описание графика ----------
export type PP = [number, number]
export type PCurve = { id: string; pts: (PP | null)[]; c?: string; w?: number; dash?: boolean; d?: number /* задержка дорисовки, с */ }
export type PFill = { id: string; pts: PP[]; c?: string; o?: number }
export type PDot = { id: string; x: number; y: number; name?: string; c?: string; open?: boolean; pulse?: boolean; dx?: number; dy?: number }
export type PText = { id: string; x: number; y: number; t: string; c?: string; anchor?: 'start' | 'middle' | 'end' }
export type PSpec = {
    win: { x: [number, number]; y: [number, number] }
    tx?: number[]; ty?: number[]            // подписи на осях (по умолчанию — целые)
    curves?: PCurve[]; fills?: PFill[]; dots?: PDot[]; texts?: PText[]
    mv?: { pts: (PP | null)[]; c?: string }  // подвижная линия (ползунок)
    pale?: string[]                          // id бледных элементов
    hit?: string[]                           // найденные нажатием
    tapOnly?: string[]                       // что можно нажать
    bad?: string | null
    cf?: string[]                            // активные куски условия
    hl?: (PP | null)[]                       // зелёная толстая подсветка (часть линии, где всё подходит)
    xlab?: string; ylab?: string             // имена осей (по умолчанию x и y)
    nl?: NLSpec                              // числовая ось параметра (аналитические разборы): рисуется вместо графика
}

// ---------- Построители (мировые координаты) ----------
export const sample = (f: (x: number) => number, x0: number, x1: number, n = 120): PP[] =>
    Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, f(x)] as PP })
export const fnC = (id: string, f: (x: number) => number, x0: number, x1: number, o: Partial<PCurve> = {}): PCurve => ({ id, pts: sample(f, x0, x1), ...o })
export const lineC = (id: string, k: number, b: number, x0: number, x1: number, o: Partial<PCurve> = {}): PCurve => ({ id, pts: [[x0, k * x0 + b], [x1, k * x1 + b]], ...o })
export const vertC = (id: string, x: number, y0: number, y1: number, o: Partial<PCurve> = {}): PCurve => ({ id, pts: [[x, y0], [x, y1]], ...o })
export const circC = (id: string, cx: number, cy: number, r: number, o: Partial<PCurve> = {}, a0 = 0, a1 = 360): PCurve => ({
    id, pts: Array.from({ length: 121 }, (_, i) => { const t = ((a0 + ((a1 - a0) * i) / 120) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as PP }), ...o,
})
export const fillC = (id: string, top: (x: number) => number, bottom: (x: number) => number, x0: number, x1: number, c: string = PC.param, o = 0.2): PFill => ({
    id, c, o, pts: [...sample(top, x0, x1, 80), ...sample(bottom, x0, x1, 80).reverse()],
})
// Многоугольник-заливка по точкам (область неравенства, внутренность окружности)
export const polyFill = (id: string, pts: PP[], c: string = PC.param, o = 0.2): PFill => ({ id, pts, c, o })
// Дуга окружности только там, где выполняется условие (части вне условия — разрыв)
export const arcWhere = (id: string, cx: number, cy: number, r: number, ok: (x: number, y: number) => boolean, o: Partial<PCurve> = {}): PCurve => ({
    id, ...o, pts: Array.from({ length: 241 }, (_, i) => { const t = (i * Math.PI) / 120; const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t); return ok(x, y) ? ([x, y] as PP) : null }),
})
// Зелёные точки пересечения (id h0, h1, …)
export const hitDots = (pts: PP[], pulse = false): PDot[] => pts.map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse }))
// Окружность как подвижная линия
export const mvCirc = (cx: number, cy: number, r: number, c: string = PC.param): NonNullable<PSpec['mv']> => ({ pts: circC('m', cx, cy, r).pts, c })

// Прямая y = kx + b, обрезанная по окну (подвижная)
export const mvLine = (k: number, b: number, win: PSpec['win'], c: string = PC.param): NonNullable<PSpec['mv']> => {
    let xa = win.x[0], xb = win.x[1]
    if (k !== 0) { const t1 = (win.y[0] - b) / k, t2 = (win.y[1] - b) / k; xa = Math.max(xa, Math.min(t1, t2)); xb = Math.min(xb, Math.max(t1, t2)) }
    return { pts: [[xa, k * xa + b], [xb, k * xb + b]], c }
}

// ---------- Рисунок ----------
const W = 340
const pathOf = (pts: (PP | null)[], X: (x: number) => number, Y: (y: number) => number, y0: number, y1: number) => {
    const lo = y0 - 4, hi = y1 + 4
    let d = '', pen = false
    for (const p of pts) {
        if (!p || !isFinite(p[1])) { pen = false; continue }
        d += `${pen ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(Math.max(lo, Math.min(hi, p[1]))).toFixed(1)} `
        pen = true
    }
    return d
}
const defTicks = (a: number, b: number) => {
    const span = b - a, step = span > 24 ? 5 : span > 12 ? 2 : 1
    const out: number[] = []
    for (let v = Math.ceil(a / step) * step; v <= b; v += step) if (v !== 0) out.push(v)
    return out
}

export const PFig = (p: { spec: PSpec; onTap?: (id: string) => void; max?: number }) => (p.spec.nl ? <NumLine nl={p.spec.nl} max={p.max} /> : <PFigPlot {...p} />)
const PFigPlot = ({ spec, onTap, max = 420 }: { spec: PSpec; onTap?: (id: string) => void; max?: number }) => {
    const { win } = spec
    const [x0, x1] = win.x, [y0, y1] = win.y
    const H = Math.max(200, Math.min(380, Math.round((W * (y1 - y0)) / (x1 - x0))))
    const X = (x: number) => ((x - x0) / (x1 - x0)) * W, Y = (y: number) => ((y1 - y) / (y1 - y0)) * H
    const ax = Math.min(Math.max(Y(0), 0), H), ay = Math.min(Math.max(X(0), 0), W)
    const tick = { fontSize: 15, fontWeight: 800, fill: '#8B98A1', stroke: DARK, strokeWidth: 5, strokeLinejoin: 'round', paintOrder: 'stroke', style: FONT } as const
    const tx = spec.tx ?? defTicks(x0, x1), ty = spec.ty ?? defTicks(y0, y1)
    const pale = (id: string) => spec.pale?.includes(id)
    const op = (id: string) => (pale(id) ? 0.18 : 1)
    const hit = (id: string) => spec.hit?.includes(id)
    const can = (id: string) => !!onTap && !pale(id)
    const clip = `pf${useId().replace(/:/g, '')}`
    return (
        <svg viewBox={`-26 -14 ${W + 44} ${H + 40}`} className="w-full select-none overflow-visible" style={{ maxWidth: max }}>
            <defs><clipPath id={clip}><rect x={-2} y={-2} width={W + 4} height={H + 4} /></clipPath></defs>
            <g opacity={0.9}>
                <line x1={0} y1={ax} x2={W + 8} y2={ax} stroke="#8B98A1" strokeWidth={2.5} />
                <path d={`M${W + 8} ${ax} l-9 -5 M${W + 8} ${ax} l-9 5`} stroke="#8B98A1" strokeWidth={2.5} strokeLinecap="round" fill="none" />
                <line x1={ay} y1={H} x2={ay} y2={-8} stroke="#8B98A1" strokeWidth={2.5} />
                <path d={`M${ay} -8 l-5 9 M${ay} -8 l5 9`} stroke="#8B98A1" strokeWidth={2.5} strokeLinecap="round" fill="none" />
                {tx.filter((v) => v > x0 && v < x1).map((v) => <line key={`x${v}`} x1={X(v)} y1={ax - 4} x2={X(v)} y2={ax + 4} stroke="#8B98A1" strokeWidth={2} />)}
                {ty.filter((v) => v > y0 && v < y1).map((v) => <line key={`y${v}`} x1={ay - 4} y1={Y(v)} x2={ay + 4} y2={Y(v)} stroke="#8B98A1" strokeWidth={2} />)}
            </g>
            <g clipPath={`url(#${clip})`}>
                {(spec.fills ?? []).map((f) => (
                    <motion.path key={f.id} d={`M${f.pts.map((p) => `${X(p[0]).toFixed(1)} ${Y(Math.max(y0 - 4, Math.min(y1 + 4, p[1]))).toFixed(1)}`).join(' L')} Z`} fill={f.c ?? PC.param}
                        initial={{ opacity: 0 }} animate={{ opacity: pale(f.id) ? 0.05 : f.o ?? 0.2 }} transition={{ duration: 0.6 }} />
                ))}
                {(spec.curves ?? []).map((c) => {
                    const d = pathOf(c.pts, X, Y, y0, y1)
                    const col = hit(c.id) ? PC.green : spec.bad === c.id ? '#DC605B' : c.c ?? PC.white
                    return (
                        <g key={c.id} style={{ opacity: op(c.id), transition: 'opacity .5s' }}>
                            <path d={d} stroke={DARK} strokeWidth={(c.w ?? 5) + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={c.dash ? '3 11' : undefined} />
                            <motion.path d={d} stroke={col} strokeWidth={c.w ?? 5} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={c.dash ? '3 11' : undefined}
                                initial={{ pathLength: c.dash ? 1 : 0, opacity: c.dash ? 0 : 1 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: c.dash ? 0.5 : 0.9, delay: c.d ?? 0 }} />
                            {can(c.id) && <path d={d} stroke="transparent" strokeWidth={26} fill="none" style={{ cursor: 'pointer' }} onClick={() => onTap?.(c.id)} />}
                        </g>
                    )
                })}
                {spec.hl && <path d={pathOf(spec.hl, X, Y, y0, y1)} stroke={PC.green} strokeWidth={9} strokeLinecap="round" fill="none" />}
                {spec.mv && (
                    <g>
                        <path d={pathOf(spec.mv.pts, X, Y, y0, y1)} stroke={DARK} strokeWidth={11} strokeLinecap="round" fill="none" />
                        <path d={pathOf(spec.mv.pts, X, Y, y0, y1)} stroke={spec.mv.c ?? PC.param} strokeWidth={5.5} strokeLinecap="round" fill="none" />
                    </g>
                )}
            </g>
            {(spec.dots ?? []).map((p) => {
                const c = hit(p.id) ? PC.green : spec.bad === p.id ? '#DC605B' : p.c ?? PC.gold
                return (
                    <g key={p.id} style={{ opacity: op(p.id), transition: 'opacity .5s' }}>
                        {p.pulse && <motion.circle cx={X(p.x)} cy={Y(p.y)} r={13} fill="none" stroke={c} strokeWidth={3} animate={{ scale: [1, 1.7, 1], opacity: [1, 0.2, 1] }} transition={{ duration: 1.3, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
                        <motion.circle cx={X(p.x)} cy={Y(p.y)} r={9} fill={p.open ? DARK : c} stroke={p.open ? c : DARK} strokeWidth={p.open ? 4 : 3}
                            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={bounce} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                        {p.name && <motion.text x={X(p.x) + (p.dx ?? 13)} y={Y(p.y) + (p.dy ?? -11)} fontSize={21} fontWeight={900} fill={c} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={FONT}
                            initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...bounce, delay: 0.25 }}>{p.name}</motion.text>}
                        {can(p.id) && <circle cx={X(p.x)} cy={Y(p.y)} r={24} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onTap?.(p.id)} />}
                    </g>
                )
            })}
            {/* цифры и буквы осей — поверх любых графиков и точек, с тёмной обводкой */}
            <g pointerEvents="none">
                <text x={W + 4} y={ax - 8} textAnchor="end" {...tick}>{spec.xlab ?? 'x'}</text>
                <text x={ay + 9} y={4} {...tick}>{spec.ylab ?? 'y'}</text>
                {tx.filter((v) => v > x0 && v < x1).map((v) => <text key={`x${v}`} x={X(v)} y={ax + 19} textAnchor="middle" {...tick}>{nrm(v)}</text>)}
                {ty.filter((v) => v > y0 && v < y1).map((v) => <text key={`y${v}`} x={ay - 8} y={Y(v) + 5} textAnchor="end" {...tick}>{nrm(v)}</text>)}
                <text x={ay - 8} y={ax + 19} textAnchor="end" {...tick}>0</text>
            </g>
            {(spec.texts ?? []).map((t) => (
                <motion.text key={t.id} x={X(t.x)} y={Y(t.y)} textAnchor={t.anchor ?? 'start'} fontSize={20} fontWeight={900} fill={t.c ?? PC.white} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={{ ...FONT, opacity: op(t.id) }}
                    initial={{ opacity: 0, scale: 1.8 }} animate={{ opacity: op(t.id), scale: 1 }} transition={bounce}>{t.t}</motion.text>
            ))}
        </svg>
    )
}

// ---------- Колода шагов ----------
export type ParamGoal = { text: React.ReactNode; ok: (a: number) => boolean; note: string }
export type SlideStep = {
    range: [number, number]; step: number; init: number
    eq: (a: number) => React.ReactNode                 // подпись «y = 3x + a» с живым числом
    build: (a: number) => Partial<PSpec>               // подвижная линия и точки при данном a
    info?: (a: number) => string                       // «Общих точек: 2»
    goals: ParamGoal[]
}
export type TapStep = { prompt: React.ReactNode; answers: string[]; ok: string; why: string; patch?: (found: string[]) => Partial<PSpec> }
export type DStep =
    | { k: 'upd'; patch: Partial<PSpec> }
    | { k: 'pause'; ms: number }
    | { k: 'line'; node: React.ReactNode; ms?: number }
    | { k: 'ack'; label: string }
    | { k: 'calc'; rows: CalcRow[] }
    | { k: 'choice'; round: ChoiceRound; onCorrect?: Partial<PSpec> }
    | { k: 'tap'; step: TapStep }
    | { k: 'slide'; s: SlideStep }
export const upd = (patch: Partial<PSpec>): DStep => ({ k: 'upd', patch })
export const pause = (ms: number): DStep => ({ k: 'pause', ms })
export const line = (node: React.ReactNode, ms?: number): DStep => ({ k: 'line', node: typeof node === 'string' ? <MathText>{node}</MathText> : node, ms })
export const ack = (label: string): DStep => ({ k: 'ack', label })
export const calc = (rows: CalcRow[]): DStep => ({ k: 'calc', rows })
export const tapP = (step: TapStep): DStep => ({ k: 'tap', step })
export const slide = (s: SlideStep): DStep => ({ k: 'slide', s })
export const askRound = (prompt: string, options: string[], hint: string): ChoiceRound => {
    const n = Math.max(...options.map((o) => o.length))
    const layout = options.length === 4 && n <= 5 ? { row: true } : n <= 26 ? { pair: true } : { compact: true }
    return { prompt, options, correct: options[0], hint, ...layout }
}
export const look = (prompt: string, options: string[], hint: string, onCorrect?: Partial<PSpec>): DStep => ({ k: 'choice', round: askRound(prompt, options, hint), onCorrect })

export type DeckCond = { text: string; colors?: Record<string, string>; only?: boolean }
const condShown = (cond: DeckCond, cf?: string[]) => {
    if (!cond.only || !cf?.length) return cond.text
    const parts = [...cond.text.matchAll(/\{\{([^|}]+)\|((?:[^{}]|\{[^{}]*\})+?)\}\}/g)].filter((m) => cf.includes(m[1])).map((m) => m[0])
    return parts.length ? parts.join('\n') : cond.text
}

// Шаг «двигай параметр»: ползунок как в Desmos, график меняется вживую, цели по очереди
const SlideGame = ({ s, onLive, onDone }: { s: SlideStep; onLive: (p: Partial<PSpec>) => void; onDone: () => void }) => {
    const [a, setA] = useState(s.init)
    const [r, setR] = useState(0)
    const goal = s.goals[r]
    const done = goal.ok(a)
    const doneRef = useRef(onDone); doneRef.current = onDone
    const liveRef = useRef(onLive); liveRef.current = onLive
    useEffect(() => { liveRef.current(s.build(a)) }, [a]) // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= s.goals.length) doneRef.current(); else setR(r + 1) }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <TrialDifficulty n={r + 1} total={s.goals.length}>
                <TrialCounter n={r + 1} total={s.goals.length} />
                <div className="w-full text-center text-xl font-black text-[#F2F7FB] pr-14"><motion.div key={r} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>{typeof goal.text === 'string' ? <MathText>{goal.text}</MathText> : goal.text}</motion.div></div>
            </TrialDifficulty>
            <div className="text-2xl font-black text-[#F2F7FB]">{s.eq(a)}</div>
            <div className="min-h-[26px] text-lg font-black text-[#F2F7FB] text-center">{s.info?.(a)}</div>
            {done ? <Note ok>{goal.note}</Note> : (
                <div className="w-full max-w-[320px] flex items-center gap-3">
                    <span className="text-lg font-black" style={{ color: PC.param }}>{nrm(s.range[0])}</span>
                    <input type="range" min={s.range[0]} max={s.range[1]} step={s.step} value={a}
                        onChange={(e) => { setA(Number(e.target.value)); playJustClick() }}
                        className="flex-1 h-3 cursor-pointer appearance-none rounded-full bg-[#2C3B44] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#10181C] [&::-webkit-slider-thumb]:bg-[#CE82FF] [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#10181C] [&::-moz-range-thumb]:bg-[#CE82FF]" />
                    <span className="text-lg font-black" style={{ color: PC.param }}>{nrm(s.range[1])}</span>
                </div>
            )}
        </div>
    )
}

export const ParamDeck = ({ spec: initial, steps, onDone, max, cond }: { spec: PSpec; steps: DStep[]; onDone: () => void; max?: number; cond?: DeckCond }) => {
    const [i, setI] = useState(0)
    const [spec, setSpec] = useState<PSpec>(initial)
    const [live, setLive] = useState<Partial<PSpec>>({})
    const [found, setFound] = useState<string[]>([])
    const [bad, setBad] = useState<string | null>(null)
    const [notes, setNotes] = useState<{ rows: CalcRow[]; idx: number } | null>(null)
    const next = (from: number) => () => {
        if (from === steps.length - 1) { onDone(); return }
        setI((cur) => (cur === from ? from + 1 : cur))
    }
    let shown = -1
    for (let j = 0; j <= i; j++) if (['line', 'choice', 'tap', 'slide'].includes(steps[j].k)) shown = j
    const visible = shown >= 0 ? steps[shown] : null
    const cur = steps[i]
    const ref = useBringIntoView(i)
    const tapRef = useRef<(id: string) => void>()
    useEffect(() => {
        if (cur.k === 'upd') { setLive({}); setSpec((s) => ({ ...s, ...cur.patch })); const t = setTimeout(next(i), 60); return () => clearTimeout(t) }
        if (cur.k === 'calc') setNotes({ rows: cur.rows, idx: 0 })
        if (cur.k === 'tap') { setFound([]); setBad(null) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])
    const tapping = cur.k === 'tap' && visible?.k === 'tap'
    const patched = visible?.k === 'tap' && visible.step.patch ? visible.step.patch(found) : {}
    const shownSpec: PSpec = { ...spec, ...(visible?.k === 'slide' ? live : {}), ...patched, hit: tapping || visible?.k === 'tap' ? found : spec.hit, bad, tapOnly: tapping ? visible.step.answers : undefined }
    const onTap = (id: string) => tapRef.current?.(id)
    tapRef.current = (id: string) => {
        if (!tapping || visible?.k !== 'tap' || found.includes(id)) return
        if (visible.step.answers.includes(id)) {
            const f = [...found, id]
            setFound(f); setBad(null); playJustClick()
            if (f.length === visible.step.answers.length) { showAnswerMeme(true); setTimeout(next(shown), 1500) }
        } else { setBad(id); setTimeout(() => setBad(null), 900) }
    }
    const allFound = visible?.k === 'tap' && found.length === visible.step.answers.length
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            {cond && <EgeTaskCard num={18} compact badge={false} text={condShown(cond, shownSpec.cf)} focus={shownSpec.cf ?? []} markColors={cond.colors ?? {}} />}
            <div className="w-full flex justify-center"><PFig spec={shownSpec} max={max} onTap={tapping ? onTap : undefined} /></div>
            {notes && <CalcNotes rows={notes.rows} idx={notes.idx} />}
            {visible?.k === 'line' && <div key={shown} className="w-full"><Line onDone={next(shown)} ms={visible.ms}>{visible.node}</Line></div>}
            {visible?.k === 'choice' && <div key={shown} className="w-full flex flex-col items-center"><ChoiceGame rounds={[visible.round]} onDone={next(shown)} onPick={() => { if (visible.onCorrect) setSpec((s) => ({ ...s, ...visible.onCorrect })) }} /></div>}
            {visible?.k === 'tap' && <div key={shown} className="w-full flex flex-col items-center gap-2"><Prompt>{visible.step.prompt}</Prompt>
                {allFound ? <Note ok>{visible.step.ok}</Note> : bad ? <Note ok={false}>{visible.step.why}</Note> : null}</div>}
            {visible?.k === 'slide' && <div key={shown} className="w-full"><SlideGame s={visible.s} onLive={setLive} onDone={next(shown)} /></div>}
            {cur.k === 'calc' && notes && notes.idx < cur.rows.length && <CalcOptions key={`c${i}${notes.idx}`} row={cur.rows[notes.idx]} onRight={() => { const last = notes.idx + 1 >= cur.rows.length; setNotes({ rows: cur.rows, idx: notes.idx + 1 }); if (last) setTimeout(next(i), 700) }} />}
            {cur.k === 'ack' && <AckButton key={`a${i}`} label={cur.label} onDone={next(i)} />}
            {cur.k === 'pause' && <After key={`p${i}`} ms={cur.ms} onDone={next(i)} />}
        </div>
    )
}
export const pdeck = (spec: PSpec, steps: DStep[], max?: number, cond?: DeckCond) => ({ t: 'custom' as const, render: (d: () => void) => <ParamDeck spec={spec} steps={steps} onDone={d} max={max} cond={cond} /> })

// ---------- Первая сцена: условие читается, куски горят маркером, график рисуется ----------
const wordMs = (w: string) => 60 + 11 * w.length + (/[.:;]$/.test(w) ? 300 : /,$/.test(w) ? 150 : 0)
export type PBeat = { patch?: Partial<PSpec>; wait?: number; ask?: { round: ChoiceRound; onCorrect?: Partial<PSpec> } }
const CondDraw = ({ text, colors, init, beats, onDone }: { text: string; colors: Record<string, string>; init: PSpec; beats: Record<string, PBeat[]>; onDone: () => void }) => {
    const words = useMemo(() => readWords(text), [text])
    const [lit, setLit] = useState(0)
    const [focus, setFocus] = useState<string[]>([])
    const [spec, setSpec] = useState<PSpec>(init)
    const [asking, setAsking] = useState<{ round: ChoiceRound; onCorrect?: Partial<PSpec>; res: () => void } | null>(null)
    useEffect(() => {
        let dead = false
        const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
        void (async () => {
            await sleep(700)
            for (let i = 0; i < words.length; i++) {
                const { word, key, last } = words[i]
                if (dead) return
                setLit(i + 1)
                await sleep(wordMs(word))
                if (key && last) {
                    setFocus([key])
                    await sleep(1300)
                    for (const b of beats[key] ?? []) {
                        if (dead) return
                        if (b.patch) setSpec((p) => ({ ...p, ...b.patch }))
                        if (b.ask) { const a = b.ask; await new Promise<void>((res) => setAsking({ round: a.round, onCorrect: a.onCorrect, res })) }
                        await sleep(b.wait ?? 700)
                    }
                    await sleep(500)
                    if (i + 1 < words.length) setFocus([])
                }
            }
            if (!dead) onDone()
        })()
        return () => { dead = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <EgeTaskCard num={18} compact badge={false} text={text} lit={lit} focus={focus} markColors={colors} bounce />
            <div className="w-full flex justify-center"><PFig spec={spec} max={420} /></div>
            {asking && <div key={asking.round.prompt} className="w-full flex flex-col items-center">
                <ChoiceGame rounds={[asking.round]} onPick={() => setSpec((p) => ({ ...p, ...asking.onCorrect }))} onDone={() => { const r = asking.res; setAsking(null); r() }} />
            </div>}
        </div>
    )
}
export const condScene = (p: { text: string; colors: Record<string, string>; init: PSpec; beats: Record<string, PBeat[]>; next: string }): Scene => ({
    title: 'Условие', next: p.next, parts: [{ t: 'custom', plain: true, keep: true, render: (d) => <CondDraw text={p.text} colors={p.colors} init={p.init} beats={p.beats} onDone={d} /> }],
})

export const dessertP = (text: string, options: string[]): SceneTrial => ({ tag: 'Десерт', text, options, answer: options[0], hint: '', allCorrect: true })
export const MT = MathText
