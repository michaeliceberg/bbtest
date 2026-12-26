'use client'
// Картинка-визитка темы в плашке ангара: что внутри раздела (график, парабола, касательная, экстремумы, треугольник).
// Линии дорисовываются по кругу с паузой. Только SVG, без фильтров. Номера — задания ЕГЭ (taskOfSlot).
import { motion } from 'framer-motion'

const W = 220, H = 96
const GRID = '#2A363C', AXIS = '#5C6B73', WHITE = '#F2F7FB', BLUE = '#53ADEF', GREEN = '#78C93C', GOLD = '#F2C35B', VIOLET = '#B28CFF'

/** Дорисовывается слева направо, держится, потом снова. */
function Draw({ d, color, width = 3, delay = 0, dash }: { d: string; color: string; width?: number; delay?: number; dash?: string }) {
    return (
        <motion.path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}
            initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 1] }}
            transition={{ duration: 4.2, delay, times: [0, 0.4, 0.92, 1], repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }} />
    )
}
function Dot({ x, y, color, delay }: { x: number; y: number; color: string; delay: number }) {
    return (
        <motion.circle cx={x} cy={y} r={4.5} fill={color} stroke="#10181C" strokeWidth={1.5}
            initial={{ scale: 0 }} animate={{ scale: [0, 1.5, 1, 1, 0] }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            transition={{ duration: 4.2, delay, times: [0, 0.08, 0.16, 0.92, 1], repeat: Infinity, repeatDelay: 0.6 }} />
    )
}
function Axes() {
    const v = [], h = []
    for (let x = 20; x < W; x += 20) v.push(<line key={`v${x}`} x1={x} y1={6} x2={x} y2={H - 6} stroke={GRID} strokeWidth={1} />)
    for (let y = 16; y < H; y += 20) h.push(<line key={`h${y}`} x1={6} y1={y} x2={W - 6} y2={y} stroke={GRID} strokeWidth={1} />)
    return <>{v}{h}<line x1={6} y1={H - 16} x2={W - 6} y2={H - 16} stroke={AXIS} strokeWidth={1.5} /><line x1={W / 2} y1={4} x2={W / 2} y2={H - 4} stroke={AXIS} strokeWidth={1.5} /></>
}

const ARTS: Record<number, () => React.ReactNode> = {
    // 11 — графики: парабола и прямая, точки пересечения
    11: () => (<>
        <Axes />
        <Draw d="M 52 6 Q 110 150 168 6" color={BLUE} width={3.5} />
        <Draw d="M 20 70 L 200 22" color={GOLD} width={3} delay={1.2} />
        <Dot x={91} y={52} color={GREEN} delay={2.6} />
        <Dot x={150} y={35} color={GREEN} delay={2.9} />
    </>),
    // 12 — наибольшее и наименьшее: волна с максимумом и минимумом
    12: () => (<>
        <Axes />
        <Draw d="M 12 70 C 55 70 60 14 100 14 S 150 80 208 24" color={BLUE} width={3.5} />
        <Dot x={92} y={17} color={GOLD} delay={1.8} />
        <Dot x={146} y={60} color={VIOLET} delay={2.4} />
    </>),
    // 8 — производная: кривая и касательная
    8: () => (<>
        <Axes />
        <Draw d="M 14 78 Q 110 -30 206 74" color={WHITE} width={3} />
        <Draw d="M 60 44 L 150 14" color={VIOLET} width={3.5} delay={1.6} />
        <Dot x={100} y={31} color={VIOLET} delay={1.6} />
    </>),
    // 1 — планиметрия: прямоугольный треугольник с высотой
    1: () => (<>
        <Draw d="M 40 80 L 180 80 L 40 18 Z" color={BLUE} width={3.5} />
        <Draw d="M 40 64 L 56 64 L 56 80" color={GOLD} width={2.5} delay={1.6} />
        <Draw d="M 40 80 L 112 49" color={GREEN} width={3} delay={2} dash="1 7" />
    </>),
}
// задания с одной картинкой на двоих (13 — как 6, 14 — как 3 и т.д.) пока без отдельной картинки

export function hasTopicArt(task: number) { return !!ARTS[task] }

export function HangarTopicArt({ task, className = '' }: { task: number; className?: string }) {
    const art = ARTS[task]
    if (!art) return null
    return (
        <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className={`block w-full ${className}`} style={{ height: 'auto' }}>{art()}</svg>
    )
}
