'use client'

// Блок «Производная» (ЕГЭ №9) → урок «Как считать производную» (SCENEWALK), оформлен по шаблону логарифмов
// (logNegative.tsx: FlipDemo / RootDemo): вступление печатными строками, маркер и качающаяся стрелка на нужном месте,
// кнопка, потом копия справа и число летит по параболе. Все числа белые, цвет только у маркера.
//   DropDemo: (c·tⁿ)′ → степень-копия спускается вниз налево, умножается на число, сама степень −1;
//   BuildSeries: ученик сам собирает ответ по этапам (число впереди → новая степень), сначала без числа, потом с ним;
//   PolyDerivative: фигурная скобка под слагаемым едет вправо, производная каждого — выбором.
// Всё идёт строго по очереди: текст печатается → пауза → маркер → следующая строка → кнопка.

import { Fragment, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { PlainMath, SUP_STYLE } from '@/components/geometry/plain-math'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import 'katex/dist/katex.min.css'
import { AckButton, ChoiceGame, Note, SceneRunner, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { TrialDifficulty, type DifficultyLevel } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { HandUnderline } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import { CORRECT_COLOR, walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { Typewriter } from '@/components/geometry/Typewriter'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { dessert } from './logHelpers'
import type { SceneLesson } from './types'

const INK = '#F2F7FB'
const KEY = hexToRgba(GGEGE_PALETTE.blue.button, 0.3)       // маркер на степени
const WARN = hexToRgba(GGEGE_PALETTE.orange.button, 0.35)   // маркер на «−1»
const SPRING = { type: 'spring' as const, stiffness: 320, damping: 14 }
const SLOW = { type: 'spring' as const, stiffness: 90, damping: 12 }
const POP = { type: 'spring' as const, stiffness: 320, damping: 11 }

// Печатная строка с маркером на ключевых словах (как в логарифмах): печатаем, после печати подсвечиваем
type Seg = { t: string; c?: string }
const MarkSay = ({ segs, onDone }: { segs: Seg[]; onDone: () => void }) => {
    const [typed, setTyped] = useState(false)
    return (
        <div className="w-full text-center font-black text-[#F2F7FB] text-lg md:text-xl">
            {typed
                ? segs.map((g, i) => g.c
                    ? <span key={i} className="rounded-[4px] px-[5px] py-[1px] text-[#F2F7FB]" style={{ backgroundColor: g.c }}>{g.t}</span>
                    : <Fragment key={i}>{g.t}</Fragment>)
                : <Typewriter text={segs.map((g) => g.t).join('')} onDone={() => { setTyped(true); setTimeout(onDone, 350) }} />}
        </div>
    )
}

// Степень как HTML (основание + показатель): для перелёта нужны настоящие элементы, а не KaTeX
const Sup = ({ children, innerRef, style, className }: { children: React.ReactNode; innerRef?: React.Ref<HTMLSpanElement>; style?: React.CSSProperties; className?: string }) => (
    <span ref={innerRef} className={cn('ml-0.5 mt-[-0.05em] inline-block text-[0.55em] leading-none self-start', className)} style={style}>{children}</span>
)

// Изогнутая стрелка от степени: дуга вверх, налево и вниз — туда, куда степень спустится. Рисуется линией, потом наконечник.
// Единицы viewBox = em шрифта степени; начало координат — левый верхний угол степени.
const ARC = { s: [0.05, -0.2], c1: [-0.2, -1.5], c2: [-2.5, -1.3], e: [-2.25, 1.55] }
const arcHead = (() => {
    const dx = ARC.e[0] - ARC.c2[0], dy = ARC.e[1] - ARC.c2[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L
    const w = (a: number) => { const c = Math.cos(a), sn = Math.sin(a); return [ARC.e[0] - 0.6 * (ux * c - uy * sn), ARC.e[1] - 0.6 * (ux * sn + uy * c)] }
    const l = w(0.5), r = w(-0.5)
    return `M ${l[0]} ${l[1]} L ${ARC.e[0]} ${ARC.e[1]} L ${r[0]} ${r[1]}`
})()
const Arrow = () => (
    <motion.svg className="pointer-events-none absolute overflow-visible" style={{ left: '-4em', top: '-2.6em', width: '6em', height: '5em' }}
        viewBox="-4 -2.6 6 5" fill="none" stroke={GGEGE_PALETTE.blue.button} strokeWidth={0.26} strokeLinecap="round" strokeLinejoin="round"
        initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.path d={`M ${ARC.s[0]} ${ARC.s[1]} C ${ARC.c1[0]} ${ARC.c1[1]}, ${ARC.c2[0]} ${ARC.c2[1]}, ${ARC.e[0]} ${ARC.e[1]}`}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
        <motion.path d={arcHead} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: `${ARC.e[0]}px ${ARC.e[1]}px` }}
            transition={{ delay: 1.2, duration: 0.3 }} />
    </motion.svg>
)

// Летящая копия числа: поверх всего, двигается только transform
const FlyingNum = ({ from, x, y, scale, text }: { from: { left: number; top: number }; x: MotionValue<number>; y: MotionValue<number>; scale: MotionValue<number>; text: string }) => (
    <span className="pointer-events-none absolute flex h-0 w-0 items-center justify-center" style={{ left: from.left, top: from.top }}>
        <motion.span className="inline-block px-[3px] font-black text-[#F2F7FB]" style={{ x, y, scale }}>{text}</motion.span>
    </span>
)

// ===== (c·tⁿ)′: копия степени спускается вниз налево, умножается на число, сама степень −1 =====
const ORDER = ['idle', 'copy', 'fly', 'land', 'dot', 'prod', 'wait', 'minus', 'newexp', 'simp', 'done'] as const
type Phase = typeof ORDER[number]
type DropProps = { c: number; n: number; label: string; label2?: string; lines?: [Seg[], Seg[]]; intro?: boolean; auto?: boolean; onDone: () => void }

const DEFAULT_LINES: [Seg[], Seg[]] = [
    [{ t: 'Смотрим на ' }, { t: 'степень', c: KEY }],
    [{ t: 'Она ' }, { t: 'спускается вниз налево', c: KEY }],
]

const LESS_LINE: Seg[] = [{ t: 'И ' }, { t: 'степень уменьшаем на 1', c: WARN }]

export const DropDemo = ({ c, n, label, label2 = 'Степень на 1 меньше', lines = DEFAULT_LINES, intro, auto, onDone }: DropProps) => {
    const hasC = c !== 1
    const prod = n * c
    const newExp = n - 1
    const ghost = n <= 1                       // степень 1 и 0 не пишут: показываем бледной
    const src = useRef<HTMLSpanElement>(null)  // степень в правой копии
    const dst = useRef<HTMLSpanElement>(null)  // место перед t, куда она спускается
    const row = useRef<HTMLDivElement>(null)
    const [from, setFrom] = useState({ left: 0, top: 0 })
    const d = useRef({ x: 0, y: 0 })
    const [phase, setPhase] = useState<Phase>('idle')
    const [caption, setCaption] = useState('')
    // ip: -1 пауза, 0 печатается первая строка, 1 маркер, 2 печатается вторая строка и рисуется стрелка,
    // 3 кнопка
    const lastIp = 3
    const [btn2, setBtn2] = useState(false)  // вторая кнопка появляется после печати строки «уменьшаем на 1»
    const [ip, setIp] = useState(intro ? -1 : 9)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => {
        const ts = timers.current
        if (!intro) return () => ts.forEach(clearTimeout)
        const t = setTimeout(() => setIp(0), 800)
        return () => { clearTimeout(t); ts.forEach(clearTimeout) }
    }, [intro])
    const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)) }

    const p = useMotionValue(0)
    const x = useTransform(p, (v) => d.current.x * v)
    const y = useTransform(p, (v) => d.current.y * v - 56 * 4 * v * (1 - v))
    const sc = useTransform(p, (v) => 0.55 + 0.45 * v)

    const K = auto ? 0.4 : 0.65 // масштаб времени: в автоматическом показе всё живее
    const at = (t: number, ph: Phase, cap = '') => { later(t, () => { setPhase(ph); setCaption(cap) }) }
    // Второй этап: к бледной старой степени приписываем «−1», вместе они превращаются в новую степень
    const stage2 = (t0: number) => {
        let t = t0
        at(t, 'minus', '')
        t += 4200 * K; at(t, 'newexp', `${n} − 1 = ${newExp}`)
        if (newExp <= 1) { t += 2600 * K; at(t, 'simp', newExp === 1 ? 't¹ — это просто t' : 't⁰ = 1, поэтому t исчезает') }
        t += 1800 * K; at(t, 'done')
        later(t + 800 * K, onDone)
    }
    const go = () => {
        if (phase !== 'idle' || ip < lastIp) return
        if (!auto) playJustClick()
        let t = 0
        at(t, 'copy')
        t += 1600 * K
        later(t, () => {
            const s = src.current, e = dst.current, r = row.current
            if (!s || !e || !r) return
            const sr = s.getBoundingClientRect(), er = e.getBoundingClientRect(), rr = r.getBoundingClientRect()
            d.current = { x: er.left + er.width / 2 - (sr.left + sr.width / 2), y: er.top + er.height / 2 - (sr.top + sr.height / 2) }
            setFrom({ left: sr.left + sr.width / 2 - rr.left, top: sr.top + sr.height / 2 - rr.top })
            setPhase('fly')
            animate(p, 1, { duration: 1.9 * K, ease: 'easeInOut' })
        })
        t += 2000 * K
        at(t, 'land', hasC ? 'Умножаем её на число впереди' : '')
        if (hasC) {
            t += 2000 * K; at(t, 'dot', 'Умножаем её на число впереди')
            t += 1900 * K; at(t, 'prod', `${n} · ${c} = ${prod}`)
        }
        if (n > 0) {
            // первый этап закончен: степень спустилась. Второй — по кнопке (в автоматическом показе сразу)
            t += 2000 * K; at(t, 'wait', hasC ? `${n} · ${c} = ${prod}` : 'Степень спустилась вниз налево')
            if (auto) stage2(t + 500)
        } else {
            t += 1400 * K; at(t, 'simp', 'Ноль на что ни умножай, будет ноль')
            t += 1100 * K; at(t, 'done')
            later(t + 600 * K, onDone)
        }
    }
    const go2 = () => {
        if (phase !== 'wait' || !btn2) return
        playJustClick()
        stage2(0)
    }
    // Автоматический показ: сам стартует после короткой паузы
    useEffect(() => {
        if (!auto) return
        const t = setTimeout(go, 700)
        timers.current.push(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const idx = ORDER.indexOf(phase)
    const shown = idx >= 1
    const landed = idx >= 3
    const flying = phase === 'fly'
    const mark = intro ? ip >= 1 : true
    // Что осталось от t и степени в ответе
    const iWait = ORDER.indexOf('wait'), iMinus = ORDER.indexOf('minus'), iNew = ORDER.indexOf('newexp'), iSimp = ORDER.indexOf('simp')
    const showT = n === 0 ? idx < 5 : !(idx >= iSimp && newExp === 0)
    const showExp = n === 0 ? idx < 5 : !(idx >= iSimp && newExp <= 1)
    // степень спустилась (копия улетела) — наверху она остаётся бледной, пока её не уменьшат
    const palePhase = idx >= 2 && idx < iNew
    const expOpacity = palePhase ? 0.35 : ghost && idx < iNew ? 0.4 : 1
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div ref={row} className="relative flex items-center justify-center gap-2 font-black text-[#F2F7FB] text-[34px] md:text-5xl h-[170px] max-w-full">
                <span className="inline-flex items-center whitespace-nowrap">
                    <span>(</span>
                    {hasC && <span>{c}</span>}
                    <span className="italic" style={{ opacity: n === 0 ? 0.4 : 1 }}>t</span>
                    <Sup className="relative rounded-[4px] px-[3px] transition-colors duration-500" style={{ backgroundColor: mark ? KEY : 'transparent', opacity: ghost ? 0.4 + (mark ? 0.6 : 0) : 1 }}>
                        {n}
                        {mark && !auto && phase === 'idle' && ip >= 2 && <Arrow />}
                    </Sup>
                    <span>)′</span>
                </span>
                <span className="px-1">=</span>
                <span className="inline-flex items-center whitespace-nowrap" style={{ visibility: shown ? 'visible' : 'hidden' }}>
                    {/* место для числа, которое спустится; потом «· число» или произведение */}
                    {hasC && idx >= 5 ? (
                        <motion.span key="prod" className="inline-block" initial={{ scale: 2.4 }} animate={{ scale: 1 }} transition={POP}>{prod}</motion.span>
                    ) : (
                        <>
                            <span ref={dst} className="inline-block" style={{ opacity: landed ? 1 : 0 }}>{n}</span>
                            {hasC && (
                                <>
                                    <span className="mx-1.5 text-[#8FA3AE]" style={{ opacity: idx >= 4 ? 1 : 0 }}>·</span>
                                    <motion.span className="inline-block" initial={false} animate={{ scale: shown ? 1 : 0.4, opacity: shown ? 1 : 0 }} transition={SPRING}>{c}</motion.span>
                                </>
                            )}
                        </>
                    )}
                    {showT && <motion.span className="italic inline-block" initial={false} animate={{ scale: shown ? 1 : 0.4, opacity: shown ? (n === 0 ? 0.4 : 1) : 0 }} transition={SPRING}>t</motion.span>}
                    {showExp && (
                        <Sup innerRef={src} style={{ opacity: idx === iMinus ? 1 : expOpacity }}>
                            {idx >= iNew ? (
                                <motion.span key="ne" className="inline-block" initial={{ scale: 3 }} animate={{ scale: 1 }} transition={auto ? POP : SLOW}>{newExp}</motion.span>
                            ) : idx === iMinus ? (
                                // бледная старая степень и «−1» обведены вместе — смотреть сюда, потом они сольются в новую степень
                                <motion.span className="inline-flex items-center rounded-[6px] px-[3px]" style={{ boxShadow: `0 0 0 2px ${GGEGE_PALETTE.orange.button}` }}
                                    initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={auto ? POP : SLOW}>
                                    <span style={{ opacity: 0.35 }}>{n}</span>
                                    <motion.span className="ml-[2px] inline-block rounded-[4px] px-[3px]" style={{ backgroundColor: WARN }} initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...(auto ? POP : SLOW), delay: auto ? 0.4 : 1.4 }}>−1</motion.span>
                                </motion.span>
                            ) : n}
                        </Sup>
                    )}
                </span>
                {flying && <FlyingNum from={from} x={x} y={y} scale={sc} text={String(n)} />}
            </div>
            {/* после нажатия кнопки прошлые строки бледнеют */}
            <div className="flex w-full flex-col gap-4 transition-[opacity,filter] duration-500" style={phase !== 'idle' ? { opacity: 0.3, filter: 'grayscale(1)' } : undefined}>
                {intro && ip >= 0 && (
                    <MarkSay key="l1" segs={lines[0]} onDone={() => { setTimeout(() => setIp(1), 600); setTimeout(() => setIp(2), 1700) }} />
                )}
                {intro && ip >= 2 && (
                    <MarkSay key="l2" segs={lines[1]} onDone={() => setTimeout(() => setIp(3), 1300)} />
                )}
            </div>
            {!auto && phase === 'idle' && ip >= lastIp && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{label}</button>
                </div>
            )}
            {phase !== 'idle' && (
                <div className="min-h-[30px] w-full text-center text-lg font-black text-[#F2F7FB]">
                    {caption && (
                        <motion.div key={caption} className="flex items-center justify-center gap-2" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                            {phase === 'wait' && (
                                <motion.span className="inline-flex" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={POP} style={{ color: CORRECT_COLOR }}>
                                    <Check size={26} strokeWidth={4} />
                                </motion.span>
                            )}
                            {caption}
                        </motion.div>
                    )}
                </div>
            )}
            {!auto && (phase === 'wait' || idx > iWait) && (
                <div className="w-full transition-opacity duration-500" style={idx > iWait ? { opacity: 0.3 } : undefined}>
                    <MarkSay key="l3" segs={LESS_LINE} onDone={() => setBtn2(true)} />
                </div>
            )}
            {!auto && phase === 'wait' && btn2 && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go2}>{label2}</button>
                </div>
            )}
        </div>
    )
}

// ===== Ученик собирает ответ сам: сначала число впереди, потом новая степень =====
const slotBox = (child: React.ReactNode, small?: boolean) => (
    <span className={cn('inline-flex items-center justify-center rounded-xl border-2 border-dashed px-2', small ? 'h-[30px] min-w-[30px] text-xl' : 'h-[54px] min-w-[54px] text-3xl')}
        style={{ borderColor: GGEGE_PALETTE.purple.button, backgroundColor: '#161F23' }}>{child}</span>
)
const qMark = (
    <span className="animate-slot-label" style={{ ['--slot-c' as string]: GGEGE_PALETTE.purple.button } as React.CSSProperties}>?</span>
)
type BuildTask = { c: number; n: number; coefOpts: string[]; expOpts: string[]; hint1: string; hint2: string; level: DifficultyLevel }
const DerivBuild = ({ c, n, coefOpts, expOpts, hint1, hint2, onDone, head = (f) => f }: Omit<BuildTask, 'level'> & { onDone: () => void; head?: (formula: React.ReactNode) => React.ReactNode }) => {
    const [stage, setStage] = useState<0 | 1 | 2>(0) // что уже стоит в ответе
    const hasC = c !== 1
    return (
        <div className="w-full flex flex-col gap-3">
            {head(
                <div className="flex items-center justify-center gap-2 font-black text-[#F2F7FB] text-[34px] min-h-[100px] whitespace-nowrap">
                    <span className="inline-flex items-center">
                        <span>(</span>{hasC && <span>{c}</span>}<span className="italic">t</span><Sup>{n}</Sup><span>)′ =</span>
                    </span>
                    {stage === 0 ? slotBox(qMark) : <motion.span className="inline-block" initial={{ scale: 0.3, y: -24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={POP}>{n * c}</motion.span>}
                    <span className="inline-flex items-start">
                        <span className="italic">t</span>
                        {/* пока выбираем число, место под степень бледное: смотрим только на первый пропуск */}
                        <Sup>{stage === 0 ? <span className="inline-block opacity-30 grayscale">{slotBox('?', true)}</span> : stage === 1 ? slotBox(qMark, true) : (
                            <motion.span className="inline-block" initial={{ scale: 3 }} animate={{ scale: 1 }} transition={POP}>{n - 1}</motion.span>
                        )}</Sup>
                    </span>
                </div>
            )}
            {/* один ChoiceGame на два шага: верный вариант не встаёт на то же место */}
            <ChoiceGame onPick={(r) => setStage(r === 0 ? 1 : 2)} onDone={onDone} rounds={[
                { prompt: 'Что встанет перед t?', view: <>Что встанет <HandUnderline c={GGEGE_PALETTE.purple.button}>перед t</HandUnderline>?</>, options: coefOpts, correct: String(n * c), hint: hint1 },
                { prompt: 'Какая теперь степень?', view: <>Какая теперь <HandUnderline c={GGEGE_PALETTE.purple.button}>степень</HandUnderline>?</>, options: expOpts, correct: String(n - 1), hint: hint2 },
            ]} />
        </div>
    )
}

// Серия сборок по общему шаблону упражнений: счётчик слева, сложность и лампочка справа
const NEXT_TASK_MS = 700
const BuildSeries = ({ tasks, onDone }: { tasks: BuildTask[]; onDone: () => void }) => {
    const [i, setI] = useState(0)
    const timer = useRef<ReturnType<typeof setTimeout>>()
    useEffect(() => () => clearTimeout(timer.current), [])
    const { level, ...task } = tasks[i]
    const next = () => {
        timer.current = setTimeout(() => (i + 1 >= tasks.length ? onDone() : setI(i + 1)), NEXT_TASK_MS)
    }
    return (
        <div className="w-full flex flex-col gap-2">
            <motion.div key={i} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <DerivBuild {...task} onDone={next} head={(formula) => (
                    <TrialDifficulty n={i + 1} total={tasks.length} level={level}>
                        <div className="flex flex-col gap-2"><TrialCounter n={i + 1} total={tasks.length} />{formula}</div>
                    </TrialDifficulty>
                )} />
            </motion.div>
        </div>
    )
}

// Несколько вопросов подряд: счётчик, вопрос и сложность справа
const ChoiceSeries = ({ rounds, onDone }: { rounds: ChoiceRound[]; onDone: () => void }) => (
    <ChoiceGame difficulty rounds={rounds} onDone={onDone} />
)

// ===== Быстрое стирание t: (17t)′ → копия справа → t зачёркивается и падает, остаётся число =====
// Шаги строки: 0 — только пример, 1 — копия «17t», 2 — t зачёркнута, 3 — t упала
const ERASE_AT = [500, 1100, 1900]
const EraseRow = ({ num, onDone }: { num: number; onDone: () => void }) => {
    const [step, setStep] = useState(0)
    useEffect(() => {
        const ts = ERASE_AT.map((ms, i) => setTimeout(() => { setStep(i + 1); if (i === 2) playJustClick() }, ms))
        ts.push(setTimeout(onDone, 3000))
        return () => ts.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 font-black text-[#F2F7FB] text-[34px] md:text-5xl h-[64px] whitespace-nowrap">
            <span className="justify-self-end">({num}<span className="italic">t</span>)′</span>
            <span>=</span>
            <motion.span className="inline-flex justify-self-start" initial={false} animate={{ opacity: step >= 1 ? 1 : 0, scale: step >= 1 ? 1 : 0.4 }} transition={SPRING}>
                <span>{num}</span>
                <motion.span className="relative inline-block rounded-[4px] px-[3px] italic" style={{ backgroundColor: step >= 1 && step < 3 ? WARN : 'transparent' }}
                    initial={false} animate={step >= 3 ? { y: 48, rotate: 40, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.7, ease: 'easeIn' }}>
                    t
                    <motion.span className="absolute left-0 top-1/2 h-[4px] w-full origin-left rounded-full" style={{ backgroundColor: GGEGE_PALETTE.orange.button }}
                        initial={{ scaleX: 0 }} animate={{ scaleX: step >= 2 ? 1 : 0 }} transition={{ duration: 0.35 }} />
                </motion.span>
            </motion.span>
        </div>
    )
}
// Строки идут по одной: следующая появляется, когда в прошлой t уже стёрта
const EraseT = ({ nums, onDone }: { nums: number[]; onDone: () => void }) => {
    const [shown, setShown] = useState(1)
    return (
        <div className="w-full flex flex-col gap-3">
            {nums.slice(0, shown).map((num, i) => (
                <EraseRow key={num} num={num} onDone={() => (i + 1 < nums.length ? setShown(i + 2) : onDone())} />
            ))}
        </div>
    )
}

// ===== Производная числа: примеры появляются по одному, у каждого выпрыгивает ноль =====
const ZERO_NUMS = ['10', '15', '−20', '1 000 000 000']
const ZERO_STEP_MS = 1300
const ZeroRows = ({ onDone }: { onDone: () => void }) => {
    const [step, setStep] = useState(0) // чётный шаг — пример, нечётный — его ноль
    useEffect(() => {
        const finished = step >= ZERO_NUMS.length * 2 - 1
        const t = setTimeout(() => (finished ? onDone() : setStep(step + 1)), step % 2 ? ZERO_STEP_MS : 600)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step])
    return (
        <div className="w-full flex flex-col items-center gap-2 font-black text-[#F2F7FB] text-[28px] md:text-4xl">
            {ZERO_NUMS.map((num, i) => (
                <div key={num} className="flex items-center gap-3 whitespace-nowrap transition-opacity duration-300" style={{ opacity: step >= i * 2 ? 1 : 0 }}>
                    <span>({num})′ =</span>
                    <motion.span className="inline-block" initial={false} animate={step >= i * 2 + 1 ? { scale: 1, opacity: 1 } : { scale: 3, opacity: 0 }} transition={POP}>0</motion.span>
                </div>
            ))}
        </div>
    )
}

// Развилка: объяснение «почему ноль» по желанию, можно сразу идти дальше
const WhyBranch = ({ parts, onDone }: { parts: Part[]; onDone: () => void }) => {
    const [pick, setPick] = useState<'why' | 'skip' | null>(null)
    const choose = (v: 'why' | 'skip') => {
        playJustClick(); setPick(v)
        if (v === 'skip') onDone()
    }
    if (pick === 'why') return (
        <div className="w-full flex flex-col items-center gap-4">
            <SceneRunner parts={parts} onSettled={onDone} />
        </div>
    )
    if (pick === 'skip') return null
    return (
        <div className="drop-in-options w-full flex flex-col gap-3">
            <button type="button" className={cn(walkthroughButtonClass(true), 'w-full flex-none')} style={walkthroughButtonStyle(true)} onClick={() => choose('why')}>Объясни, почему ноль</button>
            <button type="button" onClick={() => choose('skip')}
                className="min-h-[56px] w-full rounded-xl border-2 border-b-4 active:border-b-0 border-[#3A464E] bg-[#161F23] text-lg font-black text-[#F2F7FB]">Верю, идём дальше</button>
        </div>
    )
}

// «Производная звучит страшно» + стикер персонажа в ужасе
const ScaryLine = ({ onDone }: { onDone: () => void }) => {
    const [typed, setTyped] = useState(false)
    useEffect(() => {
        if (!typed) return
        const t = setTimeout(onDone, 1800)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [typed])
    return (
        <div className="w-full flex items-center justify-center gap-3">
            <div className="text-lg md:text-xl font-black text-[#F2F7FB]">
                <Typewriter text="Производная звучит страшно…" onDone={() => setTimeout(() => setTyped(true), 300)} />
            </div>
            <div className="w-24 h-24 shrink-0">
                {typed && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <motion.img src="/answer-meme-wrong/38.webp" alt="" className="w-full h-full object-contain"
                        initial={{ scale: 0, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={POP} />
                )}
            </div>
        </div>
    )
}

// ===== Многочлен: скобка под слагаемым, производная каждого — выбором =====
type Term = { sign: '+' | '−' | ''; c: number; n: number }
const TermView = ({ t, tight }: { t: Term; tight?: boolean }) => (
    <span className="inline-flex items-baseline whitespace-nowrap">
        {t.sign && <span className={cn('text-[#8FA3AE]', tight ? 'mr-0.5' : 'mx-0.5 md:mx-1.5')}>{t.sign}</span>}
        {(t.c !== 1 || t.n === 0) && <span>{t.c}</span>}
        {t.n > 0 && <span className="italic">t</span>}
        {t.n > 1 && <Sup className="relative -top-[0.65em] self-auto">{t.n}</Sup>}
    </span>
)
// '$-36t^2$' → { sign: '−', c: 36, n: 2 } — варианты рисуем тем же шрифтом, что и сам пример
const parseTerm = (o: string): Term => {
    const m = o.replace(/\$/g, '').match(/^(-?)(\d*)(t?)(?:\^(\d+))?$/)
    if (!m) return { sign: '', c: 0, n: 0 }
    const hasT = m[3] === 't'
    return { sign: m[1] ? '−' : '', c: m[2] ? Number(m[2]) : 1, n: hasT ? (m[4] ? Number(m[4]) : 1) : 0 }
}
type PolyStep = { term: Term; options: string[]; correct: string; hint: string; result: Term | null }
// Тайминги: ответ спускается под скобку → пауза → скобка едет к следующему слагаемому
const DROP_S = 1.1
const BRACE_MOVE_MS = 2400
export const PolyDerivative = ({ steps, onDone, finish }: { steps: PolyStep[]; onDone: () => void; finish: string }) => {
    const [i, setI] = useState(0)          // где сейчас скобка
    const [shown, setShown] = useState(0)  // сколько ответов уже записано
    const [wrong, setWrong] = useState<string[]>([])
    const finished = i >= steps.length
    const busy = shown > i
    useEffect(() => {
        if (!finished) return
        const t = setTimeout(onDone, 1600)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [finished])
    useEffect(() => {
        if (!busy) return
        const t = setTimeout(() => { setWrong([]); setI(shown) }, BRACE_MOVE_MS)
        return () => clearTimeout(t)
    }, [busy, shown])
    const pick = (o: string) => {
        if (finished || busy || wrong.includes(o)) return
        const s = steps[i]
        if (o === s.correct) {
            playJustClick(); showAnswerMeme(true)
            setShown(i + 1)
        } else { setWrong((w) => [...w, o]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
    }
    // Каждое слагаемое — свой столбик: сверху слагаемое, под ним скобка (если сейчас оно), ещё ниже — его производная.
    // Варианты порядка в steps[i].options перемешивает вызывающий (верный не первым).
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full overflow-x-auto overflow-y-hidden">
                <div className="mx-auto w-max flex items-start pt-1 font-bold text-[22px] md:text-[30px] text-[#F2F7FB]">
                    <div className="flex flex-col items-center">
                        <span className="mr-1 h-[1.6em] leading-[1.6em]">(</span>
                        <span className="h-8" />
                        <span className="mr-1 h-[1.6em] leading-[1.6em] text-[#8FA3AE]">=</span>
                    </div>
                    {steps.map((s, k) => {
                        const res = k < shown ? s.result : undefined
                        const isZero = k < shown && !s.result
                        return (
                            <div key={k} className="flex flex-col items-center">
                                <span className="h-[1.6em] leading-[1.6em] transition-opacity duration-300"
                                    style={{ opacity: finished || k === i ? 1 : k < i ? 0.4 : 0.75 }}>
                                    <TermView t={s.term} />
                                </span>
                                <span className="h-8 w-full">
                                    {k === i && !finished && (
                                        <motion.svg layoutId="poly-brace" className="h-8 w-full overflow-visible" viewBox="0 0 100 30" preserveAspectRatio="none"
                                            transition={{ layout: { duration: 1.0, ease: [0.4, 0, 0.2, 1] } }}>
                                            <path d="M 2 2 Q 2 12 14 12 L 40 12 Q 50 12 50 26 Q 50 12 60 12 L 86 12 Q 98 12 98 2" fill="none" stroke="#7dd3fc" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                                        </motion.svg>
                                    )}
                                </span>
                                <span className="h-[1.6em] leading-[1.6em]">
                                    {res && (
                                        <motion.span className="inline-block" initial={{ y: -64, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                                            transition={{ duration: DROP_S, ease: [0.2, 0.8, 0.3, 1] }}
                                            style={{ color: INK }}>
                                            <TermView t={k === 0 && res.sign === '+' ? { ...res, sign: '' } : res} />
                                        </motion.span>
                                    )}
                                    {isZero && (
                                        <motion.span initial={{ y: -64, opacity: 0 }} animate={{ y: 0, opacity: finished ? 0.25 : 1 }}
                                            transition={{ duration: DROP_S, ease: [0.2, 0.8, 0.3, 1] }}
                                            className={cn('inline-block', finished && 'line-through')}><span className="mx-1.5 text-[#8FA3AE]">+</span>0</motion.span>
                                    )}
                                </span>
                            </div>
                        )
                    })}
                    <div className="flex flex-col items-center">
                        <span className="ml-1 h-[1.6em] leading-[1.6em]">)′</span>
                    </div>
                </div>
            </div>
            {!finished && !busy && (
                <TrialDifficulty n={Math.min(i + 1, steps.length)} total={steps.length}>
                    <div className="flex flex-col gap-3">
                    <TrialCounter n={Math.min(i + 1, steps.length)} total={steps.length} />
                    <div className="w-full text-center text-lg font-bold text-[#F2F7FB]">Производная слагаемого в скобке?</div>
                    <div key={i} className="drop-in-options grid w-full grid-cols-2 gap-2">
                        {steps[i].options.map((o) => {
                            const bad = wrong.includes(o)
                            return (
                                <button key={o} type="button" disabled={bad} onClick={() => pick(o)}
                                    className={cn('min-h-[56px] rounded-xl border-2 border-b-4 active:border-b-0 text-[24px] font-bold',
                                        bad ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]')}>
                                    <TermView t={parseTerm(o)} tight />
                                </button>
                            )
                        })}
                    </div>
                    {wrong.length > 0 && <Note ok={false}><PlainMath>{steps[i].hint}</PlainMath></Note>}
                    </div>
                </TrialDifficulty>
            )}
            {busy && !finished && <div className="min-h-[210px]" />}
            {finished && <Note ok>{finish}</Note>}
        </div>
    )
}

const drop = (c: number, n: number, label: string, intro = false, lines?: [Seg[], Seg[]], auto = false) =>
    ({ t: 'custom' as const, render: (done: () => void) => <DropDemo c={c} n={n} label={label} intro={intro} lines={lines} auto={auto} onDone={done} /> })
const buildSeries = (tasks: BuildTask[]): Part =>
    ({ t: 'custom', render: (done) => <BuildSeries tasks={tasks} onDone={done} /> })
const series = (rounds: ChoiceRound[]): Part =>
    ({ t: 'custom', render: (done) => <ChoiceSeries rounds={rounds} onDone={done} /> })

// Сначала без числа впереди: только спустить степень и уменьшить на 1
const PLAIN_TASKS: BuildTask[] = [
    { c: 1, n: 4, coefOpts: ['4', '3', '1'], expOpts: ['3', '4', '5'], hint1: 'Степень спускается вниз налево', hint2: 'Степень уменьшается на 1: $4 - 1$', level: 1 },
    { c: 1, n: 7, coefOpts: ['7', '6', '1'], expOpts: ['6', '7', '8'], hint1: 'Перед $t$ встаёт сама степень', hint2: 'Степень уменьшается на 1: $7 - 1$', level: 1 },
    { c: 1, n: 9, coefOpts: ['9', '8', '10'], expOpts: ['8', '9', '10'], hint1: 'Перед $t$ встаёт сама степень', hint2: 'Степень уменьшается на 1: $9 - 1$', level: 1 },
]
// Потом с числом: степень ещё и умножается
const COEF_TASKS: BuildTask[] = [
    { c: 3, n: 4, coefOpts: ['12', '7', '4'], expOpts: ['3', '4', '5'], hint1: 'Степень умножается на число: $4 \\cdot 3$', hint2: 'Степень уменьшается на 1: $4 - 1$', level: 2 },
    { c: 5, n: 3, coefOpts: ['15', '8', '5'], expOpts: ['2', '3', '4'], hint1: 'Степень умножается на число: $3 \\cdot 5$', hint2: 'Степень уменьшается на 1: $3 - 1$', level: 2 },
    { c: 8, n: 7, coefOpts: ['56', '15', '54'], expOpts: ['6', '7', '8'], hint1: 'Степень умножается на число: $7 \\cdot 8$', hint2: 'Степень уменьшается на 1: $7 - 1$', level: 3 },
]

// Порядок вариантов перемешивает движок; здесь верный — первым для удобства автора
const POLY: PolyStep[] = [
    { term: { sign: '', c: 6, n: 5 }, options: ['$6t^4$', '$30t^4$', '$30t^5$', '$11t^4$'], correct: '$30t^4$', hint: '5 спускается: $5 \\cdot 6 = 30$, степень $5 - 1 = 4$', result: { sign: '', c: 30, n: 4 } },
    { term: { sign: '−', c: 12, n: 3 }, options: ['$-12t^2$', '$-36t^3$', '$-36t^2$', '$36t^2$'], correct: '$-36t^2$', hint: 'Минус остаётся. $3 \\cdot 12 = 36$, степень 2', result: { sign: '−', c: 36, n: 2 } },
    { term: { sign: '+', c: 4, n: 2 }, options: ['$4t$', '$8t^2$', '$8t$', '$2t$'], correct: '$8t$', hint: '$2 \\cdot 4 = 8$, а $t^1$ — это просто $t$', result: { sign: '+', c: 8, n: 1 } },
    { term: { sign: '−', c: 7, n: 1 }, options: ['$-7t$', '$7$', '$0$', '$-7$'], correct: '$-7$', hint: 'Просто стираем $t$, минус остаётся', result: { sign: '−', c: 7, n: 0 } },
    { term: { sign: '+', c: 9, n: 0 }, options: ['$9$', '$0$', '$9t$', '$1$'], correct: '$0$', hint: 'Число без $t$ не меняется. Производная 0', result: null },
]
const POLY2: PolyStep[] = [
    { term: { sign: '', c: 3, n: 4 }, options: ['$3t^3$', '$12t^4$', '$12t^3$', '$7t^3$'], correct: '$12t^3$', hint: '$4 \\cdot 3 = 12$, степень $4 - 1 = 3$', result: { sign: '', c: 12, n: 3 } },
    { term: { sign: '−', c: 2, n: 2 }, options: ['$-2t$', '$-4t^2$', '$4t$', '$-4t$'], correct: '$-4t$', hint: 'Минус остаётся. $2 \\cdot 2 = 4$, а $t^1$ — это $t$', result: { sign: '−', c: 4, n: 1 } },
    { term: { sign: '+', c: 5, n: 1 }, options: ['$5t$', '$1$', '$0$', '$5$'], correct: '$5$', hint: 'Просто стираем $t$', result: { sign: '+', c: 5, n: 0 } },
    { term: { sign: '−', c: 8, n: 0 }, options: ['$-8$', '$8$', '$0$', '$-8t$'], correct: '$0$', hint: 'Число само по себе — ноль', result: null },
]

const EGE_TEXT = 'Материальная точка движется по закону\n{{law|x(t) = t³ − 6t² + 2t + 5}}\n(x — координата в метрах, t — время в секундах)\nНайдите {{what|скорость}} точки (в м/с)\nв момент времени {{moment|t = 4 с}}'

// ===== Задача ЕГЭ: решение растёт столбиком — формула скорости, потом t = 4, потом подстановка и счёт по строкам =====
const SPEED_FOCUS_MS = 900
const SPEED_OPTIONS_MS = 1900
const SPEED_LINE_MS = 1500
// маркер на подставляемой четвёрке
const Four = () => <span className="rounded-[3px] px-[3px] text-[#10181C]" style={{ backgroundColor: GGEGE_PALETTE.blue.button }}>4</span>

const SPEED_ASK: (ChoiceRound & { focus: string })[] = [
    { focus: 'what', prompt: 'Скорость — это ... координаты', options: ['производная', 'сама функция', 'обратная функция'], correct: 'производная', hint: 'Скорость — это производная координаты по времени', ok: 'Скорость — производная координаты' },
    { focus: 'law', prompt: "$(t^3 - 6t^2 + 2t + 5)' = ?$", options: ['$3t^2 - 12t + 2$', '$3t^2 - 6t + 2$', '$3t^2 - 12t + 2 + 5$', '$t^2 - 12t + 2$'], correct: '$3t^2 - 12t + 2$', hint: 'По слагаемым: $3t^2$, $-12t$, $2$, а пятёрка даёт 0', ok: 'Формула скорости готова' },
]
const SPEED_LAST: ChoiceRound = { prompt: 'Сколько получилось?', options: ['$2$', '$-2$', '$98$', '$50$'], correct: '$2$', hint: '$48 - 48$ — это 0, и ещё 2', ok: 'Скорость найдена' }

// Строка решения: слева «v(4)», знаки «=» стоят друг под другом
const SolveRow = ({ left, children }: { left?: React.ReactNode; children: React.ReactNode }) => (
    <motion.div className="contents" initial="from" animate="to">
        <motion.span className="justify-self-end" variants={{ from: { opacity: 0, y: -10 }, to: { opacity: 1, y: 0 } }}>{left}</motion.span>
        <motion.span variants={{ from: { opacity: 0, y: -10 }, to: { opacity: 1, y: 0 } }}>=</motion.span>
        <motion.span className="justify-self-start" variants={{ from: { opacity: 0, y: -10 }, to: { opacity: 1, y: 0 } }}>{children}</motion.span>
    </motion.div>
)
const T_ = () => <span className="italic">t</span>
const SpeedFormula = () => <PlainMath>{'$3t^2 - 12t + 2$'}</PlainMath>

type SpeedPhase = 'typing' | 'start' | 'what' | 'law' | 'formula' | 'moment' | 'count' | 'answer' | 'done'
const EgeSpeed = ({ onDone }: { onDone: () => void }) => {
    const [phase, setPhase] = useState<SpeedPhase>('typing')
    const [focusOn, setFocusOn] = useState(false)
    // сколько строк подстановки уже на экране: 1 — «t = 4», 2 — подстановка, 3 — квадрат посчитан, 4 — умножили
    const [line, setLine] = useState(0)
    const end = useRef<HTMLDivElement>(null)
    useEffect(() => {
        setFocusOn(false)
        const t = setTimeout(() => setFocusOn(true), SPEED_FOCUS_MS)
        return () => clearTimeout(t)
    }, [phase === 'what', phase === 'law', phase === 'moment']) // eslint-disable-line react-hooks/exhaustive-deps
    // строки идут по одной с паузой
    useEffect(() => {
        const target = phase === 'moment' ? 2 : phase === 'count' ? 4 : 0
        if (line >= target) {
            if (phase !== 'count') return
            const t = setTimeout(() => setPhase('answer'), SPEED_LINE_MS)
            return () => clearTimeout(t)
        }
        const t = setTimeout(() => setLine((l) => l + 1), SPEED_LINE_MS)
        return () => clearTimeout(t)
    }, [phase, line])
    // новое всегда видно: подводим низ решения в экран
    useEffect(() => {
        if (phase === 'typing' || phase === 'start') return
        const t = setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350)
        return () => clearTimeout(t)
    }, [phase, line])

    const focus = !focusOn ? null : phase === 'what' ? 'what' : phase === 'law' ? 'law' : phase === 'moment' ? 'moment' : null
    const solving = phase === 'moment' || phase === 'count' || phase === 'answer' || phase === 'done'
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <EgeTaskCard num={9} text={EGE_TEXT} typed focus={focus} onTyped={() => setPhase('start')} />
            {phase === 'start' && <AckButton label="Найти скорость" onDone={() => setPhase('what')} />}
            {phase === 'what' && <ChoiceGame key="what" rounds={[SPEED_ASK[0]]} optionsDelay={SPEED_OPTIONS_MS} onDone={() => setPhase('law')} />}
            {phase === 'law' && (
                <>
                    <div className="text-center text-xl font-black text-[#F2F7FB]"><PlainMath>{"Скорость $v(t) = x'(t)$"}</PlainMath></div>
                    <ChoiceGame key="law" rounds={[SPEED_ASK[1]]} optionsDelay={SPEED_OPTIONS_MS} onDone={() => setPhase('formula')} />
                </>
            )}
            {(phase === 'formula' || solving) && (
                <div className="grid grid-cols-[auto_auto_auto] items-baseline justify-center gap-x-2 gap-y-3 whitespace-nowrap text-[22px] md:text-3xl font-black text-[#F2F7FB]">
                    <SolveRow left={<><span className="italic">v</span>(<T_ />)</>}><SpeedFormula /></SolveRow>
                    {line >= 1 && <SolveRow left={<T_ />}><Four /></SolveRow>}
                    {line >= 2 && (
                        <SolveRow left={<><span className="italic">v</span>(<Four />)</>}>
                            3 · <Four /><span style={SUP_STYLE}>2</span> − 12 · <Four /> + 2
                        </SolveRow>
                    )}
                    {line >= 3 && <SolveRow>3 · 16 − 48 + 2</SolveRow>}
                    {line >= 4 && <SolveRow>48 − 48 + 2</SolveRow>}
                    {(phase === 'answer' || phase === 'done') && (
                        <SolveRow>{phase === 'done'
                            ? <motion.span className="inline-block" style={{ color: CORRECT_COLOR }} initial={{ scale: 3 }} animate={{ scale: 1 }} transition={POP}>2</motion.span>
                            : slotBox(qMark, true)}</SolveRow>
                    )}
                </div>
            )}
            {phase === 'formula' && <After ms={900}><AckButton label="Формула скорости есть" onDone={() => setPhase('moment')} /></After>}
            {phase === 'moment' && line >= 2 && <After ms={900}><AckButton label="Подставил, считаем" onDone={() => setPhase('count')} /></After>}
            {(phase === 'answer' || phase === 'done') && <ChoiceGame key="last" rounds={[SPEED_LAST]} onDone={() => { setPhase('done'); onDone() }} />}
            {phase === 'done' && <div className="text-2xl font-black text-[#F2F7FB]">Ответ: 2</div>}
            <div ref={end} className="h-px w-full scroll-mb-6" />
        </div>
    )
}

// Появляется после паузы
const After = ({ ms, children }: { ms: number; children: React.ReactNode }) => {
    const [on, setOn] = useState(false)
    useEffect(() => {
        const t = setTimeout(() => setOn(true), ms)
        return () => clearTimeout(t)
    }, [ms])
    return on ? <>{children}</> : null
}

// Душное объяснение «почему ноль» — только по кнопке
const WHY_ZERO: Part[] = [
    { t: 'say', text: 'Хитрость: $10 = 10 \\cdot t^0$, ведь $t^0 = 1$' },
    drop(10, 0, 'Спустить степень', true, [
        [{ t: 'Спрятанная ' }, { t: 'степень 0', c: KEY }],
        [{ t: 'Она спускается, и ' }, { t: 'всё умножается на 0', c: KEY }],
    ]),
    { t: 'ack', label: 'Понял, поэтому ноль' },
]

const scenes: Scene[] = [
    {
        title: 'Степень спускается', next: 'Вижу фокус', parts: [
            { t: 'say', text: '¡Hola, амиго!' },
            { t: 'pause', ms: 700 },
            { t: 'custom', render: (done) => <ScaryLine onDone={done} /> },
            { t: 'say', text: 'А считается легко' },
            { t: 'pause', ms: 500 },
            drop(1, 4, 'Спустить степень', true),
            { t: 'ack', label: 'Понял, вниз и на 1 меньше' },
            { t: 'say', text: 'Ещё раз, теперь быстрее' },
            drop(1, 5, 'Спустить степень', false, undefined, true),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ["$(t^5)' = 5 \\cdot t^4$", 'Пятёрка спускается вниз налево', 'А степень становится на 1 меньше'] },
        ],
    },
    {
        title: 'Собери сам', next: 'Степень спускать умею', parts: [
            { t: 'say', text: 'Теперь собери сам' },
            buildSeries(PLAIN_TASKS),
            { t: 'say', text: 'Первая серия твоя' },
            clipPart('clapping'),
        ],
    },
    {
        title: 'С числом впереди', next: 'Умножаем на число', parts: [
            { t: 'say', text: 'А если впереди есть число?' },
            { t: 'pause', ms: 600 },
            drop(4, 6, 'Спустить степень', true, [
                [{ t: 'Степень ' }, { t: 'спускается', c: KEY }, { t: ', как и раньше' }],
                [{ t: 'И ' }, { t: 'умножается на число', c: KEY }, { t: ' впереди' }],
            ]),
            { t: 'ack', label: 'Понял, степень умножается на число' },
            { t: 'say', text: 'Собери, теперь с числом' },
            buildSeries(COEF_TASKS),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ["$(4t^6)' = 24 \\cdot t^5$", 'Шестёрка спускается и умножается на 4', 'А степень становится на 1 меньше'] },
        ],
    },
    {
        title: 'Разминка', next: 'Разогрелся', parts: [
            { t: 'say', text: 'Разомнёмся' },
            series([
                { prompt: "$(t^5)' = ?$", options: ['$5t^4$', '$t^4$', '$5t^5$'], correct: '$5t^4$', hint: '5 спускается вниз, степень $5 - 1$', ok: '$5t^4$' },
                { prompt: "$(2t^3)' = ?$", options: ['$6t^2$', '$2t^2$', '$6t^3$'], correct: '$6t^2$', hint: '$3 \\cdot 2 = 6$, степень $3 - 1 = 2$', ok: '$6t^2$' },
                { prompt: "$(3t^4)' = ?$", options: ['$12t^3$', '$7t^3$', '$12t^4$'], correct: '$12t^3$', hint: 'Умножаем, а не складываем: $4 \\cdot 3$', ok: '$12t^3$' },
                { prompt: 'Степень спустилась вниз налево. Что делаем с той, что осталась?', options: ['Уменьшаем на 1', 'Объявляем в розыск', 'Сдаём в бюро находок', 'Делаем вид, что так и было'], correct: 'Уменьшаем на 1', hint: 'Розыск не поможет. Степень уменьшается на 1', ok: 'Минус один, и порядок' },
                { prompt: "$(t^7)' = ?$", options: ['$7t^6$', '$6t^7$', '$7t^8$'], correct: '$7t^6$', hint: 'Степень УМЕНЬШАЕТСЯ на 1, а не растёт', ok: '$7t^6$. ¡Muy bien!' },
            ]),
        ],
    },
    {
        title: 'А квадрат?', next: 'Квадрат сдался', parts: [
            { t: 'say', text: 'Теперь квадрат' },
            {
                t: 'choice', rounds: [
                    { prompt: "$(5t^2)' = ?$", options: ['$10t$', '$5t$', '$10t^2$', '$2t$'], correct: '$10t$', hint: '$2 \\cdot 5 = 10$, а $t^1$ — просто $t$', ok: '$10t$. Степень 1 не пишут' },
                ],
            },
        ],
    },
    {
        title: 'Просто t', next: 'Стираю t', parts: [
            { t: 'say', text: 'А если просто $10t$?' },
            { t: 'pause', ms: 500 },
            drop(10, 1, 'Спустить степень', true, [
                [{ t: 'У ' }, { t: 't', c: KEY }, { t: ' есть невидимая ' }, { t: 'степень 1', c: KEY }],
                [{ t: 'Она спускается, и ' }, { t: 't исчезает', c: KEY }],
            ]),
            { t: 'ack', label: 'Понял, t просто исчезает' },
            { t: 'say', text: 'А теперь быстро: стираем t' },
            { t: 'custom', render: (done) => <EraseT nums={[17, 45]} onDone={done} /> },
            { t: 'ack', label: 'Понял, стёр t и готово' },
            { t: 'remember', title: 'ЛАЙФХАК', lines: ["$(7t)' = 7$"] },
            series([
                { prompt: "$(6t)' = ?$", options: ['$6$', '$6t$', '$0$'], correct: '$6$', hint: 'Стираем $t$, остаётся число', ok: '$6$' },
                { prompt: "$(-9t)' = ?$", options: ['$-9$', '$9$', '$-9t$'], correct: '$-9$', hint: 'Минус остаётся, $t$ стираем', ok: '$-9$' },
            ]),
        ],
    },
    {
        title: 'Просто число', next: 'Ноль понял', parts: [
            { t: 'say', text: 'А производная от числа?' },
            { t: 'pause', ms: 500 },
            { t: 'say', text: 'У любого числа она равна нулю' },
            { t: 'custom', plain: true, render: (done) => <ZeroRows onDone={done} /> },
            { t: 'ack', label: 'Понял, у числа всегда 0' },
            { t: 'say', text: 'Число не меняется никогда, как Команданте на посту' },
            { t: 'custom', render: (done) => <WhyBranch parts={WHY_ZERO} onDone={done} /> },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Производная числа $= 0$', "$(10)' = 0, (-3)' = 0$"] },
            series([
                { prompt: "$(25)' = ?$", options: ['$0$', '$25$', '$1$'], correct: '$0$', hint: 'Число без $t$ не меняется', ok: '$0$' },
                { prompt: "$(-4)' = ?$", options: ['$0$', '$-4$', '$4$'], correct: '$0$', hint: 'Любое число даёт 0', ok: '$0$' },
                { prompt: 'Число решило стать переменной и сменить имя. Что с производной?', options: ['Всё равно ноль', 'Станет единицей', 'Уйдёт в отпуск', 'Сменит имя тоже'], correct: 'Всё равно ноль', hint: 'Число остаётся числом', ok: 'Паспорт не поможет, ноль' },
            ]),
        ],
    },
    {
        title: 'Длинный пример', next: 'Монстр побеждён', parts: [
            { t: 'say', text: 'А теперь босс-пример' },
            { t: 'pause', ms: 500 },
            { t: 'say', text: 'Считаем каждое слагаемое отдельно' },
            { t: 'custom', render: (done) => <PolyDerivative steps={POLY} finish="Каждое слагаемое отдельно, и ответ собран. ¡Perfecto!" onDone={done} /> },
            { t: 'ack', label: 'Понял, считаем по слагаемым' },
            { t: 'say', text: 'Ещё один, смелее' },
            { t: 'custom', render: (done) => <PolyDerivative steps={POLY2} finish="Монстр побеждён. ¡Hasta la victoria!" onDone={done} /> },
        ],
    },
    {
        title: 'Как в ЕГЭ', next: 'Решил как в ЕГЭ', parts: [
            { t: 'say', text: 'Производная в ЕГЭ — это скорость' },
            { t: 'pause', ms: 500 },
            { t: 'custom', render: (done) => <EgeSpeed onDone={done} /> },
        ],
    },
]

// плашку темы показываем только там, где она что-то говорит («Подвох», «Как в ЕГЭ»): «Производная» и так весь урок
const T = (text: string, options: string[], answer: string, hint: string, tag?: string) => ({ tag: tag ?? 'Производная', hideTag: !tag, text, options, answer, hint })

export const DERIV_BASIC: SceneLesson = {
    question: 'Как считать производную',
    mascot: 'Производная — это фокус',
    last: 'Производные мои!',
    plainMath: true,
    scenes,
    trials: [
        T("$(t^6)' = ?$", ['$6t^5$', '$t^5$', '$6t^6$', '$5t^6$'], '$6t^5$', 'Степень спускается и уменьшается на 1'),
        T("$(3t^5)' = ?$", ['$15t^4$', '$8t^4$', '$15t^5$', '$3t^4$'], '$15t^4$', '$5 \\cdot 3 = 15$, степень 4'),
        T("$(7t)' = ?$", ['$7$', '$7t$', '$0$', '$1$'], '$7$', 'Просто стираем $t$'),
        T("$(15)' = ?$", ['$0$', '$15$', '$1$', '$15t$'], '$0$', 'Число не меняется: производная 0'),
        T('Степень спустилась, а коэффициент ревнует. Что делаем?', ['Перемножаем их', 'Мирим через общего друга', 'Ставим между ними стенку', 'Пишем в разные тетради'], 'Перемножаем их', 'Дружим по-математически: степень умножается на число', 'Подвох'),
        T("$(2t^3 - 5t + 4)' = ?$", ['$6t^2 - 5$', '$6t^2 - 5t$', '$6t^2 - 5 + 4$', '$2t^2 - 5$'], '$6t^2 - 5$', 'Каждое слагаемое отдельно, а 4 даёт 0'),
        T("$(t^4 + 3t^2)' = ?$", ['$4t^3 + 6t$', '$4t^3 + 3t$', '$4t^3 + 6t^2$', '$t^3 + 6t$'], '$4t^3 + 6t$', '$(3t^2)\' = 6t$'),
        T('Скорость точки $x(t) = t^2 + 3t$ при $t = 2$', ['$7$', '$10$', '$4$', '$5$'], '$7$', '$x\' = 2t + 3$, подставляем $t = 2$: $4 + 3$', 'Как в ЕГЭ'),
        dessert('Показатель спустился. А ты?', ['Вышел вперёд множителем', 'Только поднимаюсь', 'Шагнул к 100 баллам', 'Минус один страх']),
    ],
}
