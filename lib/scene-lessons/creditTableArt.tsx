'use client'

// Таблица для задач ЕГЭ №16 (кредит с равными долями): «Долг» → «Долг + %» → «Выплаты».
// Строки появляются баунсом сверху вниз; ячейки считаются по номеру строки, поэтому одна и та же таблица
// годится и для разбора на 24 строки, и для тренировок на 5–6 строк.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import { MathText } from '@/components/geometry/plain-math'
import { hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

// Цвета ролей: A — «ищем», n — срок, r — проценты, s — известная сумма; столбцы таблицы — свои
export const CT = { A: '#C385F7', N: '#53ADEF', R: '#F09B38', S: '#78C93C', D: '#5CC99F', OK: '#A1D151', BAD: '#DC605B', BORDER: '#3A464E' }
export const MARK_COLORS: Record<string, string> = {
    a: hexToRgba(CT.A, 0.85), n: hexToRgba(CT.N, 0.85), r: hexToRgba(CT.R, 0.85),
    s: hexToRgba(CT.S, 0.85), d: hexToRgba(CT.D, 0.85), p: hexToRgba(CT.N, 0.85),
}

const ROW_H = 36
const GAP = 3
const HEAD_H = 40
const YEAR_W = 22

// ---------- дробь и ячейки ----------
const Fr = ({ n, d }: { n: number; d: number }) => (
    <span className="mx-[1px] inline-flex flex-col items-center align-middle leading-none">
        <span className="border-b border-current px-[2px] pb-[1px] text-[10px]">{n}</span>
        <span className="pt-[1px] text-[10px]">{d}</span>
    </span>
)
const It = ({ children }: { children: string }) => <i className="mx-[1px] font-serif text-[15px]">{children}</i>
const Part = ({ k, n }: { k: number; n: number }) => (k === 0 ? <span>0</span> : <><Fr n={k} d={n} /><It>A</It></>)

const debtCell = (n: number, i: number) => (i >= n ? <span>0</span> : <Part k={n - i} n={n} />)
const afterCell = (n: number, i: number) => <><Fr n={n - i} d={n} /><It>A</It><It>q</It></>
const payCell = (n: number, i: number) => (
    <>
        {afterCell(n, i)}
        <span className="mx-[3px]">−</span>
        <Part k={n - 1 - i} n={n} />
    </>
)
const cellContent = (col: 1 | 2 | 3, n: number, i: number) => (col === 1 ? debtCell(n, i) : col === 2 ? afterCell(n, i) : payCell(n, i))

const HEADERS = [
    { text: 'Долг', color: CT.N },
    { text: 'Долг + %', color: CT.R },
    { text: 'Выплаты', color: CT.S },
]

export type TableProps = {
    n: number
    headers?: number                 // сколько заголовков показано
    c1?: number; c2?: number; c3?: number   // сколько строк каждого столбца показано
    anim?: 0 | 1 | 2 | 3 | null      // что «влетает» баунсом: 0 — заголовки, 1–3 — столбец
    animFrom?: number                // с какой строки анимировать (выше — стоят спокойно)
    step?: number                    // пауза между строками, мс
    lead?: number                    // пауза после первой строки перед остальными, мс
    years?: { labels: [string, string]; at: number } | null   // подпись года слева: первые at строк и остальные
    band?: [number, number] | null   // рамка-заливка вокруг строк от..до (включительно)
    dim?: [number, number] | null    // эти строки бледнеем
    ask?: { col: 1 | 2 | 3; row: number } | null
    askDone?: boolean
    mark?: Record<string, string>    // «столбец-строка» → цвет рамки (диагональ)
}

const Pop = ({ children, delay, anim, className, style }: { children: React.ReactNode; delay: number; anim: boolean; className?: string; style?: React.CSSProperties }) => (
    <motion.div className={className} style={style}
        initial={anim ? { opacity: 0, scale: 0.3, y: -14 } : false} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 15, delay }}>
        {children}
    </motion.div>
)

export const CreditTable = ({ n, headers = 3, c1 = 0, c2 = 0, c3 = 0, anim = null, animFrom = 0, step = 110, lead = 0, years = null, band = null, dim = null, ask = null, askDone = false, mark = {} }: TableProps) => {
    const counts = [c1, c2, c3]
    const rows = n + 1
    return (
        <div className="relative w-full select-none" style={{ maxWidth: 440 }}>
            {/* заголовки */}
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: `${YEAR_W}px 1fr 1.1fr 1.7fr`, height: HEAD_H }}>
                <div />
                {HEADERS.map((h, k) => (
                    <div key={h.text} className="flex items-center justify-center">
                        {k < headers && (
                            <Pop anim={anim === 0} delay={k * 0.35} className="w-full rounded-xl border-2 border-b-4 px-1 py-[5px] text-center text-[13px] font-black leading-tight"
                                style={{ borderColor: h.color, color: h.color, backgroundColor: hexToRgba(h.color, 0.12) }}>
                                {h.text}
                            </Pop>
                        )}
                    </div>
                ))}
            </div>
            <div className="relative mt-[3px]">
                {/* заливка вокруг нужных строк */}
                {band && (
                    <motion.div aria-hidden className="pointer-events-none absolute rounded-xl"
                        style={{
                            left: YEAR_W - 3, right: -3, top: band[0] * (ROW_H + GAP) - 3, height: (band[1] - band[0] + 1) * (ROW_H + GAP) + 3,
                            border: `3px solid ${CT.S}`, backgroundColor: hexToRgba(CT.S, 0.12), transformOrigin: 'top',
                        }}
                        initial={{ opacity: 0, scaleY: 0.6 }} animate={{ opacity: 1, scaleY: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} />
                )}
                {/* подписи годов слева */}
                {years && ([[0, years.at, years.labels[0]], [years.at, n, years.labels[1]]] as [number, number, string][]).map(([a, b, label], k) => (
                    <motion.div key={label} className="absolute flex items-center justify-center rounded-md text-[12px] font-black tracking-wide"
                        style={{
                            left: 0, width: YEAR_W - 4, top: a * (ROW_H + GAP), height: (b - a) * (ROW_H + GAP) - GAP,
                            color: k === 1 ? CT.S : '#8A99A3', backgroundColor: k === 1 ? hexToRgba(CT.S, 0.16) : '#1F292E',
                            writingMode: 'vertical-rl', transform: 'rotate(180deg)',
                        }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: k * 0.4 }}>
                        {label}
                    </motion.div>
                ))}
                <div className="flex flex-col" style={{ gap: GAP }}>
                    {Array.from({ length: rows }, (_, i) => {
                        const dimmed = !!dim && i >= dim[0] && i <= dim[1]
                        return (
                            <div key={i} className="grid transition-opacity duration-500" style={{ gridTemplateColumns: `${YEAR_W}px 1fr 1.1fr 1.7fr`, gap: GAP, height: ROW_H, opacity: dimmed ? 0.28 : 1 }}>
                                <div />
                                {([1, 2, 3] as const).map((col) => {
                                    if (col !== 1 && i >= n) return <div key={col} />   // в строке «0» только долг
                                    const isAsk = !!ask && ask.col === col && ask.row === i
                                    const visible = i < counts[col - 1]
                                    const tint = mark[`${col}-${i}`]
                                    const base = 'flex items-center justify-center rounded-lg border text-[14px] font-black whitespace-nowrap'
                                    if (isAsk && !askDone) {
                                        return (
                                            <div key={col} className={cn(base, 'border-dashed')} style={{ borderColor: CT.A, backgroundColor: '#161F23', color: '#6B7A83' }}>
                                                <motion.span animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>?</motion.span>
                                            </div>
                                        )
                                    }
                                    if (!visible && !isAsk) return <div key={col} className={cn(base)} style={{ borderColor: '#222D33', backgroundColor: 'transparent' }} />
                                    const doAnim = (anim === col && i >= animFrom) || isAsk
                                    return (
                                        <Pop key={col} anim={doAnim} delay={isAsk ? 0 : Math.max(0, i - animFrom) * (step / 1000) + (i > animFrom ? lead / 1000 : 0)}
                                            className={base}
                                            style={{
                                                borderColor: isAsk ? CT.OK : tint ?? CT.BORDER, backgroundColor: tint ? hexToRgba(tint, 0.18) : isAsk ? hexToRgba(CT.OK, 0.12) : '#161F23',
                                                color: isAsk ? CT.OK : '#F2F7FB', borderWidth: tint ? 2 : 1,
                                            }}>
                                            {cellContent(col, n, i)}
                                        </Pop>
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
    { color: CT.N, tex: 'n=24' },
    { color: CT.R, tex: 'q=1{,}03' },
]

// ---------- карточка условия: одним куском или одной фразой ----------
export const ClauseCard = ({ text, focus, onDone, ms = 1500, num }: { text: string; focus: string | string[]; onDone: () => void; ms?: number; num?: number }) => {
    useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <EgeTaskCard num={num} text={text} focus={focus} markColors={MARK_COLORS} />
}

// ---------- условие целиком + черновик справа внизу ----------
const BODY =
    '15 декабря 2026 года планируется взять кредит размером {{a|$A$ миллионов рублей}} на {{n|24 месяца}}. Условия возврата кредита таковы:\n' +
    '— 1-го числа каждого месяца сумма долга {{r|возрастает на 3%}} по сравнению с концом предыдущего месяца;\n' +
    '— со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга;\n' +
    '— 15-го числа каждого месяца долг должен быть на одну и ту же величину меньше долга на 15-е число предыдущего месяца;\n' +
    '— к 15 декабря 2028 года долг должен быть полностью погашен.\n'
// первая задача: сумма ВСЕХ платежей; вторая — настоящая №16, только 2028 год
export const ALL_TEXT = BODY + 'Чему равно $A$, если {{s|общая сумма платежей составит 41 250 тысяч рублей}}?'
export const FULL_TEXT = BODY + 'Чему равно $A$, если {{s|общая сумма платежей в 2028 году составит 17 925 тысяч рублей}}?'

const DRAFT: { key: string; color: string; node: React.ReactNode }[] = [
    { key: 'a', color: CT.A, node: <MathText>{'$A=?$ млн ₽'}</MathText> },
    { key: 'n', color: CT.N, node: <MathText>{'$n=24$ мес'}</MathText> },
    { key: 'r', color: CT.R, node: <MathText>{'$r=3\\%$'}</MathText> },
    { key: 'q', color: CT.R, node: <MathText>{'$q=\\frac{100+r}{100}=1{,}03$'}</MathText> },
    { key: 's', color: CT.S, node: <MathText>{'всего: $41\\,250$ тыс. ₽'}</MathText> },
]

export const TaskIntro = ({ onDone }: { onDone: () => void }) => {
    const [marks, setMarks] = useState<string[]>([])
    const [lines, setLines] = useState(0)
    useEffect(() => {
        const steps: [number, () => void][] = [
            [900, () => setMarks(['a'])], [1500, () => setLines(1)],
            [2900, () => setMarks((m) => [...m, 'n'])], [3500, () => setLines(2)],
            [4900, () => setMarks((m) => [...m, 'r'])], [5500, () => setLines(3)], [6900, () => setLines(4)],
            [8400, () => setMarks((m) => [...m, 's'])], [9000, () => setLines(5)],
            [10500, onDone],
        ]
        const ts = steps.map(([ms, f]) => setTimeout(f, ms))
        return () => ts.forEach(clearTimeout)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="flex w-full flex-col items-center gap-4">
            <EgeTaskCard text={ALL_TEXT} focus={marks} markColors={MARK_COLORS} />
            <div className="flex w-full flex-col gap-1.5 rounded-2xl border-2 border-[#3A464E] bg-[#161F23] px-4 py-3" style={{ minHeight: 24 + 5 * 34 }}>
                <div className="text-xs font-black uppercase tracking-widest text-[#6B7A83]">Черновик</div>
                {DRAFT.slice(0, lines).map((l) => (
                    <motion.div key={l.key} className="text-xl font-black" style={{ color: l.color }}
                        initial={{ opacity: 0, x: -24, scale: 0.8 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
                        {l.node}
                    </motion.div>
                ))}
            </div>
        </div>
    )
}

// ---------- сцены с таблицей: сама сцена знает, когда закончила ----------
export const TablePart = ({ onDone, ms, chips = true, ...props }: TableProps & { onDone: () => void; ms: number; chips?: boolean }) => {
    useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="flex w-full flex-col items-center gap-3">
            {chips && <DraftChips items={CREDIT_CHIPS} />}
            <CreditTable {...props} />
        </div>
    )
}

// Выплаты по диагонали: сначала две строки медленно с подсветкой пары, потом остальные быстро
export const DiagDemo = ({ onDone }: { onDone: () => void }) => {
    const n = 24
    const [pay, setPay] = useState(0)
    const [diag, setDiag] = useState<number | null>(null)
    const [fast, setFast] = useState(false)
    useEffect(() => {
        const ts: ReturnType<typeof setTimeout>[] = []
        const at = (ms: number, f: () => void) => ts.push(setTimeout(f, ms))
        at(700, () => setDiag(0)); at(2300, () => { setPay(1) }); at(3600, () => setDiag(1))
        at(5200, () => setPay(2)); at(6300, () => { setDiag(null); setFast(true); setPay(n) })
        at(6300 + n * 90 + 900, onDone)
        return () => ts.forEach(clearTimeout)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const mark: Record<string, string> = {}
    if (diag !== null) { mark[`2-${diag}`] = CT.R; mark[`1-${diag + 1}`] = CT.N; mark[`3-${diag}`] = CT.S }
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <DraftChips items={CREDIT_CHIPS} />
            <CreditTable n={n} c1={n + 1} c2={n} c3={pay} anim={3} animFrom={fast ? 2 : 0} step={90} mark={mark} />
        </div>
    )
}

// Годы: 2027 бледнеет, 2028 обводим — это 12 строк, 12 слагаемых
export const YearsDemo = ({ onDone, all = false }: { onDone: () => void; all?: boolean }) => {
    const n = 24
    const [phase, setPhase] = useState(0)
    useEffect(() => {
        const ts = [setTimeout(() => setPhase(1), 600), setTimeout(() => setPhase(2), 2200), setTimeout(onDone, 4200)]
        return () => ts.forEach(clearTimeout)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <CreditTable n={n} c1={n + 1} c2={n} c3={n} years={!all && phase >= 1 ? { labels: ['2027', '2028'], at: 12 } : null}
            dim={!all && phase >= 2 ? [0, 11] : null} band={phase >= 2 ? (all ? [0, 23] : [12, 23]) : null} />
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

