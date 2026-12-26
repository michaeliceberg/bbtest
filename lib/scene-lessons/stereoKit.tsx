'use client'

// Набор для разборов по стереометрии (ЕГЭ №14, «теория»): общий 3D-чертёж и шаги «строка / кнопка / вопрос / нажми на отрезок».
// Проекция та же, что в уроках про сечения (skewLines, pyramidSection): x вправо, y вглубь, z вверх, глубина уходит вправо-вверх под 45°.
// Невидимые рёбра рисуем пунктиром: ребро скрыто, если обе соседние грани повёрнуты от зрителя.
// Фигура стоит на месте, следующие шаги только меняют подсветку (Story), всё под фигурой сменяет друг друга на одном месте (Deck).

import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { AckButton, After, ChoiceGame, Note, type ChoiceRound, type Part } from '@/components/geometry/scene-engine'
import { useWalkthroughCombo } from '@/components/geometry/WalkthroughLog'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, GGEGE_SHADOW } from '@/src/constants/lessonButtonColors'
import { bounce, DARK, FONT } from '@/components/geometry/plot-kit'
import { EchoSector } from '@/components/geometry/angle-echo'

export const C_SHADOW = GGEGE_SHADOW.text            // тень и проекция — всегда тёмная (как в теореме о трёх перпендикулярах), не яркая
export const C_FIRST = GGEGE_PALETTE.orange.button    // первая прямая / «внимание»
export const C_SECOND = GGEGE_PALETTE.blue.button     // вторая прямая / угол
export const C_FIND = GGEGE_PALETTE.purple.button     // «ищем»
export const C_PLANE = GGEGE_PALETTE.teal.button      // плоскость
export const C_GREEN = GGEGE_PALETTE.green.button     // второй ключевой
const EDGE = '#C9D3D9'
const BAD = '#DC605B'
const WHITE = '#F2F7FB'

// ===== Геометрия =====
export type V3 = [number, number, number]
export type Solid = {
    V: Record<string, V3>
    faces: string[][]                       // вершины каждой грани по кругу
    edges: [string, string][]
    off?: Record<string, [number, number]>  // сдвиг подписи вершины, px
    size: number                            // масштаб (px на единицу)
    view?: StdView                          // стандартный вид фигуры (см. STD_VIEW); без него — прежняя косая проекция
}
// Стандартный вид: подобран пользователем на /test-solids (2026-12-26). Размеры в тех же единицах, что и S: ширина основания (ось x),
// сдвиг заднего ребра по экрану (вправо bx, вверх by), высота фигуры. ref — вершина основания, которая встаёт в точку (bx, by).
export type StdView = { w: number; bx: number; by: number; h: number; ref: string }
export const STD_VIEW = {
    pyr4: { w: 1.45, bx: 0.75, by: 0.42, h: 1.24, ref: 'B' },
    pyr3: { w: 2, bx: 0.79, by: 0.39, h: 1.32, ref: 'C' },
    prism3: { w: 2, bx: 0.73, by: 0.43, h: 1.02, ref: 'C' },
    box: { w: 1.29, bx: 0.35, by: 0.37, h: 1.11, ref: 'B' },
} satisfies Record<string, StdView>
// Линейное отображение (x,y,z) -> экран для фигуры; координаты уроков остаются прежними, меняется только вид
const mapOf = (s: Solid) => {
    const v = s.view
    if (!v) return { ax: 1, yx: K, yy: K, zz: 1 }
    const vs = Object.values(s.V), r = s.V[v.ref]
    const xmax = Math.max(...vs.map((q) => q[0])) || 1, zmax = Math.max(...vs.map((q) => q[2])) || 1
    const ax = v.w / xmax
    return { ax, yx: (v.bx - ax * r[0]) / r[1], yy: v.by / r[1], zz: v.h / zmax }
}
const K = 0.5 * Math.SQRT1_2
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
export const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const VIEW: V3 = [-K, 1, -K]   // направление взгляда: точки на этой прямой проецируются в одну
const viewDir = (s: Solid): V3 => { const m = mapOf(s); return [-m.yx / m.ax, 1, -m.yy / m.zz] }

// Прямоугольный параллелепипед. A — передний левый нижний угол, дальше против часовой стрелки сверху: A, B (сзади слева), C (сзади справа), D (спереди справа)
export const box = (w: number, d: number, h: number, size = 150): Solid => {
    const V: Record<string, V3> = {
        A: [0, 0, 0], B: [0, d, 0], C: [w, d, 0], D: [w, 0, 0],
        A1: [0, 0, h], B1: [0, d, h], C1: [w, d, h], D1: [w, 0, h],
    }
    return {
        V, size,
        faces: [['A', 'B', 'C', 'D'], ['A1', 'B1', 'C1', 'D1'], ['A', 'B', 'B1', 'A1'], ['D', 'C', 'C1', 'D1'], ['A', 'D', 'D1', 'A1'], ['B', 'C', 'C1', 'B1']],
        edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A1', 'B1'], ['B1', 'C1'], ['C1', 'D1'], ['D1', 'A1'], ['A', 'A1'], ['B', 'B1'], ['C', 'C1'], ['D', 'D1']],
        off: { A: [-12, 13], B: [-13, -9], C: [15, 6], D: [8, 16], A1: [-15, -6], B1: [-8, -15], C1: [14, -9], D1: [16, 9] },
    }
}
export const cube = (size = 150): Solid => ({ ...box(1, 1, 1, size), view: STD_VIEW.box })

// Правильная четырёхугольная пирамида SABCD: основание как у куба, S над центром
export const pyramid = (h = 1.25, size = 150): Solid => {
    const V: Record<string, V3> = { A: [0, 0, 0], B: [0, 1, 0], C: [1, 1, 0], D: [1, 0, 0], S: [0.5, 0.5, h] }
    return {
        V, size,
        faces: [['A', 'B', 'C', 'D'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'D'], ['S', 'D', 'A']],
        edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D']],
        off: { A: [-12, 13], B: [-13, -9], C: [15, 6], D: [8, 16], S: [0, -16], O: [16, -6] },
        view: STD_VIEW.pyr4,
    }
}

// Правильная треугольная призма ABCA₁B₁C₁ (основание — равносторонний треугольник со стороной 1)
export const prism3 = (h = 1.3, size = 150): Solid => {
    const V: Record<string, V3> = { A: [0, 0, 0], B: [1, 0, 0], C: [0.5, 0.86, 0], A1: [0, 0, h], B1: [1, 0, h], C1: [0.5, 0.86, h] }
    return {
        V, size,
        faces: [['A', 'B', 'C'], ['A1', 'B1', 'C1'], ['A', 'B', 'B1', 'A1'], ['B', 'C', 'C1', 'B1'], ['C', 'A', 'A1', 'C1']],
        edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A1', 'B1'], ['B1', 'C1'], ['C1', 'A1'], ['A', 'A1'], ['B', 'B1'], ['C', 'C1']],
        off: { A: [-12, 13], B: [14, 13], C: [14, 0], A1: [-14, -8], B1: [14, -8], C1: [14, -10] },
        view: STD_VIEW.prism3,
    }
}

const centroid = (s: Solid): V3 => {
    const vs = Object.values(s.V)
    return [0, 1, 2].map((i) => vs.reduce((a, v) => a + v[i], 0) / vs.length) as V3
}
const frontFacing = (s: Solid, face: string[]) => {
    const [a, b, c] = face.map((k) => s.V[k])
    let n = cross(sub(b, a), sub(c, a))
    if (dot(n, sub(centroid(s), a)) > 0) n = [-n[0], -n[1], -n[2]]
    return dot(n, viewDir(s)) < -1e-9
}
// Скрытое ребро: обе соседние грани смотрят от зрителя
export const hiddenEdges = (s: Solid) => {
    const front = s.faces.map((f) => frontFacing(s, f))
    const set = new Set<string>()
    for (const [a, b] of s.edges) {
        const adj = s.faces.map((f, i) => ({ f, i })).filter(({ f }) => f.includes(a) && f.includes(b))
        if (adj.every(({ i }) => !front[i])) set.add(`${a}-${b}`)
    }
    return set
}

// ===== Чертёж =====
export type Seg = { a: string; b: string; color: string; w?: number; dash?: boolean; delay?: number }
export type FigProps = {
    solid?: Solid
    extra?: Record<string, V3>                 // дополнительные точки (середины, проекции, пересечения)
    letters?: string[]                         // подписи точек в порядке появления (вершины и extra)
    segs?: Seg[]                               // цветные отрезки
    polys?: { pts: string[]; color: string; op?: number }[]   // залитые многоугольники
    rights?: { at: string; u: string; v: string }[]           // значок прямого угла между направлениями at→u и at→v
    arcs?: { at: string; u: string; v: string; color: string; text?: string; label?: [number, number] }[]   // label — сдвиг подписи (px) с тонкой выноской, если на месте мешает буква вершины
    ghosts?: { a: string; b: string }[]       // бледные пунктиры-подсказки: куда нажимать, пока отрезка ещё нет на чертеже
    texts?: { at: string | V3; text: string; color?: string; dx?: number; dy?: number; small?: boolean }[]
    dots?: { at: string; color?: string }[]
    pale?: string[]                            // рёбра «a-b», которые бледнеем
    palePoints?: string[]
    bad?: Seg | null                           // красная вспышка
    onTap?: (p: { x: number; y: number }) => void
}
export type Pt = { x: number; y: number }

export const makeProj = (s: Solid, extra: Record<string, V3> = {}) => {
    const S = s.size
    const m = mapOf(s)
    const pt = (v: V3): Pt => ({ x: S * (m.ax * v[0] + m.yx * v[1]), y: -S * (m.zz * v[2] + m.yy * v[1]) })
    const all: Record<string, V3> = { ...s.V, ...extra }
    const at = (id: string): Pt => pt(all[id])
    return { pt, at, all }
}

const segDist = (p: Pt, a: Pt, b: Pt) => {
    const dx = b.x - a.x, dy = b.y - a.y
    const t = Math.max(0.1, Math.min(0.9, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t)
}
export const nearestSeg = (proj: ReturnType<typeof makeProj>, segs: { a: string; b: string }[], p: Pt, max = 22): number => {
    let best = -1, bd = max
    segs.forEach((s, i) => { const d = segDist(p, proj.at(s.a), proj.at(s.b)); if (d < bd) { bd = d; best = i } })
    return best
}

export const SolidFig = ({ solid = cube(), extra = {}, letters = [], segs = [], polys = [], rights = [], arcs = [], ghosts = [], texts = [], dots = [], pale = [], palePoints = [], bad, onTap }: FigProps) => {
    const svg = useRef<SVGSVGElement>(null)
    const proj = useMemo(() => makeProj(solid, extra), [solid, extra])
    const hidden = useMemo(() => hiddenEdges(solid), [solid])
    // Фигура всегда занимает всю ширину экрана (≈340 px), а шрифты и линии остаются крупными: u — во сколько раз единицы чертежа мельче пикселей
    const { box, U } = useMemo(() => {
        const ps = Object.values(proj.all).map(proj.pt)
        const x0 = Math.min(...ps.map((p) => p.x)), x1 = Math.max(...ps.map((p) => p.x))
        const y0 = Math.min(...ps.map((p) => p.y)), y1 = Math.max(...ps.map((p) => p.y))
        const k = Math.max((x1 - x0) / 268, 0.3), m = 36 * k
        return { U: k, box: { x: x0 - m, y: y0 - m, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m } }
    }, [proj])
    const click = (ev: React.MouseEvent) => {
        const el = svg.current, m = el?.getScreenCTM()
        if (!onTap || !el || !m) return
        const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse())
        onTap({ x: p.x, y: p.y })
    }
    const isPale = (a: string, b: string) => pale.includes(`${a}-${b}`) || pale.includes(`${b}-${a}`)
    const isHiddenSeg = (s: Seg) => s.dash ?? (hidden.has(`${s.a}-${s.b}`) || hidden.has(`${s.b}-${s.a}`))
    const dirOf = (id: string): [number, number] => {
        if (solid.off?.[id]) return [solid.off[id][0] * 1.4 * U, solid.off[id][1] * 1.4 * U]
        const c = proj.pt(centroid(solid)), p = proj.at(id)
        const dx = p.x - c.x, dy = p.y - c.y, n = Math.hypot(dx, dy) || 1
        return [(dx / n) * 21 * U, (dy / n) * 21 * U]
    }
    const unitTo = (from: string, to: string): V3 => {
        const a = proj.all[from], b = proj.all[to]
        const d = sub(b, a), n = Math.hypot(...d) || 1
        return [d[0] / n, d[1] / n, d[2] / n]
    }
    // Цветные отрезки: те, что лежат на рёбрах фигуры, рисуем поверх рёбер; вспомогательные (высота, тень) — под рёбрами, чтобы боковые рёбра перекрывали их у вершины
    const edgeSet = new Set(solid.edges.flatMap(([a, b]) => [`${a}-${b}`, `${b}-${a}`]))
    const segLayer = (onEdge: boolean) => segs.map((s, i) => {
        if (edgeSet.has(`${s.a}-${s.b}`) !== onEdge) return null
                const p = proj.at(s.a), q = proj.at(s.b), w = (s.w ?? 6) * 1.2 * U
                if (!isHiddenSeg(s)) return (
                    <motion.path key={`${s.a}${s.b}${s.color}${i}`} d={`M ${p.x} ${p.y} L ${q.x} ${q.y}`} stroke={s.color} strokeWidth={w} strokeLinecap="round" fill="none"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: s.delay ?? 0 }} />
                )
                const n = 9
                return (
                    <g key={`${s.a}${s.b}${s.color}${i}`}>
                        {Array.from({ length: n }, (_, j) => {
                            const p0 = j / n, p1 = (j + 0.55) / n
                            return <motion.line key={j} x1={p.x + (q.x - p.x) * p0} y1={p.y + (q.y - p.y) * p0} x2={p.x + (q.x - p.x) * p1} y2={p.y + (q.y - p.y) * p1}
                                stroke={s.color} strokeWidth={w} strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.1, delay: (s.delay ?? 0) + j * 0.08 }} />
                        })}
                    </g>
                )
            })
    // Углы: заливка и дуга — на заднем слое, за сторонами; подпись и выноска — поверх всего
    const arcLayer = (part: 'shape' | 'label') => arcs.map((a, i) => {
                const o = proj.at(a.at)
                const u = unitTo(a.at, a.u), v = unitTo(a.at, a.v), r = 0.28
                const pts = Array.from({ length: 13 }, (_, j) => {
                    const t = j / 12
                    const w: V3 = [u[0] * (1 - t) + v[0] * t, u[1] * (1 - t) + v[1] * t, u[2] * (1 - t) + v[2] * t]
                    const n = Math.hypot(...w) || 1
                    const base = proj.all[a.at]
                    return proj.pt([base[0] + (w[0] / n) * r, base[1] + (w[1] / n) * r, base[2] + (w[2] / n) * r])
                })
                const d = pts.map((p, j) => `${j ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ')
                const m = pts[6]
                return (
                    <g key={`${part}${a.at}${a.u}${a.v}${i}`}>
                        {part === 'shape' && <EchoSector d={`M ${o.x} ${o.y} ${d.replace(/^M/, 'L')} Z`} ox={o.x} oy={o.y} color={a.color} fillOpacity={0.3} strokeWidth={0} delay={0.6} />}
                        {part === 'shape' && <motion.path d={d} stroke={a.color} strokeWidth={5 * U} fill="none" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />}
                        {part === 'label' && a.text && a.label && <motion.line x1={m.x} y1={m.y} x2={m.x + a.label[0] * U} y2={m.y + a.label[1] * U} stroke={a.color} strokeWidth={2 * U} strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} />}
                        {part === 'label' && a.text && <motion.text x={a.label ? m.x + a.label[0] * U : m.x + (m.x - o.x) * 0.5} y={a.label ? m.y + a.label[1] * U : m.y + (m.y - o.y) * 0.5} textAnchor="middle" dominantBaseline="central" fontSize={22 * U} fontWeight={900} fill={a.color}
                            stroke={DARK} strokeWidth={5 * U} paintOrder="stroke" style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
                            initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.5 }}>{a.text}</motion.text>}
                    </g>
                )
            })
    return (
        <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} onClick={click} data-solid
            className="w-full max-w-[640px] select-none overflow-visible" style={{ cursor: onTap ? 'pointer' : undefined, touchAction: 'manipulation' }}>            {polys.map((p, i) => (
                <motion.polygon key={`${p.pts.join('')}-${p.color}-${i}`} points={p.pts.map((k) => { const q = proj.at(k); return `${q.x},${q.y}` }).join(' ')}
                    fill={p.color} stroke={p.color} strokeWidth={2} strokeLinejoin="round"
                    initial={{ opacity: 0 }} animate={{ opacity: 1, fillOpacity: p.op ?? 0.3 }} transition={{ duration: 0.6 }} />
            ))}
            {arcLayer('shape')}
            {rights.map((r, i) => {
                const base = proj.all[r.at], u = unitTo(r.at, r.u), v = unitTo(r.at, r.v), s = 0.14
                const q = (i1: number, j1: number) => proj.pt([base[0] + s * (i1 * u[0] + j1 * v[0]), base[1] + s * (i1 * u[1] + j1 * v[1]), base[2] + s * (i1 * u[2] + j1 * v[2])])
                const a = q(1, 0), b = q(1, 1), c = q(0, 1)
                return <motion.path key={`${r.at}${r.u}${r.v}${i}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke={WHITE} strokeWidth={4 * U} strokeLinejoin="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5 }} />
            })}
            {ghosts.map((g) => {
                const p = proj.at(g.a), q = proj.at(g.b)
                return <motion.line key={`gh${g.a}${g.b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#F2F7FB" strokeWidth={3 * U} strokeLinecap="round" strokeDasharray={`${2 * U} ${9 * U}`}
                    animate={{ opacity: [0.25, 0.8, 0.25] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
            })}
            {segLayer(false)}
            {solid.edges.map(([a, b]) => {
                const p = proj.at(a), q = proj.at(b), hid = hidden.has(`${a}-${b}`) || hidden.has(`${b}-${a}`)
                const op = isPale(a, b) ? 0.2 : hid ? 0.65 : 1
                return hid
                    ? <line key={`${a}${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={EDGE} strokeWidth={2.8 * U} strokeDasharray={`${7 * U} ${7 * U}`} strokeLinecap="round" opacity={op} />
                    : <motion.path key={`${a}${b}`} d={`M ${p.x} ${p.y} L ${q.x} ${q.y}`} stroke={EDGE} strokeWidth={3.5 * U} strokeLinecap="round" fill="none" opacity={op}
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
            })}
            {segLayer(true)}
            {bad && (() => {
                const p = proj.at(bad.a), q = proj.at(bad.b)
                return <motion.path key={`bad-${bad.a}${bad.b}`} d={`M ${p.x} ${p.y} L ${q.x} ${q.y}`} stroke={BAD} strokeWidth={8 * U} strokeLinecap="round" fill="none"
                    initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 1, 0] }} transition={{ duration: 0.9 }} />
            })()}
            {arcLayer('label')}
            {dots.map((d) => {
                const p = proj.at(d.at)
                return <motion.circle key={`${d.at}${d.color}`} cx={p.x} cy={p.y} r={9 * U} fill={d.color ?? C_FIRST} stroke={DARK} strokeWidth={3 * U}
                    initial={{ scale: 0 }} animate={{ scale: [0, 1.7, 1] }} transition={{ duration: 0.6 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            })}
            {letters.map((id, i) => {
                const p = proj.at(id), [dx, dy] = dirOf(id)
                const color = segs.find((s) => s.a === id || s.b === id)?.color ?? WHITE
                const base = id.replace(/1$/, '')
                return (
                    <motion.text key={id} x={p.x + dx} y={p.y + dy} textAnchor="middle" dominantBaseline="central" fontSize={26 * U} fontWeight={900} fill={color}
                        stroke={DARK} strokeWidth={5 * U} paintOrder="stroke" opacity={palePoints.includes(id) ? 0.25 : 1}
                        style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
                        initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: palePoints.includes(id) ? 0.25 : 1 }} transition={{ ...bounce, delay: (i % 4) * 0.45 }}>
                        {base}{id.endsWith('1') && <tspan fontSize={18 * U} dy={6 * U}>1</tspan>}
                    </motion.text>
                )
            })}
            {texts.map((t, i) => {
                const p = typeof t.at === 'string' ? proj.at(t.at) : proj.pt(t.at)
                const x = p.x + (t.dx ?? 0), y = p.y + (t.dy ?? 0), fs = (t.small ? 18 : 24) * U, ch = (t.small ? 11 : 15) * U, hh = (t.small ? 14 : 18) * U
                return (
                    <motion.g key={`${t.text}${i}`} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.3 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                        <rect x={x - 6 * U - t.text.length * ch / 2} y={y - hh} width={12 * U + t.text.length * ch} height={hh * 2} rx={6 * U} fill={t.color ?? C_FIND} />
                        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={DARK} style={FONT}>{t.text}</text>
                    </motion.g>
                )
            })}
        </svg>
    )
}

// ===== Фигура в потоке сцены =====
export const makeStory = <T extends object = FigProps>() => {
    let state = {} as T
    const listeners = new Set<() => void>()
    const emit = () => listeners.forEach((l) => l())
    return {
        get: () => state,
        reset: (s: T) => { state = s; emit() },
        set: (patch: Partial<T>) => { state = { ...state, ...patch }; emit() },
        subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } },
    }
}
export type Story<T extends object = FigProps> = ReturnType<typeof makeStory<T>>
const StoryFig = ({ st, init, ms, onDone, Comp }: { st: Story<any>; init: any; ms: number; onDone: () => void; Comp: (p: any) => React.ReactNode }) => {
    const [ready, setReady] = useState(false)
    const state = useSyncExternalStore(st.subscribe, st.get, st.get)
    useEffect(() => {
        st.reset(init); setReady(true)
        const t = setTimeout(onDone, ms)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return <div className="w-full flex justify-center min-h-[250px]">{ready && Comp(state)}</div>
}
const StorySet = ({ st, patch, onDone }: { st: Story<any>; patch: any; onDone: () => void }) => {
    useEffect(() => { st.set(patch); const t = setTimeout(onDone, 50); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}
const solidComp = (p: FigProps) => <SolidFig {...p} />
export const fig = (st: Story, init: FigProps, ms = 1500): Part => ({ t: 'custom', keep: true, render: (d) => <StoryFig st={st} init={init} ms={ms} onDone={d} Comp={solidComp} /> })
// Любая своя фигура (конус, цилиндр…): Comp рисует по состоянию
export const figOf = <T extends object>(st: Story<T>, init: T, Comp: (p: T) => React.ReactNode, ms = 1500): Part => ({ t: 'custom', keep: true, render: (d) => <StoryFig st={st} init={init} ms={ms} onDone={d} Comp={Comp} /> })

// ===== Всё, что происходит под фигурой, сменяет друг друга на одном месте =====
export type Step =
    | { k: 'show'; line?: boolean; render: (done: () => void) => React.ReactNode }
    | { k: 'ack'; label: string }
    | { k: 'silent'; render: (done: () => void) => React.ReactNode }
export const upd = <T extends object = FigProps>(st: Story<T>, patch: Partial<T>): Step => ({ k: 'silent', render: (d) => <StorySet st={st} patch={patch} onDone={d} /> })
export const pause = (ms: number): Step => ({ k: 'silent', render: (d) => <After ms={ms} onDone={d} /> })
export const ack = (label: string): Step => ({ k: 'ack', label })
export const choice = (round: ChoiceRound): Step => ({ k: 'show', render: (d) => <ChoiceGame rounds={[round]} onDone={d} /> })

const useBringIntoView = (key: number) => {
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
const Deck = ({ steps, onDone }: { steps: Step[]; onDone: () => void }) => {
    const [i, setI] = useState(0)
    const next = (from: number) => () => {
        if (from === steps.length - 1) { onDone(); return }
        setI((cur) => (cur === from ? from + 1 : cur))
    }
    let shown = -1
    for (let j = 0; j <= i; j++) if (steps[j].k === 'show') shown = j
    const visible = shown >= 0 ? steps[shown] : null
    // Строка-реплика остаётся над следующим вопросом: написанное не стираем
    let lineIdx = -1
    if (shown >= 0) {
        const sh = steps[shown]
        if (sh.k === 'show' && sh.line) lineIdx = shown
        else for (let j = shown - 1; j >= 0; j--) { const sj = steps[j]; if (sj.k === 'show') { if (sj.line) lineIdx = j; break } }
    }
    const current = steps[i]
    const ref = useBringIntoView(i)
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[160px]">
            {lineIdx >= 0 && (() => { const st = steps[lineIdx]; return st.k === 'show' ? <div key={`l${lineIdx}`} className="w-full">{st.render(next(lineIdx))}</div> : null })()}
            {visible?.k === 'show' && shown !== lineIdx && <div key={shown} className="w-full flex flex-col items-center gap-3">{visible.render(next(shown))}</div>}
            {current.k === 'ack' && <AckButton key={`a${i}`} label={current.label} onDone={next(i)} />}
            {current.k === 'silent' && <Fragment key={`s${i}`}>{current.render(next(i))}</Fragment>}
        </div>
    )
}
export const deck = (...steps: Step[]): Part => ({ t: 'custom', render: (d) => <Deck steps={steps} onDone={d} /> })

// ===== Короткая строка (остаётся до следующего шага) =====
const Line = ({ children, onDone, ms }: { children: React.ReactNode; onDone: () => void; ms: number }) => {
    useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
            className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
    )
}
export const line = (node: React.ReactNode, ms = 1200): Step => ({ k: 'show', line: true, render: (d) => <Line onDone={d} ms={ms}>{node}</Line> })
export const Prompt = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
)

// ===== Игра «нажми на отрезок»: цели — отрезки фигуры, верные — по индексу =====
export type TapTarget = { a: string; b: string }
const AskTap = ({ st, solid, extra, prompt, targets, answers, ghost, patch, ok, why, onDone }: {
    st: Story; solid: Solid; extra?: Record<string, V3>; prompt: React.ReactNode; targets: TapTarget[]; answers: number[]; ghost?: number[]
    patch: (i: number) => FigProps; ok: (i: number) => string; why: (i: number) => string; onDone: () => void
}) => {
    const [hit, setHit] = useState<number | null>(null)
    const [wrong, setWrong] = useState<number | null>(null)
    const missed = useRef(false)
    const solved = useRef(false)
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    const proj = useMemo(() => makeProj(solid, extra), [solid, extra])
    // Цели, которых ещё нет на чертеже (не рёбра фигуры), показываем бледным пунктиром: ясно, на что нажимать
    const edgeKey = new Set(solid.edges.flatMap(([a, b]) => [`${a}-${b}`, `${b}-${a}`]))
    const ghostList = targets.filter((t, i) => !edgeKey.has(`${t.a}-${t.b}`) && (!ghost || ghost.includes(i)))
    const tap = (p: Pt) => {
        if (solved.current) return
        const i = nearestSeg(proj, targets, p)
        if (i < 0) return
        clearTimeout(timer.current)
        if (answers.includes(i)) {
            solved.current = true
            setHit(i); setWrong(null); playJustClick(); showAnswerMeme(true); combo(!missed.current)
            st.set({ onTap: undefined, bad: null, ghosts: [], ...patch(i) })
            setTimeout(onDone, 1700)
        } else {
            missed.current = true
            setWrong(i); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            st.set({ bad: { ...targets[i], color: BAD } })
            timer.current = setTimeout(() => st.set({ bad: null }), 900)
        }
    }
    const tapRef = useRef(tap)
    tapRef.current = tap
    useEffect(() => {
        st.set({ onTap: (p) => tapRef.current(p), ghosts: ghostList })
        return () => { clearTimeout(timer.current); st.set({ onTap: undefined, bad: null, ghosts: [] }) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <Prompt>{prompt}</Prompt>
            {hit !== null ? <Note ok>{ok(hit)}</Note> : wrong !== null && <Note ok={false}>{why(wrong)}</Note>}
        </div>
    )
}
export const askTap = (p: Omit<Parameters<typeof AskTap>[0], 'onDone'>): Step => ({ k: 'show', render: (d) => <AskTap {...p} onDone={d} /> })

export const T = (a: string, b: string): TapTarget => ({ a, b })
