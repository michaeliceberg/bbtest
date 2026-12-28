'use client'
// Анимация-визитка темы для баннера в тренажёре (выбор пользователя 2026-12-28, вариант А: окошко справа):
// вероятность — подбрасываемая монета и кубик, остальные — чертежи из ангара (components/hangar-topic-art.tsx).
import { useState } from 'react'
import { motion } from 'framer-motion'
import { HangarTopicArt, hasTopicArt } from '@/components/hangar-topic-art'

/** Монета подбрасывается: взлёт, переворот (scaleY через cos), падение, отскок. Только transform. */
export function CoinArt() {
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
export function DiceArt() {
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


/** Какое задание ЕГЭ «рисует» тему: первое из ключевых, у которого есть картинка. */
export function topicArtTask(egeTasks?: number[]): number | null {
    return (egeTasks ?? []).find((n) => hasTopicArt(n)) ?? null
}

/** null, если для темы картинки нет (тогда баннер остаётся как был). */
export function TopicBannerArt({ title, egeTasks }: { title: string; egeTasks?: number[] }) {
    if (/вероятн|монет|кост|кубик/i.test(title)) return <div className="grid h-full w-full grid-cols-2"><CoinArt /><DiceArt /></div>
    const task = topicArtTask(egeTasks)
    return task ? <div className="flex h-full items-center"><HangarTopicArt task={task} /></div> : null
}
export function hasBannerArt(title: string, egeTasks?: number[]) { return /вероятн|монет|кост|кубик/i.test(title) || topicArtTask(egeTasks) != null }
