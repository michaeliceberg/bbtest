'use client'

// Числовая ось с ключевыми значениями параметра для аналитических разборов ЕГЭ 18.
// Точки стоят на равных расстояниях (не по значению), над промежутками и точками — число решений; цвет — подходит / не подходит.

import { motion } from 'framer-motion'
import { bounce, DARK, FONT } from '@/components/geometry/plot-kit'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

export type NLPoint = { t: string; n?: string; c?: string; open?: boolean }   // t — значение под осью, n — число решений над точкой
export type NLGap = { n?: string; c?: string }                                 // промежуток между соседними точками (и два крайних)
export type NLSpec = { pts: NLPoint[]; gaps: NLGap[]; label?: string }          // gaps.length = pts.length + 1

const NEUTRAL = '#8B98A1'
export const NL_OK = GGEGE_PALETTE.green.button
export const NL_BAD = '#DC605B'

export const NumLine = ({ nl, max = 420 }: { nl: NLSpec; max?: number }) => {
    const n = nl.pts.length
    const W = 340, step = W / (n + 1), y = 62
    const xp = (i: number) => step * (i + 1)
    const gx = (i: number) => (i === 0 ? xp(0) / 2 : i === n ? (xp(n - 1) + W + 14) / 2 : (xp(i - 1) + xp(i)) / 2)
    return (
        <svg viewBox={`-10 0 ${W + 34} 112`} className="w-full select-none overflow-visible" style={{ maxWidth: max }}>
            <line x1={-4} y1={y} x2={W + 12} y2={y} stroke={NEUTRAL} strokeWidth={3} />
            <path d={`M${W + 12} ${y} l-9 -5 M${W + 12} ${y} l-9 5`} stroke={NEUTRAL} strokeWidth={3} strokeLinecap="round" fill="none" />
            <text x={W + 18} y={y + 22} fill={NEUTRAL} fontSize={15} fontWeight={800} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={FONT}>a</text>
            {nl.gaps.map((g, i) => g.n !== undefined && (
                <motion.text key={`g${i}${g.n}`} x={gx(i)} y={y - 18} textAnchor="middle" fontSize={24} fontWeight={900} fill={g.c ?? '#F2F7FB'} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={FONT}
                    initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={bounce}>{g.n}</motion.text>
            ))}
            {nl.pts.map((p, i) => {
                const c = p.c ?? '#F2F7FB'
                return (
                    <g key={`p${i}`}>
                        <circle cx={xp(i)} cy={y} r={9} fill={p.open ? DARK : c} stroke={p.open ? c : DARK} strokeWidth={p.open ? 4 : 3} />
                        <text x={xp(i)} y={y + 34} textAnchor="middle" fontSize={20} fontWeight={900} fill={c} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={FONT}>{p.t}</text>
                        {p.n !== undefined && (
                            <motion.text key={p.n} x={xp(i)} y={y - 18} textAnchor="middle" fontSize={24} fontWeight={900} fill={c} stroke={DARK} strokeWidth={5} paintOrder="stroke" style={FONT}
                                initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={bounce}>{p.n}</motion.text>
                        )}
                    </g>
                )
            })}
        </svg>
    )
}

// Ось с готовыми числами решений: counts — по порядку «промежуток, точка, промежуток, …» (длина 2·точек + 1);
// shown — какие из них уже показаны; ok — подходящее число решений (зелёным), остальное красным
export const nlBuild = (ts: string[], counts: string[], shown: number[], ok: string): NLSpec => {
    const col = (n: string) => (n === ok ? NL_OK : NL_BAD)
    return {
        pts: ts.map((t, i) => (shown.includes(2 * i + 1) ? { t, n: counts[2 * i + 1], c: col(counts[2 * i + 1]) } : { t })),
        gaps: Array.from({ length: ts.length + 1 }, (_, i) => (shown.includes(2 * i) ? { n: counts[2 * i], c: col(counts[2 * i]) } : {})),
    }
}
// Ось с «плохими» точками: labels[i] — пометка (например «x₁ нет»), без пометки точка нейтральная
export const nlBad = (ts: string[], labels: (string | undefined)[]): NLSpec => ({
    pts: ts.map((t, i) => (labels[i] ? { t, n: labels[i], c: NL_BAD } : { t })),
    gaps: Array.from({ length: ts.length + 1 }, () => ({})),
})
