'use client'

// Рисунки и мини-сцены урока «Что такое конденсатор» (capacitor.tsx). Одна картинка на сцену: пластины / схема стоят
// наверху и дорисовываются, под ними растут формула и строки. Одна величина — один цвет (Q ниже).

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Typewriter } from '@/components/geometry/Typewriter'
import { FlightLayer, slotRect, useFlights } from '@/components/geometry/given-panel'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { playSound, WRONG_ANSWER_SOUND, playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { shuffleOptions, Note } from '@/components/geometry/scene-engine'
import { cn } from '@/lib/utils'
import { Btn } from './gasMKTArt'

export const Q = {
    C: GGEGE_PALETTE.purple.button,
    S: GGEGE_PALETTE.blue.button,
    d: GGEGE_PALETTE.orange.button,
    eps: GGEGE_PALETTE.teal.button,
    Q: GGEGE_PALETTE.green.button,
    E: '#F2C35B',
    U: GGEGE_PALETTE.raspberry.button,
    W: GGEGE_PALETTE.teal.button,
} as const
const DARK = '#10181C'
const INK = '#F2F7FB'
const WIRE = '#C9D6DE'
const PLUS = '#FFB86B'
const MINUS = '#7DD3FC'
const FONT = 'var(--font-nunito), sans-serif'
const LETTER = 'KaTeX_Math, "Times New Roman", serif'
const POP = { type: 'spring' as const, stiffness: 420, damping: 12 }

// ===== Строка с маркерами: [[S]], [[d]], [[ε]]… — буква сразу становится стикером, как только допечатана =====
const MARK: Record<string, string> = { C: Q.C, S: Q.S, d: Q.d, 'ε': Q.eps, Q: Q.Q, E: Q.E, U: Q.U, W: Q.W, '+': PLUS, '−': MINUS, I: Q.E, R: Q.C, 'ΔQ': Q.Q, 'Δt': Q.S }
export const marks = (t: string): React.ReactNode => t.split(/(\[\[[^\]]+\]\])/).map((p, i) => {
    const m = p.match(/^\[\[([^\]]+)\]\]$/)
    if (!m) return p
    return <span key={i} className="mx-0.5 inline-block rounded-[3px] px-[6px] font-black" style={{ background: MARK[m[1]] ?? Q.S, color: DARK }}>{m[1]}</span>
})
const Line = ({ text, onDone }: { text: string; onDone?: () => void }) => (
    <div className="w-full text-center text-2xl font-black leading-snug text-[#F2F7FB]">
        <Typewriter text={text} onDone={onDone} format={(t) => marks(t.replace(/(\[\[[^\]]*\]?|\[)$/, ''))} />
    </div>
)

// ===== Движок сцены: шаги идут по одному; строки копятся до нажатой кнопки =====
// ms — пауза после печати (или длительность анимации, если строки нет), btn — ждём кнопку, wait — ждём действие на рисунке
export type Step = { text?: string; ms?: number; btn?: string; wait?: boolean }
export const useScript = (steps: Step[], onDone: () => void) => {
    const [n, setN] = useState(0)
    const [typed, setTyped] = useState(false)
    const [ready, setReady] = useState(false)
    const finished = useRef(false)
    const step = steps[n]
    const shown = !step.text || typed
    const next = () => {
        setReady(false); setTyped(false)
        setN((v) => Math.min(v + 1, steps.length - 1))
    }
    useEffect(() => {
        if (!shown || step.wait) return
        const t = setTimeout(() => {
            if (step.btn) setReady(true)
            else if (n === steps.length - 1) { if (!finished.current) { finished.current = true; onDone() } }
            else next()
        }, step.ms ?? 900)
        return () => clearTimeout(t)
    }, [shown, n]) // eslint-disable-line react-hooks/exhaustive-deps
    // строки с последней нажатой кнопки или действия на рисунке
    let from = 0
    for (let i = 0; i < n; i++) if (steps[i].btn || steps[i].wait) from = i + 1
    const lines = (
        <div className="flex w-full flex-col items-center gap-2 empty:hidden">
            {steps.slice(from, n + 1).map((s, k) => s.text && (
                <Line key={from + k} text={s.text} onDone={from + k === n ? () => setTyped(true) : undefined} />
            ))}
        </div>
    )
    const button = ready && step.btn ? <Btn label={step.btn} onClick={() => {
        if (n === steps.length - 1) { setReady(false); finished.current = true; onDone() } else next()
    }} /> : null
    return { n, lines, button, next }
}

const fade = (on: boolean) => ({ opacity: on ? 1 : 0.2, transition: 'opacity .5s' })
export const Draw = ({ d, stroke = WIRE, width = 4, delay = 0, dur = 0.6 }: { d: string; stroke?: string; width?: number; delay?: number; dur?: number }) => (
    <motion.path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
        transition={{ pathLength: { delay, duration: dur, ease: 'easeInOut' }, opacity: { delay, duration: 0.01 } }} />
)
// буква величины на чертеже: вспрыгивает, с тёмной обводкой
export const Tag = ({ x, y, children, color, size = 30, delay = 0, slot, pale }: { x: number; y: number; children: string; color: string; size?: number; delay?: number; slot?: string; pale?: boolean }) => (
    <motion.g initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: pale ? 0.25 : 1 }} transition={{ ...POP, delay }}
        style={{ transformOrigin: `${x}px ${y}px` }}>
        <text data-slot={slot} x={x} y={y + size * 0.34} textAnchor="middle" fontSize={size} fontWeight={900} fontStyle="italic" fontFamily={LETTER}
            fill={color} stroke={DARK} strokeWidth={5} paintOrder="stroke">{children}</text>
    </motion.g>
)

// ===== Две пластины «в объёме» =====
const LEFT_PLATE = 'M112 74 L156 38 L156 162 L112 198 Z'
const RIGHT_PLATE = 'M196 74 L240 38 L240 162 L196 198 Z'
const Plate = ({ d, delay, still }: { d: string; delay: number; still?: boolean }) => (
    <g>
        <motion.path d={d} fill="#2B4252" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.6, duration: 0.3 }} />
        {still ? <path d={d} fill="none" stroke="#9FC4DC" strokeWidth={4} strokeLinejoin="round" /> : <Draw d={d} stroke="#9FC4DC" delay={delay} dur={0.7} />}
    </g>
)
// wires — провода нарисованы, dimWires — подсвечены только пластины; s / d — буквы и размер; only — «только это яркое»
export const Plates = ({ s, dim, dist, paleS, paleD, still }: { s?: boolean; dim?: 'S' | 'd' | 'all' | null; dist?: boolean; paleS?: boolean; paleD?: boolean; still?: boolean }) => (
    <svg viewBox="0 -8 360 216" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Две пластины конденсатора с проводами">
        <g style={fade(dim !== 'S' && dim !== 'd' && dim !== 'all')}>
            {/* левый провод уходит за пластину */}
            {still ? <path d="M16 118 H134" stroke={WIRE} strokeWidth={4} /> : <Draw d="M134 118 H16" delay={1.5} />}
        </g>
        <g style={fade(dim !== 'all')}>
            <Plate d={LEFT_PLATE} delay={0} still={still} />
            <Plate d={RIGHT_PLATE} delay={0.7} still={still} />
        </g>
        <g style={fade(dim !== 'S' && dim !== 'd' && dim !== 'all')}>
            {still ? <path d="M218 118 H344" stroke={WIRE} strokeWidth={4} /> : <Draw d="M218 118 H344" delay={1.5} />}
            <motion.circle cx={218} cy={118} r={5} fill={WIRE} initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} />
        </g>
        {s && (
            <g style={fade(dim !== 'd' && dim !== 'all')}>
                <Tag x={134} y={92} color={Q.S} delay={0.5} pale={paleS}>S</Tag>
                <Tag x={218} y={88} color={Q.S} delay={0.9} pale={paleS} slot="src-S">S</Tag>
            </g>
        )}
        {dist && (
            <g style={fade(dim !== 'S' && dim !== 'all')}>
                <Draw d="M156 38 V8" stroke={Q.d} width={2.5} dur={0.3} />
                <Draw d="M240 38 V8" stroke={Q.d} width={2.5} delay={0.3} dur={0.3} />
                <Draw d="M158 18 H238 M166 12 L158 18 L166 24 M230 12 L238 18 L230 24" stroke={Q.d} width={3} delay={0.65} dur={0.45} />
                <Tag x={198} y={2} color={Q.d} delay={1.15} pale={paleD} slot="src-d">d</Tag>
            </g>
        )}
    </svg>
)

// ===== Схема: конденсатор сверху, батарейка и ключ снизу =====
const PATH: [number, number][] = [[220, 100], [320, 100], [320, 250], [40, 250], [40, 100], [140, 100]]
const LEN = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]))
const TOTAL = LEN.reduce((a, b) => a + b, 0)
const TIMES = LEN.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1] + l / TOTAL], [0]).map((t) => Math.min(1, t))
export const ROWS = [48, 76, 124, 152]
const RUN = 1.3           // бег зарядов по цепи, с
const WAVE = 1.9          // одна порция зарядов, с
export const CHARGE_MS = Math.round(ROWS.length * WAVE * 1000 + 300)
const Flow = () => (
    <g>
        {ROWS.map((_, w) => [0, 1, 2, 3].map((k) => (
            <motion.circle key={`${w}-${k}`} r={4.5} fill={Q.E}
                initial={{ x: PATH[0][0], y: PATH[0][1], opacity: 0 }}
                animate={{ x: PATH.map((p) => p[0]), y: PATH.map((p) => p[1]), opacity: [0, 1, 1, 1, 1, 0] }}
                transition={{ duration: RUN, times: TIMES, ease: 'linear', delay: w * WAVE + k * 0.09 }} />
        )))}
    </g>
)
const Sign = ({ x, y, plus, delay }: { x: number; y: number; plus: boolean; delay: number }) => (
    <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay }} style={{ transformOrigin: `${x}px ${y}px` }}>
        <path d={plus ? `M${x - 8} ${y} H${x + 8} M${x} ${y - 8} V${y + 8}` : `M${x - 8} ${y} H${x + 8}`} stroke={plus ? PLUS : MINUS} strokeWidth={4.5} strokeLinecap="round" />
    </motion.g>
)
export type Circuit = {
    loop?: boolean          // провода к батарейке, батарейка и ключ
    closed?: boolean
    onKey?: () => void      // ключ можно нажать
    charge?: 'run' | 'done'
    q?: boolean
    field?: boolean
    u?: boolean
    dist?: boolean
    only?: 'field' | 'u' | null
    paleU?: boolean
    paleD?: boolean
    still?: boolean         // уже нарисованное показываем сразу
}
export const Scheme = ({ loop, closed, onKey, charge, q, field, u, dist, only, paleU, paleD, still }: Circuit) => {
    const run = charge === 'run'
    const base = fade(!only)
    const Seg = ({ d, delay }: { d: string; delay: number }) => still
        ? <path d={d} fill="none" stroke={WIRE} strokeWidth={4} strokeLinecap="round" />
        : <Draw d={d} delay={delay} dur={0.45} />
    return (
        <svg viewBox={loop ? '0 -22 360 318' : '0 -22 360 214'} className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Конденсатор на схеме">
            <g style={base}>
                {/* две палочки и провода */}
                {Seg({ d: 'M140 30 V170', delay: 0 })}
                {Seg({ d: 'M220 30 V170', delay: 0.35 })}
                {Seg({ d: 'M140 100 H40', delay: 0.7 })}
                {Seg({ d: 'M220 100 H320', delay: 0.7 })}
                {loop && <>
                    {Seg({ d: 'M40 100 V250 H166', delay: 0 })}
                    {Seg({ d: 'M320 100 V250 H286', delay: 0.3 })}
                    {Seg({ d: 'M192 250 H250', delay: 0.5 })}
                    {/* батарейка: длинная черта — плюс (слева), короткая толстая — минус */}
                    {Seg({ d: 'M166 226 V274', delay: 0.7 })}
                    <motion.path d="M192 238 V262" stroke={WIRE} strokeWidth={10} strokeLinecap="round" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} />
                    <text x={150} y={234} textAnchor="middle" fontSize={22} fontWeight={900} fill={PLUS} fontFamily={FONT}>+</text>
                    <text x={208} y={234} textAnchor="middle" fontSize={22} fontWeight={900} fill={MINUS} fontFamily={FONT}>−</text>
                </>}
            </g>
            {loop && (
                <g style={base}>
                    {/* ключ */}
                    <circle cx={250} cy={250} r={5} fill={WIRE} />
                    <circle cx={286} cy={250} r={5} fill={WIRE} />
                    <g style={{ transform: `rotate(${closed ? 0 : -34}deg)`, transformOrigin: '250px 250px', transition: 'transform .35s' }}>
                        <path d="M250 250 H286" stroke={onKey ? Q.E : WIRE} strokeWidth={5} strokeLinecap="round" />
                    </g>
                    <text x={268} y={286} textAnchor="middle" fontSize={18} fontWeight={900} fill={onKey ? Q.E : '#8A99A3'} fontFamily={FONT}>ключ</text>
                    {onKey && (
                        <g role="button" tabIndex={0} aria-label="Замкнуть ключ" className="cursor-pointer" onClick={onKey}
                            onKeyDown={(e) => { if (e.key === 'Enter') onKey() }}>
                            <motion.circle cx={268} cy={240} r={32} fill="none" stroke={Q.E} strokeWidth={3}
                                animate={{ scale: [1, 1.18, 1], opacity: [0.9, 0.35, 0.9] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ transformOrigin: '268px 240px' }} />
                            <rect x={226} y={196} width={90} height={96} fill="transparent" />
                        </g>
                    )}
                </g>
            )}
            {run && <path d="M220 100 H320 V250 H40 V100 H140" fill="none" stroke={Q.E} strokeWidth={2} strokeDasharray="6 8" opacity={0.55} />}
            {run && <Flow />}
            {charge && (
                <g style={base}>
                    {ROWS.map((y, i) => {
                        const at = run ? i * WAVE + RUN : 0
                        return (
                            <g key={y}>
                                <Sign x={122} y={y} plus delay={at} />
                                <Sign x={238} y={y} plus={false} delay={at} />
                            </g>
                        )
                    })}
                </g>
            )}
            {q && (
                <g style={base}>
                    <Tag x={96} y={40} color={Q.Q}>Q</Tag>
                    <Tag x={264} y={40} color={Q.Q} delay={0.4}>Q</Tag>
                </g>
            )}
            {field && (
                <g style={fade(!only || only === 'field')}>
                    {ROWS.map((y, i) => still
                        ? <path key={y} d={`M147 ${y} H212 M202 ${y - 7} L212 ${y} L202 ${y + 7}`} fill="none" stroke={Q.E} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                        : <Draw key={y} d={`M147 ${y} H212 M202 ${y - 7} L212 ${y} L202 ${y + 7}`} stroke={Q.E} width={3.5} delay={i * 0.4} dur={0.4} />)}
                    <Tag x={180} y={100} color={Q.E} delay={still ? 0 : ROWS.length * 0.4}>E</Tag>
                </g>
            )}
            {u && (
                <g style={fade(!only || only === 'u')}>
                    <Tag x={179} y={212} color={Q.U} size={32} pale={paleU} slot="src-U">U</Tag>
                </g>
            )}
            {dist && (
                <g style={base}>
                    <Draw d="M140 24 V6 M220 24 V6" stroke={Q.d} width={2.5} dur={0.3} />
                    <Draw d="M142 14 H218 M150 8 L142 14 L150 20 M210 8 L218 14 L210 20" stroke={Q.d} width={3} delay={0.35} dur={0.4} />
                    <Tag x={180} y={-4} color={Q.d} delay={0.8} pale={paleD} slot="src-d">d</Tag>
                </g>
            )}
        </svg>
    )
}

// ===== Кусочки формул =====
export const L = ({ c, children, slot }: { c?: string; children: React.ReactNode; slot?: string }) => (
    <motion.span data-slot={slot} className="inline-block font-serif text-4xl font-black italic leading-none" style={{ color: c ?? INK }}
        initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>{children}</motion.span>
)
export const Sym = ({ children }: { children: React.ReactNode }) => (
    <motion.span className="text-4xl font-black leading-none text-[#F2F7FB]" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>{children}</motion.span>
)
export const Bar = ({ on }: { on: boolean }) => (
    <motion.span className="block h-[4px] w-full rounded-full bg-[#F2F7FB]" initial={false} animate={{ scaleX: on ? 1 : 0, opacity: on ? 1 : 0 }} />
)
export const Frac = ({ num, den, bar = true }: { num: React.ReactNode; den: React.ReactNode; bar?: boolean }) => (
    <span className="inline-flex min-w-[3rem] flex-col items-center gap-1.5">
        <span className="flex h-11 items-center justify-center gap-1">{num}</span>
        <Bar on={bar} />
        <span className="flex h-11 items-center justify-center gap-1">{den}</span>
    </span>
)
// место, куда прилетит буква: невидимое, пока копия не долетела
export const Target = ({ slot, on, c, children }: { slot: string; on: boolean; c: string; children: string }) => (
    <span data-slot={slot} className="inline-block min-w-[1.6rem] text-center font-serif text-4xl font-black italic leading-none" style={{ color: c, opacity: on ? 1 : 0 }}>{children}</span>
)
// единица под буквой (появляется на шаге «в чём измеряется»)
export const Unit = ({ children }: { children: React.ReactNode }) => (
    <motion.span className="whitespace-nowrap text-base font-black text-[#9AA7B0]" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>{children}</motion.span>
)
const Col = ({ children, under, faded }: { children: React.ReactNode; under?: React.ReactNode; faded?: boolean }) => (
    <span className="inline-flex flex-col items-center gap-1" style={fade(!faded)}>
        <span className="flex h-11 items-center">{children}</span>
        <span className="flex min-h-[1.5rem] items-center">{under}</span>
    </span>
)

// ===== 1. Пластины → S → d → формула ёмкости → единицы → ε =====
const PLATE_STEPS: Step[] = [
    { ms: 2400 },
    { text: 'Это две пластины', ms: 300 },
    { text: 'площадью [[S]] каждая', ms: 700 },
    { ms: 1700, btn: 'Понял, площадь S' },
    { text: 'Расстояние между', ms: 100 },
    { text: 'пластинами равно [[d]]', ms: 700 },
    { ms: 1900, btn: 'Понял, расстояние d' },
    { text: 'Соберём формулу', ms: 500 },
    { ms: 2000 },                       // C = ε ε₀
    { ms: 1600 },                       // S летит в числитель
    { ms: 1600 },                       // черта, d летит в знаменатель
    { text: 'Это [[C]] — ёмкость', ms: 800, btn: 'Понял, C — ёмкость' },
    { text: '[[S]] измеряют в м²', ms: 700 },
    { text: '[[d]] — в метрах', ms: 700 },
    { text: '[[C]] — в фарадах', ms: 700, btn: 'Понял, C в фарадах' },
    { text: 'А что такое [[ε]]?', ms: 900 },
    { text: 'Диэлектрическая проницаемость', ms: 1000 },
    { text: 'В воздухе [[ε]] = 1', ms: 1100 },
    { text: 'ε₀ — постоянное число', ms: 900 },
]
export const PlatesStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(PLATE_STEPS, onDone)
    const { ref, flights, fly } = useFlights()
    const [got, setGot] = useState({ S: false, d: false })
    const [bar, setBar] = useState(false)
    useEffect(() => {
        const send = (k: 'S' | 'd') => {
            const from = slotRect(ref.current, 'src', k), to = slotRect(ref.current, 'f', k)
            if (!from || !to) { setGot((g) => ({ ...g, [k]: true })); return }
            fly(from, to, k, { italic: true, scale: 2, ms: 1000, onArrive: () => setGot((g) => ({ ...g, [k]: true })) })
        }
        if (n === 9) send('S')
        if (n === 10) { setBar(true); const t = setTimeout(() => send('d'), 450); return () => clearTimeout(t) }
    }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
    const epsOnly = n >= 15
    const dim = n === 3 ? 'S' : n === 6 ? 'd' : epsOnly ? 'all' : null
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <Plates s={n >= 3} dist={n >= 6} dim={dim} paleS={got.S && n <= 11} paleD={got.d && n <= 11} />
            {n >= 8 && (
                <div className="flex items-center justify-center gap-2">
                    <Col faded={epsOnly} under={n >= 14 && <Unit>Ф</Unit>}><L c={Q.C}>C</L></Col>
                    <Col faded={epsOnly}><Sym>=</Sym></Col>
                    <Col under={n >= 17 && <Unit>= 1</Unit>}><L c={Q.eps}>ε</L></Col>
                    <span style={fade(!epsOnly || n >= 18)} className="inline-flex flex-col items-center gap-1">
                        <span className="flex h-11 items-center"><L>ε<sub className="text-xl not-italic">0</sub></L></span>
                        <span className="flex min-h-[1.5rem] items-center" />
                    </span>
                    <span style={fade(!epsOnly)}>
                        <Frac bar={bar}
                            num={<><Target slot="f-S" on={got.S} c={Q.S}>S</Target>{n >= 12 && <Unit>м²</Unit>}</>}
                            den={<><Target slot="f-d" on={got.d} c={Q.d}>d</Target>{n >= 13 && <Unit>м</Unit>}</>} />
                    </span>
                </div>
            )}
            {lines}
            {n >= 18 && (
                <motion.div className="whitespace-nowrap text-lg font-black text-[#F2F7FB]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>
                    ε<sub>0</sub> = 8,85 · 10<sup>−12</sup> Ф/м
                </motion.div>
            )}
            {button}
            <FlightLayer flights={flights} />
        </div>
    )
}

// ===== 2. Плоская схема → ключ → заряды → Q → поле E =====
const CHARGE_STEPS: Step[] = [
    { ms: 900 },                                   // объёмный конденсатор
    { text: 'На схеме его рисуют проще', ms: 700 },
    { text: 'Две палочки и провода', ms: 1700, btn: 'Понял, две палочки' },
    { text: 'Подключим батарейку', ms: 1400 },
    { text: 'Нажми на ключ', wait: true },
    { ms: CHARGE_MS },
    { text: 'Слева [[+]], справа [[−]]', ms: 900 },
    { text: 'Это заряд [[Q]]', ms: 800 },
    { text: 'Его измеряют в кулонах, Кл', ms: 700, btn: 'Конденсатор заряжен' },
    { text: 'Между пластинами поле', ms: 2400 },
    { text: '[[E]] — напряжённость поля', ms: 900 },
    { text: 'Она идёт от [[+]] к [[−]]', ms: 900 },
]
export const ChargeStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button, next } = useScript(CHARGE_STEPS, onDone)
    return (
        <div className="flex w-full flex-col items-center gap-3">
            {n < 2
                ? <motion.div className="flex w-full justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Plates still /></motion.div>
                : <Scheme loop={n >= 3} closed={n >= 5} charge={n >= 5 ? (n === 5 ? 'run' : 'done') : undefined} q={n >= 7} field={n >= 9} only={n === 9 ? 'field' : null}
                    onKey={n === 4 ? () => { playJustClick(); next() } : undefined} />}
            {lines}
            {button}
        </div>
    )
}

// ===== 3. Напряжение U и E = U / d =====
const U_STEPS: Step[] = [
    { ms: 900 },
    { text: 'У батарейки есть', ms: 100 },
    { text: 'напряжение [[U]]', ms: 700 },
    { text: 'Его измеряют в вольтах, В', ms: 600, btn: 'Понял, это U' },
    { text: 'Тогда поле между пластинами:', ms: 500 },
    { ms: 1500 },                       // размер d и «E =»
    { ms: 1500 },                       // U летит наверх
    { ms: 1700 },                       // черта, d летит вниз
    { text: '[[E]] равно [[U]] делить на [[d]]', ms: 700 },
    { text: 'Единица поля — В/м', ms: 700 },
]
export const VoltStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(U_STEPS, onDone)
    const { ref, flights, fly } = useFlights()
    const [got, setGot] = useState({ U: false, d: false })
    const [bar, setBar] = useState(false)
    useEffect(() => {
        const send = (k: 'U' | 'd') => {
            const from = slotRect(ref.current, 'src', k), to = slotRect(ref.current, 'f', k)
            if (!from || !to) { setGot((g) => ({ ...g, [k]: true })); return }
            fly(from, to, k, { italic: true, scale: 2, ms: 1000, onArrive: () => setGot((g) => ({ ...g, [k]: true })) })
        }
        if (n === 6) send('U')
        if (n === 7) { setBar(true); const t = setTimeout(() => send('d'), 450); return () => clearTimeout(t) }
    }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <Scheme still loop closed charge="done" field u={n >= 2} dist={n >= 5} only={n >= 2 && n <= 3 ? 'u' : null} paleU={got.U} paleD={got.d} />
            {n >= 5 && (
                <div className="flex items-center justify-center gap-3">
                    <L c={Q.E}>E</L>
                    <Sym>=</Sym>
                    <Frac bar={bar} num={<Target slot="f-U" on={got.U} c={Q.U}>U</Target>} den={<Target slot="f-d" on={got.d} c={Q.d}>d</Target>} />
                </div>
            )}
            {lines}
            {button}
            <FlightLayer flights={flights} />
        </div>
    )
}

// ===== 4. Энергия =====
const W_STEPS: Step[] = [
    { text: 'Заряженный конденсатор хранит энергию', ms: 500 },
    { text: 'Её обозначают [[W]]', ms: 800 },
    { ms: 1300 },
    { ms: 1300 },
    { ms: 1300, btn: 'Вижу три формулы' },
    { text: '[[W]] измеряют в джоулях, Дж', ms: 900 },
]
const Card = ({ children }: { children: React.ReactNode }) => (
    <motion.div className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 py-2" style={{ borderColor: 'rgba(232,182,54,0.85)', backgroundColor: '#161F23' }}
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>
        <L c={Q.W}>W</L><Sym>=</Sym>{children}
    </motion.div>
)
const sq = <sup className="ml-0.5 text-2xl not-italic">2</sup>
export const EnergyStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(W_STEPS, onDone)
    return (
        <div className="flex w-full flex-col items-center gap-2">
            {lines}
            {n >= 2 && <Card><Frac num={<L c={Q.Q}>Q{sq}</L>} den={<><L>2</L><L c={Q.C}>C</L></>} /></Card>}
            {n >= 3 && <Card><Frac num={<><L c={Q.C}>C</L><L c={Q.U}>U{sq}</L></>} den={<L>2</L>} /></Card>}
            {n >= 4 && <Card><Frac num={<><L c={Q.Q}>Q</L><L c={Q.U}>U</L></>} den={<L>2</L>} /></Card>}
            {button}
        </div>
    )
}

// ===== Направление поля: выбери картинку =====
const Mini = ({ plusLeft, right }: { plusLeft: boolean; right: boolean }) => (
    <svg viewBox="0 0 150 120" className="h-auto w-full" aria-label={right ? 'стрелки вправо' : 'стрелки влево'}>
        <path d="M34 12 V108 M116 12 V108" stroke={WIRE} strokeWidth={5} strokeLinecap="round" />
        {[30, 60, 90].map((y) => {
            const plusX = plusLeft ? 16 : 134, minusX = plusLeft ? 134 : 16
            return (
                <g key={y}>
                    <path d={`M${plusX - 7} ${y} H${plusX + 7} M${plusX} ${y - 7} V${y + 7}`} stroke={PLUS} strokeWidth={4} strokeLinecap="round" />
                    <path d={`M${minusX - 7} ${y} H${minusX + 7}`} stroke={MINUS} strokeWidth={4} strokeLinecap="round" />
                    <path d={right ? `M44 ${y} H104 M94 ${y - 7} L104 ${y} L94 ${y + 7}` : `M106 ${y} H46 M56 ${y - 7} L46 ${y} L56 ${y + 7}`}
                        fill="none" stroke={Q.E} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                </g>
            )
        })}
    </svg>
)
export const DirectionPick = ({ onDone }: { onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [order, setOrder] = useState<boolean[] | null>(null)
    const [wrong, setWrong] = useState(false)
    const [done, setDone] = useState(false)
    const plusLeft = r === 0
    const correct = plusLeft      // стрелка вправо, когда плюс слева
    useEffect(() => { setOrder(shuffleOptions([true, false], null)) }, [r])
    const pick = (right: boolean) => {
        if (done) return
        if (right !== correct) { setWrong(true); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setDone(true); showAnswerMeme(true)
        setTimeout(() => {
            if (r === 1) { onDone(); return }
            setR(1); setOrder(null); setWrong(false); setDone(false)
        }, 1400)
    }
    return (
        <div className="flex w-full flex-col gap-2">
            <div className="text-left text-sm font-bold text-[#8A99A3]">{r + 1} из 2</div>
            <div className="text-center text-2xl font-black text-[#F2F7FB]">Где поле <span className="rounded-[3px] px-[6px]" style={{ background: Q.E, color: DARK }}>E</span> верное?</div>
            {order && (
                <div key={r} className="drop-in-options grid w-full grid-cols-2 gap-3">
                    {order.map((right) => (
                        <button key={String(right)} type="button" onClick={() => pick(right)} disabled={done || (wrong && right !== correct)}
                            className={cn('rounded-xl border-2 border-b-4 p-2', done && right === correct ? 'border-[#A1D151] bg-[#A1D15122]'
                                : wrong && right !== correct ? 'border-[#DC605B] bg-[#DC605B22]' : 'border-[#3A464E] bg-[#161F23] hover:border-[#4A90D9]')}>
                            <Mini plusLeft={plusLeft} right={right} />
                        </button>
                    ))}
                </div>
            )}
            {wrong && !done && <Note ok={false}>Поле выходит из плюса и идёт в минус 🙃</Note>}
            {done && <Note ok>{r === 0 ? 'Поле поймано' : 'Даже наоборот не спутал'}</Note>}
        </div>
    )
}
