'use client'

// Картинки разборов ЕГЭ №9 (прикладные задачи): что происходит в задаче, нарисовано и движется.
// Двигаем только transform / opacity (и дорисовку линии), всё в одной палитре, ширина поля 320.

import { motion } from 'framer-motion'
import { GGEGE_PALETTE as P } from '@/src/constants/lessonButtonColors'

export const A9 = { ink: '#F2F7FB', dim: '#5C6B73', body: '#25343C', blue: P.blue.button, orange: P.orange.button, purple: P.purple.button, teal: P.teal.button, green: P.green.button, water: '#3E9BD8', gold: '#F2C35B' }

const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
const pop = { type: 'spring' as const, stiffness: 420, damping: 12 }

const Box = ({ h = 150, children }: { h?: number; children: React.ReactNode }) => (
    <svg viewBox={`0 0 320 ${h}`} className="w-full max-w-[340px]" style={{ overflow: 'visible' }} aria-hidden>{children}</svg>
)
// «p₁»: юникодный индекс жирным выглядит как запятая, рисуем настоящим нижним индексом
const subs = (t: string) => t.split(/([₀₁₂])/).map((p, i) => i % 2 ? <tspan key={i} baselineShift="sub" fontSize="75%">{'₀₁₂'.indexOf(p)}</tspan> : p)

// подпись на тёмной плашке — всегда читается поверх рисунка
export const Tg = ({ x, y, t, c = A9.ink, s = 18, d = 0 }: { x: number; y: number; t: string; c?: string; s?: number; d?: number }) => (
    <g transform={`translate(${x} ${y})`}>
        <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...pop, delay: d }}>
            <text textAnchor="middle" dominantBaseline="central" fontSize={s} fontWeight={900} fill={c} stroke="#161F23" strokeWidth={4} paintOrder="stroke">{subs(t)}</text>
        </motion.g>
    </g>
)
const Arrow = ({ x1, y1, x2, y2, c }: { x1: number; y1: number; x2: number; y2: number; c: string }) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const h = (da: number) => `${x2 - 10 * Math.cos(a + da)},${y2 - 10 * Math.sin(a + da)}`
    return <g stroke={c} strokeWidth={4} strokeLinecap="round" fill={c}><line x1={x1} y1={y1} x2={x2} y2={y2} /><polygon points={`${x2},${y2} ${h(0.45)} ${h(-0.45)}`} strokeWidth={1} /></g>
}

// --- газ в сосуде под поршнем: поршень ходит, молекулы бьются ---
const DOTS = [[20, 18], [55, 40], [95, 15], [40, 62], [78, 66], [112, 48], [18, 46], [130, 22], [128, 68], [66, 22]]
export const Piston = ({ left, right }: { left?: string; right?: string }) => (
    <Box>
        <rect x={60} y={35} width={150} height={90} rx={6} fill={A9.body} stroke={A9.dim} strokeWidth={3} />
        {DOTS.map(([x, y], i) => (
            <motion.circle key={i} cx={64 + x} cy={42 + y} r={5} fill={A9.teal}
                animate={{ x: [0, i % 2 ? 9 : -9, i % 3 ? -6 : 6, 0], y: [0, i % 3 ? -8 : 8, i % 2 ? 6 : -6, 0] }} transition={loop(1.3 + (i % 4) * 0.25)} />
        ))}
        <motion.g animate={{ x: [0, -26, 0] }} transition={loop(3.6)}>
            <rect x={206} y={33} width={14} height={94} rx={4} fill={A9.orange} />
            <rect x={220} y={72} width={52} height={16} rx={4} fill={A9.dim} />
        </motion.g>
        {left && <Tg x={95} y={18} t={left} c={A9.purple} d={0.3} />}
        {right && <Tg x={200} y={143} t={right} c={A9.orange} d={0.6} />}
    </Box>
)

// --- водолазный колокол опускается на дно, воздух сжимается ---
export const Bell = ({ p1, p2 }: { p1: string; p2: string }) => (
    <Box h={170}>
        <rect x={0} y={40} width={320} height={128} fill={A9.water} opacity={0.28} />
        <rect x={0} y={160} width={320} height={8} fill={A9.dim} />
        <motion.g initial={{ y: 0 }} animate={{ y: [0, 62, 62, 0] }} transition={{ ...loop(5), times: [0, 0.45, 0.75, 1] }}>
            <line x1={160} y1={-6} x2={160} y2={22} stroke={A9.dim} strokeWidth={3} />
            <path d="M118 96 V52 Q118 22 160 22 Q202 22 202 52 V96 Z" fill={A9.body} stroke={A9.orange} strokeWidth={4} />
            <motion.rect x={122} y={74} width={76} height={22} fill={A9.water} style={{ transformOrigin: 'center', transformBox: 'fill-box', originY: 1 }} animate={{ scaleY: [0.2, 1.6, 1.6, 0.2] }} transition={{ ...loop(5), times: [0, 0.45, 0.75, 1] }} />
            {[[140, 44], [168, 38], [182, 58], [138, 62], [160, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill={A9.teal} />)}
        </motion.g>
        <Tg x={52} y={26} t={p1} c={A9.blue} d={0.3} />
        <Tg x={262} y={140} t={p2} c={A9.purple} d={0.7} />
    </Box>
)

// --- линза: лампочка, линза, экран, ход двух лучей ---
export const Lens = ({ d1 = 'd₁ = ?', d2 = 'd₂', f }: { d1?: string; d2?: string; f?: string }) => (
    <Box h={160}>
        <line x1={6} y1={75} x2={314} y2={75} stroke={A9.dim} strokeWidth={2} strokeDasharray="5 5" />
        <ellipse cx={110} cy={75} rx={11} ry={55} fill={A9.water} opacity={0.45} stroke={A9.blue} strokeWidth={3} />
        <rect x={282} y={15} width={9} height={120} rx={3} fill={A9.ink} />
        <circle cx={45} cy={52} r={12} fill={A9.gold} />
        <rect x={40} y={62} width={10} height={13} fill={A9.dim} />
        {['M45 48 L110 48 L282 121', 'M45 48 L110 75 L282 121'].map((d, i) => (
            <motion.path key={i} d={d} fill="none" stroke={A9.gold} strokeWidth={2.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 0.3 + i * 0.3 }} />
        ))}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
            <circle cx={272} cy={115} r={9} fill={A9.gold} opacity={0.8} />
        </motion.g>
        <Tg x={72} y={147} t={d1} c={A9.purple} d={0.4} />
        <Tg x={210} y={147} t={d2} c={A9.teal} d={0.7} />
        {f && <Tg x={110} y={8} t={f} c={A9.blue} d={1} />}
    </Box>
)

// --- машина / мотоцикл на дороге ---
const Wheel = ({ x, y, spin }: { x: number; y: number; spin: boolean }) => (
    <g transform={`translate(${x} ${y})`}>
        <circle r={12} fill="#10181C" stroke={A9.ink} strokeWidth={3} />
        <motion.g animate={spin ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}>
            <line x1={-8} y1={0} x2={8} y2={0} stroke={A9.ink} strokeWidth={2} />
            <line x1={0} y1={-8} x2={0} y2={8} stroke={A9.ink} strokeWidth={2} />
        </motion.g>
    </g>
)
const CarBody = ({ spin }: { spin: boolean }) => (
    <g>
        <path d="M0 -14 H14 L26 -36 H62 L78 -14 H96 Q102 -14 102 -6 V6 H0 Z" fill={A9.blue} />
        <path d="M30 -31 H44 V-16 H22 Z M48 -31 H60 L71 -16 H48 Z" fill="#161F23" />
        <Wheel x={22} y={8} spin={spin} /><Wheel x={78} y={8} spin={spin} />
    </g>
)
const MotoBody = () => (
    <g>
        <path d="M18 -4 L42 -20 L66 -18 L76 -2 Z" fill={A9.orange} />
        <circle cx={48} cy={-38} r={9} fill={A9.purple} />
        <path d="M46 -30 L40 -16 M46 -26 L66 -20" stroke={A9.purple} strokeWidth={6} strokeLinecap="round" fill="none" />
        <Wheel x={18} y={6} spin /><Wheel x={76} y={6} spin />
    </g>
)
// mode: brake — едет и плавно останавливается; speed — стартует медленно и разгоняется
export const Road = ({ mode, v, a, s, moto, city }: { mode: 'brake' | 'speed'; v?: string; a?: string; s?: string; moto?: boolean; city?: boolean }) => (
    <Box>
        <line x1={0} y1={112} x2={320} y2={112} stroke={A9.dim} strokeWidth={4} />
        {city && <g fill={A9.body} stroke={A9.dim} strokeWidth={2}><rect x={0} y={55} width={24} height={55} /><rect x={28} y={35} width={24} height={75} /><rect x={56} y={68} width={20} height={42} /></g>}
        <motion.g initial={{ x: city ? 70 : 6, y: 92 }} animate={{ x: city ? [70, 205] : [6, 205], y: 92 }}
            transition={{ duration: 2.4, ease: mode === 'brake' ? 'easeOut' : 'easeIn', repeat: Infinity, repeatDelay: 1 }}>
            {moto ? <MotoBody /> : <CarBody spin />}
        </motion.g>
        {v && <Tg x={city ? 140 : 62} y={28} t={v} c={A9.teal} d={0.3} />}
        {a && <Tg x={245} y={28} t={a} c={A9.orange} d={0.6} />}
        {s && <><line x1={city ? 76 : 8} y1={132} x2={310} y2={132} stroke={A9.purple} strokeWidth={3} /><Tg x={city ? 195 : 160} y={132} t={s} c={A9.purple} d={0.9} /></>}
    </Box>
)

// --- звук: источник гудит, волны бегут к слушателю ---
const Waves = ({ x, y, c }: { x: number; y: number; c: string }) => (
    <g>
        {[0, 1, 2].map((i) => (
            <motion.path key={i} d={`M${x} ${y - 22} q 18 22 0 44`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round"
                initial={{ opacity: 0, x: 0 }} animate={{ opacity: [0, 1, 0], x: [0, 55] }} transition={{ duration: 1.5, delay: i * 0.5, repeat: Infinity, ease: 'linear' }} />
        ))}
    </g>
)
export const Train = ({ f0 = 'f₀', f = 'f', v = 'v = ?' }: { f0?: string; f?: string; v?: string }) => (
    <Box>
        <line x1={0} y1={112} x2={320} y2={112} stroke={A9.dim} strokeWidth={4} />
        <motion.g animate={{ x: [0, 26] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}>
            <rect x={14} y={58} width={70} height={44} rx={6} fill={A9.orange} /><rect x={20} y={38} width={30} height={24} rx={4} fill={A9.orange} />
            <rect x={64} y={40} width={12} height={20} fill={A9.dim} /><rect x={26} y={44} width={18} height={14} fill="#161F23" />
            <Wheel x={32} y={102} spin /><Wheel x={68} y={102} spin />
        </motion.g>
        <Waves x={118} y={78} c={A9.teal} />
        <g><circle cx={268} cy={52} r={14} fill={A9.ink} /><path d="M268 68 V95 M268 74 L250 88 M268 74 L286 88 M268 95 L256 111 M268 95 L280 111" stroke={A9.ink} strokeWidth={5} strokeLinecap="round" /></g>
        <Tg x={52} y={16} t={v} c={A9.purple} d={0.3} />
        <Tg x={160} y={30} t={f} c={A9.teal} d={0.6} />
        <Tg x={160} y={136} t={`на платформе ждал ${f0}`} c={A9.gold} s={13} d={0.9} />
    </Box>
)
export const Meet = ({ u, v, c = 'c = ?' }: { u: string; v: string; c?: string }) => (
    <Box>
        <motion.g animate={{ x: [0, 18, 0] }} transition={loop(2.4)}>
            <rect x={8} y={60} width={52} height={36} rx={8} fill={A9.orange} />
            <path d="M60 68 L76 56 V100 L60 88 Z" fill={A9.orange} />
            <Arrow x1={14} y1={116} x2={66} y2={116} c={A9.orange} />
        </motion.g>
        <Waves x={100} y={78} c={A9.teal} />
        <motion.g animate={{ x: [0, -18, 0] }} transition={loop(2.4)}>
            <path d="M262 52 Q234 78 262 104 Z" fill={A9.blue} />
            <rect x={262} y={64} width={44} height={28} rx={8} fill={A9.blue} />
            <Arrow x1={300} y1={116} x2={248} y2={116} c={A9.blue} />
        </motion.g>
        <Tg x={45} y={136} t={u} c={A9.orange} d={0.3} />
        <Tg x={272} y={136} t={v} c={A9.blue} d={0.6} />
        <Tg x={160} y={28} t={c} c={A9.purple} d={0.9} />
    </Box>
)

// --- батискаф: импульс вниз и отражённый вверх ---
export const Sub = ({ f0, f = 'f = ?', v }: { f0: string; f?: string; v: string }) => (
    <Box h={180}>
        <rect x={0} y={0} width={320} height={180} rx={14} fill={A9.water} opacity={0.22} />
        <path d="M0 165 Q60 150 120 166 T240 162 T320 168 V180 H0 Z" fill={A9.dim} />
        <motion.g animate={{ y: [0, 12, 0] }} transition={loop(3)}>
            <ellipse cx={160} cy={45} rx={52} ry={27} fill={A9.orange} />
            <circle cx={142} cy={43} r={9} fill="#161F23" /><circle cx={170} cy={43} r={9} fill="#161F23" />
            <rect x={148} y={10} width={24} height={12} rx={4} fill={A9.orange} />
        </motion.g>
        {[0, 1].map((i) => <motion.path key={`d${i}`} d="M126 90 q 14 12 28 0" fill="none" stroke={A9.ink} strokeWidth={4} strokeLinecap="round" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: [0, 62] }} transition={{ duration: 1.6, delay: i * 0.8, repeat: Infinity, ease: 'linear' }} />)}
        {[0, 1].map((i) => <motion.path key={`u${i}`} d="M170 98 q 14 -12 28 0" fill="none" stroke={A9.teal} strokeWidth={4} strokeLinecap="round" initial={{ opacity: 0, y: 55 }} animate={{ opacity: [0, 1, 0], y: [55, -6] }} transition={{ duration: 1.6, delay: 0.4 + i * 0.8, repeat: Infinity, ease: 'linear' }} />)}
        <Tg x={72} y={122} t={f0} c={A9.ink} d={0.3} />
        <Tg x={252} y={122} t={f} c={A9.teal} d={0.6} />
        <Tg x={266} y={40} t={v} c={A9.purple} d={0.9} />
    </Box>
)

// --- электрические схемы ---
const Res = ({ x, y, c }: { x: number; y: number; c: string }) => <rect x={x - 28} y={y - 12} width={56} height={24} rx={4} fill="#161F23" stroke={c} strokeWidth={4} />
const Current = ({ d }: { d: string }) => (
    <motion.path d={d} fill="none" stroke={A9.gold} strokeWidth={5} strokeLinecap="round" strokeDasharray="1 17" initial={{ strokeDashoffset: 0 }} animate={{ strokeDashoffset: -36 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
)
export const Circuit = ({ u, r, i, inner }: { u: string; r: string; i?: string; inner?: string }) => (
    <Box>
        <path d="M60 30 H260 V120 H60 Z" fill="none" stroke={A9.dim} strokeWidth={4} />
        <Current d="M60 30 H260 V120 H60 Z" />
        <circle cx={60} cy={75} r={22} fill="#161F23" stroke={A9.blue} strokeWidth={4} />
        <text x={60} y={75} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={900} fill={A9.blue}>~</text>
        <Res x={260} y={75} c={A9.purple} />
        {inner && <><Res x={125} y={120} c={A9.orange} /><Tg x={125} y={142} t={inner} c={A9.orange} d={0.5} /></>}
        <Tg x={60} y={10} t={u} c={A9.blue} d={0.3} />
        <Tg x={265} y={142} t={r} c={A9.purple} d={0.7} />
        {i && <Tg x={160} y={12} t={i} c={A9.gold} d={0.9} />}
    </Box>
)
export const Parallel = ({ r1, r2 = 'R₂ = ?', r }: { r1: string; r2?: string; r?: string }) => (
    <Box>
        <path d="M20 75 H70 M70 35 V115 M70 35 H250 V115 H70 M250 75 H300" fill="none" stroke={A9.dim} strokeWidth={4} />
        <Current d="M20 75 H70 V35 H250 V75 H300" /><Current d="M70 75 V115 H250 V75" />
        <Res x={160} y={35} c={A9.orange} /><Res x={160} y={115} c={A9.purple} />
        <Tg x={160} y={10} t={`духовка ${r1}`} c={A9.orange} d={0.3} />
        <Tg x={160} y={142} t={`обогреватель ${r2}`} c={A9.purple} d={0.7} />
        {r && <Tg x={160} y={75} t={r} c={A9.teal} d={1} />}
    </Box>
)

// --- два шарика летят навстречу под углом 2α и слипаются ---
export const Crash = ({ m, v, angle = '2α = ?' }: { m: string; v: string; angle?: string }) => (
    <Box h={170}>
        <path d="M30 25 L175 85 L30 145" fill="none" stroke={A9.dim} strokeWidth={2.5} strokeDasharray="6 6" />
        <path d="M133 67.5 A45 45 0 0 0 133 102.5" fill="none" stroke={A9.purple} strokeWidth={4} />
        {[25, 145].map((y0, i) => (
            <motion.g key={i} animate={{ x: [30, 165, 165], y: [y0, i ? 95 : 75, i ? 95 : 75] }} transition={{ duration: 2.6, times: [0, 0.55, 1], repeat: Infinity, ease: 'linear' }}>
                <circle r={13} fill={i ? A9.orange : A9.blue} />
            </motion.g>
        ))}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0] }} transition={{ duration: 2.6, times: [0, 0.54, 0.62, 1], repeat: Infinity }}>
            {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={180 + 26 * Math.cos(a * Math.PI / 180)} y1={85 + 26 * Math.sin(a * Math.PI / 180)} x2={180 + 40 * Math.cos(a * Math.PI / 180)} y2={85 + 40 * Math.sin(a * Math.PI / 180)} stroke={A9.gold} strokeWidth={4} strokeLinecap="round" />)}
        </motion.g>
        <Tg x={98} y={85} t={angle} c={A9.purple} d={0.3} />
        <Tg x={265} y={55} t={m} c={A9.teal} d={0.6} />
        <Tg x={265} y={115} t={v} c={A9.teal} d={0.9} />
    </Box>
)

// --- график «парабола по времени» с уровнем: мяч, нагрев ---
export type ArcProps = { f: (t: number) => number; t1: number; yMax: number; yMin?: number; level: number; levelText: string; marks?: [number, number]; shade?: 'above' | 'below'; ball?: boolean; yName: string }
export const Arc = ({ f, t1, yMax, yMin = 0, level, levelText, marks, shade, ball, yName }: ArcProps) => {
    const X = (t: number) => 34 + (t / t1) * 270, Y = (h: number) => 135 - ((h - yMin) / (yMax - yMin)) * 115
    const N = 60
    const pts = Array.from({ length: N + 1 }, (_, i) => { const t = (t1 * i) / N; return [X(t), Y(f(t))] as const })
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
    const part = (a: number, b: number) => Array.from({ length: 31 }, (_, i) => { const t = a + ((b - a) * i) / 30; return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)}` }).join(' ')
    return (
        <Box h={160}>
            <path d="M34 8 V135 H312" fill="none" stroke={A9.dim} strokeWidth={3} />
            <Tg x={20} y={10} t={yName} c={A9.dim} /><Tg x={312} y={148} t="t" c={A9.dim} />
            <line x1={34} y1={Y(level)} x2={312} y2={Y(level)} stroke={A9.orange} strokeWidth={2.5} strokeDasharray="6 5" />
            <motion.path d={d} fill="none" stroke={A9.ink} strokeWidth={3.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
            {marks && shade === 'above' && <motion.path d={part(marks[0], marks[1])} fill="none" stroke={A9.green} strokeWidth={6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />}
            {marks && shade === 'below' && <motion.path d={part(0, marks[0])} fill="none" stroke={A9.green} strokeWidth={6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />}
            {marks?.map((t, i) => (
                <g key={t}>
                    <line x1={X(t)} y1={Y(level)} x2={X(t)} y2={135} stroke={A9.purple} strokeWidth={2} strokeDasharray="4 4" />
                    <Tg x={X(t)} y={149} t={String(t).replace('.', ',')} c={A9.purple} d={0.4 + i * 0.4} />
                </g>
            ))}
            {ball && <motion.circle r={8} fill={A9.gold} initial={{ cx: pts[0][0], cy: pts[0][1] }} animate={{ cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]) }} transition={{ duration: 3, delay: 1.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.8 }} />}
            <Tg x={72} y={Y(level) - 12} t={levelText} c={A9.orange} d={0.8} />
        </Box>
    )
}

// --- числовая прямая: подходящая часть зелёная ---
export const Line9 = ({ points, good, names }: { points: number[]; good: number[]; names?: string[] }) => {
    const n = points.length
    const X = (i: number) => 34 + (252 / (n + 1)) * (i + 1) + 0
    const edges = [14, ...points.map((_, i) => X(i)), 306]
    return (
        <Box h={70}>
            <line x1={10} y1={34} x2={306} y2={34} stroke={A9.dim} strokeWidth={4} strokeLinecap="round" />
            <polygon points="318,34 304,27 304,41" fill={A9.dim} />
            {good.map((g) => <motion.line key={g} x1={edges[g]} y1={34} x2={edges[g + 1]} y2={34} stroke={A9.green} strokeWidth={8} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />)}
            {points.map((p, i) => <g key={p}><circle cx={X(i)} cy={34} r={7} fill={A9.ink} /><Tg x={X(i)} y={56} t={names?.[i] ?? String(p).replace('.', ',')} c={A9.purple} d={0.2 + i * 0.2} /></g>)}
        </Box>
    )
}

// --- бак с краном: уровень падает ---
export const Drain = ({ h0, t = 't = ?' }: { h0: string; t?: string }) => (
    <Box h={165}>
        <motion.rect x={90} y={30} width={110} height={118} fill={A9.water} style={{ transformBox: 'fill-box', originY: 1 }} animate={{ scaleY: [1, 0.02, 0.02] }} transition={{ duration: 4.2, times: [0, 0.8, 1], ease: 'easeOut', repeat: Infinity }} />
        <path d="M88 14 V150 H202 V14" fill="none" stroke={A9.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M202 138 H232 V148" fill="none" stroke={A9.orange} strokeWidth={9} />
        <rect x={214} y={124} width={8} height={12} fill={A9.orange} />
        {[0, 1, 2].map((i) => <motion.circle key={i} cx={232} cy={150} r={4} fill={A9.water} initial={{ opacity: 0 }} animate={{ y: [0, 16], opacity: [1, 0] }} transition={{ duration: 0.6, delay: i * 0.2, repeat: Infinity }} />)}
        <Tg x={46} y={40} t={h0} c={A9.blue} d={0.3} />
        <Tg x={268} y={70} t={t} c={A9.purple} d={0.6} />
    </Box>
)

// --- распад: каждые T минут половина атомов гаснет ---
export const Decay = ({ m0, T }: { m0: string; T: string }) => (
    <Box>
        {Array.from({ length: 32 }, (_, i) => {
            const dead = i % 2 === 1 ? 1 : i % 4 === 2 ? 2 : 99
            return (
                <motion.circle key={i} cx={38 + (i % 8) * 35} cy={22 + Math.floor(i / 8) * 28} r={11} fill={A9.teal}
                    animate={{ opacity: [1, dead <= 1 ? 0.15 : 1, dead <= 2 ? 0.15 : 1, 1], scale: [1, dead <= 1 ? 0.6 : 1, dead <= 2 ? 0.6 : 1, 1] }}
                    transition={{ duration: 4.5, times: [0, 0.35, 0.7, 1], repeat: Infinity }} />
            )
        })}
        <Tg x={80} y={140} t={m0} c={A9.blue} d={0.3} />
        <Tg x={240} y={140} t={T} c={A9.orange} d={0.6} />
    </Box>
)

// --- лебёдка: катушка крутится всё быстрее ---
export const Winch = ({ w, b, phi }: { w: string; b: string; phi: string }) => (
    <Box>
        <line x1={160} y1={118} x2={320} y2={118} stroke={A9.gold} strokeWidth={5} />
        <g transform="translate(160 70)">
            <circle r={48} fill={A9.body} stroke={A9.orange} strokeWidth={6} />
            <motion.g animate={{ rotate: [0, 1080] }} transition={{ duration: 3.4, ease: 'easeIn', repeat: Infinity }}>
                {[0, 60, 120].map((a) => <line key={a} x1={-40 * Math.cos(a * Math.PI / 180)} y1={-40 * Math.sin(a * Math.PI / 180)} x2={40 * Math.cos(a * Math.PI / 180)} y2={40 * Math.sin(a * Math.PI / 180)} stroke={A9.ink} strokeWidth={4} />)}
                <circle cx={28} cy={-28} r={6} fill={A9.purple} />
            </motion.g>
        </g>
        <Tg x={48} y={45} t={w} c={A9.teal} d={0.3} />
        <Tg x={48} y={100} t={b} c={A9.orange} d={0.6} />
        <Tg x={270} y={55} t={phi} c={A9.purple} d={0.9} />
    </Box>
)
