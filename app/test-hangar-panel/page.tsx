'use client'
// Тестовая страница: плашка, которая открывается при нажатии на номер задания в ангаре (выбирает пользователь).
// Данные выдуманные, без входа. Что показываем: сколько сделано в тренажёрах, потом путь в задачник.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Check, Dumbbell, Lock, Wrench, X } from 'lucide-react'
import { SHORT } from '@/components/ege-ruler'

type St = { id: string; title: string; trainers: [number, number]; tasks: [number, number] }
const STATES: St[] = [
    { id: 's0', title: 'Тренажёр не начат', trainers: [0, 18], tasks: [0, 25] },
    { id: 's1', title: 'Тренажёр идёт', trainers: [7, 18], tasks: [0, 25] },
    { id: 's2', title: 'Тренажёр пройден, задачи начаты', trainers: [18, 18], tasks: [9, 25] },
    { id: 's3', title: 'Всё готово', trainers: [18, 18], tasks: [25, 25] },
]
const PLACES = [
    { id: 'bottom', title: 'Снизу, как сейчас' },
    { id: 'center', title: 'По центру, крупно' },
    { id: 'top', title: 'Сверху, выдвинуто выше' },
] as const
type Place = (typeof PLACES)[number]['id']

const BTN = 'flex w-full items-center justify-center gap-2 rounded-xl border-b-4 px-3 py-3 text-[15px] font-black leading-tight active:border-b-0'
const GREEN = { background: '#78C93C', borderBottomColor: '#60A12F', color: '#16240C' }
const BLUE = { background: '#53ADEF', borderBottomColor: '#3A85BC', color: '#0F171B' }
const GOLDB = { background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', borderBottomColor: '#B8862E', color: '#3A2A08' }
const DIS = { background: '#1B252A', borderBottomColor: '#1B252A', color: '#6B7A83' }

const Num = ({ n }: { n: number }) => (
    <span className="flex h-9 min-w-9 items-center justify-center rounded-[9px] px-1.5 text-lg font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 3px 0 #B8862E' }}>{n}</span>
)
const Head = ({ n }: { n: number }) => (
    <div className="flex items-center gap-3">
        <Num n={n} />
        <div className="min-w-0 flex-1">
            <p className="text-lg font-black leading-tight text-[#F2F7FB]">{SHORT[n]}</p>
            <p className="text-xs font-bold text-[#8596A0]">Задание {n}</p>
        </div>
        <X className="h-5 w-5 text-[#9AA7B0]" />
    </div>
)

// сегментная полоска: заполняется масштабом (transform), без анимации ширины
const Bar = ({ p, color = '#78C93C' }: { p: number; color?: string }) => (
    <span className="block h-2.5 w-full overflow-hidden rounded-full bg-[#0A1013]">
        <motion.span className="block h-full origin-left rounded-full" style={{ background: color }} initial={{ scaleX: 0 }} animate={{ scaleX: p }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} />
    </span>
)
const Ring = ({ p, size = 92, color, children }: { p: number; size?: number; color: string; children: React.ReactNode }) => {
    const r = size / 2 - 7
    return (
        <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#0A1013" strokeWidth={9} />
                <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(0.001, p) }} transition={{ duration: 0.9, ease: 'easeOut' }} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">{children}</span>
        </span>
    )
}

type Ctx = { n: number; st: St }
const tOk = (st: St) => st.trainers[0] >= st.trainers[1]
const tasksOk = (st: St) => st.tasks[0] >= st.tasks[1]

// V1: два шага карточками
function V1({ n, st }: Ctx) {
    const [td, tt] = st.trainers, [kd, kt] = st.tasks
    const ok = tOk(st)
    return (
        <div className="flex flex-col gap-3">
            <Head n={n} />
            <div className="flex flex-col gap-1.5">
                <div className={`rounded-2xl border-2 p-3 ${ok ? 'border-[#3D8A55] bg-[#163322]/60' : 'border-[#F2C35B] bg-[#2A2410]/70'}`}>
                    <div className="mb-2 flex items-center gap-2">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-black ${ok ? 'bg-[#3D8A55] text-white' : 'bg-[#F2C35B] text-[#3A2A08]'}`}>{ok ? <Check className="h-4 w-4" strokeWidth={3.5} /> : 1}</span>
                        <span className="flex-1 text-base font-black text-[#F2F7FB]">Тренажёры</span>
                        <span className="text-lg font-black text-[#F2F7FB]">{td}<span className="text-[#8596A0]">/{tt}</span></span>
                    </div>
                    <Bar p={td / tt} />
                    <div className="mt-3"><button className={BTN} style={GREEN}><Dumbbell className="h-5 w-5" />{ok ? 'Повторить' : td > 0 ? 'Продолжить тренажёр' : 'Начать тренажёр'}</button></div>
                </div>
                <div className="flex justify-center text-[#5C6B73]"><ArrowRight className="h-5 w-5 rotate-90" /></div>
                <div className={`rounded-2xl border-2 p-3 ${!ok ? 'border-[#2A363C] bg-[#0F171B]/70' : tasksOk(st) ? 'border-[#3D8A55] bg-[#163322]/60' : 'border-[#53ADEF] bg-[#10202B]/70'}`}>
                    <div className="mb-2 flex items-center gap-2">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-black ${tasksOk(st) ? 'bg-[#3D8A55] text-white' : 'bg-[#26333B] text-[#C9D3D9]'}`}>{tasksOk(st) ? <Check className="h-4 w-4" strokeWidth={3.5} /> : 2}</span>
                        <span className="flex-1 text-base font-black text-[#F2F7FB]">Задачи</span>
                        <span className="text-lg font-black text-[#F2F7FB]">{kd}<span className="text-[#8596A0]">/{kt}</span></span>
                    </div>
                    <Bar p={kd / kt} color="#53ADEF" />
                    <div className="mt-3"><button className={BTN} style={ok ? BLUE : DIS}>{ok ? <BookOpen className="h-5 w-5" /> : <Lock className="h-4 w-4" />}{ok ? 'Открыть задачник' : 'Сначала тренажёр'}</button></div>
                </div>
            </div>
        </div>
    )
}

// V2: вертикальная дорожка с точками
function V2({ n, st }: Ctx) {
    const [td, tt] = st.trainers, [kd, kt] = st.tasks
    const ok = tOk(st), done = ok && tasksOk(st)
    const fill = done ? 1 : ok ? 0.5 + 0.5 * (kd / kt) : 0.5 * (td / tt)
    const Node = ({ i, on, fin }: { i: number; on: boolean; fin: boolean }) => (
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
            {on && !fin && <motion.span className="absolute inset-0 rounded-full bg-[#F2C35B]" animate={{ opacity: [0.5, 0], scale: [1, 1.6] }} transition={{ duration: 1.6, repeat: Infinity }} />}
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-black ${fin ? 'border-[#3D8A55] bg-[#3D8A55] text-white' : on ? 'border-[#F2C35B] bg-[#2A2410] text-[#F2C35B]' : 'border-[#2A363C] bg-[#0F171B] text-[#6B7A83]'}`}>{fin ? <Check className="h-4 w-4" strokeWidth={3.5} /> : i}</span>
        </span>
    )
    return (
        <div className="flex flex-col gap-3">
            <Head n={n} />
            <div className="relative flex flex-col gap-5 pl-1">
                <span className="absolute left-[16px] top-4 bottom-4 w-1 overflow-hidden rounded-full bg-[#0A1013]">
                    <motion.span className="block h-full origin-top rounded-full bg-[#78C93C]" initial={{ scaleY: 0 }} animate={{ scaleY: fill }} transition={{ duration: 0.9, ease: 'easeOut' }} />
                </span>
                <div className="relative flex items-center gap-3">
                    <Node i={1} on={!ok} fin={ok} />
                    <div className="min-w-0 flex-1"><p className="text-base font-black text-[#F2F7FB]">Тренажёры</p><p className="text-sm font-bold text-[#8596A0]">пройдено {td} из {tt} уроков</p></div>
                </div>
                <div className="relative flex items-center gap-3">
                    <Node i={2} on={ok && !tasksOk(st)} fin={tasksOk(st)} />
                    <div className="min-w-0 flex-1"><p className="text-base font-black text-[#F2F7FB]">Задачи</p><p className="text-sm font-bold text-[#8596A0]">{ok ? `решено ${kd} из ${kt}` : 'откроются после тренажёра'}</p></div>
                </div>
                <div className="relative flex items-center gap-3">
                    <Node i={3} on={false} fin={done} />
                    <div className="min-w-0 flex-1"><p className="text-base font-black text-[#F2F7FB]">Предмет починен</p><p className="text-sm font-bold text-[#8596A0]">{done ? 'золото твоё' : 'после задач'}</p></div>
                </div>
            </div>
            <button className={BTN} style={!ok ? GREEN : tasksOk(st) ? GOLDB : BLUE}>
                {!ok ? <><Dumbbell className="h-5 w-5" />{td > 0 ? 'Продолжить тренажёр' : 'Начать тренажёр'}</> : tasksOk(st) ? <><Wrench className="h-5 w-5" />Забрать золото</> : <><BookOpen className="h-5 w-5" />Перейти к задачам</>}
            </button>
        </div>
    )
}

// V3: два кольца
function V3({ n, st }: Ctx) {
    const [td, tt] = st.trainers, [kd, kt] = st.tasks
    const ok = tOk(st)
    return (
        <div className="flex flex-col gap-4">
            <Head n={n} />
            <div className="flex items-start justify-center gap-2">
                <div className="flex flex-1 flex-col items-center gap-2">
                    <Ring p={td / tt} color="#78C93C"><span className="text-xl font-black text-[#F2F7FB]">{td}/{tt}</span></Ring>
                    <span className="text-sm font-black text-[#C9D3D9]">Тренажёры</span>
                    <button className={BTN} style={GREEN}><Dumbbell className="h-4 w-4" />{ok ? 'Повторить' : 'Пройти'}</button>
                </div>
                <ArrowRight className="mt-8 h-6 w-6 shrink-0 text-[#5C6B73]" />
                <div className="flex flex-1 flex-col items-center gap-2">
                    <Ring p={kd / kt} color="#53ADEF"><span className="text-xl font-black text-[#F2F7FB]">{kd}/{kt}</span></Ring>
                    <span className="text-sm font-black text-[#C9D3D9]">Задачи</span>
                    <button className={BTN} style={ok ? BLUE : DIS}>{ok ? <BookOpen className="h-4 w-4" /> : <Lock className="h-4 w-4" />}{ok ? 'В задачник' : 'Закрыто'}</button>
                </div>
            </div>
        </div>
    )
}

// V4: путь с гаечным ключом и одна главная кнопка
function V4({ n, st }: Ctx) {
    const [td, tt] = st.trainers, [kd, kt] = st.tasks
    const ok = tOk(st), done = ok && tasksOk(st)
    const pos = done ? 1 : ok ? 0.5 + 0.5 * (kd / kt) : 0.5 * (td / tt) // 0..1 вдоль дорожки
    return (
        <div className="flex flex-col gap-4">
            <Head n={n} />
            <div>
                <div className="relative mx-2 mt-2 h-3 rounded-full bg-[#0A1013]">
                    <motion.span className="absolute inset-y-0 left-0 right-0 origin-left rounded-full bg-[linear-gradient(90deg,#78C93C,#53ADEF)]" initial={{ scaleX: 0 }} animate={{ scaleX: pos }} transition={{ duration: 0.9, ease: 'easeOut' }} />
                    {[0, 0.5, 1].map((x) => <span key={x} className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${pos >= x - 0.001 ? 'border-[#F1FFE4] bg-[#78C93C]' : 'border-[#2A363C] bg-[#0F171B]'}`} style={{ left: `${x * 100}%` }} />)}
                    <motion.span className="absolute top-1/2 -mt-[18px] -ml-[14px] flex h-7 w-7 items-center justify-center rounded-full bg-[#F2C35B] text-[#3A2A08]" initial={{ left: '0%' }} animate={{ left: `${pos * 100}%` }} transition={{ type: 'spring', stiffness: 70, damping: 14 }}>
                        <Wrench className="h-4 w-4" />
                    </motion.span>
                </div>
                <div className="mt-3 flex justify-between px-0 text-xs font-black text-[#8596A0]">
                    <span>Старт</span><span className={ok ? 'text-[#9EE8B0]' : ''}>Тренажёры {td}/{tt}</span><span className={tasksOk(st) ? 'text-[#9EE8B0]' : ''}>Задачи {kd}/{kt}</span>
                </div>
            </div>
            <button className={BTN} style={!ok ? GREEN : tasksOk(st) ? GOLDB : BLUE}>
                {!ok ? <><Dumbbell className="h-5 w-5" />{td > 0 ? 'Продолжить тренажёр' : 'Начать тренажёр'}</> : tasksOk(st) ? <><Wrench className="h-5 w-5" />Забрать золото</> : <><BookOpen className="h-5 w-5" />К задачам по теме</>}
            </button>
            <p className="text-center text-xs font-bold text-[#8596A0]">{ok ? <>Ещё есть <span className="text-[#9EE8B0]">тренажёры</span> для повтора</> : <>Задачи откроются после тренажёра</>}</p>
        </div>
    )
}

const VARS = [
    { id: 'V1', title: '1. Два шага карточками', note: 'тренажёр, потом задачи; у каждой полоска и кнопка', C: V1 },
    { id: 'V2', title: '2. Дорожка с точками', note: 'линия заполняется, текущая точка мигает, одна кнопка', C: V2 },
    { id: 'V3', title: '3. Два кольца', note: 'кольца прогресса, стрелка между ними', C: V3 },
    { id: 'V4', title: '4. Путь с ключом и одна кнопка', note: 'ключ едет по дорожке; главное действие одно', C: V4 },
] as const

function Frame({ place, children }: { place: Place; children: React.ReactNode }) {
    const pos = place === 'bottom' ? 'items-end' : place === 'center' ? 'items-center' : 'items-start'
    return (
        <div className={`relative flex h-[640px] w-[375px] justify-center overflow-hidden rounded-2xl border-2 border-[#2A363C] bg-[#0F171B] p-2 ${pos}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hangar/bg.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-50" />
            <div className={`relative w-full rounded-2xl border-2 border-[#4A3A14] bg-[#151F23] shadow-xl ${place === 'center' ? 'p-5' : 'p-3.5'}`} style={{ animation: 'hangar-pop .35s ease-out' }}>
                {children}
            </div>
        </div>
    )
}

export default function TestHangarPanelPage() {
    const [si, setSi] = useState(1)
    const [place, setPlace] = useState<Place>('center')
    const [n, setN] = useState(10)
    const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-sm font-black ${on ? 'bg-[#F2C35B] text-[#3A2A08]' : 'bg-[#1F2B31] text-[#C9D3D9]'}`
    return (
        <div className="min-h-screen bg-[#0E1518] p-6 text-white">
            <style>{`@keyframes hangar-pop{0%{transform:scale(.92);opacity:0}100%{transform:scale(1);opacity:1}}`}</style>
            <h1 className="mb-1 text-2xl font-black">Ангар: плашка при нажатии на номер</h1>
            <p className="mb-4 text-sm text-[#9FB0BA]">Что видит ученик: сколько сделано в тренажёрах, как пройти дальше и как открыть задачник по теме. Переключатели ниже меняют состояние, место плашки и номер.</p>
            <div className="mb-3 flex flex-wrap gap-2">{STATES.map((s, i) => <button key={s.id} onClick={() => setSi(i)} className={chip(i === si)}>{s.title}</button>)}</div>
            <div className="mb-3 flex flex-wrap gap-2">{PLACES.map((p) => <button key={p.id} onClick={() => setPlace(p.id)} className={chip(p.id === place)}>{p.title}</button>)}</div>
            <div className="mb-6 flex flex-wrap gap-2">{[1, 4, 8, 10, 11, 12].map((k) => <button key={k} onClick={() => setN(k)} className={chip(k === n)}>№{k} {SHORT[k]}</button>)}</div>
            <div className="flex flex-wrap gap-8">
                {VARS.map(({ id, title, note, C }) => (
                    <div key={id} className="flex flex-col gap-2">
                        <div><p className="text-base font-black">{title}</p><p className="text-xs text-[#8596A0]">{note}</p></div>
                        <Frame place={place}><C n={n} st={STATES[si]} /></Frame>
                    </div>
                ))}
            </div>
        </div>
    )
}
