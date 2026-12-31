'use client'

// Пологая труба-провод с зарядами (пока на /test-tube-colors; после выбора цвета заменит Tube в currentArt.tsx).
// Заряды и буква Δq — одного цвета; стрелка тока идёт по изгибу трубы в сторону движения зарядов.

import { motion } from 'framer-motion'
import { Draw, Tag } from './capacitorArt'

export type TubeColors = { q: string; t: string; i: string }

const DARK = '#10181C'
const EDGE = '#9FC4DC'
const R = 36 // радиус трубы
const RX = 13
const POP = { type: 'spring' as const, stiffness: 420, damping: 12 }

type P = { x: number; y: number }
const CURVE: [P, P, P, P] = [{ x: 34, y: 140 }, { x: 140, y: 140 }, { x: 220, y: 108 }, { x: 326, y: 108 }]
const at = (t: number): P => {
    const [a, b, c, d] = CURVE, u = 1 - t
    return {
        x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
        y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    }
}
// кривая, сдвинутая по вертикали: dy = −R верхняя стенка, +R нижняя, 0 середина
const line = (dy: number) => {
    const [a, b, c, d] = CURVE
    return `M${a.x} ${a.y + dy} C${b.x} ${b.y + dy} ${c.x} ${c.y + dy} ${d.x} ${d.y + dy}`
}
const [A, B, C, D] = CURVE
const BODY = `${line(-R)} L${D.x} ${D.y + R} C${C.x} ${C.y + R} ${B.x} ${B.y + R} ${A.x} ${A.y + R} A${RX} ${R} 0 0 1 ${A.x} ${A.y - R} Z`
// левый торец: наружная половина видна, задняя (внутри трубы) — пунктиром
const LEFT_FRONT = `M${A.x} ${A.y - R} A${RX} ${R} 0 0 0 ${A.x} ${A.y + R}`
const LEFT_BACK = `M${A.x} ${A.y - R} A${RX} ${R} 0 0 1 ${A.x} ${A.y + R}`

const FROM = 0.14, TO = 0.88
const START = at(FROM), END = at(TO)
const TRIP = Array.from({ length: 21 }, (_, i) => at(FROM + ((TO - FROM) * i) / 20))
const BALLS: P[] = [{ x: -13, y: -13 }, { x: 13, y: -11 }, { x: 0, y: 2 }, { x: -14, y: 14 }, { x: 13, y: 14 }]

// стрелка тока: гладкая, по середине трубы, слева направо
const ARROW = Array.from({ length: 31 }, (_, i) => at(0.24 + (0.46 * i) / 30))
const ARROW_D = ARROW.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
const HEAD_D = (() => {
    const p = ARROW[ARROW.length - 1], q = ARROW[ARROW.length - 4]
    const a = Math.atan2(p.y - q.y, p.x - q.x)
    const s = (da: number) => `${(p.x - Math.cos(a + da) * 17).toFixed(1)} ${(p.y - Math.sin(a + da) * 17).toFixed(1)}`
    return `M${s(0.55)} L${p.x.toFixed(1)} ${p.y.toFixed(1)} L${s(-0.55)}`
})()

export const TubeFlat = ({ colors, moved, arrow }: { colors: TubeColors; moved?: boolean; arrow?: boolean }) => (
    <svg viewBox="0 24 360 170" className="h-auto w-full" style={{ maxWidth: 420 }} aria-label="Провод с зарядами">
        <path d={BODY} fill="#22353F" />
        <path d={line(-R)} fill="none" stroke={EDGE} strokeWidth={4} strokeLinecap="round" />
        <path d={line(R)} fill="none" stroke={EDGE} strokeWidth={4} strokeLinecap="round" />
        <path d={LEFT_FRONT} fill="none" stroke={EDGE} strokeWidth={4} strokeLinecap="round" />
        <path d={LEFT_BACK} fill="none" stroke={EDGE} strokeWidth={3} strokeDasharray="7 7" />
        <ellipse cx={D.x} cy={D.y} rx={RX} ry={R} fill="#2B4252" stroke={EDGE} strokeWidth={4} />

        {arrow && (
            <g>
                <Draw d={ARROW_D} stroke={colors.i} width={4.5} dur={0.9} />
                <Draw d={HEAD_D} stroke={colors.i} width={4.5} delay={0.9} dur={0.25} />
                <Tag x={at(0.44).x} y={at(0.44).y - R - 22} color={colors.i} size={38} delay={1.15}>I</Tag>
                <Tag x={272} y={172} color={colors.t} size={36} delay={1.4}>Δt</Tag>
            </g>
        )}

        <motion.g initial={false}
            animate={moved ? { x: TRIP.map((p) => p.x - START.x), y: TRIP.map((p) => p.y - START.y) } : { x: 0, y: 0 }}
            transition={{ duration: moved ? 2.6 : 0, ease: 'easeInOut' }}>
            {BALLS.map((b, i) => (
                <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...POP, delay: i * 0.12 }}
                    style={{ transformOrigin: `${START.x + b.x}px ${START.y + b.y}px` }}>
                    <motion.g animate={{ x: [0, 2.5, -2, 0], y: [0, -2, 2.5, 0] }} transition={{ duration: 1.6 + i * 0.23, repeat: Infinity, ease: 'easeInOut' }}>
                        <circle cx={START.x + b.x} cy={START.y + b.y} r={11} fill={colors.q} />
                        <path d={`M${START.x + b.x - 5.5} ${START.y + b.y} h11`} stroke={DARK} strokeWidth={3.5} strokeLinecap="round" />
                    </motion.g>
                </motion.g>
            ))}
            <Tag x={START.x + 4} y={START.y - R - 22} color={colors.q} size={36}>Δq</Tag>
        </motion.g>

    </svg>
)
