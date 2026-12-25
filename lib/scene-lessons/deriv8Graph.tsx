'use client'

// Чертёж графика для разборов ЕГЭ №8. Клетка по x и y одинаковая (углы настоящие). Размеры подписей и линий заданы
// в пикселях экрана телефона (u — сколько единиц чертежа в одном пикселе), поэтому широкий и высокий графики читаются одинаково.

import { useId, useRef } from 'react'
import { motion } from 'framer-motion'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { FONT, GOLD, DARK, bounce } from '@/components/geometry/plot-kit'
import { fmt, type Curve8 } from './deriv8Math'

export const PLUS = GGEGE_PALETTE.blue.button
export const MINUS = '#DC605B'
export const FIND = GGEGE_PALETTE.purple.button
export const OK8 = '#A1D151'
export const INK = '#F2F7FB'
const GRID = '#2A373F'
const AXIS = '#7C8D96'

export type GraphDef = {
    c: Curve8
    kind: 'f' | 'df'
    grid: boolean
    view: [number, number, number, number]   // x0, x1, y0, y1 в клетках
    xl?: number[]                            // подписи под осью x
    yl?: number[]
    open?: boolean                           // выколотые концы
    label?: [number, number]                 // где стоит «y = f(x)»
    maxW?: number
    maxH?: number
}
export type Mark = { id: string; x: number; name?: string; c?: string; off?: boolean }
export type Pt = { id: string; x: number; y?: number; c?: string; label?: string; pulse?: boolean; dx?: number }
export type GState = {
    curve?: boolean
    marks?: Mark[]
    pts?: Pt[]                                              // точки на кривой (или в заданном месте)
    seg?: [number, number]                                  // отрезок на оси x
    zone?: 'plus' | 'minus' | 'both'                        // закрасить область выше / ниже оси
    tangents?: { x: number; c?: string; flat?: boolean }[]  // касательные штрихи
    signs?: { x: number; s: '+' | '−' }[]                   // знаки под осью
    line?: { a: [number, number]; b: [number, number] }     // касательная через две точки
    tri?: { a: [number, number]; b: [number, number]; run?: string; rise?: string; stage: 1 | 2 }
    arrows?: { a: [number, number]; b: [number, number]; c: string }[]
    shake?: { id: string; n: number }                       // неверное нажатие: красный блинк
}
export type Target = { id: string; x: number; y: number }

const sub = (name: string) => {
    const m = name.match(/^x(\d+)$/)
    return m ? <>x<tspan baselineShift="sub" fontSize="70%">{m[1]}</tspan></> : name
}

// still — чертёж уже был на прошлом экране: кривую не рисуем заново
export const Graph8 = ({ g, st, targets, onHit, still }: { g: GraphDef; st: GState; targets?: Target[]; onHit?: (id: string) => void; still?: boolean }) => {
    const clip = `g8${useId().replace(/:/g, '')}`
    const svgRef = useRef<SVGSVGElement>(null)
    const [x0, x1, y0, y1] = g.view
    const S = 40
    const W = (x1 - x0) * S, H = (y1 - y0) * S
    const maxW = g.maxW ?? 343, maxH = g.maxH ?? 290
    const u = 1 / Math.min(maxW / W, maxH / H)        // единиц чертежа в одном пикселе экрана
    const X = (x: number) => (x - x0) * S, Y = (y: number) => (y1 - y) * S
    const c = g.c
    const from = Math.max(x0, c.x0), to = Math.min(x1, c.x1)
    const N = 500
    const sample = Array.from({ length: N + 1 }, (_, i) => { const x = from + ((to - from) * i) / N; return [x, c.f(x)] as const })
    const d = sample.map(([x, y], i) => `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ')
    const area = (plus: boolean) => `M ${X(from)} ${Y(0)} ` + sample.map(([x, y]) => `L ${X(x).toFixed(1)} ${Y(plus ? Math.max(y, 0) : Math.min(y, 0)).toFixed(1)}`).join(' ') + ` L ${X(to)} ${Y(0)} Z`
    const box = { transformBox: 'fill-box', transformOrigin: 'center' } as const
    const text = (x: number, y: number, t: React.ReactNode, size: number, fill: string, anchor: 'start' | 'middle' | 'end' = 'middle', key?: string) => (
        <text key={key} x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size * u} fontWeight={900} fill={fill}
            stroke="#161F23" strokeWidth={4 * u} paintOrder="stroke" style={FONT}>{t}</text>
    )
    const hit = (e: React.MouseEvent) => {
        if (!targets?.length || !onHit || !svgRef.current) return
        const m = svgRef.current.getScreenCTM()
        if (!m) return
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
        // по горизонтали точнее, чем по вертикали: отмеченные точки стоят тесно по x
        const scored = targets.map((t) => ({ t, d: Math.hypot(p.x - X(t.x), (p.y - Y(t.y)) * 0.45) / u })).sort((a, b) => a.d - b.d)
        if (scored[0].d <= 34) onHit(scored[0].t.id)
    }
    const dense = (st.marks?.length ?? 0) > 6
    // табличка «y = f(x)»: ближайшее к желаемому место, где она не лежит на кривой, осях и нижней кромке
    const lw = (g.kind === 'df' ? 72 : 64) * u, lh = 22 * u
    const labelPos = (() => {
        if (!g.label) return null
        const want = [X(g.label[0]), Y(g.label[1])]
        const free = (px: number, py: number) => {
            const l = px - 10 * u, r = px - 4 * u + lw + 8 * u, t = py - lh / 2 - 8 * u, b = py + lh / 2 + 8 * u
            if (l < 0 || r > W || t < 0 || b > H - 24 * u) return false
            if (t < Y(0) + 20 * u && b > Y(0) - 20 * u) return false
            if (l < X(0) + 14 * u && r > X(0) - 22 * u) return false
            return !sample.some(([x, y]) => X(x) > l && X(x) < r && Y(y) > t && Y(y) < b)
        }
        let best = want, bd = Infinity
        for (let px = 8 * u; px < W; px += 6 * u) for (let py = lh; py < H; py += 6 * u) {
            const d = Math.hypot(px - want[0], py - want[1])
            if (d < bd && free(px, py)) { best = [px, py]; bd = d }
        }
        return best
    })()
    return (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} onClick={hit} className="select-none overflow-visible"
            style={{ width: '100%', maxWidth: Math.round(W / u), height: 'auto', cursor: onHit ? 'pointer' : undefined }}>
            <defs><clipPath id={clip}><rect x={0} y={0} width={W} height={H} /></clipPath></defs>
            {g.grid && <g>
                {Array.from({ length: Math.floor(x1) - Math.ceil(x0) + 1 }, (_, i) => Math.ceil(x0) + i).map((x) => <line key={`v${x}`} x1={X(x)} y1={0} x2={X(x)} y2={H} stroke={GRID} strokeWidth={1 * u} />)}
                {Array.from({ length: Math.floor(y1) - Math.ceil(y0) + 1 }, (_, i) => Math.ceil(y0) + i).map((y) => <line key={`h${y}`} x1={0} y1={Y(y)} x2={W} y2={Y(y)} stroke={GRID} strokeWidth={1 * u} />)}
            </g>}
            {st.zone && <g clipPath={`url(#${clip})`}>
                {st.zone !== 'minus' && <motion.path d={area(true)} fill={PLUS} initial={{ opacity: 0 }} animate={{ opacity: 0.32 }} transition={{ duration: 0.6 }} />}
                {st.zone !== 'plus' && <motion.path d={area(false)} fill={MINUS} initial={{ opacity: 0 }} animate={{ opacity: 0.32 }} transition={{ duration: 0.6 }} />}
            </g>}
            <line x1={0} y1={Y(0)} x2={W} y2={Y(0)} stroke={AXIS} strokeWidth={2 * u} />
            <path d={`M ${W - 8 * u} ${Y(0) - 4 * u} L ${W} ${Y(0)} L ${W - 8 * u} ${Y(0) + 4 * u}`} fill="none" stroke={AXIS} strokeWidth={2 * u} />
            {x0 <= 0 && x1 >= 0 && <>
                <line x1={X(0)} y1={0} x2={X(0)} y2={H} stroke={AXIS} strokeWidth={2 * u} />
                <path d={`M ${X(0) - 4 * u} ${8 * u} L ${X(0)} 0 L ${X(0) + 4 * u} ${8 * u}`} fill="none" stroke={AXIS} strokeWidth={2 * u} />
                {text(X(0) + 11 * u, 8 * u, 'y', 13, AXIS)}
                {g.grid && text(X(0) - 8 * u, Y(0) + 10 * u, '0', 12, AXIS)}
            </>}
            {text(W - 6 * u, Y(0) - 11 * u, 'x', 13, AXIS)}
            {g.xl?.map((x) => text(X(x), Y(0) + 11 * u, fmt(x), 12, '#B9C7CF', 'middle', `xl${x}`))}
            {g.yl?.map((y) => <g key={`yl${y}`}>{text(X(0) - 6 * u, Y(y), fmt(y), 12, '#B9C7CF', 'end')}</g>)}

            {st.seg && <g>
                {/* всё вне отрезка приглушаем */}
                <motion.rect x={0} y={0} width={Math.max(0, X(st.seg[0]))} height={H} fill="#161F23" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} />
                <motion.rect x={X(st.seg[1])} y={0} width={Math.max(0, W - X(st.seg[1]))} height={H} fill="#161F23" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} />
            </g>}

            {(st.curve ?? true) && <motion.path clipPath={`url(#${clip})`} d={d} fill="none" stroke={INK} strokeWidth={3 * u} strokeLinecap="round" strokeLinejoin="round"
                initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />}
            {st.seg && <g clipPath={`url(#${clip})`}>
                <motion.rect x={0} y={0} width={Math.max(0, X(st.seg[0]))} height={H} fill="#161F23" initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} />
                <motion.rect x={X(st.seg[1])} y={0} width={Math.max(0, W - X(st.seg[1]))} height={H} fill="#161F23" initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} />
            </g>}
            {st.seg && <g>
                <motion.line x1={X(st.seg[0])} y1={Y(0)} x2={X(st.seg[1])} y2={Y(0)} stroke={GOLD} strokeWidth={5 * u} strokeLinecap="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                {st.seg.map((x, i) => <g key={x}>
                    <line x1={X(x)} y1={Y(0) - 10 * u} x2={X(x)} y2={Y(0) + 10 * u} stroke={GOLD} strokeWidth={3 * u} strokeLinecap="round" />
                    {text(X(x), H - 9 * u, fmt(x), 14, GOLD, i ? 'start' : 'end')}
                    <line x1={X(x)} y1={0} x2={X(x)} y2={H - 18 * u} stroke={GOLD} strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${5 * u}`} opacity={0.7} />
                </g>)}
            </g>}

            {g.open && [c.x0, c.x1].filter((x) => x >= x0 && x <= x1).map((x) => <circle key={x} cx={X(x)} cy={Y(c.f(x))} r={4.5 * u} fill="#161F23" stroke={INK} strokeWidth={2 * u} />)}
            {(st.curve ?? true) && labelPos && <motion.g initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
                <rect x={labelPos[0] - 4 * u} y={labelPos[1] - 11 * u} width={lw} height={lh} rx={4 * u} fill={g.kind === 'df' ? FIND : GGEGE_PALETTE.teal.button} />
                <text x={labelPos[0]} y={labelPos[1]} dominantBaseline="central" fontSize={14 * u} fontWeight={900} fill={DARK} style={FONT}>{g.kind === 'df' ? 'y = f′(x)' : 'y = f(x)'}</text>
            </motion.g>}

            {st.line && (() => {
                const { a, b } = st.line
                const k = (b[1] - a[1]) / (b[0] - a[0])
                return <motion.path clipPath={`url(#${clip})`} d={`M ${X(x0)} ${Y(a[1] + k * (x0 - a[0]))} L ${X(x1)} ${Y(a[1] + k * (x1 - a[0]))}`} stroke={FIND} strokeWidth={2.5 * u} fill="none"
                    initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
            })()}

            {st.tri && (() => {
                const { a, b, run, rise, stage } = st.tri
                const rc = b[1] >= a[1] ? PLUS : MINUS
                const dash = { strokeWidth: 4.5 * u, strokeLinecap: 'round' as const, strokeDasharray: `${6 * u} ${7 * u}` }
                return <g>
                    <motion.line x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(a[1])} stroke={GOLD} {...dash} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
                    {run && text(X(Math.abs((a[0] + b[0]) / 2) < 1 ? a[0] + (b[0] - a[0]) * 0.3 : (a[0] + b[0]) / 2), Y(a[1]) + (b[1] >= a[1] ? 14 : -14) * u, run, 20, GOLD)}
                    {stage >= 2 && <motion.line x1={X(b[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={rc} {...dash} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
                    {stage >= 2 && rise && text(X(b[0]) + 8 * u, Y((a[1] + b[1]) / 2), rise, 20, rc, 'start')}
                </g>
            })()}

            {st.tangents?.map((t) => {
                const k = t.flat ? 0 : c.df(t.x), n = Math.hypot(1, k), len = 22 * u
                const dx = len / n, dy = (-k * len) / n, px = X(t.x), py = Y(c.f(t.x))
                const path = `M ${px - dx} ${py - dy} L ${px + dx} ${py + dy}`
                return <g key={`t${t.x}`}>
                    <motion.path d={path} stroke={DARK} strokeWidth={8 * u} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                    <motion.path d={path} stroke={t.c ?? FIND} strokeWidth={4 * u} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
                </g>
            })}

            {st.marks?.map((m) => {
                const px = X(m.x), y = c.f(m.x), py = Y(y)
                const above = y < 0      // имя точки — по другую сторону оси от кривой
                const col = m.c ?? GOLD
                return <motion.g key={m.id} initial={{ opacity: 0 }} animate={{ opacity: m.off ? 0.25 : 1 }}>
                    <line x1={px} y1={Y(0)} x2={px} y2={py} stroke={m.c ?? '#8FA3AE'} strokeWidth={(m.c ? 2.5 : 1.5) * u} strokeDasharray={`${4 * u} ${4 * u}`} />
                    <motion.circle cx={px} cy={py} r={(dense ? 4.5 : 5.5) * u} fill={col} stroke="#131D22" strokeWidth={1.5 * u} style={box}
                        initial={{ scale: 0 }} animate={{ scale: m.c ? [1, 1.9, 1] : 1 }} transition={{ duration: 0.45 }} />
                    <circle cx={px} cy={Y(0)} r={2.5 * u} fill={col} />
                    {text(px, Y(0) + (above ? -12 : 13) * u, sub(m.name ?? m.id), dense ? 12 : 14, col === GOLD ? INK : col)}
                </motion.g>
            })}

            {st.pts?.map((p) => {
                const px = X(p.x), py = Y(p.y ?? c.f(p.x)), col = p.c ?? GOLD
                return <g key={p.id}>
                    {p.pulse && <motion.circle cx={px} cy={py} r={8 * u} fill="none" stroke={GOLD} strokeWidth={2 * u} style={box}
                        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.8, 2], opacity: [0.9, 0] }} transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.3 }} />}
                    <motion.circle cx={px} cy={py} r={6 * u} fill={col} stroke="#131D22" strokeWidth={2 * u} style={box}
                        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={bounce} />
                    {p.label && text(px + (p.dx ?? 0) * u, py - 16 * u, p.label, 15, col)}
                </g>
            })}

            {st.signs?.map((s) => (
                <motion.g key={`s${s.x}`} style={box} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>
                    <circle cx={X(s.x)} cy={H - 12 * u} r={9 * u} fill={s.s === '+' ? PLUS : MINUS} />
                    <text x={X(s.x)} y={H - 13 * u} textAnchor="middle" dominantBaseline="central" fontSize={17 * u} fontWeight={900} fill={DARK} style={FONT}>{s.s}</text>
                </motion.g>
            ))}

            {st.arrows?.map((a, i) => {
                const ax = X(a.a[0]), ay = Y(a.a[1]), bx = X(a.b[0]), by = Y(a.b[1])
                const ang = Math.atan2(by - ay, bx - ax), h = 11 * u
                return <g key={`ar${i}`}>
                    <motion.path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke={a.c} strokeWidth={6 * u} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                    <motion.path d={`M ${bx - h * Math.cos(ang - 0.6)} ${by - h * Math.sin(ang - 0.6)} L ${bx} ${by} L ${bx - h * Math.cos(ang + 0.6)} ${by - h * Math.sin(ang + 0.6)}`}
                        fill="none" stroke={a.c} strokeWidth={6 * u} strokeLinecap="round" strokeLinejoin="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} />
                </g>
            })}

            {st.shake && (() => {
                const t = targets?.find((z) => z.id === st.shake!.id)
                if (!t) return null
                return <motion.circle key={st.shake.n} cx={X(t.x)} cy={Y(t.y)} r={11 * u} fill="none" stroke={MINUS} strokeWidth={3.5 * u}
                    initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 1, 0] }} transition={{ duration: 0.9 }} />
            })()}
        </svg>
    )
}
