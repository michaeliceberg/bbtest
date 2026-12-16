'use client'

import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export type NavUnit = { id: number; title: string; lessons: { id: number; title: string }[] }
export type NavTask = { num: number; title: string; part: number; units: NavUnit[] }

const PURPLE = '#C385F7', GREEN = '#A1D151', GOLD = '#F2C35B', DARK = '#10181C'

// «ЕГЭ 13 — Уравнения (развёрнутый ответ)»: хвост в скобках в меню лишний, часть 2 видна и так
const short = (t: string) => t.replace(/\s*\(развёрнутый ответ\)/, '')
// Придуманный прогресс: одинаковый при каждом заходе
const pct = (id: number) => [0, 0, 100, 40, 0, 75, 0, 20][id % 8]
const taskPct = (t: NavTask) => (t.units.length ? Math.round(t.units.reduce((s, u) => s + pct(u.id), 0) / t.units.length) : 0)

const Percent = ({ value }: { value: number }) => value === 100
    ? <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: GREEN }}><Check className="h-4 w-4" color={DARK} strokeWidth={4} /></span>
    : value > 0 ? <span className="shrink-0 text-xs font-black" style={{ color: GOLD }}>{value}%</span> : null

const Bar = ({ value }: { value: number }) => (
    <span className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-[#2B3941]">
        <span className="block h-full rounded-full" style={{ width: `${value}%`, background: value === 100 ? GREEN : GOLD }} />
    </span>
)

// Тренажёры задания: темы, по нажатию — уроки темы
const Units = ({ task }: { task: NavTask }) => {
    const [open, setOpen] = useState<number | null>(task.units.length === 1 ? task.units[0].id : null)
    if (!task.units.length) return <p className="rounded-xl bg-white/[0.03] px-3 py-2 text-sm font-bold text-[#72838D]">Тренажёры скоро появятся</p>
    return (
        <div className="flex flex-col gap-1.5">
            {task.units.map((u) => (
                <div key={u.id} className="rounded-xl bg-white/[0.04]">
                    <button type="button" onClick={() => setOpen(open === u.id ? null : u.id)} className="flex w-full items-center gap-2 px-3 py-2 text-left">
                        <span className="min-w-0 flex-1 text-[14px] font-extrabold leading-tight text-[#E4ECF1]">{u.title}</span>
                        <Percent value={pct(u.id)} />
                        <ChevronDown className={cn('h-4 w-4 shrink-0 text-[#72838D] transition-transform', open === u.id && 'rotate-180')} />
                    </button>
                    {open === u.id && (
                        <ol className="flex flex-col gap-1 px-3 pb-2">
                            {u.lessons.map((l, i) => (
                                <li key={l.id} className="flex gap-2 text-[13px] font-semibold leading-snug text-[#B9C6CD]">
                                    <span className="w-4 shrink-0 text-right text-[#72838D]">{i + 1}</span>{l.title}
                                </li>
                            ))}
                        </ol>
                    )}
                </div>
            ))}
        </div>
    )
}

const Head = ({ part }: { part: number }) => (
    <div className="px-1 pb-1 pt-3 text-[11px] font-black uppercase tracking-widest text-[#72838D]">{part === 1 ? 'Первая часть' : 'Вторая часть'}</div>
)

// ── 1. Строки-гармошка: номер, название, открывается вниз ──
const Rows = ({ tasks }: { tasks: NavTask[] }) => {
    const [open, setOpen] = useState<number | null>(12)
    return (
        <div className="flex flex-col gap-1.5">
            {tasks.map((t, i) => {
                const on = open === t.num, empty = !t.units.length
                return (
                    <div key={t.num}>
                        {(i === 0 || tasks[i - 1].part !== t.part) && <Head part={t.part} />}
                        <button type="button" onClick={() => setOpen(on ? null : t.num)}
                            className={cn('flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left', on ? 'bg-[#2A3840]' : 'hover:bg-white/[0.04]', empty && 'opacity-45')}>
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-black" style={{ background: on ? PURPLE : '#232F36', color: on ? DARK : '#FFFFFF' }}>{t.num}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[14px] font-extrabold leading-tight text-white">{short(t.title)}</span>
                                {!empty && <Bar value={taskPct(t)} />}
                            </span>
                            <ChevronDown className={cn('h-4 w-4 shrink-0 text-[#72838D] transition-transform', on && 'rotate-180')} />
                        </button>
                        {on && <div className="py-1.5 pl-12"><Units task={t} /></div>}
                    </div>
                )
            })}
        </div>
    )
}

// ── 2. Сетка номеров: все 19 видны сразу, тренажёры открываются под рядом ──
const Grid = ({ tasks }: { tasks: NavTask[] }) => {
    const [open, setOpen] = useState(12)
    const current = tasks.find((t) => t.num === open)
    return (
        <>
            {[1, 2].map((part) => (
                <div key={part}>
                    <Head part={part} />
                    <div className="grid grid-cols-4 gap-2">
                        {tasks.filter((t) => t.part === part).map((t) => {
                            const on = open === t.num, done = taskPct(t)
                            return (
                                <button key={t.num} type="button" onClick={() => setOpen(t.num)}
                                    className={cn('flex h-14 flex-col items-center justify-center rounded-xl border-2 border-b-4 px-2', !t.units.length && 'opacity-40')}
                                    style={{ borderColor: on ? PURPLE : '#3A464E', background: on ? '#2D2540' : '#1C262C' }}>
                                    <span className="text-xl font-black leading-none" style={{ color: done === 100 ? GREEN : '#FFFFFF' }}>{t.num}</span>
                                    {t.units.length > 0 && <span className="w-full max-w-[40px]"><Bar value={done} /></span>}
                                </button>
                            )
                        })}
                    </div>
                </div>
            ))}
            {current && (
                <div className="sticky bottom-0 mt-3 rounded-2xl border-2 p-3" style={{ borderColor: PURPLE, background: '#182228' }}>
                    <div className="mb-2 text-[15px] font-black leading-tight text-white">№{current.num}. {short(current.title)}</div>
                    <div className="max-h-[260px] overflow-y-auto"><Units key={current.num} task={current} /></div>
                </div>
            )}
        </>
    )
}

// ── 3. Две колонки: слева лента номеров, справа тренажёры выбранного ──
const Rail = ({ tasks }: { tasks: NavTask[] }) => {
    const [open, setOpen] = useState(12)
    const current = tasks.find((t) => t.num === open)!
    return (
        <div className="flex h-full min-h-0 gap-3">
            <div className="flex w-12 shrink-0 flex-col gap-1.5 overflow-y-auto pb-4">
                {tasks.map((t, i) => (
                    <div key={t.num} className="flex flex-col gap-1.5">
                        {i > 0 && tasks[i - 1].part !== t.part && <span className="my-1 block h-[2px] rounded-full bg-[#3A464E]" />}
                        <button type="button" onClick={() => setOpen(t.num)} aria-label={`Задание ${t.num}`}
                            className={cn('relative flex h-11 w-full shrink-0 items-center justify-center rounded-xl text-lg font-black', !t.units.length && 'opacity-40')}
                            style={{ background: open === t.num ? PURPLE : '#232F36', color: open === t.num ? DARK : '#FFFFFF' }}>
                            {t.num}
                            {taskPct(t) === 100 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#151F24]" style={{ background: GREEN }} />}
                        </button>
                    </div>
                ))}
            </div>
            <div className="min-w-0 flex-1 overflow-y-auto pb-4">
                <div className="text-[11px] font-black uppercase tracking-widest" style={{ color: PURPLE }}>Задание {current.num}</div>
                <div className="mb-1 text-lg font-black leading-tight text-white">{short(current.title)}</div>
                {current.units.length > 0 && <div className="mb-3"><Bar value={taskPct(current)} /></div>}
                <Units key={current.num} task={current} />
            </div>
        </div>
    )
}

// ── 4. Дорожка: номера в кружках на одной линии, кружок заполняется по мере прохождения ──
const Path = ({ tasks }: { tasks: NavTask[] }) => {
    const [open, setOpen] = useState<number | null>(12)
    return (
        <div>
            {tasks.map((t, i) => {
                const on = open === t.num, done = taskPct(t), last = i === tasks.length - 1
                return (
                    <div key={t.num}>
                        {(i === 0 || tasks[i - 1].part !== t.part) && <Head part={t.part} />}
                        <div className="relative pb-2 pl-14">
                            {!last && <span className="absolute bottom-0 left-[21px] top-10 w-[3px] rounded-full bg-[#2B3941]" />}
                            <button type="button" onClick={() => setOpen(on ? null : t.num)} className={cn('flex min-h-[44px] w-full items-center text-left', !t.units.length && 'opacity-45')}>
                                <span className="absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full p-[3px]"
                                    style={{ background: `conic-gradient(${done === 100 ? GREEN : GOLD} ${done}%, #2B3941 0)` }}>
                                    <span className="flex h-full w-full items-center justify-center rounded-full text-base font-black" style={{ background: on ? PURPLE : '#151F24', color: on ? DARK : '#FFFFFF' }}>{t.num}</span>
                                </span>
                                <span className="text-[14px] font-extrabold leading-tight text-white">{short(t.title)}</span>
                            </button>
                            {on && <div className="pt-1.5"><Units task={t} /></div>}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

const VARIANTS = [
    { name: 'Строки', Body: Rows },
    { name: 'Сетка', Body: Grid },
    { name: 'Две колонки', Body: Rail },
    { name: 'Дорожка', Body: Path },
]

export const Variants = ({ tasks }: { tasks: NavTask[] }) => {
    const [v, setV] = useState(0)
    const { Body } = VARIANTS[v]
    return (
        <div className="flex h-[100dvh] flex-col bg-[#0B1114]">
            <div className="grid shrink-0 grid-cols-4 gap-1.5 p-2 sm:mx-auto sm:w-[420px]">
                {VARIANTS.map((x, i) => (
                    <button key={x.name} type="button" onClick={() => setV(i)} className="rounded-lg border-2 px-1 py-1.5 text-[12px] font-black leading-tight text-white"
                        style={{ borderColor: v === i ? PURPLE : '#3A464E', background: v === i ? '#2D2540' : 'transparent' }}>{i + 1}. {x.name}</button>
                ))}
            </div>
            {/* панель той же ширины, что выезжающее меню тренажёра */}
            <aside className="flex min-h-0 w-[320px] max-w-[88vw] flex-1 flex-col border-r-2 border-[#2B3941] bg-[#151F24] sm:mx-auto sm:border-x-2">
                <div className="shrink-0 px-4 pb-2 pt-3 text-lg font-extrabold text-white">Задания ЕГЭ</div>
                <div key={v} className={cn('min-h-0 flex-1 px-3 pb-6', Body === Rail ? 'overflow-hidden' : 'overflow-y-auto')}><Body tasks={tasks} /></div>
            </aside>
        </div>
    )
}
