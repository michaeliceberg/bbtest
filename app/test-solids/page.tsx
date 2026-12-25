'use client'

// Редактор стандартных фигур: тянешь вершины мышью или пальцем и подбираешь вид, при котором грани и рёбра не сливаются.
// Основание двигается по полу в любую сторону, вершина пирамиды / верх призмы — вверх и вниз (вершина всегда над центром основания).
// Конус и цилиндр: ширина, наклон эллипса и высота. Кнопка внизу выдаёт числа — по ним фигуры станут стандартными во всех задачах.
import { useEffect, useMemo, useRef, useState } from 'react'
import { hiddenEdges, makeProj, type Solid, type V3 } from '@/lib/scene-lessons/stereoKit'

const K = 0.5 * Math.SQRT1_2
const S = 170, OX = 90, OY = 285          // масштаб и положение начала координат на экране
const W = 440, H = 330
const WHITE = '#C9D3D9', GREEN = '#7BC043', ORANGE = '#F5A442', BLUE = '#5AA9E6', DARK = '#10181C', TEAL = '#2F6F62'

type P2 = [number, number]
type Poly = { base: Record<string, P2>; h: number }
type Round = { rx: number; ry: number; h: number }
type KindId = 'pyr4' | 'pyr3' | 'prism3' | 'box' | 'cone' | 'cyl'

const DEFAULTS: Record<KindId, Poly | Round> = {
    pyr4: { base: { A: [0, 0], D: [1.3, 0], C: [1.3, 0.85], B: [0, 0.85] }, h: 1.05 },
    pyr3: { base: { A: [0, 0], B: [1.4, 0], C: [0.7, 0.95] }, h: 1.1 },
    prism3: { base: { A: [0, 0], B: [1.4, 0], C: [0.7, 0.95] }, h: 1.0 },
    box: { base: { A: [0, 0], D: [1.2, 0], C: [1.2, 1.0], B: [0, 1.0] }, h: 1.0 },
    cone: { rx: 0.7, ry: 0.22, h: 1.2 },
    cyl: { rx: 0.65, ry: 0.22, h: 1.1 },
}
const TITLES: Record<KindId, string> = {
    pyr4: 'Правильная четырёхугольная пирамида SABCD', pyr3: 'Правильная треугольная пирамида SABC', prism3: 'Правильная треугольная призма ABCA₁B₁C₁',
    box: 'Куб и параллелепипед ABCDA₁B₁C₁D₁', cone: 'Конус', cyl: 'Цилиндр',
}
const ORDER4 = ['A', 'D', 'C', 'B']
const orderOf = (k: KindId) => (k === 'pyr4' || k === 'box' ? ORDER4 : ['A', 'B', 'C'])

const buildSolid = (k: KindId, p: Poly): Solid => {
    const names = orderOf(k)
    const V: Record<string, V3> = {}
    const cx = names.reduce((t, n) => t + p.base[n][0], 0) / names.length, cy = names.reduce((t, n) => t + p.base[n][1], 0) / names.length
    names.forEach((n) => { V[n] = [p.base[n][0], p.base[n][1], 0] })
    const cyc = (a: string[]) => a.map((n, i) => [n, a[(i + 1) % a.length]] as [string, string])
    if (k === 'pyr4' || k === 'pyr3') {
        V.S = [cx, cy, p.h]
        return { V, size: S, faces: [names, ...cyc(names).map(([a, b]) => ['S', a, b])], edges: [...cyc(names), ...names.map((n) => ['S', n] as [string, string])] }
    }
    const top = names.map((n) => `${n}1`)
    names.forEach((n) => { V[`${n}1`] = [p.base[n][0], p.base[n][1], p.h] })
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
const Handle = ({ x, y, onDown, label }: { x: number; y: number; onDown: (e: React.PointerEvent) => void; label?: string }) => (
    <g onPointerDown={onDown} style={{ cursor: 'grab', touchAction: 'none' }}>
        <circle cx={x} cy={y} r={20} fill="transparent" />
        <circle cx={x} cy={y} r={9} fill={ORANGE} stroke={DARK} strokeWidth={3} />
        {label && <text x={x + 16} y={y + 4} fontSize={12} fontWeight={800} fill={ORANGE}>{label}</text>}
    </g>
)

const PolyCard = ({ k, value, onChange }: { k: KindId; value: Poly; onChange: (v: Poly) => void }) => {
    const ref = useRef<SVGSVGElement>(null)
    const toPt = useSvgPoint(ref)
    const [drag, setDrag] = useState<string | null>(null)
    const solid = useMemo(() => buildSolid(k, value), [k, value])
    const proj = useMemo(() => makeProj(solid), [solid])
    const hid = useMemo(() => hiddenEdges(solid), [solid])
    const names = Object.keys(solid.V)
    const at = (id: string) => { const q = proj.at(id); return { x: OX + q.x, y: OY + q.y } }
    const cxs = names.reduce((t, n) => t + at(n).x, 0) / names.length, cys = names.reduce((t, n) => t + at(n).y, 0) / names.length
    const basePath = orderOf(k).map((n, i) => `${i ? 'L' : 'M'} ${at(n).x} ${at(n).y}`).join(' ') + ' Z'
    const apexName = k === 'pyr3' || k === 'pyr4' ? 'S' : 'A1'

    const move = (e: React.PointerEvent) => {
        if (!drag) return
        const q = toPt(e)
        if (drag === 'h') {
            const ay = apexName === 'S' ? names.filter((n) => n !== 'S').reduce((t, n) => t + solid.V[n][1], 0) / (names.length - 1) : value.base.A[1]
            onChange({ ...value, h: Math.max(0.25, Math.min(1.7, (OY - q.y) / S - K * ay)) })
        } else {
            const y = Math.max(-0.2, Math.min(1.8, (OY - q.y) / S / K))
            const x = (q.x - OX) / S - K * y
            onChange({ ...value, base: { ...value.base, [drag]: [Math.round(x * 100) / 100, Math.round(y * 100) / 100] } })
        }
    }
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
                return <text key={n} x={p.x + (dx / d) * 20} y={p.y + (dy / d) * 20} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke">{sub}</text>
            })}
            {orderOf(k).map((n) => <Handle key={n} x={at(n).x} y={at(n).y} onDown={(e) => { grab(e); setDrag(n) }} />)}
            <Handle x={at(apexName).x} y={at(apexName).y} label="вверх / вниз" onDown={(e) => { grab(e); setDrag('h') }} />
        </svg>
    )
}

const RoundCard = ({ k, value, onChange }: { k: 'cone' | 'cyl'; value: Round; onChange: (v: Round) => void }) => {
    const ref = useRef<SVGSVGElement>(null)
    const toPt = useSvgPoint(ref)
    const [drag, setDrag] = useState<string | null>(null)
    const cx = 220, cy = 240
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
            <Handle x={cx + rx} y={cy} label="шире" onDown={down('rx')} />
            <Handle x={cx} y={cy + ry} label="наклон" onDown={down('ry')} />
            <Handle x={cx} y={cy - h} label="выше" onDown={down('h')} />
        </svg>
    )
}

export default function TestSolids() {
    const [vals, setVals] = useState<Record<KindId, Poly | Round>>(DEFAULTS)
    const [copied, setCopied] = useState(false)
    useEffect(() => { try { const s = localStorage.getItem('ggege-solids'); if (s) setVals({ ...DEFAULTS, ...JSON.parse(s) }) } catch { /* ignore */ } }, [])
    useEffect(() => { try { localStorage.setItem('ggege-solids', JSON.stringify(vals)) } catch { /* ignore */ } }, [vals])
    const set = (k: KindId) => (v: Poly | Round) => setVals((o) => ({ ...o, [k]: v }))
    const json = JSON.stringify(vals)
    return (
        <main className="mx-auto flex max-w-[520px] flex-col gap-4 bg-[#161F23] px-3 py-6">
            <h1 className="text-2xl font-black text-white">Стандартные фигуры</h1>
            <p className="text-[#9FB2BD]">Тяни оранжевые точки. Вершины основания двигаются по полу, верхняя точка — вверх и вниз (она всегда над центром основания). Цель: все рёбра и грани различимы, ничто не сливается. Когда фигура готова, нажми «Скопировать числа» и пришли их мне.</p>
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
