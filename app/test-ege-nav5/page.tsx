'use client'
// Тестовая страница 5: вариант А (кнопки «Теория»/«Задачи» с рамкой-прогрессом), приглушённые цвета,
// строки со сдвигом и «открытки» (сметанка, молоко, рыба, мышь, идущий кот), которые выезжают при прокрутке. Данные выдуманные.
import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { Check, Lock } from 'lucide-react'
import { EGE_TASK_SHORT } from '@/lib/egeNumbers'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const N = Array.from({ length: 19 }, (_, i) => i + 1)
const PR: Record<number, [number, number]> = Object.fromEntries(N.map((n) => [n, [Math.min(1, ((n * 37) % 100) / 100 + 0.1), Math.max(0, (((n * 53) % 100) / 100) - 0.3)]]))
PR[2] = [1, 1]
PR[7] = [0, 0]

/** Приглушение цвета: множим насыщенность в HSL на k (1 — как было), чуть темним. */
function mute(hex: string, k: number, dark = 0): string {
    const n = parseInt(hex.slice(1), 16)
    const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
    let h = 0, s = 0
    const l = (mx + mn) / 2
    if (mx !== mn) {
        const d = mx - mn
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
        h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
        h *= 60
    }
    return `hsl(${h.toFixed(0)} ${(s * k * 100).toFixed(0)}% ${(Math.max(0, l - dark) * 100).toFixed(0)}%)`
}
const pal = (c: { button: string; bottom: string }, k: number, dark: number) => ({ button: mute(c.button, k, dark), bottom: mute(c.bottom, k, dark) })

function FramedBtn({ p, color, word, lock }: { p: number; color: { button: string; bottom: string }; word: string; lock?: boolean }) {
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
    const sw = 3, pad = 3 + sw
    const W = s.w + pad * 2, H = s.h + pad * 2
    const r = 16 + pad - 8
    const x0 = sw / 2, y0 = sw / 2, w = W - sw, h = H - sw
    const d = `M ${x0 + w / 2} ${y0} H ${x0 + w - r} A ${r} ${r} 0 0 1 ${x0 + w} ${y0 + r} V ${y0 + h - r} A ${r} ${r} 0 0 1 ${x0 + w - r} ${y0 + h} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y0 + h - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    return (
        <span className="relative inline-flex" style={{ padding: pad }}>
            {s.w > 0 && (
                <svg width={W} height={H} className="pointer-events-none absolute left-0 top-0" aria-hidden>
                    <path d={d} fill="none" stroke="#26333B" strokeWidth={sw} />
                    <path d={d} fill="none" stroke={done ? '#E0BE55' : color.button} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p)} 1`} />
                </svg>
            )}
            <button ref={ref} type="button" className="relative flex items-center justify-center gap-1.5 rounded-xl border-b-4 px-3 py-2 font-black text-white active:border-b-0"
                style={{ background: `linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,0) 50%), ${color.button}`, borderBottomColor: color.bottom}}>
                {done ? <Check className="h-5 w-5" strokeWidth={4} /> : lock && <Lock className="h-4 w-4" />}
                <span className="text-sm leading-tight">{word}</span>
            </button>
        </span>
    )
}

const Num = ({ n, k }: { n: number; k: number }) => (
    <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-lg font-black" style={{ background: `linear-gradient(180deg,${mute('#FFE58A', k)},${mute('#F2C35B', k)})`, color: '#3A2A08', boxShadow: `0 2px 0 ${mute('#B8862E', k)}` }}>{n}</span>
)

type Layout = 'flat' | 'steps' | 'tilt'
type Decor = 'none' | 'slide' | 'walk' | 'both'

const LAYOUTS: { id: Layout; t: string }[] = [
    { id: 'flat', t: 'Ровно' },
    { id: 'steps', t: 'Ступеньки' },
    { id: 'tilt', t: 'Ступеньки и наклон' },
]
const DECORS: { id: Decor; t: string }[] = [
    { id: 'none', t: 'Без декора' },
    { id: 'slide', t: 'Выезжают из-за края' },
    { id: 'walk', t: 'Кот идёт по меню' },
    { id: 'both', t: 'Всё вместе' },
]

const ART = [
    { img: '/hangar/life/cat-sourcream.webp', w: 62, say: 'Сметанка за разбор' },
    { img: '/hangar/life/cat-milk.webp', w: 46, say: 'Молочко за три задачи' },
    { img: '/hangar/life/cat-fish.webp', w: 84, say: 'Рыбка ждёт на 19-м' },
    { img: '/hangar/life/mouse-peek.webp', w: 84, say: 'Мышь подглядывает' },
    { img: '/hangar/life/cat-sleep.webp', w: 78, say: 'Тсс, кот спит' },
    { img: '/hangar/life/cat-bowl.webp', w: 80, say: 'Миска пока пустая' },
]

/** Артефакт выезжает сбоку, как открытка: пружина, лёгкий наклон. Только transform и opacity. */
function SlideArt({ i, side }: { i: number; side: 'l' | 'r' }) {
    const a = ART[i % ART.length]
    const dir = side === 'l' ? -1 : 1
    return (
        <motion.div className={`relative flex h-[76px] items-center ${side === 'l' ? 'flex-row' : 'flex-row-reverse'}`}
            initial="hide" whileInView="show" viewport={{ once: false, amount: 0.6 }}>
            <motion.img src={a.img} alt="" width={a.w} draggable={false} className="shrink-0 select-none"
                variants={{ hide: { x: dir * 160, rotate: dir * 18, opacity: 0 }, show: { x: 0, rotate: dir * -4, opacity: 1 } }}
                transition={{ type: 'spring', stiffness: 150, damping: 12 }} />
            <motion.div className="mx-3 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] px-3 py-1.5 text-sm font-extrabold text-[#C9D4DA]"
                variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { delay: 0.35, duration: 0.3 } } }}>
                {a.say}
            </motion.div>
        </motion.div>
    )
}

/** Кот идёт поперёк меню: положение привязано к прокрутке, кадры шагов меняются сами. */
function WalkCat({ flip }: { flip: boolean }) {
    const ref = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
    const x = useTransform(scrollYProgress, [0.1, 0.9], flip ? ['calc(100% - 64px)', '0%'] : ['0%', 'calc(100% - 64px)'])
    const [f, setF] = useState(0)
    useMotionValueEvent(scrollYProgress, 'change', (v) => setF(Math.floor(v * 22) % 3))
    return (
        <div ref={ref} className="relative h-[60px] overflow-visible">
            <motion.img src={`/hangar/life/cat-walk-${f + 1}.webp`} alt="" width={64} draggable={false} className="absolute top-0 select-none" style={{ x, scaleX: flip ? -1 : 1, left: 0 }} />
            <div className="absolute inset-x-2 bottom-1 h-[2px] rounded-full bg-[#26333B]" />
        </div>
    )
}

export default function Page() {
    const [layout, setLayout] = useState<Layout>('steps')
    const [decor, setDecor] = useState<Decor>('both')
    const [sat, setSat] = useState(55)
    const [enter, setEnter] = useState(true)
    const [corner, setCorner] = useState(true)
    const k = sat / 100
    const G = pal(GGEGE_PALETTE.green, k, 0.02), B = pal(GGEGE_PALETTE.blue, k, 0.02)
    const chip = (on: boolean) => ({ background: on ? '#6FA6D1' : '#26333B', color: on ? '#0F171B' : '#C9D4DA' })

    let slideNo = 0
    const rows: React.ReactNode[] = []
    N.forEach((n, i) => {
        const left = i % 2 === 0
        const off = layout === 'flat' ? 0 : 22
        const tilt = layout === 'tilt' ? (left ? -0.8 : 0.8) : 0
        rows.push(
            <motion.div key={`r${n}`}
                initial={enter ? { x: left ? -50 : 50, opacity: 0 } : false}
                whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ type: 'spring', stiffness: 170, damping: 18 }}>
                <div className={`relative flex items-center gap-0 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] py-1 pr-1.5 ${corner ? 'pl-5' : 'pl-3'} transition-transform`}
                    style={{ marginLeft: left ? 0 : off, marginRight: left ? off : 0, transform: `rotate(${tilt}deg)` }}>
                    {corner && <span className="absolute -left-2 -top-2 z-10 scale-[.8]"><Num n={n} k={k} /></span>}
                    <div className="flex min-w-0 flex-1 items-center gap-2">{!corner && <Num n={n} k={k} />}<span className="min-w-0 text-sm font-black leading-tight text-[#F2F7FB]" style={{ overflowWrap: 'anywhere' }}>{EGE_TASK_SHORT[n]}</span></div>
                    <FramedBtn p={PR[n][0]} color={G} word="Теория" />
                    <FramedBtn p={PR[n][1]} color={B} word="Задачи" lock={n === 7} />
                </div>
            </motion.div>,
        )
        if (decor !== 'none' && (i + 1) % 3 === 0 && i < N.length - 1) {
            const j = Math.floor(i / 3)
            const walk = decor === 'walk' || (decor === 'both' && j % 2 === 1)
            if (walk) rows.push(<WalkCat key={`w${n}`} flip={j % 4 === 3} />)
            else rows.push(<SlideArt key={`s${n}`} i={slideNo++} side={j % 2 === 0 ? 'r' : 'l'} />)
        }
    })

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-2">
                <h1 className="text-xl font-extrabold">Вариант А: приглушённые цвета и живое меню</h1>
                <div className="sticky top-0 z-20 -mx-4 space-y-2 bg-[#161F23]/95 px-4 pb-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5"><span className="w-16 text-xs font-bold text-[#8FA0A8]">Сдвиг</span>
                        {LAYOUTS.map((x) => <button key={x.id} onClick={() => setLayout(x.id)} className="rounded-lg px-2.5 py-1 text-xs font-bold" style={chip(layout === x.id)}>{x.t}</button>)}</div>
                    <div className="flex flex-wrap items-center gap-1.5"><span className="w-16 text-xs font-bold text-[#8FA0A8]">Декор</span>
                        {DECORS.map((x) => <button key={x.id} onClick={() => setDecor(x.id)} className="rounded-lg px-2.5 py-1 text-xs font-bold" style={chip(decor === x.id)}>{x.t}</button>)}</div>
                    <div className="flex items-center gap-2"><span className="w-16 text-xs font-bold text-[#8FA0A8]">Цвет {sat}%</span>
                        <input type="range" min={20} max={100} value={sat} onChange={(e) => setSat(+e.target.value)} className="flex-1" />
                        </div>
                    <div className="flex flex-wrap items-center gap-1.5"><span className="w-16 text-xs font-bold text-[#8FA0A8]">Ещё</span>
                        <button onClick={() => setEnter(!enter)} className="rounded-lg px-2.5 py-1 text-xs font-bold" style={chip(enter)}>Выезд карточек</button>
                        <button onClick={() => setCorner(!corner)} className="rounded-lg px-2.5 py-1 text-xs font-bold" style={chip(corner)}>Номер на уголке</button></div>
                </div>
                <div className="space-y-2">{rows}</div>
            </div>
        </div>
    )
}
