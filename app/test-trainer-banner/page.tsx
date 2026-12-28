'use client'
// Тест: баннер темы в тренажёре с анимацией из темы (монета и кубик для вероятности, парабола, касательная, треугольник).
// Медаль уменьшена и уходит вниз вправо. Данные выдуманные.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { NavMedal } from '@/components/nav-sheet-ui'
import { HangarTopicArt } from '@/components/hangar-topic-art'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

/** Монета подбрасывается: взлёт, переворот (scaleY через cos), падение, отскок. Только transform. */
function CoinArt() {
    return (
        <svg viewBox="0 0 120 100" className="block h-full w-full" aria-hidden>
            <motion.ellipse cx="60" cy="90" rx="20" ry="4" fill="rgba(0,0,0,.28)" animate={{ scaleX: [1, 0.55, 1], opacity: [0.9, 0.35, 0.9] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            <motion.g animate={{ y: [0, -52, 0, -8, 0] }} transition={{ duration: 1.6, repeat: Infinity, times: [0, 0.4, 0.8, 0.9, 1], ease: 'easeInOut' }}>
                <motion.g animate={{ scaleY: [1, 0.1, 1, 0.1, 1, 0.1, 1] }} transition={{ duration: 1.6, repeat: Infinity, times: [0, 0.13, 0.27, 0.4, 0.53, 0.66, 0.8], ease: 'linear' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                    <circle cx="60" cy="62" r="22" fill="#F2C35B" stroke="#B8862E" strokeWidth="4" />
                    <circle cx="60" cy="62" r="14" fill="none" stroke="#B8862E" strokeWidth="2.5" />
                    <text x="60" y="69" textAnchor="middle" fontSize="19" fontWeight="900" fill="#8A5E16">Р</text>
                </motion.g>
            </motion.g>
        </svg>
    )
}

/** Кубик подпрыгивает и крутится, грани меняют точки. */
function DiceArt() {
    const dots: Record<number, [number, number][]> = { 1: [[0, 0]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }
    const [face, setFace] = useState(5)
    return (
        <svg viewBox="0 0 120 100" className="block h-full w-full" aria-hidden>
            <motion.ellipse cx="60" cy="90" rx="22" ry="4" fill="rgba(0,0,0,.28)" animate={{ scaleX: [1, 0.6, 1] }} transition={{ duration: 1.8, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            <motion.g animate={{ y: [0, -34, 0, -10, 0], rotate: [0, 120, 360, 380, 360] }} transition={{ duration: 1.8, repeat: Infinity, times: [0, 0.35, 0.7, 0.85, 1], ease: 'easeInOut' }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }} onAnimationComplete={() => setFace([1, 3, 5, 6][Math.floor(Math.random() * 4)])}>
                <rect x="36" y="42" width="48" height="48" rx="10" fill="#F2F7FB" stroke="#9AA7B0" strokeWidth="3" />
                {dots[face].map(([x, y], i) => <circle key={i} cx={60 + x * 13} cy={66 + y * 13} r="4.4" fill="#1B252A" />)}
            </motion.g>
        </svg>
    )
}

type Topic = { id: string; title: string; n: number; color: { button: string; bottom: string }; pct: number; ege: number[]; Art: () => React.ReactElement }
const TOPICS: Topic[] = [
    { id: 'prob', title: 'Вероятность', n: 4, color: GGEGE_PALETTE.orange, pct: 52, ege: [4, 5], Art: () => <div className="grid h-full w-full grid-cols-2"><CoinArt /><DiceArt /></div> },
    { id: 'par', title: 'Парабола', n: 7, color: GGEGE_PALETTE.purple, pct: 20, ege: [11], Art: () => <div className="flex h-full items-center"><HangarTopicArt task={11} /></div> },
    { id: 'der', title: 'Производная', n: 9, color: GGEGE_PALETTE.green, pct: 100, ege: [8], Art: () => <div className="flex h-full items-center"><HangarTopicArt task={8} /></div> },
    { id: 'tri', title: 'Планиметрия', n: 2, color: GGEGE_PALETTE.blue, pct: 74, ege: [1, 3], Art: () => <div className="flex h-full items-center"><HangarTopicArt task={1} /></div> },
]

const Key = ({ tasks }: { tasks: number[] }) => (
    <span className="inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-black/30 py-1 pl-2 pr-1">
        <span className="text-[13px] font-bold leading-none text-white">Открывает в задачнике разделы</span>
        {tasks.map((n) => <span key={n} className="flex h-6 min-w-6 items-center justify-center rounded-[6px] px-1 text-[13px] font-black leading-none" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E' }}>{n}</span>)}
    </span>
)

const base = (t: Topic) => ({ background: `linear-gradient(135deg, ${t.color.button}, ${t.color.bottom})`, borderBottomColor: t.color.bottom })
const cls = 'relative block w-full overflow-hidden rounded-2xl border-b-[6px] px-4 pb-3.5 pt-4 text-left text-white active:border-b-0'

/* Сейчас: медаль 80 справа, больше ничего */
function Now({ t }: { t: Topic }) {
    return (
        <button className={cls} style={base(t)}>
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold tracking-tight">{t.title}</h2>
                <span className="flex items-center gap-2"><span className="-my-3 -mr-1"><NavMedal percent={t.pct} size={80} onColor /></span><ChevronDown className="h-5 w-5 -rotate-90 opacity-80" /></span></div>
            <p className="mt-1 text-sm text-white/80">Тема {t.n}</p><div className="mt-1.5"><Key tasks={t.ege} /></div>
        </button>
    )
}
/* А. Анимация в тёмном «окошке» справа, медаль маленькая внизу справа */
function A({ t }: { t: Topic }) {
    return (
        <button className={cls} style={base(t)}>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1"><h2 className="text-xl font-bold tracking-tight">{t.title}</h2><p className="mt-1 text-sm text-white/80">Тема {t.n}</p></div>
                <span className="h-[84px] w-[132px] shrink-0 overflow-hidden rounded-xl bg-black/30 ring-2 ring-white/15"><t.Art /></span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-2"><Key tasks={t.ege} /><span className="-mb-1 -mr-1 shrink-0"><NavMedal percent={t.pct} size={44} onColor /></span></div>
        </button>
    )
}
/* Б. Анимация крупно и бледно на фоне справа, без окошка; медаль маленькая внизу справа */
function B({ t }: { t: Topic }) {
    return (
        <button className={cls} style={base(t)}>
            <span className="pointer-events-none absolute -right-3 top-1 h-[110px] w-[190px] opacity-60"><t.Art /></span>
            <div className="relative"><h2 className="text-xl font-bold tracking-tight">{t.title}</h2><p className="mt-1 text-sm text-white/80">Тема {t.n}</p></div>
            <div className="relative mt-5 flex items-end justify-between gap-2"><Key tasks={t.ege} /><span className="-mb-1 -mr-1 shrink-0"><NavMedal percent={t.pct} size={44} onColor /></span></div>
        </button>
    )
}
/* В. Круглый «иллюминатор» с анимацией справа сверху, под ним медаль-значок */
function C({ t }: { t: Topic }) {
    return (
        <button className={cls} style={base(t)}>
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1"><h2 className="text-xl font-bold tracking-tight">{t.title}</h2><p className="mt-1 text-sm text-white/80">Тема {t.n}</p><div className="mt-2"><Key tasks={t.ege} /></div></div>
                <span className="relative shrink-0"><span className="block h-[92px] w-[92px] overflow-hidden rounded-full bg-black/30 ring-[3px] ring-white/25"><span className="block h-full w-full scale-[1.25]"><t.Art /></span></span>
                    <span className="absolute -bottom-2 -right-2"><NavMedal percent={t.pct} size={38} onColor /></span></span>
            </div>
        </button>
    )
}

const VARS = [{ id: 'Сейчас', C: Now, t: 'Как сейчас: пустая плашка, медаль крупно' }, { id: 'А', C: A, t: 'А. Анимация в окошке справа, медаль мелко внизу' }, { id: 'Б', C: B, t: 'Б. Анимация фоном справа, без окошка' }, { id: 'В', C: C, t: 'В. Круглый иллюминатор, медаль на его краю' }]

export default function Page() {
    const [v, setV] = useState(1)
    const V = VARS[v]
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Баннер темы в тренажёре</h1>
                <div className="flex flex-wrap gap-1.5">{VARS.map((x, k) => <button key={x.id} onClick={() => setV(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: v === k ? '#6FA6D1' : '#26333B', color: v === k ? '#0F171B' : '#C9D4DA' }}>{x.id}</button>)}</div>
                <p className="text-sm font-black text-[#F2C35B]">{V.t}</p>
                <div className="space-y-4">{TOPICS.map((t) => <V.C key={t.id} t={t} />)}</div>
            </div>
        </div>
    )
}
