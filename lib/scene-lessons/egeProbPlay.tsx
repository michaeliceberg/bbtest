'use client'

// Интерактивы для задач на вероятность (CLAUDE.md, «Задачи на вероятность»): ученик своими руками строит все
// исходы, видит, сколько их, и выбирает нужные.
// TreePlay — дерево исходов, растёт по этапам; GridPlay — таблица всех пар; StripPlay — отрезки значений.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame, Note } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { rd } from './egeOneKit'
import { P } from './egeProbArt'

const pop = { type: 'spring', stiffness: 420, damping: 13 } as const
const GREEN = '#A1D151'
const RED = '#DC605B'

export type Quiz = { q: string; options: string[]; hint: string }
const wrongFx = () => { playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }

// новый вопрос не должен оказаться под нижним краем экрана
const useShow = (key: string | number, off?: boolean) => {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (off) return
        const t = setTimeout(() => {
            const b = ref.current?.getBoundingClientRect()
            if (b && b.bottom > window.innerHeight - 90) window.scrollBy({ top: b.bottom - window.innerHeight + 100, behavior: 'smooth' })
        }, 700)
        return () => clearTimeout(t)
    }, [key, off])
    return ref
}

const Title = ({ children }: { children: string }) => <div className="w-full text-center text-xl md:text-2xl font-black leading-snug text-[#F2F7FB]"><MathText>{children}</MathText></div>
const Count = ({ n, label }: { n: number; label: string }) => (
    <div className="flex items-center gap-2 text-base font-black text-[#8A99A3]">
        {label}
        <motion.span key={n} initial={{ scale: 2 }} animate={{ scale: 1 }} transition={pop} className="rounded-lg bg-[#A568F0] px-2.5 py-0.5 text-xl text-[#10181C]">{n}</motion.span>
    </div>
)
const Grow = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <motion.button type="button" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={pop} onClick={() => { playJustClick(); onClick() }}
        className="min-h-[56px] w-full max-w-[340px] rounded-2xl border-b-4 border-[#6B34B5] bg-[#A568F0] px-4 text-lg font-black text-white active:border-b-0">{label}</motion.button>
)
const Ask = ({ quiz, onDone }: { quiz: Quiz; onDone: () => void }) => <div className="w-full flex flex-col items-center"><ChoiceGame rounds={[rd(quiz.q, quiz.options, quiz.hint)]} onDone={onDone} /></div>

// ===== Дерево =====
// s — короткий ключ исхода, label — что ученик видит на кружке (слово или значок)
export type Br = { s: string; c: string; label?: React.ReactNode; p?: string; ask?: boolean }
type LegendItem = { b: Br; t: string }
export type TreeSpec = { depth: number; kids: (path: Br[]) => Br[]; name?: string }

type TNode = { path: Br[]; key: string; x: number; d: number; leaf: boolean }
const layout = (spec: TreeSpec) => {
    const leaves: Br[][] = []
    const walk = (path: Br[]) => {
        const k = path.length < spec.depth ? spec.kids(path) : []
        if (!k.length) { leaves.push(path); return }
        k.forEach((b) => walk([...path, b]))
    }
    walk([])
    const nodes: TNode[] = []
    const place = (path: Br[]): number => {
        const k = path.length < spec.depth ? spec.kids(path) : []
        const key = path.map((b) => b.s).join('')
        const x = k.length
            ? k.map((b) => place([...path, b])).reduce((a, b) => a + b, 0) / k.length
            : (leaves.findIndex((l) => l.map((b) => b.s).join('') === key) + 0.5) * (340 / leaves.length)
        nodes.push({ path, key, x, d: path.length, leaf: !k.length })
        return x
    }
    place([])
    return { nodes, leaves, gap: 340 / leaves.length }
}

const STEP = 68
const yOf = (d: number) => 20 + d * STEP

type Mark = 'ok' | 'bad' | 'sel' | undefined
const TreeView = ({ spec, shown = spec.depth, mark, onLeaf, hideP, legend }: { spec: TreeSpec; shown?: number; mark?: (key: string) => Mark; onLeaf?: (key: string) => void; hideP?: boolean; legend?: LegendItem[] }) => {
    const { nodes, gap } = layout(spec)
    const H = yOf(shown) + 24
    const vis = nodes.filter((n) => n.d <= shown)
    const lit = (key: string) => vis.some((n) => n.leaf && n.key.startsWith(key) && (mark?.(n.key) === 'ok' || mark?.(n.key) === 'sel'))
    const tree = (
        <div className="relative w-full max-w-[340px] select-none" style={{ aspectRatio: `340 / ${H}` }}>
            <svg viewBox={`0 0 340 ${H}`} className="absolute inset-0 h-full w-full">
                {vis.filter((n) => n.d > 0).map((n) => {
                    const up = nodes.find((m) => m.key === n.path.slice(0, -1).map((b) => b.s).join('') && m.d === n.d - 1)!
                    const b = n.path[n.d - 1]
                    return <g key={n.key}>
                        <motion.line x1={up.x} y1={yOf(up.d)} x2={n.x} y2={yOf(n.d)} stroke={lit(n.key) ? b.c : '#44535C'} strokeWidth={lit(n.key) ? 4 : 2.5} strokeLinecap="round"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45 }} />
                        {b.p && <text x={up.x + (n.x - up.x) * (gap < 50 && n.d > 2 ? 0.66 : 0.5)} y={yOf(up.d) + (yOf(n.d) - yOf(up.d)) * (gap < 50 && n.d > 2 ? 0.55 : 0.5)} textAnchor="middle" dominantBaseline="central" fontSize={gap < 50 && n.d > 2 ? 15 : 18} fontWeight={900} fill="#F2F7FB" stroke="#161F23" strokeWidth={5} paintOrder="stroke">{b.ask && hideP ? '?' : b.p}</text>}
                    </g>
                })}
            </svg>
            {vis.map((n) => {
                const b = n.path[n.d - 1]
                const m = n.leaf ? mark?.(n.key) : undefined
                const text = b?.label ?? b?.s ?? spec.name ?? '•'
                const len = typeof text === 'string' ? text.length : 1
                const tight = gap < 50
                const d = gap < 40 ? 36 : 40
                const tap = n.leaf && shown === spec.depth || n.leaf && n.d < shown ? onLeaf : undefined
                const bg = m === 'ok' ? GREEN : m === 'bad' ? RED : b?.c ?? '#5B6B73'
                return (
                    <motion.button key={n.key || 'root'} type="button" disabled={!tap || m === 'ok' || m === 'sel' || m === 'bad'} onClick={() => tap?.(n.key)}
                        initial={{ scale: 0, x: '-50%', y: '-50%' }} animate={{ scale: m === 'ok' || m === 'sel' ? [1, 1.35, 1] : 1, x: '-50%', y: '-50%' }} transition={{ duration: 0.4, delay: m ? 0 : 0.25 }}
                        className="absolute flex items-center justify-center rounded-full font-black text-[#10181C]"
                        style={{ left: `${(n.x / 340) * 100}%`, top: `${(yOf(n.d) / H) * 100}%`, height: d, minWidth: d, padding: len > 1 ? (tight ? '0 4px' : '0 10px') : 0, fontSize: len > 1 ? (tight ? 14 : 17) : 22, background: n.d === 0 ? '#2C3A41' : bg, color: n.d === 0 ? '#F2F7FB' : '#10181C', boxShadow: m === 'sel' ? '0 0 0 3px #F2F7FB' : tap && !m ? '0 0 0 3px #A568F0' : undefined }}>
                        {text}
                    </motion.button>
                )
            })}
        </div>
    )
    return legend ? <div className="flex w-full flex-col items-center gap-2"><Legend items={legend} />{tree}</div> : tree
}
export { TreeView }

export const Word = ({ word, size = 24, col }: { word: Br[]; size?: number; col?: boolean }) => (
    <span className={`inline-flex gap-[3px] ${col ? 'flex-col items-center' : ''}`}>
        {word.map((b, i) => {
            const text = b.label ?? b.s
            return <span key={i} className="inline-flex items-center justify-center rounded-full font-black text-[#10181C]" style={{ height: size, minWidth: size, padding: typeof text === 'string' && text.length > 1 ? '0 6px' : 0, fontSize: typeof text === 'string' && text.length > 1 ? Math.max(14, size * 0.46) : size * 0.56, background: b.c }}>{text}</span>
        })}
    </span>
)
export const Legend = ({ items }: { items: LegendItem[] }) => (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">{items.map((l) => <span key={l.t} className="flex items-center gap-2 text-lg font-black text-[#F2F7FB]"><Word word={[l.b]} size={34} />{l.t}</span>)}</div>
)
// все исходы списком с номерами
// кружок тем крупнее, чем меньше исходов: всё должно читаться с телефона
const rowSize = (n: number) => (n <= 4 ? 48 : n <= 9 ? 36 : 30)
export const Outcomes = ({ spec, ok, legend }: { spec: TreeSpec; ok?: (key: string) => boolean; legend?: LegendItem[] }) => {
    const { leaves } = layout(spec)
    const one = leaves.length <= 4
    return (
        <div className="flex w-full flex-col items-center gap-3">
            {legend && <Legend items={legend} />}
            <div className={`grid w-full gap-2 ${one ? 'max-w-[260px] grid-cols-1' : 'max-w-[350px] grid-cols-2'}`}>
                {leaves.map((l, i) => {
                    const on = ok?.(l.map((b) => b.s).join(''))
                    return <span key={i} className={`flex items-center rounded-xl border-2 py-1.5 ${one ? 'gap-4 px-4' : 'gap-1.5 px-1.5'}`} style={{ borderColor: on ? GREEN : '#3A464E' }}><span className={`font-black text-[#8A99A3] ${one ? 'w-6 text-2xl' : 'w-5 text-base'}`}>{i + 1}</span><Word word={l} size={rowSize(leaves.length)} /></span>
                })}
            </div>
        </div>
    )
}

export type Pick = { q: string; answers: string[]; why: string }
export type TreePlayProps = {
    spec: TreeSpec
    grow: string[]                       // подписи кнопок по уровням
    after?: (Quiz | undefined)[]         // вопрос после уровня
    legend?: { b: Br; t: string }[]
    write?: boolean                      // выписать все исходы, нажимая на концы веток
    picks: Pick[]
    onDone: () => void
}
export const TreePlay = ({ spec, grow, after = [], legend, write, picks, onDone }: TreePlayProps) => {
    const { leaves } = layout(spec)
    const keys = leaves.map((l) => l.map((b) => b.s).join(''))
    const [level, setLevel] = useState(0)
    const [asked, setAsked] = useState<number[]>([])
    const [written, setWritten] = useState<string[]>([])
    const [k, setK] = useState(0)
    const [got, setGot] = useState<string[]>([])
    const [bad, setBad] = useState<string[]>([])
    const [end, setEnd] = useState(false)
    const quiz = level > 0 && !asked.includes(level) ? after[level - 1] : undefined
    const growing = level < spec.depth || !!quiz
    const writing = !growing && !!write && written.length < keys.length
    const pick = !growing && !writing && !end ? picks[k] : undefined
    const complete = !!pick && got.length === pick.answers.length
    const ref = useShow(`${level}-${asked.length}-${writing}-${k}-${end}`, end)
    const count = level === 0 ? 1 : layout({ ...spec, depth: level }).leaves.length

    // почему столько: каждая ветка на каждом шаге делится на одно и то же число
    const forks = layout({ ...spec, depth: 1 }).leaves.length
    const why = level > 0 && count === forks ** level ? `${Array(level).fill(forks).join(' · ')}${level > 1 ? ` = ${count}` : ''}` : ''

    const leaf = (key: string) => {
        if (writing) { if (!written.includes(key)) { playJustClick(); setWritten([...written, key]) } return }
        if (!pick || complete) return
        if (!pick.answers.includes(key)) { setBad([...bad, key]); wrongFx(); return }
        const g = [...got, key]
        playJustClick(); setGot(g)
        if (g.length < pick.answers.length) return
        showAnswerMeme(true)
        setTimeout(() => {
            if (k + 1 === picks.length) { setEnd(true); onDone(); return }
            setK(k + 1); setGot([]); setBad([])
        }, 1400)
    }
    const mark = (key: string): Mark => got.includes(key) ? 'ok' : bad.includes(key) ? 'bad' : writing && written.includes(key) ? 'sel' : undefined
    const hideP = after.some((q, i) => !!q && !asked.includes(i + 1))

    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3">
            {legend && <Legend items={legend} />}
            <TreeView spec={spec} shown={level} mark={mark} onLeaf={writing || pick ? leaf : undefined} hideP={hideP} />
            {level > 0 && !end && <Count n={writing ? written.length : count} label={writing ? `Записано из ${keys.length}:` : 'Исходов:'} />}
            {!!why && !writing && !end && <motion.div key={why} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-center text-base font-black leading-snug text-[#B9C7CF]">
                каждая ветка делится на {forks}: <span className="text-[#F2F7FB]">{why}</span>
            </motion.div>}
            {!!write && written.length > 0 && (
                <div className={`grid w-full gap-2 ${keys.length <= 4 ? 'max-w-[260px] grid-cols-1' : 'max-w-[350px] grid-cols-2'}`}>
                    {written.map((w, i) => (
                        <motion.button key={w} type="button" disabled={!pick || complete || got.includes(w) || bad.includes(w)} onClick={() => leaf(w)}
                            initial={{ opacity: 0, scale: 0.5, y: -12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={pop}
                            className={`flex items-center rounded-xl border-2 py-1.5 ${keys.length <= 4 ? 'gap-4 px-4' : 'gap-1.5 px-1.5'}`} style={{ borderColor: got.includes(w) ? GREEN : bad.includes(w) ? RED : '#3A464E' }}>
                            <span className={`font-black text-[#8A99A3] ${keys.length <= 4 ? 'w-6 text-2xl' : 'w-5 text-base'}`}>{i + 1}</span><Word word={leaves[keys.indexOf(w)]} size={rowSize(keys.length)} />
                        </motion.button>
                    ))}
                </div>
            )}
            {level < spec.depth && !quiz && <Grow key={level} label={grow[level]} onClick={() => setLevel(level + 1)} />}
            {quiz && <Ask key={`a${level}`} quiz={quiz} onDone={() => setAsked([...asked, level])} />}
            {writing && <Title>Нажимай на концы веток: запиши все исходы</Title>}
            {pick && <>
                <Title>{pick.q}</Title>
                {pick.answers.length > 1 && <div className="text-lg font-black text-[#8A99A3]">Найдено {got.length} из {pick.answers.length}</div>}
                {complete ? <Note ok>Есть!</Note> : bad.length > 0 && <Note ok={false}><MathText>{pick.why}</MathText></Note>}
            </>}
        </div>
    )
}

// ===== Таблица всех пар =====
export type GridTask =
    | { k: 'cells'; q: string; answers: [number, number][]; why: string }
    | { k: 'cross'; q: string; row: number; col: number }
    | { k: 'value'; quiz: Quiz; cell: [number, number]; v: string }
export type GridSpec = { rows: React.ReactNode[]; cols: React.ReactNode[]; cell: (i: number, j: number) => React.ReactNode; top: string; side: string; sideW?: number }
const at = (i: number, j: number) => `${i}:${j}`

export const GridView = ({ spec, filled, off = [], ok = [], bad = [], values = {}, onRow, onCol, onCell, hot }: {
    spec: GridSpec; filled?: number[]; off?: string[]; ok?: string[]; bad?: string[]; values?: Record<string, string>
    onRow?: (i: number) => void; onCol?: (j: number) => void; onCell?: (i: number, j: number) => void; hot?: (i: number) => boolean
}) => (
    <div className="w-full max-w-[350px] flex flex-col gap-1">
        <div className="text-center text-base font-black uppercase tracking-wide text-[#8A99A3]">{spec.top}</div>
        <div className="grid w-full gap-[3px]" style={{ gridTemplateColumns: `${spec.sideW ?? (spec.cols.length > 3 ? 40 : 84)}px repeat(${spec.cols.length}, minmax(0, 1fr))` }}>
            <span className="flex items-end justify-center text-center text-[12px] font-black uppercase leading-tight text-[#8A99A3]">{spec.side}</span>
            {spec.cols.map((c, j) => <button key={j} type="button" disabled={!onCol} onClick={() => onCol?.(j)} className="flex min-h-[38px] items-center justify-center rounded-md bg-[#2C3A41] px-0.5 text-center text-[17px] font-black leading-tight text-[#F2F7FB]" style={{ boxShadow: onCol ? 'inset 0 0 0 2px #A568F0' : undefined }}>{c}</button>)}
            {spec.rows.map((r, i) => [
                <button key={`h${i}`} type="button" disabled={!onRow} onClick={() => onRow?.(i)} className="flex min-h-[38px] items-center justify-center rounded-md bg-[#2C3A41] px-0.5 text-center text-[17px] font-black leading-tight text-[#F2F7FB]" style={{ boxShadow: onRow && hot?.(i) !== false ? 'inset 0 0 0 2px #A568F0' : undefined }}>{r}</button>,
                ...spec.cols.map((_, j) => {
                    const key = at(i, j)
                    if (filled && !filled.includes(i)) return <span key={key} className="min-h-[38px] rounded-md border border-dashed border-[#2C3A41]" />
                    const good = ok.includes(key), no = bad.includes(key)
                    return (
                        <motion.button key={key} type="button" disabled={!onCell || off.includes(key) || good || no} onClick={() => onCell?.(i, j)}
                            initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: off.includes(key) ? 0.18 : 1, scale: good ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3, delay: good || no ? 0 : j * 0.07 }}
                            className="flex min-h-[38px] flex-col items-center justify-center rounded-md border-2 text-[17px] font-black text-[#F2F7FB]"
                            style={{ borderColor: good ? GREEN : no ? RED : '#3A464E', background: good ? '#A1D15126' : no ? '#DC605B26' : '#1B262C', textDecoration: off.includes(key) ? 'line-through' : undefined }}>
                            {spec.cell(i, j)}
                            {values[key] && <motion.span initial={{ scale: 2 }} animate={{ scale: 1 }} transition={pop} className="text-lg" style={{ color: GREEN }}>{values[key]}</motion.span>}
                        </motion.button>
                    )
                }),
            ])}
        </div>
    </div>
)

export const GridPlay = ({ spec, fill, tasks, onDone }: { spec: GridSpec; fill: string; tasks: GridTask[]; onDone: () => void }) => {
    const [filled, setFilled] = useState<number[]>([])
    const [k, setK] = useState(0)
    const [off, setOff] = useState<string[]>([])
    const [ok, setOk] = useState<string[]>([])
    const [bad, setBad] = useState<string[]>([])
    const [values, setValues] = useState<Record<string, string>>({})
    const [end, setEnd] = useState(false)
    const [hit, setHit] = useState<string[]>([])
    const filling = filled.length < spec.rows.length
    const task = !filling && !end ? tasks[k] : undefined
    const ref = useShow(`${filled.length === spec.rows.length}-${k}-${end}`, end)
    const next = (ms: number) => setTimeout(() => {
        if (k + 1 === tasks.length) { setEnd(true); onDone(); return }
        setK(k + 1); setHit([]); setBad([]); setOk([])
    }, ms)

    const cross = (kind: 'row' | 'col', n: number) => {
        if (task?.k !== 'cross') return
        if (n !== (kind === 'row' ? task.row : task.col)) { wrongFx(); return }
        if (hit.includes(kind)) return
        playJustClick()
        setOff((o) => [...o, ...(kind === 'row' ? spec.cols.map((_, j) => at(n, j)) : spec.rows.map((_, i) => at(i, n)))])
        const h = [...hit, kind]
        setHit(h)
        if (h.length === 2) { showAnswerMeme(true); next(1600) }
    }
    const cell = (i: number, j: number) => {
        if (task?.k !== 'cells' || ok.length === task.answers.length) return
        const key = at(i, j)
        if (!task.answers.some(([a, b]) => a === i && b === j)) { setBad([...bad, key]); wrongFx(); return }
        const g = [...ok, key]
        playJustClick(); setOk(g)
        if (g.length === task.answers.length) { showAnswerMeme(true); next(1400) }
    }
    const total = spec.rows.length * spec.cols.length
    const left = total - new Set(off).size

    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3">
            {/* после вычёркивания подсветка клеток остаётся только на текущем задании; на последнем — до конца */}
            <GridView spec={spec} filled={filled} off={off} ok={ok} bad={bad} values={values} hot={(i) => !filled.includes(i)}
                onRow={filling ? (i) => { if (!filled.includes(i)) { playJustClick(); setFilled([...filled, i]) } } : task?.k === 'cross' ? (i) => cross('row', i) : undefined}
                onCol={task?.k === 'cross' ? (j) => cross('col', j) : undefined}
                onCell={task?.k === 'cells' ? cell : undefined} />
            <Count n={filling ? filled.length * spec.cols.length : left} label={off.length ? 'Осталось исходов:' : 'Исходов:'} />
            {filling && <Title>{fill}</Title>}
            {task?.k === 'cross' && <Title>{task.q}</Title>}
            {task?.k === 'cells' && <>
                <Title>{task.q}</Title>
                {task.answers.length > 1 && <div className="text-lg font-black text-[#8A99A3]">Найдено {ok.length} из {task.answers.length}</div>}
                {ok.length === task.answers.length ? <Note ok>Есть!</Note> : bad.length > 0 && <Note ok={false}><MathText>{task.why}</MathText></Note>}
            </>}
            {task?.k === 'value' && <Ask key={k} quiz={task.quiz} onDone={() => { setValues((v) => ({ ...v, [at(...task.cell)]: task.v })); next(900) }} />}
        </div>
    )
}

// ===== Отрезки значений: ученик нажимает на то, что входит в событие, под клетками остаются цветные полоски =====
export type StripTask = { q: string; tap: number[]; mark: number[]; c: string; tag: string; why: string }
export const StripView = ({ cells, cols, bars = [], ok = [], bad = [], onCell }: { cells: string[]; cols: number; bars?: { mark: number[]; c: string; tag: string }[]; ok?: number[]; bad?: number[]; onCell?: (i: number) => void }) => (
    <div className="w-full max-w-[350px] flex flex-col items-center gap-2">
        <div className="grid w-full gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {cells.map((t, i) => (
                <div key={i} className="flex flex-col gap-[3px]">
                    <motion.button type="button" disabled={!onCell || ok.includes(i) || bad.includes(i)} onClick={() => onCell?.(i)}
                        animate={{ scale: ok.includes(i) ? [1, 1.2, 1] : 1 }}
                        className="flex min-h-[46px] items-center justify-center rounded-lg border-2 border-b-4 px-0.5 text-center text-[18px] font-black leading-tight text-[#F2F7FB]"
                        style={{ borderColor: ok.includes(i) ? GREEN : bad.includes(i) ? RED : '#3A464E', background: ok.includes(i) ? '#A1D15126' : bad.includes(i) ? '#DC605B26' : '#161F23' }}>{t}</motion.button>
                    {bars.map((b) => <motion.span key={b.tag} className="h-[6px] rounded-full" style={{ background: b.mark.includes(i) ? b.c : 'transparent' }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.4, delay: i * 0.03 }} />)}
                </div>
            ))}
        </div>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">{bars.map((b) => <span key={b.tag} className="flex items-center gap-1.5 text-lg font-black text-[#F2F7FB]"><span className="inline-block h-[6px] w-5 rounded-full" style={{ background: b.c }} />{b.tag}</span>)}</div>
    </div>
)
export const StripPlay = ({ cells, cols, tasks, onDone }: { cells: string[]; cols: number; tasks: StripTask[]; onDone: () => void }) => {
    const [k, setK] = useState(0)
    const [ok, setOk] = useState<number[]>([])
    const [bad, setBad] = useState<number[]>([])
    const [bars, setBars] = useState<StripTask[]>([])
    const task = tasks[k]
    const ref = useShow(k, !task)
    const complete = !!task && ok.length === task.tap.length
    const cell = (i: number) => {
        if (!task || complete) return
        if (!task.tap.includes(i)) { setBad([...bad, i]); wrongFx(); return }
        const g = [...ok, i]
        playJustClick(); setOk(g)
        if (g.length < task.tap.length) return
        showAnswerMeme(true); setBars((b) => [...b, task])
        setTimeout(() => {
            setK(k + 1); setOk([]); setBad([])
            if (k + 1 === tasks.length) onDone()
        }, 1700)
    }
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3">
            <StripView cells={cells} cols={cols} bars={bars} ok={ok} bad={bad} onCell={task ? cell : undefined} />
            {task && <>
                <Title>{task.q}</Title>
                {task.tap.length > 1 && <div className="text-lg font-black text-[#8A99A3]">Найдено {ok.length} из {task.tap.length}</div>}
                {!complete && bad.length > 0 && <Note ok={false}><MathText>{task.why}</MathText></Note>}
            </>}
        </div>
    )
}

// ===== готовые ветки =====
export const O: Br = { s: 'О', c: '#E8B23C' }
export const R: Br = { s: 'Р', c: '#C9D3D9' }
export const coinTree = (n: number): TreeSpec => ({ depth: n, kids: () => [O, R] })
export const yesNo = (depth: number, yes: Br, no: Br): TreeSpec => ({ depth, kids: () => [yes, no] })
export const colors = { blue: P.blue, red: '#E8736E', green: P.green, orange: P.orange, grey: '#C9D3D9', purple: P.purple }

// ===== Все исходы кружками: ученик сам выкладывает группы, потом нажимает на подходящие =====
// per — сколько людей (предметов) в одном кружке; block — группу из тысяч показываем одной плашкой.
export type Unit = { name: string; n: number; c: string; per?: number; block?: boolean; quiz?: Quiz; add?: string }
export type UnitPick = { q: string; groups: number[]; why: string }
export const UnitsPlay = ({ groups, picks, note, onDone }: { groups: Unit[]; picks: UnitPick[]; note?: string; onDone: () => void }) => {
    const [shown, setShown] = useState(0)
    const [known, setKnown] = useState<number[]>([])
    const [k, setK] = useState(0)
    const [got, setGot] = useState<string[]>([])
    const [bad, setBad] = useState<number[]>([])
    const [end, setEnd] = useState(false)
    const filling = shown < groups.length
    const next = filling ? groups[shown] : undefined
    const quiz = next?.quiz && !known.includes(shown) ? next.quiz : undefined
    const pick = !filling && !end ? picks[k] : undefined
    const ref = useShow(`${shown}-${known.length}-${k}-${end}`, end)

    const dots = (g: Unit) => (g.block ? 1 : g.n / (g.per ?? 1))
    const all = groups.reduce((a, g) => a + dots(g), 0)
    const size = all <= 30 ? 30 : all <= 60 ? 24 : 18
    // мало подходящих — нажимаем на каждый, много — нажатие берёт всю группу
    const need = pick ? pick.groups.reduce((a, i) => a + dots(groups[i]), 0) : 0
    const oneByOne = need > 1 && need <= 12
    const complete = !!pick && got.length === need
    const total = groups.slice(0, shown).reduce((a, g) => a + g.n, 0)
    const chosen = got.reduce((a, key) => { const g = groups[Number(key.split(':')[0])]; return a + (g.block ? g.n : g.per ?? 1) }, 0)

    const tap = (i: number, j: number) => {
        if (!pick || complete) return
        const key = `${i}:${j}`
        if (!pick.groups.includes(i)) { if (!bad.includes(i)) setBad([...bad, i]); wrongFx(); return }
        if (got.includes(key)) return
        const g = oneByOne ? [...got, key] : pick.groups.flatMap((gi) => Array.from({ length: dots(groups[gi]) }, (_, x) => `${gi}:${x}`))
        playJustClick(); setGot(g)
        if (g.length < need) return
        showAnswerMeme(true)
        setTimeout(() => {
            if (k + 1 === picks.length) { setEnd(true); onDone(); return }
            setK(k + 1); setGot([]); setBad([])
        }, 1600)
    }

    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3">
            {note && <div className="text-lg font-black text-[#8A99A3]">{note}</div>}
            <div className="w-full max-w-[350px] flex flex-col gap-2">
                {groups.slice(0, shown).map((g, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-1.5" style={{ borderColor: '#2C3A41' }}>
                        <span className="text-lg font-black" style={{ color: g.c }}>{g.name}: {g.n}</span>
                        {g.block ? (
                            <motion.button type="button" disabled={!pick} onClick={() => tap(i, 0)} initial={{ scale: 0 }} animate={{ scale: got.includes(`${i}:0`) ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.4 }}
                                className="min-h-[56px] w-full rounded-lg text-lg font-black text-[#10181C]" style={{ background: g.c, boxShadow: got.includes(`${i}:0`) ? '0 0 0 4px #F2F7FB' : undefined, opacity: bad.includes(i) ? 0.3 : 1 }}>{g.n} штук</motion.button>
                        ) : (
                            <div className="flex flex-wrap justify-center gap-[4px]">
                                {Array.from({ length: dots(g) }, (_, j) => {
                                    const on = got.includes(`${i}:${j}`)
                                    return <motion.button key={j} type="button" aria-label={g.name} data-dot={i} disabled={!pick} onClick={() => tap(i, j)}
                                        initial={{ scale: 0 }} animate={{ scale: on ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.35, delay: on || pick ? 0 : j * 0.015 }}
                                        className="rounded-full" style={{ width: size, height: size, background: g.c, boxShadow: on ? '0 0 0 3px #F2F7FB' : undefined, opacity: bad.includes(i) ? 0.3 : 1 }} />
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {shown > 0 && !end && (got.length > 0 ? <Count n={chosen} label="Подходящих:" /> : <Count n={total} label="Всего исходов:" />)}
            {next && (quiz
                ? <Ask key={`a${shown}`} quiz={quiz} onDone={() => setKnown([...known, shown])} />
                : <Grow key={shown} label={next.add ?? `Добавь: ${next.name}`} onClick={() => setShown(shown + 1)} />)}
            {pick && <>
                <Title>{pick.q}</Title>
                {oneByOne && <div className="text-lg font-black text-[#8A99A3]">Найдено {got.length} из {need}</div>}
                {complete ? <Note ok>Есть!</Note> : bad.length > 0 && <Note ok={false}><MathText>{pick.why}</MathText></Note>}
            </>}
        </div>
    )
}
