'use client'

// Набор разборов ЕГЭ №9 (прикладные задачи). Урок: ситуация картинкой → условие читается по словам и значения
// летят в «Дано» → решение на «доске» (строки формул растут, ученик сам подставляет и выбирает) → «Запомни» →
// тренировка → «Проверим себя».

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { EgeTaskCard, readWords } from '@/components/geometry/ege-task-card'
import { AckButton, BuildGame, ChoiceGame, Note, type ChoiceRound, type Part, type Scene, type Tok } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { EMPTY_GIVEN, FlightLayer, GivenCell, slotRect, useFlights, type GivenState } from '@/components/geometry/given-panel'
import { RememberPlate } from '@/components/geometry/WalkthroughLog'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { rd as rdBase } from './egeOneKit'
import { Line, useBringIntoView } from './planKit'
import { A9 } from './ege9Art'
import { EGE_PADS } from './egePads'
import type { SceneLesson, SceneTrial } from './types'

export const r = String.raw
export const C9 = { blue: GGEGE_PALETTE.blue.button, teal: GGEGE_PALETTE.teal.button, purple: GGEGE_PALETTE.purple.button, orange: GGEGE_PALETTE.orange.button, green: GGEGE_PALETTE.green.button }

const bounce = { type: 'spring', stiffness: 420, damping: 11 } as const

// три слова крупным шрифтом («лампочки», «половина») упираются в края плитки на 375px
const rd = (prompt: string, options: string[], hint: string): ChoiceRound => {
    const round = rdBase(prompt, options, hint)
    return round.big3 && round.options.some((o) => !o.includes('$') && o.length > 6) ? { ...round, big3: false, small: true } : round
}

// Маркер (текстовыделение 2.0) в репликах
export const M = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[5px]" style={{ background: c, color: '#10181C' }}
        initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{children}</motion.span>
)

// Ячейка «Дано»: key совпадает с {{ключ|…}} в условии. val — LaTeX без «$», fly — что летит из условия.
export type Cell = { key: string; sym: string; unit?: string; color: string; val: string; fly?: string; ask?: boolean }
export const given = (key: string, sym: string, val: string, color: string, fly: string, unit?: string): Cell => ({ key, sym, val, color, fly, unit })
export const find = (key: string, sym: string, unit?: string, color: string = C9.purple): Cell => ({ key, sym, val: '?', color, fly: sym.replace(/→/g, ''), unit, ask: true })

const wordMs = (w: string) => 55 + 10 * w.length + (/[.:;?]$/.test(w) ? 280 : /,$/.test(w) ? 140 : 0)

const Intro = ({ text, cells, marks, num = 9, onDone }: { text: string; cells: Cell[]; marks: Record<string, string>; num?: number; onDone: () => void }) => {
    const words = useMemo(() => readWords(text), [text])
    const colors = useMemo(() => ({ ...marks, ...Object.fromEntries(cells.map((c) => [c.key, c.color])) }), [cells, marks])
    const [lit, setLit] = useState(0)
    const [on, setOn] = useState<string[]>([])
    const [st, setSt] = useState<Record<string, GivenState>>({})
    const { ref, flights, fly } = useFlights()
    const panel = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const ts: ReturnType<typeof setTimeout>[] = []
        let t = 700
        const at = (f: () => void) => ts.push(setTimeout(f, t))
        const set = (k: string, p: Partial<GivenState>) => setSt((m) => ({ ...m, [k]: { ...(m[k] ?? EMPTY_GIVEN), ...p } }))
        words.forEach(({ word, key, last }, i) => {
            at(() => setLit(i + 1))
            t += wordMs(word)
            if (!key || !last) return
            at(() => setOn((m) => [...m, key]))
            t += 700
            const cell = cells.find((c) => c.key === key)
            if (!cell) { t += 500; return }
            const slot = cell.ask ? 'sym' : 'val'
            at(() => set(key, { box: true }))
            t += 500
            at(() => {
                const els = Array.from(ref.current?.querySelectorAll<HTMLElement>(`[data-key="${key}"]`) ?? [])
                const from = (els.find((e) => /\d/.test(e.dataset.word ?? '')) ?? els[els.length - 1])?.getBoundingClientRect()
                const to = slotRect(ref.current, key, slot)
                const land = () => set(key, { [slot]: true })
                if (from && to) fly(from, to, cell.fly ?? cell.sym, { italic: cell.ask, scale: 1.5, onArrive: land }); else land()
            })
            t += 1100
            at(() => set(key, cell.ask ? { val: true } : { sym: true }))
            t += 800
        })
        t += 300
        at(onDone)
        return () => ts.forEach(clearTimeout)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    // страница едет за тем, что происходит: пока читаем — к условию, когда заполняется «Дано» — к нему
    const boxes = Object.keys(st).length
    useEffect(() => {
        if (!boxes) return
        const b = panel.current?.getBoundingClientRect()
        if (b && b.bottom > window.innerHeight - 90) window.scrollBy({ top: b.bottom - window.innerHeight + 100, behavior: 'smooth' })
    }, [boxes])
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <EgeTaskCard num={num} compact text={text} lit={lit} focus={on} markColors={colors} />
            <div ref={panel} className="w-full">
                <div className="mb-1 text-center text-[11px] font-black uppercase tracking-widest text-[#6E8591]">Дано</div>
                <div className="grid w-full grid-cols-3 gap-2">
                    {cells.map((c) => (
                        <GivenCell key={c.key} item={{ key: c.key, color: c.color, sym: c.sym, unit: c.unit }} st={st[c.key] ?? EMPTY_GIVEN}
                            value={<span className={`whitespace-nowrap ${c.val.length > 9 && !c.val.includes('frac') ? 'text-[13px]' : 'text-xl'}`}><MathText>{`$${c.val.replace('\\frac', '\\tfrac')}$`}</MathText></span>} />
                    ))}
                </div>
            </div>
            <FlightLayer flights={flights} />
        </div>
    )
}
// Условие задачи: первый экран разбора, потом оно стоит над «Что происходит» и над каждым шагом решения.
type Cond = { text: string; colors: Record<string, string>; num: number }
const CondCard = ({ cond, focus }: { cond: Cond; focus?: string[] }) =>
    <EgeTaskCard num={cond.num} compact badge={false} text={cond.text} focus={focus} markColors={cond.colors} />

export const condScene = (text: string, cells: Cell[], marks: Record<string, string> = {}, next = 'Дано заполнено', num = 9): Scene & { cond: Cond } => ({
    cond: { text, num, colors: { ...marks, ...Object.fromEntries(cells.map((c) => [c.key, c.color])) } },
    title: 'Условие', next, parts: [{ t: 'custom', plain: true, keep: true, render: (d) => <Intro text={text} cells={cells} marks={marks} num={num} onDone={d} /> }],
})

// ===== «Ситуация»: картинка, реплика, вопрос на понимание =====
export const situation = (art: React.ReactNode, line: string, q: [string, string[], string], next: string): Scene => ({
    title: 'Что происходит', next, parts: [
        { t: 'fig', node: art },
        { t: 'say', text: line, big: true, keep: true },
        { t: 'choice', rounds: [rd(q[0], q[1], q[2])] },
    ],
})

// ===== Таблица «путь — скорость — время»: пустые клетки ученик заполняет по одной =====
export type TCell = string | { a: string; w: string[]; q: string; hint: string }
export type TRow = { name: string; color?: string; cells: TCell[] }

// ===== «Доска»: строки формул растут, под ними — один текущий шаг =====
export type Eq = { tex: string; what?: string; fact?: string }
export type Step =
    | { k: 'eq'; eq: Eq; ms?: number }
    | { k: 'say'; node: React.ReactNode }
    | { k: 'ask'; q: string; options: string[]; hint: string; add?: Eq[]; hot?: string[]; art?: React.ReactNode; on?: PlotState }
    | { k: 'build'; prompt: string; tpl: Tok[]; chips: string[]; slots: string[]; hint: string; add?: Eq[]; hot?: string[]; any?: number[][] }
    | { k: 'tap'; q: string; items: string[]; correct: number; why: string; add?: Eq[] }
    | { k: 'art'; node: React.ReactNode }
    | { k: 'table'; cols: string[]; rows: TRow[]; add?: Eq[]; hot?: string[] }
    | { k: 'patch'; patch: PlotState; ms?: number }
    | { k: 'point'; q: string; targets: PlotTarget[]; answers: string[]; why: string; on?: (found: string[]) => PlotState; add?: Eq[]; hot?: string[] }
    | { k: 'pick'; q: string; items: React.ReactNode[]; correct: number[]; cols: number; why: string; add?: Eq[]; hot?: string[] }
    | { k: 'ack'; label: string }
    // самостоятельный интерактив (дерево исходов, таблица, отрезки): остаётся на экране, когда пройден
    | { k: 'play'; render: (done: () => void) => React.ReactNode; add?: Eq[]; hot?: string[] }

// Чертёж, который стоит над доской и дорисовывается по ходу решения (графики ЕГЭ №11): состояние меняют шаги
// patch / point / ask.on, по точкам чертежа можно нажимать (шаг point).
export type PlotState = Record<string, unknown>
export type PlotTarget = { id: string; x: number; y: number }
export type PlotTap = { targets: PlotTarget[]; onHit: (id: string) => void; bad?: { id: string; n: number } }
export type Plot = { init: PlotState; draw: (st: PlotState, tap?: PlotTap) => React.ReactNode }

export const eq = (tex: string, what?: string): Step => ({ k: 'eq', eq: { tex, what } })
export const E = (tex: string, what?: string, fact?: string): Eq => ({ tex, what, fact })

// Найденное по ходу решения остаётся в шпаргалке (CLAUDE.md, «Шпаргалка»): значения величин, главное уравнение,
// промежуточные числа с подписью и скорости из таблицы. Новое значение той же величины заменяет старое.
export type Fact = { id: string; tex: string }
const SYMBOL = /^[a-zA-Z]([_^](\{[^{}]*\}|\w))*$/
const numeric = (x: string) => !/[a-zA-Zа-яё]/i.test(x.replace(/\\(frac|tfrac|cdot|sqrt)|\\%/g, ''))
const factOf = (l: Eq): Fact | null => {
    if (l.fact !== undefined) return l.fact ? { id: l.fact, tex: l.fact } : null
    if (l.what?.startsWith('уравнение')) return { id: l.what, tex: l.tex }
    const [lhs, rhs, more] = l.tex.split('=').map((x) => x.trim())
    if (rhs === undefined || more !== undefined || !numeric(rhs)) return null
    if (SYMBOL.test(lhs)) return { id: lhs, tex: l.tex }
    if (l.what && !/ответ|закон|не /.test(l.what) && numeric(lhs)) return { id: l.what, tex: `${rhs}\\;\\text{— ${l.what}}` }
    return null
}
const mergeFacts = (a: Fact[], b: (Fact | null)[]) => b.reduce<Fact[]>((acc, f) => (f ? [...acc.filter((x) => x.id !== f.id), f] : acc), a)
const tableFact = (row: TRow, j: number): Fact | null => {
    const c = row.cells[j]
    return j === 1 && typeof c !== 'string' ? { id: `таблица ${row.name}`, tex: `\\text{${row.name}: }${c.a.replace(/\$/g, '')}` } : null
}
export const say = (node: React.ReactNode): Step => ({ k: 'say', node })
export const ask = (q: string, options: string[], hint: string, add?: Eq[], extra: { hot?: string[]; art?: React.ReactNode; on?: PlotState } = {}): Step => ({ k: 'ask', q, options, hint, add, ...extra })
export const build = (p: { prompt: string; tpl: Tok[]; chips: string[]; slots: string[]; hint: string; add?: Eq[]; hot?: string[]; any?: number[][] }): Step => ({ k: 'build', ...p })
export const tap = (q: string, items: string[], correct: number, why: string, add?: Eq[]): Step => ({ k: 'tap', q, items, correct, why, add })
export const art = (node: React.ReactNode): Step => ({ k: 'art', node })
export const ack = (label: string): Step => ({ k: 'ack', label })
export const play = (render: (done: () => void) => React.ReactNode, extra: { add?: Eq[]; hot?: string[] } = {}): Step => ({ k: 'play', render, ...extra })

// фишка шпаргалки: «p = 2·10⁵», «h ≥ 6» (без «=» перед знаком неравенства), «t = ?»
const padTex = (c: Cell) => {
    const sym = /^[а-яё ]+$/i.test(c.sym) ? `\\text{${c.sym}}` : c.sym.replace('ᵏ', '^k').replace('₀', '_0').replace('₁', '_1').replace('₂', '_2').replace('₃', '_3').replace('ν', '\\text{ню}').replace(/→(\w)/g, '\\vec{$1}').replace(/·/g, '\\cdot ')
    // «x у B» в шпаргалке — x с индексом B
    if (c.ask) return c.unit?.startsWith('у ') ? `${sym}_${c.unit.slice(2)} = ?` : `${sym} = ?`
    return /^\\(ge|le)/.test(c.val) ? `${sym} ${c.val}` : `${sym} = ${c.val}`
}
const Chip = ({ tex, color, on }: { tex: string; color: string; on: boolean }) => (
    <motion.span initial={{ opacity: 0, scale: 0.4 }} animate={on ? { opacity: 1, scale: 1, y: [0, -7, 0] } : { opacity: 1, scale: 1, y: 0 }}
        transition={on ? { y: { duration: 0.75, repeat: 3, ease: 'easeInOut' }, default: bounce } : bounce}
        className="rounded-lg border-2 px-2 py-0.5 text-sm font-black text-[#F2F7FB] whitespace-nowrap" style={{ borderColor: on ? A9.gold : color, background: on ? '#3A3216' : '#1B262C' }}>
        <MathText>{`$${tex}$`}</MathText>
    </motion.span>
)
const Pad = ({ cells, hot, facts = [], fresh = [] }: { cells: Cell[]; hot: string[]; facts?: Fact[]; fresh?: string[] }) => (
    <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wide text-[#6E8591] mr-1">Шпаргалка</span>
        {/* найденное значение заменяет фишку «? » той же величины */}
        {cells.filter((c) => !(c.ask && facts.some((f) => f.tex.replace(/ /g, '').startsWith(padTex(c).replace(/[ ?]/g, ''))))).map((c) => <Chip key={c.key} tex={padTex(c)} color={c.color} on={hot.includes(c.key)} />)}
        {facts.map((f) => <Chip key={f.id + f.tex} tex={f.tex} color="#2C3A41" on={fresh.includes(f.id)} />)}
    </div>
)

const Board = ({ lines }: { lines: Eq[] }) => (
    <div className="w-full flex flex-col items-center gap-2">
        {lines.map((l, j) => (
            <motion.div key={j} initial={{ opacity: 0, scale: 0.7, y: 10 }} animate={{ opacity: j === lines.length - 1 ? 1 : 0.5, scale: 1, y: 0 }} transition={bounce}
                className="w-full flex flex-col items-center">
                {l.what && <span className="text-xs font-black uppercase tracking-wide text-[#8A99A3]">{l.what}</span>}
                <span className="text-xl md:text-2xl text-[#F2F7FB]"><MathText>{`$\\displaystyle ${l.tex}$`}</MathText></span>
            </motion.div>
        ))}
    </div>
)

// «нажми на нужный кусок»: куски формулы — кнопки
const TapGame = ({ step, onDone }: { step: Extract<Step, { k: 'tap' }>; onDone: () => void }) => {
    const [wrong, setWrong] = useState<number[]>([])
    const [ok, setOk] = useState(false)
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB]"><MathText>{step.q}</MathText></div>
            <div className="flex flex-wrap items-center justify-center gap-2">
                {step.items.map((it, j) => (
                    <motion.button key={j} type="button" disabled={ok || wrong.includes(j)}
                        animate={ok && j === step.correct ? { scale: [1, 1.3, 1] } : wrong.includes(j) ? { x: [0, -7, 7, -4, 4, 0] } : { scale: 1, x: 0 }}
                        className={`min-h-[60px] min-w-[56px] rounded-xl border-2 border-b-4 px-3 text-2xl font-black ${ok && j === step.correct ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]' : wrong.includes(j) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]'}`}
                        onClick={() => {
                            if (j === step.correct) { playJustClick(); setOk(true); showAnswerMeme(true); setTimeout(onDone, 1100) }
                            else { setWrong((w) => [...w, j]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
                        }}><MathText>{it}</MathText></motion.button>
                ))}
            </div>
            {!ok && wrong.length > 0 && <Note ok={false}><MathText>{step.why}</MathText></Note>}
        </div>
    )
}

// «нажми на все подходящие»: исходы — плитки, неверная краснеет, нужно найти все
const PickGame = ({ step, onDone }: { step: Extract<Step, { k: 'pick' }>; onDone: () => void }) => {
    const [got, setGot] = useState<number[]>([])
    const [wrong, setWrong] = useState<number[]>([])
    const done = got.length === step.correct.length
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-snug"><MathText>{step.q}</MathText></div>
            <div className="grid w-full gap-1.5 drop-in-options" style={{ gridTemplateColumns: `repeat(${step.cols}, minmax(0, 1fr))` }}>
                {step.items.map((it, j) => (
                    <motion.button key={j} type="button" disabled={done || got.includes(j) || wrong.includes(j)}
                        animate={got.includes(j) ? { scale: [1, 1.18, 1] } : wrong.includes(j) ? { x: [0, -6, 6, -3, 3, 0] } : { scale: 1, x: 0 }}
                        className={`flex min-h-[52px] items-center justify-center rounded-xl border-2 border-b-4 px-1 text-lg font-black ${got.includes(j) ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]' : wrong.includes(j) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]'}`}
                        onClick={() => {
                            if (!step.correct.includes(j)) { setWrong((w) => [...w, j]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
                            const g = [...got, j]
                            playJustClick(); setGot(g)
                            if (g.length === step.correct.length) { showAnswerMeme(true); setTimeout(onDone, 1200) }
                        }}>{it}</motion.button>
                ))}
            </div>
            <div className="text-sm font-black text-[#8A99A3]">Найдено {got.length} из {step.correct.length}</div>
            {!done && wrong.length > 0 && <Note ok={false}><MathText>{step.why}</MathText></Note>}
        </div>
    )
}

const TableGame = ({ step, onDone, onFill }: { step: Extract<Step, { k: 'table' }>; onDone: () => void; onFill: (f: Fact | null) => void }) => {
    const blanks = useMemo(() => step.rows.flatMap((row) => row.cells.flatMap((c) => (typeof c === 'string' ? [] : [c]))), [step])
    const [n, setN] = useState(0)
    const cur = blanks[n]
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="grid w-full items-stretch gap-1.5" style={{ gridTemplateColumns: `minmax(64px, auto) repeat(${step.cols.length}, minmax(0, 1fr))` }}>
                <span />
                {step.cols.map((c) => <span key={c} className="self-end text-center text-[11px] font-black uppercase leading-tight tracking-wide text-[#8A99A3]">{c}</span>)}
                {step.rows.map((row) => [
                    <span key={row.name} className="flex items-center text-sm font-black leading-tight" style={{ color: row.color ?? '#F2F7FB' }}>{row.name}</span>,
                    ...row.cells.map((c, j) => {
                        if (typeof c === 'string') return <span key={`${row.name}${j}`} className="flex min-h-[52px] items-center justify-center rounded-lg bg-[#1B262C] text-base font-black text-[#F2F7FB]"><MathText>{c || '—'}</MathText></span>
                        const k = blanks.indexOf(c)
                        if (k < n) return <motion.span key={`${row.name}${j}`} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce} className={`flex min-h-[52px] items-center justify-center rounded-lg border-2 border-[#A1D151] bg-[#A1D15118] font-black text-[#F2F7FB] ${c.a.length > 12 && !c.a.includes('frac') ? 'text-[12px] whitespace-nowrap' : 'text-base'}`}><MathText>{c.a}</MathText></motion.span>
                        return <span key={`${row.name}${j}`} className={`flex min-h-[52px] items-center justify-center rounded-lg border-2 border-dashed text-xl font-black ${k === n ? 'border-[#A568F0]' : 'border-[#3A464E] opacity-40'}`}><span className={k === n ? 'animate-slot-label' : 'text-[#6E8591]'}>?</span></span>
                    }),
                ])}
            </div>
            {cur && <div key={n} className="w-full flex flex-col items-center"><ChoiceGame rounds={[rd(cur.q, [cur.a, ...cur.w], cur.hint)]} onDone={() => { const row = step.rows.find((x) => x.cells.includes(cur))!; onFill(tableFact(row, row.cells.indexOf(cur))); setN(n + 1); if (n + 1 === blanks.length) setTimeout(onDone, 500) }} /></div>}
        </div>
    )
}

type DeckProps = { cells: Cell[]; steps: Step[]; start?: Eq[]; art?: React.ReactNode; known?: Fact[]; plot?: Plot; fresh?: boolean; cond?: Cond }
const Deck = ({ cells, steps, start = [], art: art0, known = [], plot, cond, onDone }: DeckProps & { onDone: () => void }) => {
    const [i, setI] = useState(0)
    const [lines, setLines] = useState<Eq[]>(start)
    const [pic, setPic] = useState<React.ReactNode>(art0)
    const [picNo, setPicNo] = useState(0)
    const [hot, setHot] = useState<string[]>([])
    const [facts, setFacts] = useState<Fact[]>(() => mergeFacts(known, start.map(factOf)))
    const [fresh, setFresh] = useState<string[]>([])
    const learn = (found: (Fact | null)[]) => {
        const ids = found.flatMap((f) => (f ? [f.id] : []))
        if (!ids.length) return
        setFacts((p) => mergeFacts(p, found)); setFresh(ids)
    }
    // строки доски, бывшие до интерактива, стоят над ним, новые — под ним, рядом с вопросом
    const [split, setSplit] = useState<number>()
    const [st, setSt] = useState<PlotState>(plot?.init ?? {})
    const patch = (p?: PlotState) => { if (p) setSt((x) => ({ ...x, ...p })) }
    const [found, setFound] = useState<string[]>([])
    const [bad, setBad] = useState<PlotTap['bad']>()
    const cur = steps[i]
    const next = (from: number) => () => {
        if (from === steps.length - 1) { onDone(); return }
        setI((c) => (c === from ? from + 1 : c))
    }
    const add = (l?: Eq[]) => { if (l) { setLines((p) => [...p, ...l]); learn(l.map(factOf)) } }
    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = []
        const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms))
        if (cur.k === 'eq') { add([cur.eq]); later(next(i), cur.ms ?? 1300) }
        if (cur.k === 'art') { setPic(cur.node); setPicNo((n) => n + 1); later(next(i), 1900) }
        if (cur.k === 'ask' || cur.k === 'build' || cur.k === 'table' || cur.k === 'point' || cur.k === 'pick' || cur.k === 'play') setHot(cur.hot ?? [])
        if (cur.k === 'point') { setFound([]); setBad(undefined) }
        if (cur.k === 'play') setSplit((n) => n ?? lines.length)
        if (cur.k === 'patch') { patch(cur.patch); later(next(i), cur.ms ?? 1100) }
        if (cur.k === 'ask' && cur.art) { setPic(cur.art); setPicNo((n) => n + 1) }
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])

    // под доской: текущий вопрос (или реплики) и реплики прямо перед ним
    const interactive = (s: Step) => s.k === 'ask' || s.k === 'tap' || s.k === 'build' || s.k === 'table' || s.k === 'point' || s.k === 'pick' || s.k === 'play'
    let anchor = -1
    for (let j = 0; j <= i; j++) if (interactive(steps[j]) || steps[j].k === 'say') anchor = j
    const says: number[] = []
    for (let j = anchor - (anchor >= 0 && steps[anchor].k === 'say' ? 0 : 1); j >= 0; j--) {
        const s = steps[j]
        if (s.k === 'say') says.unshift(j)
        else if (s.k !== 'eq' && s.k !== 'art' && s.k !== 'patch') break
    }
    // отвеченный вопрос убираем, как только на доске пошли новые строки
    const active = anchor >= 0 && interactive(steps[anchor]) && (anchor === i || cur.k === 'ack') ? steps[anchor] : null
    const ref = useBringIntoView(i)
    // под большим интерактивом следующий вопрос прячется за краем экрана — подводим к нему
    const tail = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (cur.k === 'play' || !steps.slice(0, i).some((s) => s.k === 'play')) return
        const t = setTimeout(() => {
            const b = tail.current?.getBoundingClientRect()
            if (b && b.top > window.innerHeight - 340) window.scrollBy({ top: b.top - window.innerHeight + 360, behavior: 'smooth' })
        }, 700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])
    const hit = (id: string) => {
        if (cur.k !== 'point' || found.includes(id) || found.length === cur.answers.length) return
        if (!cur.answers.includes(id)) { setBad({ id, n: Date.now() }); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        const f = [...found, id]
        playJustClick(); setFound(f); setBad(undefined); patch(cur.on?.(f))
        if (f.length === cur.answers.length) { showAnswerMeme(true); add(cur.add); setTimeout(next(i), 1200) }
    }
    return (
        <>
        {cond && <CondCard cond={cond} focus={hot} />}
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            <Pad cells={cells} hot={hot} facts={facts} fresh={fresh} />
            {plot && <div className="w-full flex justify-center">{plot.draw(st, cur.k === 'point' ? { targets: cur.targets, onHit: hit, bad } : undefined)}</div>}
            {pic && <div key={picNo} className="w-full flex justify-center">{pic}</div>}
            {steps.slice(0, i + 1).map((s, j) => (s.k === 'table' ? <TableGame key={`tb${j}`} step={s} onFill={(f) => learn([f])} onDone={() => { add(s.add); next(j)() }} /> : null))}
            {(split === undefined || split > 0) && <Board lines={lines.slice(0, split)} />}
            {steps.slice(0, i + 1).map((s, j) => (s.k === 'play' ? <div key={`pl${j}`} className="w-full">{s.render(() => { add(s.add); next(j)() })}</div> : null))}
            {split !== undefined && <Board lines={lines.slice(split)} />}
            {says.map((j) => {
                const s = steps[j] as Extract<Step, { k: 'say' }>
                return <div key={`s${j}`} className="w-full"><Line onDone={next(j)} ms={1500}>{s.node}</Line></div>
            })}
            <div ref={tail} />
            {active?.k === 'ask' && (
                <div key={`q${anchor}`} className="w-full flex flex-col items-center">
                    <ChoiceGame rounds={[rd(active.q, active.options, active.hint)]} onDone={() => { add(active.add); next(anchor)() }} onPick={() => patch(active.on)} />
                </div>
            )}
            {active?.k === 'build' && <div key={`b${anchor}`} className="w-full"><BuildGame t="build" prompt={active.prompt} tpl={active.tpl} chips={active.chips} slots={active.slots} any={active.any} hint={active.hint} onDone={() => { add(active.add); next(anchor)() }} /></div>}
            {active?.k === 'point' && (
                <div key={`p${anchor}`} className="w-full flex flex-col items-center gap-2">
                    <div className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-snug"><MathText>{active.q}</MathText></div>
                    {active.answers.length > 1 && <div className="text-sm font-black text-[#8A99A3]">Найдено {found.length} из {active.answers.length}</div>}
                    {found.length === active.answers.length ? <Note ok>Есть!</Note> : bad && <Note ok={false}><MathText>{active.why}</MathText></Note>}
                </div>
            )}
            {active?.k === 'pick' && <div key={`pk${anchor}`} className="w-full"><PickGame step={active} onDone={() => { add(active.add); next(anchor)() }} /></div>}
            {active?.k === 'tap' && <div key={`t${anchor}`} className="w-full"><TapGame step={active} onDone={() => { add(active.add); next(anchor)() }} /></div>}
            {cur.k === 'ack' && <AckButton key={`a${i}`} label={cur.label} onDone={next(i)} />}
        </div>
        </>
    )
}

export const deck = (title: string, next: string, p: DeckProps): Scene => {
    // последней кнопкой сцены остаётся `next` движка: свой ack в конце не нужен
    let steps = p.steps
    while (steps.length > 1 && steps[steps.length - 1].k === 'ack') steps = steps.slice(0, -1)
    return deckScene(title, next, { ...p, steps })
}
type DeckScene = Scene & { deck?: DeckProps }
const deckScene = (title: string, next: string, p: DeckProps): DeckScene =>
    ({ title, next, deck: p, parts: [{ t: 'custom', render: (d) => <Deck {...p} onDone={d} /> }] })

const factsAfter = (known: Fact[], p: DeckProps) => p.steps.reduce((acc, s) => {
    if (s.k === 'eq') return mergeFacts(acc, [factOf(s.eq)])
    if (s.k === 'table') acc = mergeFacts(acc, s.rows.flatMap((row) => row.cells.map((_, j) => tableFact(row, j))))
    return 'add' in s && s.add ? mergeFacts(acc, s.add.map(factOf)) : acc
}, mergeFacts(known, (p.start ?? []).map(factOf)))

const withPads = (question: string, scenes: Scene[]): Scene[] => {
    let known: Fact[] = []
    return scenes.map((sc: DeckScene) => {
        if (sc.deck) {
            // fresh — другая задача: найденное в прошлой в шпаргалку не переносим
            const p = { ...sc.deck, known: sc.deck.fresh ? [] : known }
            known = factsAfter(p.known, p)
            return deckScene(sc.title, sc.next, p)
        }
        const items = EGE_PADS[question]
        if (sc.title !== 'Тренировка' || !items) return sc
        const pad: Part = { t: 'fig', node: <Pad cells={[]} hot={[]} facts={items.map((tex) => ({ id: tex, tex }))} /> }
        return { ...sc, parts: [pad, ...sc.parts] }
    })
}

// ===== «Запомни»: картинка и крупные строки =====
const Rem = ({ pic, lines, done }: { pic: React.ReactNode; lines: string[]; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 1200) ; return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <RememberPlate>
            <div className="w-full flex flex-col items-center gap-2 py-1">
                {pic}
                {lines.map((l, j) => <div key={j} className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB] leading-snug"><MathText>{l}</MathText></div>)}
            </div>
        </RememberPlate>
    )
}
export const rem = (pic: React.ReactNode, lines: string[], next: string): Scene => ({
    title: 'Запомни', next, parts: [{ t: 'custom', plain: true, hold: true, render: (d) => <Rem pic={pic} lines={lines} done={d} /> }],
})

// ===== Тренировка: два задания с картинками =====
export const fig = (pic: React.ReactNode, prompt: string, options: string[], hint: string): ChoiceRound => ({
    ...rd(prompt, options, hint),
    view: <div className="flex flex-col items-center gap-2">{pic}<div className="text-lg md:text-xl"><MathText>{prompt}</MathText></div></div>,
})
export const train = (rounds: ChoiceRound[]): Scene => ({
    title: 'Тренировка', next: 'Готов к заданиям', parts: [{ t: 'say', text: 'Давай потренируемся', big: true, keep: true }, { t: 'choice', rounds }],
})

// ===== «Проверим себя» =====
export const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ tag: '№9', hideTag: true, text: text.replace(/,\\(quad|\\ ) ?/, '$$, $$'), options, answer, hint, figure, wide: !!figure })
export const joke = (text: string, options: string[]): SceneTrial => ({ tag: 'Шутка', hideTag: true, text, options, answer: options[0], hint: 'Выбирай то, что решает задачу', noHint: true })
export const dessert = (text: string, options: string[]): SceneTrial => ({ tag: 'Десерт', hideTag: true, text, options, answer: options[0], hint: '', allCorrect: true, noHint: true })

// Сначала условие, потом всё остальное: ученик не отвечает на вопросы о задаче, которую ещё не видел.
const withCond = (scenes: (Scene & { cond?: Cond })[]): Scene[] => {
    const first = scenes.find((s) => s.cond)
    if (!first) return scenes
    let cond: Cond | undefined
    return [first, ...scenes.filter((s) => s !== first)].map((sc: DeckScene & { cond?: Cond }) => {
        if (sc.cond) { cond = sc.cond; return sc }
        if (sc.deck?.fresh) cond = undefined // другая задача: у неё своя карточка
        if (!cond) return sc
        if (sc.deck) return deckScene(sc.title, sc.next, { ...sc.deck, cond })
        const [head, ...rest] = sc.parts
        if (sc.title !== 'Что происходит' || head.t !== 'fig') return sc
        return { ...sc, parts: [{ t: 'fig', node: <div className="w-full flex flex-col items-center gap-3"><CondCard cond={cond} />{head.node}</div> }, ...rest] }
    })
}

export const lesson = (question: string, mascot: string, last: string, scenes: Scene[], trials: SceneTrial[]): SceneLesson => ({ question, mascot, last, scenes: withCond(withPads(question, scenes)), trials })

export type { Part }
