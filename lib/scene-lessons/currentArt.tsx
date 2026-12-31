'use client'

// Рисунки и мини-сцены урока «Электрический ток» (current.tsx): труба-провод с зарядами, резистор и труба с губкой,
// кристаллическая решётка, чайник. Движок строк и шагов — тот же, что в уроке про конденсатор (capacitorArt.tsx).

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FlightLayer, slotRect, useFlights } from '@/components/geometry/given-panel'
import { playJustClick } from '@/lib/sound'
import { Bar, Draw, Frac, L, Q, Sym, Tag, Target, useScript, type Step } from './capacitorArt'

const WIRE = '#C9D6DE'
const INK = '#F2F7FB'
const DARK = '#10181C'
const ELECTRON = '#7DD3FC'
const WATER = '#4FB3F6'
const HOT = '#FF5A3C'
const FONT = 'var(--font-nunito), sans-serif'
const POP = { type: 'spring' as const, stiffness: 420, damping: 12 }
const fade = (on: boolean) => ({ opacity: on ? 1 : 0.2, transition: 'opacity .5s' })

// перелёт букв с чертежа в формулу: got — что уже долетело
const useLetterFlights = () => {
    const { ref, flights, fly } = useFlights()
    const [got, setGot] = useState<Record<string, boolean>>({})
    const send = (k: string) => {
        const from = slotRect(ref.current, 'src', k), to = slotRect(ref.current, 'f', k)
        const land = () => setGot((g) => ({ ...g, [k]: true }))
        if (!from || !to) { land(); return }
        fly(from, to, k, { italic: true, scale: 2, ms: 1000, onArrive: land })
    }
    return { ref, flights, got, send }
}

// ===== Провод крупным планом: изогнутая труба =====
type P = { x: number; y: number }
const CURVE: [P, P, P, P] = [{ x: 34, y: 196 }, { x: 190, y: 196 }, { x: 166, y: 82 }, { x: 326, y: 82 }]
const at = (t: number): P => {
    const [a, b, c, d] = CURVE, u = 1 - t
    return {
        x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
        y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    }
}
const PIPE = `M${CURVE[0].x} ${CURVE[0].y} C${CURVE[1].x} ${CURVE[1].y} ${CURVE[2].x} ${CURVE[2].y} ${CURVE[3].x} ${CURVE[3].y}`
const FROM = 0.11, TO = 0.89
const START = at(FROM), END = at(TO)
const TRIP = Array.from({ length: 21 }, (_, i) => at(FROM + ((TO - FROM) * i) / 20))
// пять электронов кучкой
const BALLS: P[] = [{ x: -13, y: -14 }, { x: 13, y: -12 }, { x: 0, y: 2 }, { x: -15, y: 14 }, { x: 13, y: 15 }]
// волнистая стрелка тока по середине трубы (направлена против движения электронов)
const WAVE = Array.from({ length: 61 }, (_, i) => {
    const t = 0.26 + (0.5 * i) / 60, p = at(t), q = at(t + 0.001)
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1, k = Math.sin((i / 60) * Math.PI * 7) * Math.max(0, Math.min(1, (i - 9) / 9)) * 6
    return { x: p.x - ((q.y - p.y) / len) * k, y: p.y + ((q.x - p.x) / len) * k }
}).reverse()
const WAVE_D = WAVE.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
const HEAD = (() => {
    const p = WAVE[WAVE.length - 1], q = at(0.3)
    const a = Math.atan2(p.y - q.y, p.x - q.x)
    const s = (da: number) => `${(p.x - Math.cos(a + da) * 16).toFixed(1)} ${(p.y - Math.sin(a + da) * 16).toFixed(1)}`
    return `M${s(0.55)} L${p.x.toFixed(1)} ${p.y.toFixed(1)} L${s(-0.55)}`
})()

export const Tube = ({ charges, dq, dt, moving, moved, arrow, current, paleDq, paleDt, still }: {
    charges?: boolean; dq?: boolean; dt?: boolean; moving?: boolean; moved?: boolean; arrow?: boolean; current?: boolean
    paleDq?: boolean; paleDt?: boolean; still?: boolean
}) => {
    const go = moving || moved
    return (
        <svg viewBox="0 0 360 240" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Провод с зарядами">
            <motion.g initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
                <path d={PIPE} fill="none" stroke="#9FC4DC" strokeWidth={80} />
                <path d={PIPE} fill="none" stroke="#22353F" strokeWidth={72} />
                <ellipse cx={CURVE[0].x} cy={CURVE[0].y} rx={12} ry={40} fill="#2B4252" stroke="#9FC4DC" strokeWidth={4} />
                <ellipse cx={CURVE[3].x} cy={CURVE[3].y} rx={12} ry={40} fill="#22353F" stroke="#9FC4DC" strokeWidth={4} />
            </motion.g>
            {arrow && (
                <g>
                    <Draw d={WAVE_D} stroke={Q.E} width={4} dur={1.1} />
                    <Draw d={HEAD} stroke={Q.E} width={4} delay={1.1} dur={0.25} />
                </g>
            )}
            {current && <Tag x={at(0.5).x - 34} y={at(0.5).y - 58} color={Q.E} size={40} slot="src-I">I</Tag>}
            {charges && (
                <motion.g initial={false}
                    animate={go ? { x: moved ? END.x - START.x : TRIP.map((p) => p.x - START.x), y: moved ? END.y - START.y : TRIP.map((p) => p.y - START.y) } : { x: 0, y: 0 }}
                    transition={moved ? { duration: 0 } : { duration: 3, ease: 'easeInOut' }}>
                    {BALLS.map((b, i) => (
                        <motion.g key={i} initial={{ scale: still ? 1 : 0, opacity: still ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: still ? 0 : i * 0.2 }}
                            style={{ transformOrigin: `${START.x + b.x}px ${START.y + b.y}px` }}>
                            <motion.g animate={{ x: [0, 2.5, -2, 0], y: [0, -2, 2.5, 0] }} transition={{ duration: 1.6 + i * 0.23, repeat: Infinity, ease: 'easeInOut' }}>
                                <circle cx={START.x + b.x} cy={START.y + b.y} r={11} fill={ELECTRON} />
                                <path d={`M${START.x + b.x - 5.5} ${START.y + b.y} h11`} stroke={DARK} strokeWidth={3.5} strokeLinecap="round" />
                            </motion.g>
                        </motion.g>
                    ))}
                    {dq && <Tag x={START.x + 4} y={START.y - 58} color={Q.Q} size={34} slot="src-ΔQ" pale={paleDq}>ΔQ</Tag>}
                </motion.g>
            )}
            {dt && <Tag x={66} y={44} color={Q.S} size={38} slot="src-Δt" pale={paleDt}>Δt</Tag>}
        </svg>
    )
}

const TUBE_STEPS: Step[] = [
    { ms: 1200 },
    { text: 'Это провод крупным планом', ms: 900 },
    { text: 'Тут сидят заряды', ms: 1500 },
    { text: 'Вместе это заряд [[ΔQ]]', ms: 900, btn: 'Вижу заряды' },
    { text: 'Проходит время [[Δt]]', ms: 900 },
    { ms: 3300 },                       // переезд
    { text: 'И они уже справа', ms: 700, btn: 'Ого, переехали' },
    { text: 'Заряды шли в одну сторону', ms: 700 },
    { ms: 1700 },                       // стрелка
    { text: 'Это и есть ток [[I]]', ms: 1100 },
    { text: 'Стрелку тока рисуют', ms: 100 },
    { text: 'навстречу минусам', ms: 1000, btn: 'Понял, это ток' },
    { ms: 900 },                        // I =
    { ms: 1700 },                       // ΔQ летит
    { ms: 1700 },                       // черта, Δt летит
    { text: 'Ток — это заряд за время', ms: 800, btn: 'Понял, I = ΔQ на Δt' },
    { text: '[[ΔQ]] меряют в кулонах, Кл', ms: 700 },
    { text: '[[Δt]] — в секундах, с', ms: 700 },
    { text: '[[I]] — в амперах, А', ms: 900 },
]
const Unit = ({ children }: { children: string }) => (
    <motion.span className="ml-1 whitespace-nowrap text-base font-black text-[#9AA7B0]" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>{children}</motion.span>
)
export const TubeStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(TUBE_STEPS, onDone)
    const { ref, flights, got, send } = useLetterFlights()
    const [bar, setBar] = useState(false)
    useEffect(() => {
        if (n === 13) send('ΔQ')
        if (n === 14) { setBar(true); const t = setTimeout(() => send('Δt'), 450); return () => clearTimeout(t) }
    }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
    const formula = n >= 12
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <Tube charges={n >= 2} dq={n >= 3} dt={n >= 4} moving={n === 5} moved={n > 5} arrow={n >= 8} current={n >= 9}
                paleDq={got['ΔQ'] && n <= 15} paleDt={got['Δt'] && n <= 15} />
            {formula && (
                <div className="flex items-center justify-center gap-3">
                    <L c={Q.E}>I</L>
                    {n >= 18 && <Unit>А</Unit>}
                    <Sym>=</Sym>
                    <Frac bar={bar}
                        num={<><Target slot="f-ΔQ" on={!!got['ΔQ']} c={Q.Q}>ΔQ</Target>{n >= 16 && <Unit>Кл</Unit>}</>}
                        den={<><Target slot="f-Δt" on={!!got['Δt']} c={Q.S}>Δt</Target>{n >= 17 && <Unit>с</Unit>}</>} />
                </div>
            )}
            {lines}
            {button}
            <FlightLayer flights={flights} />
        </div>
    )
}

// ===== Схема: провод и резистор =====
const Flow = ({ y }: { y: number }) => (
    <g>
        {Array.from({ length: 6 }, (_, i) => (
            <motion.circle key={i} cy={y} r={5} fill={Q.E} initial={{ x: 10, opacity: 0 }}
                animate={{ x: [10, 350], opacity: [0, 1, 1, 0] }}
                transition={{ x: { duration: 3, ease: 'linear', repeat: Infinity, delay: i * 0.5 }, opacity: { duration: 3, times: [0, 0.05, 0.95, 1], repeat: Infinity, delay: i * 0.5 } }} />
        ))}
    </g>
)
export const Resistor = ({ rect, flow, i, r, u, onlyR, iText = 'I', rText = 'R', uText = 'U', paleI, paleR, paleU, still }: {
    rect?: boolean; flow?: boolean; i?: boolean; r?: boolean; u?: boolean; onlyR?: boolean
    iText?: string; rText?: string; uText?: string; paleI?: boolean; paleR?: boolean; paleU?: boolean; still?: boolean
}) => (
    <svg viewBox="0 0 360 160" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Провод с резистором">
        <g style={fade(!onlyR)}>
            {still ? <path d="M10 92 H350" stroke={WIRE} strokeWidth={4} /> : <Draw d="M10 92 H350" dur={0.8} />}
            {flow && <Flow y={92} />}
        </g>
        {rect && (
            <motion.g initial={{ scale: still ? 1 : 0, opacity: still ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} style={{ transformOrigin: '180px 92px' }}>
                <rect x={122} y={66} width={116} height={52} rx={6} fill="#2B4252" stroke={INK} strokeWidth={4} />
            </motion.g>
        )}
        {r && <Tag x={180} y={92} color={Q.C} size={rText.length > 2 ? 24 : 34} slot="src-R" pale={paleR}>{rText}</Tag>}
        {i && (
            <g style={fade(!onlyR)}>
                <path d="M40 112 H92 M82 105 L92 112 L82 119" fill="none" stroke={Q.E} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                <Tag x={66} y={140} color={Q.E} size={iText.length > 2 ? 24 : 34} slot="src-I" pale={paleI}>{iText}</Tag>
            </g>
        )}
        {u && (
            <g style={fade(!onlyR)}>
                <Draw d="M122 66 V32 M238 66 V32" stroke={Q.U} width={2.5} dur={0.3} />
                <Draw d="M124 40 H236 M134 33 L124 40 L134 47 M226 33 L236 40 L226 47" stroke={Q.U} width={3} delay={0.35} dur={0.45} />
                <Tag x={180} y={18} color={Q.U} size={uText.length > 2 ? 24 : 34} delay={0.8} slot="src-U" pale={paleU}>{uText}</Tag>
            </g>
        )}
    </svg>
)

// ===== Труба с водой и губкой =====
const DROPS = [-20, -6, 10, 22, 2, -14, 16]
const PORES = [[160, 30, 6], [186, 50, 8], [170, 68, 5], [200, 28, 5], [196, 70, 6], [156, 54, 4], [208, 50, 4]]
export const SpongePipe = () => (
    <svg viewBox="0 0 360 100" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Труба с водой и губкой">
        <rect x={6} y={12} width={348} height={76} fill="#1F3340" />
        <path d="M6 12 H354 M6 88 H354" stroke="#9FC4DC" strokeWidth={6} strokeLinecap="round" />
        <rect x={146} y={15} width={72} height={70} rx={14} fill="#E8C24A" />
        {PORES.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#8A6D1E" />)}
        {/* вода свободно бежит до губки, внутри еле ползёт */}
        {DROPS.map((dy, i) => (
            <motion.circle key={i} cy={50 + dy} r={7} fill={WATER} initial={{ x: 14, opacity: 0 }}
                animate={{ x: [14, 146, 218, 346], opacity: [0, 1, 1, 1, 0] }}
                transition={{ x: { duration: 4.2, times: [0, 0.2, 0.8, 1], ease: 'linear', repeat: Infinity, delay: i * 0.6 }, opacity: { duration: 4.2, times: [0, 0.04, 0.5, 0.96, 1], repeat: Infinity, delay: i * 0.6 } }} />
        ))}
    </svg>
)

const RES_STEPS: Step[] = [
    { ms: 1000 },
    { text: 'Провод рисуют просто линией', ms: 800, btn: 'Просто линия' },
    { text: 'На пути стоит резистор', ms: 900 },
    { text: 'По проводу идёт ток [[I]]', ms: 1200 },
    { text: 'Это сопротивление [[R]]', ms: 900 },
    { text: 'Его меряют в омах, Ом', ms: 700, btn: 'Понял, R в омах' },
    { text: 'Резистор мешает току', ms: 900 },
    { text: 'Как губка в трубе', ms: 2600 },
    { text: 'Вода еле лезет сквозь поры', ms: 900, btn: 'Жиза, как пробка' },
    { text: 'На концах резистора', ms: 100 },
    { text: 'есть напряжение [[U]]', ms: 1500 },
    { text: 'Его меряют в вольтах, В', ms: 700, btn: 'Понял, это U' },
    { ms: 1600 },                       // U летит
    { ms: 1600 },                       // = I
    { ms: 700 },                        // ·
    { ms: 1600 },                       // R летит
    { ms: 800 },                        // рамка
    { text: 'Так находят напряжение', ms: 700 },
    { text: 'Это закон Ома', ms: 900 },
]
export const ResistorStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(RES_STEPS, onDone)
    const { ref, flights, got, send } = useLetterFlights()
    useEffect(() => {
        if (n === 12) send('U')
        if (n === 13) send('I')
        if (n === 15) send('R')
    }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
    const pale = (k: string) => !!got[k] && n <= 16
    return (
        <div ref={ref} className="relative flex w-full flex-col items-center gap-3">
            <Resistor rect={n >= 2} flow={n >= 3} i={n >= 3} r={n >= 4} u={n >= 10} onlyR={n === 4 || n === 5} paleU={pale('U')} paleI={pale('I')} paleR={pale('R')} />
            {n >= 7 && n < 12 && (
                <motion.div className="w-full" initial={{ opacity: 0, y: 12 }} animate={{ opacity: n >= 9 ? 0.25 : 1, y: 0 }}><SpongePipe /></motion.div>
            )}
            {n >= 12 && (
                <div className="flex items-center justify-center gap-3 rounded-2xl border-2 px-5 py-3 transition-colors duration-500"
                    style={{ borderColor: n >= 16 ? 'rgba(232,182,54,0.95)' : 'transparent' }}>
                    <Target slot="f-U" on={!!got.U} c={Q.U}>U</Target>
                    <span style={{ opacity: n >= 13 ? 1 : 0 }} className="text-4xl font-black text-[#F2F7FB]">=</span>
                    <Target slot="f-I" on={!!got.I} c={Q.E}>I</Target>
                    <span style={{ opacity: n >= 14 ? 1 : 0 }} className="text-4xl font-black text-[#F2F7FB]">·</span>
                    <Target slot="f-R" on={!!got.R} c={Q.C}>R</Target>
                </div>
            )}
            {lines}
            {button}
            <FlightLayer flights={flights} />
        </div>
    )
}

// ===== Внутри резистора: решётка атомов, электроны бьются о неё, резистор греется =====
const ATOMS: P[] = [70, 143, 217, 290].flatMap((x) => [78, 130, 182].map((y) => ({ x, y })))
// ток идёт вправо, значит электроны — влево; путь ломаный, каждый излом — удар об атом
const PATHS: [number[], number[]][] = [
    [[340, 290, 250, 217, 180, 143, 108, 70, 20], [104, 94, 112, 92, 108, 94, 112, 96, 104]],
    [[340, 290, 254, 217, 176, 143, 104, 70, 20], [156, 146, 164, 146, 160, 144, 166, 148, 156]],
    [[340, 310, 290, 255, 217, 182, 143, 90, 20], [52, 60, 62, 48, 62, 50, 62, 48, 56]],
]
const Heat = () => (
    <g>
        {[100, 180, 260].map((x, i) => (
            <motion.path key={x} d={`M${x} 34 q-10 -9 0 -18 q10 -9 0 -18`} fill="none" stroke={HOT} strokeWidth={5} strokeLinecap="round"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: [0, 1, 0], y: [6, -8] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.3 }} />
        ))}
    </g>
)
export const Lattice = ({ atoms, run, hot }: { atoms?: boolean; run?: boolean; hot?: boolean }) => (
    <svg viewBox="0 -12 360 230" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Атомы внутри резистора">
        <path d="M0 130 H34 M326 130 H360" stroke={WIRE} strokeWidth={5} />
        <rect x={34} y={40} width={292} height={172} rx={14} fill="#22353F" stroke={INK} strokeWidth={4} />
        <motion.rect x={34} y={40} width={292} height={172} rx={14} fill={HOT} initial={{ opacity: 0 }}
            animate={hot ? { opacity: [0.1, 0.5, 0.1] } : { opacity: 0 }} transition={hot ? { duration: 1, repeat: Infinity } : undefined} />
        {atoms && ATOMS.map((a, i) => (
            <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: i * 0.08 }} style={{ transformOrigin: `${a.x}px ${a.y}px` }}>
                <motion.circle cx={a.x} cy={a.y} r={17} fill="#8E9BA3"
                    animate={run ? { x: [0, -3, 3, 0], y: [0, 2, -2, 0] } : { x: 0, y: 0 }} transition={run ? { duration: hot ? 0.28 : 0.6, repeat: Infinity, delay: (i % 5) * 0.11 } : undefined} />
            </motion.g>
        ))}
        {run && PATHS.map(([xs, ys], k) => [0, 1].map((j) => (
            <motion.g key={`${k}-${j}`} initial={{ x: xs[0], y: ys[0], opacity: 0 }} animate={{ x: xs, y: ys, opacity: 1 }}
                transition={{ duration: 3.4, ease: 'linear', repeat: Infinity, delay: k * 0.45 + j * 1.7 }}>
                <circle r={9} fill={ELECTRON} />
                <path d="M-4.5 0 h9" stroke={DARK} strokeWidth={3} strokeLinecap="round" />
            </motion.g>
        )))}
        {hot && <Heat />}
    </svg>
)
const LATTICE_STEPS: Step[] = [
    { text: 'Заглянем внутрь резистора', ms: 900, btn: 'Открываем' },
    { text: 'Тут атомы стоят решёткой', ms: 1800 },
    { text: 'Сквозь неё бегут электроны', ms: 2400 },
    { text: 'и бьются об атомы', ms: 1800, btn: 'Бедные атомы' },
    { text: 'От ударов резистор греется', ms: 2200 },
]
export const LatticeStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button } = useScript(LATTICE_STEPS, onDone)
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <Lattice atoms={n >= 1} run={n >= 2} hot={n >= 4} />
            {lines}
            {button}
        </div>
    )
}

// ===== Чайник и розетка =====
// провода: из верхнего гнезда ток идёт в ТЭН, по второму возвращается
const LOOP: [number, number][] = [[316, 196], [250, 196], [250, 232], [182, 232], [66, 232], [66, 262], [278, 262], [278, 220], [316, 220]]
const BUBBLES = [[78, 205], [110, 214], [142, 200], [170, 212], [96, 196], [156, 218], [126, 190]]
export const Kettle = ({ heater, wires, onButton, closed, current, hot, boil }: {
    heater?: boolean; wires?: boolean; onButton?: () => void; closed?: boolean; current?: boolean; hot?: boolean; boil?: boolean
}) => (
    <svg viewBox="0 0 360 290" className="h-auto w-full" style={{ maxWidth: 400 }} aria-label="Чайник, подключённый к розетке">
        <path d="M58 92 Q120 24 190 92" fill="none" stroke="#8E9BA3" strokeWidth={14} strokeLinecap="round" />
        <path d="M46 132 L6 104 L20 92 L52 108 Z" fill="#8E9BA3" />
        <path d="M58 88 H190 L214 272 Q214 280 204 280 H44 Q34 280 34 272 Z" fill="#22353F" stroke="#C9D6DE" strokeWidth={6} strokeLinejoin="round" />
        <path d="M50 150 H198 L211 270 Q211 276 203 276 H45 Q37 276 37 270 Z" fill={WATER} opacity={0.35} />
        <rect x={98} y={76} width={52} height={12} rx={5} fill="#C9D6DE" />
        {boil && BUBBLES.map(([x, y], i) => (
            <motion.circle key={i} cx={x} cy={y} r={6} fill="none" stroke={INK} strokeWidth={2.5}
                initial={{ y: 0, opacity: 0 }} animate={{ y: -46, opacity: [0, 1, 0] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.17 }} />
        ))}
        {boil && [96, 124, 152].map((x, i) => (
            <motion.path key={x} d={`M${x} 68 q-10 -10 0 -20 q10 -10 0 -20`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: [0, 0.8, 0], y: [8, -12] }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.35 }} />
        ))}
        {wires && (
            <g>
                <Draw d="M316 196 H296" dur={0.2} />
                <Draw d="M252 196 H250 V232 H182" delay={0.2} dur={0.6} />
                <Draw d="M66 232 V262 H278 V220 H316" delay={0.8} dur={0.9} />
                <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...POP, delay: 1.5 }} style={{ transformOrigin: '328px 208px' }}>
                    <rect x={306} y={176} width={48} height={64} rx={10} fill="#E8EEF2" />
                    <circle cx={325} cy={196} r={6} fill={DARK} />
                    <circle cx={325} cy={220} r={6} fill={DARK} />
                    <text x={326} y={266} textAnchor="middle" fontSize={21} fontWeight={900} fill={Q.U} fontFamily={FONT}>220 В</text>
                </motion.g>
            </g>
        )}
        {heater && (
            <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} style={{ transformOrigin: '124px 232px' }}>
                <rect x={66} y={220} width={116} height={24} rx={6} fill="#8E9BA3" />
                <motion.rect x={66} y={220} width={116} height={24} rx={6} fill={HOT} initial={{ opacity: 0 }}
                    animate={hot ? { opacity: [0.55, 1, 0.55] } : { opacity: 0 }} transition={hot ? { duration: 0.9, repeat: Infinity } : undefined} />
                <path d="M76 232 l9 -7 l12 14 l12 -14 l12 14 l12 -14 l12 14 l12 -14 l9 7" fill="none" stroke={DARK} strokeWidth={3} strokeLinejoin="round" />
            </motion.g>
        )}
        {current && Array.from({ length: 9 }, (_, i) => (
            <motion.circle key={i} r={5} fill={Q.E} initial={{ x: LOOP[0][0], y: LOOP[0][1], opacity: 0 }}
                animate={{ x: LOOP.map((p) => p[0]), y: LOOP.map((p) => p[1]), opacity: 1 }}
                transition={{ duration: 4.5, ease: 'linear', repeat: Infinity, delay: i * 0.5 }} />
        ))}
        {wires && (
            <g>
                {/* ключ в цепи: замыкается кнопкой чайника */}
                <circle cx={252} cy={196} r={5} fill={WIRE} />
                <circle cx={296} cy={196} r={5} fill={WIRE} />
                <g style={{ transform: `rotate(${closed ? 0 : -34}deg)`, transformOrigin: '252px 196px', transition: 'transform .35s' }}>
                    <path d="M252 196 H296" stroke={Q.E} strokeWidth={5} strokeLinecap="round" />
                </g>
                <text x={276} y={162} textAnchor="middle" fontSize={18} fontWeight={900} fill={Q.E} fontFamily={FONT}>ключ</text>
            </g>
        )}
        {wires && (
            <g>
                {/* кнопка на стенке чайника: при нажатии уезжает внутрь */}
                <g style={{ transform: `translateX(${closed ? -7 : 0}px)`, transition: 'transform .2s' }}>
                    <rect x={196} y={140} width={24} height={40} rx={9} fill={closed ? '#A1D151' : Q.U} stroke={INK} strokeWidth={3} />
                </g>
                {onButton && (
                    <g role="button" tabIndex={0} aria-label="Кнопка чайника" className="cursor-pointer" onClick={onButton}
                        onKeyDown={(e) => { if (e.key === 'Enter') onButton() }}>
                        <motion.circle cx={208} cy={160} r={30} fill="none" stroke={Q.E} strokeWidth={3}
                            animate={{ scale: [1, 1.16, 1], opacity: [0.9, 0.35, 0.9] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ transformOrigin: '208px 160px' }} />
                        <rect x={172} y={124} width={72} height={72} fill="transparent" />
                    </g>
                )}
            </g>
        )}
    </svg>
)
const Tea = () => (
    <motion.svg viewBox="0 0 260 96" className="h-auto w-full" style={{ maxWidth: 240 }} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} aria-label="Чашка чая и конфеты">
        <path d="M60 36 H136 L128 86 Q126 92 118 92 H78 Q70 92 68 86 Z" fill="#E8EEF2" />
        <path d="M136 46 Q162 48 154 66 Q148 76 130 74" fill="none" stroke="#E8EEF2" strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={98} cy={36} rx={38} ry={8} fill="#C9782E" stroke="#E8EEF2" strokeWidth={4} />
        {[86, 108].map((x) => <path key={x} d={`M${x} 24 q-7 -6 0 -11 q7 -6 0 -11`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />)}
        {[[186, 78, Q.U], [218, 64, Q.E]].map(([x, y, c]) => (
            <g key={String(x)} fill={String(c)}>
                <circle cx={Number(x)} cy={Number(y)} r={12} />
                <path d={`M${Number(x) - 10} ${y} l-14 -9 v18 Z M${Number(x) + 10} ${y} l14 -9 v18 Z`} />
            </g>
        ))}
    </motion.svg>
)
const KETTLE_STEPS: Step[] = [
    { text: 'Знакомься, это чайник', ms: 700 },
    { text: 'На дне у него резистор', ms: 1100 },
    { text: 'Провода идут в розетку', ms: 2000, btn: 'Вижу 220 вольт' },
    { text: 'Нажми на кнопку чайника', wait: true },
    { text: 'Ключ замкнулся', ms: 900 },
    { ms: 1800 },                       // ток пошёл
    { text: 'Туда — по одному проводу', ms: 700 },
    { text: 'обратно — по другому', ms: 1300 },
    { text: 'Резистор краснеет и греет', ms: 2000 },
    { text: 'Вода закипает', ms: 2000, btn: 'Пора пить чай' },
    { text: 'Спасибо резистору за чай', ms: 1200 },
    { text: 'Физика живёт на кухне', ms: 900 },
]
export const KettleStory = ({ onDone }: { onDone: () => void }) => {
    const { n, lines, button, next } = useScript(KETTLE_STEPS, onDone)
    return (
        <div className="flex w-full flex-col items-center gap-3">
            <Kettle heater={n >= 1} wires={n >= 2} onButton={n === 3 ? () => { playJustClick(); next() } : undefined} closed={n >= 4} current={n >= 5} hot={n >= 8} boil={n >= 9} />
            {n >= 10 && <Tea />}
            {lines}
            {button}
        </div>
    )
}
