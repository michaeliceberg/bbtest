'use client'

// Таблица для задач ЕГЭ №16 (кредит с равными долями): «Долг» → «Долг + %» → «Выплаты».
// Строки появляются баунсом сверху вниз; ячейки считаются по номеру строки, поэтому одна и та же таблица
// годится и для разбора на 24 строки, и для тренировок на 5–6 строк.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { EgeTaskCard, SkipReadButton, readWords } from '@/components/geometry/ege-task-card'
import { EMPTY_GIVEN, FlightLayer, GivenCell, slotRect, useFlights, wordRect, type GivenItem, type GivenState } from '@/components/geometry/given-panel'
import { AckButton, BuildGame, CalcLine, ChoiceGame, FormulaCard, TypedLine, type ChoiceRound, type Part } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { declensionRu } from '@/usefulFunctions'

// Цвета ролей: A — «ищем», n — срок, r — проценты, s — известная сумма; столбцы таблицы — свои
export const CT = { A: '#C385F7', N: '#53ADEF', R: '#F09B38', S: '#78C93C', D: '#5CC99F', OK: '#A1D151', BAD: '#DC605B', BORDER: '#3A464E', PINK: '#BC418A' }
export const MARK_COLORS: Record<string, string> = {
    a: hexToRgba(CT.A, 0.85), n: hexToRgba(CT.N, 0.85), r: hexToRgba(CT.R, 0.85),
    s: hexToRgba(CT.S, 0.85), d: hexToRgba(CT.D, 0.85), p: hexToRgba(CT.D, 0.85),
}

const ROW_H = 50
const GAP = 3
const HEAD_H = 44
const YEAR_W = 20

// ---------- дробь и ячейки ----------
const Fr = ({ n, d, nc }: { n: number; d: number; nc?: string }) => (
    <span className="mx-[1px] inline-flex flex-col items-center align-middle leading-none">
        <span className="border-b-2 border-[#F2F7FB] px-[3px] pb-[1px] text-[17px]" style={nc ? { color: nc } : undefined}>{n}</span>
        <span className="pt-[1px] text-[17px]" style={{ color: CT.N }}>{d}</span>
    </span>
)
// A — фиолетовая («ищем»), q — оранжевая (проценты), 24 в знаменателе — синий (месяцы)
const IA = () => <i className="mx-[1px] font-serif text-[23px]" style={{ color: CT.A }}>A</i>
const IQ = ({ bounce }: { bounce?: boolean }) => bounce
    ? <motion.i className="mx-[1px] inline-block font-serif text-[23px]" style={{ color: CT.R }} initial={{ scale: 2.8, opacity: 0, y: -10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}>q</motion.i>
    : <i className="mx-[1px] font-serif text-[23px]" style={{ color: CT.R }}>q</i>
const Part = ({ k, n }: { k: number; n: number }) => (k === 0 ? <span>0</span> : <><Fr n={k} d={n} nc={CT.D} /><IA /></>)

// ячейка долга, которая собирается по шагам: 1 — числитель, 2 — черта, 3 — знаменатель, 4 — A
const bnc = { type: 'spring', stiffness: 420, damping: 11 } as const
const FlyPart = ({ k, n, stage }: { k: number; n: number; stage: number }) => (
    <>
        <span className="mx-[1px] inline-flex flex-col items-center align-middle leading-none">
            <span data-slot="c1-num" className="relative border-b-2 border-transparent px-[3px] pb-[1px] text-[17px]">
                {stage >= 1 ? <motion.span className="inline-block" style={{ color: CT.D }} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={bnc}>{k}</motion.span> : <span className="opacity-0">{k}</span>}
                <motion.span className="absolute inset-x-0 -bottom-[2px] h-[2px] origin-left bg-[#F2F7FB]" initial={false} animate={{ scaleX: stage >= 2 ? 1 : 0 }} transition={{ duration: 0.25 }} />
            </span>
            <span data-slot="c1-den" className="pt-[1px] text-[17px]" style={{ color: CT.N }}>
                {stage >= 3 ? <motion.span className="inline-block" initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={bnc}>{n}</motion.span> : <span className="opacity-0">{n}</span>}
            </span>
        </span>
        {stage >= 4
            ? <motion.i className="mx-[1px] inline-block font-serif text-[23px]" style={{ color: CT.A }} initial={{ scale: 2.8, opacity: 0, y: -10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={bnc}>A</motion.i>
            : <i className="mx-[1px] font-serif text-[23px] opacity-0">A</i>}
    </>
)

const debtCell = (n: number, i: number) => (i >= n ? <span>0</span> : <Part k={n - i} n={n} />)
const afterCell = (n: number, i: number, bounce?: boolean) => <><Fr n={n - i} d={n} /><IA /><IQ bounce={bounce} /></>
// payHl: 'left' — светится уменьшаемое, остальное бледное; 'right' — светится вычитаемое
const payCell = (n: number, i: number, payHl: 'left' | 'right' | null = null) => (
    <>
        <span data-part="left" className="inline-flex items-center transition-opacity duration-500" style={{ opacity: payHl === 'right' ? 0.25 : 1 }}>{afterCell(n, i)}</span>
        <span className="mx-[3px] transition-opacity duration-500" style={{ opacity: payHl ? 0.25 : 1 }}>−</span>
        <span data-part="right" className="inline-flex items-center transition-opacity duration-500" style={{ opacity: payHl === 'left' ? 0.25 : 1 }}><Part k={n - 1 - i} n={n} /></span>
    </>
)
const cellContent = (col: 1 | 2 | 3, n: number, i: number, payHl: 'left' | 'right' | null = null) => (col === 1 ? debtCell(n, i) : col === 2 ? afterCell(n, i) : payCell(n, i, payHl))

const HEADERS = [{ text: 'Долг' }, { text: 'Долг + %' }, { text: 'Выплаты' }]

// какие строки рисуем: число — строка по номеру, 'gap' — многоточие, fold — свёрнутый кусок («2027»)
export type RowSpec = number | 'gap' | { fold: string }
export const ROWS_ALL: RowSpec[] = [0, 1, 2, 3, 4, 'gap', 23]
export const ROWS_2028: RowSpec[] = [{ fold: '2027 · 12 строк' }, 12, 13, 14, 'gap', 22, 23]
export const FULL = 99   // «показать всё»: столбец заполнен до конца

export type TableProps = {
    n: number
    rows?: RowSpec[]                 // по умолчанию все строки подряд
    headers?: number                 // сколько заголовков показано
    c1?: number; c2?: number; c3?: number   // сколько строк (по порядку на экране) показано в каждом столбце
    anim?: 0 | 1 | 2 | 3 | null      // что «влетает» баунсом: 0 — заголовки, 1–3 — столбец
    animFrom?: number                // с какой строки (по порядку) анимировать
    step?: number                    // пауза между строками, мс
    lead?: number                    // пауза после первой строки перед остальными, мс
    hl?: { col: 1 | 2 | 3; from: number; to: number } | null   // подсветка столбца на этих строках
    label?: { from: number; to: number; text: string } | null  // подпись слева («2028»)
    dim?: [number, number] | null    // эти строки бледнеем
    ask?: { col: 1 | 2 | 3; row: number } | null   // пустая ячейка «?» (row — номер строки)
    askDone?: boolean
    mark?: Record<string, string>    // «столбец-номер строки» → цвет рамки (диагональ)
    only?: number | null             // светла только эта строка (по порядку на экране), остальные бледные
    arrow?: number | null            // стрелка «вправо» между долгом и долгом + % в этой строке
    focusCol?: 1 | 2 | 3 | null      // работаем с этим столбцом, остальные бледные
    c2step?: { p: number; stage: 1 | 2 } | null  // перенос: 1 — значение приехало вправо, 2 — появилось q
    frame?: boolean                  // весь столбец «Выплаты» в одном зелёном овале
    payHl?: 'left' | 'right' | null   // в «Выплатах» светится левое или правое слагаемое
    shine?: number                   // золотой блеск: 1 — «Долг», 2 — «Долг» и «Долг + %», 3 — «Выплаты», 0 — нет
    c1fly?: { p: number; stage: number } | null  // ячейка долга собирается: 0 пустая, 1 числитель, 2 черта, 3 знаменатель, 4 A
    c3step?: { p: number; stage: 0 | 1 | 2 | 3 } | null  // выплата: 1 — «Долг + %» приехал вправо, 2 — минус, 3 — прилетел будущий долг
}

const Pop = ({ children, delay, anim, className, style, bump }: { children: React.ReactNode; delay: number; anim: boolean; className?: string; style?: React.CSSProperties; bump?: string }) => (
    <motion.div className={className} style={style}
        initial={anim ? { opacity: 0, scale: 0.3, y: -14 } : false} animate={{ opacity: 1, scale: bump ? [1, 1.16, 1] : 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 15, delay }}>
        {children}
    </motion.div>
)

export const CreditTable = ({ n, rows: rowsProp, headers = 3, c1 = 0, c2 = 0, c3 = 0, anim = null, animFrom = 0, step = 110, lead = 0, hl = null, label = null, dim = null, ask = null, askDone = false, mark = {}, only = null, arrow = null, c2step = null, c3step = null, c1fly = null, shine = 0, payHl = null, frame = false, focusCol = null }: TableProps) => {
    const counts = [c1, c2, c3]
    const rows: RowSpec[] = rowsProp ?? Array.from({ length: n }, (_, i) => i)
    const total = rows.length + 1   // последняя строка — долг 0
    const topOf = (p: number) => rows.slice(0, p).reduce<number>((y, r) => y + (r === 'gap' ? 26 : ROW_H) + GAP, 0)
    return (
        <div className="relative w-full select-none" style={{ maxWidth: 480 }}>
            {/* заголовки */}
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: `${YEAR_W}px 1fr 1.05fr 1.85fr`, height: HEAD_H }}>
                <div />
                {HEADERS.map((h, k) => (
                    <div key={h.text} className="flex items-center justify-center transition-opacity duration-500" style={{ opacity: focusCol && focusCol !== k + 1 ? 0.25 : 1 }}>
                        {k < headers && (
                            <Pop anim={anim === 0} delay={Math.max(0, k - animFrom) * 0.35} className="w-full rounded-xl border-2 border-b-4 border-[#4A5862] bg-[#1F292E] px-1 py-[7px] whitespace-nowrap text-center text-[16px] font-black leading-tight text-[#F2F7FB]">
                                {h.text}
                            </Pop>
                        )}
                    </div>
                ))}
            </div>
            <div className="relative mt-[3px]">
                {frame && (
                    <motion.div className="pointer-events-none absolute -inset-y-[3px] z-10 rounded-2xl border-[3px]"
                        style={{ borderColor: CT.S, left: `calc((100% - ${YEAR_W + 3 * GAP}px) * 2.05 / 3.9 + ${YEAR_W + 3 * GAP}px - 3px)`, width: `calc((100% - ${YEAR_W + 3 * GAP}px) * 1.85 / 3.9 + 6px)` }}
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }} />
                )}
                {shine > 0 && (
                    <div key={shine} className="pointer-events-none absolute inset-y-0 z-10 overflow-hidden rounded-lg"
                        style={{ left: shine === 3 ? `calc((100% - ${YEAR_W + 3 * GAP}px) * 2.05 / 3.9 + ${YEAR_W + 3 * GAP}px)` : YEAR_W + GAP, width: shine === 1 ? `calc((100% - ${YEAR_W + 3 * GAP}px) / 3.9)` : shine === 3 ? `calc((100% - ${YEAR_W + 3 * GAP}px) * 1.85 / 3.9)` : `calc((100% - ${YEAR_W + 3 * GAP}px) * 2.05 / 3.9 + ${GAP}px)` }}>
                        <motion.div className="absolute inset-0 rounded-lg border-2" style={{ borderColor: '#FFC800' }}
                            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 3, times: [0, 0.15, 0.8, 1] }} />
                        <motion.div className="absolute inset-x-0 top-0 h-14"
                            style={{ background: 'linear-gradient(180deg, transparent, rgba(255,200,0,0.55), transparent)' }}
                            initial={{ y: -60 }} animate={{ y: 520 }} transition={{ duration: 1.3, ease: 'easeInOut', repeat: 1, repeatDelay: 0.2 }} />
                    </div>
                )}
                {/* подпись («2028») слева от нужных строк */}
                {label && (
                    <motion.div key={label.text} className="absolute flex items-center justify-center rounded-md text-[12px] font-black tracking-wide"
                        style={{
                            left: 0, width: YEAR_W - 4, top: topOf(label.from), height: topOf(Math.min(label.to, total - 2) + 1) - topOf(label.from) - GAP,
                            color: CT.S, backgroundColor: hexToRgba(CT.S, 0.16), writingMode: 'vertical-rl', transform: 'rotate(180deg)',
                        }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                        {label.text}
                    </motion.div>
                )}
                <div className="flex flex-col" style={{ gap: GAP }}>
                    {Array.from({ length: total }, (_, p) => {
                        const spec: RowSpec | 'zero' = p < rows.length ? rows[p] : 'zero'
                        const dimmed = (!!dim && p >= dim[0] && p <= dim[1]) || (only !== null && p !== only)
                        const rowStyle = { gridTemplateColumns: `${YEAR_W}px 1fr 1.05fr 1.85fr`, gap: GAP, height: ROW_H, opacity: dimmed ? 0.28 : 1 }
                        const dots = (
                            <div className="flex items-center justify-center text-xl font-black leading-none text-[#6B7A83]">⋮</div>
                        )
                        if (typeof spec === 'object') {
                            return (
                                <div key={`f${p}`} className="grid" style={rowStyle}>
                                    <div />
                                    <div className="col-span-3 flex items-center justify-center rounded-lg border border-dashed border-[#3A464E] text-[12px] font-black tracking-wide text-[#8A99A3]"
                                        style={{ opacity: p < c1 ? 1 : 0 }}>{spec.fold}</div>
                                </div>
                            )
                        }
                        if (spec === 'gap') {
                            return (
                                <div key={`g${p}`} className="grid" style={{ ...rowStyle, height: 26 }}>
                                    <div />
                                    {([1, 2, 3] as const).map((col) => <div key={col} data-cell={`${col}-${p}`} style={{ opacity: p < counts[col - 1] ? 1 : 0 }}>{dots}</div>)}
                                </div>
                            )
                        }
                        const i = spec === 'zero' ? n : spec
                        return (
                            <div key={`r${i}`} className="relative grid transition-opacity duration-500" style={rowStyle}>
                                <div />
                                {arrow === p && (
                                    <motion.div className="pointer-events-none absolute z-10 flex items-center justify-center"
                                        style={{ left: `calc(${YEAR_W + GAP}px + (100% - ${YEAR_W + 3 * GAP}px) / 3.9 - 11px)`, width: 28, top: 0, height: ROW_H }}
                                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}>
                                        <ArrowRight className="h-7 w-7 drop-shadow-[0_0_3px_#10181C]" style={{ color: '#F2F7FB' }} strokeWidth={3.4} />
                                    </motion.div>
                                )}
                                {([1, 2, 3] as const).map((col) => {
                                    const cell = (() => {
                                    if (col !== 1 && i >= n) return <div key={col} />   // в строке «0» только долг
                                    const isAsk = !!ask && ask.col === col && ask.row === i
                                    const visible = p < counts[col - 1]
                                    const inHl = !!hl && hl.col === col && p >= hl.from && p <= hl.to
                                    const tint = mark[`${col}-${i}`] ?? (inHl ? CT.S : undefined)
                                    const base = 'flex items-center justify-center rounded-lg border text-[21px] font-black whitespace-nowrap'
                                    if (isAsk && !askDone) {
                                        return (
                                            <div key={col} className={`${base} border-dashed`} style={{ borderColor: CT.A, backgroundColor: '#161F23', color: '#6B7A83' }}>
                                                <motion.span animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>?</motion.span>
                                            </div>
                                        )
                                    }
                                    if (col === 2 && !!c2step && c2step.p === p) {
                                        return (
                                            <motion.div key={col} className={base}
                                                style={{ borderColor: CT.R, backgroundColor: hexToRgba(CT.R, 0.14), color: '#F2F7FB', borderWidth: 2 }}
                                                initial={{ x: '-105%', opacity: 0.4 }} animate={{ x: 0, opacity: 1 }}
                                                transition={{ type: 'spring', stiffness: 170, damping: 20 }}>
                                                {c2step.stage === 1 ? debtCell(n, i) : afterCell(n, i, true)}
                                            </motion.div>
                                        )
                                    }
                                    if (col === 3 && !!c3step && c3step.p === p) {
                                        const st = c3step.stage
                                        return (
                                            <Pop key={col} anim delay={0} className={base} style={{ borderColor: CT.S, backgroundColor: hexToRgba(CT.S, 0.14), color: '#F2F7FB', borderWidth: 2 }}>
                                                <span data-slot="c3-a" className="inline-flex items-center" style={{ opacity: st >= 1 ? 1 : 0 }}>{afterCell(n, i)}</span>
                                                <motion.span className="mx-[3px] inline-block" initial={false} animate={{ opacity: st >= 2 ? 1 : 0, scale: st >= 2 ? 1 : 2.6 }}
                                                    transition={{ type: 'spring', stiffness: 420, damping: 11 }}>−</motion.span>
                                                <span data-slot="c3-b" className="inline-flex items-center" style={{ opacity: st >= 3 ? 1 : 0 }}><Part k={n - 1 - i} n={n} /></span>
                                            </Pop>
                                        )
                                    }
                                    if (col === 1 && !!c1fly && c1fly.p === p) {
                                        return (
                                            <Pop key={col} anim delay={0} className={base} style={{ borderColor: CT.BORDER, backgroundColor: '#161F23', color: '#F2F7FB', borderWidth: 1 }}>
                                                <FlyPart k={n - i} n={n} stage={c1fly.stage} />
                                            </Pop>
                                        )
                                    }
                                    if (!visible && !isAsk) return <div key={col} className={base} style={{ borderColor: '#222D33', backgroundColor: 'transparent' }} />
                                    const doAnim = (anim === col && p >= animFrom) || isAsk
                                    return (
                                        <Pop key={col} anim={doAnim} bump={tint === CT.PINK || tint === CT.D ? tint : undefined} delay={isAsk ? 0 : Math.max(0, p - animFrom) * (step / 1000) + (p > animFrom ? lead / 1000 : 0)}
                                            className={base}
                                            style={{
                                                borderColor: isAsk ? CT.OK : tint ?? CT.BORDER, backgroundColor: tint ? hexToRgba(tint, 0.18) : isAsk ? hexToRgba(CT.OK, 0.12) : '#161F23',
                                                color: isAsk ? CT.OK : '#F2F7FB', borderWidth: tint ? 2 : 1,
                                            }}>
                                            {cellContent(col, n, i, payHl)}
                                        </Pop>
                                    )
                                    })()
                                    return (
                                        <div key={col} data-cell={`${col}-${p}`} className="flex min-w-0 transition-opacity duration-500 [&>*]:min-w-0 [&>*]:flex-1" style={{ opacity: focusCol && focusCol !== col && !mark[`${col}-${i}`] ? 0.25 : 1 }}>{cell}</div>
                                    )
                                })}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

// ---------- плашки-подсказки ----------
export const DraftChips = ({ items }: { items: { color: string; tex: string }[] }) => (
    <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {items.map((it) => (
            <div key={it.tex} className="rounded-lg border-2 px-2 py-0.5 text-base font-black" style={{ borderColor: it.color, color: it.color, backgroundColor: hexToRgba(it.color, 0.1) }}>
                <MathText>{`$${it.tex}$`}</MathText>
            </div>
        ))}
    </div>
)

export const CREDIT_CHIPS = [
    { color: CT.R, tex: 'q=1{,}03' },
]

// ---------- карточка условия: одним куском или одной фразой ----------
export const ClauseCard = ({ text, focus, onDone, ms = 1500, num = 16 }: { text: string; focus: string | string[]; onDone: () => void; ms?: number; num?: number }) => {
    useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <EgeTaskCard num={num} badge={false} text={text} focus={focus} markColors={MARK_COLORS} />
}

// ---------- условие ----------
const BODY =
    '15 декабря 2026 года планируется взять кредит размером {{a|$A$ миллионов рублей}} на {{n|24 месяца}}. Условия возврата кредита таковы:\n' +
    '— 1-го числа каждого месяца сумма долга {{r|возрастает на 3%}} по сравнению с концом предыдущего месяца;\n' +
    '— со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга;\n' +
    '— 15-го числа каждого месяца долг должен быть на одну и ту же величину меньше долга на 15-е число предыдущего месяца;\n' +
    '— к 15 декабря 2028 года долг должен быть полностью погашен.\n'
// первая задача: сумма ВСЕХ платежей; вторая — настоящая №16, только 2028 год
export const ALL_TEXT = BODY + 'Чему равно $A$, если {{s|общая сумма платежей составит 41 250 тысяч рублей}}?'
export const FULL_TEXT = BODY + 'Чему равно $A$, если {{s|общая сумма платежей в 2028 году составит 17 925 тысяч рублей}}?'

// ---------- панель «Дано»: значения спускаем из условия (общий приём — components/geometry/given-panel.tsx) ----------
const GIVEN: (GivenItem & { value: string })[] = [
    { key: 'a', color: CT.A, sym: 'A', unit: 'млн ₽', value: '?' },
    { key: 'n', color: CT.N, sym: 'n', unit: 'мес', value: '24' },
    { key: 'r', color: CT.R, sym: 'r', unit: '%', value: '3' },
    { key: 'q', color: CT.R, sym: 'q', value: '1,03' },
]
type GivenMap = Record<string, GivenState>
const GIVEN0: GivenMap = { a: EMPTY_GIVEN, n: EMPTY_GIVEN, r: EMPTY_GIVEN, q: EMPTY_GIVEN }

// как получили q: (100 + 3) : 100 → 1,03
// stage 1 — «100 +», 2 — тройка из r долетела («100 + 3»), 3 — делим на 100; потом ячейка показывает 1,03
const QCalc = ({ stage }: { stage: number }) => (stage < 1 || stage > 3 ? null : (
    <div className="flex flex-col items-center text-[19px] font-black leading-none text-[#F2F7FB]">
        <span className="flex items-center gap-[5px]">
            <motion.span key="top" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}>100 +</motion.span>
            <span data-slot="q-three" style={{ opacity: stage >= 2 ? 1 : 0 }}>3</span>
        </span>
        {stage >= 3 && <>
            <motion.span key="bar" className="my-[3px] h-[2px] w-full origin-left bg-[#F2F7FB]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.25 }} />
            <motion.span key="bot" initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}>100</motion.span>
        </>}
    </div>
))

const DIM_T = 'w-full transition-[opacity,filter] duration-500'
const DIM = { opacity: 0.3, filter: 'grayscale(1)' }
export const GivenPanel = ({ g, qStage, total, qFocus = false, values, totalText = '41\u00a0250' }: { g: GivenMap; qStage: number; total: boolean; qFocus?: boolean; values?: Record<string, string>; totalText?: string }) => (
    <div className="w-full rounded-2xl border-2 border-[#3A464E] bg-[#161F23] p-2.5" style={{ boxShadow: '0 4px 0 0 #0F171B' }}>
        <div className="mb-1.5 text-xs font-black uppercase tracking-[0.2em] text-[#6B7A83]">Дано</div>
        <div className="grid grid-cols-4 gap-2">
            {GIVEN.map((it) => (
                <div key={it.key} className="transition-[opacity,filter] duration-500" style={qFocus && it.key !== 'r' && it.key !== 'q' ? DIM : undefined}>
                    <GivenCell item={it} st={g[it.key]} value={values?.[it.key] ?? it.value}
                        calc={it.key === 'q' ? <QCalc stage={qStage} /> : undefined} valueY={it.key === 'q' && qStage < 5 ? -20 : 0} />
                </div>
            ))}
        </div>
        <motion.div initial={false} className="mt-2 flex items-center justify-between rounded-xl border-2 px-3 py-1.5"
            style={{ borderColor: CT.S, backgroundColor: hexToRgba(CT.S, 0.1) }}
            animate={total ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
            <span className="text-sm font-black uppercase tracking-wide" style={{ color: CT.S }}>Выплаты всего</span>
            <span className="text-xl font-black text-[#F2F7FB]">{totalText} <span className="text-sm font-bold text-[#8A99A3]">тыс. ₽</span></span>
        </motion.div>
    </div>
)

// Условие «читаем глазами»: сначала всё бледное, слова загораются по очереди. Дочитали важный кусок — маркер,
// ячейка «Дано» появляется, и буква или число из этого куска летит вниз в неё; потом читаем дальше.
const INTRO_WORDS = readWords(ALL_TEXT)
const wordMs = (w: string) => 60 + 11 * w.length + (/[.:;]$/.test(w) ? 300 : /,$/.test(w) ? 150 : 0)

export const TaskIntro = ({ onDone }: { onDone: () => void }) => {
    const [lit, setLit] = useState(0)
    const [marks, setMarks] = useState<string[]>([])
    const [g, setG] = useState<GivenMap>(GIVEN0)
    const [qStage, setQStage] = useState(0)
    const [total, setTotal] = useState(false)
    const [qFocus, setQFocus] = useState(false)   // считаем q: всё остальное бледное, кроме ячейки r
    const [over, setOver] = useState(false)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const { ref, flights, fly } = useFlights()
    // «Пропустить чтение»: всё условие светлое, маркеры на местах, «Дано» заполнено
    const skip = () => {
        timers.current.forEach(clearTimeout)
        setLit(INTRO_WORDS.length)
        setMarks(Array.from(new Set(INTRO_WORDS.flatMap((w) => (w.key ? [w.key] : [])))))
        setG({ a: { box: true, sym: true, val: true }, n: { box: true, sym: true, val: true }, r: { box: true, sym: true, val: true }, q: { box: true, sym: true, val: true } })
        setQStage(5); setTotal(true); setQFocus(false); setOver(true)
        onDone()
    }
    useEffect(() => {
        const ts = timers.current
        let t = 800
        const at = (f: () => void) => ts.push(setTimeout(f, t))
        const set = (k: string, p: Partial<GivenState>) => setG((m) => ({ ...m, [k]: { ...m[k], ...p } }))
        // слово из условия → место в ячейке; по прилёте — onArrive
        const flyTo = (key: string, word: string, slot: 'val' | 'sym', text: string, opts: { first?: boolean; scale?: number; italic?: boolean }, onArrive: () => void) => {
            const from = wordRect(ref.current, key, word, opts.first), to = slotRect(ref.current, key, slot)
            if (from && to) fly(from, to, text, { scale: opts.scale, italic: opts.italic, onArrive }); else onArrive()
        }
        INTRO_WORDS.forEach(({ word, key, last }, i) => {
            at(() => setLit(i + 1))
            t += wordMs(word)
            if (!key || !last) return
            at(() => setMarks((m) => [...m, key]))
            t += 500
            if (key === 'a') {        // A летит в ячейку, потом «?»
                at(() => set('a', { box: true })); t += 600
                at(() => flyTo('a', '$A$', 'sym', 'A', { italic: true, scale: 1.7 }, () => set('a', { sym: true }))); t += 1100
                at(() => set('a', { val: true })); t += 900
            }
            if (key === 'n') {        // 24 летит вниз, потом сверху «n мес»
                at(() => set('n', { box: true })); t += 600
                at(() => flyTo('n', '24', 'val', '24', { scale: 1.4 }, () => set('n', { val: true }))); t += 1100
                at(() => set('n', { sym: true })); t += 900
            }
            if (key === 'r') {        // 3 летит вниз, потом сверху «r %»; затем считаем q
                at(() => set('r', { box: true })); t += 600
                at(() => flyTo('r', '3%', 'val', '3', { first: true, scale: 1.4 }, () => set('r', { val: true }))); t += 1100
                at(() => set('r', { sym: true })); t += 1100
                at(() => { setQFocus(true); set('q', { box: true }) }); t += 700
                at(() => setQStage(1)); t += 1100          // «100 +»
                at(() => {                                 // тройка из r переезжает к «100 +»
                    const from = slotRect(ref.current, 'r', 'val'), to = slotRect(ref.current, 'q', 'three')
                    if (from && to) fly(from, to, '3', { scale: 0.8, onArrive: () => setQStage(2) }); else setQStage(2)
                }); t += 1500
                at(() => setQStage(3)); t += 1700          // делим на 100
                at(() => { setQStage(4); set('q', { val: true }) }); t += 1200   // 1,03
                at(() => setQStage(5)); t += 400
                at(() => set('q', { sym: true })); t += 1200
                at(() => setQFocus(false)); t += 700
            }
            if (key === 's') at(() => setTotal(true))
            t += 600
        })
        t += 500
        at(() => { setOver(true); onDone() })
        return () => ts.forEach(clearTimeout)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <div className={DIM_T} style={qFocus ? DIM : undefined}><EgeTaskCard num={16} title="Задача про кредит" compact text={ALL_TEXT} lit={lit} focus={marks} markColors={MARK_COLORS} /></div>
            <GivenPanel g={g} qStage={qStage} total={total} qFocus={qFocus} />
            <FlightLayer flights={flights} />
            {!over && <SkipReadButton onSkip={skip} />}
        </div>
    )
}

// ---------- один непрерывный сюжет на одной таблице ----------
// плитка долга из n долек: сверху скобка «всего n», снизу скобка «осталось k» (сжимается вместе с долгом)
const BraceSvg = ({ flip }: { flip?: boolean }) => (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-2.5 w-full" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
        <path d="M0,10 Q0,5 5,5 L45,5 Q50,5 50,0 Q50,5 55,5 L95,5 Q100,5 100,10" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
)
export const DebtBar = ({ n, k, intro, go = true, shake = null }: { n: number; k: number; intro?: boolean; go?: boolean; shake?: number | null }) => {
    // intro: длинный прямоугольник «Весь долг A» → режем справа на n долек → скобка сверху → скобка снизу
    const [s, setS] = useState(intro ? 0 : n)      // сколько долек уже отрезано справа
    const [ph, setPh] = useState(intro ? 0 : 3)    // 0 целый, 1 режем, 2 скобка сверху, 3 скобка снизу
    useEffect(() => {
        if (!intro || !go) return
        const ts: ReturnType<typeof setTimeout>[] = []
        let t = 200
        ts.push(setTimeout(() => setPh(1), t))
        for (let j = 1; j <= n; j++) ts.push(setTimeout(() => setS(j), t + j * 95))
        t += n * 95 + 500
        ts.push(setTimeout(() => setPh(2), t)); t += 1300
        ts.push(setTimeout(() => setPh(3), t))
        return () => ts.forEach(clearTimeout)
    }, [go]) // eslint-disable-line react-hooks/exhaustive-deps
    const left = (n - s) / n
    return (
        <div className="flex w-full max-w-[400px] flex-col">
            <motion.div className="flex flex-col items-center" style={{ color: CT.N }} initial={false}
                animate={{ opacity: ph >= 2 ? 1 : 0, scale: ph >= 2 ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
                <span className="whitespace-nowrap text-2xl font-black leading-none"><i className="font-serif">n</i> = <span data-fly="n" className="inline-block">{n}</span> месяца</span>
                <BraceSvg />
            </motion.div>
            <div className="relative">
                <div className="flex w-full gap-[2px]">
                    {Array.from({ length: n }, (_, j) => (
                        <motion.div key={j} className="relative h-7 flex-1 rounded-[3px] border" style={{ borderColor: '#4A5862', backgroundColor: '#161F23' }}
                            initial={false} animate={{ opacity: j >= n - s ? 1 : 0, scale: j >= n - s ? 1 : 0.5, x: shake === j ? [0, -3, 3, -3, 3, -2, 2, 0] : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 15, x: shake === j ? { duration: 0.9 } : { duration: 0 } }}>
                            <motion.div className="absolute inset-0 rounded-[2px]" style={{ backgroundColor: CT.D }}
                                initial={false} animate={{ opacity: j < k ? 1 : 0, scale: j < k ? 1 : 0.2 }} transition={{ type: 'spring', stiffness: 380, damping: 16 }} />
                        </motion.div>
                    ))}
                </div>
                {intro && s < n && (
                    <>
                        <motion.div className="absolute inset-y-0 left-0 w-full rounded-[4px]" style={{ backgroundColor: CT.D, transformOrigin: 'left center' }}
                            initial={{ scaleX: 0 }} animate={{ scaleX: left }} transition={{ duration: ph === 0 ? 0.6 : 0.09, ease: 'easeOut' }} />
                        <motion.div className="absolute inset-0 flex items-center justify-center text-[17px] font-black text-[#10181C]"
                            initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: ph === 0 ? 1 : 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 15, delay: ph === 0 ? 0.5 : 0 }}>
                            Весь долг&nbsp;<i className="font-serif text-[21px]">A</i>
                        </motion.div>
                    </>
                )}
            </div>
            <motion.div className="relative h-[42px]" style={{ color: CT.D }} initial={false}
                animate={{ opacity: ph >= 3 ? 1 : 0, scale: ph >= 3 ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
                <motion.div className="absolute left-0 top-0 flex w-full flex-col items-center" style={{ transformOrigin: 'left center' }}
                    initial={false} animate={{ scaleX: Math.max(k, 0.001) / n, opacity: k > 1 ? 1 : 0 }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.25 }}>
                    <BraceSvg flip />
                    <motion.span className="whitespace-nowrap text-xl font-black leading-none" initial={false} animate={{ scaleX: n / Math.max(k, 1) }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.25 }}>
                        осталось{' '}
                        <motion.span key={k} data-fly="left" className="inline-block" initial={{ scale: ph >= 3 && k < n ? 2.4 : 1, opacity: ph >= 3 && k < n ? 0 : 1 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 11, delay: 0.7 }}>{k}</motion.span>
                        {' '}{declensionRu(k, 'долька', 'дольки', 'долек')}
                    </motion.span>
                </motion.div>
                {/* последняя долька: без скобки, подпись по центру */}
                <motion.div className="absolute inset-x-0 top-1 flex justify-center text-xl font-black leading-none"
                    initial={false} animate={{ opacity: k === 1 ? 1 : 0, scale: k === 1 ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 420, damping: 12, delay: k === 1 ? 0.6 : 0 }}>
                    осталась одна долька
                </motion.div>
            </motion.div>
        </div>
    )
}

// сумма «левых» и «правых» слагаемых столбца выплат: слагаемые падают сверху по одному
const dropIn = { initial: { y: -28, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { type: 'spring', stiffness: 380, damping: 14 } } as const
const bounceIn = (on: boolean) => ({ initial: false as const, animate: { opacity: on ? 1 : 0, scale: on ? 1 : 2.4 }, transition: { type: 'spring', stiffness: 420, damping: 11 } as const })
// Слагаемые прилетают стикерами из таблицы. l (левые): -1 нет, 0 пустые места, 1 первое, 2 плюс, 3 второе, 4 плюс, 5 многоточие, 6 плюс, 7 последнее.
// r (правые, с новой строки): 1 «− (», 2 первое, 3 плюс, 4 второе, 5 плюс, 6 многоточие, 7 плюс, 8 последнее, 9 «)», 10 «=»
const PaySum = ({ l, r, dim }: { l: number; r: number; dim: boolean }) => (l < 0 ? null : (
    <div className="flex w-full flex-col items-center gap-2 text-[19px] font-black text-[#F2F7FB] transition-[opacity,filter] duration-500" style={dim ? { opacity: 0.3, filter: 'grayscale(1)' } : undefined}>
        <div className="flex flex-wrap items-center justify-center gap-x-1.5 transition-opacity duration-500" style={{ opacity: r >= 1 ? 0.35 : 1 }}>
            <span data-sum="L0" className="inline-flex items-center" style={{ opacity: l >= 1 ? 1 : 0 }}><Fr n={24} d={24} /><IA /><IQ /></span>
            <motion.span className="inline-block" {...bounceIn(l >= 2)}>+</motion.span>
            <span data-sum="L1" className="inline-flex items-center" style={{ opacity: l >= 3 ? 1 : 0 }}><Fr n={23} d={24} /><IA /><IQ /></span>
            <motion.span className="inline-block" {...bounceIn(l >= 4)}>+</motion.span>
            <motion.span data-sum="Ld" className="inline-block" {...bounceIn(l >= 5)}>…</motion.span>
            <motion.span className="inline-block" {...bounceIn(l >= 6)}>+</motion.span>
            <span data-sum="L3" className="inline-flex items-center" style={{ opacity: l >= 7 ? 1 : 0 }}><Fr n={1} d={24} /><IA /><IQ /></span>
        </div>
        {r >= 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-1.5">
                <motion.span className="inline-block" {...bounceIn(r >= 1)}>− (</motion.span>
                <span data-sum="R0" className="inline-flex items-center" style={{ opacity: r >= 2 ? 1 : 0 }}><Fr n={23} d={24} /><IA /></span>
                <motion.span className="inline-block" {...bounceIn(r >= 3)}>+</motion.span>
                <span data-sum="R1" className="inline-flex items-center" style={{ opacity: r >= 4 ? 1 : 0 }}><Fr n={22} d={24} /><IA /></span>
                <motion.span className="inline-block" {...bounceIn(r >= 5)}>+</motion.span>
                <motion.span data-sum="Rd" className="inline-block" {...bounceIn(r >= 6)}>…</motion.span>
                <motion.span className="inline-block" {...bounceIn(r >= 7)}>+</motion.span>
                <span data-sum="R3" className="inline-flex items-center" style={{ opacity: r >= 8 ? 1 : 0 }}><Fr n={1} d={24} /><IA /></span>
                <motion.span className="inline-block" {...bounceIn(r >= 9)}>)</motion.span>
                <motion.span className="inline-block" {...bounceIn(r >= 10)}>=</motion.span>
            </div>
        )}
    </div>
))

// «Выносим общее за скобки»: числа в скобках выпрыгивают по одному, потом скобки по очереди подсвечиваются и складываются.
// n: сколько кусков показано (0…10); focus — какая скобка сейчас в центре внимания
const Coef = ({ top }: { top: React.ReactNode }) => (
    <span className="inline-flex flex-col items-center align-middle leading-none">
        <span className="border-b-2 border-[#F2F7FB] px-1 pb-[2px]">{top}</span>
        <span className="pt-[2px]" style={{ color: CT.N }}>24</span>
    </span>
)
// красивая карточка суммы прогрессии: пауза → подпись → формула → «=» → пауза → ответ баунсом
const ProgCard = ({ n, title }: { n: 24 | 23; title?: string }) => {
    const [st, setSt] = useState(0)
    useEffect(() => {
        const ts = [1100, 2100, 3100, 4100].map((ms, k) => setTimeout(() => setSt(k + 1), ms))
        return () => ts.forEach(clearTimeout)
    }, [])
    const pop = (on: boolean) => ({ initial: false as const, animate: { opacity: on ? 1 : 0, scale: on ? 1 : 2.2 }, transition: { type: 'spring', stiffness: 420, damping: 12 } as const })
    return (
        <div ref={(el) => { if (el && st > 0) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }} className="flex w-full scroll-mb-24 flex-col items-center gap-2">
            {title && (
                <motion.div className="text-center text-base" initial={false} animate={{ opacity: st >= 1 ? 1 : 0, y: st >= 1 ? 0 : 8 }}>{title}</motion.div>
            )}
            <motion.div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-4 py-3 text-[22px]"
                style={{ borderColor: CT.D, backgroundColor: hexToRgba(CT.D, 0.1) }}
                initial={false} animate={{ opacity: st >= 2 ? 1 : 0, scale: st >= 2 ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 360, damping: 16 }}>
                <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b-2 border-[#F2F7FB] px-1.5 pb-[3px]">{n} + 1</span><span className="pt-[3px]">2</span>
                </span>
                <span>· {n}</span>
                <motion.span className="inline-block" {...pop(st >= 3)}>=</motion.span>
                <motion.span className="inline-block rounded-md px-2 py-0.5 text-[26px] text-[#10181C]" style={{ backgroundColor: CT.D }} {...pop(st >= 4)}>{n === 24 ? 300 : 276}</motion.span>
            </motion.div>
        </div>
    )
}
const Factored = ({ n, focus, right }: { n: number; focus: 'left' | 'right' | null; right: boolean }) => {
    const fade = (on: boolean) => ({ className: 'inline-flex items-center gap-1 transition-opacity duration-500', style: { opacity: on ? 1 : 0.25 } })
    const item = (k: number, node: React.ReactNode) => <motion.span className="inline-block" {...bounceIn(n >= k)}>{node}</motion.span>
    return (
        <div ref={(el) => { if (el && !el.dataset.seen) { el.dataset.seen = '1'; setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80) } }}
            className="flex w-full flex-col items-center gap-3 text-[20px] font-black text-[#F2F7FB]">
            <div className="text-lg transition-opacity duration-500" style={{ opacity: focus ? 0.25 : 1 }}>Выносим общее за скобки</div>
            <div className="flex items-center justify-center gap-1.5">
                <span {...fade(!focus)}>{item(1, <Coef top={<><IA /><IQ /></>} />)}</span>
                <span {...fade(focus !== 'right')}>{item(1, '(')}{item(2, '24')}{item(3, '+ 23')}{item(4, '+ …')}{item(5, '+ 1 )')}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
                <span {...fade(!focus)}>{item(6, '−')}{item(6, <Coef top={<IA />} />)}</span>
                <span {...fade(focus !== 'left')}>{item(6, '(')}{item(7, '23')}{item(8, '+ 22')}{item(9, '+ …')}{item(10, '+ 1 )')}</span>
            </div>
            {focus && (
                <div className="flex w-full flex-col items-center transition-opacity duration-500" style={{ opacity: focus === 'right' ? 0.35 : 1 }}>
                    <ProgCard n={24} title="Это сумма арифметической прогрессии" />
                </div>
            )}
            {focus === 'right' && (
                <div className="flex w-full flex-col items-center gap-2">
                    <motion.div className="text-center text-base" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>И это сумма арифметической прогрессии</motion.div>
                    {right && <ProgCard n={23} />}
                </div>
            )}
        </div>
    )
}

type Tile = { bare?: boolean; shrink?: boolean; id: number; x: number; y: number; w: number; h: number; dx: number; dy: number; node: React.ReactNode; color: string }

// формула выплаты: Выплата = [Долг + %] − [будущий долг], рамки того же цвета, что у ячеек таблицы
const PayBox = ({ color, show, children }: { color: string; show: boolean; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-lg border-2 px-2 py-0.5" style={{ borderColor: color, backgroundColor: hexToRgba(color, 0.16) }}
        initial={false} animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.3 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }}>{children}</motion.span>
)
const PayEq = ({ stage }: { stage: number }) => (
    <div className="flex w-full flex-wrap items-center justify-center gap-2 text-[19px] font-black text-[#F2F7FB]">
        <motion.span initial={false} animate={{ opacity: stage >= 1 ? 1 : 0, y: stage >= 1 ? 0 : -8 }} transition={{ duration: 0.3 }}>Выплата =</motion.span>
        <PayBox color={CT.PINK} show={stage >= 2}>Долг + %</PayBox>
        <motion.span className="inline-block" initial={false} animate={{ opacity: stage >= 3 ? 1 : 0, scale: stage >= 3 ? 1 : 2.6 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}>−</motion.span>
        <PayBox color={CT.D} show={stage >= 4}>будущий долг</PayBox>
    </div>
)

export type Step =
    | { do: 'bar'; k: number | null; intro?: boolean; shake?: boolean }   // intro — сначала целый прямоугольник, режем на дольки
    | { do: 'seg' }                        // граница этапа (отдельная сцена для админской карты)
    | { do: 'sum'; side: 'left' | 'right' | 'off' }   // сумма слагаемых падает сверху по одному
    | { do: 'dimTop'; on: boolean }
    | { do: 'factor'; on: boolean }        // выражение с общими множителями
    | { do: 'facFocus'; side: 'left' | 'right' }
    | ({ do: 'build' } & Omit<Extract<Part, { t: 'build' }>, 't'>)   // собрать формулу из кнопок
    | { do: 'eq'; tex?: string; text?: string; final?: boolean }      // строка решения уравнения карточкой, прежние бледнеют
    | { do: 'payfly'; p: number }          // плитки «Долг + %» и «будущий долг» переезжают в ячейку выплаты
    | { do: 'payeq'; on: boolean }          // формула выплаты по частям (on) или убрать
    | { do: 'barrun'; to: number; ms: number }   // дольки быстро исчезают одна за другой до to
    | { do: 'barcut' }                     // кнопка нажата: режем прямоугольник на дольки
    | { do: 'flyq'; p: number }            // ячейка столбца «Долг» собирается: число из «осталось» и «n = 24» летят вниз, потом A
    | { do: 'chips'; q: boolean }          // чипы под строкой: только n или n и q
    | { do: 'unclause' }                   // убрать карточку условия (экран короче)
    | { do: 'unline' }                     // убрать строку-подсказку
    | { do: 'hideTable'; on: boolean }     // спрятать таблицу, пока разбираем условие
    | { do: 'line'; text: string }
    | { do: 'clause'; text: string; focus: string | string[]; add?: boolean }   // карточка баунсом, текст печатается; add — ещё одна под прежней
    | { do: 'table'; props: Partial<TableProps> }
    | { do: 'wait'; ms: number }
    | { do: 'button'; label: string }
    | { do: 'formula'; tex: string; title?: string }
    | { do: 'math'; tex: string }          // уравнение под строкой-подсказкой, над таблицей
    | { do: 'clear' }
    | { do: 'choice'; round: ChoiceRound }

// factored — этап начинается с уже вынесенных общих множителей (без таблицы)
export const CreditStory = ({ steps, onDone, init, factored = false }: { steps: Step[]; onDone: () => void; init?: Partial<TableProps>; factored?: boolean }) => {
    const [i, setI] = useState(0)
    const [line, setLine] = useState<{ text: string; k: number } | null>(null)
    const [clauses, setClauses] = useState<{ text: string; focus: string | string[]; k: number; add: boolean }[]>([])
    const [tp, setTp] = useState<TableProps>({ n: 24, rows: ROWS_ALL, headers: 0, ...init })
    const [eq, setEq] = useState<{ tex: string; k: number } | null>(null)
    const [bar, setBar] = useState<number | null>(null)
    const [withQ, setWithQ] = useState(false)
    const [noTable, setNoTable] = useState(factored)
    const [barIntro, setBarIntro] = useState(false)
    const [barGo, setBarGo] = useState(false)
    const [dimText, setDimText] = useState(false)    // пока дрожит долька и летят числа, строки-пояснения бледные
    const [payEq, setPayEq] = useState<number | null>(null)
    const [sumL, setSumL] = useState(-1)
    const [sumR, setSumR] = useState(-1)
    const [dimTop, setDimTop] = useState(false)      // всё наверху бледное, работаем с выражением внизу
    const [fac, setFac] = useState(factored ? 10 : -1)
    const [facFocus, setFacFocus] = useState<'left' | 'right' | null>(null)
    const [facRight, setFacRight] = useState(false)
    const [eqs, setEqs] = useState<{ tex?: string; text?: string; final?: boolean; k: number }[]>([])
    const [tiles, setTiles] = useState<Tile[]>([])
    const tileId = useRef(0)
    const [barShake, setBarShake] = useState<number | null>(null)
    const { ref: flyRef, flights, fly } = useFlights()
    const scrolled = useRef(-1)
    const [formulas, setFormulas] = useState<{ tex: string; title?: string; k: number }[]>([])
    // плитка с содержимым ячейки переезжает в другую ячейку
    const flyTile = (fromSel: string, toSel: string, node: React.ReactNode, color: string, onArrive: () => void, shrink = false, bare = false) => {
        const root = flyRef.current
        const a = root?.querySelector<HTMLElement>(fromSel)?.getBoundingClientRect(), b = root?.querySelector<HTMLElement>(toSel)?.getBoundingClientRect(), box = root?.getBoundingClientRect()
        if (!a || !b || !box) { onArrive(); return }
        const id = ++tileId.current
        setTiles((t) => [...t, { id, x: a.left - box.left, y: a.top - box.top, shrink, bare, w: a.width, h: a.height, dx: b.left + b.width / 2 - (a.left + a.width / 2), dy: b.top + b.height / 2 - (a.top + a.height / 2), node, color }])
        setTimeout(() => { setTiles((t) => t.filter((x) => x.id !== id)); onArrive() }, 1250)
    }
    const advance = (idx: number) => setI((v) => (v === idx ? idx + 1 : v))
    const step = steps[i]
    // выбрали верный вариант — значение встаёт в таблицу в тот же миг, не дожидаясь ухода вариантов
    const applyAnswer = () => {
        for (let j = i + 1; j < steps.length; j++) {
            const nx = steps[j]
            if (nx.do === 'bar' && !nx.shake) { setBar(nx.k); setBarIntro(!!nx.intro) }
            else if (nx.do === 'table' && (nx.props.ask === null || nx.props.headers !== undefined)) setTp((p) => ({ ...p, anim: null, ...nx.props }))
            else if (nx.do === 'eq') setEqs((l) => (l.some((x) => x.k === j) ? l : [...l, { tex: nx.tex, text: nx.text, final: nx.final, k: j }]))
            else break
        }
    }
    useEffect(() => {
        if (!step) { onDone(); return }
        let t: ReturnType<typeof setTimeout> | undefined
        const ts: ReturnType<typeof setTimeout>[] = []
        const later = (ms: number, f: () => void) => { ts.push(setTimeout(f, ms)) }
        switch (step.do) {
            case 'chips': setWithQ(step.q); t = setTimeout(() => advance(i), 0); break
            case 'unclause': setClauses([]); t = setTimeout(() => advance(i), 0); break
            case 'unline': setLine(null); t = setTimeout(() => advance(i), 0); break
            case 'hideTable': setNoTable(step.on); t = setTimeout(() => advance(i), 0); break
            case 'bar':
                if (step.shake && step.k !== null) {      // правая долька дрожит, исчезает, скобка сдвигается, число баунсом
                    setBarShake(step.k)
                    if (step.k > 0) setDimText(true)
                    later(950, () => { setBarShake(null); setBar(step.k); advance(i) })
                } else { setBar(step.k); setBarIntro(!!step.intro); t = setTimeout(() => advance(i), 0) }
                break
            case 'line': setLine({ text: step.text, k: i }); setEq(null); break          // дальше — когда допечатается
            case 'clause': setClauses((c) => [...(step.add ? c : []), { text: step.text, focus: step.focus, k: i, add: !!step.add }]); break   // дальше — когда допечаталось
            case 'table': setTp((p) => ({ ...p, anim: null, ...step.props })); t = setTimeout(() => advance(i), 0); break
            case 'payeq':
                if (!step.on) { setPayEq(null); t = setTimeout(() => advance(i), 0); break }
                setPayEq(0)
                later(150, () => setPayEq(1)); later(750, () => setPayEq(2)); later(1450, () => setPayEq(3)); later(2050, () => setPayEq(4)); later(3000, () => advance(i))
                break
            case 'sum': {
                if (step.side === 'off') { setSumL(-1); setSumR(-1); t = setTimeout(() => advance(i), 0); break }
                if (step.side === 'right') {      // «− (» и правые слагаемые стикерами из таблицы, потом «)» и «=»
                    const fr = (from: string, k: number, to: string, done: () => void, shrink = false) => flyTile(from, `[data-sum="${to}"]`, <Part k={k} n={24} />, CT.D, done, shrink, true)
                    const right = (pp: number) => `[data-cell="3-${pp}"] [data-part="right"]`
                    setSumR(0)
                    later(300, () => setSumR(1))
                    later(900, () => fr(right(0), 23, 'R0', () => { setSumR(2)
                        later(350, () => { setSumR(3)
                            later(500, () => fr(right(1), 22, 'R1', () => { setSumR(4)
                                later(350, () => { setSumR(5)
                                    later(450, () => { setSumR(6)
                                        later(600, () => {
                                            [2, 3, 4].forEach((pp, j) => later(j * 380, () => fr(right(pp), 23 - pp, 'Rd', () => {
                                                if (j !== 2) return
                                                later(300, () => { setSumR(7)        // 1/24 — из скрытых строк (многоточие)
                                                    later(450, () => fr('[data-cell="3-5"]', 1, 'R3', () => { setSumR(8)
                                                        later(450, () => { setSumR(9); later(600, () => { setSumR(10); later(900, () => advance(i)) }) })
                                                    }))
                                                })
                                            }, true)))
                                        })
                                    })
                                })
                            }))
                        })
                    }))
                    break
                }
                // левые слагаемые стикерами прилетают из таблицы снизу вверх
                const src = (pp: number) => `[data-cell="3-${pp}"] [data-part="left"]`
                const node = (ii: number) => afterCell(24, ii)
                const fl = (pp: number, ii: number, to: string, done: () => void, shrink = false) => flyTile(src(pp), `[data-sum="${to}"]`, node(ii), CT.PINK, done, shrink, true)
                setSumL(0)
                later(500, () => fl(0, 0, 'L0', () => {
                    setSumL(1)
                    later(350, () => { setSumL(2)
                        later(500, () => fl(1, 1, 'L1', () => {
                            setSumL(3)
                            later(350, () => { setSumL(4)
                                later(450, () => { setSumL(5)
                                    later(600, () => {
                                        [2, 3, 4].forEach((pp, j) => later(j * 380, () => fl(pp, pp, 'Ld', () => {
                                            if (j !== 2) return
                                            later(300, () => { setSumL(6)
                                                later(450, () => fl(6, 23, 'L3', () => { setSumL(7); later(900, () => advance(i)) }))
                                            })
                                        }, true)))
                                    })
                                })
                            })
                        }))
                    })
                }))
                break
            }
            case 'eq': setEqs((l) => (l.some((x) => x.k === i) ? l : [...l, { tex: step.tex, text: step.text, final: step.final, k: i }])); t = setTimeout(() => advance(i), 1100); break
            case 'dimTop': setDimTop(step.on); t = setTimeout(() => advance(i), 0); break
            case 'factor':
                if (!step.on) { setFac(-1); setFacFocus(null); setFacRight(false); t = setTimeout(() => advance(i), 0); break }
                for (let j = 0; j <= 10; j++) later(300 + j * 420, () => setFac(j))
                later(300 + 10 * 420 + 900, () => advance(i))
                break
            case 'facFocus': setFacFocus(step.side); t = setTimeout(() => advance(i), step.side === 'left' ? 5200 : 2000); break
            case 'payfly': {
                const p = step.p
                const stage = (v: 0 | 1 | 2 | 3) => setTp((pr) => ({ ...pr, c3step: { p, stage: v } }))
                setTp((pr) => ({ ...pr, anim: null, c3: p, c3step: { p, stage: 0 } }))
                later(1000, () => flyTile(`[data-cell="2-${p}"]`, '[data-slot="c3-a"]', afterCell(24, p), CT.PINK, () => {
                    stage(1)
                    later(700, () => { stage(2)
                        later(1000, () => flyTile(`[data-cell="1-${p + 1}"]`, '[data-slot="c3-b"]', <Part k={24 - 1 - p} n={24} />, CT.D, () => {
                            stage(3)
                            later(1300, () => { setTp((pr) => ({ ...pr, c3: p + 1, c3step: null })); advance(i) })
                        }))
                    })
                }))
                break
            }
            case 'barrun': {
                let kk = bar ?? 0
                const iv = setInterval(() => { kk -= 1; setBar(kk); if (kk <= step.to) { clearInterval(iv); advance(i) } }, step.ms)
                ts.push(iv as unknown as ReturnType<typeof setTimeout>)
                break
            }
            case 'barcut': setBarGo(true); t = setTimeout(() => advance(i), 0); break
            case 'flyq': {      // числа летят вниз в ячейку: «осталось k» → числитель, черта, «n = 24» → знаменатель, A баунсом
                const p = step.p, kk = 24 - p
                const stage = (v: number) => setTp((pr) => ({ ...pr, c1fly: { p, stage: v } }))
                const go = (from: string, to: string, text: string, color: string, done: () => void) => {
                    const a = flyRef.current?.querySelector<HTMLElement>(from)?.getBoundingClientRect()
                    const b = flyRef.current?.querySelector<HTMLElement>(to)?.getBoundingClientRect()
                    if (a && b) fly(a, b, text, { scale: 1, ms: 900, color, onArrive: done }); else done()
                }
                setDimText(true)
                setTp((pr) => ({ ...pr, anim: null, c1: p, c1fly: { p, stage: 0 } }))
                later(900, () => go('[data-fly="left"]', '[data-slot="c1-num"]', String(kk), CT.D, () => {
                    stage(1)
                    later(500, () => { stage(2)
                        later(700, () => go('[data-fly="n"]', '[data-slot="c1-den"]', '24', CT.N, () => {
                            stage(3)
                            later(500, () => { stage(4)
                                later(1100, () => { setTp((pr) => ({ ...pr, c1: p + 1, c1fly: null })); setDimText(false); advance(i) })
                            })
                        }))
                    })
                }))
                break
            }
            case 'wait': t = setTimeout(() => advance(i), step.ms); break
            case 'formula': setFormulas((f) => (f.some((x) => x.k === i) ? f : [...f, { tex: step.tex, title: step.title, k: i }])); t = setTimeout(() => advance(i), 1000); break
            case 'math': setEq({ tex: step.tex, k: i }); t = setTimeout(() => advance(i), 900); break
            case 'clear': setFormulas([]); setEq(null); t = setTimeout(() => advance(i), 0); break
            default: break                                                    // button / choice ждут ученика
        }
        return () => { if (t) clearTimeout(t); ts.forEach(clearTimeout) }
    }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div ref={flyRef} className="relative flex w-full flex-col items-center gap-3">
            {clauses.map((c) => (
                <div key={c.k} className="w-full scroll-mt-28 transition-opacity duration-500" style={{ opacity: dimTop ? 0.3 : 1 }}
                    ref={(el) => { if (el && !c.add && scrolled.current !== c.k) { scrolled.current = c.k; setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) } }}>
                    <EgeTaskCard badge={false} bounce typed text={c.text} focus={c.focus} markColors={MARK_COLORS}
                        onTyped={() => setTimeout(() => advance(c.k), 900)} />
                </div>
            ))}
            {withQ && <DraftChips items={CREDIT_CHIPS} />}
            {bar !== null && <DebtBar n={24} k={bar} intro={barIntro} go={barGo} shake={barShake} />}
            <div className="flex w-full flex-col items-center gap-3 transition-[opacity,filter] duration-500" style={dimText || dimTop ? DIM : undefined}>
                {line && <TypedLine key={line.k} text={line.text} onDone={() => advance(line.k)} />}
                {eq && <CalcLine key={eq.k} tex={eq.tex} small />}
            </div>
            {payEq !== null && <PayEq stage={payEq} />}
            <PaySum l={sumL} r={sumR} dim={dimTop} />
            <FlightLayer flights={flights} />
            <div className="pointer-events-none absolute inset-0 z-30">
                {tiles.map((tl) => (
                    <motion.div key={tl.id} className="absolute flex items-center justify-center rounded-lg border-2 text-[21px] font-black whitespace-nowrap text-[#F2F7FB]"
                        style={{ left: tl.x, top: tl.y, width: tl.w, height: tl.h, borderColor: tl.bare ? 'transparent' : tl.color, backgroundColor: tl.bare ? 'transparent' : '#22313A' }}
                        initial={{ x: 0, y: 0, scale: 1 }} animate={{ x: tl.dx, y: tl.dy, scale: tl.shrink ? [1, 1.1, 0.35] : [1, 1.1, 1], opacity: tl.shrink ? [1, 1, 0.5] : 1 }} transition={{ duration: 1.2, ease: 'easeInOut' }}>
                        {tl.node}
                    </motion.div>
                ))}
            </div>
            <div className={noTable ? 'hidden' : 'flex w-full justify-center transition-[opacity,filter] duration-500'} style={dimTop ? DIM : undefined}><CreditTable {...tp} /></div>
            {formulas.map((f) => (f.title ? <FormulaCard key={f.k} tex={f.tex} title={f.title} /> : <CalcLine key={f.k} tex={f.tex} small />))}
            {fac >= 0 && <Factored n={fac} focus={facFocus} right={facRight} />}
            {eqs.map((e, j) => (
                <motion.div key={e.k} className="flex w-full scroll-mb-28 justify-center transition-opacity duration-500"
                    ref={(el) => { if (el && !el.dataset.seen) { el.dataset.seen = '1'; setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80) } }}
                    initial={{ y: -24, scale: 0.85 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}
                    style={{ opacity: j === eqs.length - 1 || e.final ? 1 : 0.35 }}>
                    <div className={`rounded-2xl border-2 border-b-4 px-4 py-3 text-center font-black ${e.final ? 'text-[26px] text-[#10181C]' : 'text-[19px] text-[#F2F7FB]'}`}
                        style={{ borderColor: CT.D, backgroundColor: e.final ? CT.D : hexToRgba(CT.D, 0.1) }}>
                        {e.tex ? <MathText>{`$${e.tex}$`}</MathText> : e.text}
                    </div>
                </motion.div>
            ))}
            {step?.do === 'build' && (
                <BuildGame key={i} t="build" prompt={step.prompt} tpl={step.tpl} chips={step.chips} slots={step.slots} any={step.any} hint={step.hint}
                    onDone={() => { setFacRight(true); advance(i) }} />
            )}
            {step?.do === 'choice' && <ChoiceGame key={i} rounds={[step.round]} onPick={applyAnswer} onDone={() => advance(i)} />}
            {step?.do === 'button' && <AckButton key={i} label={step.label} onDone={() => advance(i)} />}
        </div>
    )
}

// ---------- вид для вопросов тренировок ----------
export const tableView = (n: number, props: Omit<TableProps, 'n' | 'askDone'>, prompt: string, chips: { color: string; tex: string }[]) =>
    function TableViewFn(done: boolean) {
        return (
            <div className="flex w-full flex-col items-center gap-2">
                <DraftChips items={chips} />
                <div className="text-xl font-black">{prompt}</div>
                <CreditTable n={n} {...props} askDone={done} />
            </div>
        )
    }
