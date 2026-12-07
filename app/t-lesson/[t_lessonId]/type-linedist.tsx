// app/t-lesson/[t_lessonId]/type-linedist.tsx
//
// Урок «Расстояние до плоскости» (506, тип STEREOWALK). Переделан 2026-12-03 в стиле ТТП и урока про угол:
// всё определение — в первой сцене на одном чертеже (точка → дорожки к плоскости → самая короткая = перпендикуляр → ЗАПОМНИ),
// дальше действия: «Двигай конец отрезка» → «Где расстояние?» → куб (пол и стены) → «Собери Пифагора» → числа → задача ЕГЭ → квиз.
// Цвета: плоскость песочная, искомое расстояние фиолетовое, наклонная голубая, тень чёрная.

'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import 'katex/dist/katex.min.css'
import type { QuestionType } from './page'
import { pickWrongTryPhrase, LocalAnswerConfetti, CORRECT_COLOR, WRONG_COLOR, useWalkthroughCombo, RememberPlate } from '@/components/geometry/WalkthroughLog'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { Sticker, TypedLineWithParts, SceneBox, AckBtn, Blk, CubeTtp, SHD, P3, VB_W, VB_H, useAfterPerp, useLater, PLANES, type Plane, type ConceptQuizItem, type SceneProps, type QCand, type QK } from './type-ttpwalk'
import { StereoLesson, useTimers, Counter, Wrong, Good, Options, Txt, RightAt, OVAL } from './type-lineangle'

const DIST = GGEGE_PALETTE.purple.button
const SLANT = GGEGE_PALETTE.blue.button
const PLANE = '#E3CB94'
const INK = '#F2F7FB'
const HALO = '#10181C'
const NEU = '#9AA7B0'
type W3 = [number, number, number]

// ===================================================================
// ЧЕРТЁЖ: точка A над плоскостью, под ней H. Конец отрезка задаётся сдвигом от H: u — вдоль горизонтали экрана
// (направление 28° на земле, длины там настоящие), v — поперёк.
// ===================================================================
const AZ = (28 * Math.PI) / 180
const HW = { x: 6, y: 3.6 }
const HGT = 4
const floorPt = (u: number, v = 0) => P3(HW.x + u * Math.cos(AZ) - v * Math.sin(AZ), HW.y + u * Math.sin(AZ) + v * Math.cos(AZ), 0)
const H = floorPt(0)

type Seg = { id: string; u: number; v?: number; state?: 'idle' | 'ok' | 'bad' | 'dim'; n?: number }
type FigProps = {
    segs?: Seg[]; onSeg?: (id: string) => void
    // dist — перпендикуляр (фиолетовый, с прямым углом); slant — конец наклонной по горизонтали; shadow — тень наклонной
    dist?: boolean; slant?: number | null; shadow?: boolean; still?: boolean
    sides?: { dist?: string; slant?: string; shadow?: string; angle?: string }
    // mine — отрезок ученика (фиолетовый, со знаком 90° в нуле); h — высота точки A над плоскостью
    onDrag?: (u: number) => void; mine?: boolean; h?: number
}
const DistFig = ({ segs, onSeg, dist = false, slant = null, shadow = false, still = false, sides, onDrag, mine = false, h = HGT }: FigProps) => {
    const A = P3(HW.x, HW.y, h)
    const ref = useRef<SVGSVGElement>(null)
    const live = mine
    // по очереди: наклонная → перпендикуляр → тень → числа
    const { lead, shadowOn } = useAfterPerp(dist, shadow, still)
    const after = useLater(shadowOn, 800, still)
    const numbersOn = !shadow || after
    const S = slant === null ? null : floorPt(slant)
    const unit = floorPt(1).x - H.x
    const drag = (e: React.PointerEvent) => {
        const ctm = ref.current?.getScreenCTM()
        if (!ctm || !onDrag) return
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
        let u = Math.max(-4.4, Math.min(4.4, (p.x - H.x) / unit))
        for (const stop of [-3, 0, 3]) if (Math.abs(u - stop) < 0.35) u = stop
        onDrag(Math.round(u * 10) / 10)
    }
    const grow = (to: { x: number; y: number }, delay = 0) => ({
        initial: still || live ? false as const : { x2: A.x, y2: A.y }, animate: { x2: to.x, y2: to.y }, transition: { duration: live ? 0 : 0.7, delay, ease: 'easeInOut' as const },
    })
    return (
        <svg ref={ref} viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible', touchAction: onDrag ? 'none' : undefined }}>
            <motion.polygon points={OVAL} fill={hexToRgba(PLANE, 0.16)} stroke={hexToRgba(PLANE, 0.8)} strokeWidth={2} strokeLinejoin="round"
                initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} />
            {shadowOn && S && Math.abs(slant!) > 0.15 && (
                <motion.line x1={H.x} y1={H.y} stroke="#000" strokeOpacity={0.85} strokeWidth={10} strokeLinecap="round"
                    initial={still || live ? false : { x2: H.x, y2: H.y }} animate={{ x2: S.x, y2: S.y }} transition={live ? { duration: 0 } : { type: 'spring', bounce: 0.5, duration: 1 }} />
            )}
            {segs?.map((g, i) => {
                const end = floorPt(g.u, g.v)
                const st = g.state ?? 'idle'
                const col = st === 'ok' ? CORRECT_COLOR : st === 'bad' ? WRONG_COLOR : NEU
                const tap = !!onSeg && st === 'idle'
                const mid = { x: A.x + (end.x - A.x) * 0.72, y: A.y + (end.y - A.y) * 0.72 }
                return (
                    <g key={g.id} onClick={() => tap && onSeg?.(g.id)} style={{ cursor: tap ? 'pointer' : 'default', opacity: st === 'dim' ? 0.3 : 1, transition: 'opacity 0.4s' }}>
                        <motion.line x1={A.x} y1={A.y} stroke={col} strokeWidth={4.5} strokeLinecap="round" {...grow(end, i * 0.25)} />
                        <motion.circle cx={end.x} cy={end.y} r={5} fill={col} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 0.7 + i * 0.25 }} />
                        {tap && <line x1={mid.x} y1={mid.y} x2={end.x} y2={end.y} stroke="transparent" strokeWidth={26} />}
                        {g.n && (
                            <g>
                                <circle cx={mid.x} cy={mid.y} r={13} fill={st === 'idle' || st === 'dim' ? HALO : col} stroke={st === 'idle' ? '#F2C35B' : col} strokeWidth={2.5} />
                                <text x={mid.x} y={mid.y + 5} textAnchor="middle" fontSize={15} fontWeight={900} fill={st === 'idle' ? '#F2C35B' : st === 'dim' ? col : HALO}>{g.n}</text>
                            </g>
                        )}
                    </g>
                )
            })}
            {S && (
                <>
                    <motion.line x1={A.x} y1={A.y} stroke={mine ? DIST : SLANT} strokeWidth={5.5} strokeLinecap="round" {...grow(S)} />
                    {!mine && <circle cx={S.x} cy={S.y} r={5} fill={SLANT} />}
                    {!mine && <Txt p={{ x: S.x + (slant! < 0 ? -16 : 16), y: S.y + 12 }} text="O" size={17} still={still} />}
                </>
            )}
            {mine && slant === 0 && <RightAt o={H} p={A} q={floorPt(2)} />}
            {dist && (
                <>
                    <motion.line x1={A.x} y1={A.y} stroke={DIST} strokeWidth={6} strokeLinecap="round" {...grow(H, lead)} />
                    <RightAt o={H} p={A} q={floorPt(slant !== null && slant > 0 ? 2 : -2)} delay={still ? 0 : lead + 0.7} />
                    <motion.circle cx={H.x} cy={H.y} r={5} fill={INK} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : lead + 0.7 }} />
                    <Txt p={{ x: H.x, y: H.y + 19 }} text="H" size={17} still={still} delay={lead + 0.7} />
                </>
            )}
            <circle cx={A.x} cy={A.y} r={7.5} fill={INK} stroke={HALO} strokeWidth={2} />
            <Txt p={{ x: A.x, y: A.y - 20 }} text="A" size={20} still={still} />
            {numbersOn && sides?.dist && <Txt p={{ x: H.x + (slant !== null && slant > 0 ? -22 : 22), y: (A.y + H.y) / 2 + 8 }} text={sides.dist} color={DIST} size={20} still={still} />}
            {numbersOn && sides?.slant && S && <Txt p={{ x: (A.x + S.x) / 2 + (slant! < 0 ? -22 : 22), y: (A.y + S.y) / 2 - 12 }} text={sides.slant} color={SLANT} size={20} still={still} />}
            {numbersOn && sides?.shadow && S && <Txt p={{ x: (H.x + S.x) / 2, y: H.y + 21 }} text={sides.shadow} size={20} still={still} />}
            {numbersOn && sides?.angle && S && <Txt p={{ x: S.x + (slant! < 0 ? 40 : -40), y: S.y - 14 }} text={sides.angle} color={GGEGE_PALETTE.orange.button} size={18} still={still} />}
            {onDrag && S && (
                <g onPointerDown={(e) => { try { (e.currentTarget as Element).setPointerCapture(e.pointerId) } catch { /* ведём по move */ } }}
                    onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') drag(e) }} style={{ cursor: 'grab', touchAction: 'none' }}>
                    <circle cx={S.x} cy={S.y} r={32} fill="transparent" />
                    <motion.circle cx={S.x} cy={S.y} r={18} fill="none" stroke={DIST} strokeWidth={2.5} animate={{ opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 1.3, repeat: Infinity }} />
                    <circle cx={S.x} cy={S.y} r={10} fill={DIST} stroke={HALO} strokeWidth={2} />
                </g>
            )}
        </svg>
    )
}

// ===================================================================
// 1. ОДНА СЦЕНА: всё определение на одном чертеже
// ===================================================================
const WAYS: Seg[] = [{ id: 'l', u: -4.2 }, { id: 'r', u: 3.6 }, { id: 'f', u: 1.2, v: -2.8 }]
const MainScene = ({ onSettled }: SceneProps) => {
    // 0 чертёж · 1 «точка» · 2 вопрос · 3 кнопка · 4 дорожки · 5 перпендикуляр · 6 запомни
    const [st, setSt] = useState(0)
    const later = useTimers()
    const go = (n: number, ms = 0) => later(() => setSt((s) => Math.max(s, n)), ms)
    useEffect(() => { go(1, 1300) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <SceneBox>
            <DistFig segs={st >= 4 ? WAYS.map((w) => ({ ...w, state: st >= 5 ? 'dim' as const : 'idle' as const })) : undefined} dist={st >= 5} />
            {st >= 1 && (
                <Blk dim={st >= 4}>
                    <TypedLineWithParts parts={[{ text: 'Точка A висит над плоскостью' }]} onSettled={() => go(2, 600)} />
                </Blk>
            )}
            {st >= 2 && (
                <Blk dim={st >= 4}>
                    <TypedLineWithParts parts={[{ text: 'Какое до неё ' }, { sticker: 'расстояние', color: DIST }, { text: '? 🤔' }]} onSettled={() => go(3, 700)} />
                </Blk>
            )}
            {st === 3 && <AckBtn label="Измеряем" onClick={() => setSt(4)} />}
            {st >= 4 && (
                <Blk dim={st >= 5}>
                    <TypedLineWithParts parts={[{ text: 'Дорожек вниз — полно' }]} onSettled={() => go(5, 1300)} />
                </Blk>
            )}
            {st >= 5 && (
                <Blk dim={st >= 6}>
                    <TypedLineWithParts parts={[{ text: 'Берём самую короткую — ' }, { sticker: 'перпендикуляр', color: DIST }]} onSettled={() => { go(6, 1100); later(() => onSettled?.('Короче перпендикуляра нет'), 2600) }} />
                </Blk>
            )}
            {st >= 6 && (
                <>
                    <RememberPlate>
                        <span>Расстояние до плоскости —</span>
                        <span>это длина <span style={{ color: DIST }}>перпендикуляра</span></span>
                    </RememberPlate>
                    <LocalAnswerConfetti />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 2. ДВИГАЙ КОНЕЦ: длина меняется вживую
// ===================================================================
const lenText = (u: number) => String(Math.round(Math.hypot(HGT, u) * 10) / 10).replace('.', ',')
const DragScene = ({ onSettled }: SceneProps) => {
    const [u, setU] = useState(4.4)
    const [goal, setGoal] = useState(0)
    const [hit, setHit] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    useEffect(() => {
        if (hit || done) return
        if (goal === 0 ? u !== 0 : Math.abs(u) !== 3) return
        setHit(true); registerCombo(true)
        later(() => {
            if (goal === 1) { setDone(true); return }
            setGoal(1); setHit(false)
        }, 4000)
    }, [u, goal]) // eslint-disable-line react-hooks/exhaustive-deps
    const perp = u === 0
    return (
        <SceneBox>
            {!done && <Counter i={goal + 1} n={2} />}
            {!done && (
                <motion.div key={goal} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }} className="text-center text-2xl font-black text-[#F2F7FB]">
                    {goal === 0 ? <>Сделай <span style={{ color: DIST }}>самый короткий</span></> : <>Теперь длину <span style={{ color: DIST }}>5</span></>}
                </motion.div>
            )}
            <motion.div key={lenText(u)} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="text-3xl font-black tabular-nums" style={{ color: hit ? CORRECT_COLOR : INK }}>{lenText(u)}</motion.div>
            <DistFig mine={!(hit && goal === 1)} slant={u} dist={hit && goal === 1} shadow={hit && goal === 1} onDrag={hit || done ? undefined : setU} still={!(hit && goal === 1)}
                sides={hit && goal === 1 ? { dist: '4', shadow: '3' } : undefined} />
            {perp && <div className="text-sm font-bold text-[#9AA7B0]">Тут угол ровно 90°</div>}
            {!hit && !done && !perp && <div className="text-sm font-bold text-[#9AA7B0]">Тяни фиолетовую точку</div>}
            {hit && !done && <Good>{goal === 0 ? '4 — это и есть расстояние' : '3, 4, 5 — привет, Пифагор'}</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Любой косой путь длиннее ' }, { sticker: 'перпендикуляра', color: DIST }]} onSettled={() => onSettled?.('Косые пути не берём')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 3. ГДЕ РАССТОЯНИЕ? — тап по отрезку
// ===================================================================
const PICK_ROUNDS: Seg[][] = [
    [{ id: 'a', u: -3.8, n: 1 }, { id: 'ok', u: 0, n: 2 }, { id: 'b', u: 3.4, n: 3 }],
    [{ id: 'ok', u: 0, n: 1 }, { id: 'a', u: 1.7, n: 2 }, { id: 'b', u: 4.4, n: 3 }],
    [{ id: 'a', u: -4.4, n: 1 }, { id: 'b', u: -1.8, n: 2 }, { id: 'ok', u: 0, n: 3 }],
]
const WherePickScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const segs = PICK_ROUNDS[round].map((g) => ({ ...g, state: (solved ? (g.id === 'ok' ? 'ok' : 'dim') : bad.includes(g.id) ? 'bad' : 'idle') as Seg['state'] }))
    const tap = (id: string) => {
        if (solved || !typed) return
        if (id === 'ok') {
            registerCombo(bad.length === 0); setSolved(true); setWrong(null)
            later(() => {
                if (round + 1 >= PICK_ROUNDS.length) { setDone(true); return }
                setRound((x) => x + 1); setBad([]); setSolved(false)
            }, 2400)
        } else {
            registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase())
        }
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={PICK_ROUNDS.length} show={!!(typed && !done)} figure={<DistFig key={round} segs={segs} onSeg={typed && !done ? tap : undefined} />} />
            <Blk dim={done}>
                <TypedLineWithParts parts={[{ key: 'Какой отрезок' }, { text: ' — ' }, { sticker: 'расстояние', color: DIST }, { text: '?' }]} onSettled={() => later(() => setTyped(true), 300)} />
            </Blk>
            {wrong && !solved && !done && <Wrong text={wrong} />}
            {solved && !done && <Good>Стоит прямо, без наклона</Good>}
            {done && <TypedLineWithParts parts={[{ sticker: 'Перпендикуляр', color: DIST }, { text: ' виден издалека' }]} onSettled={() => onSettled?.('Не перепутаю')} />}
        </SceneBox>
    )
}

// ===================================================================
// 4. КУБ: от вершины до грани — тапаем ребро, потом называем число
// ===================================================================
const Q: Record<QK, W3> = { a: [0, 0, 0], d: [1, 0, 0], c: [1, 1, 0], b: [0, 1, 0], a1: [0, 0, 1], d1: [1, 0, 1], c1: [1, 1, 1], b1: [0, 1, 1] }
type CubeRound = { point: QK; face: QK[]; ask: string; ok: QK; others: QK[]; edge: number; options: string[] }
const CUBE_ROUNDS: CubeRound[] = [
    { point: 'd1', face: ['a', 'd', 'c', 'b'], ask: 'От B₁ до пола ABCD', ok: 'd', others: ['a', 'c'], edge: 6, options: ['6', '$6\\sqrt{2}$', '3'] },
    { point: 'c1', face: ['a', 'd', 'c', 'b'], ask: 'От C₁ до пола ABCD', ok: 'c', others: ['a', 'b'], edge: 9, options: ['9', '$9\\sqrt{3}$', '18'] },
    { point: 'd1', face: ['a', 'a1', 'b1', 'b'], ask: 'От B₁ до стены AA₁D₁D', ok: 'a1', others: ['a', 'b1'], edge: 4, options: ['4', '$4\\sqrt{2}$', '2'] },
]
const makeDistCube = (rounds: CubeRound[], summary: React.ComponentProps<typeof TypedLineWithParts>['parts'], nextLabel: string) => function DistCube({ onSettled }: SceneProps) {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [found, setFound] = useState(false)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const r = rounds[round]
    const cands: QCand[] = typed && !found
        ? [r.ok, ...r.others].map((k) => ({ id: k, a: r.point, b: k, seg: true, state: bad.includes(k) ? 'bad' : 'idle' }))
        : []
    const tap = (id: string) => {
        if (id === r.ok) {
            registerCombo(bad.length === 0); setFound(true); setWrong(null); later(() => setAsk(true), 1500)
        } else {
            registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase())
        }
    }
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= rounds.length) { setDone(true); return }
            setRound((x) => x + 1); setTyped(false); setBad([]); setFound(false); setAsk(false); setSolved(false)
        }, 2600)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={rounds.length} layout="overlay" figure={<CubeTtp key={round} letters edge={ask ? { a: 'a', b: 'a1', text: String(r.edge), side: 'left' } : null} face={r.face} dot={r.point} cands={cands} onCand={tap} solid={found ? { to: Q[r.ok], color: DIST } : null} />} />
            <Blk dim={done}>
                {!ask
                    ? <TypedLineWithParts key={`q-${round}`} parts={[{ text: r.ask + '. ' }, { key: 'Где' }, { text: ' ' }, { sticker: 'перпендикуляр', color: DIST }, { text: '?' }]} onSettled={() => later(() => setTyped(true), 300)} />
                    : <TypedLineWithParts key={`n-${round}`} parts={[{ text: `Ребро куба ${r.edge}. ` }, { sticker: 'Расстояние', color: DIST }, { text: '?' }]} />}
            </Blk>
            {wrong && !found && !done && <Wrong text={wrong} />}
            {ask && !done && <Options key={`o-${round}`} options={r.options} correct={String(r.edge)} onRight={right} />}
            {solved && !done && <Good>Это просто ребро</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={summary} onSettled={() => onSettled?.(nextLabel)} />
                </>
            )}
        </SceneBox>
    )
}
const CubeScene = makeDistCube(CUBE_ROUNDS, [{ text: 'Плоскостью может быть и ' }, { bold: 'стена' }], 'Стены меня не пугают')

// 4б. Все грани по очереди: правая, потолок, задняя, левая, передняя
const WALL_ROUNDS: CubeRound[] = [
    { point: 'a', face: PLANES.right.face, ask: 'От A до правой стенки', ok: 'd', others: ['c', 'd1'], edge: 5, options: ['5', '$5\\sqrt{2}$', '10'] },
    { point: 'd', face: PLANES.ceil.face, ask: 'От B до потолка', ok: 'd1', others: ['c1', 'a1'], edge: 8, options: ['8', '$8\\sqrt{2}$', '4'] },
    { point: 'a1', face: PLANES.back.face, ask: 'От A₁ до задней стенки', ok: 'b1', others: ['b', 'c1'], edge: 3, options: ['3', '$3\\sqrt{2}$', '6'] },
    { point: 'c1', face: PLANES.left.face, ask: 'От C₁ до левой стенки', ok: 'b1', others: ['a1', 'b'], edge: 7, options: ['7', '$7\\sqrt{3}$', '14'] },
    { point: 'c', face: PLANES.front.face, ask: 'От C до передней стенки', ok: 'd', others: ['a', 'a1'], edge: 10, options: ['10', '$10\\sqrt{2}$', '5'] },
]
const WallScene = makeDistCube(WALL_ROUNDS, [{ text: 'До любой грани — идём ' }, { bold: 'прямо в неё' }], 'Шесть граней покорены')

// 4в. Наоборот: отрезок есть — до какой грани это расстояние?
type Guess = { point: QK; to: QK; plane: Plane; options: Plane[] }
const GUESS_ROUNDS: Guess[] = [
    { point: 'd1', to: 'c1', plane: 'back', options: ['back', 'left', 'floor'] },
    { point: 'c', to: 'c1', plane: 'ceil', options: ['right', 'ceil', 'front'] },
    { point: 'a1', to: 'd1', plane: 'right', options: ['back', 'floor', 'right'] },
    { point: 'c', to: 'b', plane: 'left', options: ['left', 'front', 'ceil'] },
]
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
const GuessScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const r = GUESS_ROUNDS[round]
    useEffect(() => { later(() => setAsk(true), round === 0 ? 2800 : 1500) }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= GUESS_ROUNDS.length) { setDone(true); return }
            setRound((x) => x + 1); setAsk(false); setSolved(false)
        }, 2600)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={GUESS_ROUNDS.length} layout="overlay" figure={<CubeTtp key={round} letters face={solved || done ? PLANES[r.plane].face : []} dot={r.point} solid={{ to: Q[r.to], color: DIST }} />} />
            <Blk dim={done}>
                <TypedLineWithParts parts={[{ key: 'До какой грани' }, { text: ' это ' }, { sticker: 'расстояние', color: DIST }, { text: '?' }]} />
            </Blk>
            {ask && !done && <Options key={`o-${round}`} options={r.options.map((p) => cap(PLANES[p].name))} correct={cap(PLANES[r.plane].name)} onRight={right} />}
            {solved && !done && <Good>Отрезок упирается в неё под 90°</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Куда упёрся — до той и мерили' }]} onSettled={() => onSettled?.('Читаю куб насквозь')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 5. СОБЕРИ ПИФАГОРА
// ===================================================================
type Side = 'dist' | 'slant' | 'shadow'
const SIDE: Record<Side, { word: string; bg: string; ink: string }> = {
    dist: { word: 'расстояние', bg: DIST, ink: HALO },
    slant: { word: 'наклонная', bg: SLANT, ink: HALO },
    shadow: { word: 'тень', bg: '#0A1013', ink: INK },
}
const FORMULAS: { left: Side; sign: '+' | '−'; right: [Side, Side] }[] = [
    { left: 'slant', sign: '+', right: ['dist', 'shadow'] },
    { left: 'dist', sign: '−', right: ['slant', 'shadow'] },
    { left: 'shadow', sign: '−', right: ['slant', 'dist'] },
]
const Word = ({ s }: { s: Side }) => (
    <motion.span initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
        className="inline-block rounded-[3px] px-[4px] font-extrabold" style={{ background: SIDE[s].bg, color: SIDE[s].ink, boxShadow: s === 'shadow' ? 'inset 0 0 0 1px rgba(242,247,251,0.3)' : undefined }}>
        {SIDE[s].word}
    </motion.span>
)
const Slot = ({ value, active }: { value: Side | null; active: boolean }) => (
    <span className="flex h-11 w-[132px] items-center justify-center rounded-lg border-2 border-dashed text-base" style={{ borderColor: value ? CORRECT_COLOR : DIST, opacity: value || active ? 1 : 0.35 }}>
        {value ? <Word s={value} /> : <span className={cn('text-xl font-black', active && 'animate-slot-label')} style={{ color: DIST }}>?</span>}
    </span>
)
const PythScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [got, setGot] = useState<Side[]>([])
    const [bad, setBad] = useState<Side[]>([])
    const [wrong, setWrong] = useState<string | null>(null)
    const [ready, setReady] = useState(false)
    const [done, setDone] = useState(false)
    const [order, setOrder] = useState<Side[]>(['shadow', 'dist', 'slant'])
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    const f = FORMULAS[round]
    const drawn = useLater(true, 3300)
    useEffect(() => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)) }, [round, got.length])
    const pick = (s: Side) => {
        // в сумме порядок не важен, в разности — сначала уменьшаемое
        const ok = f.sign === '+' ? f.right.includes(s) && !got.includes(s) : s === f.right[got.length]
        if (!ok) { registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, s]); setWrong(pickWrongTryPhrase()); return }
        registerCombo(bad.length === 0); setBad([]); setWrong(null); setGot([...got, s])
        if (got.length === 1) later(() => {
            if (round + 1 >= FORMULAS.length) { setDone(true); return }
            setRound((x) => x + 1); setGot([])
        }, 2000)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={FORMULAS.length} show={!!(ready && !done)} figure={<DistFig dist slant={3} shadow />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ text: 'Тут прямоугольный треугольник' }]} onSettled={() => later(() => setReady(true), 500)} />}
            </Blk>
            {ready && !done && (
                <>
                    <div key={round} className="flex flex-col items-center gap-2 text-xl font-black text-[#F2F7FB]">
                        <span><Word s={f.left} />² =</span>
                        <span className="flex items-center gap-1.5">
                            <Slot value={got[0] ?? null} active={got.length === 0} /><span>²</span>
                            <span className="px-0.5 text-2xl">{f.sign}</span>
                            <Slot value={got[1] ?? null} active={got.length === 1} /><span>²</span>
                        </span>
                    </div>
                    {got.length < 2 && (
                        <div key={`t-${round}-${got.length}`} className="drop-in-options flex w-full flex-wrap justify-center gap-2">
                            {order.map((s) => (
                                <button key={s} type="button" disabled={bad.includes(s) || got.includes(s)} onClick={() => pick(s)}
                                    className={cn('rounded-xl border-2 px-3 py-2.5 text-base font-black', bad.includes(s) ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]', got.includes(s) && 'opacity-30')}>
                                    {SIDE[s].word}
                                </button>
                            ))}
                        </div>
                    )}
                    {wrong && got.length < 2 && <Wrong text={wrong} />}
                    {got.length === 2 && <Good>Собрано</Good>}
                </>
            )}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Две стороны есть — третья наша' }]} onSettled={() => onSettled?.('Пифагор одобряет')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 6. СЧИТАЕМ по числам
// ===================================================================
const NUM_ROUNDS: { slant: number; h: number; sides: NonNullable<FigProps['sides']>; correct: string; options: string[]; why: string }[] = [
    { slant: 4.5, h: 1.9, sides: { slant: '13', shadow: '12', dist: '?' }, correct: '5', options: ['5', '1', '25'], why: '169 − 144 = 25, корень — 5' },
    { slant: -3, h: 4, sides: { slant: '10', shadow: '6', dist: '?' }, correct: '8', options: ['8', '4', '16'], why: '100 − 36 = 64, корень — 8' },
    { slant: 4.33, h: 2.5, sides: { slant: '14', angle: '30°', dist: '?' }, correct: '7', options: ['7', '14', '28'], why: 'Катет против 30° — половина' },
]
const NumbersScene = ({ onSettled }: SceneProps) => {
    const [round, setRound] = useState(0)
    const [ask, setAsk] = useState(false)
    const [solved, setSolved] = useState(false)
    const [done, setDone] = useState(false)
    const later = useTimers()
    const r = NUM_ROUNDS[round]
    const drawn = useLater(true, 3300)
    useEffect(() => { later(() => setAsk(true), round === 0 ? 4600 : 3600) }, [round]) // eslint-disable-line react-hooks/exhaustive-deps
    const right = () => {
        setSolved(true)
        later(() => {
            if (round + 1 >= NUM_ROUNDS.length) { setDone(true); return }
            setRound((x) => x + 1); setAsk(false); setSolved(false)
        }, 2800)
    }
    return (
        <SceneBox>
            <Counter i={round + 1} n={NUM_ROUNDS.length} show={!!(!done)} figure={<DistFig key={round} dist slant={r.slant} h={r.h} shadow sides={{ ...r.sides, dist: solved || done ? r.correct : '?' }} />} />
            <Blk dim={done}>
                {drawn && <TypedLineWithParts parts={[{ text: 'Найди ' }, { sticker: 'расстояние', color: DIST }]} />}
            </Blk>
            {ask && !done && <Options key={`o-${round}`} options={r.options} correct={r.correct} onRight={right} />}
            {solved && !done && <Good>{r.why}</Good>}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={[{ text: 'Теперь — настоящая задача' }]} onSettled={() => onSettled?.('Давай ЕГЭ')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// 7. ЗАДАЧА ЕГЭ: от вершины C до диагонального сечения BDD₁B₁
// (буквы на чертеже: B — d, C — c, D — b)
// ===================================================================
const EGE_TEXT = '{{cube|В кубе ABCDA₁B₁C₁D₁ ребро равно 1.}}\nНайдите расстояние {{point|от точки C}} до {{plane|плоскости BDD₁B₁}}.'
const CENTER: W3 = [0.5, 0.5, 0]
const EgeScene = ({ onSettled }: SceneProps) => {
    // 0 условие · 1 кнопка-цель · 2 перпендикуляр (тап) · 3 диагональ AC · 4 половина · 5 ответ
    const [st, setSt] = useState(0)
    const [focus, setFocus] = useState<string | null>(null)
    const [showOpts, setShowOpts] = useState(false)
    const [bad, setBad] = useState<string[]>([])
    const [found, setFound] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const later = useTimers()
    const registerCombo = useWalkthroughCombo()
    // порядок: вопрос → пауза → подсветка условия → варианты
    const step = (n: number, key: string) => { setSt(n); setShowOpts(false); setFocus(null); later(() => setFocus(key), 1000); later(() => setShowOpts(true), 1900) }
    const cands: QCand[] = st === 2 && showOpts && !found
        ? ([['ok', 'b', CENTER], ['n1', 'd', undefined], ['n2', 'b', undefined]] as [string, QK, W3 | undefined][]).map(([id, to, p]) => ({ id, a: 'c', b: to, to: p, seg: true, state: bad.includes(id) ? 'bad' : 'idle' }))
        : []
    const tap = (id: string) => {
        if (id === 'ok') { registerCombo(bad.length === 0); setFound(true); setWrong(null); later(() => step(3, 'cube'), 2200) }
        else { registerCombo(false); playSound(WRONG_ANSWER_SOUND); setBad((b) => [...b, id]); setWrong(pickWrongTryPhrase()) }
    }
    return (
        <SceneBox>
            <EgeTaskCard text={EGE_TEXT} typed focus={focus} onTyped={() => later(() => setSt(1), 600)} />
            {st >= 1 && <CubeTtp letters edge={{ a: 'a', b: 'a1', text: '1', side: 'left' }} face={['d', 'b', 'b1', 'd1']} dot="c" cands={cands} onCand={tap} solid={found ? { to: CENTER, color: DIST } : null} />}
            {st === 1 && <AckBtn label="Найти расстояние" onClick={() => step(2, 'plane')} />}
            {st === 2 && <TypedLineWithParts key="s2" parts={[{ key: 'Где' }, { text: ' ' }, { sticker: 'перпендикуляр', color: DIST }, { text: ' из C?' }]} />}
            {st === 2 && wrong && !found && <Wrong text={wrong} />}
            {st === 3 && (
                <>
                    <TypedLineWithParts key="s3" parts={[{ text: 'Это половина AC. А вся AC = ?' }]} />
                    {showOpts && <Options key="o3" options={['$\\sqrt{2}$', '$2$', '$1$']} correct={'$\\sqrt{2}$'} onRight={() => later(() => step(4, 'point'), 1500)} />}
                </>
            )}
            {st === 4 && (
                <>
                    <TypedLineWithParts key="s4" parts={[{ text: 'Тогда ' }, { sticker: 'расстояние', color: DIST }, { text: ' = ?' }]} />
                    {showOpts && <Options key="o4" cols={2} options={['$\\dfrac{\\sqrt{2}}{2}$', '$\\sqrt{2}$', '$\\dfrac{1}{2}$', '$1$']} correct={'$\\dfrac{\\sqrt{2}}{2}$'} onRight={() => later(() => setSt(5), 1200)} />}
                </>
            )}
            {st >= 5 && (
                <>
                    <LocalAnswerConfetti />
                    <div className="text-center text-xl font-black text-[#F2F7FB]"><MathText>{'$\\dfrac{AC}{2} = \\dfrac{\\sqrt{2}}{2}$'}</MathText></div>
                    <TypedLineWithParts parts={[{ text: 'Задача ЕГЭ решена 🔥' }]} onSettled={() => onSettled?.('Я теперь рулетка')} />
                </>
            )}
        </SceneBox>
    )
}

// ===================================================================
// КВИЗ
// ===================================================================
const QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <><Sticker value="Расстояние" color={DIST} /> до плоскости — это…</>,
        renderOptions: () => ['Перпендикуляр', 'Любая наклонная', 'Тень'],
        correct: 0,
        feedback: 'Самый короткий путь — под 90°.',
    },
    {
        renderPrompt: () => <>Какой отрезок — <Sticker value="расстояние" color={DIST} />?</>,
        renderFigure: () => <DistFig segs={[{ id: 'a', u: -3.6, n: 1 }, { id: 'b', u: 0, n: 2 }, { id: 'c', u: 3.9, n: 3 }]} still />,
        renderOptions: () => ['Второй', 'Первый', 'Третий'],
        correct: 0,
        feedback: 'Он стоит прямо, значит самый короткий.',
    },
    {
        renderPrompt: () => <>Найди <Sticker value="расстояние" color={DIST} /></>,
        renderFigure: () => <DistFig dist slant={-4.3} h={2.3} shadow sides={{ slant: '17', shadow: '15', dist: '?' }} still />,
        renderOptions: () => ['8', '2', '32'],
        correct: 0,
        feedback: '289 − 225 = 64, корень — 8.',
    },
    {
        renderPrompt: () => <>Ребро 11. От A₁ до пола?</>,
        renderFigure: () => <CubeTtp letters edge={{ a: 'a', b: 'a1', text: '11', side: 'left' }} face={['a', 'd', 'c', 'b']} dot="a1" still />,
        renderOptions: () => ['11', '22', '5,5'],
        correct: 0,
        feedback: 'Это ребро AA₁.',
    },
    {
        renderPrompt: () => <>Точка лежит прямо в плоскости. <Sticker value="Расстояние" color={DIST} />?</>,
        renderOptions: () => ['0', '1', '90'],
        correct: 0,
        feedback: 'Идти никуда не надо: ноль.',
    },
    {
        renderPrompt: () => <>Ребро 4. От B до левой стенки?</>,
        renderFigure: () => <CubeTtp letters edge={{ a: 'a', b: 'a1', text: '4', side: 'left' }} face={PLANES.left.face} dot="d" still />,
        renderOptions: () => ['4', '8', '2'],
        correct: 0,
        feedback: 'Это ребро BA — прямо в стенку.',
    },
    {
        renderPrompt: () => <>Ребро 6. От D до потолка?</>,
        renderFigure: () => <CubeTtp letters edge={{ a: 'a', b: 'a1', text: '6', side: 'left' }} face={PLANES.ceil.face} dot="b" still />,
        renderOptions: () => ['6', '12', '3'],
        correct: 0,
        feedback: 'Вверх по ребру DD₁.',
    },
    {
        renderPrompt: () => <>Точка висит слишком высоко. Что делаем?</>,
        renderOptions: () => ['Перпендикуляр', 'Берём стремянку', 'Просим слезть', 'Мерим на глаз'],
        correct: 0,
        feedback: 'Высота любая — перпендикуляр достанет.',
    },
    {
        renderPrompt: () => <>Сколько теперь до 100 баллов?</>,
        renderOptions: () => ['Один перпендикуляр', 'Рукой подать', 'Кратчайшее из возможных', 'Уже дошёл, мерить нечего'],
        correct: 0,
        allCorrect: true,
        feedback: 'Ни одна точка не убежит.',
    },
]

// ===================================================================
const SCENES = [MainScene, DragScene, WherePickScene, CubeScene, WallScene, GuessScene, PythScene, NumbersScene, EgeScene]
const SCENE_LABELS = ['Что такое расстояние', 'Двигай конец', 'Где расстояние?', 'Куб: пол и стены', 'Все грани', 'До какой грани?', 'Собери Пифагора', 'Считаем', 'Задача ЕГЭ']

type Props = { question: QuestionType; onAnswer: (answer: string) => void; onComplete: (isCorrect: boolean) => void; isAdmin?: boolean }
export const TypeLineDist = (props: Props) => <StereoLesson {...props} scenes={SCENES} labels={SCENE_LABELS} quiz={QUIZ} />
