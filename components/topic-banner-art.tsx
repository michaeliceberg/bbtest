'use client'
// Анимация-визитка темы для баннера в тренажёре (выбор пользователя 2026-12-28, вариант А: окошко справа):
// вероятность — подбрасываемая монета и кубик, остальные — чертежи из ангара (components/hangar-topic-art.tsx).
import { useEffect, useState } from 'react'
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


const NUM_SETS: [number, number, number][] = [[221, 13, 17], [91, 7, 13], [143, 11, 13], [187, 11, 17]]

/** Теория чисел: число раскладывается на два множителя (221 = 13 × 17), потом следующий пример. Плитки выпрыгивают баунсом, только transform/opacity. */
export function NumbersArt() {
    const [i, setI] = useState(0)
    useEffect(() => { const t = setInterval(() => setI((v) => (v + 1) % NUM_SETS.length), 2600); return () => clearInterval(t) }, [])
    const [n, a, b] = NUM_SETS[i]
    const tile = (x: number, y: number, w: number, text: string, fill: string, delay: number) => (
        <motion.g key={`${i}-${text}`} initial={{ y: -14, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 14, delay }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={x} y={y} width={w} height="30" rx="8" fill={fill} stroke="rgba(0,0,0,.25)" strokeWidth="2" />
            <text x={x + w / 2} y={y + 21} textAnchor="middle" fontSize="18" fontWeight="900" fill="#10181C">{text}</text>
        </motion.g>
    )
    return (
        <svg viewBox="0 0 120 100" className="block h-full w-full" aria-hidden>
            {tile(30, 12, 60, String(n), '#F2F7FB', 0)}
            <motion.path key={`l${i}`} d="M52 44 L34 60 M68 44 L86 60" stroke="#9AA7B0" strokeWidth="2.5" strokeLinecap="round" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.3 }} />
            {tile(10, 62, 46, String(a), '#9B7BE8', 0.9)}
            {tile(64, 62, 46, String(b), '#6C9FC9', 1.2)}
            <motion.text key={`x${i}`} x="60" y="82" textAnchor="middle" fontSize="16" fontWeight="900" fill="#F2F7FB" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>×</motion.text>
        </svg>
    )
}

const NUM_RE = /чисел|делител|остат|ЕГЭ 19|№19/i
const isNumberTheory = (title: string, egeTasks?: number[]) => NUM_RE.test(title) || ((egeTasks ?? []).includes(19) && !hasTopicArt(19))

/** Какое задание ЕГЭ «рисует» тему: первое из ключевых, у которого есть картинка. */
export function topicArtTask(egeTasks?: number[]): number | null {
    return (egeTasks ?? []).find((n) => hasTopicArt(n)) ?? null
}

/** null, если для темы картинки нет (тогда баннер остаётся как был). */
export function TopicBannerArt({ title, egeTasks }: { title: string; egeTasks?: number[] }) {
    if (/вероятн|монет|кост|кубик/i.test(title)) return <div className="grid h-full w-full grid-cols-2"><CoinArt /><DiceArt /></div>
    if (isNumberTheory(title, egeTasks)) return <NumbersArt />
    const task = topicArtTask(egeTasks)
    return task ? <div className="flex h-full items-center"><HangarTopicArt task={task} /></div> : null
}
export function hasBannerArt(title: string, egeTasks?: number[]) { return /вероятн|монет|кост|кубик/i.test(title) || isNumberTheory(title, egeTasks) || topicArtTask(egeTasks) != null }

/** Окошко с анимацией темы для серверной страницы раздела (hasBannerArt нельзя вызывать из серверного компонента: он в клиентском модуле). */
export function SectionBannerArt({ title, egeTasks }: { title: string; egeTasks?: number[] }) {
    if (!hasBannerArt(title, egeTasks)) return null
    return <span className="relative block h-[84px] w-[132px] shrink-0 overflow-hidden rounded-xl bg-black/30 ring-2 ring-white/15"><TopicBannerArt title={title} egeTasks={egeTasks} /></span>
}
