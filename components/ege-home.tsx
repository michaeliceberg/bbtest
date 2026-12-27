'use client'
// Стартовая страница задачника «ЕГЭ Математика» (/learn без ?task): плашка котика (нажатие — в ангар), «Продолжить»
// и карточки заданий 1–19 с двумя объёмными кнопками «Теория» (тренажёр) и «Практика» (задачник) и кольцом прогресса.
// Выбор пользователя 2026-12-27 на /test-ege-nav3: иконки мечи + гантель, кнопка почти впритык к кольцу.
import Link from 'next/link'
import { ChevronRight, Check, Dumbbell, Lock, Play, Swords } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { GGEGE_PALETTE, LOCKED_BUTTON_BOTTOM_COLOR, LOCKED_BUTTON_COLOR } from '@/src/constants/lessonButtonColors'
import { taskOfSlot } from '@/lib/egeNumbers'

export type HomeItem = {
    num: number // id предмета; номер задания — taskOfSlot(num)
    title: string
    state: 'broken' | 'ready' | 'fixed'
    locked?: boolean
    tasks?: { solved: number; target: number; full: number }
    trainers?: { title: string; percent: number; doneLessons: number; totalLessons: number }[]
}
export type CatMood = 'hungry' | 'raid' | 'happy' | 'none' | 'meow'

const MOOD: Record<CatMood, { img: string | null; text: string; color: string }> = {
    hungry: { img: '/hangar/life/cat-meow.webp', text: 'Котик голоден · Покормить', color: '#F2C35B' },
    raid: { img: '/hangar/life/cat-meow.webp', text: 'Мыши лезут в ангар!', color: '#FF9A8A' },
    meow: { img: '/hangar/life/cat-meow.webp', text: 'Кто-то мяучит!', color: '#F2C35B' },
    happy: { img: '/hangar/life/cat-happy.webp', text: 'Котик доволен', color: '#9BE15D' },
    none: { img: null, text: 'Чини предметы и зови котика', color: '#C9D3D9' },
}

const stripNum = (t: string) => t.replace(/^\d+\.\s*/, '')

/** Объёмная круглая кнопка: плитка с тёмной нижней гранью (при нажатии грань исчезает, высота не меняется), вокруг кольцо прогресса. */
function Round3D({ p, color, I, label, href, disabled }: { p: number; color: { button: string; bottom: string }; I: LucideIcon; label: string; href: string | null; disabled?: boolean }) {
    const done = !disabled && p >= 1
    const size = 56, ring = 4, r = size / 2 - ring / 2, inner = 46
    const c = disabled ? { button: LOCKED_BUTTON_COLOR, bottom: LOCKED_BUTTON_BOTTOM_COLOR } : color
    const body = (
        <>
            <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#26333B" strokeWidth={ring} />
                {!disabled && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={done ? '#FFD84D' : c.button} strokeWidth={ring} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, Math.min(1, p))} 1`} />}
            </svg>
            <span className="relative flex items-center justify-center rounded-full border-b-[5px] text-white group-active:border-b-0"
                style={{ width: inner, height: inner, background: disabled ? c.button : `radial-gradient(circle at 35% 25%, rgba(255,255,255,.35), rgba(255,255,255,0) 45%), ${c.button}`, borderBottomColor: c.bottom, color: disabled ? '#72838D' : '#fff' }}>
                {done ? <Check className="h-6 w-6" strokeWidth={4} /> : <I className="h-6 w-6" strokeWidth={2.6} />}
            </span>
        </>
    )
    const cls = 'group relative flex shrink-0 items-center justify-center'
    if (!href || disabled) return <span aria-label={label} aria-disabled className={cls} style={{ width: size, height: size }}>{body}</span>
    return <Link href={href} aria-label={label} className={cls} style={{ width: size, height: size }}>{body}</Link>
}

const Num = ({ n }: { n: number }) => (
    <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-lg font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>
)

function Row({ it }: { it: HomeItem }) {
    const n = taskOfSlot(it.num)
    const trainers = it.trainers ?? []
    const tDone = trainers.reduce((s, t) => s + t.doneLessons, 0)
    const tTotal = trainers.reduce((s, t) => s + t.totalLessons, 0)
    const next = trainers.find((t) => t.percent < 50) ?? trainers[0]
    const full = it.tasks?.full ?? 0
    const solved = Math.min(it.tasks?.solved ?? 0, full)
    return (
        <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <Num n={n} />
                <span className="min-w-0 text-[15px] font-black leading-tight text-[#F2F7FB]">{stripNum(it.title)}</span>
            </div>
            <Round3D p={tTotal > 0 ? tDone / tTotal : 0} color={GGEGE_PALETTE.green} I={Dumbbell} label={`Теория, задание ${n}`}
                href={next ? `/trainer?topic=${encodeURIComponent(next.title)}` : null} disabled={trainers.length === 0} />
            <Round3D p={full > 0 ? solved / full : 0} color={GGEGE_PALETTE.blue} I={it.locked ? Lock : Swords} label={`Практика, задание ${n}`}
                href={full > 0 ? `/learn?task=${n}` : null} disabled={full === 0} />
        </div>
    )
}

function Group({ title, items }: { title: string; items: HomeItem[] }) {
    if (items.length === 0) return null
    return (
        <section>
            <div className="mb-1.5 flex items-end gap-2.5 px-2.5">
                <p className="flex-1 text-sm font-black text-[#F2C35B]">{title}</p>
                <span className="w-14 text-center text-sm font-black text-[#9EE8B0]">Теория</span>
                <span className="w-14 text-center text-sm font-black text-[#8EC9F5]">Практика</span>
            </div>
            <div className="space-y-2">{items.map((it) => <Row key={it.num} it={it} />)}</div>
        </section>
    )
}

export function EgeHome({ items, mood, cont, top, mid, hideList }: { items: HomeItem[]; mood: CatMood; cont: { href: string; label: string } | null; top?: React.ReactNode; mid?: React.ReactNode; hideList?: boolean }) {
    const m = MOOD[mood]
    const fixed = items.filter((i) => i.state === 'fixed').length
    const sorted = [...items].sort((a, b) => taskOfSlot(a.num) - taskOfSlot(b.num))
    return (
        <div className="space-y-3 pb-6">
            {top}
            <Link href="/learn?hangar=1" className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#2A363C] bg-[#1B252A] p-2 text-left active:scale-[.99]">
                <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-[#0F171B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.img ? <img src={m.img} alt="" className="h-[92%] w-auto object-contain" draggable={false} /> : <img src="/hangar/bg.webp" alt="" className="h-full w-full object-cover" style={{ objectPosition: '50% 80%' }} draggable={false} />}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-black text-[#F2F7FB]">Ангар · {fixed}/{items.length} починено</span>
                    <span className="block text-sm font-black" style={{ color: m.color }}>{m.text}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" />
            </Link>
            {mid}
            {!mid && cont && (
                <Link href={cont.href} className="flex w-full items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] py-2.5 text-[15px] font-black text-[#16240C] active:border-b-0">
                    <Play className="h-4 w-4" fill="currentColor" />{cont.label}
                </Link>
            )}
            {!hideList && <Group title="Базовая часть" items={sorted.filter((i) => taskOfSlot(i.num) <= 12)} />}
            {!hideList && <Group title="Вторая часть" items={sorted.filter((i) => taskOfSlot(i.num) > 12)} />}
        </div>
    )
}
