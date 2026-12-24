'use client'

// Игры проверки для разборов ЕГЭ 19 (по образцу таблицы проверки урока 713).
// checkTable: ученик нажимает на пример, правила шпаргалки проверяются по очереди, нарушенное правило красным блинкает,
// вывод в строке объясняет словами, что с чем сравнили.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { withStickers } from '@/components/geometry/ege-task-card'
import { Pad } from './numDiv'
import { C_BAD, C_OK } from './numKit'

const PANEL = '#161F23'
const EDGE = '#3A464E'

export interface CheckRule<D> { chip: string; test: (d: D) => { ok: boolean; text: string } }
export interface CheckRowSpec<D> { label: string; data: D }

const CheckTable = <D,>({ facts, rules, rows, done }: { facts: string[]; rules: CheckRule<D>[]; rows: CheckRowSpec<D>[]; done: () => void }) => {
    const [shown, setShown] = useState<Record<number, number>>({})   // сколько правил уже показано у строки
    const [busy, setBusy] = useState(false)
    const [bad, setBad] = useState<{ i: number; n: number } | null>(null)
    const fired = useRef(false)
    const results = rows.map((r) => {
        const out: { ok: boolean; text: string }[] = []
        for (const rule of rules) { const v = rule.test(r.data); out.push(v); if (!v.ok) break }   // дальше первого нарушенного правила не идём
        return out
    })
    const finished = (ri: number) => shown[ri] !== undefined && shown[ri] >= results[ri].length
    useEffect(() => {
        if (fired.current || !rows.every((_, i) => finished(i))) return
        fired.current = true
        const t = setTimeout(done, 1400)
        return () => clearTimeout(t)
    }) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (ri: number) => {
        if (busy || shown[ri] !== undefined) return
        setBusy(true); playJustClick()
        setShown((p) => ({ ...p, [ri]: 0 }))
        results[ri].forEach((v, k) => {
            setTimeout(() => {
                setShown((p) => ({ ...p, [ri]: k + 1 }))
                if (!v.ok) { setBad((b) => ({ i: facts.length + k, n: (b?.n ?? 0) + 1 })); playSound(WRONG_ANSWER_SOUND) }
                if (k === results[ri].length - 1) setBusy(false)
            }, 650 * (k + 1))
        })
    }
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-2">
            <Pad bad={bad} items={[...facts, ...rules.map((r) => r.chip)]} />
            <div className="flex flex-col gap-2 pt-1">
                {rows.map((r, ri) => {
                    const k = shown[ri]
                    const res = results[ri]
                    const fin = finished(ri)
                    const ok = fin && res.every((v) => v.ok)
                    const col = !fin ? EDGE : ok ? C_OK : C_BAD
                    return (
                        <button key={r.label} type="button" disabled={busy || k !== undefined} onClick={() => tap(ri)}
                            className="flex flex-col gap-1 rounded-xl border-2 border-b-4 px-3 py-2 text-left active:border-b-0 disabled:opacity-100"
                            style={{ borderColor: col, background: fin ? `${col}1f` : PANEL, transition: 'background .4s, border-color .4s' }}>
                            <span className="text-2xl font-black text-[#F2F7FB]">{withStickers(r.label)}</span>
                            {res.slice(0, k ?? 0).map((v, vi) => (
                                <motion.span key={vi} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                                    className="text-base font-black leading-snug" style={{ color: v.ok ? C_OK : C_BAD }}>
                                    {withStickers(v.text)}
                                </motion.span>
                            ))}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
export const checkTable = <D,>(facts: string[], rules: CheckRule<D>[], rows: CheckRowSpec<D>[]): Part =>
    ({ t: 'custom', keep: true, render: (done) => <CheckTable facts={facts} rules={rules} rows={rows} done={done} /> })

// ===== Наименьшая сумма при каждом варианте: подходит ли под нужную сумму =====
// rows: что меняем («0 чисел на 7», «3 кратных 14») и наименьшая сумма при этом
export const minSumTable = (limit: number, rows: { label: string; min: number }[], what = 'сумма'): Part =>
    checkTable<number>([], [{
        chip: `${what} ${limit}`,
        test: (m) => (m <= limit
            ? { ok: true, text: `наименьшая сумма ${m}, до ${limit} не хватает ${limit - m}` }
            : { ok: false, text: `наименьшая сумма ${m}, а нужно ${limit}: уже на ${m - limit} больше` }),
    }], rows.map((r) => ({ label: r.label, data: r.min })))

// наименьшая сумма n различных натуральных, из которых ровно k кратны m
export const minSumMultiples = (n: number, k: number, m: number): number => {
    let s = 0
    for (let i = 1; i <= k; i++) s += m * i
    let taken = 0, x = 1
    while (taken < n - k) { if (x % m !== 0) { s += x; taken++ } x++ }
    return s
}
// n различных чисел: t оканчиваются на 7, остальные чётные
export const minSumEvenEnd = (n: number, t: number, d: number): number => d * t + 10 * ((t * (t - 1)) / 2) + (n - t) * (n - t + 1)
export const minSumEvenSeven = (n: number, t: number): number => minSumEvenEnd(n, t, 7)
// n чисел: r красных (кратны b, все разные) и n − r зелёных (кратны a, все разные)
export const minSumRedGreen = (n: number, r: number, a: number, b: number): number => (b * r * (r + 1)) / 2 + (a * (n - r) * (n - r + 1)) / 2

// ===== Пары чисел: произведение строго между границами =====
export const productRangeTable = (lo: number, hi: number, pairs: [number, number][]): Part =>
    checkTable<[number, number]>([], [
        { chip: `больше ${lo}`, test: ([a, b]) => (a * b > lo ? { ok: true, text: `произведение ${a * b}, больше ${lo}` } : { ok: false, text: `произведение ${a * b}, а нужно больше ${lo}` }) },
        { chip: `меньше ${hi}`, test: ([a, b]) => (a * b < hi ? { ok: true, text: `произведение ${a * b}, меньше ${hi}` } : { ok: false, text: `произведение ${a * b}, а нужно меньше ${hi}` }) },
    ], pairs.map((p) => ({ label: `${p[0]} · ${p[1]}`, data: p })))

// ===== Монеты: сколько пятёрок и двоек берём =====
export const coinsTable = (twoMax: number, fiveMax: number, target: number, rows: [number, number][]): Part =>
    checkTable<[number, number]>([`сумма ${target}`], [
        { chip: `пятёрок не больше ${fiveMax}`, test: ([f]) => (f <= fiveMax ? { ok: true, text: `пятёрок ${f}, хватает` } : { ok: false, text: `пятёрок ${f}, а есть только ${fiveMax}` }) },
        { chip: `двоек не больше ${twoMax}`, test: ([, t]) => (t <= twoMax ? { ok: true, text: `двоек ${t}, хватает` } : { ok: false, text: `двоек ${t}, а есть только ${twoMax}` }) },
    ], rows.map(([f, t]) => ({ label: `${f} · 5 + ${t} · 2 = ${f * 5 + t * 2}`, data: [f, t] as [number, number] })))

// ===== Пара чисел из набора цифр, оба кратны 45 =====
const dsumOf = (n: number) => String(n).split('').reduce((a, d) => a + Number(d), 0)
export const pairs45Table = (digits: number[], pairs: [number, number][]): Part =>
    checkTable<[number, number]>([], [
        { chip: 'оканчивается на 0 или 5', test: ([a, b]) => {
            const ok = [a, b].every((x) => x % 5 === 0)
            return ok ? { ok: true, text: `${a} и ${b} оканчиваются на ${a % 10} и на ${b % 10}` } : { ok: false, text: `${[a, b].find((x) => x % 5 !== 0)} не оканчивается на 0 или 5` }
        } },
        { chip: 'сумма цифр кратна 9', test: ([a, b]) => {
            const bad = [a, b].find((x) => dsumOf(x) % 9 !== 0)
            return bad === undefined
                ? { ok: true, text: `${String(a).split('').join('+')} = ${dsumOf(a)}, ${String(b).split('').join('+')} = ${dsumOf(b)}: кратны 9` }
                : { ok: false, text: `${String(bad).split('').join('+')} = ${dsumOf(bad)}, не кратно 9` }
        } },
        { chip: `по одной цифре из ${digits.join(', ')}`, test: ([a, b]) => {
            const ds = (String(a) + String(b)).split('').map(Number)
            const out = ds.find((d) => !digits.includes(d))
            if (out !== undefined) return { ok: false, text: `цифры ${out} нет в наборе` }
            const dup = ds.find((d, i) => ds.indexOf(d) !== i)
            if (dup !== undefined) return { ok: false, text: `цифра ${dup} повторяется` }
            return { ok: true, text: `цифры ${ds.join(', ')}: все разные, из набора` }
        } },
    ], pairs.map((p) => ({ label: `${p[0]} + ${p[1]} = ${p[0] + p[1]}`, data: p })))
