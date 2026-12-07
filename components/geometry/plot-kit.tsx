'use client'

// Общие приёмы чертежа для разборов (математика, физика и дальше): кривые, касательные, углы, точки,
// маркер и подчёркивание от руки. Правила — раздел «Чертежи и графики» в CLAUDE.md. Новое оформление не сочинять, брать отсюда.

import { useId } from 'react'
import { motion } from 'framer-motion'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

export const GOLD = '#F2C35B'                   // шаг вправо, горизонталь, точки
export const DARK = '#10181C'                   // тёмная кайма и текст на маркере
export const FONT = { fontFamily: 'var(--font-nunito), sans-serif' }
export const bounce = { type: 'spring', stiffness: 320, damping: 11 } as const

// Маркер (текстовыделение 2.0): сплошной цвет, тёмная цифра
export const Mk = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[5px]" style={{ background: c, color: DARK }}
        initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>{children}</motion.span>
)
// Подчёркивание от руки: волнистая линия дорисовывается под словом
export const HandUnderline = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <span className="relative inline-block whitespace-nowrap">
        {children}
        <svg className="absolute left-0 -bottom-[7px] w-full h-[10px] overflow-visible pointer-events-none" viewBox="0 0 100 10" preserveAspectRatio="none">
            <motion.path d="M 1 6 C 12 1, 20 9, 32 5 S 52 1, 64 6 S 86 9, 99 3" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: 'easeInOut', delay: 0.15 }} />
        </svg>
    </span>
)
export const TANGENT = GGEGE_PALETTE.purple.button   // касательная и слово «касательная» — одним цветом
export const ANGLE = GGEGE_PALETTE.green.button      // угол наклона
export const WS = 76                                  // клетка: одинаковая по x и y, чтобы угол на экране был настоящим
export const WX = (x: number) => 6 + x * WS
export const WY = (y: number) => 250 - y * WS

export type Curve = { f: (x: number) => number; df: (x: number) => number; from?: number; to?: number }
export const curvePath = ({ f, from = 0, to = 4.2 }: Curve) => Array.from({ length: 121 }, (_, i) => {
    const x = from + (i / 120) * (to - from)
    return `${i ? 'L' : 'M'} ${WX(x).toFixed(1)} ${WY(f(x)).toFixed(1)}`
}).join(' ')

// Как отличить касательную от белой кривой. Варианты — на /test-tangent-styles, рабочий задаётся здесь
export type TangentStyle = 'plain' | 'casing' | 'shadow' | 'dashed' | 'band' | 'thin'
export const TANGENT_STYLE: TangentStyle = 'casing'
export const DIM_CURVE = true   // кривая слегка бледнеет, когда проведена касательная

export const Tangent = ({ curve, x, len = 66, delay = 0, variant = TANGENT_STYLE }: { curve: Curve; x: number; len?: number; delay?: number; variant?: TangentStyle }) => {
    const k = curve.df(x), n = Math.hypot(1, k)
    const ux = len / n, uy = (-k * len) / n
    const px = WX(x), py = WY(curve.f(x))
    const d = `M ${px - ux} ${py - uy} L ${px + ux} ${py + uy}`
    const stroke = (color: string, width: number, extra?: { opacity?: number; shift?: number }) => (
        <motion.path d={d} stroke={color} strokeWidth={width} strokeOpacity={extra?.opacity ?? 1} strokeLinecap="round" fill="none"
            transform={extra?.shift ? `translate(${extra.shift} ${extra.shift})` : undefined}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay }} />
    )
    if (variant === 'casing') return <g>{stroke('#10181C', 13)}{stroke(TANGENT, 6)}</g>
    if (variant === 'shadow') return <g>{stroke('#000000', 7, { opacity: 0.55, shift: 5 })}{stroke(TANGENT, 6)}</g>
    if (variant === 'band') return <g>{stroke(TANGENT, 18, { opacity: 0.32 })}{stroke(TANGENT, 3)}</g>
    if (variant === 'thin') return <g>{stroke(GGEGE_PALETTE.orange.button, 3)}</g>
    if (variant === 'dashed') return <motion.path d={d} stroke={TANGENT} strokeWidth={6} strokeDasharray="11 11" strokeLinecap="round" fill="none"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay }} />
    return <g>{stroke(TANGENT, 5)}</g>
}

// Оформление угла. Варианты — на /test-tangent-styles, рабочий задаётся здесь
// Выбран 'clean' (заливка и буква с каймой, без стикера): чище на чертежах с несколькими углами. Запасной — 'fill' (заливка и стикер).
export type AngleStyle = 'plain' | 'sticker' | 'fill' | 'hatch' | 'casing' | 'outline' | 'clean'
export const ANGLE_STYLE: AngleStyle = 'clean'

// Дуга угла между горизонталью и прямой + буква. На чертеже дуга с заливкой (part='arc') идёт нижним слоем, под касательной,
// а буква (part='label') — верхним.
export function AngleArc({ px, py, slope, r = 30, gap = 17, label, delay = 0, variant = ANGLE_STYLE, part }: { px: number; py: number; slope: number; r?: number; gap?: number; label: string; delay?: number; variant?: AngleStyle; part?: 'arc' | 'label' }) {
    const hatch = `hatch${useId().replace(/:/g, '')}`
    const a = Math.atan(slope)
    const sweep = slope > 0 ? 0 : 1
    const arc = `M ${px + r} ${py} A ${r} ${r} 0 0 ${sweep} ${px + r * Math.cos(a)} ${py - r * Math.sin(a)}`
    const lx = px + (r + gap) * Math.cos(a / 2), ly = py - (r + gap) * Math.sin(a / 2)
    const sticker = variant === 'sticker' || variant === 'fill' || variant === 'hatch'   // буква на цветной плашке — линии под ней не мешают
    const stroke = (color: string, width: number) => (
        <motion.path d={arc} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay }} />
    )
    return (
        <g>
            {part !== 'label' && <g>
                {variant === 'hatch' && <defs><pattern id={hatch} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={7} stroke={ANGLE} strokeWidth={3} /></pattern></defs>}
                {(variant === 'fill' || variant === 'hatch' || variant === 'clean') && <motion.path d={`M ${px} ${py} L ${arc.slice(2)} Z`} fill={variant === 'hatch' ? `url(#${hatch})` : ANGLE}
                    initial={{ opacity: 0 }} animate={{ opacity: variant === 'hatch' ? 0.8 : 0.35 }} transition={{ duration: 0.4, delay: delay + 0.4 }} />}
                {variant === 'casing' && stroke(DARK, 12)}
                {stroke(ANGLE, 5)}
            </g>}
            {part !== 'arc' && <motion.g style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: delay + 0.6 }}>
                    {sticker && <rect x={lx - 13} y={ly - 15} width={26} height={30} rx={4} fill={ANGLE} />}
                    <text x={lx} y={ly - 1} textAnchor="middle" dominantBaseline="central" fontSize={24} fontWeight={900} fill={sticker ? DARK : ANGLE} style={FONT}
                        {...(variant === 'casing' || variant === 'outline' || variant === 'clean' ? { stroke: DARK, strokeWidth: 7, paintOrder: 'stroke' } : {})}>{label}</text>
                </motion.g>}
        </g>
    )
}
// Горизонтальный пунктир из точки вправо
export const Horizon = ({ curve, x, len = 84 }: { curve: Curve; x: number; len?: number }) => (
    <motion.line x1={WX(x)} y1={WY(curve.f(x))} x2={WX(x) + len} y2={WY(curve.f(x))} stroke={GOLD} strokeWidth={4} strokeDasharray="8 8" strokeLinecap="round"
        initial={{ opacity: 0, x2: WX(x) }} animate={{ opacity: 1, x2: WX(x) + len }} transition={{ duration: 0.8 }} />
)

export const Plot = ({ curve, dim, children }: { curve: Curve; dim?: boolean; children: React.ReactNode }) => (
    <svg viewBox="-4 -8 338 266" className="w-full max-w-[340px] select-none overflow-visible">
        <line x1={0} y1={WY(0)} x2={330} y2={WY(0)} stroke="#3A464E" strokeWidth={2} />
        <path d={curvePath(curve)} stroke="#F2F7FB" strokeWidth={4.5} fill="none" strokeLinecap="round" style={{ opacity: dim ? 0.55 : 1, transition: 'opacity .5s' }} />
        {children}
    </svg>
)
// Подпись точки — сбоку от касательной (сверху слева), чтобы линия её не перечёркивала
export const PlotPoint = ({ curve, x, label, color = GOLD, onClick, ring, pulse, delay = 0 }: { curve: Curve; x: number; label?: string; color?: string; onClick?: () => void; ring?: string; pulse?: boolean; delay?: number }) => {
    const a = Math.atan(curve.df(x))
    const px = WX(x), py = WY(curve.f(x))
    const box = { transformBox: 'fill-box', transformOrigin: 'center' } as const
    return (
        <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
            <circle cx={px} cy={py} r={26} fill="transparent" />
            {pulse && <motion.circle cx={px} cy={py} r={13} fill="none" stroke={GOLD} strokeWidth={3} style={box}
                initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.8, 2], opacity: [0.9, 0] }} transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.3, delay }} />}
            {ring && <circle cx={px} cy={py} r={15} fill="none" stroke={ring} strokeWidth={3} />}
            <motion.circle cx={px} cy={py} r={9} fill={color} stroke="#131D22" strokeWidth={3} style={box}
                animate={pulse ? { scale: [1, 1.7, 1, 1.35, 1] } : { scale: 1 }}
                transition={pulse ? { duration: 1.1, repeat: Infinity, repeatDelay: 0.3, delay } : { duration: 0.2 }} />
            {label && <text x={px - 27 * Math.sin(a)} y={py - 27 * Math.cos(a)} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={900} fill={color} style={FONT}>{label}</text>}
        </g>
    )
}

