// Шапка пошагового разбора (components/trainer-question.tsx): закреплена сверху, полоска из таблеток — по одной на этап
// (components/walk-segments.tsx, этапы из store/use-walk-progress.ts), между ними монеты. По пути ученика подбадривают.
// Когда страницу прокрутили вниз, шапка приглушается; на подбадривании снова яркая.

'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CircleCheck, X } from 'lucide-react'
import { WalkSegments, type CoinBurst } from '@/components/walk-segments'
import { useWalkStore } from '@/store/use-walk-progress'
import { cn } from '@/lib/utils'
import { claimWalkStars } from '@/actions/walk-stars'
import { WALK_STARS } from '@/lib/walkStars'
import { COIN_DROP_SOUND, playSound, preloadSound } from '@/lib/sound'

const CHEERS: { at: number; texts: string[] }[] = [
    { at: 0.25, texts: ['Четверть позади. Разогрелись', 'Первый кусок взят', 'Хорошо идёшь, не сворачивай'] },
    { at: 0.5, texts: ['Половина! Мозг в форме', 'Экватор пройден, это сильно', 'Уже половина. Вот это темп'] },
    { at: 0.75, texts: ['Три четверти. Финиш уже видно', 'Ты в ударе', 'Осталась всего четверть'] },
    { at: 0.9, texts: ['Последний рывок!', 'Чуть-чуть, и урок твой', 'Финишная прямая'] },
]
const CHEER_MS = 3500
const BURST_MS = 1750
// разбор знает только долю пройденного — показываем 12 таблеток (монеты ровно на четвертях)
const SHARE_SEGMENTS = 12

type Props = {
    onClose: () => void
    passedBefore: boolean
    seed: number
    // урок, за этапы которого положены монеты (первое прохождение ученика); null — без монет
    coinLessonId: number | null
}

export const WalkHeader = ({ onClose, passedBefore, seed, coinLessonId }: Props) => {
    const { value, done, total } = useWalkStore()
    const [cheer, setCheer] = useState<{ text: string; coins: number } | null>(null)
    useEffect(() => { if (coinLessonId) preloadSound(COIN_DROP_SOUND) }, [coinLessonId])
    const [burst, setBurst] = useState<CoinBurst | null>(null)
    useEffect(() => {
        if (!burst) return
        const t = setTimeout(() => setBurst(null), BURST_MS)
        return () => clearTimeout(t)
    }, [burst])
    const [scrolled, setScrolled] = useState(false)
    const reached = useRef<number | null>(null) // самая дальняя точка: назад и повтор сцены не хвалим второй раз
    useEffect(() => () => useWalkStore.setState({ value: null, done: null, total: null }), []) // следующий урок начинает с нуля

    useEffect(() => {
        if (value === null) return
        const prev = reached.current
        reached.current = Math.max(prev ?? value, value)
        if (prev === null) return
        const hit = CHEERS.filter((c) => prev < c.at && value >= c.at).pop()
        if (!hit) return
        const text = hit.texts[seed % hit.texts.length]
        setCheer({ text, coins: 0 })
        const stars = WALK_STARS.filter((at) => value >= at).length
        if (!coinLessonId || !WALK_STARS.some((at) => prev < at && value >= at)) return
        claimWalkStars(coinLessonId, stars).then(({ coins }) => {
            if (!coins) return
            setCheer({ text, coins })
            setBurst({ slot: stars - 1, coins, id: stars })
            playSound(COIN_DROP_SOUND)
        }).catch(() => null) // не дошло — доберётся в конце урока
    }, [value, seed, coinLessonId])
    useEffect(() => {
        if (!cheer) return
        const t = setTimeout(() => setCheer(null), CHEER_MS)
        return () => clearTimeout(t)
    }, [cheer])
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const quiet = scrolled && !cheer && !burst
    const segments = total ?? SHARE_SEGMENTS
    const filled = done ?? Math.floor((value ?? 0) * SHARE_SEGMENTS + 1e-6)

    return (
        <>
            <div className="h-[60px] shrink-0" aria-hidden />
            <div className="fixed inset-x-0 top-0 z-30 bg-[#151F24]">
                <div className={cn('mx-auto flex h-[60px] w-full max-w-xl flex-col justify-center gap-1 px-4 transition-opacity duration-500', quiet && 'opacity-60')}>
                    <div className="flex h-4 items-center justify-center pl-9 text-xs font-black leading-none" aria-live="polite">
                        {cheer ? (
                            <motion.span key={cheer.text} initial={{ opacity: 0, scale: 0.5, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ type: 'spring', bounce: 0.6 }} className="flex min-w-0 items-center gap-1.5 text-[#FFD66B]">
                                <span className="truncate">{cheer.text}</span>
                                {cheer.coins > 0 && (
                                    <motion.span initial={{ scale: 2.2 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.6 }} className="flex shrink-0 items-center gap-0.5 text-[#A1D151]">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        +{cheer.coins}<img src="/wardrobe/coins.webp" alt="монет" className="h-4 w-4 object-contain" />
                                    </motion.span>
                                )}
                            </motion.span>
                        ) : passedBefore ? (
                            <span className={cn('flex min-w-0 items-center gap-1.5 text-[#A1D151] transition-opacity duration-500', quiet && 'opacity-0')}>
                                <CircleCheck className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Урок уже пройден. Повторяем, ты молодец</span>
                            </span>
                        ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={onClose} aria-label="Выйти из урока" className="shrink-0 text-[#F2F7FB] transition-opacity hover:opacity-80">
                            <X size={24} />
                        </button>
                        <WalkSegments done={filled} total={segments} variant="quarters" coins={!!coinLessonId} burst={burst} />
                    </div>
                </div>
            </div>
        </>
    )
}
