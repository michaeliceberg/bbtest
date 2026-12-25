'use client'

// Урок «Расстояние между скрещивающимися прямыми» (SCENEWALK, ЕГЭ №14, блок «Стереометрия»).
// Куб ABCDA₁B₁C₁D₁: A — передний левый нижний угол, дальше по часовой стрелке (если смотреть сверху) B, C, D; верх так же.
// Невидима вершина B — рёбра к ней пунктиром. Проекция та же, что в уроках про сечения (глубина вправо-вверх под 45°).
// Цвета: первая прямая — оранжевая, вторая — синяя, искомое расстояние — фиолетовое, плоскость — бирюзовая.
//   способ 1: через одну прямую плоскость, параллельную второй → расстояние от прямой до плоскости;
//   способ 2: отрезок, перпендикулярный обеим прямым.

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import { AckButton, After, ChoiceGame, Note, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { useWalkthroughCombo } from '@/components/geometry/WalkthroughLog'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { bounce, DARK, FONT, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import type { SceneLesson } from './types'

const FIRST = GGEGE_PALETTE.orange.button    // первая прямая
const SECOND = GGEGE_PALETTE.blue.button     // вторая прямая
const DIST = GGEGE_PALETTE.purple.button     // искомое расстояние
const PLANE = GGEGE_PALETTE.teal.button      // плоскость
const GREEN = GGEGE_PALETTE.green.button
const EDGE = '#C9D3D9'
const OK = '#A1D151'
const BAD = '#DC605B'

// ===== Геометрия: x вправо, y вглубь, z вверх =====
type V3 = [number, number, number]
const S = 170, K = 0.5 * Math.SQRT1_2
const P = (v: V3) => ({ x: S * v[0] + S * K * v[1], y: -S * v[2] - S * K * v[1] })
type Vx = 'A' | 'B' | 'C' | 'D' | 'A1' | 'B1' | 'C1' | 'D1'
const V: Record<Vx, V3> = {
    A: [0, 0, 0], B: [0, 1, 0], C: [1, 1, 0], D: [1, 0, 0],
    A1: [0, 0, 1], B1: [0, 1, 1], C1: [1, 1, 1], D1: [1, 0, 1],
}
const LETTER_ORDER: Vx[] = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const LETTER_AT: Record<Vx, [number, number]> = {
    A: [-12, 13], B: [-13, -9], C: [15, 6], D: [8, 16], A1: [-15, -6], B1: [-8, -15], C1: [14, -9], D1: [16, 9],
}
// порядок концов важен: от него зависит, откуда дорисовывается цветная линия
const EDGES = {
    AB: ['A', 'B'], BC: ['B', 'C'], CD: ['C', 'D'], AD: ['A', 'D'],
    A1B1: ['A1', 'B1'], B1C1: ['B1', 'C1'], C1D1: ['C1', 'D1'], A1D1: ['A1', 'D1'],
    AA1: ['A', 'A1'], BB1: ['B', 'B1'], CC1: ['C', 'C1'], DD1: ['D', 'D1'],
} as const satisfies Record<string, readonly [Vx, Vx]>
type EdgeKey = keyof typeof EDGES
const EDGE_KEYS = Object.keys(EDGES) as EdgeKey[]
const isHidden = (e: EdgeKey) => (EDGES[e] as readonly Vx[]).includes('B')
const nm = (e: EdgeKey) => e.replace(/1/g, '₁')

type Face = 'front' | 'back' | 'left' | 'right' | 'ceiling' | 'floor'
const FACE_POLY: Record<Face, Vx[]> = {
    front: ['A', 'D', 'D1', 'A1'], back: ['B', 'C', 'C1', 'B1'], left: ['A', 'B', 'B1', 'A1'],
    right: ['D', 'C', 'C1', 'D1'], ceiling: ['A1', 'B1', 'C1', 'D1'], floor: ['A', 'B', 'C', 'D'],
}
const FACE_BTN: Record<Face, string> = { front: 'Передняя', back: 'Задняя', left: 'Левая', right: 'Правая', ceiling: 'Потолок', floor: 'Пол' }
const ALL_FACES: Face[] = ['front', 'back', 'left', 'right', 'ceiling', 'floor']

// Почему два ребра не скрещиваются (общая вершина или одно направление)
const relation = (a: EdgeKey, b: EdgeKey): 'same' | 'cross' | 'parallel' | 'skew' => {
    if (a === b) return 'same'
    if ((EDGES[a] as readonly Vx[]).some((v) => (EDGES[b] as readonly Vx[]).includes(v))) return 'cross'
    const dir = (e: EdgeKey) => [0, 1, 2].findIndex((i) => V[EDGES[e][0]][i] !== V[EDGES[e][1]][i])
    return dir(a) === dir(b) ? 'parallel' : 'skew'
}

// ===== Куб =====
export type CubeProps = {
    letters?: number                                  // сколько подписей вершин показано (по порядку A…D, A₁…D₁)
    lines?: { edge: EdgeKey; color: string }[]        // подсвеченные рёбра
    faces?: { face: Face; color: string }[]
    angles?: ('C' | 'D' | 'A')[]                      // значки прямого угла
    extend?: boolean                                  // прямые тянутся за рёбра
    slide?: boolean                                   // отрезок «BC → передняя грань» ездит вдоль BC
    size?: number                                     // длина ребра под нижним передним ребром
    dist?: { edge: EdgeKey; text: string }            // подпись расстояния у ребра
    bad?: EdgeKey | null
    dot?: Vx | null                                   // красная точка «протыкает здесь»
    onTap?: (e: EdgeKey) => void
}
const ANGLE_AT: Record<'A' | 'C' | 'D', [V3, V3]> = {
    C: [[-1, 0, 0], [0, -1, 0]],   // между CB и CD
    D: [[0, 1, 0], [0, 0, 1]],     // между DC и DD₁
    A: [[0, 1, 0], [1, 0, 0]],     // между AB и AD
}

const seg = (e: EdgeKey) => { const [a, b] = EDGES[e]; return [P(V[a]), P(V[b])] as const }
// Пунктирная (невидимая) цветная линия рисуется кусочками: pathLength сбил бы пунктир
const Colored = ({ edge, color, width = 7 }: { edge: EdgeKey; color: string; width?: number }) => {
    const [a, b] = seg(edge)
    if (!isHidden(edge)) return (
        <motion.path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
    )
    const n = 9
    return (
        <g>
            {Array.from({ length: n }, (_, i) => {
                const p0 = i / n, p1 = (i + 0.55) / n
                return <motion.line key={i} x1={a.x + (b.x - a.x) * p0} y1={a.y + (b.y - a.y) * p0} x2={a.x + (b.x - a.x) * p1} y2={a.y + (b.y - a.y) * p1}
                    stroke={color} strokeWidth={width} strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.1, delay: i * 0.08 }} />
            })}
        </g>
    )
}

const nearestEdge = (x: number, y: number): EdgeKey | null => {
    let best: EdgeKey | null = null, bestD = 20
    for (const e of EDGE_KEYS) {
        const [a, b] = seg(e)
        const dx = b.x - a.x, dy = b.y - a.y
        // середина ребра надёжнее концов: у вершин сходятся три ребра
        const t = Math.max(0.12, Math.min(0.88, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)))
        const d = Math.hypot(x - a.x - dx * t, y - a.y - dy * t)
        if (d < bestD) { bestD = d; best = e }
    }
    return best
}

export const CubeFig = ({ letters = 8, lines = [], faces = [], angles = [], extend, slide, size, dist, bad, dot, onTap }: CubeProps) => {
    const svg = useRef<SVGSVGElement>(null)
    const click = (ev: React.MouseEvent) => {
        const el = svg.current, m = el?.getScreenCTM()
        if (!onTap || !el || !m) return
        const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse())
        const e = nearestEdge(p.x, p.y)
        if (e) onTap(e)
    }
    const w = S * (1 + K), h = S * (1 + K)
    return (
        <svg ref={svg} viewBox={`-32 ${-h - 28} ${w + 62} ${h + 60}`} onClick={click} data-cube
            className="w-full max-w-[300px] select-none overflow-visible" style={{ cursor: onTap ? 'pointer' : undefined, touchAction: 'manipulation' }}>
            {faces.map(({ face, color }) => (
                <motion.polygon key={`${face}-${color}`} points={FACE_POLY[face].map((v) => `${P(V[v]).x},${P(V[v]).y}`).join(' ')}
                    fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round"
                    initial={{ fillOpacity: 0, opacity: 0 }} animate={{ fillOpacity: 0.3, opacity: 1 }} transition={{ duration: 0.6 }} />
            ))}
            {EDGE_KEYS.map((e) => {
                const [a, b] = seg(e)
                return isHidden(e)
                    ? <motion.line key={e} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={EDGE} strokeWidth={2} strokeDasharray="6 6" strokeLinecap="round"
                        initial={{ opacity: 0 }} animate={{ opacity: 0.65 }} transition={{ duration: 0.6, delay: 0.5 }} />
                    : <motion.path key={e} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={EDGE} strokeWidth={2.5} strokeLinecap="round" fill="none"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
            })}
            {extend && lines.map(({ edge, color }) => {
                const [a, b] = seg(edge)
                const ux = (b.x - a.x) * 0.2, uy = (b.y - a.y) * 0.2
                return <motion.g key={`x-${edge}`} initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 0.5, delay: 0.7 }}>
                    <line x1={a.x - ux} y1={a.y - uy} x2={a.x} y2={a.y} stroke={color} strokeWidth={3} strokeLinecap="round" />
                    <line x1={b.x} y1={b.y} x2={b.x + ux} y2={b.y + uy} stroke={color} strokeWidth={3} strokeLinecap="round" />
                </motion.g>
            })}
            {lines.map(({ edge, color }) => <Colored key={`${edge}-${color}`} edge={edge} color={color} />)}
            {bad && <g key={`bad-${bad}`}><Colored edge={bad} color={BAD} /></g>}
            {slide && (() => {
                const a = P(V.C), b = P(V.D)
                return (
                    <motion.g initial={{ x: 0 }} animate={{ x: [0, -S, 0] }} transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={DIST} strokeWidth={7} strokeLinecap="round" />
                        <circle cx={a.x} cy={a.y} r={7} fill={SECOND} stroke={DARK} strokeWidth={2.5} />
                        <circle cx={b.x} cy={b.y} r={7} fill={PLANE} stroke={DARK} strokeWidth={2.5} />
                    </motion.g>
                )
            })()}
            {angles.map((at) => {
                const o = V[at], [u, v] = ANGLE_AT[at], s = 0.14
                const q = (i: number, j: number) => P([o[0] + s * (i * u[0] + j * v[0]), o[1] + s * (i * u[1] + j * v[1]), o[2] + s * (i * u[2] + j * v[2])])
                const a = q(1, 0), b = q(1, 1), c = q(0, 1)
                return <motion.path key={at} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke="#F2F7FB" strokeWidth={3} strokeLinejoin="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5 }} />
            })}
            {dot && <motion.circle key={dot} cx={P(V[dot]).x} cy={P(V[dot]).y} r={9} fill={BAD} stroke={DARK} strokeWidth={2.5}
                initial={{ scale: 0 }} animate={{ scale: [0, 1.8, 1] }} transition={{ duration: 0.6 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
            {LETTER_ORDER.slice(0, letters).map((v, i) => {
                const p = P(V[v]), [dx, dy] = LETTER_AT[v]
                const color = lines.find((l) => (EDGES[l.edge] as readonly Vx[]).includes(v))?.color ?? '#F2F7FB'
                return (
                    <motion.text key={v} x={p.x + dx} y={p.y + dy} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill={color}
                        stroke={DARK} strokeWidth={4} paintOrder="stroke"
                        style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
                        initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: (i % 4) * 0.45 }}>
                        {v[0]}{v[1] && <tspan fontSize={13} dy={5}>1</tspan>}
                    </motion.text>
                )
            })}
            {size !== undefined && <motion.text x={S / 2} y={20} textAnchor="middle" fontSize={22} fontWeight={900} fill="#F2F7FB" style={FONT}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>{size}</motion.text>}
            {dist && (() => {
                const [a, b] = seg(dist.edge)
                const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2
                return (
                    <motion.g key={`${dist.edge}-${dist.text}`} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.6 }}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                        <rect x={x - 14} y={y - 14} width={28} height={28} rx={6} fill={DIST} />
                        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill={DARK} style={FONT}>{dist.text}</text>
                    </motion.g>
                )
            })()}
        </svg>
    )
}

// ===== Куб в потоке сцены: стоит на месте, следующие шаги только меняют подсветку =====
const makeStory = () => {
    let state: CubeProps = {}
    const listeners = new Set<() => void>()
    const emit = () => listeners.forEach((l) => l())
    const store = {
        get: () => state,
        reset: (s: CubeProps) => { state = s; emit() },
        set: (patch: CubeProps) => { state = { ...state, ...patch }; emit() },
        subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } },
    }
    return store
}
type Story = ReturnType<typeof makeStory>
const StoryCube = ({ st, init, ms, onDone }: { st: Story; init: CubeProps; ms: number; onDone: () => void }) => {
    const [ready, setReady] = useState(false)
    const state = useSyncExternalStore(st.subscribe, st.get, st.get)
    useEffect(() => {
        st.reset(init); setReady(true)
        const t = setTimeout(onDone, ms)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return <div className="w-full flex justify-center min-h-[280px]">{ready && <CubeFig {...state} />}</div>
}
const StorySet = ({ st, patch, onDone }: { st: Story; patch: CubeProps; onDone: () => void }) => {
    useEffect(() => { st.set(patch); const t = setTimeout(onDone, 50); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}
const cube = (st: Story, init: CubeProps, ms = 1500): Part => ({ t: 'custom', keep: true, render: (d) => <StoryCube st={st} init={init} ms={ms} onDone={d} /> })

// ===== Всё, что происходит под кубом, сменяет друг друга на одном месте: куб не уезжает с экрана телефона =====
type Step =
    | { k: 'show'; render: (done: () => void) => React.ReactNode }   // строка или игра
    | { k: 'ack'; label: string }                                    // кнопка под последней строкой
    | { k: 'silent'; render: (done: () => void) => React.ReactNode } // меняет куб или ждёт, на экране ничего нового
const upd = (st: Story, patch: CubeProps): Step => ({ k: 'silent', render: (d) => <StorySet st={st} patch={patch} onDone={d} /> })
const pause = (ms: number): Step => ({ k: 'silent', render: (d) => <After ms={ms} onDone={d} /> })
const ack = (label: string): Step => ({ k: 'ack', label })
const choice = (round: ChoiceRound): Step => ({ k: 'show', render: (d) => <ChoiceGame rounds={[round]} onDone={d} /> })

// Подтянуть экран, если новое оказалось ниже края (сверху остаётся место под шапку разбора)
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
    const current = steps[i]
    const ref = useBringIntoView(i)
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-3 min-h-[200px]">
            {visible?.k === 'show' && <div key={shown} className="w-full flex flex-col items-center gap-3">{visible.render(next(shown))}</div>}
            {current.k === 'ack' && <AckButton key={`a${i}`} label={current.label} onDone={next(i)} />}
            {current.k === 'silent' && <Fragment key={`s${i}`}>{current.render(next(i))}</Fragment>}
        </div>
    )
}
const deck = (...steps: Step[]): Part => ({ t: 'custom', render: (d) => <Deck steps={steps} onDone={d} /> })

// ===== Короткая строка с цветными словами =====
const Line = ({ children, onDone }: { children: React.ReactNode; onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 1100); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
            className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
    )
}
const line = (node: React.ReactNode): Step => ({ k: 'show', render: (d) => <Line onDone={d}>{node}</Line> })

// ===== Игра «нажми на ребро на кубе» (куб — тот, что уже стоит в сцене) =====
const Prompt = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] leading-relaxed">{children}</motion.div>
)
const AskEdge = ({ st, prompt, answers, patch, ok, why, onDone }: {
    st: Story; prompt: React.ReactNode; answers: EdgeKey[]; patch: (e: EdgeKey) => CubeProps; ok: (e: EdgeKey) => string; why: (e: EdgeKey) => string; onDone: () => void
}) => {
    const [hit, setHit] = useState<EdgeKey | null>(null)
    const [wrong, setWrong] = useState<EdgeKey | null>(null)
    const missed = useRef(false)
    const solved = useRef(false)
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    const tap = (e: EdgeKey) => {
        if (solved.current) return
        clearTimeout(timer.current)
        if (answers.includes(e)) {
            solved.current = true
            setHit(e); setWrong(null); playJustClick(); showAnswerMeme(true); combo(!missed.current)
            st.set({ onTap: undefined, bad: null, ...patch(e) })
            setTimeout(onDone, 1700)
        } else {
            missed.current = true
            setWrong(e); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            st.set({ bad: e })
            timer.current = setTimeout(() => st.set({ bad: null }), 900)
        }
    }
    const tapRef = useRef(tap)
    tapRef.current = tap
    useEffect(() => {
        st.set({ onTap: (e) => tapRef.current(e) })
        return () => { clearTimeout(timer.current); st.set({ onTap: undefined, bad: null }) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <Prompt>{prompt}</Prompt>
            {hit ? <Note ok>{ok(hit)}</Note> : wrong && <Note ok={false}>{why(wrong)}</Note>}
        </div>
    )
}
const askEdge = (p: Omit<Parameters<typeof AskEdge>[0], 'onDone'>): Step => ({ k: 'show', render: (d) => <AskEdge {...p} onDone={d} /> })

// ===== Игра «выбери грань»: кнопки, выбранная грань загорается на кубе =====
const shuffle = <T,>(a: T[]) => {
    const o = [...a]
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
    return o
}
const AskFaces = ({ st, prompt, options, answers, why, ok, dotOn = {}, onDone }: {
    st: Story; prompt: React.ReactNode; options: Face[]; answers: Face[]; why: Partial<Record<Face, string>>; ok: string; dotOn?: Partial<Record<Face, Vx>>; onDone: () => void
}) => {
    // порядок кнопок случайный; считаем после монтирования
    const [order, setOrder] = useState<Face[]>([])
    useEffect(() => { setOrder(options.length > 2 ? shuffle(options) : Math.random() < 0.5 ? [...options] : [...options].reverse()) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const [found, setFound] = useState<Face[]>([])
    const [bad, setBad] = useState<Face[]>([])
    const [last, setLast] = useState<Face | null>(null)
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])
    const done = found.length === answers.length
    const paint = (right: Face[], red?: Face) => st.set({
        faces: [...right.map((face) => ({ face, color: PLANE })), ...(red ? [{ face: red, color: BAD }] : [])],
        dot: red ? dotOn[red] ?? null : null,
    })
    const tap = (f: Face) => {
        if (done || found.includes(f) || bad.includes(f)) return
        clearTimeout(timer.current)
        if (answers.includes(f)) {
            const next = [...found, f]
            setFound(next); setLast(null); playJustClick(); paint(next)
            if (next.length === answers.length) { showAnswerMeme(true); combo(bad.length === 0); setTimeout(onDone, 1600) }
        } else {
            setBad([...bad, f]); setLast(f); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); paint(found, f)
            timer.current = setTimeout(() => paint(found), 1800)
        }
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <Prompt>{prompt}</Prompt>
            <div className={`drop-in-options grid gap-2 w-full max-w-[360px] ${options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {order.map((f) => {
                    const isOk = found.includes(f), isBad = bad.includes(f)
                    return (
                        <button key={f} type="button" onClick={() => tap(f)} disabled={isBad || isOk}
                            className="rounded-xl border-2 border-b-4 active:border-b-0 px-1 py-3 text-base font-black text-[#F2F7FB]"
                            style={{ background: isOk ? '#2B3F1E' : isBad ? '#3A1F1E' : '#1F2C32', borderColor: isOk ? OK : isBad ? BAD : '#37464F' }}>{FACE_BTN[f]}</button>
                    )
                })}
            </div>
            {done ? <Note ok>{ok}</Note>
                : last ? <Note ok={false}>{why[last] ?? 'Эта грань не подходит'}</Note>
                    : found.length > 0 && <Note ok>Одна есть. Ищем вторую</Note>}
        </div>
    )
}
const askFaces = (p: Omit<Parameters<typeof AskFaces>[0], 'onDone'>): Step => ({ k: 'show', render: (d) => <AskFaces {...p} onDone={d} /> })

// ===== Серии заданий на кубе (шаблон тренировки: счётчик, сложность) =====
type TapRound = { prompt: React.ReactNode; lines: { edge: EdgeKey; color: string }[]; answers: EdgeKey[]; why: (e: EdgeKey) => string; ok: (e: EdgeKey) => string; size?: number }
const TapSeries = ({ rounds, onDone }: { rounds: TapRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [hit, setHit] = useState<EdgeKey | null>(null)
    const [bad, setBad] = useState<EdgeKey | null>(null)
    const missed = useRef(false)
    const combo = useWalkthroughCombo()
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])
    const round = rounds[r]
    const ref = useBringIntoView(r)
    const tap = (e: EdgeKey) => {
        if (hit) return
        clearTimeout(timer.current)
        if (round.answers.includes(e)) {
            setHit(e); setBad(null); playJustClick(); showAnswerMeme(true); combo(!missed.current)
            setTimeout(() => {
                if (r + 1 >= rounds.length) { onDone(); return }
                missed.current = false; setR(r + 1); setHit(null)
            }, 2600)
        } else {
            missed.current = true
            setBad(e); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            timer.current = setTimeout(() => setBad(null), 1500)
        }
    }
    return (
        <div ref={ref} className="w-full flex flex-col items-center gap-2">
            <TrialDifficulty n={r + 1} total={rounds.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2">
                    <Prompt key={`q${r}`}>{round.prompt}</Prompt>
                    <CubeFig key={`c${r}`} size={round.size} bad={bad} onTap={tap}
                        lines={hit ? [...round.lines, { edge: hit, color: DIST }] : round.lines}
                        dist={hit && round.size !== undefined ? { edge: hit, text: String(round.size) } : undefined} />
                </div>
            }><TrialCounter n={r + 1} total={rounds.length} /></TrialDifficulty>
            {hit ? <Note ok>{round.ok(hit)}</Note> : bad && <Note ok={false}>{round.why(bad)}</Note>}
        </div>
    )
}

const WHY_SKEW: Record<'same' | 'cross' | 'parallel' | 'skew', string> = {
    same: 'Это само ребро. Нужно другое',
    cross: 'Эти пересекаются: есть общая точка',
    parallel: 'Эти параллельны: смотрят в одну сторону',
    skew: '',
}
const skewRound = (edge: EdgeKey): TapRound => ({
    prompt: <>Нажми на ребро, <HandUnderline c={GREEN}>скрещивающееся</HandUnderline> с <Mk c={FIRST}>{nm(edge)}</Mk></>,
    lines: [{ edge, color: FIRST }],
    answers: EDGE_KEYS.filter((e) => relation(edge, e) === 'skew'),
    why: (e) => WHY_SKEW[relation(edge, e)],
    ok: (e) => `Да! ${nm(e)} и ${nm(edge)} скрещиваются`,
})
const perpRound = (a: EdgeKey, b: EdgeKey, answer: EdgeKey, size: number): TapRound => ({
    prompt: <>Расстояние между <Mk c={FIRST}>{nm(a)}</Mk> и <Mk c={SECOND}>{nm(b)}</Mk>? Нажми на <HandUnderline c={DIST}>отрезок</HandUnderline></>,
    lines: [{ edge: a, color: FIRST }, { edge: b, color: SECOND }],
    answers: [answer],
    size,
    why: (e) => e === a || e === b ? 'Это сама прямая. Нужен отрезок между ними'
        : relation(a, e) === 'cross' && relation(b, e) === 'cross' ? 'Этот не под прямым углом'
            : 'Этот не соединяет обе прямые',
    ok: () => `${nm(answer)} под 90° к обеим. Расстояние ${size}`,
})

const DD: { edge: EdgeKey; color: string } = { edge: 'DD1', color: FIRST }
const BCl: { edge: EdgeKey; color: string } = { edge: 'BC', color: SECOND }
const PAIR = [DD, BCl]
const D1 = <Mk c={FIRST}>DD₁</Mk>
const B1 = <Mk c={SECOND}>BC</Mk>

const s1 = makeStory(), s2 = makeStory(), s3 = makeStory(), s4 = makeStory(), s5 = makeStory(), s6 = makeStory()

const scenes: Scene[] = [
    {
        title: 'Куб и две прямые', next: 'Принял вызов', parts: [
            { t: 'say', text: 'Это куб. Ребро 5', keep: true },
            cube(s1, { letters: 0, size: 5 }),
            deck(
                upd(s1, { letters: 4 }),
                pause(2300),
                upd(s1, { letters: 8 }),
                pause(2300),
                line(<>Берём ребро {D1}</>),
                upd(s1, { lines: [DD] }),
                pause(1300),
                line(<>И ребро {B1}</>),
                upd(s1, { lines: PAIR }),
                pause(1500),
                line(<>Чему равно <HandUnderline c={DIST}>расстояние</HandUnderline> между {D1} и {B1}?</>),
            ),
        ],
    },
    {
        title: 'Скрещиваются', next: 'Скрещивающиеся вижу', parts: [
            { t: 'say', text: 'Сначала: что это за прямые?', keep: true },
            cube(s2, { lines: PAIR, extend: true }),
            deck(
                choice({ prompt: 'DD₁ и BC пересекаются?', options: ['Нет', 'Да'], correct: 'Нет', hint: 'Общей точки нет: DD₁ спереди, BC сзади', ok: 'Верно, общих точек нет' }),
                choice({ prompt: 'Они параллельны?', options: ['Нет', 'Да'], correct: 'Нет', hint: 'DD₁ стоит, BC лежит: смотрят в разные стороны', ok: 'Верно, направления разные' }),
                line(<>Это <Mk c={GREEN}>скрещивающиеся</Mk> прямые</>),
                ack('Понял, не пересекаются и не параллельны'),
            ),
            { t: 'custom', label: 'Найди скрещивающееся', render: (d) => <TapSeries onDone={d} rounds={[skewRound('AA1'), skewRound('AB')]} /> },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Скрещивающиеся прямые:', 'не пересекаются', 'и не параллельны'] },
        ],
    },
    {
        title: 'Способ 1: плоскость', next: 'Плоскость нашёл: передняя', parts: [
            { t: 'say', text: 'Способ 1. Нужна плоскость' },
            { t: 'say', text: 'Через DD₁, параллельно BC', keep: true },
            cube(s3, { lines: PAIR }),
            deck(
                askFaces({
                    st: s3, prompt: <>Какие <HandUnderline c={PLANE}>две грани</HandUnderline> проходят через {D1}?</>,
                    options: ALL_FACES, answers: ['front', 'right'], ok: 'Передняя и правая',
                    why: { back: 'Задняя далеко: DD₁ в ней нет', left: 'Левая далеко: DD₁ в ней нет', ceiling: 'Потолок только касается точки D₁', floor: 'Пол только касается точки D' },
                }),
                pause(500),
                upd(s3, { faces: [] }),
                askFaces({
                    st: s3, prompt: <>А какая из них <HandUnderline c={PLANE}>параллельна</HandUnderline> {B1}?</>,
                    options: ['front', 'right'], answers: ['front'], ok: 'Передняя! BC её не задевает',
                    why: { right: 'BC протыкает правую в точке C' }, dotOn: { right: 'C' },
                }),
                askEdge({
                    st: s3, prompt: <>Докажем. Нажми на ребро передней грани, <HandUnderline c={SECOND}>параллельное</HandUnderline> {B1}</>,
                    answers: ['AD', 'A1D1'], patch: (e) => ({ lines: [...PAIR, { edge: e, color: SECOND }] }),
                    ok: (e) => `BC параллельна ${nm(e)}, значит и всей грани`,
                    why: (e) => relation('BC', e) === 'parallel' ? 'Параллельное, но не в передней грани' : e === 'BC' ? 'Это сама BC. Ищи на передней грани' : 'Не параллельно: смотрит в другую сторону',
                }),
            ),
        ],
    },
    {
        title: 'Прямая и плоскость', next: 'Способ 1 освоил', parts: [
            { t: 'say', text: 'Прямая DD₁ уже внутри плоскости', keep: true },
            cube(s4, { lines: PAIR, faces: [{ face: 'front', color: PLANE }] }),
            deck(
                line(<>Ищем от {B1} до этой грани</>),
                ack('Понял, меряем от BC до грани'),
                askEdge({
                    st: s4, prompt: <>Из точки <Mk c={SECOND}>B</Mk> прямо к грани. Нажми на <HandUnderline c={DIST}>отрезок</HandUnderline></>,
                    answers: ['AB'], patch: () => ({ lines: [...PAIR, { edge: 'AB', color: DIST }], angles: ['A'] }),
                    ok: () => 'AB смотрит в грань под 90°',
                    why: (e) => (EDGES[e] as readonly Vx[]).includes('B') ? 'Этот не идёт к передней грани' : 'Начни из точки B',
                }),
                askEdge({
                    st: s4, prompt: <>А из точки <Mk c={SECOND}>C</Mk>?</>,
                    answers: ['CD'], patch: () => ({ lines: [...PAIR, { edge: 'AB', color: DIST }, { edge: 'CD', color: DIST }] }),
                    ok: () => 'CD тоже под 90°',
                    why: (e) => (EDGES[e] as readonly Vx[]).includes('C') ? 'Этот не идёт к передней грани' : 'Начни из точки C',
                }),
                upd(s4, { lines: PAIR, angles: [], slide: true }),
                pause(3800),
                line(<>Из любой точки {B1} одинаково</>),
                ack('Понял, везде одно и то же'),
                choice({ prompt: 'Ребро 5. Расстояние?', options: ['$5$', '$5\\sqrt{2}$', '$10$'], correct: '$5$', hint: 'Этот отрезок — ребро куба', ok: 'Ровно ребро куба' }),
                upd(s4, { slide: false, lines: [...PAIR, { edge: 'CD', color: DIST }], dist: { edge: 'CD', text: '5' } }),
                pause(1500),
            ),
            { t: 'remember', title: 'СПОСОБ 1', lines: ['Плоскость через одну прямую', 'параллельно другой', 'Меряем от прямой до плоскости'] },
        ],
    },
    {
        title: 'А если наоборот', next: 'Ответ тот же: 5', parts: [
            { t: 'say', text: 'А если плоскость вести через BC?', keep: true },
            cube(s5, { lines: PAIR, size: 5 }),
            deck(
                askFaces({
                    st: s5, prompt: <>Грань через {B1}, параллельная {D1}</>,
                    options: ALL_FACES, answers: ['back'], ok: 'Задняя! DD₁ параллельна CC₁',
                    why: { floor: 'BC тут лежит, но DD₁ протыкает пол в D', front: 'В передней нет BC', right: 'В правой только точка C, не вся BC', left: 'В левой только точка B, не вся BC', ceiling: 'Потолок: BC в нём нет' },
                    dotOn: { floor: 'D' },
                }),
                choice({ prompt: 'От DD₁ до задней грани?', options: ['$5$', '$10$', '$0$'], correct: '$5$', hint: 'Из D прямо назад идёт ребро DC', ok: 'Снова 5. Как ни крути' }),
                upd(s5, { lines: [...PAIR, { edge: 'CD', color: DIST }], dist: { edge: 'CD', text: '5' } }),
                pause(1500),
            ),
            clipPart('dicaprio-glass'),
        ],
    },
    {
        title: 'Способ 2: перпендикуляр', next: 'Два способа в кармане', parts: [
            { t: 'say', text: 'Способ 2. Вообще без плоскости' },
            { t: 'say', text: 'Нужен отрезок под 90° к обеим', keep: true },
            cube(s6, { lines: PAIR }),
            deck(
                askEdge({
                    st: s6, prompt: <>Нажми на отрезок от {B1} к {D1}</>,
                    answers: ['CD'], patch: () => ({ lines: [...PAIR, { edge: 'CD', color: DIST }] }),
                    ok: () => 'CD: от точки C до точки D',
                    why: (e) => e === 'BC' || e === 'DD1' ? 'Это сама прямая' : 'Этот не соединяет обе прямые',
                }),
                line(<>Проверим угол с {B1}</>),
                upd(s6, { faces: [{ face: 'floor', color: PLANE }], angles: ['C'] }),
                pause(1400),
                choice({ prompt: 'Угол между CD и BC?', options: ['90°', '45°', '60°'], correct: '90°', hint: 'Пол — это квадрат', ok: 'Угол квадрата' }),
                line(<>Теперь угол с {D1}</>),
                upd(s6, { faces: [{ face: 'right', color: PLANE }], angles: ['C', 'D'] }),
                pause(1400),
                choice({ prompt: 'Угол между CD и DD₁?', options: ['90°', '45°', '60°'], correct: '90°', hint: 'Правая грань — тоже квадрат', ok: 'Тоже угол квадрата' }),
                upd(s6, { faces: [], size: 5 }),
                choice({ prompt: 'Расстояние между DD₁ и BC?', options: ['$5$', '$5\\sqrt{2}$', '$10$'], correct: '$5$', hint: 'Это длина CD, а CD — ребро', ok: 'Тот самый вопрос из начала. Решён!' }),
                upd(s6, { dist: { edge: 'CD', text: '5' } }),
                pause(1500),
            ),
            { t: 'remember', title: 'СПОСОБ 2', lines: ['Отрезок от прямой до прямой', 'под 90° к обеим', 'Его длина — расстояние'] },
        ],
    },
    {
        title: 'Теперь сам', next: 'Расстояния щёлкаю', parts: [
            { t: 'say', text: 'Теперь сам. Прямые каждый раз новые' },
            {
                t: 'custom', label: 'Найди расстояние', render: (d) => <TapSeries onDone={d} rounds={[
                    perpRound('AA1', 'BC', 'AB', 4),
                    perpRound('AB', 'CC1', 'BC', 7),
                    perpRound('A1D1', 'CC1', 'C1D1', 3),
                    perpRound('AA1', 'B1C1', 'A1B1', 8),
                ]} />,
            },
            { t: 'say', text: 'Скрещивались, да не на того напали' },
            clipPart('gosling-hand'),
        ],
    },
]

// правый отступ — чтобы крупный котик «сложности» не наезжал на букву C
const pairFig = (a: EdgeKey, b: EdgeKey, size?: number) => <div className="w-full pr-5"><CubeFig size={size} lines={[{ edge: a, color: FIRST }, { edge: b, color: SECOND }]} /></div>
const T = (text: string, options: string[], answer: string, hint: string, figure: React.ReactNode) => ({ tag: 'Расстояние', hideTag: true, text, options, answer, hint, figure, noHint: true })

export const SKEW_LINES: SceneLesson = {
    question: 'Расстояние между скрещивающимися прямыми',
    mascot: 'Скрещивающиеся прямые',
    last: 'Прямые покорены',
    scenes,
    trials: [
        T('AB и CC₁. Они…', ['Скрещиваются', 'Параллельны', 'Пересекаются'], 'Скрещиваются', 'Общей точки нет, направления разные', pairFig('AB', 'CC1')),
        T('Ребро 6. Расстояние между AA₁ и CD?', ['$6$', '$6\\sqrt{2}$', '$12$'], '$6$', 'AD под 90° к обеим', pairFig('AA1', 'CD', 6)),
        T('Грань через AA₁, параллельная BC?', ['Передняя', 'Левая', 'Пол'], 'Передняя', 'BC параллельна AD, а AD спереди', pairFig('AA1', 'BC')),
        T('Не пересекаются и не параллельны. Кто они?', ['Скрещивающиеся', 'Бывшие', 'Я и мой режим сна', 'Обиженные прямые'], 'Скрещивающиеся', 'Драма тут ни при чём, это геометрия', pairFig('DD1', 'AB')),
        T('Какой отрезок под 90° и к A₁B₁, и к DD₁?', ['A₁D₁', 'A₁D', 'B₁D'], 'A₁D₁', 'Нужен угол 90° с обеими прямыми', pairFig('A1B1', 'DD1')),
        T('Ребро 9. Расстояние между BB₁ и A₁D₁?', ['$9$', '$9\\sqrt{2}$', '$18$'], '$9$', 'Общий перпендикуляр — ребро A₁B₁', pairFig('BB1', 'A1D1', 9)),
        { tag: 'Десерт', hideTag: true, text: 'Какое теперь расстояние до ста баллов?', options: ['Одно ребро куба', 'Короткий перпендикуляр', 'Уже почти пересеклись', 'Скрещиваемся, но это временно'], answer: 'Одно ребро куба', hint: '', allCorrect: true, noHint: true },
    ],
}
