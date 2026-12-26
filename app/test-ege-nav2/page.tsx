'use client'
// Тестовая страница 2: плашка котика сверху (из варианта В) + карточки заданий (из варианта А) с разным видом кнопок «Теория / Практика».
// Эмоции котика: голоден, радуется, грустит. Данные выдуманные.
import { useState } from 'react'
import { BookOpen, ChevronRight, Dumbbell, Play } from 'lucide-react'
import { EGE_TASK_SHORT } from '@/lib/egeNumbers'

const N = Array.from({ length: 19 }, (_, i) => i + 1)
const PR: Record<number, [number, number]> = Object.fromEntries(N.map((n) => [n, [Math.min(1, ((n * 37) % 100) / 100 + 0.1), Math.max(0, (((n * 53) % 100) / 100) - 0.3)]]))
const GREEN = '#78C93C', BLUE = '#53ADEF'
const pc = (p: number) => `${Math.round(p * 100)}%`

const MOODS = {
    hungry: { img: '/hangar/life/cat-meow.webp', title: 'Котик голоден', sub: 'Покормить', color: '#F2C35B' },
    happy: { img: '/hangar/life/cat-happy.webp', title: 'Котик доволен', sub: 'Сегодня уже кормили', color: '#9BE15D' },
    sad: { img: '/hangar/life/cat-sit-shy.webp', title: 'Котик скучает', sub: 'Ты не заходил 2 дня', color: '#8EC9F5' },
} as const
type Mood = keyof typeof MOODS

const Num = ({ n }: { n: number }) => <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-lg font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>
const Bar = ({ p, color }: { p: number; color: string }) => <span className="block h-2 w-full overflow-hidden rounded-full bg-[#0A1013]"><span className="block h-full rounded-full" style={{ width: `${p * 100}%`, background: color }} /></span>

/** Верхняя плашка: котик слева (эмоция), «Ангар 7/19», нажатие — в ангар. Ниже «Продолжить». */
function CatPlate({ mood }: { mood: Mood }) {
    const m = MOODS[mood]
    return (
        <div className="space-y-2">
            <button className="flex w-full items-center gap-3 rounded-2xl bg-[#151F23] p-2.5 text-left active:scale-[.99]">
                <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-[#0F171B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.img} alt="" className="h-[92%] w-auto object-contain" draggable={false} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-black text-[#F2F7FB]">Ангар · 7/19 починено</span>
                    <span className="block text-sm font-black" style={{ color: m.color }}>{m.title} · {m.sub}</span>
                </span>
                <ChevronRight className="h-5 w-5 text-[#7E8F99]" />
            </button>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] py-2.5 text-[15px] font-black text-[#16240C] active:border-b-0">
                <Play className="h-4 w-4" fill="currentColor" />Продолжить: №19, задача 4
            </button>
        </div>
    )
}

const Head = ({ n }: { n: number }) => <div className="flex items-center gap-2"><Num n={n} /><span className="font-black text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>

// D: две равные кнопки с иконкой и процентом, без слов — подпись «Теория / Практика» один раз над списком
function CardD({ n }: { n: number }) {
    return (
        <div className="flex items-center gap-2 rounded-xl bg-[#151F23] p-2.5">
            <div className="min-w-0 flex-1"><Head n={n} /></div>
            <button aria-label="Теория" className="flex w-[74px] items-center justify-center gap-1 rounded-lg border-b-4 border-[#60A12F] bg-[#78C93C] py-1.5 text-[15px] font-black text-[#16240C] active:border-b-0"><Dumbbell className="h-4 w-4" />{pc(PR[n][0])}</button>
            <button aria-label="Практика" className="flex w-[74px] items-center justify-center gap-1 rounded-lg border-b-4 border-[#3A85BC] bg-[#53ADEF] py-1.5 text-[15px] font-black text-[#0F171B] active:border-b-0"><BookOpen className="h-4 w-4" />{pc(PR[n][1])}</button>
        </div>
    )
}
// E: кнопки-таблетки со словами, внутри — заливка прогресса
function Pill({ p, color, edge, label, icon }: { p: number; color: string; edge: string; label: string; icon: React.ReactNode }) {
    return (
        <button className="relative flex-1 overflow-hidden rounded-lg border-b-4 bg-[#0F171B] py-2 text-[14px] font-black text-[#F2F7FB] active:border-b-0" style={{ borderBottomColor: edge }}>
            <span className="absolute inset-y-0 left-0 origin-left" style={{ width: `${p * 100}%`, background: color, opacity: 0.45 }} />
            <span className="relative flex items-center justify-center gap-1.5">{icon}{label} <span className="opacity-80">{pc(p)}</span></span>
        </button>
    )
}
function CardE({ n }: { n: number }) {
    return (
        <div className="rounded-xl bg-[#151F23] p-2.5">
            <Head n={n} />
            <div className="mt-2 flex gap-2">
                <Pill p={PR[n][0]} color={GREEN} edge="#60A12F" label="Теория" icon={<Dumbbell className="h-4 w-4 text-[#9EE8B0]" />} />
                <Pill p={PR[n][1]} color={BLUE} edge="#3A85BC" label="Практика" icon={<BookOpen className="h-4 w-4 text-[#8EC9F5]" />} />
            </div>
        </div>
    )
}
// F: круглые кнопки-иконки с кольцом прогресса вокруг
function RingBtn({ p, color, children, label }: { p: number; color: string; children: React.ReactNode; label: string }) {
    const r = 17
    return (
        <button aria-label={label} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F171B] active:scale-95">
            <svg width={44} height={44} className="absolute inset-0 -rotate-90"><circle cx={22} cy={22} r={r} fill="none" stroke="#26333B" strokeWidth={4} /><circle cx={22} cy={22} r={r} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p)} 1`} /></svg>
            <span style={{ color }}>{children}</span>
        </button>
    )
}
function CardF({ n }: { n: number }) {
    return (
        <div className="flex items-center gap-2.5 rounded-xl bg-[#151F23] p-2.5">
            <div className="min-w-0 flex-1"><Head n={n} /></div>
            <RingBtn p={PR[n][0]} color={GREEN} label="Теория"><Dumbbell className="h-[18px] w-[18px]" /></RingBtn>
            <RingBtn p={PR[n][1]} color={BLUE} label="Практика"><BookOpen className="h-[18px] w-[18px]" /></RingBtn>
        </div>
    )
}
// G: плитки по две в ряд, внизу плитки — две половинки «Теория | Практика» со словами
function TileG({ n }: { n: number }) {
    return (
        <div className="overflow-hidden rounded-xl bg-[#151F23]">
            <div className="flex items-start gap-2 p-2.5"><Num n={n} /><span className="text-[15px] font-black leading-tight text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>
            <div className="grid grid-cols-2 border-t border-[#0F171B] text-[13px] font-black">
                <button className="border-r border-[#0F171B] px-1 py-2 text-[#9EE8B0] active:bg-[#1B252A]">Теория<span className="mt-1.5 block px-1"><Bar p={PR[n][0]} color={GREEN} /></span></button>
                <button className="px-1 py-2 text-[#8EC9F5] active:bg-[#1B252A]">Практика<span className="mt-1.5 block px-1"><Bar p={PR[n][1]} color={BLUE} /></span></button>
            </div>
        </div>
    )
}

const VARS = [
    { id: 'D', title: 'D. Иконка и процент в цветных кнопках (слова один раз над списком)' },
    { id: 'E', title: 'E. Кнопки со словами, прогресс — заливка внутри кнопки' },
    { id: 'F', title: 'F. Круглые иконки с кольцом прогресса' },
    { id: 'G', title: 'G. Плитки по две в ряд, внизу «Теория | Практика»' },
] as const

export default function Page() {
    const [v, setV] = useState(0)
    const [mood, setMood] = useState<Mood>('hungry')
    const list = N.slice(0, 7)
    return (
        <div className="min-h-screen bg-[#0F171B] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Стартовая страница: плашка котика и карточки</h1>
                <div className="flex flex-wrap gap-2">{VARS.map((x, k) => <button key={x.id} onClick={() => setV(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: v === k ? BLUE : '#26333B', color: v === k ? '#0F171B' : '#C9D4DA' }}>{x.id}</button>)}</div>
                <div className="flex flex-wrap gap-2">{(Object.keys(MOODS) as Mood[]).map((k) => <button key={k} onClick={() => setMood(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: mood === k ? '#F2C35B' : '#26333B', color: mood === k ? '#3A2A08' : '#C9D4DA' }}>{MOODS[k].title}</button>)}</div>
                <p className="text-sm font-black text-[#F2C35B]">{VARS[v].title}</p>
                <CatPlate mood={mood} />
                {v === 0 && <p className="flex justify-end gap-3 pr-2.5 text-xs font-black text-[#9AA7B0]"><span className="w-[74px] text-center text-[#9EE8B0]">Теория</span><span className="w-[74px] text-center text-[#8EC9F5]">Практика</span></p>}
                {v === 3 ? <div className="grid grid-cols-2 gap-2">{list.map((n) => <TileG key={n} n={n} />)}</div>
                    : <div className="space-y-2">{list.map((n) => (v === 0 ? <CardD key={n} n={n} /> : v === 1 ? <CardE key={n} n={n} /> : <CardF key={n} n={n} />))}</div>}
                {v === 2 && <p className="flex items-center gap-3 text-xs font-bold text-[#9AA7B0]"><span className="flex items-center gap-1 text-[#78C93C]"><Dumbbell className="h-3.5 w-3.5" />теория</span><span className="flex items-center gap-1 text-[#53ADEF]"><BookOpen className="h-3.5 w-3.5" />практика</span></p>}
            </div>
        </div>
    )
}
