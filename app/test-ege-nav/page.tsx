'use client'
// Тестовая страница: три варианта навигации по заданиям ЕГЭ (меньше нажатий до «Практики» и «Теории»).
// Цель теста: открыть «Практику №19». Счётчик показывает, сколько нажатий потребовалось. Данные выдуманные.
import { useState } from 'react'
import { BookOpen, ChevronRight, Dumbbell, Play, RotateCcw, X } from 'lucide-react'
import { EGE_TASK_SHORT } from '@/lib/egeNumbers'

const N = Array.from({ length: 19 }, (_, i) => i + 1)
// выдуманный прогресс: [теория, практика] от 0 до 1
const PR: Record<number, [number, number]> = Object.fromEntries(N.map((n) => [n, [Math.min(1, ((n * 37) % 100) / 100 + 0.1), Math.max(0, (((n * 53) % 100) / 100) - 0.3)]]))
const GREEN = '#78C93C', BLUE = '#53ADEF'

type Go = (what: string, taps?: number) => void
const Num = ({ n, s = 'h-8 min-w-8 text-lg' }: { n: number; s?: string }) => <span className={`flex ${s} shrink-0 items-center justify-center rounded-[8px] px-1.5 font-black`} style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>
const Bar = ({ p, color }: { p: number; color: string }) => <span className="block h-2 w-full overflow-hidden rounded-full bg-[#0A1013]"><span className="block h-full rounded-full" style={{ width: `${p * 100}%`, background: color }} /></span>

/** Ангар-полоса: картинка сцены, «котик» и кнопка «Продолжить» */
function HangarStrip({ onGo, onTap }: { onGo: Go; onTap: () => void }) {
    return (
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#2A363C]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hangar/bg.webp" alt="" className="h-28 w-full object-cover" style={{ objectPosition: '50% 78%' }} draggable={false} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F171B]/90 via-[#0F171B]/20 to-transparent" />
            <button onClick={onTap} className="absolute left-2.5 top-2.5 rounded-xl bg-[#151F23]/90 px-2.5 py-1 text-sm font-black text-[#F2E3C2]">Ангар: 7/19 · котик голоден</button>
            <button onClick={() => onGo('Практика №19', 1)} className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] py-2.5 text-[15px] font-black text-[#16240C] active:border-b-0">
                <Play className="h-4 w-4" fill="currentColor" />Продолжить: №19, задача 4
            </button>
        </div>
    )
}

/** Вариант А: сверху ангар-полоса + «Продолжить», ниже карточки 1–19 с двумя строками */
function VarA({ go }: { go: Go }) {
    return (
        <div className="space-y-3">
            <HangarStrip onGo={go} onTap={() => go('Полный ангар', 1)} />
            {[['Базовая часть', N.slice(0, 12)], ['Вторая часть', N.slice(12)]].map(([title, list]) => (
                <div key={title as string}>
                    <p className="mb-1.5 text-sm font-black text-[#F2C35B]">{title as string}</p>
                    <div className="space-y-2">
                        {(list as number[]).map((n) => (
                            <div key={n} className="rounded-xl bg-[#151F23] p-2.5">
                                <div className="flex items-center gap-2"><Num n={n} /><span className="font-black text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <button onClick={() => go(`Теория №${n}`)} className="rounded-lg bg-[#1B252A] p-2 text-left active:scale-[.98]">
                                        <span className="flex items-center gap-1 text-xs font-black text-[#9EE8B0]"><Dumbbell className="h-3.5 w-3.5" />Теория</span><span className="mt-1.5 block"><Bar p={PR[n][0]} color={GREEN} /></span>
                                    </button>
                                    <button onClick={() => go(`Практика №${n}`)} className="rounded-lg bg-[#1B252A] p-2 text-left active:scale-[.98]">
                                        <span className="flex items-center gap-1 text-xs font-black text-[#8EC9F5]"><BookOpen className="h-3.5 w-3.5" />Практика</span><span className="mt-1.5 block"><Bar p={PR[n][1]} color={BLUE} /></span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

/** Вариант Б: ангар во весь экран, внизу панель номеров 1–19; нажал номер — снизу выезжают «Теория / Практика» */
function VarB({ go }: { go: Go }) {
    const [sel, setSel] = useState<number | null>(null)
    return (
        <div className="relative">
            <div className="relative overflow-hidden rounded-2xl border-2 border-[#2A363C]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hangar/bg.webp" alt="" className="aspect-square w-full object-cover" draggable={false} />
                <span className="absolute left-2.5 top-2.5 rounded-xl bg-[#151F23]/90 px-2.5 py-1 text-sm font-black text-[#F2E3C2]">7/19 · котик голоден</span>
                {[[28, 30, 9], [66, 40, 12], [50, 70, 19], [20, 72, 3]].map(([x, y, n]) => (
                    <button key={n} onClick={() => setSel(n)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}><Num n={n} /></button>
                ))}
            </div>
            <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-1"><div className="flex w-max gap-1.5">{N.map((n) => (
                <button key={n} onClick={() => setSel(n)} className="rounded-[8px] px-3 py-2 text-base font-black" style={{ background: sel === n ? '#F2C35B' : '#26333B', color: sel === n ? '#3A2A08' : '#E6EDF1' }}>{n}</button>
            ))}</div></div>
            {sel !== null && (
                <div className="mt-3 rounded-2xl border-2 border-[#4A3A14] bg-[#151F23] p-3">
                    <div className="flex items-center gap-2"><Num n={sel} /><span className="flex-1 text-lg font-black text-[#F2F7FB]">{EGE_TASK_SHORT[sel]}</span><button onClick={() => setSel(null)}><X className="h-5 w-5 text-[#9AA7B0]" /></button></div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <button onClick={() => go(`Теория №${sel}`)} className="rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] px-2 py-3 text-sm font-black text-[#16240C] active:border-b-0">Теория {Math.round(PR[sel][0] * 100)}%</button>
                        <button onClick={() => go(`Практика №${sel}`)} className="rounded-xl border-b-4 border-[#3A85BC] bg-[#53ADEF] px-2 py-3 text-sm font-black text-[#0F171B] active:border-b-0">Практика {Math.round(PR[sel][1] * 100)}%</button>
                    </div>
                </div>
            )}
        </div>
    )
}

/** Вариант В: вкладки «Теория / Практика», один список 1–19, сверху маленький котик */
function VarC({ go }: { go: Go }) {
    const [tab, setTab] = useState<0 | 1>(1)
    return (
        <div className="space-y-3">
            <button onClick={() => go('Полный ангар', 1)} className="flex w-full items-center gap-3 rounded-2xl bg-[#151F23] p-2.5 text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hangar/bg.webp" alt="" className="h-14 w-14 rounded-xl object-cover" style={{ objectPosition: '50% 80%' }} />
                <span className="flex-1"><span className="block font-black text-[#F2F7FB]">Ангар · 7/19 починено</span><span className="text-sm font-bold text-[#F2C35B]">Котик голоден — покормить</span></span><ChevronRight className="h-5 w-5 text-[#7E8F99]" />
            </button>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#0A1013] p-1">
                {(['Теория', 'Практика'] as const).map((t, k) => (
                    <button key={t} onClick={() => setTab(k as 0 | 1)} className="rounded-lg py-2 text-base font-black" style={{ background: tab === k ? (k ? BLUE : GREEN) : 'transparent', color: tab === k ? '#0F171B' : '#9AA7B0' }}>{t}</button>
                ))}
            </div>
            <div className="space-y-1.5">{N.map((n) => (
                <button key={n} onClick={() => go(`${tab ? 'Практика' : 'Теория'} №${n}`)} className="flex w-full items-center gap-2.5 rounded-xl bg-[#151F23] p-2.5 text-left active:scale-[.99]">
                    <Num n={n} /><span className="min-w-0 flex-1"><span className="block text-[15px] font-black text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span><span className="mt-1.5 block"><Bar p={PR[n][tab]} color={tab ? BLUE : GREEN} /></span></span>
                    <ChevronRight className="h-5 w-5 text-[#7E8F99]" />
                </button>
            ))}</div>
        </div>
    )
}

const VARS = [
    { id: 'A', title: 'А. Ангар-полоса и «Продолжить» сверху, карточки с Теорией и Практикой', C: VarA },
    { id: 'B', title: 'Б. Ангар крупно, внизу панель номеров 1–19', C: VarB },
    { id: 'C', title: 'В. Две вкладки Теория / Практика, один список', C: VarC },
] as const

export default function Page() {
    const [v, setV] = useState(0)
    const [taps, setTaps] = useState(0)
    const [done, setDone] = useState<string | null>(null)
    const [rk, setRk] = useState(0)
    const reset = () => { setTaps(0); setDone(null); setRk((k) => k + 1) }
    // каждое нажатие внутри варианта считаем; цель — «Практика №19»
    const go: Go = (what) => { setDone(what) }
    const Cmp = VARS[v].C
    return (
        <div className="min-h-screen bg-[#0F171B] px-4 py-5 text-white" onClickCapture={(e) => { if ((e.target as HTMLElement).closest('[data-chrome]')) return; if (!done) setTaps((t) => t + 1) }}>
            <div className="mx-auto max-w-md">
                <h1 className="text-xl font-extrabold">Навигация по ЕГЭ: варианты</h1>
                <p className="mt-1 text-sm font-bold text-[#C9D3D9]">Цель: открыть «Практику №19». Старт — главный экран приложения. Счётчик считает ваши нажатия (сейчас так — 5).</p>
                <div data-chrome className="my-3 flex flex-wrap gap-2">{VARS.map((x, k) => <button key={x.id} onClick={() => { setV(k); reset() }} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: v === k ? BLUE : '#26333B', color: v === k ? '#0F171B' : '#C9D4DA' }}>{x.id}</button>)}</div>
                <p data-chrome className="mb-2 text-sm font-black text-[#F2C35B]">{VARS[v].title}</p>
                <div data-chrome className="sticky top-0 z-10 mb-3 flex items-center justify-between rounded-xl bg-[#1B252A] px-3 py-2 text-sm font-black">
                    <span>Нажатий: <span className="text-xl text-[#F2C35B]">{taps}</span></span>
                    {done && <span className={done === 'Практика №19' ? 'text-[#9BE15D]' : 'text-[#FFB4A8]'}>Открыто: {done}</span>}
                    <button onClick={reset} className="flex items-center gap-1 text-[#9AA7B0]"><RotateCcw className="h-4 w-4" />Заново</button>
                </div>
                <div key={`${v}-${rk}`}><Cmp go={go} /></div>
            </div>
        </div>
    )
}
