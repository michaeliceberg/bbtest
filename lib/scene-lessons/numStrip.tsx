'use client'

// Игры для разбора «11 чисел и среднее» (ЕГЭ 19, урок 714): полоса из 11 клеток, две шестёрки пересекаются в одной клетке.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { C_BAD, C_BLUE, C_OK, C_ORANGE, C_PRIME } from './numKit'

const PANEL = '#161F23'

// ячейки по порядку величины; нижняя шестёрка (слева) и верхняя (справа) делят одну клетку
const OverlapStrip = ({ done }: { done: () => void }) => {
    const [stage, setStage] = useState(0)   // 1 — шесть меньших, 2 — шесть больших, 3 — можно нажимать
    const [hit, setHit] = useState(false)
    const [bad, setBad] = useState<{ i: number; n: number } | null>(null)
    const fired = useRef(false)
    useEffect(() => {
        const ts = [setTimeout(() => setStage(1), 500), setTimeout(() => setStage(2), 1700), setTimeout(() => setStage(3), 2900)]
        return () => ts.forEach(clearTimeout)
    }, [])
    useEffect(() => {
        if (!hit || fired.current) return
        fired.current = true
        const t = setTimeout(done, 1700)
        return () => clearTimeout(t)
    }, [hit]) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (i: number) => {
        if (stage < 3 || hit) return
        if (i === 5) { playJustClick(); setHit(true) } else { playSound(WRONG_ANSWER_SOUND); setBad((b) => ({ i, n: (b?.n ?? 0) + 1 })) }
    }
    const colorOf = (i: number) => (hit && i === 5 ? C_PRIME : i <= 5 && stage >= 1 ? C_BLUE : i >= 5 && stage >= 2 ? C_ORANGE : '#3A464E')
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="grid w-full grid-cols-11 gap-1">
                {Array.from({ length: 11 }, (_, i) => {
                    const c = colorOf(i)
                    return (
                        <motion.button key={i} type="button" onClick={() => tap(i)} disabled={stage < 3 || hit}
                            animate={bad?.i === i ? { x: [0, -4, 4, -3, 3, 0] } : stage === 3 && !hit && i === 5 ? { y: 0 } : { x: 0 }} transition={{ duration: 0.35 }}
                            className="relative flex aspect-square items-center justify-center rounded-lg border-2 border-b-4 text-sm font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: bad?.i === i && !hit ? C_BAD : c, background: hit && i === 5 ? `${C_PRIME}44` : PANEL, transition: 'border-color .4s, background .4s' }}>
                            {hit && i === 5 ? '6' : ''}
                        </motion.button>
                    )
                })}
            </div>
            <div className="grid w-full grid-cols-11 gap-1">
                <motion.div className="col-span-6 origin-left rounded-full" style={{ gridColumn: '1 / 7', height: 6, background: C_BLUE }} initial={{ scaleX: 0 }} animate={{ scaleX: stage >= 1 ? 1 : 0 }} transition={{ duration: 0.6 }} />
            </div>
            <div className="grid w-full grid-cols-11 gap-1">
                <motion.div className="origin-left rounded-full" style={{ gridColumn: '6 / 12', height: 6, background: C_ORANGE }} initial={{ scaleX: 0 }} animate={{ scaleX: stage >= 2 ? 1 : 0 }} transition={{ duration: 0.6 }} />
            </div>
            <div className="flex w-full justify-between text-xl font-black">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: stage >= 1 ? 1 : 0 }} style={{ color: C_BLUE }}>6 меньших</motion.span>
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: stage >= 2 ? 1 : 0 }} style={{ color: C_ORANGE }}>6 больших</motion.span>
            </div>
            {stage >= 3 && !hit && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-2xl font-black text-[#F2F7FB]">Какая клетка попала в обе шестёрки?</motion.div>}
            {hit && <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 12 }}
                className="text-center text-2xl font-black" style={{ color: C_OK }}>Шестое число считаем дважды</motion.div>}
        </div>
    )
}
export const overlapStrip = (): Part => ({ t: 'custom', keep: true, render: (done) => <OverlapStrip done={done} /> })

// ===== Восемь карточек: у каждой нечётной суммы нужно по одному чётному числу, а их всего шесть (урок 716) =====
const OddCards = ({ done }: { done: () => void }) => {
    const [odd, setOdd] = useState<number[]>([])
    const [bad, setBad] = useState<{ i: number; n: number } | null>(null)
    const left = 6 - odd.length
    const fin = odd.length === 6 && bad !== null
    const fired = useRef(false)
    useEffect(() => {
        if (!fin || fired.current) return
        fired.current = true
        const t = setTimeout(done, 2200)
        return () => clearTimeout(t)
    }, [fin]) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (i: number) => {
        if (odd.includes(i) || fin) return
        if (left > 0) { playJustClick(); setOdd((o) => [...o, i]) } else { playSound(WRONG_ANSWER_SOUND); setBad((b) => ({ i, n: (b?.n ?? 0) + 1 })) }
    }
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-xl font-black text-[#F2F7FB]">
                Чётные числа:
                <div className="flex gap-1.5">
                    {Array.from({ length: 6 }, (_, k) => (
                        <motion.span key={k} animate={k >= left ? { scale: 0.5, opacity: 0.25 } : { scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                            className="h-5 w-5 rounded-full" style={{ background: C_BLUE }} />
                    ))}
                </div>
            </div>
            <div className="grid w-full grid-cols-4 gap-2">
                {Array.from({ length: 8 }, (_, i) => {
                    const on = odd.includes(i)
                    const lost = fin && !on
                    return (
                        <motion.button key={i} type="button" onClick={() => tap(i)} disabled={on || fin}
                            animate={bad?.i === i && !fin ? { x: [0, -5, 5, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}
                            className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border-2 border-b-4 px-1 text-sm font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: on ? C_OK : lost ? C_ORANGE : bad?.i === i ? C_BAD : '#3A464E', background: on ? `${C_OK}22` : lost ? `${C_ORANGE}22` : PANEL, transition: 'border-color .4s, background .4s' }}>
                            <span className="text-base">{on ? 'нечёт' : lost ? 'чёт' : '?'}</span>
                            <span className="text-xs" style={{ color: on ? C_OK : lost ? C_ORANGE : '#8A99A3' }}>{on ? '1 чётное' : lost ? 'нет чётного' : 'сумма'}</span>
                        </motion.button>
                    )
                })}
            </div>
            <div className="min-h-[2.5rem] text-center text-xl font-black" style={{ color: fin ? C_ORANGE : '#C7D2DA' }}>
                {fin ? 'Чётные кончились: две суммы чётные' : bad ? 'Чётных не осталось' : 'Дай карточке чётное число: сумма станет нечётной'}
            </div>
        </div>
    )
}
export const oddCards = (): Part => ({ t: 'custom', keep: true, render: (done) => <OddCards done={done} /> })

// ===== Прогрессия: пары, равноудалённые от краёв, дают одну сумму (урок 717) =====
const PairSums = ({ seqs, done }: { seqs: number[][]; done: () => void }) => {
    const [si, setSi] = useState(0)
    const [got, setGot] = useState<number[]>([])
    const seq = seqs[si]
    const n = seq.length
    const pairs = Math.ceil(n / 2)
    const fin = got.length === pairs
    const fired = useRef(false)
    useEffect(() => {
        if (!fin) return
        if (si < seqs.length - 1) { const t = setTimeout(() => { setSi(si + 1); setGot([]) }, 2200); return () => clearTimeout(t) }
        if (fired.current) return
        fired.current = true
        const t = setTimeout(done, 2200)
        return () => clearTimeout(t)
    }, [fin, si]) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (i: number) => {
        const p = Math.min(i, n - 1 - i)
        if (got.includes(p)) return
        playJustClick(); setGot((g) => [...g, p])
    }
    const total = seq[0] + seq[n - 1]
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="text-center text-xl font-black text-[#C7D2DA]">Нажимай на числа: найдём их пару</div>
            <div className="flex w-full justify-center gap-1.5">
                {seq.map((v, i) => {
                    const p = Math.min(i, n - 1 - i)
                    const on = got.includes(p)
                    return (
                        <motion.button key={`${si}-${i}`} type="button" onClick={() => tap(i)} disabled={on}
                            animate={on ? { scale: [1, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}
                            className="flex h-14 min-w-[3.1rem] flex-1 items-center justify-center rounded-xl border-2 border-b-4 text-xl font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: on ? C_OK : '#3A464E', background: on ? `${C_OK}22` : PANEL }}>{v}</motion.button>
                    )
                })}
            </div>
            <div className="flex min-h-[7.5rem] w-full flex-col items-center gap-1">
                {Array.from({ length: pairs }, (_, p) => got.includes(p) && (
                    <motion.div key={`${si}-${p}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-black text-[#F2F7FB]">
                        {seq[p]} + {seq[n - 1 - p]} = <span style={{ color: C_OK }}>{seq[p] + seq[n - 1 - p]}</span>
                    </motion.div>
                ))}
            </div>
            {fin && <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="text-center text-2xl font-black" style={{ color: C_OK }}>Суммы пар одинаковые: {total}</motion.div>}
        </div>
    )
}
export const pairSums = (seqs: number[][]): Part => ({ t: 'custom', keep: true, render: (done) => <PairSums seqs={seqs} done={done} /> })

// ===== Лестница: меньшее число после каждого хода не меньше 2 · старое − 1 (урок 718) =====
const Ladder = ({ start, target, done }: { start: number; target: number; done: () => void }) => {
    const [vals, setVals] = useState<number[]>([start])
    const cur = vals[vals.length - 1]
    const fin = cur > target
    const fired = useRef(false)
    useEffect(() => {
        if (!fin || fired.current) return
        fired.current = true
        const t = setTimeout(done, 2200)
        return () => clearTimeout(t)
    }, [fin]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="text-center text-xl font-black text-[#C7D2DA]">Оба числа на доске не меньше</div>
            <motion.div key={cur} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 12 }}
                className="rounded-2xl border-2 px-8 py-2 text-6xl font-black text-[#F2F7FB]" style={{ borderColor: fin ? C_OK : C_BLUE, background: fin ? `${C_OK}22` : `${C_BLUE}22` }}>{cur}</motion.div>
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-lg font-black">
                {vals.map((v, i) => <span key={i} className="rounded-lg px-2 py-0.5 text-[#F2F7FB]" style={{ background: i === vals.length - 1 ? `${C_BLUE}55` : '#1B262C' }}>{v}</span>)}
            </div>
            <div className="text-xl font-black text-[#C7D2DA]">Ходов: {vals.length - 1}</div>
            {!fin
                ? <button type="button" onClick={() => { playJustClick(); setVals((v) => [...v, 2 * v[v.length - 1] - 1]) }}
                    className="rounded-2xl border-2 border-b-4 px-6 py-3 text-2xl font-black text-[#F2F7FB] active:border-b-0" style={{ borderColor: C_BLUE, background: PANEL }}>Сделать ход</button>
                : <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                    className="text-center text-2xl font-black" style={{ color: C_OK }}>{cur} больше {target}</motion.div>}
        </div>
    )
}
export const ladder = (start: number, target: number): Part => ({ t: 'custom', keep: true, render: (done) => <Ladder start={start} target={target} done={done} /> })

// ===== Три коробки: остатки на 3 меняются у всех одинаково (урок 719) =====
const BoxesLab = ({ done }: { done: () => void }) => {
    const [s, setS] = useState([97, 104, 0])
    const [hist, setHist] = useState<number[][]>([[1, 2, 0]])
    const [bad, setBad] = useState(0)
    const need = 5
    const fin = hist.length > need
    const fired = useRef(false)
    useEffect(() => {
        if (!fin || fired.current) return
        fired.current = true
        const t = setTimeout(done, 2400)
        return () => clearTimeout(t)
    }, [fin]) // eslint-disable-line react-hooks/exhaustive-deps
    const go = (to: number) => {
        if (fin) return
        const from = [0, 1, 2].filter((i) => i !== to)
        if (from.some((i) => s[i] === 0)) { playSound(WRONG_ANSWER_SOUND); setBad((b) => b + 1); return }
        playJustClick()
        const ns = s.map((v, i) => (i === to ? v + 2 : v - 1))
        setS(ns); setHist((h) => [...h, ns.map((v) => v % 3)])
    }
    const col = (r: number) => (r === 0 ? C_BLUE : r === 1 ? C_ORANGE : C_PRIME)
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="grid w-full grid-cols-3 gap-2">
                {s.map((v, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2" style={{ borderColor: '#3A464E', background: PANEL }}>
                        <span className="text-sm font-black text-[#8A99A3]">{i + 1}-я коробка</span>
                        <motion.span key={v} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }} className="text-4xl font-black text-[#F2F7FB]">{v}</motion.span>
                        <span className="rounded-lg px-2 py-0.5 text-base font-black text-[#10181C]" style={{ background: col(v % 3) }}>остаток {v % 3}</span>
                    </div>
                ))}
            </div>
            <div className="flex w-full flex-col items-center gap-1 text-xl font-black text-[#F2F7FB]">
                {hist.slice(-4).map((h, i, arr) => (
                    <motion.div key={hist.length - arr.length + i} initial={{ opacity: 0, y: -6 }} animate={{ opacity: i === arr.length - 1 ? 1 : 0.45, y: 0 }}>
                        {h.map((r, k) => <span key={k}>{k > 0 && ', '}<span style={{ color: col(r) }}>{r}</span></span>)}
                    </motion.div>
                ))}
            </div>
            {!fin && <div className="flex w-full flex-col gap-2">
                {[2, 1, 0].map((to) => (
                    <button key={to} type="button" onClick={() => go(to)} className="rounded-xl border-2 border-b-4 px-3 py-2 text-lg font-black text-[#F2F7FB] active:border-b-0" style={{ borderColor: '#3A464E', background: PANEL }}>
                        {[0, 1, 2].filter((i) => i !== to).map((i) => `${i + 1}-я`).join(' и ')} → {to + 1}-я
                    </button>
                ))}
            </div>}
            {!fin && <div className="text-base font-bold text-[#8A99A3]">Ходов: {hist.length - 1} из {need}{bad > 0 ? ' · камней не хватает' : ''}</div>}
            {fin && <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="text-center text-2xl font-black" style={{ color: C_OK }}>Остатки сдвигаются все вместе</motion.div>}
        </div>
    )
}
export const boxesLab = (): Part => ({ t: 'custom', keep: true, render: (done) => <BoxesLab done={done} /> })

// ===== Перебор значений: кнопка запускает проверку строк одну за другой (урок 722) =====
export interface ScanRow { left: string; verdict: string; ok: boolean }
const ScanRows = ({ rows, button, done }: { rows: ScanRow[]; button: string; done: () => void }) => {
    const [shown, setShown] = useState(-1)
    const fired = useRef(false)
    useEffect(() => {
        if (shown < 0) return
        if (shown < rows.length) { const t = setTimeout(() => { setShown((s) => s + 1); if (!rows[shown]?.ok) playSound(WRONG_ANSWER_SOUND) }, 450); return () => clearTimeout(t) }
        if (fired.current) return
        fired.current = true
        const t = setTimeout(done, 1500)
        return () => clearTimeout(t)
    }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-1.5">
            {rows.map((r, i) => (
                <div key={i} className="flex flex-col rounded-xl border-2 px-3 py-1.5" style={{ borderColor: i < shown ? (r.ok ? C_OK : C_BAD) : '#3A464E', background: i < shown ? `${r.ok ? C_OK : C_BAD}1f` : PANEL, transition: 'background .3s, border-color .3s' }}>
                    <span className="text-xl font-black text-[#F2F7FB]">{r.left}</span>
                    {i < shown && <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-base font-black" style={{ color: r.ok ? C_OK : C_BAD }}>{r.verdict}</motion.span>}
                </div>
            ))}
            {shown < 0 && <button type="button" onClick={() => { playJustClick(); setShown(0) }}
                className="mt-1 rounded-2xl border-2 border-b-4 px-6 py-3 text-2xl font-black text-[#F2F7FB] active:border-b-0" style={{ borderColor: C_BLUE, background: PANEL }}>{button}</button>}
        </div>
    )
}
export const scanRows = (rows: ScanRow[], button = 'Проверить все'): Part => ({ t: 'custom', keep: true, render: (done) => <ScanRows rows={rows} button={button} done={done} /> })

// ===== Плашка «Решаем пункт а)»: бледная полоса на всю ширину, отмечает начало пункта =====
const PointBanner = ({ letter, done }: { letter: string; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 1100); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="w-full rounded-xl px-4 py-2 text-center text-xl font-black tracking-wide text-[#8A99A3]" style={{ background: '#1B262C', border: '1px solid #2C3A41' }}>
            Решаем пункт {letter})
        </motion.div>
    )
}
export const pointBanner = (letter: string): Part => ({ t: 'custom', plain: true, keep: true, render: (done) => <PointBanner letter={letter} done={done} /> })
// ставит плашку перед первой сценой каждого пункта: сцены с названием «Пункт а): …»
export const withPointBanners = (scenes: import('@/components/geometry/scene-engine').Scene[]) => {
    let last = ''
    return scenes.map((sc) => {
        const m = /^Пункт ([а-в])\)/.exec(sc.title)
        if (!m || m[1] === last) return sc
        last = m[1]
        return { ...sc, parts: [pointBanner(m[1]), ...sc.parts] }
    })
}
