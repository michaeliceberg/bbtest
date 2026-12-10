'use client'

// Начало урока «Логарифмические неравенства»: знак логарифма по единице. Почти без слов.
//   WallDemo — перекидываешь a и b через единицу и видишь, как меняется знак.
//   SideGame — настоящие числа: куда прыгает каждое и какой знак.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, HeartCrack } from 'lucide-react'
import Latex from 'react-latex-next'
import 'katex/dist/katex.min.css'
import { Note, type Part } from '@/components/geometry/scene-engine'
import { Mk } from '@/components/geometry/plot-kit'
import { CORRECT_FEEDBACK_PHRASES } from '@/components/geometry/WalkthroughLog'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const A_COL = GGEGE_PALETTE.purple.button  // основание
const B_COL = GGEGE_PALETTE.teal.button    // аргумент
const PLUS = '#A1D151', MINUS = '#DC605B', GOLD = '#F2C35B'

type Dot = { key: 'a' | 'b'; label: string; x: number | null; calm?: boolean }   // x = null — ещё не на оси; calm — появиться без прыжка
const X0 = 30, X1 = 160, AY = 86           // где на оси 0, 1 и сама ось
// Обычная числовая ось со стрелкой вправо. spots — пустые точки, в одну из которых надо поставить число.
const Axis = ({ dots, heart, spots, bad, color, onSpot, around, onDot, invite }: {
    dots: Dot[]; heart?: { x: number; love: boolean } | null
    spots?: number[]; bad?: number | null; color?: string; onSpot?: (x: number) => void
    around?: [number, number] | null          // обвести двоих: они вместе
    onDot?: (key: 'a' | 'b') => void; invite?: boolean
}) => (
    <svg viewBox="0 0 320 128" className="w-full max-w-[380px] select-none overflow-visible">
        <line x1={4} y1={AY} x2={308} y2={AY} stroke="#F2F7FB" strokeWidth={3} strokeLinecap="round" />
        <path d={`M 318 ${AY} L 302 ${AY - 8} L 302 ${AY + 8} Z`} fill="#F2F7FB" />
        {[[X0, '0'], [X1, '1']].map(([x, t]) => (
            <g key={t}>
                <line x1={x as number} y1={AY - 9} x2={x as number} y2={AY + 9} stroke={t === '1' ? GOLD : '#F2F7FB'} strokeWidth={4} strokeLinecap="round" />
                <text x={x as number} y={AY + 32} textAnchor="middle" fill={t === '1' ? GOLD : '#F2F7FB'} fontSize={22} fontWeight={900}>{t}</text>
            </g>
        ))}
        {around && (
            <motion.rect key={around.join()} x={Math.min(...around) - 26} y={AY - 50} width={Math.abs(around[1] - around[0]) + 52} height={68} rx={34}
                fill="rgba(161,209,81,0.14)" stroke={PLUS} strokeWidth={4} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.6 }} />
        )}
        {/* настроение парочки: рядом — сердечко, врозь — разбитое */}
        {heart && (
            <g transform={`translate(${heart.x} 14)`}>
                <motion.g key={String(heart.love)} initial={{ scale: 0 }} animate={{ scale: heart.love ? [0, 1.5, 1, 1.18, 1] : [0, 1.4, 1] }} transition={{ duration: 0.8 }}>
                    {heart.love
                        ? <Heart x={-17} y={-17} width={34} height={34} color={PLUS} fill={PLUS} />
                        : <HeartCrack x={-17} y={-17} width={34} height={34} color={MINUS} strokeWidth={2.4} />}
                </motion.g>
            </g>
        )}
        {spots?.map((x) => (
            <g key={x} data-spot={x} style={{ cursor: 'pointer' }} onClick={() => onSpot?.(x)}>
                <circle cx={x} cy={AY} r={28} fill="transparent" />
                <circle cx={x} cy={AY} r={11} fill="#131D22" stroke={bad === x ? MINUS : color} strokeWidth={3} />
                {bad !== x && <circle cx={x} cy={AY} r={17} fill="none" stroke={color} strokeWidth={2} className="animate-sel-pulse" />}
            </g>
        ))}
        {dots.map((d) => d.x === null ? null : (
            <motion.g key={d.key} initial={{ x: d.x, opacity: 0 }} animate={{ x: d.x, opacity: 1 }} transition={{ x: { duration: 0.7, ease: 'easeInOut' } }}>
                {/* прыжок по дуге: при каждой смене места подпрыгивает */}
                <motion.g key={d.x} initial={{ y: 0 }} animate={{ y: d.calm ? 0 : [0, -40, 0, -7, 0] }} transition={{ duration: 0.95, times: [0, 0.37, 0.74, 0.87, 1] }}>
                    {onDot && (
                        <g data-letter={d.key} style={{ cursor: 'pointer' }} onClick={() => onDot(d.key)}>
                            <circle cy={AY - 16} r={30} fill="transparent" />
                            {invite && <circle cy={AY} r={16} fill="none" stroke={d.key === 'a' ? A_COL : B_COL} strokeWidth={2.5} className="animate-sel-pulse" />}
                        </g>
                    )}
                    <circle cy={AY} r={9} style={{ pointerEvents: 'none' }} fill={d.key === 'a' ? A_COL : B_COL} stroke="#131D22" strokeWidth={2.5} />
                    <text y={AY - 26} style={{ fontFamily: 'var(--font-nunito), sans-serif', pointerEvents: 'none' }} textAnchor="middle" dominantBaseline="central" fill={d.key === 'a' ? A_COL : B_COL} fontSize={26} fontWeight={900}
                        fontStyle={/[ab]/.test(d.label) ? 'italic' : undefined}>{d.label}</text>
                </motion.g>
            </motion.g>
        ))}
    </svg>
)

const logTex = (a: string, b: string, tail = '') => `$\\log_{\\color{${A_COL}}{${a}}} {\\color{${B_COL}}{${b}}}${tail}$`
// Знак стоит на месте и поворачивается: «>» ↔ «<»
const FlipSign = ({ plus }: { plus: boolean }) => (
    <motion.span className="inline-block w-[1.1em] h-[1.1em]" initial={false}
        animate={{ rotate: plus ? 0 : 180, scale: [1, 1.7, 1] }} transition={{ rotate: { type: 'spring', stiffness: 200, damping: 13 }, scale: { duration: 0.5 } }}>
        <svg viewBox="0 0 40 40" className="w-full h-full">
            <path d="M 9 7 L 31 20 L 9 33" fill="none" stroke={plus ? PLUS : MINUS} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </motion.span>
)
// Вступление: знак бывает и таким, и таким — переворачивается на глазах
const SignTease = ({ onDone }: { onDone: () => void }) => {
    const [plus, setPlus] = useState(true)
    useEffect(() => {
        const t = setTimeout(() => setPlus(false), 1500), t2 = setTimeout(onDone, 2800)
        return () => { clearTimeout(t); clearTimeout(t2) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-black text-[#F2F7FB]">
            <span className="whitespace-nowrap">log<sub className="italic text-[0.7em] align-baseline relative top-[0.3em] px-[2px]" style={{ color: A_COL }}>a</sub><i className="ml-2" style={{ color: B_COL }}>b</i></span>
            <FlipSign plus={plus} />
            <span>0</span>
        </div>
    )
}
export const signTease: Part = { t: 'custom', plain: true, render: (done) => <SignTease onDone={done} /> }

type Pos = { x: number; y: number }
// Сначала a и b спускаются из самого логарифма на ось — видно, что это те же самые буквы
const WallDemo = ({ onDone }: { onDone: () => void }) => {
    const [right, setRight] = useState({ a: true, b: true })      // по какую сторону от 1 стоит буква
    const [step, setStep] = useState(0)                            // сколько раз перекидывали
    const [mover, setMover] = useState<'a' | 'b' | null>(null)
    const [settled, setSettled] = useState<number | null>(null)   // на каком шаге буквы уже приземлились
    const [signAt, setSignAt] = useState<number | null>(null)     // знак меняется чуть позже сердечка
    const [shownPlus, setShownPlus] = useState(true)
    const [fly, setFly] = useState<{ key: 'a' | 'b'; from: Pos; to: Pos }[] | null>(null)
    const boxRef = useRef<HTMLDivElement>(null)
    const axisRef = useRef<HTMLDivElement>(null)
    const aRef = useRef<HTMLElement>(null), bRef = useRef<HTMLElement>(null)
    const finished = useRef(false)
    const x = (w: 'a' | 'b') => (right[w] ? 205 : 70) + (w === 'b' ? 55 : 0)
    const arrived = settled !== null
    const together = right.a === right.b
    const landed = settled === step

    useEffect(() => {
        const t = setTimeout(() => {
            const box = boxRef.current?.getBoundingClientRect()
            const svg = axisRef.current?.querySelector('svg')?.getBoundingClientRect()
            if (!box || !svg) return
            setFly(([['a', aRef], ['b', bRef]] as const).map(([key, ref]) => {
                const r = ref.current!.getBoundingClientRect()
                return {
                    key,
                    from: { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top },
                    to: { x: svg.left - box.left + (x(key) / 320) * svg.width, y: svg.top - box.top + ((AY - 26) / 128) * svg.height },
                }
            }))
        }, 900)
        const t2 = setTimeout(() => setSettled(0), 2100)
        return () => { clearTimeout(t); clearTimeout(t2) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    useEffect(() => {
        if (step === 0) return
        const t = setTimeout(() => setSettled(step), 1100)
        return () => clearTimeout(t)
    }, [step])
    useEffect(() => {
        if (settled === null) return
        const t = setTimeout(() => { setSignAt(settled); setShownPlus(together) }, 500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settled])
    // дальше пускаем, когда увидел пару слева (или наигрался)
    useEffect(() => {
        if (finished.current || signAt === null || signAt !== step) return
        if (!((together && !right.a) || step >= 4)) return
        const t = setTimeout(() => { finished.current = true; onDone() }, 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [signAt])

    const toss = (key: 'a' | 'b') => {
        if (signAt !== step) return
        playJustClick(); setMover(key); setRight({ ...right, [key]: !right[key] }); setStep(step + 1)
    }
    const dot = (key: 'a' | 'b'): Dot => ({ key, label: key, x: arrived ? x(key) : null, calm: mover !== key })
    const hint = step === 0 ? 'Нажми на букву, перекинь её' : !together ? 'А теперь перекинь вторую' : null
    return (
        <div ref={boxRef} className="relative w-full flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-black text-[#F2F7FB]">
                <span className="whitespace-nowrap">
                    log<sub ref={aRef} className="italic text-[0.7em] align-baseline relative top-[0.3em] px-[2px]" style={{ color: A_COL }}>a</sub>
                    <i ref={bRef} className="ml-2" style={{ color: B_COL }}>b</i>
                </span>
                <span className="inline-flex w-[1.1em] justify-center" style={{ opacity: signAt === null ? 0 : 1 }}><FlipSign plus={shownPlus} /></span>
                <span style={{ opacity: signAt === null ? 0 : 1 }}>0</span>
            </div>
            <div ref={axisRef} className="w-full flex justify-center">
                <Axis dots={[dot('a'), dot('b')]} heart={landed ? { x: together ? (x('a') + x('b')) / 2 : X1, love: together } : null}
                    around={landed && together ? [x('a'), x('b')] : null} onDot={toss} invite={step === 0 && signAt === 0} />
            </div>
            <div className="min-h-[36px] text-xl md:text-2xl font-black text-[#F2F7FB] text-center">
                {landed && <span key={step}><Mk c={together ? PLUS : MINUS}>{together ? 'вместе' : 'раздельно'}</Mk> {together ? 'по одну сторону от 1' : 'по разные стороны'}</span>}
            </div>
            <div className="min-h-[28px] text-lg font-black text-[#8FA3AE] text-center">{signAt === step && !finished.current && hint}</div>
            {/* буквы, летящие из логарифма на ось */}
            {!arrived && fly?.map((f) => (
                <motion.span key={f.key} className="absolute left-0 top-0 w-0 h-0 flex items-center justify-center text-3xl font-black italic pointer-events-none"
                    style={{ color: f.key === 'a' ? A_COL : B_COL }}
                    initial={{ x: f.from.x, y: f.from.y, scale: 1 }} animate={{ x: f.to.x, y: f.to.y, scale: [1, 1.7, 1] }}
                    transition={{ duration: 1, ease: 'easeInOut', delay: f.key === 'b' ? 0.15 : 0 }}>{f.key}</motion.span>
            ))}
        </div>
    )
}
export const wallDemo: Part = { t: 'custom', label: 'Забор на единице', render: (done) => <WallDemo onDone={done} /> }

// ===== Настоящие числа =====
type Num = { tex: string; label: string; v: number }
export type SideRound = { a: Num; b: Num; place?: boolean }   // place — сначала сам расставляет числа по сторонам
export const num = (label: string, v: number, tex = label.replace(',', '{,}')): Num => ({ tex, label, v })

// места на оси: по две с каждой стороны от единицы, меньшее — левее
const places = (r: SideRound) => {
    const a = r.a.v > 1, b = r.b.v > 1
    if (a !== b) return { a: a ? 225 : 95, b: b ? 225 : 95 }
    const base = a ? 205 : 70, aFirst = r.a.v < r.b.v
    return { a: base + (aFirst ? 0 : 55), b: base + (aFirst ? 55 : 0) }
}

const SideGame = ({ rounds, onDone }: { rounds: SideRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [placed, setPlaced] = useState(0)        // сколько чисел уже на оси
    const [bad, setBad] = useState<number | null>(null)
    const [badSign, setBadSign] = useState<boolean | null>(null)
    const [ok, setOk] = useState(false)
    const [praise, setPraise] = useState('')
    const round = rounds[r]
    const plus = (round.a.v > 1) === (round.b.v > 1)
    const placing = !!round.place && placed < 2
    const cur = placed === 0 ? round.a : round.b
    const at = places(round)
    // две пустые точки: верное место числа и обманка по другую сторону от единицы
    const right = placed === 0 ? at.a : at.b
    let wrong = right > X1 ? 95 : 225
    if (placed === 1 && Math.abs(wrong - at.a) < 35) wrong = wrong < X1 ? 55 : 275
    const spot = (x: number) => {
        if (x !== right) { setBad(x); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        playJustClick(); setBad(null); setPlaced(placed + 1)
    }
    const sign = (p: boolean) => {
        if (ok) return
        if (p !== plus) { setBadSign(p); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setBadSign(null); setOk(true); setPlaced(2); showAnswerMeme(true)
        setPraise(CORRECT_FEEDBACK_PHRASES[Math.floor(Math.random() * CORRECT_FEEDBACK_PHRASES.length)])
        setTimeout(() => {
            if (r + 1 >= rounds.length) { onDone(); return }
            setR(r + 1); setPlaced(0); setOk(false)
        }, 2200)
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-sm font-bold text-[#5C6B73]">{r + 1} из {rounds.length}</div>
            {/* знак встаёт прямо рядом с логарифмом */}
            <motion.div key={r} className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-black text-[#F2F7FB]" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                <Latex>{logTex(round.a.tex, round.b.tex)}</Latex>
                {ok
                    ? <motion.span style={{ color: plus ? PLUS : MINUS }} initial={{ scale: 3, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 14 }}>{plus ? '>' : '<'}</motion.span>
                    : <span className="inline-flex w-[1.1em] h-[1.1em] items-center justify-center rounded-lg border-[3px] border-dashed border-[#C385F7] text-3xl">
                        <span className="animate-slot-label" style={{ '--slot-c': '#C385F7' } as React.CSSProperties}>?</span>
                    </span>}
                <span>0</span>
            </motion.div>
            <Axis key={`w${r}`} dots={[
                { key: 'a', label: round.a.label, x: placed >= 1 ? at.a : null },
                { key: 'b', label: round.b.label, x: placed >= 2 ? at.b : null },
            ]} spots={placing ? [right, wrong].sort((m, n) => m - n) : undefined} bad={bad} color={placed === 0 ? A_COL : B_COL} onSpot={spot} />
            {placing && <div className="text-xl font-black text-[#F2F7FB] text-center">Где тут <Mk c={placed === 0 ? A_COL : B_COL}>{cur.label}</Mk>? Жми точку</div>}
            {!placing && !ok && (
                <div key={`z${r}`} className="drop-in-options grid grid-cols-2 gap-2 w-full max-w-[260px]">
                    {[true, false].map((p) => (
                        <button key={String(p)} type="button" onClick={() => sign(p)} disabled={badSign === p} aria-label={p ? 'больше' : 'меньше'}
                            className="rounded-xl border-2 border-b-4 active:border-b-0 py-2 text-4xl font-black text-[#F2F7FB]"
                            style={{ background: badSign === p ? '#3A1F1E' : '#1F2C32', borderColor: badSign === p ? MINUS : '#37464F', opacity: badSign === p ? 0.6 : 1 }}>{p ? '>' : '<'}</button>
                    ))}
                </div>
            )}
            {ok && <Note ok>{praise}</Note>}
            {(bad !== null || badSign !== null) && !ok && <Note ok={false}>{placing ? 'Сравни это число с единицей' : 'Посмотри: вместе они или врозь?'}</Note>}
        </div>
    )
}
export const sideGame = (label: string, rounds: SideRound[]): Part => ({ t: 'custom', label, render: (done) => <SideGame rounds={rounds} onDone={done} /> })

const Sticker = ({ src, onDone }: { src: string; onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 1300); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <motion.img src={src} alt="" draggable={false} className="select-none w-auto h-24"
            initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: [0, -5, 5, 0] }}
            transition={{ scale: { type: 'spring', stiffness: 300, damping: 12, delay: 0.4 }, rotate: { duration: 1.4, delay: 0.8, repeat: 1 } }} />
    )
}
export const sticker = (src: string): Part => ({ t: 'custom', plain: true, render: (done) => <Sticker src={src} onDone={done} /> })
