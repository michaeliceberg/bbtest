'use client'

// Картинки к текстовым задачам (ЕГЭ №10): сплавы, дорога, река, трубы, поезда.

import { motion } from 'framer-motion'
import { A9, Tg } from './ege9Art'

const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
const run = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'linear' as const })
const Box = ({ h = 150, children }: { h?: number; children: React.ReactNode }) => (
    <svg viewBox={`0 0 320 ${h}`} className="w-full max-w-[340px]" style={{ overflow: 'visible' }} aria-hidden>{children}</svg>
)

// --- два слитка/сосуда и то, что из них получилось ---
type Pot = { top: string; bottom: string }
const Jar = ({ x, c, fill, d, top, bottom }: Pot & { x: number; c: string; fill: number; d: number }) => (
    <g>
        <motion.rect x={x} y={104 - fill} width={70} height={fill} fill={c} opacity={0.75} style={{ originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: d, duration: 0.6 }} />
        <path d={`M${x} 36 V104 H${x + 70} V36`} fill="none" stroke={A9.ink} strokeWidth={3} strokeLinecap="round" />
        <Tg x={x + 35} y={20} t={top} c={c} d={d + 0.2} />
        <Tg x={x + 35} y={126} t={bottom} c={A9.ink} s={16} d={d + 0.4} />
    </g>
)
export const Alloy = ({ a, b, c }: { a: Pot; b: Pot; c: Pot }) => (
    <Box>
        <Jar x={4} c={A9.orange} fill={44} d={0.2} {...a} />
        <Tg x={92} y={72} t="+" s={30} />
        <Jar x={108} c={A9.blue} fill={28} d={0.6} {...b} />
        <Tg x={208} y={72} t="→" s={30} />
        <Jar x={236} c={A9.purple} fill={60} d={1} {...c} />
    </Box>
)

const Car = ({ c, flip }: { c: string; flip?: boolean }) => (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
        <path d="M-22 0 v-10 h10 l8 -10 h16 l8 10 h4 v10 z" fill={c} />
        <circle cx={-11} cy={1} r={5} fill="#161F23" stroke={A9.ink} strokeWidth={2} /><circle cx={12} cy={1} r={5} fill="#161F23" stroke={A9.ink} strokeWidth={2} />
    </g>
)

// --- дорога из участков: машина проезжает их все ---
export const Legs = ({ legs }: { legs: [string, string][] }) => {
    const w = 300 / legs.length
    const colors = [A9.orange, A9.teal, A9.purple]
    return (
        <Box h={110}>
            {legs.map(([v, t], i) => (
                <g key={i}>
                    <line x1={10 + i * w + 3} y1={70} x2={10 + (i + 1) * w - 3} y2={70} stroke={colors[i]} strokeWidth={6} strokeLinecap="round" />
                    <Tg x={10 + i * w + w / 2} y={20} t={v} c={colors[i]} d={0.3 + i * 0.4} />
                    <Tg x={10 + i * w + w / 2} y={92} t={t} c={A9.ink} d={0.5 + i * 0.4} />
                </g>
            ))}
            <motion.g initial={{ x: 30 }} animate={{ x: [30, 290] }} transition={run(4.5)}><g transform="translate(0 61)"><Car c={A9.blue} /></g></motion.g>
        </Box>
    )
}

const Ship = ({ c }: { c: string }) => (
    <g>
        <path d="M-24 0 h48 l-9 13 h-30 z" fill={c} />
        <rect x={-12} y={-12} width={22} height={12} rx={2} fill={A9.ink} />
        <rect x={-2} y={-19} width={6} height={8} fill={c} />
    </g>
)
const Pier = ({ x, t }: { x: number; t: string }) => (
    <g><rect x={x - 4} y={54} width={8} height={44} rx={3} fill={A9.dim} /><Tg x={x} y={40} t={t} c={A9.ink} /></g>
)

// --- река (или озеро): судно ходит от пристани к пристани и обратно ---
export const River = ({ dist, flow, down, up, lake, raft, ship = A9.orange }: { dist?: string; flow?: string; down?: string; up?: string; lake?: boolean; raft?: string; ship?: string }) => (
    <Box>
        <rect x={0} y={82} width={320} height={40} rx={8} fill="#24506E" opacity={0.6} />
        {!lake && [0, 1, 2, 3].map((i) => (
            <motion.path key={i} d="M0 0 l10 6 l-10 6" transform="translate(0 0)" fill="none" stroke={A9.blue} strokeWidth={3} strokeLinecap="round"
                initial={{ x: 30 + i * 70, y: 96, opacity: 0.2 }} animate={{ x: [30 + i * 70, 90 + i * 70], opacity: [0.2, 0.8, 0.2] }} transition={run(1.8)} />
        ))}
        <Pier x={18} t="A" /><Pier x={302} t="B" />
        {dist && <Tg x={160} y={12} t={dist} c={A9.purple} d={0.3} />}
        {down && <Tg x={92} y={44} t={`туда ${down}`} c={A9.teal} s={16} d={0.6} />}
        {up && <Tg x={228} y={44} t={`назад ${up}`} c={A9.orange} s={16} d={0.9} />}
        <motion.g initial={{ x: 48 }} animate={{ x: [48, 272, 272, 48, 48] }} transition={{ duration: 6, times: [0, 0.4, 0.5, 0.9, 1], repeat: Infinity, ease: 'linear' }}>
            <g transform="translate(0 76)"><Ship c={ship} /></g>
        </motion.g>
        {raft && <motion.g initial={{ x: 44 }} animate={{ x: [44, 150] }} transition={run(6)}><rect x={-16} y={104} width={32} height={9} rx={3} fill="#C9A06A" /></motion.g>}
        {flow && <Tg x={160} y={138} t={flow} c={A9.blue} s={16} d={1.2} />}
        {raft && <Tg x={52} y={138} t={raft} c="#C9A06A" s={16} d={1.5} />}
    </Box>
)

const Bike = ({ c }: { c: string }) => (
    <g stroke={c} strokeWidth={3} fill="none" strokeLinecap="round"><circle cx={-11} cy={4} r={8} /><circle cx={11} cy={4} r={8} /><path d="M-11 4 L-2 -8 L8 -8 L11 4 M-2 -8 L2 4 H-11" /><circle cx={1} cy={-18} r={4} fill={c} /></g>
)

// --- двое едут из A в B: кто-то быстрее ---
export const Race = ({ dist, a, b, kind = 'bike' }: { dist: string; a: string; b: string; kind?: 'bike' | 'ship' }) => {
    const Icon = kind === 'ship' ? Ship : Bike
    return (
        <Box>
            {[60, 112].map((y, i) => <line key={y} x1={14} y1={y + 16} x2={306} y2={y + 16} stroke={A9.dim} strokeWidth={3} strokeLinecap="round" opacity={0.6 - i * 0.1} />)}
            <Tg x={160} y={10} t={dist} c={A9.purple} d={0.3} />
            <Tg x={160} y={36} t={a} c={A9.teal} s={16} d={0.6} />
            <Tg x={160} y={90} t={b} c={A9.orange} s={16} d={0.9} />
            <motion.g initial={{ x: 30 }} animate={{ x: [30, 290, 290] }} transition={{ duration: 4.5, times: [0, 0.75, 1], repeat: Infinity, ease: 'linear' }}><g transform="translate(0 62)"><Icon c={A9.teal} /></g></motion.g>
            <motion.g initial={{ x: 30 }} animate={{ x: [30, 290] }} transition={run(4.5)}><g transform="translate(0 114)"><Icon c={A9.orange} /></g></motion.g>
        </Box>
    )
}

// --- двое делают одно и то же: полоски работы растут с разной скоростью ---
export const Bars = ({ a, b, at, bt }: { a: string; b: string; at: string; bt: string }) => (
    <Box h={130}>
        {[{ y: 30, n: a, t: at, c: A9.teal, d: 2.4 }, { y: 92, n: b, t: bt, c: A9.orange, d: 4 }].map((r) => (
            <g key={r.y}>
                <rect x={8} y={r.y} width={304} height={22} rx={8} fill={A9.body} stroke={A9.dim} strokeWidth={2} />
                <motion.rect x={8} y={r.y} width={304} height={22} rx={8} fill={r.c} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: [0, 1, 1] }} transition={{ duration: r.d, times: [0, 0.85, 1], repeat: Infinity, ease: 'linear' }} />
                <Tg x={70} y={r.y - 14} t={r.n} c={r.c} />
                <Tg x={240} y={r.y - 14} t={r.t} c={A9.ink} s={16} d={0.5} />
            </g>
        ))}
    </Box>
)

// --- две трубы наполняют одинаковые резервуары ---
export const Pipes = ({ a, b, vol }: { a: string; b: string; vol: string }) => (
    <Box>
        {[{ x: 30, n: a, c: A9.teal, d: 4 }, { x: 190, n: b, c: A9.orange, d: 2.4 }].map((p) => (
            <g key={p.x}>
                <path d={`M${p.x} 20 h38 v18`} fill="none" stroke={p.c} strokeWidth={10} />
                <motion.line x1={p.x + 38} y1={42} x2={p.x + 38} y2={112} stroke={A9.blue} strokeWidth={5} strokeDasharray="10 8" animate={{ strokeDashoffset: [0, -36] }} transition={run(0.6)} />
                <motion.rect x={p.x} y={54} width={100} height={60} fill="#24506E" style={{ originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: [0, 1, 1] }} transition={{ duration: p.d, times: [0, 0.85, 1], repeat: Infinity, ease: 'linear' }} />
                <path d={`M${p.x} 50 V114 H${p.x + 100} V50`} fill="none" stroke={A9.ink} strokeWidth={3} />
                <Tg x={p.x + 50} y={136} t={p.n} c={p.c} s={16} />
            </g>
        ))}
        <Tg x={160} y={76} t={vol} c={A9.purple} d={0.5} />
    </Box>
)

// --- встречные поезда ---
const Train1 = ({ c, w }: { c: string; w: number }) => (
    <g>
        <rect x={0} y={0} width={w} height={22} rx={6} fill={c} />
        {Array.from({ length: Math.floor((w - 16) / 22) }, (_, i) => <rect key={i} x={10 + i * 22} y={5} width={12} height={8} rx={2} fill="#161F23" />)}
    </g>
)
export const Trains = ({ a, b, la, lb }: { a: string; b: string; la: string; lb: string }) => (
    <Box>
        <line x1={0} y1={66} x2={320} y2={66} stroke={A9.dim} strokeWidth={3} /><line x1={0} y1={118} x2={320} y2={118} stroke={A9.dim} strokeWidth={3} />
        <motion.g initial={{ x: -10 }} animate={{ x: [-10, 175, -10] }} transition={loop(6)}><g transform="translate(0 42)"><Train1 c={A9.orange} w={150} /></g></motion.g>
        <motion.g initial={{ x: 225 }} animate={{ x: [225, 30, 225] }} transition={loop(6)}><g transform="translate(0 94)"><Train1 c={A9.blue} w={100} /></g></motion.g>
        <Tg x={72} y={18} t={`→ ${a}`} c={A9.orange} d={0.3} /><Tg x={245} y={18} t={la} c={A9.ink} s={16} d={0.6} />
        <Tg x={245} y={140} t={`${b} ←`} c={A9.blue} d={0.9} /><Tg x={72} y={140} t={lb} c={A9.ink} s={16} d={1.2} />
    </Box>
)

// --- две машины навстречу, флажок в месте встречи ---
export const Meet2 = ({ dist, left, right, va, vb }: { dist: string; left: string; right: string; va: string; vb: string }) => (
    <Box>
        <line x1={14} y1={92} x2={306} y2={92} stroke={A9.dim} strokeWidth={5} strokeLinecap="round" />
        <Tg x={16} y={114} t="A" /><Tg x={304} y={114} t="B" />
        <path d="M166 92 V52 l24 8 l-24 8" fill={A9.gold} stroke={A9.gold} strokeWidth={2} />
        <Tg x={160} y={12} t={dist} c={A9.purple} d={0.3} />
        <Tg x={90} y={132} t={left} c={A9.teal} s={16} d={0.6} /><Tg x={234} y={132} t={right} c={A9.orange} s={16} d={0.9} />
        <Tg x={70} y={46} t={va} c={A9.teal} d={1.1} /><Tg x={260} y={46} t={vb} c={A9.orange} d={1.3} />
        <motion.g initial={{ x: 40 }} animate={{ x: [40, 140, 140] }} transition={{ duration: 4, times: [0, 0.8, 1], repeat: Infinity, ease: 'linear' }}><g transform="translate(0 83)"><Car c={A9.teal} /></g></motion.g>
        <motion.g initial={{ x: 280 }} animate={{ x: [280, 280, 190, 190] }} transition={{ duration: 4, times: [0, 0.2, 0.8, 1], repeat: Infinity, ease: 'linear' }}><g transform="translate(0 83)"><Car c={A9.orange} flip /></g></motion.g>
    </Box>
)
