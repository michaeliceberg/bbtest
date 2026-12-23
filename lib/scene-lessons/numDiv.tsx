'use client'

// Игры для разборов «A · S = N» (ЕГЭ 19, урок 713): площадь-прямоугольник, выбор делителей, таблица проверки S → A → сумма цифр,
// полоса остатков на 9. Всё нажимается, текста минимум; стикеры A и S те же, что в условии.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { Tag } from './numEstimate'
import { C_BAD, C_BLUE, C_OK, C_ORANGE, C_PRIME } from './numKit'

const INK = '#10181C'
const PANEL = '#161F23'
const EDGE = '#3A464E'
const dsum = (n: number) => String(n).split('').reduce((a, d) => a + Number(d), 0)
const ruDigits = (k: number) => (k === 1 ? 'цифра' : k < 5 ? 'цифры' : 'цифр')

const useDoneOnce = (cond: boolean, ms: number, done: () => void) => {
    const fired = useRef(false)
    useEffect(() => {
        if (!cond || fired.current) return
        fired.current = true
        const t = setTimeout(done, ms)
        return () => clearTimeout(t)
    }, [cond]) // eslint-disable-line react-hooks/exhaustive-deps
}

// ===== Площадь: стороны A и S, площадь N =====
const AreaRect = ({ n, done }: { n: number; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 1600); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="flex w-full flex-col items-center gap-2">
            <div className="flex items-center gap-3">
                <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: 'spring', stiffness: 320, damping: 12 }}><Tag c={C_ORANGE} big>S</Tag></motion.div>
                <motion.div className="flex h-[120px] w-[230px] items-center justify-center rounded-xl border-[3px] text-4xl font-black text-[#F2F7FB]"
                    style={{ borderColor: '#7dd3fc', background: '#1B2A33' }}
                    initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 13 }}>{n}</motion.div>
            </div>
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 320, damping: 12 }}><Tag c={C_BLUE} big>A</Tag></motion.div>
        </div>
    )
}
export const areaRect = (n: number): Part => ({ t: 'custom', plain: true, render: (done) => <AreaRect n={n} done={done} /> })

// ===== Выбор делителей не больше предела =====
const PickDivisors = ({ all, limit, done }: { all: number[]; limit: number; done: () => void }) => {
    const [picked, setPicked] = useState<number[]>([])
    const [bad, setBad] = useState<number[]>([])
    const need = all.filter((v) => v <= limit)
    const fin = need.every((v) => picked.includes(v))
    useDoneOnce(fin, 1100, done)
    const tap = (v: number) => {
        if (fin || picked.includes(v) || bad.includes(v)) return
        if (v <= limit) { setPicked((p) => [...p, v]); playJustClick() } else { setBad((b) => [...b, v]); playSound(WRONG_ANSWER_SOUND) }
    }
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="text-center text-2xl font-black text-[#F2F7FB]">Какие <Tag c={C_ORANGE}>S</Tag> подходят?</div>
            <div className="flex flex-wrap justify-center gap-2 drop-in-options">
                {all.map((v) => {
                    const ok = picked.includes(v), no = bad.includes(v)
                    return (
                        <motion.button key={v} type="button" disabled={ok || no} onClick={() => tap(v)}
                            animate={no ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}
                            className="min-w-[72px] rounded-xl border-2 border-b-4 px-3 py-2.5 text-2xl font-black active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: ok ? C_OK : no ? C_BAD : EDGE, background: ok ? `${C_OK}22` : no ? `${C_BAD}22` : PANEL, color: ok ? C_OK : no ? C_BAD : '#F2F7FB' }}>
                            {v}
                        </motion.button>
                    )
                })}
            </div>
            {bad.length > 0 && !fin && <div className="text-center text-base font-black" style={{ color: C_BAD }}>Больше {limit}: так нельзя</div>}
        </div>
    )
}
export const pickDivisors = (all: number[], limit = 27): Part => ({ t: 'custom', render: (done) => <PickDivisors all={all} limit={limit} done={done} /> })

// ===== Таблица проверки: S → A = N : S → сумма цифр A =====
const DivTable = ({ n, ss, done }: { n: number; ss: number[]; done: () => void }) => {
    const [st, setSt] = useState<Record<number, number>>({})   // 1 — A показано, 2 — вывод
    const tap = (s: number) => {
        if (st[s]) return
        setSt((p) => ({ ...p, [s]: 1 }))
        setTimeout(() => setSt((p) => ({ ...p, [s]: 2 })), 800)
    }
    useDoneOnce(ss.every((s) => st[s] === 2), 1300, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            <div className="grid grid-cols-[72px_1fr_1fr] items-center gap-2 px-1 text-center text-sm font-black text-[#C7D2DA]">
                <span><Tag c={C_ORANGE}>S</Tag></span>
                <span><Tag c={C_BLUE}>A</Tag> = {n} : <Tag c={C_ORANGE}>S</Tag></span>
                <span>сумма цифр</span>
            </div>
            {ss.map((s) => {
                const a = n / s
                const k = String(a).length
                const good = k === 3 && dsum(a) === s
                const stage = st[s] ?? 0
                const col = stage < 2 ? EDGE : good ? C_OK : C_BAD
                return (
                    <button key={s} type="button" onClick={() => tap(s)} disabled={stage > 0}
                        className="grid grid-cols-[72px_1fr_1fr] items-center gap-2 rounded-xl border-2 border-b-4 px-1 py-2 text-xl font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                        style={{ borderColor: col, background: stage < 2 ? PANEL : `${col}1f`, transition: 'background .4s, border-color .4s' }}>
                        <span className="mx-auto rounded-lg px-3 py-1 text-2xl" style={{ background: C_ORANGE, color: INK }}>{s}</span>
                        {stage >= 1
                            ? <motion.span key="a" initial={{ y: -20, scale: 1.4, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 280, damping: 14 }}
                                className="mx-auto rounded-lg px-3 py-1 text-2xl" style={{ background: C_BLUE, color: INK }}>{a}</motion.span>
                            : <span className="mx-auto h-9 w-16 rounded-lg border-2 border-dashed" style={{ borderColor: C_PRIME }} />}
                        {stage >= 2
                            ? <motion.span key="r" initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }}
                                className="mx-auto text-lg leading-tight" style={{ color: col }}>
                                {k === 3 ? <>{dsum(a)}{good ? ' ✓' : ` ≠ ${s}`}</> : <>{k} {ruDigits(k)}</>}
                            </motion.span>
                            : <span className="mx-auto text-[#5C6B75]">·</span>}
                    </button>
                )
            })}
        </div>
    )
}
export const divTable = (n: number, ss: number[]): Part => ({ t: 'custom', render: (done) => <DivTable n={n} ss={ss} done={done} /> })

// ===== Остатки квадратов на 9: 0, 1, 4, 7 =====
const SquareRem = ({ done }: { done: () => void }) => {
    const [shown, setShown] = useState(0)
    const rem = Array.from({ length: 9 }, (_, i) => (i * i) % 9)
    useEffect(() => {
        if (shown < 9) { const t = setTimeout(() => setShown(shown + 1), 330); return () => clearTimeout(t) }
        const t = setTimeout(done, 2200)
        return () => clearTimeout(t)
    }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps
    const fin = shown >= 9
    return (
        <div className="flex w-full flex-col items-center gap-2">
            <div className="text-center text-2xl font-black text-[#F2F7FB]">Остаток от деления на 9</div>
            <div className="grid w-full max-w-[380px] grid-cols-9 gap-1">
                {rem.map((r, i) => {
                    const on = fin && [0, 1, 4, 7].includes(r)
                    return (
                        <div key={i} className="flex flex-col items-center rounded-lg border-2 py-1" style={{ borderColor: on ? C_OK : EDGE, background: on ? `${C_OK}22` : PANEL, opacity: fin && !on ? 0.3 : 1, transition: 'opacity .5s, background .5s' }}>
                            <span className="text-xs font-black text-[#8A99A3]">{i}²</span>
                            {i < shown
                                ? <motion.span initial={{ y: -12, scale: 1.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} className="text-2xl font-black" style={{ color: on ? C_OK : '#F2F7FB' }}>{r}</motion.span>
                                : <span className="text-2xl font-black text-[#3A464E]">?</span>}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
export const squareRem = (): Part => ({ t: 'custom', render: (done) => <SquareRem done={done} /> })

// ===== Полоса кандидатов: сумма цифр и остаток на 9; годятся 0, 1, 4, 7 =====
const RemStrip = ({ nums, done }: { nums: number[]; done: () => void }) => {
    const [st, setSt] = useState<Record<number, number>>({})
    const tap = (v: number) => {
        if (st[v]) return
        setSt((p) => ({ ...p, [v]: 1 }))
        setTimeout(() => setSt((p) => ({ ...p, [v]: 2 })), 700)
    }
    useDoneOnce(nums.every((v) => st[v] === 2), 1400, done)
    return (
        <div className="grid w-full max-w-[380px] grid-cols-4 gap-2">
            {nums.map((v) => {
                const s = dsum(v), r = s % 9
                const good = [0, 1, 4, 7].includes(r)
                const stage = st[v] ?? 0
                const col = stage < 2 ? EDGE : good ? C_OK : C_BAD
                return (
                    <div key={v} className="flex flex-col items-center gap-1.5">
                        <button type="button" onClick={() => tap(v)} disabled={stage > 0}
                            className="w-full rounded-xl border-2 border-b-4 py-3 text-xl font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: col, background: stage < 2 ? PANEL : `${col}1f`, transition: 'background .4s, border-color .4s' }}>{v}</button>
                        <div className="flex h-[52px] flex-col items-center text-base font-black leading-tight">
                            {stage >= 1 && <motion.span initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-[#C7D2DA]">сумма {s}</motion.span>}
                            {stage >= 2 && <motion.span initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} style={{ color: col }}>остаток {r}</motion.span>}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
export const remStrip = (nums: number[]): Part => ({ t: 'custom', render: (done) => <RemStrip nums={nums} done={done} /> })
