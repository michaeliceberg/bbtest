'use client'

// Плашка «Давай кое-что заметим»: ученик должен сам увидеть закономерность (например, 6² + 8² = 10²).
// Сначала рисуется плашка, через ~500 мс выезжает ролик-прищур (public/squint-clips); он крутится по кругу,
// пока ученик не перешёл к следующей сцене (stopped = true), и тогда встаёт на паузу.
// Ролики 3, 5 и 6 выпадают чаще остальных. Выбор — только после монтирования (иначе сервер и браузер разойдутся).

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, Search, Sparkles } from 'lucide-react'

export const SQUINT_CLIPS = [1, 2, 3, 4, 5, 6] as const
export type SquintClip = (typeof SQUINT_CLIPS)[number]
const WEIGHT: Record<SquintClip, number> = { 1: 1, 2: 1, 3: 3, 4: 1, 5: 3, 6: 3 }

let lastClip: SquintClip | null = null
export const pickSquint = (): SquintClip => {
    const pool = SQUINT_CLIPS.filter((n) => n !== lastClip)
    const sum = pool.reduce((s, n) => s + WEIGHT[n], 0)
    let r = Math.random() * sum
    for (const n of pool) { r -= WEIGHT[n]; if (r <= 0) { lastClip = n; return n } }
    lastClip = pool[0]
    return pool[0]
}

export type SquintVariant = 'frame' | 'pill' | 'bubble' | 'banner'
// Какой вариант оформления стоит в уроках (выбор пользователя на /test-squint)
export const SQUINT_VARIANT: SquintVariant = 'frame'
export const SQUINT_TITLE = 'Давай кое-что заметим'

const GOLD = '#F2C35B', INK = '#10181C', PANEL = '#161F23'

// Ролик по кругу; stopped — встал на паузу (кадр остаётся)
const Loop = ({ n, stopped, className }: { n: SquintClip; stopped?: boolean; className?: string }) => {
    const ref = useRef<HTMLVideoElement>(null)
    useEffect(() => {
        const v = ref.current
        if (!v) return
        if (stopped) v.pause(); else v.play().catch(() => {})
    }, [stopped, n])
    return (
        <video ref={ref} key={n} src={`/squint-clips/squint${n}.webm`} poster={`/squint-clips/posters/squint${n}.webp`} muted loop autoPlay playsInline disablePictureInPicture preload="auto"
            className={`pointer-events-none h-full w-full object-cover ${className ?? ''}`} />
    )
}

const pop = { type: 'spring' as const, stiffness: 320, damping: 14 }

export const SquintPlate = ({ variant = 'frame', stopped, children, clip }: { variant?: SquintVariant; stopped?: boolean; children?: React.ReactNode; clip?: SquintClip }) => {
    const [n, setN] = useState<SquintClip | null>(null)
    const [on, setOn] = useState(false)
    useEffect(() => { setN(clip ?? pickSquint()) }, [clip])
    useEffect(() => { const t = setTimeout(() => setOn(true), 500); return () => clearTimeout(t) }, [])
    const clipEl = (cls: string, from: { x?: number; y?: number }) => n && on && (
        <motion.div className={cls} initial={{ ...from, scale: 0.4, opacity: 0, rotate: -10 }} animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }} transition={pop}>
            <Loop n={n} stopped={stopped} />
        </motion.div>
    )
    const body = children && <div className="px-4 pb-3 pt-1 text-center text-xl font-black leading-snug text-[#F2F7FB]">{children}</div>

    if (variant === 'frame') {
        // A. Рамка как у «ЗАПОМНИ», но голубая, ролик справа
        return (
            <div className="flex w-full items-center gap-3">
                <div className="min-w-0 flex-1 overflow-hidden rounded-xl" style={{ background: PANEL, border: '2px solid rgba(125, 211, 252, 0.85)', boxShadow: '0 0 14px -4px rgba(125, 211, 252, 0.45)' }}>
                    <div className="flex items-center justify-center gap-2 px-4 py-3 text-center text-lg font-black tracking-wide text-[#7DD3FC] md:text-xl"><Eye size={22} strokeWidth={3} />{SQUINT_TITLE}</div>
                    {children && <div className="px-4 py-3 text-center text-xl font-black text-[#F2F7FB]" style={{ borderTop: '1px solid rgba(125, 211, 252, 0.35)' }}>{children}</div>}
                </div>
                <div className="h-24 w-24 shrink-0 md:h-28 md:w-28">{clipEl('h-full w-full overflow-hidden rounded-2xl border-2 border-[#7DD3FC]', { x: 90 })}</div>
            </div>
        )
    }
    if (variant === 'pill') {
        // B. Карточка с ярлыком-заголовком сверху (как «ФИШКА ЗАДАЧИ»), ролик торчит слева над рамкой
        return (
            <motion.div initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="relative mt-24 w-full rounded-2xl border-[3px] px-4 pb-4 pt-6" style={{ borderColor: '#7DD3FC', background: '#10222B' }}>
                <div className="absolute -top-3.5 right-4 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-black tracking-wide" style={{ background: '#7DD3FC', color: INK }}>
                    <Search size={15} strokeWidth={3} /> {SQUINT_TITLE.toUpperCase()}
                </div>
                {n && on && (
                    <motion.div className="absolute -top-[92px] left-2 h-[116px] w-[116px] overflow-hidden rounded-2xl border-[3px] border-[#7DD3FC]" initial={{ y: 30, scale: 0.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={pop}>
                        <Loop n={n} stopped={stopped} />
                    </motion.div>
                )}
                <div className="min-h-[24px] text-center text-xl font-black leading-snug text-white">{children ?? <span className="text-[#7DD3FC]">Присмотрись к числам</span>}</div>
            </motion.div>
        )
    }
    if (variant === 'bubble') {
        // C. Круглый ролик слева, рядом облачко с речью героя
        return (
            <div className="flex w-full items-center gap-3">
                <div className="h-24 w-24 shrink-0 md:h-28 md:w-28">{clipEl('h-full w-full overflow-hidden rounded-full border-[3px] border-[#7DD3FC]', { x: -90 })}</div>
                <motion.div initial={{ opacity: 0, x: -12, scale: 0.92 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 0.5, ...pop }}
                    className="relative min-w-0 flex-1 rounded-2xl px-4 py-3" style={{ background: '#10222B', border: '2px solid rgba(125, 211, 252, 0.7)' }}>
                    <span className="absolute -left-[9px] top-1/2 h-4 w-4 -translate-y-1/2 rotate-45" style={{ background: '#10222B', borderLeft: '2px solid rgba(125, 211, 252, 0.7)', borderBottom: '2px solid rgba(125, 211, 252, 0.7)' }} />
                    <div className="text-center text-lg font-black leading-snug text-[#7DD3FC]">{SQUINT_TITLE}</div>
                    {children && <div className="mt-1 text-center text-xl font-black text-[#F2F7FB]">{children}</div>}
                </motion.div>
            </div>
        )
    }
    // D. Золотая плашка-баннер с блеском (как «Урок» на /trainer), ролик выглядывает из правого края
    return (
        <div className="relative w-full">
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={pop}
                className="lesson-pill relative flex min-h-[64px] items-center justify-center gap-2 rounded-2xl px-4 py-3 pr-28 text-center text-lg font-black tracking-wide md:text-xl" style={{ color: INK }}>
                <Sparkles size={20} strokeWidth={3} className="shrink-0" />{SQUINT_TITLE}
            </motion.div>
            <div className="absolute -top-6 right-1 h-24 w-24">{clipEl('h-full w-full overflow-hidden rounded-2xl border-[3px]', { x: 60, y: 20 })}</div>
            {body}
        </div>
    )
}

export { GOLD }
