'use client'
// Тестовая страница 4: кнопки со словами «Теория» и «Задачи», прогресс бежит рамкой вокруг самой кнопки. Данные выдуманные.
import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Dumbbell, Lock, Swords } from 'lucide-react'
import { EGE_TASK_SHORT } from '@/lib/egeNumbers'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const N = Array.from({ length: 19 }, (_, i) => i + 1)
const PR: Record<number, [number, number]> = Object.fromEntries(N.map((n) => [n, [Math.min(1, ((n * 37) % 100) / 100 + 0.1), Math.max(0, (((n * 53) % 100) / 100) - 0.3)]]))
PR[2] = [1, 1]
PR[7] = [0, 0]
const G = GGEGE_PALETTE.green, B = GGEGE_PALETTE.blue

type Kind = 'plain' | 'count' | 'icon'

/** Кнопка со словом; прогресс — рамка вокруг неё: серая дорожка и цветная дуга, бегущая по часовой от верхней середины. Размер рамки измеряем. */
function FramedBtn({ p, color, word, kind, I, sub, gap = 4, lock }: { p: number; color: { button: string; bottom: string }; word: string; kind: Kind; I: typeof Dumbbell; sub: string; gap?: number; lock?: boolean }) {
    const ref = useRef<HTMLButtonElement>(null)
    const [s, setS] = useState({ w: 0, h: 0 })
    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setS({ w: el.offsetWidth, h: el.offsetHeight }))
        ro.observe(el)
        setS({ w: el.offsetWidth, h: el.offsetHeight })
        return () => ro.disconnect()
    }, [])
    const done = p >= 1
    const sw = 3.5
    const pad = gap + sw // отступ от кнопки до рамки
    const W = s.w + pad * 2, H = s.h + pad * 2
    const r = 16 + pad - 8
    // начало дуги — верхняя середина: рисуем путь сами
    const x0 = sw / 2, y0 = sw / 2, w = W - sw, h = H - sw
    const d = `M ${x0 + w / 2} ${y0} H ${x0 + w - r} A ${r} ${r} 0 0 1 ${x0 + w} ${y0 + r} V ${y0 + h - r} A ${r} ${r} 0 0 1 ${x0 + w - r} ${y0 + h} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y0 + h - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    return (
        <span className="relative inline-flex" style={{ padding: pad }}>
            {s.w > 0 && (
                <svg width={W} height={H} className="pointer-events-none absolute left-0 top-0" aria-hidden>
                    <path d={d} fill="none" stroke="#26333B" strokeWidth={sw} />
                    <path d={d} fill="none" stroke={done ? '#FFD84D' : color.button} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p)} 1`} />
                </svg>
            )}
            <button ref={ref} type="button" className="relative flex items-center justify-center gap-1.5 rounded-xl border-b-4 px-3.5 py-2 font-black text-white active:border-b-0"
                style={{ background: `linear-gradient(180deg, rgba(255,255,255,.18), rgba(255,255,255,0) 50%), ${color.button}`, borderBottomColor: color.bottom, minWidth: 96 }}>
                {done ? <Check className="h-5 w-5" strokeWidth={4} /> : lock ? <Lock className="h-4 w-4" /> : kind === 'icon' && <I className="h-5 w-5" strokeWidth={2.6} />}
                <span className="flex flex-col items-center leading-tight">
                    <span className="text-[15px]">{word}</span>
                    {kind === 'count' && <span className="text-[11px] font-bold opacity-85">{sub}</span>}
                </span>
            </button>
        </span>
    )
}

const Num = ({ n }: { n: number }) => <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-lg font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>
const cnt = (p: number, total: number) => `${Math.round(p * total)}/${total}`

const VARS = [
    { id: 'A', title: 'А. Кнопки справа в строке, только слова' },
    { id: 'B', title: 'Б. Слова и счётчик под ними (3/12)' },
    { id: 'C', title: 'В. Название сверху, две широкие кнопки на всю ширину' },
    { id: 'D', title: 'Г. Слова с иконками, кнопки справа' },
] as const

export default function Page() {
    const [v, setV] = useState(0)
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Кнопки «Теория» и «Задачи» с рамкой-прогрессом</h1>
                <div className="flex flex-wrap gap-1.5">{VARS.map((x, k) => <button key={x.id} onClick={() => setV(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: v === k ? '#53ADEF' : '#26333B', color: v === k ? '#0F171B' : '#C9D4DA' }}>{x.id}</button>)}</div>
                <p className="text-sm font-black text-[#F2C35B]">{VARS[v].title}</p>
                <div className="space-y-2">
                    {N.slice(0, 7).map((n) => {
                        const kind: Kind = v === 1 ? 'count' : v === 3 ? 'icon' : 'plain'
                        const t = <FramedBtn p={PR[n][0]} color={G} word="Теория" kind={kind} I={Dumbbell} sub={cnt(PR[n][0], 12)} />
                        const z = <FramedBtn p={PR[n][1]} color={B} word="Задачи" kind={kind} I={Swords} sub={cnt(PR[n][1], 25)} lock={n === 7} />
                        if (v === 2) return (
                            <div key={n} className="rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2.5">
                                <div className="flex items-center gap-2"><Num n={n} /><span className="font-black text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>
                                <div className="mt-1.5 grid grid-cols-2 [&_button]:w-full [&_button]:justify-center [&>span]:flex [&>span]:w-full">{t}{z}</div>
                            </div>
                        )
                        return (
                            <div key={n} className="flex items-center gap-2 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] px-2.5 py-1">
                                <div className="flex min-w-0 flex-1 items-center gap-2"><Num n={n} /><span className="text-[15px] font-black leading-tight text-[#F2F7FB]">{EGE_TASK_SHORT[n]}</span></div>
                                {t}{z}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
