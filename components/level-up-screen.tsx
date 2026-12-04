// components/level-up-screen.tsx
//
// Экран «Новый уровень!» во весь экран (2026-09-25, вместо центральной
// модалки level-up-modal.tsx). Два стиля — 'metal' (игровой) и 'cozy'
// (тёплый), общий каркас components/celebration-shell.tsx. Персонаж уровня —
// тот же Lottie, что на карточке уровня (public/Lottie/lvl/lvlN.json, 3 уровня
// на персонажа). При показе играет /snd-lvlup.mp3. Тест: /test-level-up.

'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Gem } from 'lucide-react'
import { CelebrationShell } from '@/components/celebration-shell'
import { COZY, type UiTheme } from '@/lib/cozyTheme'
import { playSound, preloadSound, LEVEL_UP_SOUND } from '@/lib/sound'
import Lottie from '@/components/lottie-player'
import { levelCasesBetween } from '@/lib/xp'
import { newProfession } from '@/lib/professions'
import { careerGearAt, gearIcon, gearList } from '@/lib/careerGear'
import { showGaga } from '@/components/gaga-buddy'

// Lottie грузится через общую обёртку (JSON — по URL, не в бандле)

// Сколько персонажей lvlN.json лежит в public/Lottie/lvl (если добавятся —
// поднять; несуществующий файл всё равно откатится на lvl1).
const LVL_LOTTIE_COUNT = 5
const ACCENT = '#A78BFA'

export type LevelUpEvent = { id: number; oldLevel: number; newLevel: number; gemsAwarded: number }

type Props = {
    event: LevelUpEvent | null
    onClose: () => void
    theme?: UiTheme
    // fixed поверх приложения (глобальный провайдер) или обычный блок.
    overlay?: boolean
}

const useLevelLottie = (level: number) => {
    const [data, setData] = useState<object | null>(null)
    useEffect(() => {
        let alive = true
        const idx = Math.min(Math.max(1, Math.ceil(level / 3)), LVL_LOTTIE_COUNT)
        const load = (src: string) => fetch(src).then((r) => (r.ok ? r.json() : Promise.reject()))
        load(`/Lottie/lvl/lvl${idx}.json`)
            .catch(() => load('/Lottie/lvl/lvl1.json'))
            .then((d) => alive && setData(d))
            .catch(() => {})
        return () => {
            alive = false
        }
    }, [level])
    return data
}

export const LevelUpScreen = ({ event, onClose, theme = 'metal', overlay = true }: Props) => {
    const cozy = theme === 'cozy'
    const lottie = useLevelLottie(event?.newLevel ?? 1)

    useEffect(() => {
        preloadSound(LEVEL_UP_SOUND)
    }, [])
    useEffect(() => {
        // с вещами профессии гусь выходит позже: его облачко не должно закрывать награды, пока они прилетают
        if (event) { playSound(LEVEL_UP_SOUND); showGaga('levelup', { delayMs: careerGearAt(event.newLevel) ? 4600 : 1300 }) }
    }, [event?.id]) // eslint-disable-line react-hooks/exhaustive-deps

    if (!event) return null

    const job = newProfession(event.oldLevel, event.newLevel)
    const gear = job ? careerGearAt(event.newLevel) : undefined
    // с новой профессией награды прилетают после неё, шутки и вещей
    const rewardDelay = gear ? 2.5 : job ? 1.9 : 0.85

    const titleStyle = cozy
        ? { color: COZY.headline, textShadow: `0 3px 0 ${COZY.headlineShadow}, 0 6px 0 rgba(0,0,0,0.35)` }
        : { color: '#EDE4FF', textShadow: `0 0 18px ${ACCENT}AA` }
    const numberStyle = cozy
        ? { color: '#FFF1DC', textShadow: `0 5px 0 ${COZY.headlineShadow}, 0 10px 0 rgba(0,0,0,0.3)` }
        : { color: '#FFFFFF', textShadow: `0 0 28px ${ACCENT}, 0 0 60px ${ACCENT}88` }

    return (
        <CelebrationShell
            key={event.id}
            theme={theme}
            accent={ACCENT}
            starsTier="mythic"
            confetti
            overlay={overlay}
            buttonLabel="Продолжить"
            onButton={onClose}
            cozyButton={{ fill: '#C9AEF5', edge: '#8E6FC7' }}
        >
            <motion.p
                initial={{ opacity: 0, y: -10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5, duration: 0.6 }}
                className="text-3xl font-black uppercase tracking-wide"
                style={titleStyle}
            >
                GG! Новый уровень!
            </motion.p>

            {/* Персонаж уровня */}
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.5, duration: 0.7, delay: 0.1 }}
                className={`relative mt-3 ${gear ? 'h-24 w-24' : job ? 'h-32 w-32' : 'h-44 w-44'}`}
            >
                {/* Тёплый стиль — Lottie прямо на фоне, без подложки. */}
                {!cozy && <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(closest-side, ${ACCENT}55, transparent)` }} />}
                {lottie && <Lottie animationData={lottie} loop autoplay className="relative h-full w-full" />}
            </motion.div>

            {/* Было → стало */}
            <div className={`flex items-center justify-center gap-4 ${job ? 'mt-3' : 'mt-5'}`}>
                <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-4xl font-black line-through decoration-4"
                    style={{ color: cozy ? '#8C7B66' : '#5C6B73' }}
                >
                    {event.oldLevel}
                </motion.span>
                <ArrowRight className="h-8 w-8 shrink-0" style={{ color: cozy ? COZY.honey : ACCENT }} />
                <motion.span
                    initial={{ scale: 3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', bounce: 0.6, duration: 0.8, delay: 0.45 }}
                    className={`inline-block font-black leading-none ${job ? 'text-7xl' : 'text-8xl'}`}
                    style={numberStyle}
                >
                    {event.newLevel}
                </motion.span>
            </div>

            {job ? (
                <div className="mt-3 flex w-full max-w-xs flex-col items-center gap-2 px-3">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.9, type: 'spring', bounce: 0.55 }}
                        className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-[#8A6A22] bg-[#2E2714] py-2 pl-2 pr-4 text-left"
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFD66B] text-[#231F12]">
                            <job.icon className="h-6 w-6" />
                        </span>
                        <span>
                            <span className="block text-[11px] font-black uppercase tracking-wide text-[#C9B27A]">Новая профессия</span>
                            <span className="block text-lg font-black leading-tight text-[#FFD66B]">{job.title}</span>
                        </span>
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.4 }}
                        className="text-center text-sm font-bold leading-snug text-[#F2F7FB]"
                    >
                        {job.joke}
                    </motion.p>
                    {gear && (
                        <div className="flex flex-col items-center gap-1">
                            <div className="flex gap-3">
                                {gearList(gear).map(([id, name], i) => (
                                    <motion.span
                                        key={id}
                                        initial={{ opacity: 0, y: -30, scale: 0.5 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ delay: 1.9 + i * 0.25, type: 'spring', bounce: 0.55 }}
                                        className="flex h-[68px] w-[68px] items-center justify-center rounded-2xl border-2 border-b-4 border-[#8A6A22] bg-[radial-gradient(circle_at_50%_40%,#E8CF8A,#5F4B1E)] p-1.5"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={gearIcon(id)} alt={name} className={`h-full w-full ${id.startsWith('bg-') ? 'rounded-xl object-cover' : 'object-contain'}`} />
                                    </motion.span>
                                ))}
                            </div>
                            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.3 }} className="text-[11px] font-black uppercase tracking-wide text-[#C9B27A]">
                                Уже в гардеробе
                            </motion.span>
                        </div>
                    )}
                </div>
            ) : (
                <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="mt-4 text-lg font-bold"
                    style={{ color: cozy ? '#D9C4A3' : '#9AA7B0' }}
                >
                    Теперь ты на уровне {event.newLevel}
                </motion.p>
            )}

            {event.gemsAwarded > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: rewardDelay, type: 'spring', bounce: 0.55 }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-lg font-black"
                    style={
                        cozy
                            ? { background: '#2C5566', color: '#BFEFFF', border: '3px solid #8FD3F0', boxShadow: '0 4px 0 #4F97B8' }
                            : { background: 'rgba(56,189,248,0.12)', color: '#7DD3FC', border: '1px solid rgba(56,189,248,0.4)' }
                    }
                >
                    <Gem className="h-5 w-5" />+{event.gemsAwarded}
                </motion.div>
            )}

            {levelCasesBetween(event.oldLevel, event.newLevel) > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: rewardDelay + 0.3, type: 'spring', bounce: 0.55 }}
                    className="mt-3 inline-flex items-center gap-3 rounded-xl px-4 py-2 text-base font-black"
                    style={
                        cozy
                            ? { background: '#2C5566', color: '#BFEFFF', border: '3px solid #8FD3F0', boxShadow: '0 4px 0 #4F97B8' }
                            : { background: 'rgba(0,197,255,0.12)', color: '#7FE0FF', border: '1px solid rgba(0,197,255,0.45)' }
                    }
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/chests/rare0001.svg" alt="" className="h-9 w-9 object-contain" />
                    + Редкий кейс
                </motion.div>
            )}
        </CelebrationShell>
    )
}
