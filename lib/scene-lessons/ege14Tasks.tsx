'use client'

// ЕГЭ №14, задачи (по порядку видео): условие читается и рисуется на 3D-чертеже, потом решение сценами.
// Задача 1: куб, B₁N ⊥ CM (теорема о трёх перпендикулярах / признак прямой и плоскости).

import { EchoSector } from '@/components/geometry/angle-echo'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { motion } from 'framer-motion'
import type { Part, Scene } from '@/components/geometry/scene-engine'
import type { ChoiceRound } from '@/components/geometry/scene-engine'
import { EgeTaskCard, readWords } from '@/components/geometry/ege-task-card'
import { bounce, DARK, FONT, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson, SceneTrial } from './types'
import Latex from 'react-latex-next'
import {
    askTap, choice, cube, deck, fig, figOf, line, makeStory, mid, pause, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type FigProps, type Step, type Story, type V3,
    C_SHADOW,
} from './stereoKit'

const wordMs = (w: string) => 60 + 11 * w.length + (/[.:;]$/.test(w) ? 300 : /,$/.test(w) ? 150 : 0)

// ---------- Условие читается, рядом рисуется чертёж ----------
export type Beat3 = { patch?: Partial<FigProps>; wait?: number; step?: Step }
const CondDraw3 = ({ text, colors, st, beats, onDone }: { text: string; colors: Record<string, string>; st: Story; beats: Record<string, Beat3[]>; onDone: () => void }) => {
    const words = useMemo(() => readWords(text), [text])
    const [lit, setLit] = useState(0)
    const [focus, setFocus] = useState<string[]>([])
    const [stepNode, setStepNode] = useState<{ node: React.ReactNode; key: number } | null>(null)
    const state = useSyncExternalStore(st.subscribe, st.get, st.get)
    useEffect(() => {
        st.reset({})
        let dead = false
        const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
        void (async () => {
            await sleep(700)
            for (let i = 0; i < words.length; i++) {
                const { word, key, last } = words[i]
                if (dead) return
                setLit(i + 1)
                await sleep(wordMs(word))
                if (key && last) {
                    setFocus([key])
                    await sleep(1300)
                    for (const b of beats[key] ?? []) {
                        if (dead) return
                        if (b.patch) st.set(b.patch)
                        if (b.step && b.step.k === 'show') {
                            const s = b.step
                            await new Promise<void>((res) => setStepNode({ node: s.render(res), key: Date.now() }))
                            setStepNode(null)
                        }
                        await sleep(b.wait ?? 700)
                    }
                    await sleep(700)
                    if (i + 1 < words.length) setFocus([])
                }
            }
            if (!dead) onDone()
        })()
        return () => { dead = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <EgeTaskCard num={14} compact badge={false} text={text} lit={lit} focus={focus} markColors={colors} bounce />
            <div className="w-full flex justify-center min-h-[250px]">{state.solid && <SolidFig {...state} />}</div>
            {stepNode && <div key={stepNode.key} className="w-full flex flex-col items-center gap-3">{stepNode.node}</div>}
        </div>
    )
}
export const condDraw3 = (p: { text: string; colors: Record<string, string>; st: Story; beats: Record<string, Beat3[]>; next: string }): Scene => ({
    title: 'Условие', next: p.next, parts: [
        { t: 'custom', plain: true, keep: true, render: (d) => <CondDraw3 text={p.text} colors={p.colors} st={p.st} beats={p.beats} onDone={d} /> },
    ],
})

// ---------- Плоский чертёж пола (вид сверху): квадрат ABCD ----------
// Мир: A(0,0) слева внизу, D(1,0), C(1,1), B(0,1). Точки M — середина AB, N — середина AD, H — пересечение CM и BN.
const FW: Record<string, [number, number]> = { A: [0, 0], D: [1, 0], C: [1, 1], B: [0, 1], M: [0, 0.5], N: [0.5, 0], H: [0.2, 0.6] }
export type FloorProps = {
    names?: string[]
    lines?: { a: string; b: string; color: string; w?: number }[]
    tris?: { pts: string[]; color: string }[]
    texts?: { at: string; text: string; color: string; dx?: number; dy?: number }[]
    rights?: (string | { at: string; a: string; b: string })[]   // прямой угол: строка — старый значок у точки, объект — угол между лучами at→a и at→b
    ticks?: { a: string; b: string; n?: number; at?: number }[]  // n чёрточек на отрезке, at — доля пути от a до b (по умолчанию середина)
    angles?: { at: string; a: string; b: string; color: string; text: string; r?: number; label?: [number, number]; leader?: boolean }[]  // сектор угла с подписью
    world?: Record<string, [number, number]>
}
const FS = 190, FX = 58, FY = 34
const fpw = (w: Record<string, [number, number]>, k: string) => ({ x: FX + FS * w[k][0], y: FY + FS * (1 - w[k][1]) })
export const FloorFig = ({ names = ['A', 'B', 'C', 'D'], lines = [], tris = [], texts = [], rights = [], ticks = [], angles = [], world = FW }: FloorProps) => {
    const fp = (k: string) => fpw(world, k)
    return (
    <svg viewBox={`0 0 ${FS + 2 * FX} ${FS + 2 * FY}`} className="w-full max-w-[460px] select-none overflow-visible">
        {tris.map((t, i) => <motion.polygon key={`${t.pts.join('')}${i}`} points={t.pts.map((k) => `${fp(k).x},${fp(k).y}`).join(' ')} fill={t.color} stroke={t.color} strokeWidth={2} strokeLinejoin="round"
            initial={{ opacity: 0 }} animate={{ opacity: 1, fillOpacity: 0.3 }} transition={{ duration: 0.6 }} />)}
        <path d={['A', 'D', 'C', 'B'].map((k, i) => `${i ? 'L' : 'M'} ${fp(k).x} ${fp(k).y}`).join(' ') + ' Z'} fill="none" stroke="#C9D3D9" strokeWidth={2.5} strokeLinejoin="round" />
        {lines.map((l, i) => <motion.path key={`${l.a}${l.b}${l.color}${i}`} d={`M ${fp(l.a).x} ${fp(l.a).y} L ${fp(l.b).x} ${fp(l.b).y}`} stroke={l.color} strokeWidth={l.w ?? 5} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />)}
        {angles.map((g, i) => {
            const o = fp(g.at), pa = fp(g.a), pb = fp(g.b), r = g.r ?? 30
            const ua = { x: pa.x - o.x, y: pa.y - o.y }, ub = { x: pb.x - o.x, y: pb.y - o.y }
            const na = Math.hypot(ua.x, ua.y) || 1, nb = Math.hypot(ub.x, ub.y) || 1
            ua.x /= na; ua.y /= na; ub.x /= nb; ub.y /= nb
            const cr = ua.x * ub.y - ua.y * ub.x
            const A = { x: o.x + ua.x * r, y: o.y + ua.y * r }, B = { x: o.x + ub.x * r, y: o.y + ub.y * r }
            const arc = `A ${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${B.x} ${B.y}`
            const bx = ua.x + ub.x, by = ua.y + ub.y, bn = Math.hypot(bx, by) || 1
            const arcMid = { x: o.x + (bx / bn) * r, y: o.y + (by / bn) * r }
            const lp = g.label ? { x: o.x + g.label[0], y: o.y + g.label[1] } : { x: o.x + (bx / bn) * (r + 17), y: o.y + (by / bn) * (r + 17) }
            return (
                <g key={`${g.at}${g.a}${g.b}${i}`}>
                    <motion.path d={`M ${o.x} ${o.y} L ${A.x} ${A.y} ${arc} Z`} fill={g.color} stroke="none" initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} transition={{ duration: 0.5 }} />
                    <EchoSector d={`M ${o.x} ${o.y} L ${A.x} ${A.y} ${arc} Z`} ox={o.x} oy={o.y} color={g.color} fillOpacity={0.3} strokeWidth={0} delay={0.6} />
                    <motion.path d={`M ${A.x} ${A.y} ${arc}`} fill="none" stroke={g.color} strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                    {g.leader && <motion.line x1={arcMid.x} y1={arcMid.y} x2={lp.x} y2={lp.y} stroke={g.color} strokeWidth={2} strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} />}
                    <motion.text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={g.color} stroke={DARK} strokeWidth={4} paintOrder="stroke"
                        style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.3 }}>{g.text}</motion.text>
                </g>
            )
        })}
        {ticks.map((t, i) => {
            const p = fp(t.a), q = fp(t.b), f = t.at ?? 0.5, n = t.n ?? 1
            const mx = p.x + (q.x - p.x) * f, my = p.y + (q.y - p.y) * f, dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1
            const ux = dx / d, uy = dy / d
            return Array.from({ length: n }, (_, j) => {
                const sh = (j - (n - 1) / 2) * 7
                const cx = mx + ux * sh, cy = my + uy * sh
                return <motion.line key={`${t.a}${t.b}${i}${j}`} x1={cx - uy * 7} y1={cy + ux * 7} x2={cx + uy * 7} y2={cy - ux * 7} stroke="#F2F7FB" strokeWidth={3} strokeLinecap="round"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />
            })
        })}
        {rights.map((k) => {
            if (typeof k === 'string') { const p = fp(k); return <motion.path key={k} d={`M ${p.x + 10} ${p.y - 8} L ${p.x + 18} ${p.y - 2} L ${p.x + 9} ${p.y + 7}`} fill="none" stroke="#F2F7FB" strokeWidth={3} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} /> }
            const o = fp(k.at), pa = fp(k.a), pb = fp(k.b), sz = 13
            const na = Math.hypot(pa.x - o.x, pa.y - o.y) || 1, nb = Math.hypot(pb.x - o.x, pb.y - o.y) || 1
            const u = { x: (pa.x - o.x) / na, y: (pa.y - o.y) / na }, v = { x: (pb.x - o.x) / nb, y: (pb.y - o.y) / nb }
            return <motion.path key={`${k.at}${k.a}${k.b}`} d={`M ${o.x + u.x * sz} ${o.y + u.y * sz} L ${o.x + (u.x + v.x) * sz} ${o.y + (u.y + v.y) * sz} L ${o.x + v.x * sz} ${o.y + v.y * sz}`} fill="none" stroke="#F2F7FB" strokeWidth={3} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} />
        })}
        {['M', 'N', 'H', 'O'].filter((k) => names.includes(k)).map((k) => { const p = fp(k); return <circle key={`d${k}`} cx={p.x} cy={p.y} r={5} fill="#F2F7FB" stroke={DARK} strokeWidth={2} /> })}
        {names.map((k, i) => {
            const p = fp(k), out = k === 'A' ? [-14, 14] : k === 'B' ? [-14, -12] : k === 'C' ? [14, -12] : k === 'D' ? [14, 14] : k === 'M' ? [-16, 0] : k === 'N' ? [0, 18] : [12, -12]
            return <motion.text key={k} x={p.x + out[0]} y={p.y + out[1]} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill="#F2F7FB" stroke={DARK} strokeWidth={4} paintOrder="stroke"
                style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: (i % 4) * 0.4 }}>{k}</motion.text>
        })}
        {texts.map((t, i) => { const p = fp(t.at); return <motion.text key={`${t.text}${i}`} x={p.x + (t.dx ?? 0)} y={p.y + (t.dy ?? 0)} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={t.color} stroke={DARK} strokeWidth={4} paintOrder="stroke"
            style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.3 }}>{t.text}</motion.text> })}
    </svg>
    )
}

// ===================== Задача 1 =====================
const CUBE = cube(150)
const VERTS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const EX: Record<string, V3> = { M: mid(CUBE.V.A, CUBE.V.B), N: mid(CUBE.V.A, CUBE.V.D) }
export const rd = (prompt: string, options: string[], hint: string, ok?: string): ChoiceRound => {
    const n = Math.max(...options.map((o) => o.length))
    return { prompt, options, correct: options[0], hint, ok, ...(options.length === 4 && n <= 5 ? { row: true } : n <= 26 ? { pair: true } : { compact: true }) }
}
export const ch = (r: ChoiceRound): Step => choice(r)
const SEG_B1N = { a: 'B1', b: 'N', color: C_FIRST }
const SEG_CM = { a: 'C', b: 'M', color: C_SECOND }
const SEG_BN = { a: 'B', b: 'N', color: C_SHADOW }
const SEG_BB1 = { a: 'B', b: 'B1', color: C_GREEN }
const MARKS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1', 'M', 'N']

const COND1 = '{{c|В кубе $ABCDA_1B_1C_1D_1$}} {{m|точки $M$ и $N$ — середины рёбер $AB$ и $AD$ соответственно.}}\n{{a|а) Докажите, что прямые $B_1N$ и $CM$ перпендикулярны.}}'
const COL1 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const k0 = makeStory(), k1 = makeStory(), k2 = makeStory()
const f1 = makeStory<FloorProps>()
const tapAll = [T('A', 'A1'), T('B', 'B1'), T('C', 'C1'), T('D', 'D1'), T('A', 'B'), T('B', 'C'), T('C', 'D'), T('A', 'D')]
const FLOOR_POLY = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }

// Шпаргалка: факты задачи над чертежом, нужная в этот момент фишка подпрыгивает золотой рамкой (CLAUDE.md, «Шпаргалка в каждой сцене решения»)
export type PadState = { items: string[]; hot: number[] }
const p2 = makeStory<PadState>(), p3 = makeStory<PadState>(), p4 = makeStory<PadState>()
const GOLD = '#F2C35B'
export const TaskPad = ({ items, hot = [] }: { items: string[]; hot?: number[] }) => (
    <div className="flex w-full flex-wrap items-center justify-center gap-1.5">
        <span className="mr-1 text-[11px] font-black uppercase tracking-wide text-[#6E8591]">Шпаргалка</span>
        {items.map((x, i) => {
            const on = hot.includes(i)
            return (
                <motion.span key={x} initial={{ opacity: 0, scale: 0.4 }}
                    animate={on ? { opacity: 1, scale: 1, y: [0, -6, 0] } : { opacity: 1, scale: 1, y: 0 }}
                    transition={on ? { y: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' }, default: { type: 'spring', stiffness: 380, damping: 13 } } : { type: 'spring', stiffness: 380, damping: 13 }}
                    className="rounded-lg border-2 px-2.5 py-1 text-base font-black text-[#F2F7FB]" style={{ borderColor: on ? GOLD : '#2C3A41', background: on ? '#3A3216' : '#1B262C' }}>
                    <Latex>{x}</Latex>
                </motion.span>
            )
        })}
    </div>
)
const PadView = ({ st, init, onDone }: { st: Story<PadState>; init: PadState; onDone: () => void }) => {
    const [ready, setReady] = useState(false)
    const state = useSyncExternalStore(st.subscribe, st.get, st.get)
    useEffect(() => { st.reset(init); setReady(true); const t = setTimeout(onDone, 500); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return ready ? <TaskPad items={state.items} hot={state.hot} /> : null
}
export const padPart = (st: Story<PadState>, items: string[], hot: number[] = []): Part => ({ t: 'custom', plain: true, keep: true, render: (d) => <PadView st={st} init={{ items, hot }} onDone={d} /> })
export const pf = (st: Story<PadState>, items: string[], hot: number[] = []): Step => upd(st, { items, hot })

const P2 = ['Куб: рёбра равны', 'Нужно: B₁N ⊥ CM']
const P3 = ['Нужно: CM ⊥ BN', 'ABCD — квадрат']
const P4 = ['CM ⊥ BN', 'CM ⊥ BB₁']

const task1Scenes: Scene[] = [
    condDraw3({
        text: COND1, colors: COL1, st: k0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: CUBE, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'] }, wait: 2300 },
            ],
            m: [
                { patch: { letters: [...VERTS, 'M'], dots: [{ at: 'M', color: C_GREEN }] }, wait: 1800 },
                { step: ch(rd('Чему равны AM и MB?', ['AM = MB', 'AM вдвое больше MB', 'AM ⊥ MB'], 'M — середина: делит AB пополам', 'M — середина AB')), wait: 500 },
                { patch: { letters: [...VERTS, 'M', 'N'], dots: [{ at: 'M', color: C_GREEN }, { at: 'N', color: C_GREEN }] }, wait: 1800 },
            ],
            a: [
                { patch: { segs: [SEG_B1N] }, wait: 1800 },
                { patch: { segs: [SEG_B1N, SEG_CM] }, wait: 1800 },
            ],
        },
    }),
    {
        title: 'Что нужно доказать', next: 'Осталось доказать CM ⊥ BN', parts: [
            { t: 'say', text: 'Докажем B₁N ⊥ CM', keep: true },
            padPart(p2, P2),
            fig(k1, { solid: CUBE, extra: EX, letters: MARKS, dots: [{ at: 'M', color: C_GREEN }, { at: 'N', color: C_GREEN }], segs: [SEG_B1N, SEG_CM] }, 800),
            deck(
                line(<>Ребро <Mk c={C_GREEN}>BB₁</Mk> стоит на полу</>, 1600),
                askTap({
                    st: k1, solid: CUBE, extra: EX, prompt: <>Нажми на ребро <Mk c={C_GREEN}>BB₁</Mk></>,
                    targets: tapAll, answers: [1],
                    patch: () => ({ segs: [SEG_B1N, SEG_CM, SEG_BB1], polys: [FLOOR_POLY] }),
                    ok: () => 'BB₁ стоит на полу',
                    why: () => 'Это другое ребро. Нужно BB₁',
                }),
                pf(p2, [...P2, 'BB₁ ⊥ полу'], [2]),
                ch(rd('Под каким углом BB₁ к прямой CM на полу?', ['90°', '45°', 'Они параллельны'], 'Ребро куба стоит под 90° ко всему полу', 'BB₁ ⊥ CM')),
                pf(p2, [...P2, 'BB₁ ⊥ полу', 'BB₁ ⊥ CM']),
                line(<>Нужна ещё одна прямая под 90° к <Mk c={C_SECOND}>CM</Mk>: проведём <Mk c={C_GREEN}>BN</Mk></>, 2200),
                upd(k1, { segs: [SEG_B1N, SEG_CM, SEG_BB1, SEG_BN], polys: [FLOOR_POLY, { pts: ['N', 'B', 'B1'], color: C_FIRST, op: 0.3 }] }),
                pf(p2, [...P2, 'BB₁ ⊥ полу', 'BB₁ ⊥ CM', 'Если CM ⊥ BN'], [2, 3, 4]),
                ch(rd('Если CM ⊥ BN и CM ⊥ BB₁, то CM перпендикулярна…', ['Плоскости NBB₁', 'Плоскости пола', 'Прямой AB'], 'Две пересекающиеся прямые плоскости NBB₁ — это BN и BB₁', 'CM ⊥ плоскости NBB₁')),
                pf(p2, [...P2, 'BB₁ ⊥ полу', 'BB₁ ⊥ CM', 'Если CM ⊥ BN', 'CM ⊥ NBB₁'], [5]),
                ch(rd('B₁N лежит в плоскости NBB₁. Значит, CM и B₁N…', ['Перпендикулярны', 'Параллельны', 'Скрещиваются под 45°'], 'Прямая под 90° ко всей плоскости стоит под 90° к любой её прямой', 'Выходит, B₁N ⊥ CM, если докажем CM ⊥ BN')),
            ),
        ],
    },
    {
        title: 'Пол: CM ⊥ BN', next: 'CM ⊥ BN доказано', parts: [
            { t: 'say', text: 'Смотрим на пол сверху', keep: true },
            padPart(p3, P3),
            figOf(f1, { names: ['A', 'B', 'C', 'D'] }, (p) => <FloorFig {...p} />, 1800),
            deck(
                upd(f1, { names: ['A', 'B', 'C', 'D', 'M', 'N'], lines: [{ a: 'B', b: 'N', color: C_GREEN }, { a: 'C', b: 'M', color: C_SECOND }] }),
                pause(1800),
                line(<>Сравним <Mk c={C_FIRST}>△NAB</Mk> и <Mk c={C_FIND}>△MBC</Mk></>, 1600),
                upd(f1, { tris: [{ pts: ['N', 'A', 'B'], color: C_FIRST }, { pts: ['M', 'B', 'C'], color: C_FIND }] }),
                pf(p3, P3, [1]),
                ch(rd('Чему равны AB и BC?', ['Равны', 'AB вдвое больше', 'AB на 1 больше'], 'Пол — квадрат, у него все стороны равны', 'AB = BC')),
                pf(p3, [...P3, 'AB = BC']),
                upd(f1, { ticks: [{ a: 'B', b: 'A', at: 0.78 }, { a: 'B', b: 'C' }] }),
                ch(rd('AN и MB — половины сторон. Они…', ['Равны', 'AN больше', 'MB больше'], 'Половина от равных сторон — равные отрезки', 'AN = MB')),
                pf(p3, [...P3, 'AB = BC', 'AN = MB']),
                upd(f1, { ticks: [{ a: 'B', b: 'A', at: 0.78 }, { a: 'B', b: 'C' }, { a: 'A', b: 'N', n: 2 }, { a: 'M', b: 'B', n: 2 }] }),
                pf(p3, [...P3, 'AB = BC', 'AN = MB'], [2, 3]),
                ch(rd('Два прямоугольных треугольника равны по…', ['Двум катетам', 'Гипотенузе', 'Трём углам'], 'Катеты AB = BC и AN = MB', '△NAB = △MBC')),
                pf(p3, [...P3, 'AB = BC', 'AN = MB', '△NAB = △MBC']),
                line(<>Равны треугольники, значит, равны и углы. Пусть угол ABN = <Mk c={C_FIRST}>α</Mk></>, 2200),
                upd(f1, { angles: [{ at: 'B', a: 'A', b: 'N', color: C_FIRST, text: 'α', r: 34, label: [-32, 16], leader: true }, { at: 'C', a: 'B', b: 'M', color: C_FIRST, text: 'α', r: 34 }] }),
                pf(p3, [...P3, 'AB = BC', 'AN = MB', '△NAB = △MBC', '∠ABN = ∠BCM = α'], [5]),
                ch(rd('В △MBC угол C равен α, угол B — 90°. Угол M равен…', ['90° − α', 'α', '180° − α'], 'Сумма углов треугольника 180°', 'Угол M = 90° − α')),
                pf(p3, [...P3, 'AB = BC', 'AN = MB', '△NAB = △MBC', '∠ABN = ∠BCM = α', '∠BMC = 90° − α']),
                upd(f1, { angles: [{ at: 'B', a: 'A', b: 'N', color: C_FIRST, text: 'α', r: 34, label: [-32, 16], leader: true }, { at: 'C', a: 'B', b: 'M', color: C_FIRST, text: 'α', r: 34 }, { at: 'M', a: 'B', b: 'C', color: C_FIND, text: '90°−α', r: 24, label: [-42, -30], leader: true }], names: ['A', 'B', 'C', 'D', 'M', 'N', 'H'] }),
                pf(p3, [...P3, 'AB = BC', 'AN = MB', '△NAB = △MBC', '∠ABN = ∠BCM = α', '∠BMC = 90° − α'], [5, 6]),
                ch(rd('В △MHB углы α и 90° − α. Угол H равен…', ['90°', 'α', '180°'], 'Сумма углов 180°: 180° − α − (90° − α) = 90°', 'Угол H = 90°')),
                pf(p3, [...P3, 'AB = BC', 'AN = MB', '△NAB = △MBC', '∠ABN = ∠BCM = α', '∠BMC = 90° − α', '∠H = 90°'], [7]),
                upd(f1, { rights: [{ at: 'H', a: 'M', b: 'B' }] }),
                line(<>Значит, <Mk c={C_SECOND}>CM</Mk> ⊥ <Mk c={C_GREEN}>BN</Mk></>, 1600),
            ),
        ],
    },
    {
        title: 'Быстрый путь: ТТП', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Есть и быстрее', keep: true },
            padPart(p4, P4),
            fig(k2, { solid: CUBE, extra: EX, letters: MARKS, dots: [{ at: 'M', color: C_GREEN }, { at: 'N', color: C_GREEN }], segs: [SEG_B1N, SEG_CM], polys: [FLOOR_POLY] }, 1200),
            deck(
                line(<>B₁N — наклонная к полу. Где её <HandUnderline c={C_FIND}>тень</HandUnderline> на полу?</>, 2000),
                askTap({
                    st: k2, solid: CUBE, extra: EX, prompt: <>Нажми на тень B₁N на полу</>,
                    targets: [T('B', 'N'), T('B1', 'N'), T('A', 'B'), T('B', 'B1')], answers: [0], ghost: [0],
                    patch: () => ({ segs: [SEG_B1N, SEG_CM, SEG_BN, SEG_BB1] }),
                    ok: () => 'Тень — это BN',
                    why: () => 'Тень лежит на полу и идёт из N в B',
                }),
                pf(p4, [...P4, 'BN — тень B₁N'], [0, 2]),
                ch(rd('CM ⊥ BN, а BN — тень B₁N. Значит, CM и B₁N…', ['Перпендикулярны', 'Параллельны', 'Скрещиваются под 45°'], 'Теорема о трёх перпендикулярах: перпендикуляр к тени — перпендикуляр и к наклонной', 'B₁N ⊥ CM')),
                pf(p4, [...P4, 'BN — тень B₁N', 'B₁N ⊥ CM'], [3]),
            ),
            { t: 'remember', title: 'ТРИ ПЕРПЕНДИКУЛЯРА', lines: ['Прямая под 90° к тени наклонной', 'стоит под 90° и к самой наклонной'] },
        ],
    },
]

export const t1 = (text: string, options: string[], answer: string, hint: string, figure: React.ReactNode): SceneTrial =>
    ({ tag: 'Задача', hideTag: true, text, options, answer, hint, figure, noHint: true })
export const wrap = (n: React.ReactNode) => <div className="w-full flex justify-center">{n}</div>

export const E14_TASK1: SceneLesson = {
    question: 'ЕГЭ 14: задача, куб B₁N ⊥ CM',
    mascot: 'Куб и три перпендикуляра',
    last: 'Задача 1 решена',
    scenes: task1Scenes,
    trials: [
        t1('Какая прямая — тень B₁C на полу?', ['BC', 'B₁C₁', 'CC₁'], 'BC', 'Тень идёт вниз из B₁ в B, а C на полу', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR_POLY]} segs={[{ a: 'B1', b: 'C', color: C_FIRST }]} />)),
        t1('Чему равен угол между CM и BN?', ['90°', '45°', '60°'], '90°', 'Мы доказали: они перпендикулярны', wrap(<FloorFig names={['A', 'B', 'C', 'D', 'M', 'N', 'H']} lines={[{ a: 'B', b: 'N', color: C_GREEN }, { a: 'C', b: 'M', color: C_SECOND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты после этой задачи?', options: ['Три перпендикуляра, ноль слёз', 'Тень решила всё за меня', 'Куб понят, ёжик спокоен', 'Теперь вижу прямые под 90° везде'], answer: 'Три перпендикуляра, ноль слёз', hint: '', allCorrect: true, noHint: true },
    ],
}
