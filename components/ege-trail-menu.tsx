'use client'

// Меню тренажёра ЕГЭ Математика («дорожка», выбрано на /test-trainer-nav: оформление «как сайдбар», медали справа):
// номера заданий 1–19 на одной линии, по нажатию раскрываются темы тренажёра, по нажатию на тему — её уроки.
// Медаль задания — по доле пройденных уроков всех его тем (nav-sheet-ui.tsx). Раскрытие пружинное: соседние
// строки разъезжаются через layout="position" (только transform).
// Кружок с номером стоит РЯДОМ с кнопкой, а не внутри: при нажатии кнопка сжимается (transform), и всё
// absolute внутри неё начинает считаться от кнопки — кружок прыгал внутрь неё.

import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { ChevronRight, Dumbbell, Lock } from 'lucide-react'
import { medalFor, NavMedal, TinyMedal } from '@/components/nav-sheet-ui'
import { cn } from '@/lib/utils'

export type TrailTopic = {
    id: number
    title: string
    percentage: number
    egeTasks?: number[]
    stages: { id: number; title: string; percentage: number }[]
}

// Задания профильного ЕГЭ (как в таблице ege_tasks)
const TASKS = [
    'Планиметрия', 'Векторы', 'Стереометрия', 'Вероятность', 'Вероятность сложных событий', 'Уравнения',
    'Вычисления и преобразования', 'Производная', 'Прикладные задачи', 'Текстовые задачи', 'Графики функций',
    'Наибольшее и наименьшее значение', 'Уравнения', 'Стереометрия', 'Неравенства', 'Финансовая задача',
    'Планиметрия', 'Параметр', 'Теория чисел',
].map((title, i) => ({ num: i + 1, title, part: i < 12 ? 1 : 2 }))

const PASSED = 50 // урок пройден: то же правило, что на карте тренажёра
const SPRING = { type: 'spring' as const, stiffness: 420, damping: 24, mass: 0.8 }
const BOUNCY = { type: 'spring' as const, stiffness: 460, damping: 17 }
const BAR = { none: '#2E3C43', bronze: '#D08A5C', silver: '#62B8F0', gold: '#F5B324' }

const lessonsWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'урок' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'урока' : 'уроков')
const done = (t: TrailTopic) => t.stages.filter((s) => s.percentage >= PASSED).length
const stat = (topics: TrailTopic[]) => {
    const all = topics.reduce((n, t) => n + t.stages.length, 0)
    const ok = topics.reduce((n, t) => n + done(t), 0)
    // 100 только когда пройдено всё: округление не должно давать золото раньше времени
    return { all, done: ok, pct: all ? (ok === all ? 100 : Math.min(99, Math.round((ok / all) * 100))) : 0 }
}

// ── Путь к медалям: за что какая и сколько осталось ──
const MedalTrack = ({ topics }: { topics: TrailTopic[] }) => {
    const { pct } = stat(topics)
    return (
        <div className="rounded-2xl px-3 py-2" style={{ background: '#111A1F', boxShadow: 'inset 0 0 0 1px #2A373E' }}>
            <div className="relative mx-1 flex h-7 items-center justify-between">
                <span className="absolute inset-x-2 h-1.5 overflow-hidden rounded-full bg-[#253139]">
                    <motion.span className="block h-full w-full origin-left rounded-full" style={{ background: BAR[medalFor(pct)] }}
                        initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={{ ...SPRING, delay: 0.15 }} />
                </span>
                {[1, 50, 100].map((p) => (
                    <motion.span key={p} className={cn('relative rounded-full', pct < p && 'opacity-35 grayscale')} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...BOUNCY, delay: 0.1 + p / 500 }}>
                        <TinyMedal percent={p} size={26} boost />
                    </motion.span>
                ))}
            </div>
        </div>
    )
}

type PanelProps = { topics: TrailTopic[]; lockedIds?: Set<number>; hereId?: number | null; onGo: (topicId: number) => void }

const Panel = ({ topics, lockedIds, hereId, onGo }: PanelProps) => {
    if (!topics.length) return <p className="rounded-2xl bg-white/[0.04] px-3 py-2.5 text-[13px] font-bold text-[#7E8F99]">Тренажёры скоро появятся</p>
    return (
        <div className="flex flex-col gap-2">
            {[null, ...topics].map((t, i) => {
                const locked = !!t && !!lockedIds?.has(t.id)
                return (
                    <motion.div key={t?.id ?? 'medals'} layout="position" initial={{ opacity: 0, y: -18, scale: 0.86 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...BOUNCY, delay: i * 0.06 }} style={{ originX: 0, originY: 0 }}>
                        {!t ? <MedalTrack topics={topics} /> : (
                            <div className={cn('rounded-2xl', 'bg-white/[0.035]', t.id === hereId && 'ring-1 ring-sky-500/50', locked && 'opacity-45')}>
                                <button type="button" disabled={locked} onClick={() => onGo(t.id)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left active:opacity-80">
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[14px] font-extrabold leading-tight text-white">{t.title}</span>
                                        <span className="mt-0.5 block text-[11px] font-bold text-[#7E8F99]">{done(t)} из {t.stages.length} {lessonsWord(t.stages.length)}</span>
                                    </span>
                                    {locked ? <Lock className="h-4 w-4 text-[#7E8F99]" /> : (
                                        <>
                                            <NavMedal percent={stat([t]).pct} size={34} />
                                            <ChevronRight className="h-4 w-4 text-[#7E8F99]" />
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </motion.div>
                )
            })}
        </div>
    )
}

export type ToggleStyle = 'pill' | 'slide' | 'arrows'
const MODES = [['ЕГЭ', false], ['Темы', true]] as const

/** Переключатель вида меню: «ЕГЭ» (дорожка 1–19) сверху / «Темы» (прежний список по темам) снизу. Выбор помнится. Варианты вида — на /test-trainer-nav. */
export const MenuModeToggle = ({ byTopic, onChange, styleName = 'slide' }: { byTopic: boolean; onChange: (byTopic: boolean) => void; styleName?: ToggleStyle }) => {
    if (styleName === 'slide') return (
        <button type="button" role="switch" aria-checked={byTopic} aria-label="Вид меню" onClick={() => onChange(!byTopic)} className="flex shrink-0 items-stretch gap-2 text-[12px] font-extrabold">
            <span className="flex flex-col justify-between py-0.5 text-right">
                <span className={byTopic ? 'text-[#7E8F99]' : 'text-white'}>ЕГЭ</span>
                <span className={byTopic ? 'text-white' : 'text-[#7E8F99]'}>Темы</span>
            </span>
            <span className="relative block h-12 w-6 rounded-full bg-[#0E1518]" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>
                <span className="absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-[#F2F7FB] transition-transform duration-200" style={{ transform: byTopic ? 'translateY(24px)' : 'none' }} />
            </span>
        </button>
    )
    if (styleName === 'arrows') return (
        <button type="button" aria-label="Сменить вид меню" onClick={() => onChange(!byTopic)} className="flex shrink-0 flex-col items-center gap-0.5 rounded-2xl bg-[#0E1518] px-3 py-1 text-[12px] font-extrabold" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>
            <span className={cn('flex items-center gap-1', byTopic ? 'text-[#9AA7B0]' : 'text-white')}><span className={byTopic ? 'opacity-0' : ''}>▲</span>ЕГЭ</span>
            <span className={cn('flex items-center gap-1', byTopic ? 'text-white' : 'text-[#9AA7B0]')}><span className={byTopic ? '' : 'opacity-0'}>▼</span>Темы</span>
        </button>
    )
    return (
        <div role="group" aria-label="Вид меню" className="flex shrink-0 flex-col rounded-2xl bg-[#0E1518] p-0.5 text-[12px] font-extrabold" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>
            {MODES.map(([label, v]) => (
                <button key={label} type="button" aria-pressed={byTopic === v} onClick={() => byTopic !== v && onChange(v)}
                    className={cn('rounded-[14px] px-3 py-1.5 transition-colors', byTopic === v ? 'bg-[#F2F7FB] text-[#151F23]' : 'text-[#9AA7B0]')}>{label}</button>
            ))}
        </div>
    )
}

export const EgeTrailMenu = ({ topics, lockedIds, hereId, onGo, modeToggle, listOverride }: PanelProps & { modeToggle?: React.ReactNode; listOverride?: React.ReactNode }) => {
    const byTask = (num: number) => topics.filter((t) => t.egeTasks?.includes(num))
    // открываем задание той темы, на которой ученик сейчас
    const [open, setOpen] = useState<number | null>(() => topics.find((t) => t.id === hereId)?.egeTasks?.[0] ?? null)
    const scroller = useRef<HTMLDivElement>(null)
    const current = useRef<HTMLDivElement>(null)
    useLayoutEffect(() => {
        const box = scroller.current, row = current.current
        if (box && row) box.scrollTop = Math.max(0, row.offsetTop - 8)
    }, [])
    const [startNum] = useState(open)
    const gold = TASKS.filter((t) => stat(byTask(t.num)).pct === 100).length
    const rest = topics.filter((t) => !t.egeTasks?.length)
    return (
        <>
            <div className="shrink-0 border-b border-[#2A363C] px-4 pb-3 pt-1">
                <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1 pr-2">
                        <div className="flex items-center gap-3">
                            <Dumbbell className="h-6 w-6 shrink-0 text-[#9AA7B0]" />
                            <div className="text-lg font-extrabold leading-tight text-white">Тренажеры</div>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#AEBCC5]"><TinyMedal percent={100} size={18} boost /> {gold} из {TASKS.length}</div>
                    </div>
                    <div className="mt-7 shrink-0">{modeToggle}</div>
                </div>
            </div>
            {listOverride ? <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-3">{listOverride}</div> : <motion.div ref={scroller} layoutScroll className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-10">
                <LayoutGroup>
                    {TASKS.map((task, i) => {
                        const on = open === task.num
                        const list = byTask(task.num)
                        const empty = !list.length
                        const s = stat(list)
                        const newPart = i === 0 || TASKS[i - 1].part !== task.part
                        return (
                            <motion.div key={task.num} ref={task.num === startNum ? current : undefined} layout="position" transition={SPRING} className="relative">
                                {newPart && (
                                    <div className="flex items-center gap-2 pb-2.5 pt-4 text-[11px] font-black uppercase tracking-[0.12em] text-[#7E8F99]">
                                        {task.part === 1 ? 'Первая часть' : 'Вторая часть'}
                                        <span className="h-px flex-1 bg-gradient-to-r from-[#35444C] to-transparent" />
                                    </div>
                                )}
                                <div className="relative pb-2 pl-[60px]">
                                    {TASKS[i + 1]?.part === task.part && <span className="absolute -bottom-1 left-[22.5px] top-[52px] w-[3px] rounded-full" style={{ background: s.pct === 100 ? BAR.gold : '#27343B' }} />}
                                    <motion.button type="button" aria-label={`Задание ${task.num}`} onClick={() => setOpen(on ? null : task.num)}
                                        animate={{ scale: on ? 1.08 : 1 }} whileTap={{ scale: 0.92 }} transition={BOUNCY}
                                        className={cn('absolute left-0 top-1 flex h-12 w-12 items-center justify-center', empty && 'opacity-45')}>
                                        <span className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(#E6EEF3 ${s.pct}%, #253139 0)`, boxShadow: on ? '0 0 18px rgba(200,220,235,0.35)' : '0 4px 0 #0C1215' }} />
                                        <span className="absolute inset-[3.5px] flex items-center justify-center rounded-full text-[17px] font-black"
                                            style={{ background: on ? 'linear-gradient(180deg,#F2F7FB,#C4D2DA)' : 'linear-gradient(180deg,#22303a,#172026)', color: on ? '#10181C' : '#FFFFFF' }}>{task.num}</span>
                                    </motion.button>
                                    <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => setOpen(on ? null : task.num)}
                                        className={cn('flex min-h-[56px] w-full items-center gap-2 rounded-2xl border-2 py-1.5 pl-3 pr-2 text-left', empty && 'opacity-45',
                                            on ? 'border-sky-500/40 bg-sky-500/15' : 'border-transparent hover:bg-[#232F34]')}>
                                        <span className={cn('min-w-0 flex-1 text-[14px] font-extrabold leading-tight', on ? 'text-sky-300' : 'text-white')}>{task.title}</span>
                                        {!empty && <NavMedal percent={s.pct} size={38} />}
                                        <ChevronRight className="h-4 w-4 text-[#7E8F99]" />
                                    </motion.button>
                                    <AnimatePresence initial={false} mode="popLayout">
                                        {on && (
                                            <motion.div key="panel" className="pt-3" style={{ originY: 0 }} exit={{ opacity: 0, scaleY: 0.6, y: -12 }} transition={{ duration: 0.18 }}>
                                                <Panel topics={list} lockedIds={lockedIds} hereId={hereId} onGo={onGo} />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )
                    })}
                    {rest.length > 0 && (
                        <motion.div layout="position" transition={SPRING}>
                            <div className="pb-2.5 pt-4 text-[11px] font-black uppercase tracking-[0.12em] text-[#7E8F99]">Другие темы</div>
                            <Panel topics={rest} lockedIds={lockedIds} hereId={hereId} onGo={onGo} />
                        </motion.div>
                    )}
                </LayoutGroup>
            </motion.div>}
        </>
    )
}
