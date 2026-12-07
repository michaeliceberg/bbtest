'use client'

// Сюрприз первой настоящей пиццы: конверт → котик-волшебник → грамота «Легенда пиццы» с кодом.
// Всё строго по очереди, только transform/opacity. Показывается, пока ученик не закрыл грамоту.

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Check, Copy, Mail, Sparkle } from 'lucide-react'
import { markPizzaSurpriseSeen } from '@/actions/pizza-legend'
import { CASE_PRIZE_SOUND, playSound, preloadSound, WIN_SOUND } from '@/lib/sound'
import { ruDate } from '@/lib/ruDate'

type Props = { number: number; name: string; code: string; validUntil: string | null; demo?: boolean }

const SPARKS: [number, number, number, number][] = [[8, 18, 0, 20], [86, 14, 0.5, 26], [14, 62, 1.1, 14], [90, 56, 0.2, 18], [76, 36, 1.6, 12], [24, 32, 0.8, 11]]

function Sparks() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0">
            {SPARKS.map(([x, y, d, s]) => <Sparkle key={x} className="hint-fx-twinkle absolute fill-[#FFD66B] text-[#FFD66B]" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }} />)}
        </div>
    )
}

const appear = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, type: 'spring' as const, stiffness: 260, damping: 20 },
})

const BTN = 'w-full rounded-2xl border-b-4 py-3 text-lg font-black active:border-b-0'

export function PizzaSurprise({ number, name, code, validUntil, demo }: Props) {
    const router = useRouter()
    const [stage, setStage] = useState<'envelope' | 'magic' | 'legend' | 'closed'>('envelope')
    const [copied, setCopied] = useState(false)

    useEffect(() => { preloadSound(WIN_SOUND); preloadSound(CASE_PRIZE_SOUND) }, [])
    useEffect(() => {
        if (stage !== 'magic') return
        const t = setTimeout(() => { playSound(CASE_PRIZE_SOUND, 0.4); setStage('legend') }, 3400)
        return () => clearTimeout(t)
    }, [stage])
    useEffect(() => {
        if (stage === 'closed') return
        const prev = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.body.style.overflow = prev }
    }, [stage])

    if (stage === 'closed') return null

    const copy = async () => {
        try { await navigator.clipboard.writeText(code); setCopied(true) } catch { /* код виден, можно переписать */ }
    }
    const close = async (toHall: boolean) => {
        setStage('closed')
        if (demo) return
        await markPizzaSurpriseSeen()
        if (toHall) router.push('/pizza-hall')
    }

    return (
        <div role="dialog" aria-modal="true" aria-label="Сюрприз: легенда пиццы" className="fixed inset-0 z-[200] overflow-y-auto"
            style={{ background: 'radial-gradient(120% 90% at 50% 40%, #4A2C80 0%, #161F23 75%)' }}>
            <Sparks />
            <div className="relative mx-auto flex min-h-full max-w-sm flex-col items-center justify-center gap-4 px-5 py-6 text-center text-white">
                {stage === 'envelope' && (
                    <>
                        <motion.p {...appear(0.1)} className="text-2xl font-black">{name}, тебе письмо</motion.p>
                        <motion.button type="button" aria-label="Открыть конверт" onClick={() => { playSound(WIN_SOUND, 0.35); setStage('magic') }}
                            initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: [0, -5, 5, -3, 0] }}
                            transition={{ scale: { delay: 0.6, type: 'spring', stiffness: 240, damping: 14 }, rotate: { delay: 1.4, duration: 0.9, repeat: Infinity, repeatDelay: 1.2 } }}
                            className="flex h-40 w-52 items-center justify-center rounded-3xl border-b-8 border-[#B9852F] bg-[#F2C35B] active:border-b-0">
                            <Mail className="h-24 w-24 text-[#5A3A0E]" strokeWidth={1.6} />
                        </motion.button>
                        <motion.p {...appear(1.1)} className="text-sm font-bold text-[#C9B8EE]">Отправитель: один знакомый котик</motion.p>
                    </>
                )}

                {stage === 'magic' && (
                    <>
                        <motion.img src="/hangar/life/cat-hint-wizard.webp" alt="Котик-волшебник" draggable={false}
                            initial={{ scale: 0.4, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                            className="h-64 w-full object-contain" />
                        <motion.p {...appear(0.7)} className="text-xl font-black">Колдую по науке</motion.p>
                        <motion.p {...appear(1.7)} className="text-2xl font-black text-[#FFD66B]">Знания, превратитесь в пиццу</motion.p>
                    </>
                )}

                {stage === 'legend' && (
                    <>
                        <motion.div initial={{ scale: 0.3, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                            className="w-full rounded-3xl border-4 border-[#F2C35B] bg-[#241B3A] p-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/dodoPizza.png" alt="" className="mx-auto h-20 object-contain" />
                            <p className="mt-2 text-3xl font-black leading-tight text-[#FFD66B]">Легенда пиццы №{number}</p>
                            <p className="mt-1 text-base font-bold">{number === 1 ? 'Первая пицца за всю историю ggege' : 'Знания официально съедобны'}</p>
                            <p className="mt-3 rounded-xl bg-[#161F23] px-3 py-2 text-sm font-bold leading-snug text-[#C9D3D9]">
                                Объём пиццы радиуса z и толщины a равен<br />
                                <span className="text-lg font-black text-white">Pi · z · z · a</span>
                            </p>
                        </motion.div>
                        <motion.button {...appear(0.9)} type="button" onClick={copy} className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-[#F2C35B] bg-[#F2C35B]/10 py-2">
                            <span className="font-mono text-2xl font-black tracking-wider text-[#FFD66B]">{code}</span>
                            <span className="flex items-center gap-1 text-xs font-bold text-[#C9D3D9]">
                                {copied ? <><Check className="h-3.5 w-3.5" />Скопировано</> : <><Copy className="h-3.5 w-3.5" />Скопировать</>}
                            </span>
                        </motion.button>
                        <motion.p {...appear(1.3)} className="text-sm font-bold leading-snug text-[#C9D3D9]">
                            1000 ₽ в Додо Пицце{validUntil ? `, до ${ruDate(validUntil)}` : ''}.<br />Сдачи нет: добери напиток.
                        </motion.p>
                        <motion.p {...appear(1.7)} className="text-sm font-black leading-snug text-[#FFB25A]">
                            Получишь пиццу — пришли фото, если хочешь.<br />За него гусю секретная вещь.
                        </motion.p>
                        <motion.div {...appear(2.1)} className="flex w-full flex-col gap-2">
                            <button type="button" onClick={() => close(true)} className={`${BTN} border-[#4E9B2F] bg-[#78C93C] text-[#10181C]`}>В зал славы</button>
                            <button type="button" onClick={() => close(false)} className={`${BTN} border-[#1B262B] bg-[#2E3C43] text-white`}>Пойду за пиццей</button>
                        </motion.div>
                    </>
                )}
            </div>
        </div>
    )
}
