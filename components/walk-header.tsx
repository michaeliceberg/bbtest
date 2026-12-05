// Шапка пошагового разбора (components/trainer-question.tsx): закреплена сверху, полоска идёт по этапам
// (store/use-walk-progress.ts), на 1/4, 1/2 и 3/4 загораются звёзды, по пути ученика подбадривают.
// Когда страницу прокрутили вниз, шапка приглушается; на подбадривании снова яркая.

'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CircleCheck, Flag, Star, X } from 'lucide-react'
import TrainerProgressBar from '@/components/trainer-progress-bar'
import { useWalkStore } from '@/store/use-walk-progress'
import { declensionRu } from '@/usefulFunctions'
import { cn } from '@/lib/utils'
import { claimWalkStars } from '@/actions/walk-stars'
import { WALK_STARS, WALK_STAR_COINS } from '@/lib/walkStars'
import { COIN_DROP_SOUND, playSound, preloadSound } from '@/lib/sound'

const CHEERS: { at: number; texts: string[] }[] = [
    { at: 0.25, texts: ['Четверть позади. Разогрелись', 'Первая звезда твоя', 'Хорошо идёшь, не сворачивай'] },
    { at: 0.5, texts: ['Половина! Мозг в форме', 'Экватор пройден, это сильно', 'Уже половина. Вот это темп'] },
    { at: 0.75, texts: ['Три четверти. Финиш уже видно', 'Третья звезда. Ты в ударе', 'Осталась всего четверть'] },
    { at: 0.9, texts: ['Последний рывок!', 'Чуть-чуть, и урок твой', 'Финишная прямая'] },
]
const CHEER_MS = 3500

type Props = {
    onClose: () => void
    passedBefore: boolean
    streak: number
    seed: number
    // урок, за звёзды которого положены монеты (первое прохождение ученика); null — без монет
    coinLessonId: number | null
}

export const WalkHeader = ({ onClose, passedBefore, streak, seed, coinLessonId }: Props) => {
    const { value, done, total } = useWalkStore()
    const percent = value ?? 0
    const [cheer, setCheer] = useState<{ text: string; coins: number } | null>(null)
    useEffect(() => { if (coinLessonId) preloadSound(COIN_DROP_SOUND) }, [coinLessonId])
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

    const quiet = scrolled && !cheer
    const left = total !== null && done !== null ? total - done - 1 : null

    return (
        <>
            <div className="h-[68px] shrink-0" aria-hidden />
            <div className="fixed inset-x-0 top-0 z-30 bg-[#151F24]">
                <div className={cn('mx-auto flex h-[68px] w-full max-w-xl items-center gap-3 px-4 transition-opacity duration-500', quiet && 'opacity-60')}>
                    <button type="button" onClick={onClose} aria-label="Выйти из урока" className="shrink-0 text-[#F2F7FB] transition-opacity hover:opacity-80">
                        <X size={24} />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex h-4 items-center justify-center text-xs font-black leading-none" aria-live="polite">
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
                                <span className={cn('flex items-center gap-1.5 text-[#A1D151] transition-opacity duration-500', quiet && 'opacity-0')}>
                                    <CircleCheck className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Урок уже пройден. Повторяем, ты молодец</span>
                                </span>
                            ) : coinLessonId ? (
                                <span className={cn('flex items-center gap-1 text-[#B9C6CF] transition-opacity duration-500', quiet && 'opacity-0')}>
                                    Каждая звезда даёт +{WALK_STAR_COINS}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/wardrobe/coins.webp" alt="монет" className="h-4 w-4 object-contain" />
                                </span>
                            ) : null}
                        </div>
                        <div className="relative flex items-center gap-2">
                            <div className="relative flex flex-1">
                                <TrainerProgressBar percent={percent * 100} streak={streak} />
                                {WALK_STARS.map((at) => {
                                    const lit = percent >= at
                                    return (
                                        <span key={at} className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${at * 100}%` }}>
                                            <motion.span key={String(lit)} className="block" initial={lit ? { scale: 2.4, rotate: -90 } : false} animate={{ scale: 1, rotate: 0 }}
                                                transition={{ type: 'spring', bounce: 0.6, duration: 0.8 }}>
                                                <Star className={cn('h-4 w-4', lit ? 'fill-[#FFD66B] text-[#8A6A22]' : 'fill-[#2A3A4A] text-[#5C6B73]')} />
                                            </motion.span>
                                        </span>
                                    )
                                })}
                            </div>
                            <Flag className={cn('h-4 w-4 shrink-0', percent >= 0.9 ? 'fill-[#A1D151] text-[#A1D151]' : 'text-[#5C6B73]')} />
                        </div>
                        <div className="h-3 text-[11px] font-bold leading-none text-[#8B98A1]">
                            {left !== null
                                ? <>Этап {done! + 1} из {total}{left > 0 ? ` · ещё ${left} ${declensionRu(left, 'этап', 'этапа', 'этапов')}` : ' · это последний'}</>
                                : <>Пройдено {Math.round(percent * 100)}%</>}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
