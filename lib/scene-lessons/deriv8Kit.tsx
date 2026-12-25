'use client'

// Колода разборов ЕГЭ №8: один чертёж на всю сцену (дорисовывается), сверху условие и шпаргалка, снизу шаги по очереди:
// чтение условия по словам, реплика, вопрос, нажатия на чертёж, сборка дроби, кнопка-тезис.

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { EgeTaskCard, readWords } from '@/components/geometry/ege-task-card'
import { AckButton, After, BuildGame, ChoiceGame, Note, type Part, type Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { RememberPlate } from '@/components/geometry/WalkthroughLog'
import { GOLD, bounce } from '@/components/geometry/plot-kit'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { rd } from './egeOneKit'
import { Line, useBringIntoView } from './planKit'
import { Graph8, type GraphDef, type GState, type Target } from './deriv8Graph'

export type Patch = Partial<GState> | ((s: GState) => GState)
export type Step =
    | { k: 'read'; key?: string }
    | { k: 'say'; node: React.ReactNode; ms?: number }
    | { k: 'ask'; q: string; options: string[]; hint: string; on?: Patch }
    | { k: 'tap'; q: React.ReactNode; answers: string[]; targets: Target[]; mark: (s: GState, found: string[]) => GState; why: (id: string) => string }
    | { k: 'set'; patch: Patch; ms?: number }
    | { k: 'pad'; add?: string[]; hot?: string[] }
    | { k: 'build'; build: Omit<Extract<Part, { t: 'build' }>, 't'> }
    | { k: 'ack'; label: string }

export const read = (key?: string): Step => ({ k: 'read', key })
export const say = (node: React.ReactNode, ms?: number): Step => ({ k: 'say', node, ms })
export const ask = (q: string, options: string[], hint: string, on?: Patch): Step => ({ k: 'ask', q, options, hint, on })
export const set = (patch: Patch, ms?: number): Step => ({ k: 'set', patch, ms })
export const pad = (add: string[], hot?: string[]): Step => ({ k: 'pad', add, hot: hot ?? add })
export const ack = (label: string): Step => ({ k: 'ack', label })
export const tapStep = (p: Omit<Extract<Step, { k: 'tap' }>, 'k'>): Step => ({ k: 'tap', ...p })

// Маркер (текстовыделение 2.0) в репликах
export const M = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[5px]" style={{ background: c, color: '#10181C' }}
        initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{children}</motion.span>
)

export type Cond = { text: string; colors: Record<string, string> }
export const CC = { g: GGEGE_PALETTE.blue.button, m: GGEGE_PALETTE.teal.button, q: GGEGE_PALETTE.purple.button, s: GGEGE_PALETTE.orange.button } as const

const wordMs = (w: string) => 55 + 10 * w.length + (/[.:;?]$/.test(w) ? 280 : /,$/.test(w) ? 140 : 0)

const Pad = ({ items, hot }: { items: string[]; hot: string[] }) => (
    <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wide text-[#6E8591] mr-1">Шпаргалка</span>
        {items.map((x) => {
            const on = hot.includes(x)
            return (
                <motion.span key={x} initial={{ opacity: 0, scale: 0.4 }} animate={on ? { opacity: 1, scale: 1, y: [0, -6, 0] } : { opacity: 1, scale: 1, y: 0 }}
                    transition={on ? { y: { duration: 0.75, repeat: 3, ease: 'easeInOut' }, default: bounce } : bounce}
                    className="rounded-lg border-2 px-2 py-0.5 text-sm font-black text-[#F2F7FB]" style={{ borderColor: on ? GOLD : '#2C3A41', background: on ? '#3A3216' : '#1B262C' }}><MathText>{x}</MathText></motion.span>
            )
        })}
    </div>
)

const apply = (s: GState, p: Patch): GState => (typeof p === 'function' ? p(s) : { ...s, ...p })

const TapBox = ({ step, found, note }: { step: Extract<Step, { k: 'tap' }>; found: string[]; note: string | null }) => (
    <div className="w-full flex flex-col items-center gap-2">
        <div className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-snug">{step.q}</div>
        {step.answers.length > 1 && (
            <motion.div key={found.length} initial={found.length ? { scale: 1.5 } : false} animate={{ scale: 1 }} transition={bounce}
                className="text-sm font-black text-[#8A99A3]">Найдено {found.length} из {step.answers.length}</motion.div>
        )}
        {found.length === step.answers.length ? <Note ok>Есть!</Note> : note && <Note ok={false}>{note}</Note>}
    </div>
)

const Deck8 = ({ g, init, steps, cond, padInit = [], still, onDone }: { g: GraphDef; init: GState; steps: Step[]; cond?: Cond; padInit?: string[]; still?: boolean; onDone: () => void }) => {
    const [i, setI] = useState(0)
    const [st, setSt] = useState<GState>(init)
    const [items, setItems] = useState<string[]>(padInit)
    const [hot, setHot] = useState<string[]>([])
    const [found, setFound] = useState<string[]>([])
    const [note, setNote] = useState<string | null>(null)
    const words = useMemo(() => (cond ? readWords(cond.text) : []), [cond])
    const [lit, setLit] = useState(0)
    const litRef = useRef(0)
    const [focus, setFocus] = useState<string[]>([])
    const cur = steps[i]
    const next = (from: number) => () => {
        if (from === steps.length - 1) { onDone(); return }
        setI((c) => (c === from ? from + 1 : c))
    }
    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = []
        const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms))
        if (cur.k === 'set') { setSt((s) => apply(s, cur.patch)); later(next(i), cur.ms ?? 80) }
        if (cur.k === 'pad') { setItems((p) => [...p, ...(cur.add ?? []).filter((x) => !p.includes(x))]); setHot(cur.hot ?? []); later(next(i), 900) }
        if (cur.k === 'tap') { setFound([]); setNote(null) }
        if (cur.k === 'read') {
            const end = cur.key ? words.reduce((acc, w, j) => (w.key === cur.key ? j + 1 : acc), 0) : words.length
            let t = 500
            setFocus([])
            for (let j = litRef.current; j < end; j++) {
                const n = j + 1
                later(() => { litRef.current = n; setLit(n) }, t)
                t += wordMs(words[j].word)
            }
            if (cur.key) later(() => setFocus([cur.key!]), t)
            later(next(i), t + (cur.key ? 1200 : 500))
        }
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])

    // что на экране под чертежом: текущий вопрос (или реплики) и реплики прямо перед ним
    const interactive = (s: Step) => s.k === 'ask' || s.k === 'tap' || s.k === 'build'
    let anchor = -1
    for (let j = 0; j <= i; j++) if (interactive(steps[j]) || steps[j].k === 'say') anchor = j
    const says: number[] = []
    for (let j = anchor - (anchor >= 0 && steps[anchor].k === 'say' ? 0 : 1); j >= 0; j--) {
        const s = steps[j]
        if (s.k === 'say') says.unshift(j)
        else if (s.k !== 'set' && s.k !== 'pad' && s.k !== 'read') break
    }
    const active = anchor >= 0 && interactive(steps[anchor]) ? steps[anchor] : null
    const ref = useBringIntoView(i)

    const hit = (id: string) => {
        if (cur.k !== 'tap' || found.includes(id) || found.length === cur.answers.length) return
        if (!cur.answers.includes(id)) {
            setNote(cur.why(id)); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            setSt((s) => ({ ...s, shake: { id, n: Date.now() } }))
            return
        }
        const f = [...found, id]
        playJustClick(); setFound(f); setNote(null)
        setSt((s) => cur.mark({ ...s, shake: undefined }, f))
        if (f.length === cur.answers.length) { showAnswerMeme(true); setTimeout(next(i), 1100) }
    }
    const tapping = cur.k === 'tap'
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            {cond && <EgeTaskCard num={8} compact badge={false} text={cond.text} lit={lit} focus={focus} markColors={cond.colors} />}
            {!!items.length && <Pad items={items} hot={hot} />}
            <div className="w-full flex justify-center"><Graph8 g={g} st={st} still={still} targets={tapping ? cur.targets : undefined} onHit={tapping ? hit : undefined} /></div>
            {says.map((j) => {
                const s = steps[j] as Extract<Step, { k: 'say' }>
                return <div key={`s${j}`} className="w-full"><Line onDone={next(j)} ms={s.ms ?? 1400}>{s.node}</Line></div>
            })}
            {active?.k === 'ask' && (
                <div key={`q${anchor}`} className="w-full flex flex-col items-center">
                    <ChoiceGame rounds={[rd(active.q, active.options, active.hint)]} onPick={() => { if (active.on) setSt((s) => apply(s, active.on!)) }} onDone={next(anchor)} />
                </div>
            )}
            {active?.k === 'tap' && <div key={`t${anchor}`} className="w-full"><TapBox step={active} found={found} note={note} /></div>}
            {active?.k === 'build' && <div key={`b${anchor}`} className="w-full"><BuildGame t="build" {...active.build} onDone={next(anchor)} /></div>}
            {cur.k === 'ack' && <AckButton key={`a${i}`} label={cur.label} onDone={next(i)} />}
        </div>
    )
}

// still — этот же чертёж уже нарисован на прошлом экране
export const deck8 = (p: { g: GraphDef; init?: GState; steps: Step[]; cond?: Cond; pad?: string[]; still?: boolean }): Part => {
    // последней кнопкой сцены остаётся `next` движка: свой ack в конце не нужен
    let steps = p.steps
    while (steps.length > 1 && steps[steps.length - 1].k === 'ack') steps = steps.slice(0, -1)
    return { t: 'custom', render: (d) => <Deck8 g={p.g} init={p.init ?? {}} steps={steps} cond={p.cond} padInit={p.pad} still={p.still} onDone={d} /> }
}

export const scene = (title: string, next: string, p: Parameters<typeof deck8>[0]): Scene => ({ title, next, parts: [deck8(p)] })

// «Запомни»: маленький чертёж и одна-две крупные строки
const Rem = ({ g, st, lines, done }: { g: GraphDef; st: GState; lines: React.ReactNode[]; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 900); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <RememberPlate>
            <div className="w-full flex flex-col items-center gap-2 py-1">
                {/* в маленькой плашке числа у осей налезают друг на друга: при выделенном отрезке их не пишем */}
                <Graph8 g={{ ...g, maxW: 270, maxH: 150, xl: st.seg ? undefined : g.xl, yl: st.seg ? undefined : g.yl }} st={st} still />
                {lines.map((l, j) => <div key={j} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-snug">{l}</div>)}
            </div>
        </RememberPlate>
    )
}
export const remember = (g: GraphDef, st: GState, lines: React.ReactNode[]): Part => ({ t: 'custom', plain: true, hold: true, render: (d) => <Rem g={g} st={st} lines={lines} done={d} /> })

export { After }
