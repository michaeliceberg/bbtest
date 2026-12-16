'use client'

// Меню тренажёра «Дорожка» (выбрана из первых четырёх вариантов): номера заданий ЕГЭ на одной линии.
// Переключаются оформление и то, как показаны медали. Медали считаются по настоящему правилу (nav-sheet-ui.tsx):
// бронза — начал, серебро — пройдено от половины уроков, золото — всё. Пройденные уроки здесь придуманы.
// Раскрытие пружинное: соседние строки разъезжаются через layout="position" (только transform).

import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { medalFor, navItemStyle, NavMedal, NAV_SHEET_CLASS, TinyMedal } from '@/components/nav-sheet-ui'
import { cn } from '@/lib/utils'

export type NavUnit = { id: number; title: string; lessons: { id: number; title: string }[] }
export type NavTask = { num: number; title: string; part: number; units: NavUnit[] }

type Look = 'tiles' | 'sidebar'
type Medals = 'ring' | 'right' | 'node'

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 24, mass: 0.8 }
const BOUNCY = { type: 'spring' as const, stiffness: 460, damping: 17 }
const COLOR = { none: '#2E3C43', bronze: '#D08A5C', silver: '#62B8F0', gold: '#F5B324' }
const MEDAL_WORD = { none: 'ещё не начато', bronze: 'бронза', silver: 'серебро', gold: 'золото' }

// Придуманный прогресс: доля пройденных уроков по номеру задания
const SHARE: Record<number, number> = { 1: 0.6, 3: 1, 4: 1, 5: 0.67, 6: 0.3, 7: 0.15, 8: 0.6, 9: 0.25, 11: 0.5, 12: 0.4, 13: 0.1, 14: 0.55, 17: 0.2 }
const unitDone = (task: NavTask, u: NavUnit) => Math.round(u.lessons.length * (SHARE[task.num] ?? 0))
const stat = (task: NavTask) => {
    const all = task.units.reduce((s, u) => s + u.lessons.length, 0)
    const done = task.units.reduce((s, u) => s + unitDone(task, u), 0)
    return { all, done, pct: all ? Math.round((done / all) * 100) : 0 }
}
const short = (t: string) => t.replace(/\s*\(развёрнутый ответ\)/, '')
const lessonsWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'урок' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'урока' : 'уроков')

// ── Кружок задания ──
const Node = ({ task, on, medals }: { task: NavTask; on: boolean; medals: Medals }) => {
    const { pct } = stat(task)
    const medal = medalFor(pct)
    const asMedal = medals === 'node' && medal !== 'none'
    const color = medals === 'right' ? '#E6EEF3' : COLOR[medal === 'none' ? 'bronze' : medal]
    const gold = medals === 'ring' && medal === 'gold'
    return (
        <motion.span className="absolute left-0 top-1 flex h-12 w-12 items-center justify-center" animate={{ scale: on ? 1.08 : 1 }} transition={BOUNCY}>
            {asMedal ? (
                <>
                    <NavMedal percent={pct} size={50} />
                    <span className="absolute -bottom-1 -right-1 flex h-[22px] min-w-[22px] items-center justify-center rounded-full border-2 border-[#151F24] px-1 text-[12px] font-black"
                        style={{ background: on ? '#F2F7FB' : '#2C3B43', color: on ? '#10181C' : '#FFFFFF' }}>{task.num}</span>
                </>
            ) : (
                <>
                    <span className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(${color} ${pct}%, #253139 0)`, boxShadow: on ? `0 0 18px ${medals === 'right' ? 'rgba(200,220,235,0.35)' : color + '66'}` : '0 4px 0 #0C1215' }} />
                    <span className="absolute inset-[3.5px] flex items-center justify-center rounded-full text-[17px] font-black"
                        style={{
                            background: gold ? 'linear-gradient(160deg,#FFE08A 0%,#F5B324 55%,#C8860A 100%)' : on ? 'linear-gradient(180deg,#F2F7FB,#C4D2DA)' : 'linear-gradient(180deg,#22303a,#172026)',
                            color: gold || on ? '#10181C' : '#FFFFFF',
                        }}>{task.num}</span>
                    {gold && <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#151F24] bg-white"><Check className="h-2.5 w-2.5" color="#10181C" strokeWidth={5} /></span>}
                </>
            )}
        </motion.span>
    )
}

// ── Путь к медалям: сразу видно, за что какая и сколько осталось ──
const MedalTrack = ({ task }: { task: NavTask }) => {
    const { all, done, pct } = stat(task)
    const half = Math.ceil(all / 2)
    const left = done === 0 ? 1 : done < half ? half - done : all - done
    const next = done === 0 ? 'бронзы' : done < half ? 'серебра' : 'золота'
    return (
        <div className="rounded-2xl px-3 pb-2.5 pt-2" style={{ background: '#111A1F', boxShadow: 'inset 0 0 0 1px #2A373E' }}>
            <div className="relative mx-1 flex h-7 items-center justify-between">
                <span className="absolute inset-x-2 h-1.5 overflow-hidden rounded-full bg-[#253139]">
                    <motion.span className="block h-full w-full origin-left rounded-full" style={{ background: COLOR[medalFor(pct)] }}
                        initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={{ ...SPRING, delay: 0.15 }} />
                </span>
                {[1, 50, 100].map((p) => (
                    <motion.span key={p} className={cn('relative rounded-full', pct < p && 'opacity-35 grayscale')} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...BOUNCY, delay: 0.1 + p / 500 }}>
                        <TinyMedal percent={p} size={26} boost />
                    </motion.span>
                ))}
            </div>
            <div className="mt-1.5 text-center text-[12px] font-bold text-[#AEBCC5]">
                {done === all ? 'Золото твоё: пройдены все уроки' : `Ещё ${left} ${lessonsWord(left)} до ${next}`}
            </div>
        </div>
    )
}

const Panel = ({ task, look, medals }: { task: NavTask; look: Look; medals: Medals }) => {
    const [open, setOpen] = useState<number | null>(null)
    const items = task.units.length ? [null, ...task.units] : []
    if (!task.units.length) return <p className="rounded-2xl bg-white/[0.04] px-3 py-2.5 text-[13px] font-bold text-[#7E8F99]">Тренажёры скоро появятся</p>
    return (
        <div className="flex flex-col gap-2">
            {items.map((u, i) => (
                <motion.div key={u?.id ?? 'medals'} layout="position" initial={{ opacity: 0, y: -18, scale: 0.86 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...BOUNCY, delay: i * 0.06 }} style={{ originX: 0, originY: 0 }}>
                    {u === null ? <MedalTrack task={task} /> : (
                        <div className="rounded-2xl" style={look === 'tiles' ? navItemStyle(open === u.id) : { background: open === u.id ? 'rgba(14,165,233,0.12)' : 'rgba(255,255,255,0.035)' }}>
                            <button type="button" onClick={() => setOpen(open === u.id ? null : u.id)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[14px] font-extrabold leading-tight text-white">{u.title}</span>
                                    <span className="mt-0.5 block text-[11px] font-bold text-[#7E8F99]">{unitDone(task, u)} из {u.lessons.length} {lessonsWord(u.lessons.length)}</span>
                                </span>
                                {medals !== 'ring' && <NavMedal percent={Math.round((unitDone(task, u) / Math.max(1, u.lessons.length)) * 100)} size={34} />}
                                <motion.span animate={{ rotate: open === u.id ? 180 : 0 }} transition={BOUNCY}><ChevronDown className="h-4 w-4 text-[#7E8F99]" /></motion.span>
                            </button>
                            {open === u.id && (
                                <ol className="flex flex-col gap-1.5 px-3 pb-3">
                                    {u.lessons.map((l, j) => {
                                        const passed = j < unitDone(task, u)
                                        return (
                                            <motion.li key={l.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: j * 0.035 }}
                                                className={cn('flex items-start gap-2 text-[13px] font-semibold leading-snug', passed ? 'text-white' : 'text-[#93A3AD]')}>
                                                <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black" style={{ background: passed ? '#A1D151' : '#253139', color: passed ? '#10181C' : '#93A3AD' }}>
                                                    {passed ? <Check className="h-2.5 w-2.5" strokeWidth={5} /> : j + 1}
                                                </span>
                                                {l.title}
                                            </motion.li>
                                        )
                                    })}
                                </ol>
                            )}
                        </div>
                    )}
                </motion.div>
            ))}
        </div>
    )
}

const Trail = ({ tasks, look, medals }: { tasks: NavTask[]; look: Look; medals: Medals }) => {
    const [open, setOpen] = useState<number | null>(null)
    return (
        <LayoutGroup>
            {tasks.map((t, i) => {
                const on = open === t.num, last = i === tasks.length - 1, empty = !t.units.length
                const s = stat(t)
                const newPart = i === 0 || tasks[i - 1].part !== t.part
                return (
                    <motion.div key={t.num} layout="position" transition={SPRING} className="relative">
                        {newPart && (
                            <div className="flex items-center gap-2 pb-2.5 pt-4 text-[11px] font-black uppercase tracking-[0.12em] text-[#7E8F99]">
                                {t.part === 1 ? 'Первая часть' : 'Вторая часть'}
                                <span className="h-px flex-1 bg-gradient-to-r from-[#35444C] to-transparent" />
                            </div>
                        )}
                        <div className="relative pb-2 pl-[60px]">
                            {!last && tasks[i + 1].part === t.part && <span className="absolute -bottom-1 left-[22.5px] top-[52px] w-[3px] rounded-full" style={{ background: s.pct === 100 ? COLOR.gold : '#27343B' }} />}
                            <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => setOpen(on ? null : t.num)}
                                className={cn('flex min-h-[56px] w-full items-center gap-2 rounded-2xl py-1.5 pl-3 pr-2 text-left', empty && 'opacity-45',
                                    look === 'sidebar' && 'border-2', look === 'sidebar' && (on ? 'border-sky-500/40 bg-sky-500/15' : 'border-transparent hover:bg-[#232F34]'))}
                                style={look === 'tiles' ? navItemStyle(on, empty) : undefined}>
                                <Node task={t} on={on} medals={medals} />
                                <span className={cn('min-w-0 flex-1 text-[14px] font-extrabold leading-tight', look === 'sidebar' && on ? 'text-sky-300' : 'text-white')}>{short(t.title)}</span>
                                {medals === 'right' && !empty && <NavMedal percent={s.pct} size={38} />}
                                <motion.span animate={{ rotate: on ? 180 : 0 }} transition={BOUNCY}><ChevronDown className="h-4 w-4 text-[#7E8F99]" /></motion.span>
                            </motion.button>
                            <AnimatePresence initial={false} mode="popLayout">
                                {on && (
                                    <motion.div key="panel" className="pt-3" style={{ originY: 0 }} exit={{ opacity: 0, scaleY: 0.6, y: -12 }} transition={{ duration: 0.18 }}>
                                        <Panel task={t} look={look} medals={medals} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )
            })}
        </LayoutGroup>
    )
}

const LOOKS: { id: Look; name: string }[] = [{ id: 'tiles', name: 'Плитки' }, { id: 'sidebar', name: 'Как сайдбар' }]
const MEDAL_MODES: { id: Medals; name: string }[] = [{ id: 'ring', name: 'А. Кольцо-медаль' }, { id: 'node', name: 'Б. Медаль вместо круга' }, { id: 'right', name: 'В. Медали справа' }]

const Switch = <T extends string>({ items, value, onPick }: { items: { id: T; name: string }[]; value: T; onPick: (id: T) => void }) => (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((x) => (
            <button key={x.id} type="button" onClick={() => onPick(x.id)} className="rounded-lg border-2 px-1 py-1 text-[11px] font-black leading-tight text-white"
                style={{ borderColor: value === x.id ? '#53ADEF' : '#2E3C43', background: value === x.id ? 'rgba(83,173,239,0.18)' : 'transparent' }}>{x.name}</button>
        ))}
    </div>
)

export const Variants = ({ tasks }: { tasks: NavTask[] }) => {
    const [look, setLook] = useState<Look>('tiles')
    const [medals, setMedals] = useState<Medals>('ring')
    const withUnits = tasks.filter((t) => t.units.length)
    const gold = withUnits.filter((t) => stat(t).pct === 100).length
    return (
        <div className="flex h-[100dvh] flex-col bg-[#0B1114]">
            <div className="flex w-full shrink-0 flex-col gap-1.5 p-2 sm:mx-auto sm:w-[420px]">
                <Switch items={LOOKS} value={look} onPick={setLook} />
                <Switch items={MEDAL_MODES} value={medals} onPick={setMedals} />
            </div>
            <aside className={cn('flex min-h-0 w-[320px] max-w-[88vw] flex-1 flex-col border-r-2 sm:mx-auto sm:border-x-2', look === 'tiles' ? NAV_SHEET_CLASS.replace(/w-\S+|sm:\S+|z-\S+|overflow-\S+/g, '') : 'border-[#2A363C] bg-[#151F23]')}>
                <div className="shrink-0 border-b border-[#2A363C] px-4 pb-3 pt-3">
                    <div className="text-lg font-extrabold text-white">Задания ЕГЭ</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[12px] font-bold text-[#AEBCC5]">
                        <TinyMedal percent={100} size={18} boost /> Золото: {gold} из {tasks.length}
                    </div>
                </div>
                <motion.div key={`${look}-${medals}`} layoutScroll className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-10"><Trail tasks={tasks} look={look} medals={medals} /></motion.div>
            </aside>
        </div>
    )
}
