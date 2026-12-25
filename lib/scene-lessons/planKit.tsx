'use client'

// Общий «стенд» уроков базовой планиметрии (SCENEWALK): чертёж по данным, ползунок угла, колода шагов под чертежом,
// серия заданий «нажми на чертеже». Координаты — пиксели viewBox (y вниз). Точки с «_» в начале — вспомогательные, без подписи.
// Роли цветов: синий — угол/величина, оранжевый — внимание/вторая величина, зелёный — второй ключевой, фиолетовый — «ищем», бирюзовый — доп.
// Рисунок не перерисовывается: меняется только spec (новые линии дорисовываются, старые стоят).

import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, type TargetAndTransition } from 'framer-motion'
import { KeyRound } from 'lucide-react'
import { SQUINT_VARIANT, SquintPlate } from '@/components/squint-plate'
import { AckButton, After, BuildGame, ChoiceGame, Note, type ChoiceRound, type Part } from '@/components/geometry/scene-engine'
import { pickWrongTryPhrase, useWalkthroughCombo } from '@/components/geometry/WalkthroughLog'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { bounce, DARK, FONT, GOLD, HandUnderline } from '@/components/geometry/plot-kit'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import { MathText } from '@/components/geometry/plain-math'
import type { SceneTrial } from './types'

export const C = {
    blue: GGEGE_PALETTE.blue.button, orange: GGEGE_PALETTE.orange.button, green: GGEGE_PALETTE.green.button,
    purple: GGEGE_PALETTE.purple.button, teal: GGEGE_PALETTE.teal.button, rasp: GGEGE_PALETTE.raspberry.button,
}
export const EDGE = '#C9D3D9'
export const OK = '#A1D151'
export const BAD = '#DC605B'
export { HandUnderline, GOLD }

export type P2 = [number, number]
const SUB = '₀₁₂₃₄₅₆₇₈₉'
export const nm = (k: string) => k.replace(/\d/g, (d) => SUB[+d])
const RAD = Math.PI / 180
// Точка на расстоянии r от c под углом deg (против часовой стрелки, как в школе; на экране y вниз)
export const polar = (c: P2, r: number, deg: number): P2 => [c[0] + r * Math.cos(deg * RAD), c[1] - r * Math.sin(deg * RAD)]
export const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// Основание перпендикуляра из p на прямую ab
export const foot = (p: P2, a: P2, b: P2): P2 => {
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    return [a[0] + dx * t, a[1] + dy * t]
}
export const shuffle = <T,>(a: T[]) => {
    const o = [...a]
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
    return o
}

export type FSeg = { a: string; b: string; c?: string; w?: number; dash?: boolean; id?: string; ea?: number; eb?: number; arrow?: 'a' | 'b' | 'ab'; d?: number /* задержка «проведения» линии, с */ }
export type FAng = { at: string; a: string; b: string; c: string; r?: number; arcs?: number; right?: boolean; label?: string; lc?: string; id?: string; fill?: boolean; other?: boolean; lr?: number; lo?: P2; noArc?: boolean }
export type FTick = { a: string; b: string; n: number; c?: string }
export type FCirc = { c: string; r: number; col?: string; w?: number; id?: string; dash?: boolean }
export type FArc = { c: string; r: number; a: string; b: string; col: string; label?: string; id?: string; w?: number }   // дуга окружности от точки a до b (по короткому пути), подпись снаружи
export type FDot = { p: string; c?: string; open?: boolean }
export type FSpec = {
    vb: [number, number]
    pts: Record<string, P2>
    segs?: FSeg[]
    angs?: FAng[]
    ticks?: FTick[]
    arcs?: FArc[]                              // дуги окружности: цветная часть самой окружности с подписью («66°»)
    circs?: FCirc[]                            // окружности: центр — точка, радиус в пикселях
    dots?: FDot[]
    names?: Record<string, P2 | null>          // смещение подписи точки (null — без подписи)
    texts?: { x: number; y: number; t: string; c?: string; size?: number; id?: string; pale?: boolean; from?: P2; rot?: number; delay?: number }[]   // from — смещение, откуда число выпрыгивает баунсом (от своей стороны)
    //   // id — число плавно переезжает на новое место (середина стороны), а не прыгает
    hit?: string[]                             // найденные (зелёные)
    bad?: string | null                        // ошибочный (красный)
    pulse?: string[]                           // зовут нажать
    view?: [number, number, number, number]    // «камера»: окно viewBox (плавно приближает чертёж)
    focus?: string[]                           // id отрезков, углов и окружностей, которые остаются яркими; остальное бледнеет
    cf?: string[]                              // какие куски условия подсвечены (ключи {{ключ|текст}})
    lbl?: number                               // подписи точек появляются с этой задержкой, с
    polys?: { id: string; pts: string[]; c: string; on?: boolean }[]   // многоугольники (треугольники): бледные, при on залиты своим цветом; по ним можно нажимать
    bounce?: { id: string; c: string; n: number; err?: boolean } // отрезок «подпрыгивает» цветной накладкой (n — номер, чтобы повторять)
    tapOnly?: string[]                         // при нажатии на чертёж принимаем только эти id (остальное не перехватывает клики)
    pale?: string[]                            // id отрезков, углов и имена точек, которые рисуем бледно (нужны, но сейчас не в фокусе); засечки — «t»+концы
    padHot?: string[]                          // фишки шпаргалки, которые сейчас используем: подпрыгивают
    pad?: string[]                             // «шпаргалка»: известные величины сбоку от чертежа ($…$)
    beat?: string[]                            // id углов и отрезков, которые «бьются» (пульс), пока ученик сравнивает их: взгляд идёт туда
    beatStyle?: BeatStyle
    still?: string[]                           // id отрезков, углов, имена точек и «t»+концы засечек, которые уже были на чертеже: рисуем сразу, без анимации
}

// Перетаскиваемая копия отрезка a–b: ученик сам «сдвигает» её параллельно, пока точка a не сядет в toA
export type BeatStyle = 'scale' | 'halo' | 'sonar' | 'heart'
export const BEAT_STYLE: BeatStyle = 'sonar'   // выбор пользователя на /test-beat
export type DragSpec = { a: string; b: string; toA: string; c: string; onDone: () => void }

const segEnds = (pts: FSpec['pts'], s: FSeg): [P2, P2, P2] => {
    const a = pts[s.a], b = pts[s.b]
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1
    const ux = dx / L, uy = dy / L
    return [[a[0] - ux * (s.ea ?? 0), a[1] - uy * (s.ea ?? 0)], [b[0] + ux * (s.eb ?? 0), b[1] + uy * (s.eb ?? 0)], [ux, uy]]
}

const angGeom = (pts: FSpec['pts'], an: FAng) => {
    const v = pts[an.at], pa = pts[an.a], pb = pts[an.b]
    const ta = Math.atan2(pa[1] - v[1], pa[0] - v[0]), tb = Math.atan2(pb[1] - v[1], pb[0] - v[0])
    let d = tb - ta
    while (d > Math.PI + 1e-6) d -= 2 * Math.PI
    while (d <= -Math.PI + 1e-6) d += 2 * Math.PI
    if (Math.abs(Math.abs(d) - Math.PI) < 1e-3) d = an.other ? -Math.PI : Math.PI
    else if (an.other) d = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI
    const at = (t: number, r: number): P2 => [v[0] + r * Math.cos(ta + d * t), v[1] + r * Math.sin(ta + d * t)]
    const large = Math.abs(d) > Math.PI ? 1 : 0, sweep = d > 0 ? 1 : 0
    return { v, ta, tb, d, at, large, sweep }
}
const arcPath = (g: ReturnType<typeof angGeom>, r: number) => {
    const s = g.at(0, r), e = g.at(1, r)
    return `M ${s[0]} ${s[1]} A ${r} ${r} 0 ${g.large} ${g.sweep} ${e[0]} ${e[1]}`
}
const sectorPath = (g: ReturnType<typeof angGeom>, r: number) => {
    const s = g.at(0, r), e = g.at(1, r)
    return `M ${g.v[0]} ${g.v[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 ${g.large} ${g.sweep} ${e[0]} ${e[1]} Z`
}

const outline = { paintOrder: 'stroke' as const, stroke: DARK, strokeWidth: 5, strokeLinejoin: 'round' as const }

// Подпись на чертеже. Корень рисуем целиком: знак √ и «крыша» над подкоренным числом
const FigText = ({ t, size, fill, style }: { t: string; size: number; fill: string; style: React.CSSProperties }) => {
    const k = t.indexOf('√')
    const common = { textAnchor: 'start' as const, dominantBaseline: 'central' as const, fontSize: size, fontWeight: 800, fill }
    if (k < 0) return <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={800} fill={fill} style={style}>{t}</text>
    const pre = t.slice(0, k), rest = t.slice(k + 1)
    const cw = size * 0.6, rw = size * 0.62
    const w = pre.length * cw + rw + rest.length * cw
    const x0 = -w / 2
    const xr = x0 + pre.length * cw
    const top = -size * 0.56
    const rad = `M ${xr} ${size * 0.08} L ${xr + rw * 0.2} ${size * 0.0} L ${xr + rw * 0.45} ${size * 0.5} L ${xr + rw * 0.78} ${top} L ${x0 + w + 1} ${top}`
    return (
        <g>
            {pre && <text x={x0} y={0} {...common} style={style}>{pre}</text>}
            <text x={xr + rw} y={0} {...common} style={style}>{rest}</text>
            {/* знак корня и крыша — одна ломаная: обводка общая, стыка нет */}
            <path d={rad} stroke={DARK} strokeWidth={size * 0.09 + 4.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={rad} stroke={fill} strokeWidth={size * 0.09 + 0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
    )
}

export const Fig = ({ spec, onTap, max = 340, drag }: { spec: FSpec; onTap?: (id: string) => void; max?: number; drag?: DragSpec }) => {
    const { pts, vb } = spec
    const svgRef = useRef<SVGSVGElement>(null)
    const [off, setOff] = useState<P2>([0, 0])
    const [dragging, setDragging] = useState(false)
    const [snapped, setSnapped] = useState(false)
    const grab = useRef<P2>([0, 0])
    const toSvg = (e: React.PointerEvent): P2 => {
        const svg = svgRef.current, m = svg?.getScreenCTM()
        if (!svg || !m) return [0, 0]
        const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY
        const r = q.matrixTransform(m.inverse())
        return [r.x, r.y]
    }
    const hit = spec.hit ?? [], bad = spec.bad ?? null, pulse = spec.pulse ?? []
    const over = (id: string | undefined, c: string | undefined) => (id && id === bad ? BAD : id && hit.includes(id) ? OK : c)
    const st_ = (id?: string) => !!id && !!spec.still?.includes(id)
    let freshIdx = 0   // подписи сторон появляются по очереди: у каждой следующей задержка больше
    const PALE: React.CSSProperties = { opacity: 0.12, transition: 'opacity 0.5s' }
    const op = (id?: string): React.CSSProperties => (id && spec.pale?.includes(id) ? PALE : spec.focus ? { opacity: id && spec.focus.includes(id) ? 1 : 0.2, transition: 'opacity 0.5s' } : {})
    const labeled = Object.keys(pts).filter((k) => !k.startsWith('_') && spec.names?.[k] !== null)
    const cen: P2 = labeled.length ? [labeled.reduce((s, k) => s + pts[k][0], 0) / labeled.length, labeled.reduce((s, k) => s + pts[k][1], 0) / labeled.length] : [vb[0] / 2, vb[1] / 2]
    return (
        <motion.svg ref={svgRef} initial={false} animate={{ viewBox: (spec.view ?? [0, 0, vb[0], vb[1]]).join(' ') }} transition={{ duration: 0.9, ease: 'easeInOut' }} className="w-full select-none overflow-visible" style={{ maxWidth: max, touchAction: 'manipulation' }}>
            {(spec.polys ?? []).map((pl) => {
                const on = !!pl.on || hit.includes(pl.id)
                return <path key={`pl${pl.id}`} d={`M ${pl.pts.map((k) => pts[k].join(' ')).join(' L ')} Z`} fill={pl.c} fillOpacity={on ? 0.33 : 0.07} stroke={pl.c} strokeOpacity={on ? 0.95 : 0.4} strokeWidth={2.5} strokeDasharray={on ? undefined : '6 6'} strokeLinejoin="round" style={op(pl.id)} />
            })}
            {/* Углы — на самом заднем слое, под сторонами */}
            {(spec.angs ?? []).map((an, i) => {
                const g = angGeom(pts, an), col = over(an.id, an.c)
                if (an.fill === false || an.right || an.noArc) return null
                return <path key={`f${i}`} d={sectorPath(g, (an.r ?? 28) + 2)} fill={col} fillOpacity={0.28} stroke="none" style={op(an.id)} />
            })}
            {(spec.angs ?? []).map((an, i) => {
                const g = angGeom(pts, an), col = over(an.id, an.c)
                const r = an.r ?? 28
                const v = g.v
                if (an.noArc) return null
                if (an.right) {
                    const ua: P2 = [Math.cos(g.ta), Math.sin(g.ta)], ub: P2 = [Math.cos(g.tb), Math.sin(g.tb)], s = 15
                    const p1: P2 = [v[0] + ua[0] * s, v[1] + ua[1] * s], p3: P2 = [v[0] + ub[0] * s, v[1] + ub[1] * s], p2: P2 = [p1[0] + ub[0] * s, p1[1] + ub[1] * s]
                    return <g key={`r${i}`} style={op(an.id)}><motion.path d={`M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} Z`}
                        fill={col} fillOpacity={0.3} stroke={col} strokeWidth={3} strokeLinejoin="round"
                        initial={{ scale: st_(an.id) ? 1 : 0.3, opacity: st_(an.id) ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce} style={{ transformBox: 'fill-box', transformOrigin: `${v[0] > p2[0] ? 'right' : 'left'} ${v[1] > p2[1] ? 'bottom' : 'top'}` }} /></g>
                }
                return (
                    <g key={`a${i}`} style={op(an.id)}>
                        {Array.from({ length: an.arcs ?? 1 }, (_, k) => (
                            <motion.path key={`${k}${col}`} d={arcPath(g, r + k * 5)} fill="none" stroke={col} strokeWidth={3.5} strokeLinecap="round"
                                initial={{ pathLength: st_(an.id) ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                        ))}
                    </g>
                )
            })}
            {(spec.circs ?? []).map((ci, i) => {
                const o = pts[ci.c], col = over(ci.id, ci.col)
                return (
                    <Fragment key={`o${i}`}>
                        <circle cx={o[0]} cy={o[1]} r={ci.r} fill="none" stroke={EDGE} strokeWidth={ci.w ?? 3} strokeDasharray={ci.dash ? '2 9' : undefined} style={op(ci.id)} />
                        {col && <motion.circle key={`${ci.c}${col}`} cx={o[0]} cy={o[1]} r={ci.r} fill="none" stroke={col} strokeWidth={(ci.w ?? 3) + 2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />}
                    </Fragment>
                )
            })}
            {(spec.arcs ?? []).map((ar, i) => {
                const o = pts[ar.c], pa = pts[ar.a], pb = pts[ar.b]
                const ta = Math.atan2(pa[1] - o[1], pa[0] - o[0]); let tb = Math.atan2(pb[1] - o[1], pb[0] - o[0])
                let dt = tb - ta; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI
                tb = ta + dt
                const pt = (t: number, rr: number): P2 => [o[0] + Math.cos(t) * rr, o[1] + Math.sin(t) * rr]
                const A = pt(ta, ar.r), B = pt(tb, ar.r), tm = (ta + tb) / 2, L = pt(tm, ar.r - 24)
                return (
                    <g key={`ar${i}`} style={op(ar.id)}>
                        <motion.path key={ar.col} d={`M ${A[0]} ${A[1]} A ${ar.r} ${ar.r} 0 ${Math.abs(dt) > Math.PI ? 1 : 0} ${dt > 0 ? 1 : 0} ${B[0]} ${B[1]}`} fill="none" stroke={ar.col} strokeWidth={ar.w ?? 7} strokeLinecap="round"
                            initial={{ pathLength: st_(ar.id) ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                        {ar.label && (
                            <motion.text key={ar.label} x={L[0]} y={L[1]} textAnchor="middle" dominantBaseline="central" fill={ar.col} fontSize={22} fontWeight={900} stroke="#10181C" strokeWidth={4} paintOrder="stroke"
                                initial={{ scale: st_(ar.id) ? 1 : 0.2, opacity: st_(ar.id) ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: st_(ar.id) ? 0 : 0.8 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>{ar.label}</motion.text>
                        )}
                    </g>
                )
            })}
            {(spec.segs ?? []).map((s, i) => {
                const [a, b] = segEnds(pts, s)
                if (s.d !== undefined && !st_(s.id)) return (
                    <g key={`b${s.id ?? s.a + s.b}`} style={op(s.id)}>
                        <motion.line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={EDGE} strokeWidth={s.w ?? 4} strokeLinecap="round" strokeDasharray={s.dash ? '2 9' : undefined}
                            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ pathLength: { duration: 0.7, delay: s.d, ease: 'easeInOut' }, opacity: { duration: 0.01, delay: s.d } }} />
                    </g>
                )
                return <line key={`b${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={EDGE} strokeWidth={s.w ?? 4} strokeLinecap="round" strokeDasharray={s.dash ? '2 9' : undefined} style={op(s.id)} />
            })}
            {(spec.segs ?? []).map((s, i) => {
                const col = over(s.id, s.c)
                const [a, b, u] = segEnds(pts, s)
                const head = (e: P2, sg: 1 | -1) => {
                    const px = -u[1], py = u[0], bx = e[0] - sg * u[0] * 14, by = e[1] - sg * u[1] * 14
                    return <path d={`M ${e[0]} ${e[1]} L ${bx + px * 6} ${by + py * 6} L ${bx - px * 6} ${by - py * 6} Z`} fill={col ?? EDGE} />
                }
                return (
                    <g key={`c${i}`} style={op(s.id)}>
                        {col && <motion.line key={`${s.a}${s.b}${col}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={(s.w ?? 4) + 3} strokeLinecap="round" strokeDasharray={s.dash ? '2 9' : undefined}
                            initial={{ pathLength: st_(s.id) ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />}
                        {(s.arrow === 'b' || s.arrow === 'ab') && head(b, 1)}
                        {(s.arrow === 'a' || s.arrow === 'ab') && head(a, -1)}
                    </g>
                )
            })}
            {(spec.ticks ?? []).map((t, i) => {
                const a = pts[t.a], b = pts[t.b]
                const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1
                const ux = dx / L, uy = dy / L, m = mid(a, b)
                return (
                    <g key={`t${i}${t.c}`} style={spec.pale?.includes(`t${t.a}${t.b}`) || (spec.focus && !spec.focus.includes('ticks')) ? PALE : undefined}>
                        {Array.from({ length: t.n }, (_, k) => {
                            const o = (k - (t.n - 1) / 2) * 7
                            const cx = m[0] + ux * o, cy = m[1] + uy * o
                            return <motion.line key={k} x1={cx - uy * 8} y1={cy + ux * 8} x2={cx + uy * 8} y2={cy - ux * 8} stroke={t.c ?? EDGE} strokeWidth={3.5} strokeLinecap="round"
                                initial={{ opacity: st_(`t${t.a}${t.b}`) ? 1 : 0, scale: st_(`t${t.a}${t.b}`) ? 1 : 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...bounce, delay: k * 0.12 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                        })}
                    </g>
                )
            })}
            {(spec.dots ?? []).map((d, i) => {
                const p = pts[d.p]
                return <motion.circle key={`d${i}`} cx={p[0]} cy={p[1]} r={6} fill={d.open ? DARK : (d.c ?? '#F2F7FB')} stroke={d.c ?? '#F2F7FB'} strokeWidth={3}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center', ...(spec.pale?.includes(d.p) ? PALE : {}) }} initial={{ scale: st_(d.p) ? 1 : 0.2 }} animate={{ scale: st_(d.p) ? 1 : [0.2, 2.1, 1] }} transition={{ duration: 0.6, ease: 'easeOut' }} />
            })}
            {labeled.map((k) => {
                const p = pts[k]
                const o = spec.names?.[k]
                let dx: number, dy: number
                if (o) { dx = o[0]; dy = o[1] } else {
                    const vx = p[0] - cen[0], vy = p[1] - cen[1], L = Math.hypot(vx, vy) || 1
                    dx = (vx / L) * 17; dy = (vy / L) * 17
                }
                if (spec.lbl !== undefined && !st_(k)) return (
                    <motion.text key={`n${k}`} x={p[0] + dx} y={p[1] + dy} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={800} fill="#F2F7FB" style={{ ...FONT, ...outline, transformBox: 'fill-box', transformOrigin: 'center' }}
                        initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...bounce, delay: spec.lbl! + (spec.lbl! > 1 ? Math.max(0, labeled.indexOf(k)) * 0.7 : 0) }}>{nm(k)}</motion.text>
                )
                return <text key={`n${k}`} x={p[0] + dx} y={p[1] + dy} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={800} fill="#F2F7FB" style={{ ...FONT, ...outline, ...(spec.pale?.includes(k) ? PALE : {}) }}>{nm(k)}</text>
            })}
            {(spec.angs ?? []).map((an, i) => {
                if (!an.label) return null
                const g = angGeom(pts, an)
                const p0 = g.at(0.5, (an.lr ?? (an.r ?? 28) + 22 + (an.arcs ?? 1) * 4))
                const p: P2 = [p0[0] + (an.lo?.[0] ?? 0), p0[1] + (an.lo?.[1] ?? 0)]
                return <g key={`l${i}${an.label}`} style={op(an.id)}><motion.text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={900} fill={over(an.id, an.lc ?? an.c)}
                    style={{ ...FONT, ...outline, transformBox: 'fill-box', transformOrigin: 'center' }} initial={st_(an.id) ? { scale: 1, opacity: 1 } : { scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{an.label}</motion.text></g>
            })}
            {(spec.texts ?? []).map((t, i) => {
                const tstyle: React.CSSProperties = { ...FONT, ...outline, ...(t.pale ? PALE : spec.focus && !spec.focus.includes('texts') ? { opacity: 0.2 } : {}) }
                const base = <FigText t={t.t} size={t.size ?? 20} fill={t.c ?? '#F2F7FB'} style={tstyle} />
                const node = t.rot ? <g transform={`rotate(${t.rot})`}>{base}</g> : base
                if (!t.id) return <g key={`x${i}`} transform={`translate(${t.x} ${t.y})`}>{node}</g>
                let from = t.from
                if (!from && /\d|\?|√/.test(t.t)) {
                    let best = 1e9
                    for (const sg of spec.segs ?? []) {
                        const a = pts[sg.a], b = pts[sg.b]
                        if (!a || !b) continue
                        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1
                        const u = Math.max(0, Math.min(1, ((t.x - a[0]) * dx + (t.y - a[1]) * dy) / L2))
                        const fx = a[0] + dx * u, fy = a[1] + dy * u, d = Math.hypot(fx - t.x, fy - t.y)
                        if (d < best) { best = d; from = [fx - t.x, fy - t.y] }
                    }
                    if (best > 70) from = undefined
                }
                const fresh = !!from && !st_(t.id)
                const order = fresh ? freshIdx++ : 0
                return (
                    <motion.g key={`x${t.id}`} initial={fresh ? { x: t.x + from![0], y: t.y + from![1], scale: 0.3, opacity: 0 } : { x: t.x, y: t.y }}
                        animate={fresh ? { x: t.x, y: t.y, scale: 1, opacity: 1 } : { x: t.x, y: t.y }}
                        transition={fresh ? { type: 'spring', stiffness: 220, damping: 11, delay: t.delay ?? 0.15 + order * 0.9 } : { duration: 0.9, ease: 'easeInOut' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                        {node}
                    </motion.g>
                )
            })}
            {(spec.beat ?? []).map((id) => {
                const style = spec.beatStyle ?? BEAT_STYLE
                const an = (spec.angs ?? []).find((x) => x.id === id), sg = (spec.segs ?? []).find((x) => x.id === id)
                const loop = { repeat: Infinity, ease: 'easeInOut' as const }
                if (an) {
                    const g = angGeom(pts, an), col = over(an.id, an.c) ?? GOLD, v = g.v
                    let d: string
                    if (an.right) {
                        const ua: P2 = [Math.cos(g.ta), Math.sin(g.ta)], ub: P2 = [Math.cos(g.tb), Math.sin(g.tb)], q = 15
                        const p1: P2 = [v[0] + ua[0] * q, v[1] + ua[1] * q], p3: P2 = [v[0] + ub[0] * q, v[1] + ub[1] * q], p2: P2 = [p1[0] + ub[0] * q, p1[1] + ub[1] * q]
                        d = `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} Z`
                    } else d = sectorPath(g, (an.r ?? 28) + 2)
                    const origin = { transformBox: 'view-box' as const, transformOrigin: `${v[0]}px ${v[1]}px` }
                    const P = (key: string, animate: TargetAndTransition, transition: object, sw = 3, fo = 0.35) => (
                        <motion.path key={key} d={d} fill={col} fillOpacity={fo} stroke={col} strokeWidth={sw} strokeLinejoin="round" style={origin} animate={animate} transition={transition} />
                    )
                    if (style === 'halo') return P(`bt${id}`, { opacity: [0.15, 1, 0.15], scale: 1.25 }, { duration: 1.1, ...loop }, 6, 0.5)
                    if (style === 'sonar') return <g key={`bt${id}`}>{[0, 0.55].map((dl) => P(`bt${id}${dl}`, { opacity: [0.9, 0], scale: [1, 1.9] }, { duration: 1.1, delay: dl, repeat: Infinity, ease: 'easeOut' }, 3, 0.3))}</g>
                    if (style === 'heart') return P(`bt${id}`, { scale: [1, 1.45, 1, 1.3, 1] }, { duration: 1.2, times: [0, 0.18, 0.36, 0.54, 1], repeat: Infinity, ease: 'easeOut' })
                    return P(`bt${id}`, { scale: [1, 1.4, 1] }, { duration: 0.9, ...loop })
                }
                if (sg) {
                    const col = over(sg.id, sg.c) ?? GOLD
                    const [a, b] = segEnds(pts, sg)
                    const L = (key: string, animate: TargetAndTransition, transition: object, w: number) => (
                        <motion.line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} animate={animate} transition={transition} />
                    )
                    const w = (sg.w ?? 4) + 6
                    if (style === 'halo') return L(`bt${id}`, { opacity: [0.05, 0.55, 0.05] }, { duration: 1.1, ...loop }, w + 6)
                    if (style === 'sonar') return <g key={`bt${id}`}>{[0, 0.55].map((dl) => L(`bt${id}${dl}`, { opacity: [0.8, 0], scale: [1, 1.3] }, { duration: 1.1, delay: dl, repeat: Infinity, ease: 'easeOut' }, w))}</g>
                    if (style === 'heart') return L(`bt${id}`, { opacity: [0.2, 0.95, 0.2, 0.8, 0.2], scale: [1, 1.1, 1, 1.07, 1] }, { duration: 1.2, times: [0, 0.18, 0.36, 0.54, 1], repeat: Infinity, ease: 'easeOut' }, w)
                    return L(`bt${id}`, { opacity: [0.2, 0.95, 0.2], scale: [1, 1.08, 1] }, { duration: 0.9, ...loop }, w)
                }
                return null
            })}
            {spec.bounce && (() => {
                const bs = (spec.segs ?? []).find((x) => x.id === spec.bounce!.id)
                if (!bs) return null
                const [a, b] = segEnds(pts, bs)
                return <motion.line key={`bo${spec.bounce.id}${spec.bounce.n}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={spec.bounce.c} strokeWidth={11} strokeLinecap="round"
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }} initial={{ opacity: 0, scale: 1 }} animate={spec.bounce.err ? { opacity: [0, 1, 0, 1, 0], scale: [1, 1.1, 1, 1.1, 1] } : { opacity: [0, 1, 1, 0.9, 0], scale: [1, 1.08, 0.97, 1.03, 1] }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
            })()}
            {onTap && pulse.map((id) => {
                const an = (spec.angs ?? []).find((x) => x.id === id), sg = (spec.segs ?? []).find((x) => x.id === id)
                if (an) return <motion.path key={`p${id}`} d={sectorPath(angGeom(pts, an), (an.r ?? 28) + 2)} fill={GOLD} stroke="none" animate={{ opacity: [0.05, 0.45, 0.05] }} transition={{ duration: 1.6, repeat: Infinity }} />
                if (sg) { const [a, b] = segEnds(pts, sg); return <motion.line key={`p${id}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GOLD} strokeWidth={9} strokeLinecap="round" animate={{ opacity: [0.05, 0.6, 0.05] }} transition={{ duration: 1.6, repeat: Infinity }} /> }
                return null
            })}
            {onTap && (spec.segs ?? []).filter((x) => x.id).map((s) => {
                const [a, b] = segEnds(pts, s)
                return <line key={`h${s.id}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={30} strokeLinecap="round" style={{ cursor: 'pointer' }} onClick={() => onTap(s.id!)} />
            })}
            {onTap && (spec.angs ?? []).filter((x) => x.id && (!spec.tapOnly || spec.tapOnly.includes(x.id))).map((an) => (
                <path key={`h${an.id}`} d={sectorPath(angGeom(pts, an), Math.max((an.r ?? 28) + 44, 90))} fill="transparent" stroke="none" style={{ cursor: 'pointer' }} onClick={() => onTap(an.id!)} />
            ))}
            {/* поверх сторон и углов: нажатие в любом месте внутри треугольника, даже на проведённой в нём стороне, считается нажатием на треугольник */}
            {onTap && (spec.polys ?? []).filter((pl) => !spec.tapOnly || spec.tapOnly.includes(pl.id)).map((pl) => <path key={`ph${pl.id}`} d={`M ${pl.pts.map((k) => pts[k].join(' ')).join(' L ')} Z`} fill="transparent" stroke="none" style={{ cursor: 'pointer' }} onClick={() => onTap(pl.id)} />)}
            {drag && (() => {
                const A = pts[drag.a], B = pts[drag.b], T = pts[drag.toA]
                const goal: P2 = [T[0] - A[0], T[1] - A[1]]
                const release = () => {
                    if (!dragging) return
                    setDragging(false)
                    if (Math.hypot(off[0] - goal[0], off[1] - goal[1]) < 30) { setOff(goal); setSnapped(true); playJustClick(); setTimeout(drag.onDone, 900) } else setOff([0, 0])
                }
                return (
                    <g>
                        {!snapped && <motion.circle cx={T[0]} cy={T[1]} r={17} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="5 5" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                            animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.15, 1] }} transition={{ duration: 1.4, repeat: Infinity }} />}
                        <g style={{ transform: `translate(${off[0]}px, ${off[1]}px)`, transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1)' }}>
                            <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={drag.c} strokeWidth={6} strokeLinecap="round" />
                            <circle cx={A[0]} cy={A[1]} r={5} fill={drag.c} /><circle cx={B[0]} cy={B[1]} r={5} fill={drag.c} />
                            {!snapped && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="transparent" strokeWidth={48} strokeLinecap="round" style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
                                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = toSvg(e); grab.current = [p[0] - off[0], p[1] - off[1]]; setDragging(true) }}
                                onPointerMove={(e) => { if (dragging) { const p = toSvg(e); setOff([p[0] - grab.current[0], p[1] - grab.current[1]]) } }}
                                onPointerUp={release} onPointerCancel={release} />}
                        </g>
                    </g>
                )
            })()}
        </motion.svg>
    )
}

// «Фишка задачи» (вариант A со страницы /test-task-trick): золотая карточка с ярлыком; ход, в котором весь секрет решения.
// Сбоку стикер (public/trick-stickers): случайный и на случайной стороне; всегда повёрнут лицом к тексту (faces — куда смотрит оригинал).
const TRICK_STICKERS: { src: string; faces: 'left' | 'right' }[] = [
    { src: '/trick-stickers/shadow/1.webp', faces: 'left' }, { src: '/trick-stickers/shadow/2.webp', faces: 'left' }, { src: '/trick-stickers/shadow/3.webp', faces: 'left' },
    { src: '/trick-stickers/shadow/4.webp', faces: 'right' }, { src: '/trick-stickers/shadow/5.webp', faces: 'right' }, { src: '/trick-stickers/shadow/6.webp', faces: 'right' },
]
export const TrickCard = ({ children, title = 'ФИШКА ЗАДАЧИ' }: { children: React.ReactNode; title?: string }) => {
    const [pick, setPick] = useState<{ i: number; side: 'left' | 'right' } | null>(null)
    useEffect(() => { setPick({ i: Math.floor(Math.random() * TRICK_STICKERS.length), side: Math.random() < 0.5 ? 'left' : 'right' }) }, [])
    const st = pick ? TRICK_STICKERS[pick.i] : null
    // стикер справа смотрит влево (на текст), слева — вправо
    const flip = !!pick && !!st && st.faces !== (pick.side === 'right' ? 'left' : 'right')
    return (
        <motion.div initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            className="relative mt-24 w-full rounded-2xl border-[3px] px-4 pb-4 pt-6 text-center text-xl font-black leading-snug text-white" style={{ borderColor: GOLD, background: '#241F10' }}>
            <div className={`absolute -top-3.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-black tracking-wide ${pick?.side === 'left' ? 'right-4' : 'left-4'}`} style={{ background: GOLD, color: '#10181C' }}>
                <KeyRound size={15} strokeWidth={3} /> {title}
            </div>
            {pick && st && (
                <motion.div className={`pointer-events-none absolute -top-[100px] h-[124px] w-[124px] ${pick.side === 'left' ? 'left-1' : 'right-1'}`}
                    initial={{ opacity: 0, y: 30, scale: 0.5 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11, delay: 0.5 }}>
                    {/* пятно-тень на «земле» под ногами: статичный градиент, без filter и анимации */}
                    <div className="absolute bottom-1 left-1/2 h-4 w-24 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)' }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={st.src} alt="" draggable={false} className="relative h-full w-full select-none" style={{ transform: flip ? 'scaleX(-1)' : undefined }} />
                </motion.div>
            )}
            {children}
        </motion.div>
    )
}
export const Gold = ({ children }: { children: React.ReactNode }) => <span style={{ color: GOLD }}>{children}</span>

export const Prompt = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
)
export const Mk = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <span className="inline-block rounded-[3px] px-[6px]" style={{ background: c, color: DARK }}>{children}</span>
)

// Подтянуть экран, если новое оказалось ниже края
export const useBringIntoView = (key: number) => {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const t = setTimeout(() => {
            const r = ref.current?.getBoundingClientRect()
            if (!r) return
            const over = Math.min(r.bottom - (window.innerHeight - 100), r.top - 90)
            if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' })
        }, 500)
        return () => clearTimeout(t)
    }, [key])
    return ref
}

// ===== Ползунок угла: чертёж живёт от одного числа, цели «сделай так, чтобы…» =====
export type SliderGoal = { text: React.ReactNode; ok: (v: number) => boolean; note: string }
export const AngleSlider = ({ build, range, step, init, caption, goals, unit = '°', onDone }: {
    build: (v: number, goal: number) => FSpec
    range: [number, number]; step: number; init: number
    caption: (v: number, goal: number) => React.ReactNode
    goals: SliderGoal[]; unit?: string; onDone: () => void
}) => {
    const [v, setV] = useState(init)
    const [r, setR] = useState(0)
    const goal = goals[r]
    const done = goal.ok(v)
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= goals.length) doneRef.current(); else setR(r + 1) }, 1900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done, r])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <TrialDifficulty n={r + 1} total={goals.length}>
                <TrialCounter n={r + 1} total={goals.length} />
                <div className="w-full text-center text-xl font-black text-[#F2F7FB] pr-14">
                    <motion.div key={r} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}><HandUnderline c={C.purple}>{goal.text}</HandUnderline></motion.div>
                </div>
            </TrialDifficulty>
            <Fig spec={build(v, r)} max={320} />
            <div className="min-h-[36px] text-2xl font-black text-[#F2F7FB] text-center">{caption(v, r)}</div>
            {done ? <Note ok>{goal.note}</Note> : (
                <div className="w-full max-w-[320px] flex items-center gap-3">
                    <span className="text-lg font-black" style={{ color: C.purple }}>{range[0]}{unit}</span>
                    <input type="range" min={range[0]} max={range[1]} step={step} value={v}
                        onChange={(e) => { setV(Number(e.target.value)); playJustClick() }}
                        className="flex-1 h-3 cursor-pointer appearance-none rounded-full bg-[#2C3B44] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#10181C] [&::-webkit-slider-thumb]:bg-[#CE82FF] [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-[#10181C] [&::-moz-range-thumb]:bg-[#CE82FF]" />
                    <span className="text-lg font-black" style={{ color: C.purple }}>{range[1]}{unit}</span>
                </div>
            )}
        </div>
    )
}

// ===== Колода шагов под чертежом: чертёж стоит, меняются строки, кнопки и вопросы =====
export type TapStep = { prompt: React.ReactNode; answers: string[]; ok: string; why: (id: string) => string; same?: string[]; patch?: (found: string[]) => Partial<FSpec> }
export type DragStep = { card?: React.ReactNode; prompt: React.ReactNode; a: string; b: string; toA: string; c: string; ok: string }
export type DStep =
    | { k: 'upd'; patch: Partial<FSpec> }
    | { k: 'pause'; ms: number }
    | { k: 'line'; node: React.ReactNode; ms?: number }
    | { k: 'ack'; label: string }
    | { k: 'calc'; rows: CalcRow[] }   // «выписываем в столбик»: строки появляются по одной и остаются на экране, значение занимает место выражения
    | { k: 'squint'; node?: React.ReactNode }   // плашка «Давай кое-что заметим» с роликом: остаётся до конца колоды, потом ролик встаёт на паузу
    | { k: 'choice'; round: ChoiceRound; onCorrect?: Partial<FSpec> }
    | { k: 'tap'; step: TapStep }
    | { k: 'ratio'; spec: RatioSpec }
    | { k: 'drag'; step: DragStep }
    | { k: 'build'; build: Omit<Extract<Part, { t: 'build' }>, 't'> }   // ученик сам собирает формулу из кнопок
export const buildStep = (build: Omit<Extract<Part, { t: 'build' }>, 't'>): DStep => ({ k: 'build', build })
export const upd = (patch: Partial<FSpec>): DStep => ({ k: 'upd', patch })
export const pause = (ms: number): DStep => ({ k: 'pause', ms })
export const line = (node: React.ReactNode, ms?: number): DStep => ({ k: 'line', node, ms })
export const ack = (label: string): DStep => ({ k: 'ack', label })
export const squint = (node?: React.ReactNode): DStep => ({ k: 'squint', node })
export type CalcRow = { label: string; expr: string; value: string; options: string[]; hint: string; c?: string }   // label, expr — LaTeX без $; options[0] — верный
export const calc = (rows: CalcRow[]): DStep => ({ k: 'calc', rows })

// Столбик вычислений: BD² = 8·8 = ? → после верного ответа 8·8 исчезает, число влетает на его место: BD² = 64. Строки не стираются.
export const CalcNotes = ({ rows, idx }: { rows: CalcRow[]; idx: number }) => (
    <div className="grid w-full grid-cols-[auto_auto] items-center justify-center gap-x-2 gap-y-1.5 text-2xl font-black text-[#F2F7FB]">
        {rows.slice(0, idx + 1).map((r, i) => {
            const done = i < idx
            return (
                <Fragment key={r.label}>
                    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="text-right"><MathText>{`$\\textcolor{${r.c ?? '#F2F7FB'}}{${r.label}}=$`}</MathText></motion.div>
                    <div className="min-w-[130px] text-left">
                        {done
                            ? <motion.span className="inline-block" initial={{ x: 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}><MathText>{`$${r.value}$`}</MathText></motion.span>
                            : <motion.span className="inline-flex items-center gap-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><MathText>{`$${r.expr}=$`}</MathText>
                                <span className="inline-flex h-9 w-12 items-center justify-center rounded-lg border-2 border-dashed border-[#B58CFF] text-xl font-black text-[#B58CFF] animate-slot-label">?</span></motion.span>}
                    </div>
                </Fragment>
            )
        })}
    </div>
)
export const CalcOptions = ({ row, onRight }: { row: CalcRow; onRight: () => void }) => {
    const [order, setOrder] = useState<string[]>(row.options)
    const [wrong, setWrong] = useState<string[]>([])
    const [right, setRight] = useState(false)
    useEffect(() => {
        const a = [...row.options]
        for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]] }
        if (a[0] === row.options[0]) a.push(a.shift()!)   // верный не на первом месте
        setOrder(a)
    }, [row])
    const pick = (o: string) => {
        if (right || wrong.includes(o)) return
        if (o === row.options[0]) { setRight(true); playJustClick(); setTimeout(onRight, 1000) } else { setWrong((w) => [...w, o]); playSound(WRONG_ANSWER_SOUND) }
    }
    return (
        <div className="flex w-full flex-col items-center gap-2">
            <div className="drop-in-options grid w-full grid-cols-4 gap-2">
                {order.map((o) => (
                    <button key={o} type="button" onClick={() => pick(o)} disabled={right || wrong.includes(o)}
                        className={`min-h-[60px] rounded-xl border-2 border-b-4 px-1 text-2xl font-black transition-colors ${right && o === row.options[0] ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]' : wrong.includes(o) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]'}`}><MathText>{/\\/.test(o) && !o.includes('$') ? `$${o}$` : o}</MathText></button>
                ))}
            </div>
            {wrong.length > 0 && !right && <Note ok={false}>{row.hint}</Note>}
        </div>
    )
}
// onCorrect — чертёж меняется В МОМЕНТ верного нажатия (без задержки), чтобы отклик был мгновенным
export const choice = (round: ChoiceRound, onCorrect?: Partial<FSpec>): DStep => ({ k: 'choice', round, onCorrect })
export const tap = (step: TapStep): DStep => ({ k: 'tap', step })
export const ratio = (spec: RatioSpec): DStep => ({ k: 'ratio', spec })
export const drag = (step: DragStep): DStep => ({ k: 'drag', step })


// ===== Конструктор отношения сторон подобных треугольников (шаг ratio) =====
// Сверху «△ABL ∼ △CBA»: у каждой пары букв подчёркивание (первые две, вторые две, первая и третья дугой).
// Ниже три дроби с пустыми слотами и шесть плиток-отрезков. Верно собранное: лишняя дробь бледнеет, пропадает, остальные съезжают;
// затем вопрос «Из этого следует» (after). Слоты заполняются по очереди: числитель, знаменатель, следующая дробь…
export type RatioFrac = { n: string; d: string; idx: [number, number] }
export type RatioSpec = { tri: [string, string]; fracs: RatioFrac[]; keep: number[]; hints: string[]; tiles: string[]; after: ChoiceRound }

const TriName = ({ letters, c, pair }: { letters: string; c: string; pair: [number, number] | null }) => {
    const arc = !!pair && pair[1] - pair[0] === 2
    const pk = pair ? pair.join('') : 'x'
    return (
        <span className="inline-flex items-baseline text-2xl font-black text-[#F2F7FB]">
            <span className="mr-[2px]">△</span>
            <span className="relative inline-flex">
                {letters.split('').map((ch, i) => {
                    const on = !!pair && pair.includes(i)
                    return (
                        <span key={i} className="relative inline-block w-[1.05em] text-center transition-colors duration-300" style={{ color: on ? c : '#F2F7FB' }}>
                            {ch}
                            {on && <motion.span key={`${i}${pk}`} aria-hidden className="absolute left-[8%] right-[8%] -bottom-[4px] h-[4px] rounded-full" style={{ background: c, transformOrigin: 'left' }}
                                initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.4, ease: 'easeOut' }} />}
                        </span>
                    )
                })}
                {arc && (
                    <svg aria-hidden className="absolute left-0 right-0 -top-[12px] w-full h-[14px]" viewBox="0 0 100 14" preserveAspectRatio="none">
                        <motion.path key={pk} d="M 16.7 13 Q 50 -7 83.3 13" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }} />
                    </svg>
                )}
            </span>
        </span>
    )
}

const RSlot = ({ val, active, c }: { val?: string; active: boolean; c: string }) => (
    <span className="inline-flex items-center justify-center min-w-[58px] h-[44px] rounded-xl border-2 px-2 text-xl font-black"
        style={{ borderStyle: val ? 'solid' : 'dashed', borderColor: val ? c : active ? '#C385F7' : '#3A4F5A', color: val ? c : '#C385F7', ['--slot-c' as string]: '#C385F7' }}>
        {val ? <motion.span initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }}>{val}</motion.span>
            : active ? <span className="animate-slot-label">?</span> : null}
    </span>
)

const RatioBuilder = ({ spec, onDone }: { spec: RatioSpec; onDone: () => void }) => {
    const total = spec.fracs.length * 2
    const expected = spec.fracs.flatMap((f) => [f.n, f.d])
    const [filled, setFilled] = useState(0)
    const [used, setUsed] = useState<number[]>([])
    const [wrong, setWrong] = useState<number[]>([])
    const [phase, setPhase] = useState<'build' | 'pale' | 'fade' | 'gone' | 'choice'>('build')
    const [phrase, setPhrase] = useState('')
    const missed = useRef(false)
    const combo = useWalkthroughCombo()
    const stage = Math.min(Math.floor(filled / 2), spec.fracs.length - 1)
    const building = phase === 'build'
    const pick = (ti: number) => {
        if (!building || used.includes(ti) || wrong.includes(ti)) return
        if (spec.tiles[ti] === expected[filled]) {
            playJustClick(); setUsed([...used, ti]); setWrong([]); setPhrase(''); setFilled(filled + 1)
            if (filled + 1 === total) { showAnswerMeme(true); combo(!missed.current) }
        } else {
            missed.current = true; setWrong([...wrong, ti]); setPhrase(pickWrongTryPhrase())
            playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
        }
    }
    useEffect(() => {
        if (filled < total) return
        const ts = [
            setTimeout(() => setPhase('pale'), 1500),
            setTimeout(() => setPhase('fade'), 3000),
            setTimeout(() => setPhase('gone'), 3500),
            setTimeout(() => setPhase('choice'), 4300),
        ]
        return () => ts.forEach(clearTimeout)
    }, [filled, total])
    const vis = spec.fracs.map((_, k) => k).filter((k) => phase === 'gone' || phase === 'choice' ? spec.keep.includes(k) : true)
    const dim = (k: number) => !spec.keep.includes(k) ? (phase === 'pale' ? 0.2 : phase === 'fade' ? 0 : 1) : 1
    const pair = building && filled < total ? spec.fracs[stage].idx : null
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="flex items-center gap-3 pt-3">
                <TriName letters={spec.tri[0]} c={C.teal} pair={pair} />
                <span className="text-2xl font-black text-[#F2F7FB]">∼</span>
                <TriName letters={spec.tri[1]} c={C.orange} pair={pair} />
            </div>
            <div className="min-h-[22px] text-[15px] font-bold text-[#9FB3BD] text-center">{building && filled < total ? spec.hints[stage] : ''}</div>
            <div className="flex items-center justify-center gap-2">
                {vis.map((k, vi) => {
                    const f = spec.fracs[k]
                    const sn = k * 2, sd = k * 2 + 1
                    return (
                        <motion.div key={k} layout="position" className="flex items-center gap-2" animate={{ opacity: dim(k) }} transition={{ duration: 0.5, layout: { type: 'spring', stiffness: 220, damping: 24 } }}>
                            {vi > 0 && <span className="text-2xl font-black text-[#F2F7FB]">=</span>}
                            <span className="inline-flex flex-col items-center gap-1">
                                <RSlot val={filled > sn ? f.n : undefined} active={filled === sn} c={C.teal} />
                                <span className="h-[3px] w-full rounded-full bg-[#F2F7FB]" />
                                <RSlot val={filled > sd ? f.d : undefined} active={filled === sd} c={C.orange} />
                            </span>
                        </motion.div>
                    )
                })}
            </div>
            {building && filled < total && (
                <div className="drop-in-options grid grid-cols-3 gap-2 w-full max-w-[340px]">
                    {spec.tiles.map((t, ti) => {
                        const isUsed = used.includes(ti), isWrong = wrong.includes(ti)
                        return (
                            <button key={t + ti} type="button" disabled={isUsed || isWrong} onClick={() => pick(ti)}
                                className={`min-h-[52px] rounded-xl border-2 border-b-4 text-2xl font-black transition-colors ${isUsed ? 'border-[#2B3B43] bg-[#161F23] text-[#F2F7FB] opacity-20'
                                    : isWrong ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]'}`}>{t}</button>
                        )
                    })}
                </div>
            )}
            {building && phrase && <Note ok={false}>{phrase}</Note>}
            {phase === 'choice' && <div className="w-full flex flex-col items-center"><ChoiceGame rounds={[spec.after]} onDone={onDone} /></div>}
        </div>
    )
}

export const Line = ({ children, onDone, ms = 1100 }: { children: React.ReactNode; onDone: () => void; ms?: number }) => {
    useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
            className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
    )
}

const TapAsk = ({ step, found, setFound, setBad, onTapRef, onDone, getSpec }: {
    step: TapStep; found: string[]; setFound: (f: string[]) => void; setBad: (b: string | null) => void
    onTapRef: React.MutableRefObject<((id: string) => void) | undefined>; onDone: () => void; getSpec: () => FSpec
}) => {
    const [wrong, setWrong] = useState<string | null>(null)
    const missed = useRef(false)
    const solved = useRef(false)
    const foundRef = useRef<string[]>([])
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    onTapRef.current = (id: string) => {
        if (solved.current || foundRef.current.includes(id)) return
        clearTimeout(timer.current)
        if (step.answers.includes(id)) {
            foundRef.current = [...foundRef.current, id]
            setFound(foundRef.current); setWrong(null); setBad(null); playJustClick()
            if (foundRef.current.length === step.answers.length) {
                solved.current = true; showAnswerMeme(true); combo(!missed.current)
                setTimeout(onDone, 1700)
            }
        } else if (step.same?.includes(id)) {
            // нажал на сам отрезок из вопроса: без красного и без штрафа, только подсказка
            setWrong(id); setBad(null)
        } else {
            missed.current = true
            setWrong(id); setBad(id); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            timer.current = setTimeout(() => setBad(null), 900)
        }
    }
    useEffect(() => () => { clearTimeout(timer.current); onTapRef.current = undefined }, []) // eslint-disable-line react-hooks/exhaustive-deps
    void getSpec
    const all = found.length === step.answers.length
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <Prompt>{step.prompt}</Prompt>
            {all ? <Note ok>{step.ok}</Note> : wrong ? <Note ok={false}>{step.why(wrong)}</Note>
                : step.answers.length > 1 && found.length > 0 && <Note ok>Одно есть. Ищем дальше</Note>}
        </div>
    )
}

// Цвета подсветки по умолчанию: ключи b, g, a… не заданы — берём жёлтый маркер
const DEFAULT_COND_COLORS: Record<string, string> = {}
export type DeckCond = { text: string; colors?: Record<string, string>; only?: boolean } // only — показывать только активные куски (по spec.cf)
// Сжатая карточка условия: только активные куски {{ключ|текст}} (если ни один не активен — всё условие)
const condShown = (cond: DeckCond, cf?: string[]) => {
    if (!cond.only || !cf?.length) return cond.text
    const parts = [...cond.text.matchAll(/\{\{([^|}]+)\|((?:[^{}]|\{[^{}]*\})+?)\}\}/g)].filter((m) => cf.includes(m[1])).map((m) => m[0])
    return parts.length ? parts.join('\n') : cond.text
}
export const PlanDeck = ({ spec: initial, steps, onDone, max, cond }: { spec: FSpec; steps: DStep[]; onDone: () => void; max?: number; cond?: DeckCond }) => {
    const [i, setI] = useState(0)
    const [spec, setSpec] = useState<FSpec>(initial)
    const [found, setFound] = useState<string[]>([])
    const [bad, setBad] = useState<string | null>(null)
    const [dragDone, setDragDone] = useState(false)
    const [plate, setPlate] = useState<{ node?: React.ReactNode } | null>(null)
    const [deckDone, setDeckDone] = useState(false)
    const [notes, setNotes] = useState<{ rows: CalcRow[]; idx: number } | null>(null)
    const [held, setHeld] = useState<{ ids: string[]; left: number } | null>(null)   // найденные пары бьются на следующих двух вопросах: рассуждение про них
    const onTapRef = useRef<((id: string) => void) | undefined>()
    const next = (from: number) => () => {
        if (from === steps.length - 1) { setDeckDone(true); onDone(); return }
        setI((cur) => (cur === from ? from + 1 : cur))
    }
    let shown = -1
    for (let j = 0; j <= i; j++) if (['line', 'choice', 'tap', 'ratio', 'drag', 'build'].includes(steps[j].k)) shown = j
    // во время вычисления прежний вопрос с выбранным ответом убираем: на экране только новое
    const visible = shown >= 0 && (steps[shown].k === 'line' || !steps.slice(shown + 1, i + 1).some((x) => x.k === 'calc')) ? steps[shown] : null
    // реплика, написанная прямо перед вопросом, не стирается: остаётся над ним
    let prevLine: React.ReactNode = null
    if (visible && (visible.k === 'choice' || visible.k === 'tap' || visible.k === 'ratio')) {
        for (let j = shown - 1; j >= 0; j--) {
            const st = steps[j]
            if (st.k === 'upd' || st.k === 'pause') continue
            if (st.k === 'line') prevLine = st.node
            break
        }
    }
    const cur = steps[i]
    const ref = useBringIntoView(i)
    useEffect(() => {
        if (cur.k === 'upd') { setSpec((s) => ({ ...s, ...cur.patch })); const t = setTimeout(next(i), 60); return () => clearTimeout(t) }
        if (cur.k === 'calc') setNotes({ rows: cur.rows, idx: 0 })
        if (cur.k === 'squint') { setPlate({ node: cur.node }); const t = setTimeout(next(i), 1300); return () => clearTimeout(t) }
        if (cur.k === 'tap' || cur.k === 'drag' || cur.k === 'ratio') setHeld(null)
        if (cur.k === 'tap') { setFound([]); setBad(null) }
        if (cur.k === 'drag') setDragDone(false)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i])
    const tapping = cur.k === 'tap'
    const patched = visible?.k === 'tap' && visible.step.patch ? visible.step.patch(found) : {}
    const beatSame = tapping && visible?.k === 'tap' && visible.step.same?.length ? { beat: visible.step.same } : {}   // ищем равный отрезок: образец бьётся, пока ищем
    const shownSpec: FSpec = { ...spec, ...beatSame, ...(held ? { beat: held.ids } : {}), ...patched, hit: tapping || visible?.k === 'tap' ? found : spec.hit, bad, tapOnly: tapping && visible?.k === 'tap' ? visible.step.answers : undefined }
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            {cond && <EgeTaskCard num={17} compact badge={false} text={condShown(cond, shownSpec.cf)} focus={shownSpec.cf ?? []} markColors={cond.colors ?? DEFAULT_COND_COLORS} />}
            {!!shownSpec.pad?.length && (
                <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-[11px] font-black uppercase tracking-wide text-[#6E8591] mr-1">Шпаргалка</span>
                    {shownSpec.pad.map((x) => {
                        const hot = !!shownSpec.padHot?.includes(x)
                        return (
                            <motion.span key={x} initial={{ opacity: 0, scale: 0.4 }} animate={hot ? { opacity: 1, scale: 1, y: [0, -6, 0] } : { opacity: 1, scale: 1, y: 0 }}
                                transition={hot ? { y: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' }, default: bounce } : bounce}
                                className="rounded-lg border-2 px-2 py-0.5 text-sm font-black text-[#F2F7FB]" style={{ borderColor: hot ? GOLD : '#2C3A41', background: hot ? '#3A3216' : '#1B262C' }}><MathText>{x}</MathText></motion.span>
                        )
                    })}
                </div>
            )}
            <div className="w-full flex justify-center"><Fig spec={shownSpec} max={visible?.k === 'ratio' ? Math.min(max ?? 420, 290) : max} onTap={tapping ? (id) => onTapRef.current?.(id) : undefined}
                drag={cur.k === 'drag' && visible?.k === 'drag' ? { a: visible.step.a, b: visible.step.b, toA: visible.step.toA, c: visible.step.c, onDone: () => { setDragDone(true); next(shown)() } } : undefined} /></div>
            {notes && <CalcNotes rows={notes.rows} idx={notes.idx} />}
            {plate && <div className="w-full"><SquintPlate variant={SQUINT_VARIANT} stopped={deckDone}>{plate.node}</SquintPlate></div>}
            {prevLine && <div key={`pl${shown}`} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{prevLine}</div>}
            {visible?.k === 'line' && <div key={shown} className="w-full"><Line onDone={next(shown)} ms={visible.ms}>{visible.node}</Line></div>}
            {visible?.k === 'choice' && <div key={shown} className="w-full flex flex-col items-center"><ChoiceGame rounds={[visible.round]} onDone={() => { setHeld((h) => (h && h.left > 1 ? { ...h, left: h.left - 1 } : null)); next(shown)() }} onPick={() => { if (visible.onCorrect) setSpec((s) => ({ ...s, ...visible.onCorrect })) }} /></div>}
            {visible?.k === 'tap' && <div key={shown} className="w-full"><TapAsk step={visible.step} found={found} setFound={setFound} setBad={setBad} onTapRef={onTapRef} onDone={() => { setHeld({ ids: [...visible.step.answers, ...(visible.step.same ?? [])], left: 2 }); next(shown)() }} getSpec={() => spec} /></div>}
            {visible?.k === 'drag' && (
                <div key={shown} className="w-full flex flex-col items-center gap-2">
                    {visible.step.card}
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="w-full flex flex-col items-center gap-2">
                        <Prompt>{visible.step.prompt}</Prompt>
                    </motion.div>
                </div>
            )}
            {visible?.k === 'build' && <div key={shown} className="w-full"><BuildGame t="build" {...visible.build} onDone={next(shown)} /></div>}
            {visible?.k === 'ratio' && <div key={shown} className="w-full"><RatioBuilder spec={visible.spec} onDone={next(shown)} /></div>}
            {cur.k === 'calc' && notes && notes.idx < cur.rows.length && <CalcOptions key={`c${i}${notes.idx}`} row={cur.rows[notes.idx]} onRight={() => { const last = notes.idx + 1 >= cur.rows.length; setNotes({ rows: cur.rows, idx: notes.idx + 1 }); if (last) setTimeout(next(i), 700) }} />}
            {cur.k === 'ack' && <AckButton key={`a${i}`} label={cur.label} onDone={next(i)} />}
            {cur.k === 'pause' && <After key={`p${i}`} ms={cur.ms} onDone={next(i)} />}
        </div>
    )
}

// ===== Серия «нажми на чертеже»: у каждого задания свой чертёж (шаблон тренировки: счётчик, сложность) =====
export type TapRound = { prompt: React.ReactNode; spec: FSpec; answers: string[]; ok: string; why: (id: string) => string }
export const TapSeries = ({ rounds, onDone }: { rounds: TapRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [found, setFound] = useState<string[]>([])
    const [bad, setBad] = useState<string | null>(null)
    const [msg, setMsg] = useState<string | null>(null)
    const missed = useRef(false)
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])
    const round = rounds[r]
    const ref = useBringIntoView(r)
    const solved = found.length === round.answers.length
    const click = (id: string) => {
        if (solved || found.includes(id)) return
        clearTimeout(timer.current)
        if (round.answers.includes(id)) {
            const nf = [...found, id]
            setFound(nf); setBad(null); setMsg(null); playJustClick()
            if (nf.length === round.answers.length) {
                showAnswerMeme(true); combo(!missed.current)
                setTimeout(() => {
                    if (r + 1 >= rounds.length) { onDone(); return }
                    missed.current = false; setR(r + 1); setFound([])
                }, 2300)
            }
        } else {
            missed.current = true
            setBad(id); setMsg(round.why(id)); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            timer.current = setTimeout(() => setBad(null), 1200)
        }
    }
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-2">
            <TrialDifficulty n={r + 1} total={rounds.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2 pr-5">
                    <Prompt key={`q${r}`}>{round.prompt}</Prompt>
                    <Fig key={`f${r}`} spec={{ ...round.spec, hit: found, bad }} onTap={click} max={300} />
                </div>
            }><TrialCounter n={r + 1} total={rounds.length} /></TrialDifficulty>
            {solved ? <Note ok>{round.ok}</Note> : bad && msg && <Note ok={false}>{msg}</Note>}
        </div>
    )
}

// Шаг урока: чертёж + колода
export const deck = (spec: FSpec, steps: DStep[], max?: number, cond?: DeckCond) => ({ t: 'custom' as const, __deck: { spec, steps, max, cond }, render: (d: () => void) => <PlanDeck spec={spec} steps={steps} onDone={d} max={max} cond={cond} /> })
export const slider = (p: Omit<Parameters<typeof AngleSlider>[0], 'onDone'>) => ({ t: 'custom' as const, label: 'Ползунок', render: (d: () => void) => <AngleSlider {...p} onDone={d} /> })
export const taps = (label: string, rounds: TapRound[]) => ({ t: 'custom' as const, label, render: (d: () => void) => <TapSeries rounds={rounds} onDone={d} /> })

// Задание тренировки с чертежом (сложность — крупно справа от рисунка)
export const figTrial = (tag: string, text: string, options: string[], answer: string, hint: string, spec: FSpec, max = 280): SceneTrial => ({
    tag, hideTag: true, text, options, answer, hint,
    figure: <div className="w-full flex justify-center"><Fig spec={spec} max={max} /></div>,
})
export const trial = (tag: string, text: string, options: string[], answer: string, hint: string): SceneTrial => ({ tag, text, options, answer, hint })
export const dessert = (text: string, options: string[]): SceneTrial => ({ tag: 'Десерт', text, options, answer: options[0], hint: '', allCorrect: true })
