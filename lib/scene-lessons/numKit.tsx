'use client'

// Общие кусочки уроков раздела «№19: теория чисел» (lib/scene-lessons/num*.tsx).
// Только цифры и действия: ученик сам раскладывает, выбирает, жмёт; текста мало.
// Мини-игры: FactorGame (уголок простых множителей), ExpTable (НОД и НОК по степеням), MeanLevel (выровнять до среднего),
// MinFill (минимальная сумма), ParityLab (чётное/нечётное), MoveLab (ходы и инвариант), ModRing (остатки по кругу),
// Draft («Черновик» с тем, что держим перед глазами), squint/trick (плашки «Давай кое-что заметим» и «Фишка задачи»).

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil } from 'lucide-react'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { MathText } from '@/components/geometry/plain-math'
import { withStickers } from '@/components/geometry/ege-task-card'
import { SquintPlate } from '@/components/squint-plate'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import type { ChoiceRound, Part } from '@/components/geometry/scene-engine'
import type { SceneTrial } from './types'
import { TrickCard } from './planKit'

export const C_OK = '#A1D151'
export const C_BAD = '#DC605B'
export const C_PRIME = GGEGE_PALETTE.purple.button   // «ищем» / простое число
export const C_BLUE = GGEGE_PALETTE.blue.button
export const C_ORANGE = GGEGE_PALETTE.orange.button
export const C_TEAL = GGEGE_PALETTE.teal.button
const PANEL = '#161F23'
const EDGE = '#3A464E'
const INK = '#10181C'

// ===== Мелкие помощники =====
export const factorize = (n: number): Record<number, number> => {
    const out: Record<number, number> = {}
    let x = n
    for (let p = 2; p * p <= x; p++) while (x % p === 0) { out[p] = (out[p] ?? 0) + 1; x /= p }
    if (x > 1) out[x] = (out[x] ?? 0) + 1
    return out
}
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')
const sup = (e: number) => (e === 1 ? '' : `^{${e}}`)
export const factorTex = (f: Record<number, number>) =>
    Object.keys(f).map(Number).sort((a, b) => a - b).map((p) => `${p}${sup(f[p])}`).join(' \\cdot ')

const Btn = ({ children, onClick, tone = 'idle', disabled, className = '' }: { children: React.ReactNode; onClick?: () => void; tone?: 'idle' | 'ok' | 'bad' | 'hot'; disabled?: boolean; className?: string }) => {
    const col = tone === 'ok' ? C_OK : tone === 'bad' ? C_BAD : tone === 'hot' ? C_PRIME : EDGE
    return (
        <button type="button" disabled={disabled} onClick={onClick}
            className={`rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-xl font-black text-[#F2F7FB] transition-opacity active:border-b-0 disabled:opacity-40 ${className}`}
            style={{ borderColor: col, background: tone === 'idle' ? PANEL : `${col}22` }}>
            {children}
        </button>
    )
}
const AutoDone = ({ ms, done }: { ms: number; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}
const Tex = ({ children }: { children: string }) => <>{withStickers(children)}</>
const wrongBeep = () => playSound(WRONG_ANSWER_SOUND)

// ===== Часть-обёртки (plain) =====
// строки черновика помним по самой части: numModern превращает их в фишки шпаргалки
export const DRAFT_LINES = new WeakMap<object, { lines: string[]; title?: string }>()
export const draft = (lines: string[], opts?: { title?: string; keep?: boolean; hot?: number }): Part => {
    const part: Part = { t: 'custom', plain: true, keep: opts?.keep ?? true, render: (done) => <Draft lines={lines} title={opts?.title} hot={opts?.hot} done={done} /> }
    DRAFT_LINES.set(part, { lines, title: opts?.title })
    return part
}
export const squint = (text: string): Part =>
    ({ t: 'custom', plain: true, render: (done) => <><SquintPlate><Tex>{text}</Tex></SquintPlate><AutoDone ms={1700} done={done} /></> })
export const trick = (text: string, title?: string): Part =>
    ({ t: 'custom', plain: true, render: (done) => <><TrickCard title={title}><Tex>{text}</Tex></TrickCard><AutoDone ms={1700} done={done} /></> })

// ===== Черновик: то, что держим перед глазами =====
export const Draft = ({ lines, title = 'Черновик', hot, done }: { lines: string[]; title?: string; hot?: number; done: () => void }) => (
    <motion.div initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="w-full rounded-2xl border-2 border-dashed px-4 pb-3 pt-2.5" style={{ borderColor: '#F2C35B88', background: '#1D2327' }}>
        <div className="mb-1 flex items-center gap-1.5 text-[13px] font-black tracking-wide" style={{ color: '#F2C35B' }}><Pencil size={14} strokeWidth={3} />{title.toUpperCase()}</div>
        <div className="flex flex-col gap-0.5 text-center text-2xl font-black text-[#F2F7FB]">
            {lines.map((l, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.4 }}
                    style={hot === i ? { color: C_PRIME } : undefined}><Tex>{`$${l}$`}</Tex></motion.div>
            ))}
        </div>
        <AutoDone ms={600 + lines.length * 400} done={done} />
    </motion.div>
)

// ===== Уголок простых множителей =====
export const FactorGame = ({ n, onDone, primes = [2, 3, 5, 7, 11, 13, 17], hideResult = false }: { n: number; onDone: () => void; primes?: number[]; hideResult?: boolean }) => {
    const [steps, setSteps] = useState<{ v: number; p: number }[]>([])
    const [wrong, setWrong] = useState<number[]>([])
    const [fin, setFin] = useState(false)
    const cur = steps.length ? steps[steps.length - 1].v / steps[steps.length - 1].p : n
    const press = (p: number) => {
        if (fin || wrong.includes(p)) return
        if (cur % p !== 0) { setWrong((w) => [...w, p]); wrongBeep(); return }
        playJustClick()
        const next = [...steps, { v: cur, p }]
        setSteps(next); setWrong([])
        if (cur / p === 1) { setFin(true); setTimeout(onDone, hideResult ? 1200 : 1900) }
    }
    const f = factorize(n)
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="rounded-2xl border-2 px-5 py-3" style={{ borderColor: EDGE, background: PANEL }}>
                {steps.map((s, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center text-3xl font-black text-[#F2F7FB]">
                        <span className="w-24 pr-3 text-right tabular-nums">{s.v}</span>
                        <span className="border-l-[3px] pl-3" style={{ borderColor: C_PRIME, color: C_PRIME }}>{s.p}</span>
                    </motion.div>
                ))}
                <div className="flex items-center text-3xl font-black text-[#F2F7FB]">
                    <span className="w-24 pr-3 text-right tabular-nums" style={{ color: fin ? C_OK : undefined }}>{cur}</span>
                    {!fin && <span className="border-l-[3px] pl-3 text-[#8A99A3]" style={{ borderColor: EDGE }}>?</span>}
                </div>
            </div>
            {!fin && (
                <div className="flex flex-wrap justify-center gap-2 drop-in-options">
                    {primes.map((p) => <Btn key={p} tone={wrong.includes(p) ? 'bad' : 'idle'} disabled={wrong.includes(p)} onClick={() => press(p)}>{p}</Btn>)}
                </div>
            )}
            {fin && !hideResult && <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="text-3xl font-black text-[#F2F7FB]"><Tex>{`$${n} = ${factorTex(f)}$`}</Tex></motion.div>}
        </div>
    )
}

// ===== НОД и НОК по таблице степеней =====
export const ExpTable = ({ nums, mode, onDone }: { nums: number[]; mode: 'gcd' | 'lcm'; onDone: () => void }) => {
    const facs = useMemo(() => nums.map(factorize), [nums])
    const primes = useMemo(() => Array.from(new Set(facs.flatMap((f) => Object.keys(f).map(Number)))).sort((a, b) => a - b), [facs])
    const exps = (p: number) => facs.map((f) => f[p] ?? 0)
    const target = (p: number) => (mode === 'gcd' ? Math.min(...exps(p)) : Math.max(...exps(p)))
    const [col, setCol] = useState(0)
    const [got, setGot] = useState<number[]>([])
    const [bad, setBad] = useState<string | null>(null)
    const fin = col >= primes.length
    const tap = (r: number, c: number) => {
        if (fin || c !== col) return
        const p = primes[c]
        if (facs[r][p] ?? 0) { /* есть */ }
        if ((facs[r][p] ?? 0) !== target(p)) { setBad(`${r}-${c}`); wrongBeep(); setTimeout(() => setBad(null), 700); return }
        playJustClick()
        const g = [...got, target(p)]
        setGot(g); setCol(col + 1)
        if (c + 1 >= primes.length) setTimeout(onDone, 2200)
    }
    const value = primes.reduce((s, p, i) => s * Math.pow(p, got[i] ?? 0), 1)
    const hot = mode === 'gcd' ? 'меньшую' : 'большую'
    return (
        <div className="flex w-full flex-col items-center gap-3">
            {!fin && <div className="text-lg font-black text-[#F2F7FB]">Возьми {hot} степень у {primes[col]}</div>}
            <div className="w-full rounded-2xl border-2 p-2" style={{ borderColor: EDGE, background: PANEL }}>
                <div className="flex items-center">
                    <div className="w-[68px] shrink-0" />
                    {primes.map((p, c) => <div key={p} className="flex-1 text-center text-2xl font-black" style={{ color: c === col ? C_PRIME : '#8A99A3' }}>{p}</div>)}
                </div>
                {nums.map((n, r) => (
                    <div key={n} className="flex items-center">
                        <div className="w-[68px] shrink-0 pr-2 text-right text-xl font-black text-[#F2F7FB]">{n}</div>
                        {primes.map((p, c) => {
                            const e = facs[r][p] ?? 0
                            const active = c === col
                            const taken = c < col && e === got[c]
                            const key = `${r}-${c}`
                            return (
                                <button key={p} type="button" onClick={() => tap(r, c)}
                                    className="m-0.5 flex-1 rounded-lg border-2 py-2 text-xl font-black active:scale-95"
                                    style={{ borderColor: bad === key ? C_BAD : active ? C_PRIME : taken ? C_OK : '#2A353B', background: bad === key ? `${C_BAD}33` : active ? `${C_PRIME}15` : 'transparent', color: e === 0 ? '#5B6B75' : '#F2F7FB', opacity: c > col ? 0.35 : 1 }}>
                                    {e}
                                </button>
                            )
                        })}
                    </div>
                ))}
                <div className="mt-1 flex items-center border-t-2 pt-1" style={{ borderColor: EDGE }}>
                    <div className="w-[68px] shrink-0 pr-2 text-right text-lg font-black" style={{ color: C_OK }}>{mode === 'gcd' ? 'НОД' : 'НОК'}</div>
                    {primes.map((p, c) => (
                        <div key={p} className="m-0.5 flex-1 rounded-lg border-2 border-dashed py-2 text-center text-xl font-black" style={{ borderColor: c < got.length ? C_OK : '#2A353B', color: C_OK }}>
                            {c < got.length ? (got[c] === 0 ? '·' : <Tex>{`$${p}${sup(got[c])}$`}</Tex>) : ''}
                        </div>
                    ))}
                </div>
            </div>
            {fin && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.3 }}
                    className="text-3xl font-black text-[#F2F7FB]">
                    <Tex>{`$${mode === 'gcd' ? 'НОД' : 'НОК'} = ${primes.map((p, i) => (got[i] ? `${p}${sup(got[i])}` : '')).filter(Boolean).join(' \\cdot ')} = ${fmt(value)}$`}</Tex>
                </motion.div>
            )}
        </div>
    )
}

// ===== Выровнять столбики до среднего =====
export const MeanLevel = ({ values, onDone }: { values: number[]; onDone: () => void }) => {
    const [lev, setLev] = useState(false)
    const mx = Math.max(...values)
    const sum = values.reduce((s, v) => s + v, 0)
    const mean = sum / values.length
    const H = 120
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="flex items-end justify-center gap-2 rounded-2xl border-2 px-4 pt-3" style={{ borderColor: EDGE, background: PANEL, height: H + 34 }}>
                {values.map((v, i) => (
                    <div key={i} className="flex flex-col items-center justify-end" style={{ height: H + 14 }}>
                        <motion.div className="w-9 rounded-t-md" style={{ height: H, originY: 1, background: C_BLUE }}
                            animate={{ scaleY: (lev ? mean : v) / mx }} transition={{ type: 'spring', stiffness: 140, damping: 14, delay: lev ? i * 0.07 : 0 }} />
                        <div className="mt-1 text-lg font-black text-[#F2F7FB]">{lev ? fmtMean(mean) : v}</div>
                    </div>
                ))}
            </div>
            {!lev
                ? <Btn tone="hot" onClick={() => { playJustClick(); setLev(true); setTimeout(onDone, 2200) }}>Выровнять</Btn>
                : <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.7 }}
                    className="text-3xl font-black text-[#F2F7FB]"><Tex>{`$${values.length} \\cdot ${fmtMean(mean)} = ${fmtMean(sum)}$`}</Tex></motion.div>}
        </div>
    )
}
const fmtMean = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',')

// ===== Минимальная сумма: ставим самое маленькое возможное =====
export const MinFill = ({ first, count, limit, verb, onDone }: { first: number; count: number; limit: number; verb: 'больше' | 'меньше'; onDone: () => void }) => {
    const [vals, setVals] = useState<number[]>([first])
    const [wrong, setWrong] = useState<number[]>([])
    const prev = vals[vals.length - 1]
    const fin = vals.length >= count
    const opts = useMemo(() => {
        const o = [prev + 1, prev + 2, prev + 3, prev + 5]
        for (let i = o.length - 1; i > 0; i--) { const j = (i * 7 + prev) % (i + 1); [o[i], o[j]] = [o[j], o[i]] }
        return o
    }, [prev])
    const sum = vals.reduce((s, v) => s + v, 0)
    const pick = (v: number) => {
        if (wrong.includes(v)) return
        if (v !== prev + 1) { setWrong((w) => [...w, v]); wrongBeep(); return }
        playJustClick()
        setVals([...vals, v]); setWrong([])
        if (vals.length + 1 >= count) setTimeout(onDone, 2400)
    }
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-1.5">
                {Array.from({ length: count }, (_, i) => (
                    <motion.div key={i} animate={i < vals.length ? { scale: [0.7, 1.1, 1] } : {}} transition={{ duration: 0.35 }}
                        className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-b-4 text-xl font-black text-[#F2F7FB]"
                        style={{ borderColor: i < vals.length ? C_BLUE : i === vals.length ? C_PRIME : '#2A353B', borderStyle: i < vals.length ? 'solid' : 'dashed', background: i < vals.length ? `${C_BLUE}22` : 'transparent' }}>
                        {i < vals.length ? vals[i] : i === vals.length ? '?' : ''}
                    </motion.div>
                ))}
            </div>
            {!fin && <div className="text-lg font-black text-[#F2F7FB]">Самое маленькое следующее число</div>}
            {!fin && <div className="flex gap-2 drop-in-options">{opts.map((v) => <Btn key={v} tone={wrong.includes(v) ? 'bad' : 'idle'} disabled={wrong.includes(v)} onClick={() => pick(v)}>{v}</Btn>)}</div>}
            <div className="text-2xl font-black text-[#F2F7FB]"><Tex>{`$${vals.join('+')} = ${sum}$`}</Tex></div>
            {fin && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.5 }}
                    className="rounded-xl px-4 py-2 text-center text-xl font-black" style={{ background: sum > limit === (verb === 'больше') ? `${C_BAD}22` : `${C_OK}22`, color: sum > limit === (verb === 'больше') ? C_BAD : C_OK }}>
                    <Tex>{`$${sum} ${sum > limit ? '>' : '<'} ${limit}$`}</Tex>
                </motion.div>
            )}
        </div>
    )
}

// ===== Чётное / нечётное =====
export const ParityLab = ({ op, onDone }: { op: '+' | '·'; onDone: () => void }) => {
    const [a, setA] = useState(0)
    const [b, setB] = useState(0)
    const [seen, setSeen] = useState<string[]>(['00'])
    const key = `${a}${b}`
    const res = op === '+' ? (a + b) % 2 : (a * b) % 2
    const name = (v: number) => (v ? 'нечёт' : 'чёт')
    const flip = (which: 'a' | 'b') => {
        playJustClick()
        const na = which === 'a' ? 1 - a : a, nb = which === 'b' ? 1 - b : b
        const k = `${na}${nb}`
        if (which === 'a') setA(na); else setB(nb)
        if (!seen.includes(k)) {
            const s = [...seen, k]; setSeen(s)
            if (s.length === 4) setTimeout(onDone, 1800)
        }
    }
    const Card = ({ v, onClick }: { v: number; onClick: () => void }) => (
        <button type="button" onClick={onClick} className="w-28 rounded-2xl border-2 border-b-4 py-4 text-2xl font-black text-[#F2F7FB] active:border-b-0"
            style={{ borderColor: v ? C_ORANGE : C_BLUE, background: v ? `${C_ORANGE}22` : `${C_BLUE}22` }}>{name(v)}</button>
    )
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-3xl font-black text-[#F2F7FB]">
                <Card v={a} onClick={() => flip('a')} />
                <span>{op}</span>
                <Card v={b} onClick={() => flip('b')} />
            </div>
            <motion.div key={key} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                className="text-4xl font-black" style={{ color: res ? C_ORANGE : C_BLUE }}>= {name(res)}</motion.div>
            <div className="text-base font-bold text-[#8A99A3]">Найдено случаев: {seen.length} из 4</div>
        </div>
    )
}

// ===== Ходы и инвариант =====
export type Move = { label: string; apply: (s: number[]) => number[] }
export const MoveLab = ({ init, moves, view, metric, need, onDone, metricName }: {
    init: number[]; moves: Move[]; view: (s: number[]) => React.ReactNode; metric: (s: number[]) => number; metricName: string; need: number; onDone: () => void
}) => {
    const [s, setS] = useState(init)
    const [hist, setHist] = useState<number[]>([metric(init)])
    const go = (m: Move) => {
        if (hist.length > need) return
        const ns = m.apply(s)
        if (ns === s) { wrongBeep(); return }   // ход невозможен (берём из пустой коробки)
        playJustClick()
        setS(ns); const h = [...hist, metric(ns)]; setHist(h)
        if (h.length > need) setTimeout(onDone, 1400)
    }
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="w-full rounded-2xl border-2 px-3 py-3" style={{ borderColor: EDGE, background: PANEL }}>{view(s)}</div>
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-lg font-black text-[#F2F7FB]">
                <span className="text-[#8A99A3]">{metricName}:</span>
                {hist.map((h, i) => (
                    <motion.span key={i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                        className="min-w-9 rounded-lg px-2 py-0.5 text-center" style={{ background: h % 2 ? `${C_ORANGE}33` : `${C_BLUE}33`, color: h % 2 ? C_ORANGE : C_BLUE }}>{h}</motion.span>
                ))}
            </div>
            {hist.length <= need && (
                <div className="flex flex-wrap justify-center gap-2">
                    {moves.map((m) => <Btn key={m.label} onClick={() => go(m)} className="text-lg">{m.label}</Btn>)}
                </div>
            )}
            {hist.length <= need && <div className="text-base font-bold text-[#8A99A3]">Ходов: {hist.length - 1} из {need}</div>}
        </div>
    )
}

// ===== Остатки: фишка прыгает по кольцу =====
export const RingHop = ({ m, n, onDone }: { m: number; n: number; onDone: () => void }) => {
    const [step, setStep] = useState(0)
    const [run, setRun] = useState(false)
    const finished = step >= n
    useEffect(() => {
        if (!run) return
        if (step >= n) { const t = setTimeout(onDone, 900); return () => clearTimeout(t) }
        const t = setTimeout(() => { setStep((v) => v + 1); playJustClick() }, 380)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [run, step])
    const R = 78, cx = 100, cy = 100
    const pos = (k: number) => ({ x: cx + R * Math.sin((2 * Math.PI * k) / m), y: cy - R * Math.cos((2 * Math.PI * k) / m) })
    const at = pos(step % m), z = pos(0)
    return (
        <div className="flex w-full flex-col items-center gap-1">
            <div className="text-3xl font-black text-[#F2F7FB]"><Tex>{`$${fmt(n)} : ${m}$`}</Tex></div>
            <svg viewBox="0 0 200 200" className="w-[230px]">
                <circle cx={cx} cy={cy} r={R} fill="none" stroke="#2A353B" strokeWidth={3} strokeDasharray="4 6" />
                {Array.from({ length: m }, (_, k) => {
                    const { x, y } = pos(k)
                    return (
                        <g key={k}>
                            <circle cx={x} cy={y} r={19} fill={PANEL} stroke={k === 0 ? C_BLUE : EDGE} strokeWidth={3} />
                            <text x={x} y={y + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill="#F2F7FB">{k}</text>
                        </g>
                    )
                })}
                <motion.circle cx={z.x} cy={z.y} r={12} fill={finished ? C_OK : C_ORANGE} stroke="#10181C" strokeWidth={3}
                    animate={{ x: at.x - z.x, y: at.y - z.y }} transition={{ type: 'spring', stiffness: 420, damping: 22 }} />
                <text x={cx} y={cy + 8} textAnchor="middle" fontSize={22} fontWeight={900} fill="#8A99A3">{`шагов ${step}`}</text>
            </svg>
            <div className="flex h-9 items-center gap-3 text-xl font-black">
                <span style={{ color: C_BLUE }}>Кругов: {Math.floor(step / m)}</span>
                {finished && <motion.span style={{ color: C_OK }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>Остановились на {n % m}</motion.span>}
            </div>
            {!run && <Btn onClick={() => setRun(true)} className="text-lg">Прыгаем</Btn>}
        </div>
    )
}

// ===== Остатки по кругу =====
export const ModRing = ({ m, nums, onDone }: { m: number; nums: number[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [wrong, setWrong] = useState<number[]>([])
    const n = nums[r]
    const rem = n % m
    const pick = (k: number) => {
        if (picked !== null || wrong.includes(k)) return
        if (k !== rem) { setWrong((w) => [...w, k]); wrongBeep(); return }
        playJustClick(); setPicked(k)
        setTimeout(() => {
            if (r + 1 >= nums.length) { onDone(); return }
            setR(r + 1); setPicked(null); setWrong([])
        }, 1700)
    }
    const R = 78, cx = 100, cy = 100
    const pos = (k: number) => ({ x: cx + R * Math.sin((2 * Math.PI * k) / m), y: cy - R * Math.cos((2 * Math.PI * k) / m) })
    return (
        <div className="flex w-full flex-col items-center gap-1">
            <div className="text-3xl font-black text-[#F2F7FB]"><Tex>{`$${fmt(n)} : ${m}$`}</Tex></div>
            <svg viewBox="0 0 200 200" className="w-[230px]">
                <circle cx={cx} cy={cy} r={R} fill="none" stroke="#2A353B" strokeWidth={3} strokeDasharray="4 6" />
                {Array.from({ length: m }, (_, k) => {
                    const { x, y } = pos(k)
                    const ok = picked === k, bad = wrong.includes(k)
                    return (
                        <g key={k} onClick={() => pick(k)} style={{ cursor: 'pointer' }}>
                            <circle cx={x} cy={y} r={19} fill={ok ? `${C_OK}44` : bad ? `${C_BAD}33` : PANEL} stroke={ok ? C_OK : bad ? C_BAD : k === 0 ? C_BLUE : EDGE} strokeWidth={3} />
                            <text x={x} y={y + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill="#F2F7FB">{k}</text>
                        </g>
                    )
                })}
                <text x={cx} y={cy + 8} textAnchor="middle" fontSize={22} fontWeight={900} fill="#8A99A3">остаток?</text>
            </svg>
            <div className="h-9 text-2xl font-black" style={{ color: C_OK }}>
                {picked !== null && <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}><Tex>{`$${fmt(n)} = ${fmt(Math.floor(n / m))} \\cdot ${m} + ${rem}$`}</Tex></motion.span>}
            </div>
        </div>
    )
}

// ===== Построители вопросов и заданий =====
// верный вариант — первый (порядок на экране перемешивает движок)
export const cr = (prompt: string, options: string[], hint: string, ok?: string, extra?: Partial<ChoiceRound>): ChoiceRound =>
    ({ prompt, options, correct: options[0], hint, ok, view: prompt.includes('[[') ? withStickers(prompt) : undefined, ...extra })
export const T = (tag: string, text: string, options: string[], hint: string): SceneTrial => ({ tag, text, options, answer: options[0], hint })
export const calc = (tex: string, keep?: boolean): Part => ({ t: 'calc', tex, keep })
export const say = (text: string, keep?: boolean): Part => ({ t: 'say', text, keep })
export const pause = (ms = 700): Part => ({ t: 'pause', ms })
export const ack = (label: string): Part => ({ t: 'ack', label })
export const choice = (...rounds: ChoiceRound[]): Part => ({ t: 'choice', rounds })
export const factor = (n: number, primes?: number[]): Part => ({ t: 'custom', render: (done) => <FactorGame n={n} onDone={done} primes={primes} /> })
export const expTable = (nums: number[], mode: 'gcd' | 'lcm'): Part => ({ t: 'custom', render: (done) => <ExpTable nums={nums} mode={mode} onDone={done} /> })
export const game = (render: (done: () => void) => React.ReactNode): Part => ({ t: 'custom', render })
export const remember = (lines: string[], title = 'ЗАПОМНИ'): Part => ({ t: 'remember', title, lines })
