'use client'

// Редактор стандартных фигур: тянешь вершины мышью или пальцем и подбираешь вид, при котором грани и рёбра не сливаются.
// Основание двигается по полу в любую сторону, вершина пирамиды / верх призмы — вверх и вниз (вершина всегда над центром основания).
// Конус и цилиндр: ширина, наклон эллипса и высота. Кнопка внизу выдаёт числа — по ним фигуры станут стандартными во всех задачах.
import { useEffect, useMemo, useRef, useState } from 'react'
import { hiddenEdges, makeProj, type Solid, type V3 } from '@/lib/scene-lessons/stereoKit'

const K = 0.5 * Math.SQRT1_2
const S = 170, OX = 70, OY = 285          // масштаб и положение начала координат на экране
const W = 560, H = 330
const WHITE = '#C9D3D9', GREEN = '#7BC043', ORANGE = '#F5A442', BLUE = '#5AA9E6', DARK = '#10181C', TEAL = '#2F6F62'

type P2 = [number, number]
type Poly = { w: number; bx: number; by: number; h: number }   // ширина AD, сдвиг задней стороны (вправо и вверх на экране), высота
type Round = { rx: number; ry: number; h: number }
type KindId = 'pyr4' | 'pyr3' | 'prism3' | 'box' | 'cone' | 'cyl'

const DEFAULTS: Record<KindId, Poly | Round> = {
    pyr4: { w: 1.3, bx: 0.3, by: 0.3, h: 1.05 },
    pyr3: { w: 1.4, bx: 1.04, by: 0.34, h: 1.1 },
    prism3: { w: 1.4, bx: 1.04, by: 0.34, h: 1.0 },
    box: { w: 1.2, bx: 0.35, by: 0.35, h: 1.0 },
    cone: { rx: 0.7, ry: 0.22, h: 1.2 },
    cyl: { rx: 0.65, ry: 0.22, h: 1.1 },
}
const TITLES: Record<KindId, string> = {
    pyr4: 'Правильная четырёхугольная пирамида SABCD', pyr3: 'Правильная треугольная пирамида SABC', prism3: 'Правильная треугольная призма ABCA₁B₁C₁',
    box: 'Куб и параллелепипед ABCDA₁B₁C₁D₁', cone: 'Конус', cyl: 'Цилиндр',
}
const isQuad = (k: KindId) => k === 'pyr4' || k === 'box'
const orderOf = (k: KindId) => (isQuad(k) ? ['A', 'D', 'C', 'B'] : ['A', 'B', 'C'])

// Основание на полу из экранных параметров: точка сзади смещена от A на экране ровно на (bx, by)
const baseOf = (k: KindId, p: Poly): Record<string, P2> => {
    const yb = p.by / K, xb = p.bx - p.by
    return isQuad(k)
        ? { A: [0, 0], D: [p.w, 0], B: [xb, yb], C: [xb + p.w, yb] }
        : { A: [0, 0], B: [p.w, 0], C: [xb, yb] }
}

const buildSolid = (k: KindId, p: Poly): Solid => {
    const names = orderOf(k), base = baseOf(k, p)
    const V: Record<string, V3> = {}
    const cx = names.reduce((t, n) => t + base[n][0], 0) / names.length, cy = names.reduce((t, n) => t + base[n][1], 0) / names.length
    names.forEach((n) => { V[n] = [base[n][0], base[n][1], 0] })
    const cyc = (a: string[]) => a.map((n, i) => [n, a[(i + 1) % a.length]] as [string, string])
    if (k === 'pyr4' || k === 'pyr3') {
        V.S = [cx, cy, p.h]
        return { V, size: S, faces: [names, ...cyc(names).map(([a, b]) => ['S', a, b])], edges: [...cyc(names), ...names.map((n) => ['S', n] as [string, string])] }
    }
    const top = names.map((n) => `${n}1`)
    names.forEach((n) => { V[`${n}1`] = [base[n][0], base[n][1], p.h] })
    return {
        V, size: S,
        faces: [names, top, ...cyc(names).map(([a, b]) => [a, b, `${b}1`, `${a}1`])],
        edges: [...cyc(names), ...cyc(top), ...names.map((n) => [n, `${n}1`] as [string, string])],
    }
}

const useSvgPoint = (ref: React.RefObject<SVGSVGElement>) => (e: React.PointerEvent) => {
    const svg = ref.current!, pt = svg.createSVGPoint()
    pt.x = e.clientX; pt.y = e.clientY
    const m = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    return { x: m.x, y: m.y }
}

const grab = (e: React.PointerEvent) => { try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ } }
// Ручка, которая ходит только по одной оси: ↔ или ↕
const Handle = ({ x, y, axis, onDown, label }: { x: number; y: number; axis: 'h' | 'v'; onDown: (e: React.PointerEvent) => void; label?: string }) => (
    <g onPointerDown={onDown} style={{ cursor: axis === 'h' ? 'ew-resize' : 'ns-resize', touchAction: 'none' }}>
        <circle cx={x} cy={y} r={22} fill="transparent" />
        <circle cx={x} cy={y} r={11} fill={ORANGE} stroke={DARK} strokeWidth={3} />
        {axis === 'h'
            ? <path d={`M ${x - 6} ${y} L ${x + 6} ${y} M ${x - 6} ${y} L ${x - 3} ${y - 3} M ${x - 6} ${y} L ${x - 3} ${y + 3} M ${x + 6} ${y} L ${x + 3} ${y - 3} M ${x + 6} ${y} L ${x + 3} ${y + 3}`} stroke={DARK} strokeWidth={2} strokeLinecap="round" fill="none" />
            : <path d={`M ${x} ${y - 6} L ${x} ${y + 6} M ${x} ${y - 6} L ${x - 3} ${y - 3} M ${x} ${y - 6} L ${x + 3} ${y - 3} M ${x} ${y + 6} L ${x - 3} ${y + 3} M ${x} ${y + 6} L ${x + 3} ${y + 3}`} stroke={DARK} strokeWidth={2} strokeLinecap="round" fill="none" />}
        {label && <text x={x + 17} y={y + 4} fontSize={12} fontWeight={800} fill={ORANGE}>{label}</text>}
    </g>
)

type Key = 'w' | 'bx' | 'by' | 'h'
const PolyCard = ({ k, value, onChange }: { k: KindId; value: Poly; onChange: (v: Poly) => void }) => {
    const ref = useRef<SVGSVGElement>(null)
    const toPt = useSvgPoint(ref)
    const [drag, setDrag] = useState<{ key: Key; sx: number; sy: number; v0: number } | null>(null)
    const solid = useMemo(() => buildSolid(k, value), [k, value])
    const proj = useMemo(() => makeProj(solid), [solid])
    const hid = useMemo(() => hiddenEdges(solid), [solid])
    const names = Object.keys(solid.V)
    const at = (id: string) => { const q = proj.at(id); return { x: OX + q.x, y: OY + q.y } }
    const cxs = names.reduce((t, n) => t + at(n).x, 0) / names.length, cys = names.reduce((t, n) => t + at(n).y, 0) / names.length
    const basePath = orderOf(k).map((n, i) => `${i ? 'L' : 'M'} ${at(n).x} ${at(n).y}`).join(' ') + ' Z'
    const apex = k === 'pyr3' || k === 'pyr4' ? 'S' : 'A1'
    const clamp = (key: Key, v: number) => Math.round(Math.max(key === 'h' ? 0.3 : key === 'w' ? 0.5 : key === 'bx' ? -0.2 : 0.1, Math.min(key === 'h' ? 1.7 : key === 'w' ? 2 : key === 'bx' ? 1.6 : 0.8, v)) * 100) / 100
    const start = (key: Key) => (e: React.PointerEvent) => { grab(e); const q = toPt(e); setDrag({ key, sx: q.x, sy: q.y, v0: value[key] }) }
    const move = (e: React.PointerEvent) => {
        if (!drag) return
        const q = toPt(e)
        const d = drag.key === 'w' || drag.key === 'bx' ? (q.x - drag.sx) / S : -(q.y - drag.sy) / S   // горизонтальные ручки читают только x, вертикальные только y
        onChange({ ...value, [drag.key]: clamp(drag.key, drag.v0 + d) })
    }
    const P = (id: string) => at(id)
    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="w-full select-none" style={{ touchAction: 'none' }} onPointerMove={move} onPointerUp={() => setDrag(null)} onPointerLeave={() => setDrag(null)}>
            <path d={basePath} fill={TEAL} opacity={0.35} />
            {solid.edges.map(([a, b]) => {
                const p = at(a), q = at(b), hidden = hid.has(`${a}-${b}`)
                return <line key={`${a}${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={hidden ? '8 7' : undefined} opacity={hidden ? 0.7 : 1} />
            })}
            {names.map((n) => {
                const p = at(n), dx = p.x - cxs, dy = p.y - cys, d = Math.hypot(dx, dy) || 1
                const sub = n.replace(/(\d)/g, (m) => '₀₁₂₃₄₅₆₇₈₉'[Number(m)])
                return <text key={n} x={p.x + (dx / d) * 24} y={p.y + (dy / d) * 24} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke">{sub}</text>
            })}
            {isQuad(k) ? (
                <>
                    <Handle x={P('D').x} y={P('D').y} axis="h" label="шире" onDown={start('w')} />
                    <Handle x={P('B').x} y={P('B').y} axis="h" label="вбок" onDown={start('bx')} />
                    <Handle x={P('C').x} y={P('C').y} axis="v" label="вглубь" onDown={start('by')} />
                </>
            ) : (
                <>
                    <Handle x={P('B').x} y={P('B').y} axis="h" label="шире" onDown={start('w')} />
                    <Handle x={P('C').x - 24} y={P('C').y} axis="h" onDown={start('bx')} />
                    <Handle x={P('C').x} y={P('C').y - 24} axis="v" onDown={start('by')} />
                </>
            )}
            <Handle x={P(apex).x} y={P(apex).y} axis="v" label="высота" onDown={start('h')} />
        </svg>
    )
}

const RoundCard = ({ k, value, onChange }: { k: 'cone' | 'cyl'; value: Round; onChange: (v: Round) => void }) => {
    const ref = useRef<SVGSVGElement>(null)
    const toPt = useSvgPoint(ref)
    const [drag, setDrag] = useState<string | null>(null)
    const cx = 280, cy = 240
    const rx = value.rx * S, ry = value.ry * S, h = value.h * S
    const move = (e: React.PointerEvent) => {
        if (!drag) return
        const q = toPt(e)
        if (drag === 'rx') onChange({ ...value, rx: Math.max(0.3, Math.min(1.1, (q.x - cx) / S)) })
        if (drag === 'ry') onChange({ ...value, ry: Math.max(0.08, Math.min(0.6, (q.y - cy) / S)) })
        if (drag === 'h') onChange({ ...value, h: Math.max(0.4, Math.min(1.7, (cy - q.y) / S)) })
    }
    const down = (id: string) => (e: React.PointerEvent) => { grab(e); setDrag(id) }
    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="w-full select-none" style={{ touchAction: 'none' }} onPointerMove={move} onPointerUp={() => setDrag(null)} onPointerLeave={() => setDrag(null)}>
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={TEAL} opacity={0.35} />
            <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={WHITE} strokeWidth={3.5} strokeDasharray="8 7" opacity={0.7} />
            <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={WHITE} strokeWidth={3.5} />
            {k === 'cone' ? (
                <>
                    <line x1={cx - rx} y1={cy} x2={cx} y2={cy - h} stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" />
                    <line x1={cx + rx} y1={cy} x2={cx} y2={cy - h} stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" />
                </>
            ) : (
                <>
                    <line x1={cx - rx} y1={cy} x2={cx - rx} y2={cy - h} stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" />
                    <line x1={cx + rx} y1={cy} x2={cx + rx} y2={cy - h} stroke={WHITE} strokeWidth={3.5} strokeLinecap="round" />
                    <ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill="none" stroke={WHITE} strokeWidth={3.5} />
                </>
            )}
            <line x1={cx} y1={cy} x2={cx} y2={cy - h} stroke={BLUE} strokeWidth={3} strokeDasharray="3 7" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={4} fill="#F2F7FB" />
            <text x={cx + 12} y={cy + 4} fontSize={18} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke">O</text>
            <Handle x={cx + rx} y={cy} axis="h" label="шире" onDown={down('rx')} />
            <Handle x={cx} y={cy + ry} axis="v" label="наклон" onDown={down('ry')} />
            <Handle x={cx} y={cy - h} axis="v" label="выше" onDown={down('h')} />
        </svg>
    )
}

export default function TestSolids() {
    const [vals, setVals] = useState<Record<KindId, Poly | Round>>(DEFAULTS)
    const [copied, setCopied] = useState(false)
    useEffect(() => { try { const s = localStorage.getItem('ggege-solids-2'); if (s) setVals({ ...DEFAULTS, ...JSON.parse(s) }) } catch { /* ignore */ } }, [])
    useEffect(() => { try { localStorage.setItem('ggege-solids-2', JSON.stringify(vals)) } catch { /* ignore */ } }, [vals])
    const set = (k: KindId) => (v: Poly | Round) => setVals((o) => ({ ...o, [k]: v }))
    const json = JSON.stringify(vals)
    return (
        <main className="mx-auto flex max-w-[520px] flex-col gap-4 bg-[#161F23] px-3 py-6">
            <h1 className="text-2xl font-black text-white">Стандартные фигуры</h1>
            <p className="text-[#9FB2BD]">Тяни оранжевые ручки: каждая ходит только по одной оси (стрелка на ручке). У четырёхугольника задняя сторона всегда равна передней, у пирамиды вершина всегда над центром основания. Цель: все рёбра и грани различимы, ничто не сливается. Когда фигура готова, нажми «Скопировать числа» и пришли их мне.</p>
            {(Object.keys(DEFAULTS) as KindId[]).map((k) => (
                <section key={k} className="rounded-2xl border-2 border-[#2C3A41] bg-[#1B262C] p-3">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-black text-white">{TITLES[k]}</h2>
                        <button type="button" onClick={() => set(k)(DEFAULTS[k])} className="shrink-0 rounded-xl border-2 border-b-4 border-[#2C3A41] bg-[#223038] px-3 py-1 text-sm font-black text-white active:border-b-2">Сбросить</button>
                    </div>
                    {k === 'cone' || k === 'cyl'
                        ? <RoundCard k={k} value={vals[k] as Round} onChange={set(k)} />
                        : <PolyCard k={k} value={vals[k] as Poly} onChange={set(k)} />}
                </section>
            ))}
            <button type="button" onClick={() => { navigator.clipboard?.writeText(json).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) }) }}
                className="rounded-2xl border-2 border-b-4 border-[#3F7D1F] bg-[#58A700] px-4 py-3 text-lg font-black text-white active:border-b-2">{copied ? 'Скопировано' : 'Скопировать числа'}</button>
            <textarea readOnly value={json} className="h-32 w-full rounded-xl border-2 border-[#2C3A41] bg-[#10181C] p-2 text-xs text-[#9FB2BD]" onFocus={(e) => e.currentTarget.select()} />
        </main>
    )
}
void GREEN; void BLUE
