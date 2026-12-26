'use client'

// Чертёж для ЕГЭ №11 (графики функций): клетка по x и y одинаковая, кривые считаются по функции,
// по точкам можно нажимать. Размеры подписей и линий заданы в пикселях экрана телефона (u).

import { useId, useRef } from 'react'
import { motion } from 'framer-motion'
import { FONT, GOLD, DARK, bounce } from '@/components/geometry/plot-kit'
import { C9, type Plot, type PlotState, type PlotTap } from './ege9Kit'

const INK = '#F2F7FB'
const GRID = '#2A373F'
const AXIS = '#7C8D96'
const BAD = '#DC605B'

export type Curve11 = { id: string; f: (x: number) => number; c?: string; from?: number; to?: number; pole?: number; label?: { at: [number, number]; text: string } }
export type Def11 = {
    view: [number, number, number, number]   // x0, x1, y0, y1 в клетках
    curves: Curve11[]
    vecs?: Vec11[]
    xl?: number[]
    yl?: number[]
    maxH?: number
}
// вектор: стрелка из a в b с буквой-подписью сбоку (lx, ly — сдвиг подписи в пикселях экрана)
export type Vec11 = { id: string; a: [number, number]; b: [number, number]; c?: string; name: string; lx?: number; ly?: number }
export type Tri11 = { a: [number, number]; b: [number, number]; run?: string; rise?: string; stage: 1 | 2 }
export type Pt11 = { x: number; y: number; c?: string; label?: string; pulse?: boolean; lx?: number; ly?: number }
export type St11 = {
    pts?: Pt11[]
    tri?: Tri11
    bright?: string          // эта кривая яркая, остальные бледные
}

const num = (v: number) => (v < 0 ? `−${-v}` : `${v}`)

export const Graph11 = ({ def, st = {}, tap, still }: { def: Def11; st?: St11; tap?: PlotTap; still?: boolean }) => {
    const clip = `g11${useId().replace(/:/g, '')}`
    const svgRef = useRef<SVGSVGElement>(null)
    const [x0, x1, y0, y1] = def.view
    const S = 40
    const W = (x1 - x0) * S, H = (y1 - y0) * S
    const maxH = def.maxH ?? 320
    const u = 1 / Math.min(343 / W, maxH / H)
    const X = (x: number) => (x - x0) * S, Y = (y: number) => (y1 - y) * S
    // ломаная по точкам функции: разрываем на полюсе и там, где кривая ушла далеко за чертёж
    const path = (c: Curve11) => {
        const from = Math.max(x0, c.from ?? x0), to = Math.min(x1, c.to ?? x1)
        let d = '', pen = false, prev = from
        for (let i = 0; i <= 600; i++) {
            const x = from + ((to - from) * i) / 600, y = c.f(x)
            const out = !Number.isFinite(y) || y < y0 - 1 || y > y1 + 1
            if (c.pole !== undefined && prev < c.pole && x >= c.pole) pen = false
            prev = x
            if (out) { pen = false; continue }
            d += `${pen ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)} `
            pen = true
        }
        return d
    }
    const text = (x: number, y: number, t: string, size: number, fill: string, anchor: 'start' | 'middle' | 'end' = 'middle', key?: string) => (
        <text key={key} x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size * u} fontWeight={900} fill={fill}
            stroke="#161F23" strokeWidth={4 * u} paintOrder="stroke" style={FONT}>{t}</text>
    )
    const box = { transformBox: 'fill-box', transformOrigin: 'center' } as const
    const click = (e: React.MouseEvent) => {
        if (!tap || !svgRef.current) return
        const m = svgRef.current.getScreenCTM()
        if (!m) return
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
        const near = tap.targets.map((t) => ({ t, d: Math.hypot(p.x - X(t.x), p.y - Y(t.y)) / u })).sort((a, b) => a.d - b.d)[0]
        if (near.d <= 30) tap.onHit(near.t.id)
    }
    const badAt = tap?.bad && tap.targets.find((t) => t.id === tap.bad!.id)
    return (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} onClick={click} className="select-none overflow-visible"
            style={{ width: '100%', maxWidth: Math.round(W / u), height: 'auto', cursor: tap ? 'pointer' : undefined }}>
            <defs><clipPath id={clip}><rect x={0} y={0} width={W} height={H} /></clipPath></defs>
            {Array.from({ length: Math.floor(x1) - Math.ceil(x0) + 1 }, (_, i) => Math.ceil(x0) + i).map((x) => <line key={`v${x}`} x1={X(x)} y1={0} x2={X(x)} y2={H} stroke={GRID} strokeWidth={u} />)}
            {Array.from({ length: Math.floor(y1) - Math.ceil(y0) + 1 }, (_, i) => Math.ceil(y0) + i).map((y) => <line key={`h${y}`} x1={0} y1={Y(y)} x2={W} y2={Y(y)} stroke={GRID} strokeWidth={u} />)}
            <line x1={0} y1={Y(0)} x2={W} y2={Y(0)} stroke={AXIS} strokeWidth={2 * u} />
            <path d={`M ${W - 8 * u} ${Y(0) - 4 * u} L ${W} ${Y(0)} L ${W - 8 * u} ${Y(0) + 4 * u}`} fill="none" stroke={AXIS} strokeWidth={2 * u} />
            <line x1={X(0)} y1={0} x2={X(0)} y2={H} stroke={AXIS} strokeWidth={2 * u} />
            <path d={`M ${X(0) - 4 * u} ${8 * u} L ${X(0)} 0 L ${X(0) + 4 * u} ${8 * u}`} fill="none" stroke={AXIS} strokeWidth={2 * u} />
            {text(X(0) + 11 * u, 8 * u, 'y', 13, AXIS)}
            {text(W - 6 * u, Y(0) - 11 * u, 'x', 13, AXIS)}
            {text(X(0) - 9 * u, Y(0) + 11 * u, '0', 12, AXIS)}
            {def.xl?.map((x) => text(X(x), Y(0) + 11 * u, num(x), 13, '#B9C7CF', 'middle', `xl${x}`))}
            {def.yl?.map((y) => text(X(0) - 6 * u, Y(y), num(y), 13, '#B9C7CF', 'end', `yl${y}`))}

            {def.curves.map((c, i) => (
                <g key={c.id} clipPath={`url(#${clip})`} style={{ opacity: st.bright && st.bright !== c.id ? 0.25 : 1, transition: 'opacity .4s' }}>
                    <motion.path d={path(c)} fill="none" stroke={c.c ?? INK} strokeWidth={3 * u} strokeLinecap="round" strokeLinejoin="round"
                        initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.1, delay: i * 1.1, ease: 'easeInOut', opacity: { duration: 0.01, delay: i * 1.1 } }} />
                </g>
            ))}
            {def.curves.map((c) => c.label && text(X(c.label.at[0]), Y(c.label.at[1]), c.label.text, 15, c.c ?? INK, 'middle', `n${c.id}`))}

            {def.vecs?.map((v, i) => {
                const x1p = X(v.a[0]), y1p = Y(v.a[1]), x2p = X(v.b[0]), y2p = Y(v.b[1])
                const len = Math.hypot(x2p - x1p, y2p - y1p), ex = (x2p - x1p) / len, ey = (y2p - y1p) / len
                const head = 13 * u, bx = x2p - ex * head, by = y2p - ey * head
                const c = v.c ?? INK
                // подпись — сбоку от середины, сверху от стрелки
                const side = ex >= 0 ? 1 : -1
                const mx = (x1p + x2p) / 2 + ey * 17 * u * side + (v.lx ?? 0) * u, my = (y1p + y2p) / 2 - ex * 17 * u * side + (v.ly ?? 0) * u
                const delay = still ? 0 : i * 0.9
                return (
                    <g key={v.id} style={{ opacity: st.bright && st.bright !== v.id ? 0.25 : 1, transition: 'opacity .4s' }}>
                        <motion.line x1={x1p} y1={y1p} x2={bx} y2={by} stroke={c} strokeWidth={3.5 * u} strokeLinecap="round"
                            initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.7, delay, opacity: { duration: 0.01, delay } }} />
                        <motion.path d={`M ${x2p} ${y2p} L ${bx - ey * 6 * u} ${by + ex * 6 * u} L ${bx + ey * 6 * u} ${by - ex * 6 * u} Z`} fill={c}
                            initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : delay + 0.7 }} />
                        <text x={mx} y={my} textAnchor="middle" dominantBaseline="central" fontSize={20 * u} fontWeight={900} fontStyle="italic" fontFamily="serif" fill={c} stroke="#161F23" strokeWidth={4 * u} paintOrder="stroke">{v.name}</text>
                        <path d={`M ${mx - 6 * u} ${my - 12 * u} h ${12 * u} m ${-4 * u} ${-3 * u} l ${4 * u} ${3 * u} l ${-4 * u} ${3 * u}`} fill="none" stroke={c} strokeWidth={1.6 * u} strokeLinecap="round" />
                    </g>
                )
            })}

            {st.tri && (() => {
                const { a, b, run, rise, stage } = st.tri
                const up = b[1] >= a[1], rc = up ? C9.blue : BAD
                const dash = { strokeWidth: 4.5 * u, strokeLinecap: 'round' as const, strokeDasharray: `${6 * u} ${7 * u}` }
                return <g>
                    <motion.line x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(a[1])} stroke={GOLD} {...dash} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
                    {run && text((X(a[0]) + X(b[0])) / 2, Y(a[1]) + (up ? 14 : -14) * u, run, 20, GOLD)}
                    {stage >= 2 && <motion.line x1={X(b[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={rc} {...dash} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
                    {stage >= 2 && rise && text(X(b[0]) + 9 * u, (Y(a[1]) + Y(b[1])) / 2, rise, 20, rc, 'start')}
                </g>
            })()}

            {st.pts?.map((p) => (
                <g key={`${p.x}:${p.y}`}>
                    {p.pulse && <motion.circle cx={X(p.x)} cy={Y(p.y)} r={8 * u} fill="none" stroke={GOLD} strokeWidth={2 * u} style={box}
                        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.8, 2], opacity: [0.9, 0] }} transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.3 }} />}
                    <motion.circle cx={X(p.x)} cy={Y(p.y)} r={6 * u} fill={p.c ?? GOLD} stroke={DARK} strokeWidth={2 * u} style={box}
                        initial={still ? false : { scale: 0 }} animate={{ scale: 1 }} transition={bounce} />
                    {p.label && text(X(p.x) + (p.lx ?? 0) * u, Y(p.y) + (p.ly ?? -18) * u, p.label, 16, p.c ?? GOLD)}
                </g>
            ))}

            {badAt && <motion.circle key={tap!.bad!.n} cx={X(badAt.x)} cy={Y(badAt.y)} r={12 * u} fill="none" stroke={BAD} strokeWidth={3.5 * u}
                initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 1, 0] }} transition={{ duration: 0.9 }} />}
        </svg>
    )
}

// чертёж для доски: still — он уже был на прошлом экране
export const plot = (def: Def11, init: St11, still?: boolean): Plot => ({
    init: init as PlotState,
    draw: (st, tap) => <Graph11 def={def} st={st as St11} tap={tap} still={still} />,
})
