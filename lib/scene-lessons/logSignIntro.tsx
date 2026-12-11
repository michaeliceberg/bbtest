'use client'

// Начало урока «Логарифмические неравенства»: знак логарифма по единице. Почти без слов.
//   WallDemo — перекидываешь a и b через единицу и видишь, как меняется знак.
//   SideGame — настоящие числа спускаются из логарифма на ось, ученик выбирает знак.
//   DragGame — тащишь a и b пальцем. Везде одно и то же: кружок, сердечко и «если вместе, то…».

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Typewriter } from '@/components/geometry/Typewriter'
import { Heart } from 'lucide-react'
import Lottie, { preloadLottie } from '@/components/lottie-player'
import brokenHeart from '@/public/LottieBrokenHeart.json'
import coupleAnim from '@/public/LottieCoupleTogether.json'
import { Note, TypedLine, type Part } from '@/components/geometry/scene-engine'
import { Mk } from '@/components/geometry/plot-kit'
import { CORRECT_FEEDBACK_PHRASES, walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'

const A_COL = GGEGE_PALETTE.purple.button  // основание
const B_COL = GGEGE_PALETTE.teal.button    // аргумент
const PLUS = '#A1D151', MINUS = '#DC605B', GOLD = '#F2C35B'

type Dot = { key: 'a' | 'b'; label: string; x: number | null; calm?: boolean }   // x = null — ещё не на оси; calm — появиться без прыжка
const X0 = 30, X1 = 160, AY = 86           // где на оси 0, 1 и сама ось
// Обычная числовая ось со стрелкой вправо. spots — пустые точки, в одну из которых надо поставить число.
const Axis = ({ dots, heart, spots, bad, color, onSpot, around, onDot, invite, live }: {
    dots: Dot[]; heart?: { x: number; love: boolean } | null
    spots?: number[]; bad?: number | null; color?: string; onSpot?: (x: number) => void
    around?: [number, number] | null          // обвести двоих: они вместе
    onDot?: (key: 'a' | 'b') => void; invite?: boolean; live?: boolean
}) => {
    // чтобы разбитое сердце появилось сразу, а не после загрузки файла
    useEffect(() => { preloadLottie(brokenHeart).catch(() => {}) }, [])
    return (
    <div className="relative w-full max-w-[380px]">
    <svg viewBox="0 0 320 128" className="block w-full select-none overflow-visible">
        <line x1={4} y1={AY} x2={308} y2={AY} stroke="#F2F7FB" strokeWidth={3} strokeLinecap="round" />
        <path d={`M 318 ${AY} L 302 ${AY - 8} L 302 ${AY + 8} Z`} fill="#F2F7FB" />
        {[[X0, '0'], [X1, '1']].map(([x, t]) => (
            <g key={t}>
                <line x1={x as number} y1={AY - 9} x2={x as number} y2={AY + 9} stroke={t === '1' ? GOLD : '#F2F7FB'} strokeWidth={4} strokeLinecap="round" />
                <text x={x as number} y={AY + 32} textAnchor="middle" fill={t === '1' ? GOLD : '#F2F7FB'} fontSize={22} fontWeight={900}>{t}</text>
            </g>
        ))}
        {around && (
            <motion.rect key={live ? 'live' : around.join()} x={Math.min(...around) - 26} y={AY - 50} width={Math.abs(around[1] - around[0]) + 52} height={68} rx={34}
                fill="rgba(161,209,81,0.14)" stroke={PLUS} strokeWidth={4} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.6 }} />
        )}
        {/* настроение парочки: рядом — сердечко, врозь — разбитое */}
        {heart?.love && (
            <g transform={`translate(${heart.x} 14)`}>
                <motion.g initial={{ scale: 0 }} animate={{ scale: [0, 1.5, 1, 1.18, 1] }} transition={{ duration: 0.8 }}>
                    <Heart x={-17} y={-17} width={34} height={34} color={PLUS} fill={PLUS} />
                </motion.g>
            </g>
        )}
        {spots?.map((x) => (
            <g key={x} data-spot={x} style={{ cursor: 'pointer' }} onClick={() => onSpot?.(x)}>
                <circle cx={x} cy={AY} r={28} fill="transparent" />
                <circle cx={x} cy={AY} r={11} fill="#131D22" stroke={bad === x ? MINUS : color} strokeWidth={3} className={bad === x ? undefined : 'spot-bob'} />
            </g>
        ))}
        {live && dots.map((d) => d.x === null ? null : (
            <g key={d.key} transform={`translate(${d.x} 0)`} style={{ pointerEvents: 'none' }}>
                <g className="spot-bob">
                <circle cy={AY} r={11} fill={d.key === 'a' ? A_COL : B_COL} stroke="#131D22" strokeWidth={2.5} />
                <text y={AY - 26} textAnchor="middle" dominantBaseline="central" fill={d.key === 'a' ? A_COL : B_COL} fontSize={26} fontWeight={900} fontStyle="italic">{d.label}</text>
                </g>
            </g>
        ))}
        {!live && dots.map((d) => d.x === null ? null : (
            <motion.g key={d.key} initial={{ x: d.x, opacity: 0 }} animate={{ x: d.x, opacity: 1 }} transition={{ x: { duration: 0.7, ease: 'easeInOut' } }}>
                {/* прыжок по дуге: при каждой смене места подпрыгивает */}
                <motion.g key={d.x} initial={{ y: 0 }} animate={{ y: d.calm ? 0 : [0, -40, 0, -7, 0] }} transition={{ duration: 0.95, times: [0, 0.37, 0.74, 0.87, 1] }}>
                    {onDot && (
                        <g data-letter={d.key} style={{ cursor: 'pointer' }} onClick={() => onDot(d.key)}>
                            <circle cy={AY - 16} r={30} fill="transparent" />
                        </g>
                    )}
                    <g className={invite ? 'spot-bob' : undefined}>
                    <circle cy={AY} r={9} style={{ pointerEvents: 'none' }} fill={d.key === 'a' ? A_COL : B_COL} stroke="#131D22" strokeWidth={2.5} />
                    <text y={AY - 26} style={{ fontFamily: 'var(--font-nunito), sans-serif', pointerEvents: 'none' }} textAnchor="middle" dominantBaseline="central" fill={d.key === 'a' ? A_COL : B_COL} fontSize={26} fontWeight={900}
                        fontStyle={/[ab]/.test(d.label) ? 'italic' : undefined}>{d.label}</text>
                    </g>
                </motion.g>
            </motion.g>
        ))}
    </svg>
    {/* врозь: разбитое сердце крутится по кругу (HTML поверх рисунка, в процентах от него) */}
    {heart && !heart.love && (
        <div className="absolute w-[15%] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ left: `${(heart.x / 320) * 100}%`, top: `${(22 / 128) * 100}%` }}>
            <Lottie animationData={brokenHeart} loop className="w-full h-full" />
        </div>
    )}
    </div>
    )
}

// Логарифм буквами HTML: от каждой буквы (числа) на ось летит её копия
type Pos = { x: number; y: number }
const LogHtml = ({ a, b, aRef, bRef }: { a: string; b: string; aRef?: React.Ref<HTMLElement>; bRef?: React.Ref<HTMLElement> }) => {
    const it = (s: string) => /^[ab]$/.test(s) ? 'italic' : ''
    return (
        <span className="whitespace-nowrap">
            log<sub ref={aRef} className={`${it(a)} text-[0.7em] align-baseline relative top-[0.3em] px-[2px]`} style={{ color: A_COL }}>{a}</sub>
            <span ref={bRef} className={`${it(b)} ml-2`} style={{ color: B_COL }}>{b}</span>
        </span>
    )
}
const Formula = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-black text-[#F2F7FB]">{children}</div>
)
// Главная фраза урока: вместе — больше нуля, раздельно — меньше. full=false — вывод ещё не сделан
// lead — начало первой фразы на этапе с перекидыванием («Когда»), again — буквы снова вместе
const Rule = ({ together, full, lead = 'Если', again }: { together: boolean; full?: boolean; lead?: string; again?: boolean }) => {
    const c = together ? PLUS : MINUS
    const where = <><Mk c={c}>{together ? 'по одну' : 'по разные'}</Mk> {together ? 'сторону' : 'стороны'} от 1</>
    const sign = <Mk c={c}>{together ? '+' : '−'}</Mk>
    if (!full) return <span><span className="whitespace-nowrap">Они {where}</span><br />значит:</span>
    if (again) return <span>Ура! Они снова вместе!<br />{sign} вайб</span>
    return <span><span className="whitespace-nowrap">{lead} они {where},</span><br />то {sign} вайб</span>
}
const RuleLine = ({ children }: { children: React.ReactNode }) => (
    <div className="min-h-[72px] text-[17px] min-[400px]:text-xl md:text-2xl font-black text-[#F2F7FB] text-center leading-relaxed">{children}</div>
)

type Flyer = { key: 'a' | 'b'; label: string; from: Pos; to: Pos }
// Полёт копии из логарифма вниз на ось: меряем, откуда и куда, потом зовём onLand
const useFlyers = () => {
    const boxRef = useRef<HTMLDivElement>(null)
    const axisRef = useRef<HTMLDivElement>(null)
    const [flyers, setFlyers] = useState<Flyer[]>([])
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])
    const fly = (items: { key: 'a' | 'b'; label: string; el: Element | null; x: number }[], onLand: () => void) => {
        const box = boxRef.current?.getBoundingClientRect()
        const svg = axisRef.current?.querySelector('svg')?.getBoundingClientRect()
        if (box && svg) {
            setFlyers(items.flatMap(({ key, label, el, x }) => {
                if (!el) return []
                const r = el.getBoundingClientRect()
                return [{
                    key, label,
                    from: { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top },
                    to: { x: svg.left - box.left + (x / 320) * svg.width, y: svg.top - box.top + ((AY - 26) / 128) * svg.height },
                }]
            }))
        }
        timer.current = setTimeout(() => { setFlyers([]); onLand() }, 1150)
    }
    const nodes = flyers.map((f) => (
        <motion.span key={f.key} className={`absolute left-0 top-0 w-0 h-0 flex items-center justify-center whitespace-nowrap text-3xl font-black pointer-events-none ${/^[ab]$/.test(f.label) ? 'italic' : ''}`}
            style={{ color: f.key === 'a' ? A_COL : B_COL }}
            initial={{ x: f.from.x, y: f.from.y, scale: 1 }} animate={{ x: f.to.x, y: f.to.y, scale: [1, 1.7, 1] }}
            transition={{ duration: 1, ease: 'easeInOut', delay: f.key === 'b' && flyers.length > 1 ? 0.15 : 0 }}>{f.label}</motion.span>
    ))
    return { boxRef, axisRef, fly, nodes, flying: flyers.length > 0 }
}
const togetherProps = (together: boolean, xa: number, xb: number) => ({
    heart: { x: together ? (xa + xb) / 2 : X1, love: together },
    around: together ? [xa, xb] as [number, number] : null,
})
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
            <LogHtml a="a" b="b" />
            <FlipSign plus={plus} />
            <span>0</span>
        </div>
    )
}
export const signTease: Part = { t: 'custom', plain: true, render: (done) => <SignTease onDone={done} /> }

// «Запомни!»: a и b теми же цветами, что и в логарифме
const COUPLE_TITLE = 'Запомни! a и b — влюблённая парочка'
const CoupleTitle = ({ onDone }: { onDone: () => void }) => {
    const [typed, setTyped] = useState(false)
    return (
        <div className="w-full text-center font-black text-[#F2F7FB] text-lg md:text-xl">
            {typed
                ? <>Запомни! <span className="italic" style={{ color: A_COL }}>a</span> и <span className="italic" style={{ color: B_COL }}>b</span> — влюблённая парочка</>
                : <Typewriter text={COUPLE_TITLE} onDone={() => { setTyped(true); setTimeout(onDone, 350) }} />}
        </div>
    )
}
export const coupleTitle: Part = { t: 'custom', plain: true, render: (done) => <CoupleTitle onDone={done} /> }

// Парочка a и b: анимация крутится по кругу, пока ученик не нажмёт «Понял». После первого круга — подпись.
const Couple = ({ onDone }: { onDone: () => void }) => {
    const anim: NonNullable<React.ComponentProps<typeof Lottie>['lottieRef']> = useRef(null)
    const [cycled, setCycled] = useState(false)
    const [typed, setTyped] = useState(false)
    const [stopped, setStopped] = useState(false)
    // запасной таймер: если вкладка скрыта, анимация не сообщит о конце круга
    useEffect(() => {
        const t = setTimeout(() => setCycled(true), 3000)
        return () => clearTimeout(t)
    }, [])
    const stop = () => { playJustClick(); anim.current?.pause(); setStopped(true); onDone() }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {/* зайцы в исходнике обрезаны краями кадра: показываем их в круглом окошке, прямые срезы остаются за кругом */}
            <div className="relative h-[200px] w-[200px] overflow-hidden rounded-full border-4"
                style={{ borderColor: GGEGE_PALETTE.raspberry.button, backgroundColor: hexToRgba(GGEGE_PALETTE.raspberry.button, 0.22), transform: 'translateZ(0)' }}>
                <Lottie animationData={coupleAnim} lottieRef={anim} loop onLoopComplete={() => setCycled(true)} className="absolute left-1/2 top-1/2 h-[232px] w-[232px] max-w-none -translate-x-[48%] -translate-y-1/2" />
            </div>
            {cycled && <TypedLine text="Они хотят быть вместе" onDone={() => setTyped(true)} />}
            {typed && !stopped && (
                <motion.div className="w-full flex" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={stop}>Понял, любят быть вместе</button>
                </motion.div>
            )}
        </div>
    )
}
export const couple: Part = { t: 'custom', plain: true, render: (done) => <Couple onDone={done} /> }

// Серая подсказка с пробегающим бликом: белые копии букв по очереди проявляются (анимируем только opacity)
const Shine = ({ text }: { text: string }) => {
    let i = 0
    return (
        <span aria-label={text}>
            {text.split(' ').map((word, w) => (
                <span key={w} aria-hidden>
                    {w > 0 && ' '}
                    <span className="inline-block whitespace-nowrap">
                        {[...word].map((ch, c) => (
                            <span key={c} className="relative inline-block">
                                {ch}
                                <span className="hint-shine absolute inset-0 text-white" style={{ animationDelay: `${(i++) * 0.045}s` }}>{ch}</span>
                            </span>
                        ))}
                    </span>
                </span>
            ))}
        </span>
    )
}

// Первое задание сначала печатается (чтобы его заметили), потом переливается
const TypedHint = ({ text, onDone }: { text: string; onDone: () => void }) => {
    const [typed, setTyped] = useState(false)
    if (typed) return <Shine text={text} />
    return <Typewriter text={text} slow={1.4} cursor={false} onDone={() => { setTyped(true); onDone() }}
        format={(t) => <>{t}<span className="invisible">{text.slice(t.length)}</span></>} />
}

// Сначала a и b спускаются из самого логарифма на ось — видно, что это те же самые буквы
const WallDemo = ({ onDone }: { onDone: () => void }) => {
    const [right, setRight] = useState({ a: true, b: true })      // по какую сторону от 1 стоит буква
    const [step, setStep] = useState(0)                            // сколько раз перекидывали
    const [mover, setMover] = useState<'a' | 'b' | null>(null)
    const [settled, setSettled] = useState<number | null>(null)   // на каком шаге буквы уже приземлились
    const [ruleAt, setRuleAt] = useState<number | null>(null)     // строгая очередь: буквы → правило → знак → подсказка
    const [signAt, setSignAt] = useState<number | null>(null)
    const [hintAt, setHintAt] = useState<number | null>(null)
    const [shownPlus, setShownPlus] = useState(true)
    const [hintTyped, setHintTyped] = useState(false)            // первое задание допечаталось
    const { boxRef, axisRef, fly, nodes } = useFlyers()
    const aRef = useRef<HTMLElement>(null), bRef = useRef<HTMLElement>(null)
    const finished = useRef(false)
    const x = (w: 'a' | 'b') => (right[w] ? 205 : 70) + (w === 'b' ? 55 : 0)
    const arrived = settled !== null
    const together = right.a === right.b
    const landed = settled === step

    useEffect(() => {
        const t = setTimeout(() => fly((['a', 'b'] as const).map((key) => ({ key, label: key, el: (key === 'a' ? aRef : bRef).current, x: x(key) })), () => setSettled(0)), 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    useEffect(() => {
        if (step === 0) return
        const t = setTimeout(() => setSettled(step), 1100)
        return () => clearTimeout(t)
    }, [step])
    useEffect(() => {
        if (settled === null) return
        const t = [
            setTimeout(() => setRuleAt(settled), 500),
            setTimeout(() => { setSignAt(settled); setShownPlus(together) }, 2000),
            // в первый раз ждём, пока знак дважды подпрыгнет (.sign-nudge: 0.8 с паузы и два круга по 1.8 с)
            setTimeout(() => setHintAt(settled), settled === 0 ? 6400 : 3300),
        ]
        return () => t.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settled])
    // дальше пускаем, когда увидел пару слева (или наигрался)
    useEffect(() => {
        if (finished.current || signAt === null || signAt !== step) return
        if (!((together && !right.a) || step >= 4)) return
        const t = setTimeout(() => { finished.current = true; onDone() }, 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [signAt])

    const toss = (key: 'a' | 'b') => {
        if (hintAt !== step) return
        playJustClick(); setMover(key); setRight({ ...right, [key]: !right[key] }); setStep(step + 1)
    }
    const dot = (key: 'a' | 'b'): Dot => ({ key, label: key, x: arrived ? x(key) : null, calm: mover !== key })
    const hint = step === 0 ? 'Нажми на букву, перекинь её' : !together ? 'А теперь перекинь вторую' : null
    return (
        <div ref={boxRef} className="relative w-full flex flex-col items-center gap-3">
            <div ref={axisRef} className="w-full flex justify-center">
                <Axis dots={[dot('a'), dot('b')]} heart={landed ? { x: together ? (x('a') + x('b')) / 2 : X1, love: together } : null}
                    around={landed && together ? [x('a'), x('b')] : null} onDot={toss} invite={step === 0 && hintTyped} />
            </div>
            <div className="min-h-[28px] text-lg font-black text-[#8FA3AE] text-center">{hintAt === step && !finished.current && hint && (step === 0
                ? <TypedHint text={hint} onDone={() => setHintTyped(true)} />
                : <Shine key={hint} text={hint} />)}</div>
            <RuleLine>{landed && ruleAt === step && <motion.span key={step} className="block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><Rule together={together} full lead={step === 0 ? 'Когда' : 'Если'} again={together && step > 0} /></motion.span>}</RuleLine>
            <Formula>
                <LogHtml a="a" b="b" aRef={aRef} bRef={bRef} />
                {/* знак с нулём виден только после вывода: пока буква летит, знака нет; потом выскакивает крупно */}
                <motion.span className="inline-flex items-center gap-3" initial={{ scale: 0, opacity: 0 }}
                    animate={signAt === step ? { scale: [0, 1.9, 0.85, 1.25, 1], opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{ duration: signAt === step ? 0.9 : 0 }}>
                    <span className={`inline-flex w-[1.1em] justify-center ${signAt === step ? 'sign-nudge' : ''}`}><FlipSign key={signAt ?? -1} plus={shownPlus} /></span>
                    <span>0</span>
                </motion.span>
            </Formula>
            {nodes}
        </div>
    )
}
export const wallDemo: Part = { t: 'custom', label: 'Забор на единице', render: (done) => <WallDemo onDone={done} /> }

// ===== Настоящие числа =====
type Num = { tex: string; label: string; v: number }
// place — сначала сам расставляет числа по сторонам; blind — без подсказок: ни фразы до ответа, ни сердечка с обводкой
export type SideRound = { a: Num; b: Num; place?: boolean; blind?: boolean }
export const num = (label: string, v: number, tex = label.replace(',', '{,}')): Num => ({ tex, label, v })

// места на оси: по две с каждой стороны от единицы, меньшее — левее
const places = (r: SideRound) => {
    const a = r.a.v > 1, b = r.b.v > 1
    if (a !== b) return { a: a ? 225 : 95, b: b ? 225 : 95 }
    const base = a ? 205 : 70, aFirst = r.a.v < r.b.v
    return { a: base + (aFirst ? 0 : 55), b: base + (aFirst ? 55 : 0) }
}

// Один пример: числа спускаются из логарифма на ось, потом ученик выбирает знак
const SideCard = ({ round, onSolved }: { round: SideRound; onSolved: () => void }) => {
    const { boxRef, axisRef, fly, nodes, flying } = useFlyers()
    const aRef = useRef<HTMLElement>(null), bRef = useRef<HTMLElement>(null)
    const [placed, setPlaced] = useState(0)        // сколько чисел уже на оси
    const [bad, setBad] = useState<number | null>(null)
    const [badSign, setBadSign] = useState<boolean | null>(null)
    const [ok, setOk] = useState(false)
    const [told, setTold] = useState(false)        // знак уже встал на место — можно писать вывод
    const [praise, setPraise] = useState('')
    const [intro, setIntro] = useState(0)          // 0 — только логарифм, 1 — ось с точками, 2 — вопрос
    useEffect(() => {
        const t = [setTimeout(() => setIntro(1), 1000), setTimeout(() => setIntro(2), 1700)]
        return () => t.forEach(clearTimeout)
    }, [])
    const done = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(done.current), [])
    const [tick, setTick] = useState(true)
    useEffect(() => {
        if (ok) return
        const t = setInterval(() => setTick((v) => !v), 1800)
        return () => clearInterval(t)
    }, [ok])
    const together = (round.a.v > 1) === (round.b.v > 1)
    const placing = !!round.place && placed < 2
    const both = placed === 2
    const cur = placed === 0 ? round.a : round.b
    const at = places(round)
    // две пустые точки: верное место числа и обманка по другую сторону от единицы
    const right = placed === 0 ? at.a : at.b
    let wrong = right > X1 ? 95 : 225
    if (placed === 1 && Math.abs(wrong - at.a) < 35) wrong = wrong < X1 ? 55 : 275
    // без расстановки числа спускаются сами
    useEffect(() => {
        if (round.place) return
        const t = setTimeout(() => fly([
            { key: 'a', label: round.a.label, el: aRef.current, x: at.a },
            { key: 'b', label: round.b.label, el: bRef.current, x: at.b },
        ], () => setPlaced(2)), 1900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const spot = (x: number) => {
        if (flying) return
        if (x !== right) { setBad(x); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        playJustClick(); setBad(null)
        const key = placed === 0 ? 'a' : 'b'
        fly([{ key, label: cur.label, el: (key === 'a' ? aRef : bRef).current, x: right }], () => setPlaced(placed + 1))
    }
    const sign = (p: boolean) => {
        if (ok) return
        if (p !== together) { setBadSign(p); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setBadSign(null); setOk(true); showAnswerMeme(true)
        setPraise(CORRECT_FEEDBACK_PHRASES[Math.floor(Math.random() * CORRECT_FEEDBACK_PHRASES.length)])
        done.current = setTimeout(() => { setTold(true); done.current = setTimeout(onSolved, 2800) }, 1700)
    }
    return (
        <div ref={boxRef} className="relative w-full flex flex-col items-center gap-3">
            {/* сначала логарифм; пока не решили, знак крутится «>» ↔ «<» */}
            <motion.div className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                <Formula>
                    <LogHtml a={round.a.label} b={round.b.label} aRef={aRef} bRef={bRef} />
                    {/* угадал — знак перестаёт крутиться и крупно подпрыгивает уже в верном положении */}
                    <motion.span className="inline-flex" initial={false} animate={ok ? { scale: [1, 2.6, 0.85, 1.35, 1] } : { scale: 1 }}
                        transition={{ duration: 1.2, delay: ok ? 0.35 : 0 }}>
                        <FlipSign plus={ok ? together : tick} />
                    </motion.span>
                    <span>0</span>
                </Formula>
            </motion.div>
            <div ref={axisRef} className="w-full flex justify-center transition-opacity duration-500" style={{ opacity: intro >= 1 ? 1 : 0 }}>
                <Axis dots={[
                    { key: 'a', label: round.a.label, x: placed >= 1 ? at.a : null, calm: true },
                    { key: 'b', label: round.b.label, x: placed >= 2 ? at.b : null, calm: true },
                ]} {...(both && !round.blind ? togetherProps(together, at.a, at.b) : {})}
                    spots={placing && !flying && intro >= 1 ? [right, wrong].sort((m, n) => m - n) : undefined} bad={bad} color={placed === 0 ? A_COL : B_COL} onSpot={spot} />
            </div>
            {placing && intro >= 2 && <div className="text-xl font-black text-[#F2F7FB] text-center">Где находится <Mk key={placed} c={placed === 0 ? A_COL : B_COL}>{cur.label}</Mk>? Выбери точку</div>}
            {both && (!round.blind || told) && <RuleLine><span key={String(told)}><Rule together={together} full={told} /></span></RuleLine>}
            {both && !ok && (
                <div className="drop-in-options grid grid-cols-2 gap-2 w-full max-w-[260px]">
                    {[true, false].map((p) => (
                        <button key={String(p)} type="button" onClick={() => sign(p)} disabled={badSign === p} aria-label={p ? 'больше нуля' : 'меньше нуля'}
                            className="rounded-xl border-2 border-b-4 active:border-b-0 py-2 text-3xl font-black text-[#F2F7FB]"
                            style={{ background: badSign === p ? '#3A1F1E' : '#1F2C32', borderColor: badSign === p ? MINUS : '#37464F', opacity: badSign === p ? 0.6 : 1 }}>{p ? '>0' : '<0'}</button>
                    ))}
                </div>
            )}
            {told && <Note ok>{praise}</Note>}
            {(bad !== null || badSign !== null) && !ok && <Note ok={false}>{placing ? 'Сравни это число с единицей' : 'Посмотри: вместе они или раздельно?'}</Note>}
            {nodes}
        </div>
    )
}
const SideGame = ({ rounds, onDone }: { rounds: SideRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-sm font-bold text-[#5C6B73]">{r + 1} из {rounds.length}</div>
            <motion.div key={r} className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <SideCard round={rounds[r]} onSolved={() => { if (r + 1 >= rounds.length) onDone(); else setR(r + 1) }} />
            </motion.div>
        </div>
    )
}
export const sideGame = (label: string, rounds: SideRound[]): Part => ({ t: 'custom', label, render: (done) => <SideGame rounds={rounds} onDone={done} /> })

// ===== Тащим a и b пальцем =====
export type DragRound = { prompt: string; a: number; b: number; target: boolean; ok: string }   // target true — нужно «больше нуля»
const PX = X1 - X0                          // пикселей на единицу
const DragCard = ({ round, fresh, onSolved }: { round: DragRound; fresh: boolean; onSolved: () => void }) => {
    const [v, setV] = useState({ a: round.a, b: round.b })
    const [drag, setDrag] = useState<'a' | 'b' | null>(null)
    const [state, setState] = useState<'idle' | 'ok' | 'bad'>('idle')
    const boxRef = useRef<HTMLDivElement>(null)
    const done = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(done.current), [])
    const x = (n: number) => X0 + n * PX
    const together = (v.a > 1) === (v.b > 1)
    const valueAt = (clientX: number) => {
        const r = boxRef.current!.querySelector('svg')!.getBoundingClientRect()
        return Math.min(2.05, Math.max(0.15, (((clientX - r.left) / r.width) * 320 - X0) / PX))
    }
    const move = (key: 'a' | 'b', raw: number) => {
        const other = v[key === 'a' ? 'b' : 'a']
        let n = raw
        if (Math.abs(n - 1) < 0.14) n = n < 1 ? 0.86 : 1.14                 // на самой единице стоять нельзя
        if (Math.abs(n - other) < 0.28) n = n < other ? other - 0.28 : other + 0.28   // буквы не налезают
        if (n < 0.12 || n > 2.1 || Math.abs(n - 1) < 0.1) return
        setV({ ...v, [key]: n })
    }
    const release = () => {
        if (!drag) return
        setDrag(null)
        if (together === round.target) { setState('ok'); showAnswerMeme(true); done.current = setTimeout(onSolved, 2600) }
        else { setState('bad'); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {/* новое задание крупно подпрыгивает: видно, что условие поменялось */}
            <motion.div className="text-xl md:text-2xl font-black text-[#F2F7FB] text-center" initial={false}
                animate={fresh ? { scale: [1, 1.35, 0.92, 1.12, 1] } : { scale: 1 }} transition={{ duration: 1, delay: 0.5 }}>{round.prompt}</motion.div>
            <Formula><LogHtml a="a" b="b" /><FlipSign plus={together} /><span>0</span></Formula>
            <div ref={boxRef} className="w-full flex justify-center touch-none select-none cursor-grab"
                onPointerDown={(e) => {
                    if (state === 'ok') return
                    const n = valueAt(e.clientX)
                    const key = Math.abs(n - v.a) <= Math.abs(n - v.b) ? 'a' : 'b'
                    e.currentTarget.setPointerCapture(e.pointerId); setDrag(key); setState('idle'); move(key, n)
                }}
                onPointerMove={(e) => { if (drag) move(drag, valueAt(e.clientX)) }}
                onPointerUp={release} onPointerCancel={release}>
                <Axis live dots={[{ key: 'a', label: 'a', x: x(v.a) }, { key: 'b', label: 'b', x: x(v.b) }]} {...togetherProps(together, x(v.a), x(v.b))} />
            </div>
            {state === 'ok' && <Note ok>{round.ok}</Note>}
            {state === 'bad' && <Note ok={false}>{round.target ? 'Собери a и b вместе' : 'Разведи a и b раздельно'}</Note>}
        </div>
    )
}
const DragGame = ({ rounds, onDone }: { rounds: DragRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-sm font-bold text-[#5C6B73]">{r + 1} из {rounds.length}</div>
            <DragCard key={r} round={rounds[r]} fresh={r > 0} onSolved={() => { if (r + 1 >= rounds.length) onDone(); else setR(r + 1) }} />
        </div>
    )
}
export const dragGame = (label: string, rounds: DragRound[]): Part => ({ t: 'custom', label, render: (done) => <DragGame rounds={rounds} onDone={done} /> })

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
