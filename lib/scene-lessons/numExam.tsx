'use client'

// ЕГЭ 19, задача с реального экзамена (sdamgia 701582): двузначные числа и две операции над цифрами.
// Идея: обе операции всегда меняют число на одно и то же (+15 и −18), поэтому вся задача про «пакеты».
// Игры: OpsLab (что делает каждая операция), ChipBuild (все изменения кратны 3), Balance (качели: 6 синих = 5 оранжевых),
// PackLab (числа раскладываются на пакеты по 11), PackMin (наименьшие числа в пакете).

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part, Scene } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import type { SceneLesson } from './types'
import { modernize } from './numModern'
import { minSumTable } from './numCheck'
import { card, cardOnly, q, recap } from './numTasks'
import { pad } from './numDiv'
import { withPointBanners } from './numStrip'
import { line } from './numEstimate'
import { C_BAD, C_BLUE, C_OK, C_ORANGE, ack, calc, choice, cr, draft } from './numKit'
import { playJustClick } from '@/lib/sound'
import { BarCell } from '@/components/geometry/digit-bars'

const INK = '#10181C'
const PANEL = '#161F23'
const EDGE = '#3A464E'

const useDoneOnce = (cond: boolean, ms: number, done: () => void) => {
    const fired = useRef(false)
    useEffect(() => {
        if (!cond || fired.current) return
        fired.current = true
        const t = setTimeout(done, ms)
        return () => clearTimeout(t)
    }, [cond]) // eslint-disable-line react-hooks/exhaustive-deps
}

const sgn = (v: number) => (v > 0 ? `+${v}` : `−${Math.abs(v)}`)
// первая операция: десятки +2, единицы −5; вторая: десятки −2, единицы +2
const OPS = [
    { id: 1, name: 'Первая операция', rule: 'десятки +2, единицы −5', dt: 2, du: -5, col: C_BLUE, nums: [47, 28, 15] },
    { id: 2, name: 'Вторая операция', rule: 'десятки −2, единицы +2', dt: -2, du: 2, col: C_ORANGE, nums: [82, 53, 30] },
]
const applyOp = (x: number, dt: number, du: number) => (Math.floor(x / 10) + dt) * 10 + (x % 10) + du

// ===== Что делает каждая операция: нажимаем число, видим цифры и итоговое изменение =====
const OpRow = ({ x, dt, du, col, stage, onTap }: { x: number; dt: number; du: number; col: string; stage: number; onTap: () => void }) => {
    const t = Math.floor(x / 10), u = x % 10
    const y = applyOp(x, dt, du)
    return (
        <button type="button" onClick={onTap} disabled={stage > 0}
            className="w-full rounded-xl border-2 border-b-4 px-3 py-2 text-left font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
            style={{ borderColor: stage === 3 ? col : EDGE, background: stage === 3 ? `${col}1a` : PANEL, transition: 'background .4s, border-color .4s' }}>
            <div className="flex items-center justify-center gap-3 text-4xl">
                <span>{x}</span>
                <span className="text-2xl text-[#6E8591]">→</span>
                {stage >= 2 ? <motion.span initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} style={{ color: col }}>{y}</motion.span> : <span className="text-[#6E8591]">?</span>}
            </div>
            {stage >= 1 && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 grid grid-cols-2 gap-2 text-center text-lg text-[#C7D2DA]">
                    <span>десятки {t} → {t + dt} <b style={{ color: col }}>({sgn(dt)})</b></span>
                    <span>единицы {u} → {u + du} <b style={{ color: col }}>({sgn(du)})</b></span>
                </motion.div>
            )}
            {stage >= 3 && (
                <motion.div initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} className="mt-1 text-center text-2xl" style={{ color: col }}>
                    {y} − {x} = {sgn(y - x)}
                </motion.div>
            )}
        </button>
    )
}
const OpsLab = ({ done }: { done: () => void }) => {
    const [st, setSt] = useState<Record<number, number>>({})
    const tap = (x: number) => {
        if (st[x]) return
        playJustClick()
        setSt((p) => ({ ...p, [x]: 1 }))
        setTimeout(() => setSt((p) => ({ ...p, [x]: 2 })), 900)
        setTimeout(() => setSt((p) => ({ ...p, [x]: 3 })), 1900)
    }
    const all = OPS.every((o) => o.nums.every((x) => st[x] === 5))
    useDoneOnce(all, 1500, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            {OPS.map((o) => (
                <div key={o.id} className="flex flex-col gap-1.5">
                    <div className="text-center text-xl font-black" style={{ color: o.col }}>{o.name}: {o.rule}</div>
                    {o.nums.map((x) => <OpRow key={x} x={x} dt={o.dt} du={o.du} col={o.col} stage={st[x] ?? 0} onTap={() => tap(x)} />)}
                </div>
            ))}
        </div>
    )
}
export const opsLab = (): Part => ({ t: 'custom', keep: true, render: (done) => <OpsLab done={done} /> })

// ===== Операции «в столбик»: колонки десятков и единиц, цифра меняется на глазах =====
// одна картинка «в столбик»: было → знак операции → стало; ничего не стираем, всё остаётся на экране
const Cell = ({ children, on, col }: { children?: React.ReactNode; on?: boolean; col?: string; dashed?: boolean }) => (
    <div className="flex flex-1 justify-center">
        <BarCell size={60} color={on && col ? col : undefined} barColor={on && col ? col : undefined}>{children}</BarCell>
    </div>
)
const COL_S = 56
const Sign = ({ c, on, col }: { c: string; on: boolean; col: string }) => (
    <span className="inline-flex w-9 items-end justify-center font-black" style={{ height: COL_S * 1.15, fontSize: COL_S * 0.8, lineHeight: 1, color: col, opacity: on ? 1 : 0 }}>{c}</span>
)
const Note = ({ children, col }: { children?: React.ReactNode; col: string }) => (
    <span className="ml-2 flex w-20 items-end pb-1 text-3xl font-black leading-tight" style={{ color: col, minHeight: COL_S * 1.15 }}>{children}</span>
)
const PlainCol = ({ children, col }: { children?: React.ReactNode; col: string }) => (
    <span className="inline-flex items-end justify-center font-extrabold tabular-nums" style={{ width: Math.round(COL_S * 0.9), height: COL_S * 1.15, fontSize: COL_S, lineHeight: 1, color: col }}>{children}</span>
)
const ColumnRow = ({ x, dt, du, col, stage, onTap }: { x: number; dt: number; du: number; col: string; stage: number; onTap: () => void }) => {
    const t = Math.floor(x / 10), u = x % 10
    const pop = { initial: { y: -30, opacity: 0, scale: 1.5 }, animate: { y: 0, opacity: 1, scale: 1 }, transition: { type: 'spring' as const, stiffness: 300, damping: 12 } }
    const S = COL_S
    return (
        <button type="button" onClick={onTap} disabled={stage > 0} className="w-full rounded-2xl border-2 border-b-4 p-3 active:border-b-0 disabled:opacity-100"
            style={{ borderColor: stage >= 5 ? col : EDGE, background: PANEL }}>
            <div className="flex flex-col items-center gap-1">
                <div className="flex items-end"><Sign c="" on={false} col={col} />
                    <BarCell size={S}>{t}</BarCell><BarCell size={S}>{u}</BarCell><Note col={col} /></div>
                {stage >= 1 ? (
                    <div className="flex items-end"><Sign c={sgn(dt)[0]} on col={col} />
                        <PlainCol col={col}><motion.span {...pop}>{Math.abs(dt)}</motion.span></PlainCol>
                        <PlainCol col={col}>{stage >= 2 && <motion.span {...pop}>0</motion.span>}</PlainCol><Note col={col} /></div>
                ) : <div className="py-6 text-xl text-[#9AA7B0]">Нажми на число {x}</div>}
                {stage >= 3 && (
                    <div className="flex items-end"><Sign c={du < 0 ? '−' : '+'} on col={col} />
                        <PlainCol col={col} />
                        <PlainCol col={col}><motion.span {...pop}>{Math.abs(du)}</motion.span></PlainCol><Note col={col} /></div>
                )}
                <div className="my-1 h-[3px] w-[85%] rounded-full bg-[#F2F7FB]" />
                <div className="flex items-end"><Sign c={stage >= 4 ? '=' : ''} on col={col} />
                    {stage >= 4 ? (
                        <><BarCell size={S} color={col} barColor={col}><motion.span {...pop}>{t + dt}</motion.span></BarCell>
                            <BarCell size={S} color={col} barColor={col}><motion.span {...pop} transition={{ ...pop.transition, delay: 0.3 }}>{u + du}</motion.span></BarCell></>
                    ) : (<><BarCell size={S} /><BarCell size={S} /></>)}
                    <Note col={col}>{stage >= 5 && <motion.span {...pop}>{sgn(dt * 10 + du)}</motion.span>}</Note></div>
            </div>
        </button>
    )
}
const ColumnLab = ({ opId, done }: { opId: 1 | 2; done: () => void }) => {
    const o = OPS[opId - 1]
    const [st, setSt] = useState<Record<number, number>>({})
    const tap = (x: number) => {
        if (st[x]) return
        playJustClick()
        setSt((p) => ({ ...p, [x]: 1 }))
        ;[1300, 2700, 4000, 5400].forEach((ms, i) => setTimeout(() => setSt((p) => ({ ...p, [x]: i + 2 })), ms))
    }
    const all = o.nums.slice(0, 1).every((x) => st[x] === 5)
    useDoneOnce(all, 1400, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            <div className="text-center text-2xl font-black" style={{ color: o.col }}>{o.name}: {o.rule}</div>
            {o.nums.slice(0, 1).map((x) => <ColumnRow key={x} x={x} dt={o.dt} du={o.du} col={o.col} stage={st[x] ?? 0} onTap={() => tap(x)} />)}
        </div>
    )
}
export const columnLab = (opId: 1 | 2): Part => ({ t: 'custom', keep: true, render: (done) => <ColumnLab opId={opId} done={done} /> })

// ===== Когда операцию можно сделать: «вычеркни, что нельзя» и «выбери, что можно» =====
// колонка: цифры пула, как считаем результат, подходит ли цифра и почему нет
type Pool = { label: string; digits: number[]; d: number; okDigit: (x: number) => boolean; why: (x: number) => string; rule: string }
const tensOk = (x: number) => x >= 1 && x <= 9
const POOLS: { op: number; mode: 'out' | 'in'; pools: Pool[] }[] = [
    { op: 1, mode: 'out', pools: [
        { label: 'Десятки +2', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9], d: 2, okDigit: (x) => tensOk(x + 2), why: (x) => `${x} + 2 = ${x + 2}: уже не цифра`, rule: 'не больше 7' },
        { label: 'Единицы −5', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], d: -5, okDigit: (x) => x - 5 >= 0, why: (x) => `${x} − 5 = −${5 - x}: меньше нуля`, rule: 'не меньше 5' },
    ] },
    { op: 2, mode: 'out', pools: [
        { label: 'Десятки −2', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9], d: -2, okDigit: (x) => x - 2 >= 1, why: (x) => `${x} − 2 = ${x - 2}: число перестанет быть двузначным`, rule: 'не меньше 3' },
        { label: 'Единицы +2', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], d: 2, okDigit: (x) => x + 2 <= 9, why: (x) => `${x} + 2 = ${x + 2}: уже не цифра`, rule: 'не больше 7' },
    ] },
]
const PoolStrip = ({ pool, mode, col, onDone }: { pool: Pool; mode: 'out' | 'in'; col: string; onDone: () => void }) => {
    const [mark, setMark] = useState<Record<number, boolean>>({})   // true — цифра разобрана верно
    const [flash, setFlash] = useState<{ d: number; n: number } | null>(null)
    const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
    // цель: в режиме «out» разобрать все неподходящие, в режиме «in» — все подходящие
    const targets = pool.digits.filter((x) => (mode === 'out' ? !pool.okDigit(x) : pool.okDigit(x)))
    const finished = targets.every((x) => mark[x])
    useDoneOnce(finished, 1400, onDone)
    const tap = (x: number) => {
        if (finished || mark[x]) return
        playJustClick()
        const isTarget = targets.includes(x)
        if (isTarget) {
            setMark((m) => ({ ...m, [x]: true }))
            setMsg({ ok: true, text: mode === 'out' ? pool.why(x) : `${x} ${pool.d > 0 ? '+' : '−'} ${Math.abs(pool.d)} = ${x + pool.d}: подходит` })
        } else {
            setFlash({ d: x, n: Date.now() })
            setMsg({ ok: false, text: mode === 'out' ? `С ${x} всё хорошо: ${x} ${pool.d > 0 ? '+' : '−'} ${Math.abs(pool.d)} = ${x + pool.d}` : pool.why(x) })
        }
    }
    return (
        <div className="flex w-full flex-col items-center gap-1.5">
            <div className="text-xl font-black text-[#F2F7FB]">{pool.label}</div>
            <div className="flex w-full justify-center gap-1">
                {pool.digits.map((x) => {
                    const done = !!mark[x]
                    const bad = flash?.d === x
                    const out = done && mode === 'out'
                    const chosen = done && mode === 'in'
                    // когда пул разобран, оставшиеся цифры показываем итогом: подходящие зелёные, неподходящие бледные
                    const rest = finished && !done
                    const good = pool.okDigit(x)
                    return (
                        <motion.button key={`${x}-${bad ? flash!.n : 0}`} type="button" onClick={() => tap(x)}
                            initial={false} animate={bad ? { x: [0, -5, 5, -5, 5, 0] } : done ? { scale: [1, 1.3, 1] } : { x: 0, scale: 1 }} transition={{ duration: 0.45 }}
                            className="relative flex h-12 flex-1 items-center justify-center rounded-lg border-2 border-b-4 text-2xl font-black active:border-b-0"
                            style={{
                                background: chosen || (rest && good) ? C_OK : out || (rest && !good) ? '#2A1A1D' : bad ? '#3A2024' : PANEL,
                                color: chosen || (rest && good) ? INK : out || (rest && !good) ? '#7A4A50' : bad ? C_BAD : '#F2F7FB',
                                borderColor: chosen || (rest && good) ? C_OK : out || (rest && !good) ? '#5A2E34' : bad ? C_BAD : EDGE,
                            }}>
                            {x}
                            {(out || (rest && !good)) && <span className="absolute inset-x-1 top-1/2 h-[3px] -rotate-12 rounded bg-[#E0525E]" />}
                        </motion.button>
                    )
                })}
            </div>
            <div className="flex min-h-[28px] items-center text-center text-lg font-bold" style={{ color: finished ? col : msg?.ok ? '#C7D2DA' : C_BAD }}>
                {finished ? `Можно: ${pool.rule}` : msg?.text ?? ' '}
            </div>
        </div>
    )
}
const LimitLab = ({ done }: { done: () => void }) => {
    const [fin, setFin] = useState<Record<string, boolean>>({})
    const ok = (k: string) => () => setFin((f) => ({ ...f, [k]: true }))
    const all = POOLS.every((g, gi) => g.pools.every((_, pi) => fin[`${gi}${pi}`]))
    useDoneOnce(all, 1200, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-3">
            {POOLS.map((g, gi) => {
                const o = OPS[g.op - 1]
                const open = gi === 0 || (fin['00'] && fin['01'])
                return (
                    <div key={g.op} className="flex flex-col gap-2 rounded-2xl border-2 p-2.5" style={{ borderColor: open ? o.col : EDGE, background: PANEL, opacity: open ? 1 : 0.35, transition: 'opacity .4s' }}>
                        <div className="text-center text-2xl font-black" style={{ color: o.col }}>{o.name}</div>
                        <div className="text-center text-xl font-black text-[#F2F7FB]">Вычеркни цифры, которые нельзя</div>
                        {open && g.pools.map((pl, pi) => <PoolStrip key={pi} pool={pl} mode={g.mode} col={o.col} onDone={ok(`${gi}${pi}`)} />)}
                    </div>
                )
            })}
        </div>
    )
}
export const limitLab = (): Part => ({ t: 'custom', keep: true, render: (done) => <LimitLab done={done} /> })

// ===== Все изменения кратны 3: набираем сумму изменений кнопками +15 и −18 =====
const ChipBuild = ({ target, done }: { target: number; done: () => void }) => {
    const [hist, setHist] = useState<number[]>([])
    const total = hist.reduce((a, b) => a + b, 0)
    const add = (v: number) => { playJustClick(); setHist((h) => [...h, v]) }
    useDoneOnce(hist.length >= 6, 1600, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Набери общее изменение {sgn(target)}</div>
            <div className="grid w-full grid-cols-2 gap-2">
                <button type="button" onClick={() => add(15)} className="rounded-xl border-2 border-b-4 py-2 text-3xl font-black active:border-b-0" style={{ borderColor: C_BLUE, background: `${C_BLUE}22`, color: C_BLUE }}>+15</button>
                <button type="button" onClick={() => add(-18)} className="rounded-xl border-2 border-b-4 py-2 text-3xl font-black active:border-b-0" style={{ borderColor: C_ORANGE, background: `${C_ORANGE}22`, color: C_ORANGE }}>−18</button>
            </div>
            <div className="flex min-h-[40px] w-full flex-wrap justify-center gap-1">
                {hist.map((v, i) => (
                    <motion.span key={i} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                        className="rounded-lg px-2 py-0.5 text-lg font-black" style={{ background: v > 0 ? C_BLUE : C_ORANGE, color: INK }}>{sgn(v)}</motion.span>
                ))}
            </div>
            <div className="text-center text-xl font-black text-[#C7D2DA]">Общее изменение</div>
            <motion.div key={total} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-5xl font-black text-[#F2F7FB]">{total === 0 ? '0' : sgn(total)}</motion.div>
            {hist.length > 0 && (
                <motion.div key={`k${total}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-3xl font-black" style={{ color: C_OK }}>
                    {total === 0 ? '0' : sgn(total)} = 3 · {total / 3 === 0 ? '0' : total / 3 > 0 ? total / 3 : `(−${Math.abs(total / 3)})`}
                </motion.div>
            )}
        </div>
    )
}
export const chipBuild = (target: number): Part => ({ t: 'custom', keep: true, render: (done) => <ChipBuild target={target} done={done} /> })

// ===== Качели: синие по 15 слева, оранжевые по 18 справа — найди равновесие =====
const Tokens = ({ n, col }: { n: number; col: string }) => (
    <div className="flex min-h-[64px] w-[150px] flex-wrap content-start justify-center gap-1">
        {Array.from({ length: n }).map((_, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: -14, scale: 0.5 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                className="h-[26px] w-[26px] rounded-md" style={{ background: col }} />
        ))}
    </div>
)
const Balance = ({ done }: { done: () => void }) => {
    const [a, setA] = useState(0)
    const [b, setB] = useState(0)
    const L = 15 * a, R = 18 * b
    const deg = Math.max(-12, Math.min(12, (R - L) / 8))
    const ok = a > 0 && L === R
    useDoneOnce(ok, 2200, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Уравновесь чаши: прибавки слева, уменьшения справа</div>
            <div className="relative h-[34px] w-full">
                <motion.div className="absolute left-4 right-4 top-3 h-2 rounded-full" style={{ background: ok ? C_OK : '#6E8591' }} animate={{ rotate: deg }} transition={{ type: 'spring', stiffness: 120, damping: 12 }} />
            </div>
            <div className="flex w-full justify-between">
                <motion.div className="flex flex-col items-center rounded-xl border-2 p-1" style={{ borderColor: C_BLUE, background: PANEL }} animate={{ y: -deg * 1.4 }}>
                    <Tokens n={a} col={C_BLUE} />
                    <div className="text-xl font-black" style={{ color: C_BLUE }}>15 · {a} = {L}</div>
                </motion.div>
                <motion.div className="flex flex-col items-center rounded-xl border-2 p-1" style={{ borderColor: C_ORANGE, background: PANEL }} animate={{ y: deg * 1.4 }}>
                    <Tokens n={b} col={C_ORANGE} />
                    <div className="text-xl font-black" style={{ color: C_ORANGE }}>18 · {b} = {R}</div>
                </motion.div>
            </div>
            <div className="grid w-full grid-cols-2 gap-2">
                <button type="button" disabled={ok || a >= 12} onClick={() => { playJustClick(); setA(a + 1) }} className="rounded-xl border-2 border-b-4 py-2 text-2xl font-black active:border-b-0" style={{ borderColor: C_BLUE, background: `${C_BLUE}22`, color: C_BLUE }}>+15</button>
                <button type="button" disabled={ok || b >= 12} onClick={() => { playJustClick(); setB(b + 1) }} className="rounded-xl border-2 border-b-4 py-2 text-2xl font-black active:border-b-0" style={{ borderColor: C_ORANGE, background: `${C_ORANGE}22`, color: C_ORANGE }}>−18</button>
            </div>
            {ok
                ? <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-2xl font-black" style={{ color: C_OK }}>Равновесие: {a} по 15 и {b} по 18</motion.div>
                : <button type="button" onClick={() => { setA(0); setB(0) }} className="text-lg font-black text-[#6E8591] underline">Начать заново</button>}
        </div>
    )
}
export const balance = (): Part => ({ t: 'custom', keep: true, render: (done) => <Balance done={done} /> })

// ===== Пакеты по 11: 6 синих и 5 оранжевых; лишние числа не уравновешены =====
const Dot = ({ col, bad }: { col: string; bad?: boolean }) => (
    <span className="h-[26px] w-[26px] rounded-md" style={{ background: bad ? 'transparent' : col, border: bad ? `2px dashed ${C_BAD}` : undefined }} />
)
const PackLab = ({ options, done }: { options: number[]; done: () => void }) => {
    const [m, setM] = useState<number | null>(null)
    const [seen, setSeen] = useState<number[]>([])
    const pick = (v: number) => { playJustClick(); setM(v); setSeen((s) => (s.includes(v) ? s : [...s, v])) }
    useDoneOnce(options.every((o) => seen.includes(o)), 1600, done)
    const packs = m === null ? 0 : Math.floor(m / 11)
    const rest = m === null ? 0 : m % 11
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Сколько чисел на доске?</div>
            <div className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
                {options.map((o) => (
                    <button key={o} type="button" onClick={() => pick(o)} className="rounded-xl border-2 border-b-4 py-2 text-3xl font-black active:border-b-0"
                        style={{ borderColor: m === o ? C_OK : EDGE, background: m === o ? `${C_OK}22` : PANEL, color: '#F2F7FB' }}>{o}</button>
                ))}
            </div>
            <div className="flex items-center gap-3 text-lg font-black">
                <span className="inline-flex items-center gap-1" style={{ color: C_BLUE }}><Dot col={C_BLUE} /> 15</span>
                <span className="inline-flex items-center gap-1" style={{ color: C_ORANGE }}><Dot col={C_ORANGE} /> −18</span>
                <span className="inline-flex items-center gap-1" style={{ color: C_BAD }}><Dot col={C_BAD} bad /> без пары</span>
            </div>
            <div key={m ?? 'none'} className="flex min-h-[40px] w-full flex-col items-center gap-1.5">
                {Array.from({ length: packs }).map((_, p) => (
                    <motion.div key={p} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: p * 0.18 }} className="flex gap-[3px]">
                        {Array.from({ length: 6 }).map((__, i) => <Dot key={i} col={C_BLUE} />)}
                        {Array.from({ length: 5 }).map((__, i) => <Dot key={i} col={C_ORANGE} />)}
                    </motion.div>
                ))}
                {rest > 0 && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: packs * 0.18 }} className="flex gap-[3px]">
                        {Array.from({ length: rest }).map((__, i) => <Dot key={i} col={C_BAD} bad />)}
                    </motion.div>
                )}
            </div>
            {m !== null && (
                <motion.div key={`v${m}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-2xl font-black" style={{ color: rest === 0 ? C_OK : C_BAD }}>
                    {rest === 0 ? `${packs} ${packs === 1 ? 'пакет' : packs < 5 ? 'пакета' : 'пакетов'}, лишних нет` : `${packs} ${packs === 1 ? 'пакет' : packs < 5 ? 'пакета' : 'пакетов'} и ${rest} без пары`}
                </motion.div>
            )}
        </div>
    )
}
export const packLab = (options: number[]): Part => ({ t: 'custom', keep: true, render: (done) => <PackLab options={options} done={done} /> })

// ===== Наименьшие числа пакета: 6 штук по 15 и 5 штук по 30 =====
const PackMin = ({ done }: { done: () => void }) => {
    const [step, setStep] = useState(0)
    useEffect(() => {
        const ts = [setTimeout(() => setStep(1), 400), setTimeout(() => setStep(2), 1700), setTimeout(() => setStep(3), 3000)]
        return () => ts.forEach(clearTimeout)
    }, [])
    useDoneOnce(step >= 3, 1500, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            {step >= 1 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-col items-center gap-1">
                    <div className="text-lg font-black" style={{ color: C_BLUE }}>6 чисел с первой операцией</div>
                    <div className="flex gap-1.5">{Array.from({ length: 6 }).map((_, i) => <span key={i} className="flex h-[46px] w-[50px] items-center justify-center rounded-lg text-xl font-black" style={{ background: C_BLUE, color: INK }}>15</span>)}</div>
                    <div className="text-xl font-black" style={{ color: C_BLUE }}>6 · 15 = 90</div>
                </motion.div>
            )}
            {step >= 2 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-col items-center gap-1">
                    <div className="text-lg font-black" style={{ color: C_ORANGE }}>5 чисел со второй операцией</div>
                    <div className="flex gap-1.5">{Array.from({ length: 5 }).map((_, i) => <span key={i} className="flex h-[46px] w-[50px] items-center justify-center rounded-lg text-xl font-black" style={{ background: C_ORANGE, color: INK }}>30</span>)}</div>
                    <div className="text-xl font-black" style={{ color: C_ORANGE }}>5 · 30 = 150</div>
                </motion.div>
            )}
            {step >= 3 && (
                <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-3xl font-black text-[#F2F7FB]">90 + 150 = 240</motion.div>
            )}
        </div>
    )
}
export const packMin = (): Part => ({ t: 'custom', keep: true, render: (done) => <PackMin done={done} /> })



// ===== Пункт а): 128 раскладываем по тройкам — остаётся лишнее =====
const Groups3 = ({ total, done }: { total: number; done: () => void }) => {
    const full = Math.floor(total / 3), rest = total % 3
    const [shown, setShown] = useState(0)
    useEffect(() => {
        if (shown >= full) return
        const t = setTimeout(() => setShown((v) => Math.min(full, v + 2)), 55)
        return () => clearTimeout(t)
    }, [shown, full])
    const all = shown >= full
    useDoneOnce(all, 2600, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Раскладываем {total} по тройкам</div>
            <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: shown }).map((_, g) => (
                    <span key={g} className="flex gap-[2px] rounded-md p-[3px]" style={{ background: `${C_OK}26` }}>
                        {[0, 1, 2].map((i) => <span key={i} className="h-[9px] w-[9px] rounded-[2px]" style={{ background: C_OK }} />)}
                    </span>
                ))}
                {all && rest > 0 && (
                    <motion.span initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 11, delay: 0.3 }}
                        className="flex gap-[2px] rounded-md border-2 border-dashed p-[3px]" style={{ borderColor: C_BAD }}>
                        {Array.from({ length: rest }).map((_, i) => <span key={i} className="h-[9px] w-[9px] rounded-[2px]" style={{ background: C_BAD }} />)}
                    </motion.span>
                )}
            </div>
            {all && (
                <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, type: 'spring', stiffness: 340, damping: 13 }}
                    className="text-center text-3xl font-black text-[#F2F7FB]">{total} = 3 · {full} + <span style={{ color: C_BAD }}>{rest}</span></motion.div>
            )}
        </div>
    )
}
export const groups3 = (total: number): Part => ({ t: 'custom', keep: true, render: (done) => <Groups3 total={total} done={done} /> })

// ===== Пункт б): 25 чисел делим на «первую» и «вторую» операцию, смотрим обе суммы =====
const Split25 = ({ done }: { done: () => void }) => {
    const [n, setN] = useState(12)
    const [seen, setSeen] = useState<number[]>([12])
    const set = (v: number) => { if (v < 0 || v > 25) return; playJustClick(); setN(v); setSeen((s) => (s.includes(v) ? s : [...s, v])) }
    const L = 15 * n, R = 18 * (25 - n)
    const jumped = seen.includes(13) && seen.includes(14)
    useDoneOnce(jumped, 2200, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Найди n, чтобы суммы сравнялись</div>
            <div className="grid w-full gap-[2px]" style={{ gridTemplateColumns: 'repeat(25, 1fr)' }}>
                {Array.from({ length: 25 }).map((_, i) => <span key={i} className="h-5 rounded-[3px]" style={{ background: i < n ? C_BLUE : C_ORANGE, transition: 'background .25s' }} />)}
            </div>
            <div className="flex items-center gap-4">
                <button type="button" onClick={() => set(n - 1)} className="h-14 w-14 rounded-xl border-2 border-b-4 text-4xl font-black active:border-b-0" style={{ borderColor: EDGE, background: PANEL, color: '#F2F7FB' }}>−</button>
                <div className="w-40 text-center"><div className="text-base font-bold text-[#9AA7B0]">с первой операцией</div><motion.div key={n} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="whitespace-nowrap text-4xl font-black" style={{ color: C_BLUE }}>n = {n}</motion.div></div>
                <button type="button" onClick={() => set(n + 1)} className="h-14 w-14 rounded-xl border-2 border-b-4 text-4xl font-black active:border-b-0" style={{ borderColor: EDGE, background: PANEL, color: '#F2F7FB' }}>+</button>
            </div>
            <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="rounded-xl border-2 p-2 text-center" style={{ borderColor: C_BLUE, background: PANEL }}>
                    <div className="text-base font-bold" style={{ color: C_BLUE }}>прибавили</div>
                    <div className="text-lg font-black text-[#F2F7FB]">15 · {n}</div>
                    <motion.div key={L} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="text-3xl font-black" style={{ color: C_BLUE }}>{L}</motion.div>
                </div>
                <span className="text-5xl font-black" style={{ color: L === R ? C_OK : C_BAD }}>{L === R ? '=' : '≠'}</span>
                <div className="rounded-xl border-2 p-2 text-center" style={{ borderColor: C_ORANGE, background: PANEL }}>
                    <div className="text-base font-bold" style={{ color: C_ORANGE }}>убавили</div>
                    <div className="text-lg font-black text-[#F2F7FB]">18 · {25 - n}</div>
                    <motion.div key={R} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="text-3xl font-black" style={{ color: C_ORANGE }}>{R}</motion.div>
                </div>
            </div>
            {jumped && (
                <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-2xl font-black" style={{ color: C_BAD }}>
                    Между 13 и 14 суммы перескочили: поровну не выйдет
                </motion.div>
            )}
        </div>
    )
}
export const split25 = (): Part => ({ t: 'custom', keep: true, render: (done) => <Split25 done={done} /> })

// ===== Пункт в): наименьшее число для каждой операции — цифры по очереди садятся на черты =====
const MIN_STEPS = [
    { op: 0, f: 'tens' as const, label: 'десятки', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9], ok: (d: number) => d + 2 <= 9, why: (d: number) => `${d} + 2 = ${d + 2}: уже не цифра`, min: 1 },
    { op: 0, f: 'units' as const, label: 'единицы', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ok: (d: number) => d - 5 >= 0, why: (d: number) => `${d} − 5 = ${d - 5}: меньше нуля`, min: 5 },
    { op: 1, f: 'tens' as const, label: 'десятки', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9], ok: (d: number) => d - 2 >= 1, why: (d: number) => `${d} − 2 = ${d - 2}: десятков не останется`, min: 3 },
    { op: 1, f: 'units' as const, label: 'единицы', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ok: (d: number) => d + 2 <= 9, why: (d: number) => `${d} + 2 = ${d + 2}: уже не цифра`, min: 0 },
]
const MinPick = ({ done }: { done: () => void }) => {
    const [step, setStep] = useState(0)
    const [got, setGot] = useState<number[]>([])
    const [msg, setMsg] = useState<{ d: number; text: string } | null>(null)
    const cur = MIN_STEPS[step]
    const col = cur ? OP_COLORS[cur.op] : C_OK
    useDoneOnce(step >= 4, 1500, done)
    const tap = (d: number) => {
        if (!cur) return
        if (d === cur.min) {
            playJustClick(); setMsg(null); setGot((g) => [...g, d]); setStep((v) => v + 1)
        } else setMsg({ d, text: cur.ok(d) ? `Есть цифра меньше: ${cur.min}` : cur.why(d) })
    }
    const num = (op: number) => {
        const t = got[op * 2], u = got[op * 2 + 1]
        return (
            <div key={op} className="flex flex-col items-center">
                <div className="text-lg font-black" style={{ color: OP_COLORS[op] }}>{op + 1}-я операция</div>
                <span className="inline-flex gap-1">
                    <BarCell size={56} color={OP_COLORS[op]} barColor={t !== undefined ? OP_COLORS[op] : undefined}>{t !== undefined && <motion.span initial={{ y: -24, opacity: 0, scale: 1.5 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 12 }}>{t}</motion.span>}</BarCell>
                    <BarCell size={56} color={OP_COLORS[op]} barColor={u !== undefined ? OP_COLORS[op] : undefined}>{u !== undefined && <motion.span initial={{ y: -24, opacity: 0, scale: 1.5 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 12 }}>{u}</motion.span>}</BarCell>
                </span>
            </div>
        )
    }
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="grid w-full grid-cols-2 gap-3">{[0, 1].map(num)}</div>
            {cur ? (
                <>
                    <div className="text-center text-xl font-black text-[#F2F7FB]">Какая наименьшая цифра в разряде <span style={{ color: col }}>{cur.label}</span>?</div>
                    <div className="grid w-full grid-cols-5 gap-2">
                        {cur.digits.map((d) => (
                            <motion.button key={`${step}-${d}`} type="button" onClick={() => tap(d)} animate={msg?.d === d ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.35 }}
                                className="rounded-xl border-2 border-b-4 py-2 text-3xl font-black active:border-b-0"
                                style={{ borderColor: msg?.d === d ? C_BAD : EDGE, background: msg?.d === d ? `${C_BAD}22` : PANEL, color: msg?.d === d ? C_BAD : '#F2F7FB' }}>{d}</motion.button>
                        ))}
                    </div>
                    <div className="min-h-[28px] text-center text-lg font-black" style={{ color: C_BAD }}>{msg?.text ?? ''}</div>
                </>
            ) : (
                <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-3xl font-black text-[#F2F7FB]">Наименьшие: <span style={{ color: C_BLUE }}>15</span> и <span style={{ color: C_ORANGE }}>30</span></motion.div>
            )}
        </div>
    )
}
export const minPick = (): Part => ({ t: 'custom', keep: true, render: (done) => <MinPick done={done} /> })


// ===== Пункт в): добавляем пакеты по 11 чисел — чисел всегда кратно 11 =====
const PackRows = ({ done }: { done: () => void }) => {
    const [k, setK] = useState(0)
    useDoneOnce(k >= 4, 1800, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Добавляй пакеты: 6 синих и 5 оранжевых</div>
            <div className="flex min-h-[40px] w-full flex-col items-center gap-1.5">
                {Array.from({ length: k }).map((_, p) => (
                    <motion.div key={p} initial={{ opacity: 0, y: -12, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 14 }} className="flex gap-[3px]">
                        {Array.from({ length: 6 }).map((__, i) => <Dot key={i} col={C_BLUE} />)}
                        {Array.from({ length: 5 }).map((__, i) => <Dot key={i} col={C_ORANGE} />)}
                    </motion.div>
                ))}
            </div>
            <div className="flex items-center gap-3">
                <button type="button" disabled={k >= 6} onClick={() => { playJustClick(); setK(k + 1) }} className="rounded-xl border-2 border-b-4 px-6 py-2 text-2xl font-black active:border-b-0" style={{ borderColor: C_OK, background: `${C_OK}22`, color: C_OK }}>+ пакет</button>
                {k > 0 && <button type="button" onClick={() => setK(0)} className="text-lg font-black text-[#6E8591] underline">Сначала</button>}
            </div>
            <motion.div key={k} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="text-center text-3xl font-black text-[#F2F7FB]">
                {k === 0 ? 'Чисел на доске: 0' : <>Чисел: 11 · {k} = <span style={{ color: C_OK }}>{11 * k}</span></>}
            </motion.div>
            {k > 0 && <div className="text-center text-xl font-black"><span style={{ color: C_BLUE }}>{6 * k} синих</span> и <span style={{ color: C_ORANGE }}>{5 * k} оранжевых</span></div>}
        </div>
    )
}
export const packRows = (): Part => ({ t: 'custom', keep: true, render: (done) => <PackRows done={done} /> })

// ===== Пункт в): пакеты по 240 в шкале до 1198 — пятый не влезает =====
const Capacity = ({ done }: { done: () => void }) => {
    const [k, setK] = useState(0)
    const over = k >= 5
    useDoneOnce(over, 2200, done)
    const W = 1200
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-center text-xl font-black text-[#F2F7FB]">Сумма исходных чисел должна быть меньше 1198</div>
            <div className="relative h-14 w-full rounded-xl border-2" style={{ borderColor: EDGE, background: PANEL }}>
                <div className="absolute inset-0 flex overflow-hidden rounded-[10px]">
                    {Array.from({ length: k }).map((_, i) => (
                        <motion.div key={i} initial={{ opacity: 0, scaleX: 0.3 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                            className="flex h-full items-center justify-center border-r-2 border-[#10181C] text-lg font-black" style={{ width: `${(240 / W) * 100}%`, background: i >= 4 ? C_BAD : C_BLUE, color: INK, transformOrigin: 'left' }}>240</motion.div>
                    ))}
                </div>
                <div className="absolute inset-y-[-6px] w-[3px] rounded-full bg-[#F2F7FB]" style={{ left: `${(1198 / W) * 100}%` }} />
            </div>
            <div className="flex w-full justify-between text-base font-bold text-[#9AA7B0]"><span>0</span><span>1198</span></div>
            <button type="button" disabled={over} onClick={() => { playJustClick(); setK(k + 1) }} className="rounded-xl border-2 border-b-4 px-6 py-2 text-2xl font-black active:border-b-0" style={{ borderColor: C_BLUE, background: `${C_BLUE}22`, color: C_BLUE }}>+ пакет (240)</button>
            <motion.div key={k} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="text-center text-3xl font-black" style={{ color: over ? C_BAD : '#F2F7FB' }}>
                {k === 0 ? 'Пакетов: 0' : `${k} · 240 = ${240 * k}${over ? ' > 1198' : ''}`}
            </motion.div>
            {over && <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-2xl font-black" style={{ color: C_OK }}>Влезает 4 пакета: 11 · 4 = 44 числа</motion.div>}
        </div>
    )
}
export const capacity = (): Part => ({ t: 'custom', keep: true, render: (done) => <Capacity done={done} /> })

// ===== Пункт в): пример для 44 чисел — 24 по 15 и 20 по 30 =====
const Tile = ({ col, t }: { col: string; t: string }) => <span className="flex h-[26px] w-[26px] items-center justify-center rounded-md text-[11px] font-black" style={{ background: col, color: INK }}>{t}</span>
const Example44 = ({ done }: { done: () => void }) => {
    const [step, setStep] = useState(0)
    useEffect(() => {
        const ts = [500, 1900, 3600, 5400].map((ms, i) => setTimeout(() => setStep(i + 1), ms))
        return () => ts.forEach(clearTimeout)
    }, [])
    useDoneOnce(step >= 4, 1700, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            {step >= 1 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-wrap justify-center gap-[3px]">
                    {Array.from({ length: 24 }).map((_, i) => <Tile key={i} col={C_BLUE} t={step >= 3 ? '30' : '15'} />)}
                    {Array.from({ length: 20 }).map((_, i) => <Tile key={i} col={C_ORANGE} t={step >= 3 ? '12' : '30'} />)}
                </motion.div>
            )}
            {step >= 2 && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                    <div className="text-lg font-bold text-[#9AA7B0]">Исходные числа</div>
                    <div className="text-2xl font-black text-[#F2F7FB]"><span style={{ color: C_BLUE }}>24 · 15</span> + <span style={{ color: C_ORANGE }}>20 · 30</span> = 360 + 600 = <span style={{ color: C_OK }}>960</span></div>
                </motion.div>
            )}
            {step >= 3 && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                    <div className="text-lg font-bold text-[#9AA7B0]">После операций: 15 → 30 и 30 → 12</div>
                    <div className="text-2xl font-black text-[#F2F7FB]"><span style={{ color: C_BLUE }}>24 · 30</span> + <span style={{ color: C_ORANGE }}>20 · 12</span> = 720 + 240 = <span style={{ color: C_OK }}>960</span></div>
                </motion.div>
            )}
            {step >= 4 && (
                <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 12 }}
                    className="text-center text-3xl font-black" style={{ color: C_OK }}>960 = 960 и 960 &lt; 1198</motion.div>
            )}
        </div>
    )
}
export const example44 = (): Part => ({ t: 'custom', keep: true, render: (done) => <Example44 done={done} /> })


// ===== Один пакет: 6 синих + 5 оранжевых по очереди садятся в ряд, счётчик доходит до 11 =====
const PackShow = ({ done }: { done: () => void }) => {
    const [c, setC] = useState(0)
    useEffect(() => {
        if (c >= 11) return
        const t = setTimeout(() => setC((v) => v + 1), c === 0 ? 500 : 280)
        return () => clearTimeout(t)
    }, [c])
    useDoneOnce(c >= 11, 1600, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="flex gap-[3px]">
                {Array.from({ length: 11 }).map((_, i) => (
                    <span key={i} className="h-[30px] w-[30px] rounded-md" style={{ background: i < c ? (i < 6 ? C_BLUE : C_ORANGE) : 'transparent', border: i < c ? undefined : `2px dashed ${EDGE}`, transition: 'background .2s' }} />
                ))}
            </div>
            <div className="flex w-full justify-between px-1 text-xl font-black"><span style={{ color: C_BLUE }}>6 с первой</span><span style={{ color: C_ORANGE }}>5 со второй</span></div>
            <motion.div key={c} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="text-center text-4xl font-black" style={{ color: c >= 11 ? C_OK : '#F2F7FB' }}>
                {c >= 11 ? 'Пакет: 11 чисел' : `${c}`}
            </motion.div>
        </div>
    )
}
export const packShow = (): Part => ({ t: 'custom', keep: true, render: (done) => <PackShow done={done} /> })

// ===== Доска условия: двузначное число = две плитки-разряда; над каждой — знак операции =====
const OP_COLORS = [C_BLUE, C_ORANGE]
function parseFact(f: string): { op: number; col: 0 | 1; val: string } | null {
    const m = /^([12])-я: (десятки|единицы) (\S+)$/.exec(f)
    return m ? { op: Number(m[1]) - 1, col: m[2] === 'десятки' ? 0 : 1, val: m[3] } : null
}
// итог операции: ученик сам отвечает «сколько в итоге», только тогда он появляется под чертой
const parseTotal = (f: string): { op: number; val: string } | null => {
    const m = /^([12])-я: итог (\S+)$/.exec(f)
    return m ? { op: Number(m[1]) - 1, val: m[2] } : null
}
// «Было _ _»: сверху пустые черты, ниже слагаемые в столбик, под чертой общее изменение (по факту 1-я/2-я операция)
const MC = 36
const MCW = Math.round(MC * 0.9)
const PlainDigit = ({ children, color }: { children?: React.ReactNode; color: string }) => (
    <span className="inline-flex items-end justify-center font-extrabold tabular-nums" style={{ width: MCW, height: MC * 1.15, fontSize: MC, lineHeight: 1, color }}>{children}</span>
)
const POP = { initial: { y: -22, opacity: 0, scale: 1.6 }, animate: { y: 0, opacity: 1, scale: 1 }, transition: { type: 'spring' as const, stiffness: 340, damping: 12 } }
const SgM = ({ c, col }: { c?: string; col: string }) => <span className="inline-flex w-7 items-end justify-center text-3xl font-black" style={{ height: MC * 1.15, color: col }}>{c ?? ''}</span>
const BAR_POP = (delay: number) => ({ ...POP, transition: { ...POP.transition, delay } })
const MiniCol = ({ op, bars, tens, units, total }: { op: number; bars: boolean; tens?: string; units?: string; total?: string }) => {
    const col = OP_COLORS[op]
    const d0 = op === 1 ? 0.7 : 0 // вторая операция: черты баунсятся, когда карточка уже приехала
    return (
        <div className="flex flex-col items-center rounded-2xl border-2 border-[#2C3A41] bg-[#1B262C] px-2 py-2">
            <div className="mb-1 text-lg font-black" style={{ color: col }}>{op + 1}-я операция</div>
            <div className="flex flex-col items-start gap-0.5">
                <div className="flex items-end"><SgM col={col} />
                    {[0, 1].map((k) => bars
                        ? <motion.span key={k} className="inline-flex" {...BAR_POP(d0 + k * 0.4)}><BarCell size={MC} /></motion.span>
                        : <span key={k} className="inline-flex opacity-0"><BarCell size={MC} /></span>)}
                </div>
                <div className="flex items-end"><SgM c={tens ? tens[0] : ''} col={col} />
                    <PlainDigit color={col}>{tens && <motion.span key={tens} {...POP}>{tens.slice(1)}</motion.span>}</PlainDigit>
                    <PlainDigit color={col}>{tens && <motion.span key={`z${tens}`} {...POP} transition={{ ...POP.transition, delay: 0.8 }}>0</motion.span>}</PlainDigit></div>
                <div className="flex items-end"><SgM c={units ? units[0] : ''} col={col} />
                    <PlainDigit color={col} />
                    <PlainDigit color={col}>{units && <motion.span key={units} {...POP}>{units.slice(1)}</motion.span>}</PlainDigit></div>
                <motion.div className="my-0.5 h-[3px] w-full rounded-full bg-[#F2F7FB]" style={{ originX: 0 }} initial={false}
                    animate={{ scaleX: units ? 1 : 0, opacity: units ? 1 : 0 }} transition={{ duration: 0.45, delay: units ? 0.3 : 0 }} />
                <div className="flex items-end">
                    <SgM c={units ? '=' : ''} col={col} />
                    <span className="inline-flex h-[40px] items-end text-4xl font-black" style={{ color: col }}>
                        {total ? <motion.span key={total} {...POP}>{total}</motion.span>
                            : units ? <motion.span className="mb-1 h-[30px] w-[78px] rounded-lg border-2 border-dashed" style={{ borderColor: col }} {...BAR_POP(0.7)} /> : null}
                    </span>
                </div>
            </div>
        </div>
    )
}
// Доска строится по ходу чтения: сначала 1-я операция (пустая карточка), черты после ответа «сколько цифр»,
// слагаемые, итог; 2-я операция приезжает справа, когда ответили про итог 1-й
const OpsBoard = ({ items }: { items: string[]; hot: number[] }) => {
    const facts = items.map(parseFact)
    const val = (op: number, col: number) => facts.find((f) => f && f.op === op && f.col === col)?.val
    const total = (op: number) => items.map(parseTotal).find((f) => f && f.op === op)?.val
    const bars1 = items.includes('Число: две цифры')
    const show2 = !!total(0)
    return (
        <div className="mx-auto flex w-full max-w-[360px] justify-center gap-2">
            <motion.div layout className="w-[calc(50%-4px)]" initial={{ opacity: 0, y: -24, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                <MiniCol op={0} bars={bars1} tens={val(0, 0)} units={val(0, 1)} total={total(0)} />
            </motion.div>
            {show2 && (
                <motion.div layout className="w-[calc(50%-4px)]" initial={{ opacity: 0, x: 90, scale: 0.85 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11 }}>
                    <MiniCol op={1} bars tens={val(1, 0)} units={val(1, 1)} total={total(1)} />
                </motion.div>
            )}
        </div>
    )
}

// ===== Что значит «сумма получившихся больше на …»: три настоящих числа на доске, считаем обе суммы =====
const EX_OLD = [47, 56, 49], EX_OPS = [0, 1, 0]
const exNew = EX_OLD.map((n, i) => n + (EX_OPS[i] === 0 ? 15 : -18))
const EX_SUM_OLD = EX_OLD.reduce((a, b) => a + b, 0), EX_SUM_NEW = exNew.reduce((a, b) => a + b, 0)
const NumTile = ({ n, col, delay }: { n: number; col: string; delay: number }) => (
    <motion.span className="inline-flex h-14 w-[84px] items-center justify-center rounded-xl text-3xl font-black tabular-nums" style={{ background: PANEL, border: `2px solid ${col}`, color: col }}
        initial={{ y: -20, opacity: 0, scale: 1.4 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay, type: 'spring', stiffness: 340, damping: 12 }}>{n}</motion.span>
)
const SumsExample = ({ done }: { done: () => void }) => {
    const [st, setSt] = useState(0)
    useEffect(() => {
        if (st >= 4) return
        const t = setTimeout(() => setSt((v) => v + 1), st === 0 ? 700 : 2300)
        return () => clearTimeout(t)
    }, [st])
    useDoneOnce(st >= 4, 1800, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="text-2xl font-black text-white">Пример: три числа на доске</div>
            {st >= 1 && <>
                <div className="flex gap-2">{EX_OLD.map((n, i) => <NumTile key={n} n={n} col="#F2F7FB" delay={i * 0.25} />)}</div>
                <motion.div className="text-center text-xl font-extrabold" initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 12 }}>
                    <div className="text-center text-base text-[#8A97A0]">Сумма исходных</div>{EX_OLD.join(' + ')} = <span style={{ color: C_BLUE }}>{EX_SUM_OLD}</span>
                </motion.div>
            </>}
            {st >= 2 && <div className="flex gap-2">{EX_OPS.map((o, i) => (
                <motion.span key={i} className="w-[84px] text-center text-2xl font-black" style={{ color: o === 0 ? C_BLUE : C_ORANGE }}
                    initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.25, type: 'spring', stiffness: 320, damping: 12 }}>{o === 0 ? '+15' : '−18'}</motion.span>
            ))}</div>}
            {st >= 3 && <>
                <div className="flex gap-2">{exNew.map((n, i) => <NumTile key={i} n={n} col={EX_OPS[i] === 0 ? C_BLUE : C_ORANGE} delay={i * 0.25} />)}</div>
                <motion.div className="text-center text-xl font-extrabold" initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 12 }}>
                    <div className="text-center text-base text-[#8A97A0]">Сумма получившихся</div>{exNew.join(' + ')} = <span style={{ color: C_ORANGE }}>{EX_SUM_NEW}</span>
                </motion.div>
            </>}
            {st >= 4 && <motion.div className="mt-1 text-center text-2xl font-black text-white" initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
                {EX_SUM_NEW} − {EX_SUM_OLD} = <span style={{ color: C_OK }}>{EX_SUM_NEW - EX_SUM_OLD}</span><div className="text-lg font-extrabold text-[#8A97A0]">получившиеся больше исходных на {EX_SUM_NEW - EX_SUM_OLD}</div>
            </motion.div>}
        </div>
    )
}
export const sumsExample = (): Part => ({ t: 'custom', keep: true, render: (done) => <SumsExample done={done} /> })

// ===== Условие и сцены =====
const T = 'На доске написано некоторое количество {{a|двузначных натуральных чисел}}, среди которых могут быть одинаковые. С каждым из этих чисел проделывают одну из двух операций: либо {{b|увеличивают цифру десятков на 2}} и {{b2|уменьшают цифру единиц на 5}}, либо {{c|уменьшают цифру десятков на 2}} и {{c2|увеличивают цифру единиц на 2}}. {{d|Все числа, получившиеся в результате, оказались двузначными натуральными.}}\nа) {{p1|Может ли сумма исходных чисел оказаться на 128 меньше суммы получившихся чисел?}}\nб) {{p2|Может ли количество чисел на доске равняться 25, если сумма исходных чисел равна сумме получившихся?}}\nв) {{p3|Какое наибольшее количество чисел может быть написано на доске, если сумма исходных чисел равна сумме получившихся и меньше 1198?}}'
const PB = 'б) {{p2|Может ли количество чисел на доске равняться 25, если сумма исходных чисел равна сумме получившихся?}}'
const PA = 'а) {{p1|Может ли сумма исходных чисел оказаться на 128 меньше суммы получившихся чисел?}}'
const PC = 'в) {{p3|Какое наибольшее количество чисел может быть написано на доске, если сумма исходных чисел равна сумме получившихся и меньше 1198?}}'

const SC: Scene[] = [
    {
        title: 'Условие', next: 'Две операции понятны', parts: [
            { ...card(T, [
                { ...q('a', 'Сколько цифр у числа на доске?', ['#cells:2', '#cells:3', '#cells:1'], 'Двузначное число: десятки и единицы'), fact: 'Число: две цифры' },
                { ...q('b', 'Что первая операция делает с цифрой десятков?', ['+2', '−2', '+5'], 'Увеличивают цифру десятков на 2'), fact: '1-я: десятки +2' },
                { ...q('b2', 'Что первая операция делает с цифрой единиц?', ['−5', '+5', '−2'], 'Уменьшают цифру единиц на 5'), fact: '1-я: единицы −5' },
                { ...q('b', 'На сколько в итоге меняется число?', ['+15', '+25', '+7'], '+2 десятка — это +20, и ещё −5: 20 − 5 = 15'), focus: ['b', 'b2'], fact: '1-я: итог +15' },
                { ...q('c', 'Что вторая операция делает с цифрой десятков?', ['−2', '+2', '−5'], 'Уменьшают цифру десятков на 2'), fact: '2-я: десятки −2' },
                { ...q('c2', 'Что вторая операция делает с цифрой единиц?', ['+2', '−2', '+5'], 'Увеличивают цифру единиц на 2'), fact: '2-я: единицы +2' },
                { ...q('c', 'На сколько в итоге меняется число?', ['−18', '−22', '−7'], '−2 десятка — это −20, и ещё +2: −20 + 2 = −18'), focus: ['c', 'c2'], fact: '2-я: итог −18' },
                { ...q('d', 'Каким должно быть число после операции?', ['#cells:2', '#cells:3', '#cells:1'], 'Было две цифры: десятки и единицы. Так и остаётся'), fact: 'Результат двузначный' },
            ], 'Условие есть'), padOf: (items: string[], hot: number[]) => <OpsBoard items={items} hot={hot} />, padAlways: true } as Part,
        ],
    },
    {
        title: 'Пункт а): все изменения кратны 3', next: 'Проверим пункт а)', parts: [
            draft(['1-я операция: +15', '2-я операция: −18']),
            cardOnly(PA),
            sumsExample(),
            choice(cr('В задаче исходные на 128 меньше. Какая сумма больше?', ['Получившихся', 'Исходных'], 'Если исходные меньше, то получившиеся больше')),
            line('Получившиеся больше на 128:\nобщее изменение +128'),
            chipBuild(128),
            line('15 = 3 · 5 и 18 = 3 · 6: любой набор делится на 3'),
            groups3(128),
            choice(cr('Может ли сумма исходных чисел оказаться на 128 меньше суммы получившихся?', ['Нет', 'Да'], 'Общее изменение кратно 3, а 128 нет')),
            ack('Пункт а): нет, 128 не кратно 3'),
        ],
    },
    {
        title: 'Равные суммы: качели', next: 'Пакет из 11 чисел', parts: [
            draft(['1-я операция: +15', '2-я операция: −18', 'суммы равны: прибавки = уменьшения']),
            line('Суммы равны: сколько прибавили,\nстолько и убавили'),
            balance(),
            line('Синих 6 и оранжевых 5:\nэто пакет из 11 чисел'),
            calc('\\text{прибавка пакета} = 6 \\cdot 15 = 90', true),
            calc('\\text{уменьшение пакета} = 5 \\cdot 18 = 90', true),
            packShow(),
            ack('Понял: уравновешенный набор — пакеты по 11 чисел'),
        ],
    },
    {
        title: 'Пункт б): 25 чисел', next: 'Пункт б): нет', parts: [
            draft(['1-я операция: +15', '2-я операция: −18', 'всего 25 чисел']),
            cardOnly(PB),
            split25(),
            calc('\\text{суммы равны: } 15 \\cdot n = 18 \\cdot (25 - n)', true),
            calc('\\text{делим обе части на 3: } 5 \\cdot n = 6 \\cdot (25 - n)', true),
            calc('\\text{раскрываем скобки: } 11 \\cdot n = 6 \\cdot 25 = 150', true),
            choice(cr('Может ли [[n|b]] быть целым числом, если 11 · n = 150?', ['Нет', 'Да'], '150 не делится на 11 без остатка: 11 · 13 = 143')),
            ack('Пункт б): нет, 25 чисел не получится'),
        ],
    },
    {
        title: 'Пункт в): сколько пакетов', next: 'Числа кратны 11', parts: [
            draft(['1-я операция: +15', '2-я операция: −18', 'пакет: 6 + 5 = 11 чисел']),
            cardOnly(PC),
            packRows(),
            ack('Понял: чисел 11, 22, 33, 44, 55…'),
        ],
    },
    {
        title: 'Пункт в): наименьшие числа', next: 'Один пакет весит не меньше 240', parts: [
            draft(['1-я операция: +15', '2-я операция: −18', 'пакет: 6 + 5 = 11 чисел', 'сумма меньше 1198']),
            limitLab(),
            minPick(),
            packMin(),
            calc('\\text{наименьшая сумма одного пакета} = 6 \\cdot 15 + 5 \\cdot 30 = 90 + 150 = 240', true),
            ack('Понял: в пакете сумма исходных не меньше 240'),
        ],
    },
    {
        title: 'Пункт в): сколько пакетов влезет', next: 'Проверим пункт в)', parts: [
            draft(['пакет: 6 + 5 = 11 чисел', 'пакет весит не меньше 240', 'сумма меньше 1198']),
            capacity(),
            calc('\\text{наибольшее число чисел} = 11 \\cdot 4 = 44', true),
            ack('Дальше проверим, что для 44 есть пример'),
        ],
    },
    {
        title: 'Пункт в): пример для 44', next: 'Пункт в): 44', parts: [
            draft(['пакет: 6 + 5 = 11 чисел', '4 пакета: 24 + 20 = 44 числа', 'сумма меньше 1198']),
            line('Возьмём 24 числа 15 и 20 чисел 30'),
            example44(),
            ack('Ответ в): 44'),
        ],
    },
    recap([
        ['Первая операция даёт +15, вторая −18', 'Понял, +15 и −18'],
        ['а) все изменения кратны 3, а 128 нет', 'Понял, а) нет'],
        ['Равные суммы: пакет из 6 и 5 чисел, всего 11', 'Понял, пакет 11'],
        ['б) 25 = 11 · 2 + 3: три числа без пары', 'Понял, б) нет'],
        ['в) пакет весит не меньше 240, пакетов не больше 4', 'Понял, в) 44'],
    ]),
]

export const TASK_EXAM_2026: SceneLesson = {
    question: 'ЕГЭ 19, задача: две операции над цифрами',
    mascot: 'Пакеты',
    last: 'Задача разобрана',
    scenes: withPointBanners(modernize(SC)),
    trials: [dessert('Пакеты собраны, суммы равны. Что на душе?', ['Шесть синих и пять оранжевых, а настроение радужное', 'Сорок четыре причины улыбаться', 'Плюс пятнадцать к уверенности, минус восемнадцать к страху', 'Пакет из одиннадцати чисел и ни одной слезы'])],
}
