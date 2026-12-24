'use client'

// Игры для разборов «A · S = N» (ЕГЭ 19, урок 713): площадь-прямоугольник, выбор делителей, таблица проверки S → A → сумма цифр,
// полоса остатков на 9. Всё нажимается, текста минимум; стикеры A и S те же, что в условии.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { withStickers } from '@/components/geometry/ege-task-card'
import { HandUnderline } from '@/components/geometry/plot-kit'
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

// ===== Шпаргалка: то, что держим перед глазами; нужная в этот момент фишка подпрыгивает =====
const GOLD = '#F2C35B'
export const Pad = ({ items, hot = [], bad }: { items: string[]; hot?: number[]; bad?: { i: number; n: number } | null }) => (
    <div className="flex w-full flex-wrap items-center justify-center gap-1.5">
        <span className="mr-1 text-[11px] font-black uppercase tracking-wide text-[#6E8591]">Шпаргалка</span>
        {items.map((x, i) => {
            const on = hot.includes(i)
            return (
                <motion.span key={x} initial={{ opacity: 0, scale: 0.4 }}
                    animate={on ? { opacity: 1, scale: 1, y: [0, -6, 0] } : { opacity: 1, scale: 1, y: 0 }}
                    transition={on ? { y: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' }, default: { type: 'spring', stiffness: 380, damping: 13 } } : { type: 'spring', stiffness: 380, damping: 13 }}
                    className="relative rounded-lg border-2 px-2.5 py-1 text-base font-black text-[#F2F7FB]" style={{ borderColor: on ? GOLD : '#2C3A41', background: on ? '#3A3216' : '#1B262C' }}>
                    {withStickers(x)}
                    {bad?.i === i && <motion.span key={bad.n} aria-hidden className="pointer-events-none absolute -inset-0.5 rounded-lg border-2" style={{ borderColor: C_BAD, background: `${C_BAD}40` }}
                        initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 1, 0, 1, 0] }} transition={{ duration: 1.8, ease: 'linear' }} />}
                </motion.span>
            )
        })}
    </div>
)
// фишки шпаргалки сверху этапа; повторный вызов обновляет набор и подсветку (нужная фишка подпрыгивает)
export const pad = (items: string[], hot: number[] = []): Part => ({ t: 'fig', node: <Pad items={items} hot={hot} /> })

// Крупное повторение главного равенства: его и держим в голове
const BigEq = ({ text, done }: { text: string; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 1400); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div className="w-full text-center text-5xl font-black leading-tight text-[#F2F7FB]" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 12 }}>{withStickers(text)}</motion.div>
    )
}
export const bigEq = (text: string): Part => ({ t: 'custom', plain: true, keep: true, render: (done) => <BigEq text={text} done={done} /> })

// Вопрос с рукописным подчёркиванием слова-упора (как в уроке 515): view для ChoiceRound
export const uq = (before: string, under: string, after = ''): React.ReactNode => (
    <>{withStickers(before)}<HandUnderline c={C_PRIME}>{under}</HandUnderline>{withStickers(after)}</>
)

// ===== Выбор делителей не больше предела =====
const PickDivisors = ({ n, all, limit, done }: { n: number; all: number[]; limit: number; done: () => void }) => {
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
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-2xl font-black leading-tight text-[#C7D2DA]">{n} делится на <Tag c={C_ORANGE}>S</Tag></motion.div>
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-center text-2xl font-black leading-tight text-[#C7D2DA]">1 ≤ <Tag c={C_ORANGE}>S</Tag> ≤ {limit}</motion.div>
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} className="text-center text-3xl font-black leading-tight text-[#F2F7FB]">Какие <Tag c={C_ORANGE}>S</Tag> возможны?</motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }} className="flex flex-wrap justify-center gap-2 drop-in-options">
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
            </motion.div>
            {bad.length > 0 && !fin && <div className="text-center text-base font-black" style={{ color: C_BAD }}>Больше {limit}: сумма цифр такой не бывает</div>}
        </div>
    )
}
export const pickDivisors = (n: number, all: number[], limit = 27): Part => ({ t: 'custom', keep: true, render: (done) => <PickDivisors n={n} all={all} limit={limit} done={done} /> })

// ===== Таблица проверки: S → A = N : S → сумма цифр A =====
const DivTable = ({ n, ss, done }: { n: number; ss: number[]; done: () => void }) => {
    const [st, setSt] = useState<Record<number, number>>({})   // 1 — A показано, 2 — вывод
    const [bad, setBad] = useState<{ i: number; n: number } | null>(null)   // какая фишка шпаргалки нарушена: красный блинк
    const tap = (s: number) => {
        if (st[s]) return
        setSt((p) => ({ ...p, [s]: 1 }))
        setTimeout(() => {
            setSt((p) => ({ ...p, [s]: 2 }))
            const a = n / s
            if (String(a).length !== 3) setBad((b) => ({ i: 1, n: (b?.n ?? 0) + 1 }))
            else if (dsum(a) !== s) setBad((b) => ({ i: 2, n: (b?.n ?? 0) + 1 }))
        }, 800)
    }
    useDoneOnce(ss.every((s) => st[s] === 2), 1300, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            <Pad bad={bad} items={[`[[A|b]]\u00a0·\u00a0[[S|o]] = ${n}`, '100 ≤ [[A|b]] ≤ 999', '[[S|o]] — сумма цифр [[A|b]]', `[[S|o]] из набора ${ss.join(', ')}`]} />
            <div className="grid grid-cols-[72px_1fr_1fr] items-center gap-2 px-1 pt-1 text-center text-sm font-black text-[#C7D2DA]">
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
                                className="mx-auto text-center text-lg leading-tight" style={{ color: col }}>
                                {k === 3
                                    ? <>{String(a).split('').join('+')} = {dsum(a)}{good ? ' ✓' : <><br /><span className="text-sm">а нужно {s}</span></>}</>
                                    : <>{k} {ruDigits(k)}<br /><span className="text-sm">а нужно 3</span></>}
                            </motion.span>
                            : <span className="mx-auto text-[#5C6B75]">·</span>}
                    </button>
                )
            })}
        </div>
    )
}
export const divTable = (n: number, ss: number[]): Part => ({ t: 'custom', keep: true, render: (done) => <DivTable n={n} ss={ss} done={done} /> })

// ===== Остаток на 9: число и сумма его цифр. Показываем по шагам, куда смотреть =====
// фазы: 1 — деление, 2 — остаток, 3 — цифры с плюсами, 4 — сумма, 5 — (если сумма больше 8) остаток суммы, 6 — сравнение
const RemBox = ({ v, pulse }: { v: number; pulse?: boolean }) => (
    <motion.span className="inline-block rounded-lg px-3 py-0.5" style={{ background: C_BLUE, color: INK }}
        initial={{ y: -22, scale: 1.5, opacity: 0 }} animate={pulse ? { y: 0, scale: [1, 1.35, 1], opacity: 1 } : { y: 0, scale: 1, opacity: 1 }}
        transition={pulse ? { duration: 0.7, repeat: 2 } : { type: 'spring', stiffness: 280, damping: 13 }}>{v}</motion.span>
)
const RemDemoOne = ({ v, onEnd }: { v: number; onEnd: () => void }) => {
    const [ph, setPh] = useState(1)
    const [k, setK] = useState(0)   // сколько цифр уже выложено
    const digs = String(v).split('')
    const s = dsum(v)
    const big = s > 8
    useEffect(() => {
        if (ph === 3) {
            if (k < digs.length) { const t = setTimeout(() => setK(k + 1), 550); return () => clearTimeout(t) }
            const t = setTimeout(() => setPh(4), 900)
            return () => clearTimeout(t)
        }
        const wait = ph === 1 ? 1100 : ph === 2 ? 1300 : ph === 4 ? (big ? 1100 : 1300) : ph === 5 ? 1300 : 2600
        if (ph === 6) { const t = setTimeout(onEnd, wait); return () => clearTimeout(t) }
        const t = setTimeout(() => setPh(ph === 4 && !big ? 6 : ph + 1), wait)
        return () => clearTimeout(t)
    }, [ph, k]) // eslint-disable-line react-hooks/exhaustive-deps
    const dim = (on: boolean) => ({ opacity: on ? 0.4 : 1, transition: 'opacity .5s' })
    const fin = ph >= 6
    return (
        <div className="flex w-full flex-col items-center gap-3 text-3xl font-black text-[#F2F7FB]">
            <div className="flex flex-wrap items-center justify-center gap-x-2" style={dim(ph >= 3 && !fin)}>
                <span>{v} : 9 = {Math.floor(v / 9)}</span>
                {ph >= 2 ? <><span className="text-2xl text-[#C7D2DA]">остаток</span><RemBox v={v % 9} pulse={fin} /></>
                    : <span className="inline-block h-10 w-24 rounded-lg border-2 border-dashed" style={{ borderColor: C_PRIME }} />}
            </div>
            {ph >= 3 && (
                <div className="flex flex-wrap items-center justify-center gap-x-2" style={dim(ph >= 5 && !fin)}>
                    {digs.slice(0, k).map((d, i) => (
                        <motion.span key={i} initial={{ y: -20, scale: 1.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }}>
                            {i > 0 ? ' + ' : ''}{d}
                        </motion.span>
                    ))}
                    {ph >= 4 && <motion.span initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }}>
                        = {big ? s : <RemBox v={s} pulse={fin} />}
                    </motion.span>}
                </div>
            )}
            {big && ph >= 5 && (
                <div className="flex flex-wrap items-center justify-center gap-x-2">
                    <span>{s} : 9 = {Math.floor(s / 9)}</span>
                    <span className="text-2xl text-[#C7D2DA]">остаток</span><RemBox v={s % 9} pulse={fin} />
                </div>
            )}
            {fin && <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }} className="text-2xl" style={{ color: C_OK }}>Остатки одинаковые</motion.div>}
        </div>
    )
}
const RemDemo = ({ nums, done }: { nums: number[]; done: () => void }) => {
    const [i, setI] = useState(-1)   // -1 — ждём нажатия; i — идёт показ i-го числа; nums.length — всё
    const [ended, setEnded] = useState(-1)
    useDoneOnce(ended >= nums.length - 1, 900, done)
    const idle = i === -1 || ended === i
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-4">
            {i >= 0 && i < nums.length && <RemDemoOne key={i} v={nums[i]} onEnd={() => setEnded(i)} />}
            {idle && ended < nums.length - 1 && (
                <button type="button" onClick={() => setI(i + 1)}
                    className="rounded-2xl border-2 border-b-4 border-[#6BAE1E] bg-[#9ACD32] px-5 py-3 text-xl font-black text-[#10181C] active:border-b-0">
                    Делим {nums[i + 1]} на 9
                </button>
            )}
        </div>
    )
}
export const remDemo = (nums: number[]): Part => ({ t: 'custom', keep: true, render: (done) => <RemDemo nums={nums} done={done} /> })

// ===== Строки «выражение → остаток на 9»: нажимаем и сравниваем =====
const RemRows = ({ rows, done }: { rows: { expr: string; v: number }[]; done: () => void }) => {
    const [st, setSt] = useState<number[]>([])
    const tap = (i: number) => { if (!st.includes(i)) { setSt((p) => [...p, i]); playJustClick() } }
    const fin = st.length === rows.length
    useDoneOnce(fin, 1600, done)
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            {rows.map((r, i) => {
                const on = st.includes(i)
                return (
                    <button key={i} type="button" onClick={() => tap(i)} disabled={on}
                        className="grid min-h-[64px] grid-cols-[1.2fr_1fr] items-center gap-2 rounded-xl border-2 border-b-4 px-3 py-2 font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                        style={{ borderColor: fin ? C_OK : EDGE, background: fin ? `${C_OK}1a` : PANEL, transition: 'background .4s, border-color .4s' }}>
                        <span className="text-left text-2xl">{r.expr}</span>
                        {on
                            ? <motion.span initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }} className="text-center text-2xl" style={{ color: fin ? C_OK : '#F2F7FB' }}>остаток {r.v % 9}</motion.span>
                            : <span className="mx-auto h-9 w-24 rounded-lg border-2 border-dashed" style={{ borderColor: C_PRIME }} />}
                    </button>
                )
            })}
        </div>
    )
}
export const remRows = (rows: { expr: string; v: number }[]): Part => ({ t: 'custom', keep: true, render: (done) => <RemRows rows={rows} done={done} /> })

// ===== Остатки у S · S: остаток S умножаем на себя =====
const SqRem = ({ done }: { done: () => void }) => {
    const [shown, setShown] = useState(0)
    useEffect(() => {
        if (shown < 9) { const t = setTimeout(() => setShown(shown + 1), 450); return () => clearTimeout(t) }
        const t = setTimeout(done, 2400)
        return () => clearTimeout(t)
    }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps
    const fin = shown >= 9
    return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
            <div className="grid w-full grid-cols-3 gap-2">
                {Array.from({ length: 9 }, (_, r) => {
                    const sq = r * r, rem = sq % 9, on = r < shown
                    return (
                        <div key={r} className="flex min-h-[78px] flex-col items-center justify-center rounded-xl border-2 px-1 py-1.5 text-center font-black leading-tight"
                            style={{ borderColor: on ? C_PRIME : EDGE, background: PANEL, opacity: on ? 1 : 0.35 }}>
                            <span className="text-xl text-[#F2F7FB]">{r} · {r} = {on ? sq : '?'}</span>
                            {on
                                ? <motion.span initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }} className="text-base" style={{ color: C_BLUE }}>остаток {rem}</motion.span>
                                : <span className="text-base text-[#5C6B75]">·</span>}
                        </div>
                    )
                })}
            </div>
            {fin && <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }} className="text-center text-2xl font-black text-[#F2F7FB]">
                Получились только <span style={{ color: C_OK }}>0, 1, 4, 7</span>
            </motion.div>}
        </div>
    )
}
export const sqRem = (): Part => ({ t: 'custom', keep: true, render: (done) => <SqRem done={done} /> })

// ===== Кандидаты: сумма цифр, остаток на 9, бывает ли такой остаток =====
const RemStrip = ({ nums, done }: { nums: number[]; done: () => void }) => {
    const [st, setSt] = useState<Record<number, number>>({})
    const tap = (v: number) => {
        if (st[v]) return
        setSt((p) => ({ ...p, [v]: 1 }))
        setTimeout(() => setSt((p) => ({ ...p, [v]: 2 })), 900)
    }
    useDoneOnce(nums.every((v) => st[v] === 2), 1400, done)
    return (
        <div className="grid w-full max-w-[380px] grid-cols-2 gap-2">
            {nums.map((v) => {
                const s = dsum(v), r = s % 9
                const good = [0, 1, 4, 7].includes(r)
                const stage = st[v] ?? 0
                const col = stage < 2 ? EDGE : good ? C_OK : C_BAD
                return (
                    <button key={v} type="button" onClick={() => tap(v)} disabled={stage > 0}
                        className="flex min-h-[132px] flex-col items-center justify-start gap-1 rounded-xl border-2 border-b-4 px-1 py-2 font-black text-[#F2F7FB] active:border-b-0 disabled:opacity-100"
                        style={{ borderColor: col, background: stage < 2 ? PANEL : `${col}1f`, transition: 'background .4s, border-color .4s' }}>
                        <span className="text-3xl">{v}</span>
                        {stage >= 1 && <motion.span initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-lg text-[#C7D2DA]">{String(v).split('').join('+')} = {s}</motion.span>}
                        {stage >= 2 && <motion.span initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-lg leading-tight" style={{ color: col }}>
                            остаток {r}<br />{good ? 'бывает' : 'не бывает'}
                        </motion.span>}
                    </button>
                )
            })}
        </div>
    )
}
export const remStrip = (nums: number[]): Part => ({ t: 'custom', keep: true, render: (done) => <RemStrip nums={nums} done={done} /> })
