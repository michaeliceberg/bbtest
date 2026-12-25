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
export const find = (key: string, sym: string, unit?: string, color: string = C9.purple): Cell => ({ key, sym, val: '?', color, fly: sym, unit, ask: true })

const wordMs = (w: string) => 55 + 10 * w.length + (/[.:;?]$/.test(w) ? 280 : /,$/.test(w) ? 140 : 0)

const Intro = ({ text, cells, marks, onDone }: { text: string; cells: Cell[]; marks: Record<string, string>; onDone: () => void }) => {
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
            <EgeTaskCard num={9} compact text={text} lit={lit} focus={on} markColors={colors} />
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
export const condScene = (text: string, cells: Cell[], marks: Record<string, string> = {}, next = 'Дано заполнено'): Scene => ({
    title: 'Условие', next, parts: [{ t: 'custom', plain: true, keep: true, render: (d) => <Intro text={text} cells={cells} marks={marks} onDone={d} /> }],
})

// ===== «Ситуация»: картинка, реплика, вопрос на понимание =====
export const situation = (art: React.ReactNode, line: string, q: [string, string[], string], next: string): Scene => ({
    title: 'Что происходит', next, parts: [
        { t: 'fig', node: art },
        { t: 'say', text: line, big: true, keep: true },
        { t: 'choice', rounds: [rd(q[0], q[1], q[2])] },
    ],
})

// ===== «Доска»: строки формул растут, под ними — один текущий шаг =====
export type Eq = { tex: string; what?: string }
export type Step =
    | { k: 'eq'; eq: Eq; ms?: number }
    | { k: 'say'; node: React.ReactNode }
    | { k: 'ask'; q: string; options: string[]; hint: string; add?: Eq[]; hot?: string[]; art?: React.ReactNode }
    | { k: 'build'; prompt: string; tpl: Tok[]; chips: string[]; slots: string[]; hint: string; add?: Eq[]; hot?: string[]; any?: number[][] }
    | { k: 'tap'; q: string; items: string[]; correct: number; why: string; add?: Eq[] }
    | { k: 'art'; node: React.ReactNode }
    | { k: 'ack'; label: string }

export const eq = (tex: string, what?: string): Step => ({ k: 'eq', eq: { tex, what } })
export const E = (tex: string, what?: string): Eq => ({ tex, what })
export const say = (node: React.ReactNode): Step => ({ k: 'say', node })
export const ask = (q: string, options: string[], hint: string, add?: Eq[], extra: { hot?: string[]; art?: React.ReactNode } = {}): Step => ({ k: 'ask', q, options, hint, add, ...extra })
export const build = (p: { prompt: string; tpl: Tok[]; chips: string[]; slots: string[]; hint: string; add?: Eq[]; hot?: string[]; any?: number[][] }): Step => ({ k: 'build', ...p })
export const tap = (q: string, items: string[], correct: number, why: string, add?: Eq[]): Step => ({ k: 'tap', q, items, correct, why, add })
export const art = (node: React.ReactNode): Step => ({ k: 'art', node })
export const ack = (label: string): Step => ({ k: 'ack', label })

// фишка шпаргалки: «p = 2·10⁵», «h ≥ 6» (без «=» перед знаком неравенства), «t = ?»
const padTex = (c: Cell) => {
    const sym = c.sym.replace('ᵏ', '^k').replace('₀', '_0').replace('₁', '_1').replace('₂', '_2').replace('ν', '\\text{ню}')
    if (c.ask) return `${sym} = ?`
    return /^\\(ge|le)/.test(c.val) ? `${sym} ${c.val}` : `${sym} = ${c.val}`
}
const Pad = ({ cells, hot }: { cells: Cell[]; hot: string[] }) => (
    <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wide text-[#6E8591] mr-1">Шпаргалка</span>
        {cells.map((c) => {
            const on = hot.includes(c.key)
            return (
                <motion.span key={c.key} animate={on ? { y: [0, -7, 0] } : { y: 0 }} transition={on ? { duration: 0.75, repeat: 3, ease: 'easeInOut' } : bounce}
                    className="rounded-lg border-2 px-2 py-0.5 text-sm font-black text-[#F2F7FB] whitespace-nowrap" style={{ borderColor: on ? A9.gold : c.color, background: on ? '#3A3216' : '#1B262C' }}>
                    <MathText>{`$${padTex(c)}$`}</MathText>
                </motion.span>
            )
        })}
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

type DeckProps = { cells: Cell[]; steps: Step[]; start?: Eq[]; art?: React.ReactNode }
const Deck = ({ cells, steps, start = [], art: art0, onDone }: DeckProps & { onDone: () => void }) => {
    const [i, setI] = useState(0)
    const [lines, setLines] = useState<Eq[]>(start)
    const [pic, setPic] = useState<React.ReactNode>(art0)
    const [picNo, setPicNo] = useState(0)
    const [hot, setHot] = useState<string[]>([])
    const cur = steps[i]
    const next = (from: number) => () => {
        if (from === steps.length - 1) { onDone(); return }
        setI((c) => (c === from ? from + 1 : c))
    }
    const add = (l?: Eq[]) => { if (l) setLines((p) => [...p, ...l]) }
    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = []
        const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms))
        if (cur.k === 'eq') { add([cur.eq]); later(next(i), cur.ms ?? 1300) }
        if (cur.k === 'art') { setPic(cur.node); setPicNo((n) => n + 1); later(next(i), 1900) }
        if (cur.k === 'ask' || cur.k === 'build') setHot(cur.hot ?? [])
        if (cur.k === 'ask' && cur.art) { setPic(cur.art); setPicNo((n) => n + 1) }
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])

    // под доской: текущий вопрос (или реплики) и реплики прямо перед ним
    const interactive = (s: Step) => s.k === 'ask' || s.k === 'tap' || s.k === 'build'
    let anchor = -1
    for (let j = 0; j <= i; j++) if (interactive(steps[j]) || steps[j].k === 'say') anchor = j
    const says: number[] = []
    for (let j = anchor - (anchor >= 0 && steps[anchor].k === 'say' ? 0 : 1); j >= 0; j--) {
        const s = steps[j]
        if (s.k === 'say') says.unshift(j)
        else if (s.k !== 'eq' && s.k !== 'art') break
    }
    // отвеченный вопрос убираем, как только на доске пошли новые строки
    const active = anchor >= 0 && interactive(steps[anchor]) && (anchor === i || cur.k === 'ack') ? steps[anchor] : null
    const ref = useBringIntoView(i)
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            <Pad cells={cells} hot={hot} />
            {pic && <div key={picNo} className="w-full flex justify-center">{pic}</div>}
            <Board lines={lines} />
            {says.map((j) => {
                const s = steps[j] as Extract<Step, { k: 'say' }>
                return <div key={`s${j}`} className="w-full"><Line onDone={next(j)} ms={1500}>{s.node}</Line></div>
            })}
            {active?.k === 'ask' && (
                <div key={`q${anchor}`} className="w-full flex flex-col items-center">
                    <ChoiceGame rounds={[rd(active.q, active.options, active.hint)]} onDone={() => { add(active.add); next(anchor)() }} />
                </div>
            )}
            {active?.k === 'build' && <div key={`b${anchor}`} className="w-full"><BuildGame t="build" prompt={active.prompt} tpl={active.tpl} chips={active.chips} slots={active.slots} any={active.any} hint={active.hint} onDone={() => { add(active.add); next(anchor)() }} /></div>}
            {active?.k === 'tap' && <div key={`t${anchor}`} className="w-full"><TapGame step={active} onDone={() => { add(active.add); next(anchor)() }} /></div>}
            {cur.k === 'ack' && <AckButton key={`a${i}`} label={cur.label} onDone={next(i)} />}
        </div>
    )
}

export const deck = (title: string, next: string, p: DeckProps): Scene => {
    // последней кнопкой сцены остаётся `next` движка: свой ack в конце не нужен
    let steps = p.steps
    while (steps.length > 1 && steps[steps.length - 1].k === 'ack') steps = steps.slice(0, -1)
    return { title, next, parts: [{ t: 'custom', render: (d) => <Deck {...p} steps={steps} onDone={d} /> }] }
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
    ({ tag: '№9', hideTag: true, text: text.replace(/,\\(quad|\\ ) ?/, '$$ $$'), options, answer, hint, figure, wide: !!figure })
export const joke = (text: string, options: string[]): SceneTrial => ({ tag: 'Шутка', hideTag: true, text, options, answer: options[0], hint: 'Выбирай то, что решает задачу', noHint: true })
export const dessert = (text: string, options: string[]): SceneTrial => ({ tag: 'Десерт', hideTag: true, text, options, answer: options[0], hint: '', allCorrect: true, noHint: true })

export const lesson = (question: string, mascot: string, last: string, scenes: Scene[], trials: SceneTrial[]): SceneLesson => ({ question, mascot, last, scenes, trials })

export type { Part }
