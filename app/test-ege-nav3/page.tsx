'use client'
// Тестовая страница 3: вариант F — объёмные круглые кнопки «Теория» и «Практика» с кольцом прогресса, подписи над колонками.
// Можно выбрать иконку для практики и для теории и вид кнопки. Данные выдуманные.
import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Check, ChevronRight, Crosshair, Dumbbell, Flame, GraduationCap, Lightbulb, ListChecks, Medal, PenLine, Play, Puzzle, Rocket, Swords, Target, Trophy, Zap } from 'lucide-react'
import { EGE_TASK_SHORT } from '@/lib/egeNumbers'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const N = Array.from({ length: 19 }, (_, i) => i + 1)
const PR: Record<number, [number, number]> = Object.fromEntries(N.map((n) => [n, [Math.min(1, ((n * 37) % 100) / 100 + 0.1), Math.max(0, (((n * 53) % 100) / 100) - 0.3)]]))
PR[2] = [1, 1]

type Ic = LucideIcon
const PRACTICE: { id: string; name: string; I: Ic }[] = [
    { id: 'target', name: 'Мишень', I: Target }, { id: 'swords', name: 'Мечи', I: Swords }, { id: 'flame', name: 'Огонь', I: Flame },
    { id: 'trophy', name: 'Кубок', I: Trophy }, { id: 'pen', name: 'Карандаш', I: PenLine }, { id: 'rocket', name: 'Ракета', I: Rocket },
    { id: 'cross', name: 'Прицел', I: Crosshair }, { id: 'zap', name: 'Молния', I: Zap }, { id: 'medal', name: 'Медаль', I: Medal },
    { id: 'puzzle', name: 'Пазл', I: Puzzle }, { id: 'list', name: 'Список', I: ListChecks },
]
const THEORY: { id: string; name: string; I: Ic }[] = [
    { id: 'dumbbell', name: 'Гантель', I: Dumbbell }, { id: 'cap', name: 'Шапочка', I: GraduationCap }, { id: 'bulb', name: 'Лампочка', I: Lightbulb },
]
const MOODS = { hungry: '/hangar/life/cat-meow.webp', happy: '/hangar/life/cat-happy.webp', sad: '/hangar/life/cat-sit-shy.webp' } as const

const TH = GGEGE_PALETTE.green, PRC = GGEGE_PALETTE.blue
type Style = 'gap' | 'tight'

/** Объёмная кнопка как на карте уроков: плитка + тёмная нижняя грань (при нажатии грань исчезает, высота не меняется), вокруг — кольцо прогресса */
function Round3D({ p, color, I, label, style }: { p: number; color: { button: string; bottom: string }; I: Ic; label: string; style: Style }) {
    const done = p >= 1
    const size = 56, ring = 4, r = size / 2 - ring / 2
    const inner = style === 'gap' ? 40 : 46
    return (
        <button aria-label={label} className="group relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#26333B" strokeWidth={ring} />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={done ? '#FFD84D' : color.button} strokeWidth={ring} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p)} 1`} />
            </svg>
            <span className="relative flex items-center justify-center rounded-full border-b-[5px] text-white group-active:border-b-0"
                style={{ width: inner, height: inner, background: `radial-gradient(circle at 35% 25%, rgba(255,255,255,.35), rgba(255,255,255,0) 45%), ${color.button}`, borderBottomColor: color.bottom, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.08)' }}>
                {done ? <Check className="h-6 w-6" strokeWidth={4} /> : <I className="h-6 w-6" strokeWidth={2.6} />}
            </span>
        </button>
    )
}

const Num = ({ n }: { n: number }) => <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-lg font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>

export default function Page() {
    const [pI, setPI] = useState(0)
    const [tI, setTI] = useState(0)
    const [st, setSt] = useState<Style>('gap')
    const [mood, setMood] = useState<keyof typeof MOODS>('hungry')
    const P = PRACTICE[pI].I, T = THEORY[tI].I
    const chip = (on: boolean) => ({ background: on ? '#53ADEF' : '#26333B', color: on ? '#0F171B' : '#C9D4DA' })
    return (
        <div className="min-h-screen bg-[#0F171B] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Объёмные кнопки Теория / Практика</h1>
                <div>
                    <p className="mb-1.5 text-sm font-black text-[#F2C35B]">Иконка практики</p>
                    <div className="flex flex-wrap gap-1.5">{PRACTICE.map((x, k) => <button key={x.id} onClick={() => setPI(k)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(pI === k)}><x.I className="h-4 w-4" />{x.name}</button>)}</div>
                </div>
                <div>
                    <p className="mb-1.5 text-sm font-black text-[#F2C35B]">Иконка теории</p>
                    <div className="flex flex-wrap gap-1.5">{THEORY.map((x, k) => <button key={x.id} onClick={() => setTI(k)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(tI === k)}><x.I className="h-4 w-4" />{x.name}</button>)}</div>
                </div>
                <div>
                    <p className="mb-1.5 text-sm font-black text-[#F2C35B]">Вид кнопки</p>
                    <div className="flex gap-1.5"><button onClick={() => setSt('gap')} className="rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(st === 'gap')}>Кнопка с зазором от кольца</button><button onClick={() => setSt('tight')} className="rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(st === 'tight')}>Кнопка почти впритык</button></div>
                </div>
                <div className="flex gap-1.5">{(Object.keys(MOODS) as (keyof typeof MOODS)[]).map((k) => <button key={k} onClick={() => setMood(k)} className="rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(mood === k)}>{k === 'hungry' ? 'Голоден' : k === 'happy' ? 'Доволен' : 'Скучает'}</button>)}</div>

                <button className="flex w-full items-center gap-3 rounded-2xl bg-[#151F23] p-2.5 text-left">
                    <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-[#0F171B]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={MOODS[mood]} alt="" className="h-[92%] w-auto object-contain" draggable={false} /></span>
                    <span className="min-w-0 flex-1"><span className="block font-black text-[#F2F7FB]">Ангар · 7/19 починено</span><span className="block text-sm font-black text-[#F2C35B]">{mood === 'hungry' ? 'Котик голоден · Покормить' : mood === 'happy' ? 'Котик доволен' : 'Котик скучает'}</span></span>
                    <ChevronRight className="h-5 w-5 text-[#7E8F99]" />
                </button>
                <button className="flex w-full items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] py-2.5 text-[15px] font-black text-[#16240C] active:border-b-0"><Play className="h-4 w-4" fill="currentColor" />Продолжить: №19, задача 4</button>

                {/* подписи один раз над колонками */}
                <div className="flex items-end gap-2.5 px-2.5 pt-1">
                    <span className="flex-1" />
                    <span className="w-14 text-center text-sm font-black text-[#9EE8B0]">Теория</span>
                    <span className="w-14 text-center text-sm font-black text-[#8EC9F5]">Практика</span>
                </div>
                <div className="-mt-1 space-y-2">
                    {N.slice(0, 8).map((n) => (
                        <div key={n} className="flex items-center gap-2.5 rounded-xl bg-[#151F23] p-2.5">
                            <div className="flex min-w-0 flex-1 items-center gap-2"><Num n={n} /><span className="font-black leading-tight text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>
                            <Round3D p={PR[n][0]} color={TH} I={T} label="Теория" style={st} />
                            <Round3D p={PR[n][1]} color={PRC} I={P} label="Практика" style={st} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
