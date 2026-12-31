// Три урока про степени: POW_MINUS (минус), POW_FRAC (дробь, корни), LOG_NEGATIVE (минус и дробь вместе).
// Правила step-by-step: маленькие порции, ack-тезисы, мини-игры вместо чтения, перелёт числа в знаменатель.
// Шутки-вопросы не повторяем: в каждом свои варианты.
import { Fragment, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import type { SceneLesson } from './types'
import { dessert, Fig } from './logHelpers'
import { ChoiceGame } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Typewriter } from '@/components/geometry/Typewriter'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { playJustClick } from '@/lib/sound'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'

// Один спокойный цвет маркера для обеих половин «минус в степени = опустить в знаменатель»
const KEY = hexToRgba(GGEGE_PALETTE.blue.button, 0.3)

// Печатная строка с выделением ключевых слов маркером (текстовыделение 2.0): печатаем обычным текстом,
// после печати подсвечиваем сегменты с mark (цвет роли из палитры, тёмный текст).
const MarkSay = ({ segs, onDone }: { segs: { t: string; c?: string }[]; onDone: () => void }) => {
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
const fig = (tex: string) => ({ t: 'fig' as const, node: <Fig tex={tex} /> })
const markSay = (segs: { t: string; c?: string }[]) => ({ t: 'custom' as const, render: (done: () => void) => <MarkSay segs={segs} onDone={done} /> })

// Степень как HTML: основание + показатель; для перелёта нужны настоящие элементы, а не KaTeX.
const Pw = ({ b, children }: { b: string; children: React.ReactNode }) => (
    <span className="inline-flex items-start leading-none">
        <span>{b}</span>
        <span className="ml-0.5 mt-[-0.05em] text-[0.55em] leading-none">{children}</span>
    </span>
)

// «Перевёртыш»: ученик нажимает кнопку. Справа появляется копия a⁻ⁿ, потом она с отскоком опускается вниз,
// минус исчезает, рисуется черта и сверху появляется единица: получается 1 / aⁿ. Слева a⁻ⁿ остаётся.
const SPRING = { type: 'spring' as const, stiffness: 320, damping: 14 }
const FlipDemo = ({ b, n, label, intro, onDone }: { b: string; n: string; label: string; intro?: boolean; onDone: () => void }) => {
    const bar = useRef<HTMLSpanElement>(null)
    const dst = useRef<HTMLSpanElement>(null)
    const [phase, setPhase] = useState<'idle' | 'copy' | 'drop' | 'plus' | 'gone' | 'frac'>('idle')
    const yv = useMotionValue(0)
    // Вступление: равенство уже на экране → «что значит минус в степени?» → маркер на показателе → «значит надо опустить» → кнопка.
    // ip: -1 пауза, 0 печатается первая строка, 1 маркер на показателе, 2 печатается вторая строка, 3 кнопка.
    const [ip, setIp] = useState(intro ? -1 : 3)
    useEffect(() => {
        if (!intro) return
        const t = setTimeout(() => setIp(0), 800)
        return () => clearTimeout(t)
    }, [intro])
    const go = () => {
        if (phase !== 'idle' || ip < 3 || !bar.current || !dst.current) return
        playJustClick()
        const bb = bar.current.getBoundingClientRect(), dd = dst.current.getBoundingClientRect()
        // Копия сначала стоит на уровне черты (рядом с исходной степенью), потом падает в знаменатель.
        yv.set((bb.top + bb.height / 2) - (dd.top + dd.height / 2))
        setPhase('copy')
        setTimeout(() => {
            setPhase('drop')
            animate(yv, 0, { type: 'spring', stiffness: 220, damping: 10 })
        }, 900)
        setTimeout(() => setPhase('plus'), 1800)
        setTimeout(() => setPhase('gone'), 2800)
        setTimeout(() => setPhase('frac'), 3500)
        setTimeout(onDone, 4700)
    }
    const shown = phase !== 'idle'
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-4 text-6xl font-black text-[#F2F7FB] h-[190px]">
                <Pw b={b}>
                    <span className="relative inline-block rounded-[4px] px-[3px] transition-colors duration-500" style={{ backgroundColor: ip >= 1 ? KEY : 'transparent' }}>
                        −{n}
                        {ip >= 1 && phase === 'idle' && (
                            <motion.span className="absolute left-1/2 -top-[46px] -ml-[17px] block" style={{ color: GGEGE_PALETTE.blue.button }}
                                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: [0, 9, 0] }}
                                transition={{ opacity: { duration: 0.3 }, y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }}>
                                <ArrowDown size={34} strokeWidth={3.5} />
                            </motion.span>
                        )}
                    </span>
                </Pw>
                <span>=</span>
                <span className="inline-flex flex-col items-center gap-1" style={{ visibility: shown ? 'visible' : 'hidden' }}>
                    <motion.span className="inline-block" initial={false} animate={{ scale: phase === 'frac' ? 1 : 0, opacity: phase === 'frac' ? 1 : 0 }} transition={SPRING}>1</motion.span>
                    <motion.span ref={bar} className="block h-[4px] w-full rounded-full bg-[#F2F7FB] origin-center" initial={false} animate={{ scaleX: phase === 'frac' ? 1 : 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} />
                    <motion.span ref={dst} className="inline-block" style={{ y: yv }} initial={false} animate={{ scale: shown ? 1 : 0.5, opacity: shown ? 1 : 0 }} transition={SPRING}>
                        <Pw b={b}>
                            <span className="inline-block rounded-[4px] px-[3px] transition-colors duration-500" style={{ backgroundColor: phase === 'frac' ? 'transparent' : KEY }}>
                            <motion.span key={phase === 'plus' || phase === 'gone' || phase === 'frac' ? 'p' : 'm'} className="inline-block overflow-hidden whitespace-nowrap align-top"
                                initial={phase === 'plus' ? { scale: 0.2, opacity: 0 } : false}
                                animate={phase === 'gone' || phase === 'frac' ? { opacity: 0, scale: 0, width: 0 } : { opacity: 1, scale: 1 }}
                                transition={phase === 'plus' ? { type: 'spring', stiffness: 380, damping: 9 } : { duration: 0.4 }}>
                                {phase === 'plus' || phase === 'gone' || phase === 'frac' ? '+' : '−'}
                            </motion.span>
                            {n}
                            </span>
                        </Pw>
                    </motion.span>
                </span>
            </div>
            {intro && ip >= 0 && (
                <MarkSay key="l1" segs={[{ t: 'Что значит ' }, { t: 'минус в степени', c: KEY }, { t: '?' }]}
                    onDone={() => { setTimeout(() => setIp(1), 600); setTimeout(() => setIp(2), 1700) }} />
            )}
            {intro && ip >= 2 && (
                <MarkSay key="l2" segs={[{ t: 'Значит надо ' }, { t: 'опустить в знаменатель', c: KEY }]}
                    onDone={() => setTimeout(() => setIp(3), 600)} />
            )}
            {phase === 'idle' && ip >= 3 && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{label}</button>
                </div>
            )}
        </div>
    )
}
export const flip = (b: string, n: string, label: string, intro = false) => ({ t: 'custom' as const, render: (done: () => void) => <FlipDemo b={b} n={n} label={label} intro={intro} onDone={done} /> })

// Обратный «перевёртыш»: слева 1 / a⁻ⁿ. По кнопке справа появляется копия дроби, единица и черта растворяются,
// aⁿ с отскоком поднимается на уровень строки, минус становится плюсом и исчезает: получается aⁿ.
// Идея: минус в степени меняет этаж дроби (был внизу — поднялся наверх).
const UpFlipDemo = ({ b, n, label, intro, onDone }: { b: string; n: string; label: string; intro?: boolean; onDone: () => void }) => {
    const col = useRef<HTMLSpanElement>(null)
    const dst = useRef<HTMLSpanElement>(null)
    const [phase, setPhase] = useState<'idle' | 'copy' | 'fade' | 'rise' | 'plus' | 'gone'>('idle')
    const yv = useMotionValue(0)
    // ip: -1 пауза, 0 печатается первая строка, 1 маркер и стрелка, 2 печатается вторая строка, 3 кнопка
    const [ip, setIp] = useState(intro ? -1 : 3)
    useEffect(() => {
        if (!intro) return
        const t = setTimeout(() => setIp(0), 800)
        return () => clearTimeout(t)
    }, [intro])
    const go = () => {
        if (phase !== 'idle' || ip < 3) return
        playJustClick()
        setPhase('copy')
        setTimeout(() => setPhase('fade'), 900)
        setTimeout(() => {
            const c = col.current, d = dst.current
            if (c && d) {
                const cc = c.getBoundingClientRect(), dd = d.getBoundingClientRect()
                animate(yv, (cc.top + cc.height / 2) - (dd.top + dd.height / 2), { type: 'spring', stiffness: 220, damping: 10 })
            }
            setPhase('rise')
        }, 1600)
        setTimeout(() => setPhase('plus'), 2600)
        setTimeout(() => setPhase('gone'), 3600)
        setTimeout(onDone, 4700)
    }
    const shown = phase !== 'idle'
    const away = phase === 'fade' || phase === 'rise' || phase === 'plus' || phase === 'gone'
    const plus = phase === 'plus' || phase === 'gone'
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-4 text-6xl font-black text-[#F2F7FB] h-[210px]">
                <span className="inline-flex flex-col items-center gap-1">
                    <span>1</span>
                    <span className="block h-[4px] w-full rounded-full bg-[#F2F7FB]" />
                    <Pw b={b}>
                        <span className="relative inline-block rounded-[4px] px-[3px] transition-colors duration-500" style={{ backgroundColor: ip >= 1 ? KEY : 'transparent' }}>
                            −{n}
                            {ip >= 1 && phase === 'idle' && (
                                <motion.span className="absolute left-full top-0 ml-1 block" style={{ color: GGEGE_PALETTE.blue.button }}
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: [0, -9, 0] }}
                                    transition={{ opacity: { duration: 0.3 }, y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }}>
                                    <ArrowUp size={30} strokeWidth={3.5} />
                                </motion.span>
                            )}
                        </span>
                    </Pw>
                </span>
                <span className={ip >= 1 && phase === 'idle' ? 'ml-6' : undefined}>=</span>
                <span ref={col} className="inline-flex flex-col items-center gap-1" style={{ visibility: shown ? 'visible' : 'hidden' }}>
                    <motion.span className="inline-block" initial={false} animate={{ scale: shown && !away ? 1 : 0, opacity: shown && !away ? 1 : 0 }} transition={shown && !away ? SPRING : { duration: 0.4 }}>1</motion.span>
                    <motion.span className="block h-[4px] w-full rounded-full bg-[#F2F7FB] origin-center" initial={false} animate={{ scaleX: shown && !away ? 1 : 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} />
                    <motion.span ref={dst} className="inline-block" style={{ y: yv }} initial={false} animate={{ scale: shown ? 1 : 0.5, opacity: shown ? 1 : 0 }} transition={SPRING}>
                        <Pw b={b}>
                            <span className="inline-block rounded-[4px] px-[3px] transition-colors duration-500" style={{ backgroundColor: phase === 'gone' ? 'transparent' : KEY }}>
                                <motion.span key={plus ? 'p' : 'm'} className="inline-block overflow-hidden whitespace-nowrap align-top"
                                    initial={phase === 'plus' ? { scale: 0.2, opacity: 0 } : false}
                                    animate={phase === 'gone' ? { opacity: 0, scale: 0, width: 0 } : { opacity: 1, scale: 1 }}
                                    transition={phase === 'plus' ? { type: 'spring', stiffness: 380, damping: 9 } : { duration: 0.4 }}>
                                    {plus ? '+' : '−'}
                                </motion.span>
                                {n}
                            </span>
                        </Pw>
                    </motion.span>
                </span>
            </div>
            {intro && ip >= 0 && (
                <MarkSay key="u1" segs={[{ t: 'А если ' }, { t: 'минус уже внизу', c: KEY }, { t: '?' }]}
                    onDone={() => { setTimeout(() => setIp(1), 600); setTimeout(() => setIp(2), 1700) }} />
            )}
            {intro && ip >= 2 && (
                <MarkSay key="u2" segs={[{ t: 'Тогда он ' }, { t: 'поднимает наверх', c: KEY }]}
                    onDone={() => setTimeout(() => setIp(3), 600)} />
            )}
            {phase === 'idle' && ip >= 3 && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{label}</button>
                </div>
            )}
        </div>
    )
}
export const upFlip = (b: string, n: string, label: string, intro = false) => ({ t: 'custom' as const, render: (done: () => void) => <UpFlipDemo b={b} n={n} label={label} intro={intro} onDone={done} /> })

// Лифт (урок 528, этап 2): слева 7⁻³ уезжает в знаменатель (минус пропадает, появляются черта и «1»)
// и обратно; потом справа наоборот — 7⁻³ из знаменателя поднимается наверх и обратно.
const LiftColumn = ({ inDen, minus, pale }: { inDen: boolean; minus: boolean; pale: boolean }) => {
    const move = { duration: 0.9, ease: 'easeInOut' as const }
    return (
        <div className="relative h-[190px] w-[150px] text-5xl font-black text-[#F2F7FB] transition-opacity duration-500" style={{ opacity: pale ? 0.2 : 1 }}>
            <motion.span className="absolute inset-x-0 top-[14px] text-center leading-none" initial={false} animate={{ opacity: inDen ? 1 : 0, scale: inDen ? 1 : 0.3 }} transition={move}>1</motion.span>
            <motion.span className="absolute left-[30px] right-[30px] top-[81px] h-[4px] rounded-full bg-[#F2F7FB]" initial={false} animate={{ scaleX: inDen ? 1 : 0 }} transition={move} />
            <motion.span className="absolute inset-x-0 top-[59px] flex justify-center leading-none" initial={false} animate={{ y: inDen ? 58 : 0 }} transition={move}>
                <motion.span className="inline-flex items-start leading-none" initial={false} animate={{ x: minus ? 0 : 8 }} transition={move}>
                    <span>7</span>
                    <motion.span className="ml-1 -mt-[0.2em] inline-block w-[17px] text-[0.6em]" initial={false} animate={{ opacity: minus ? 1 : 0 }} transition={move}>−</motion.span>
                    <motion.span className="-mt-[0.2em] inline-block text-[0.6em]" initial={false} animate={{ x: minus ? 0 : -17 }} transition={move}>3</motion.span>
                </motion.span>
            </motion.span>
        </div>
    )
}
const Lift = ({ onDone }: { onDone: () => void }) => {
    // 0 обе на месте, 1 левая вниз, 2 левая обратно, 3 правая вверх, 4 правая обратно
    const [step, setStep] = useState(0)
    useEffect(() => {
        const t = setTimeout(() => (step === 4 ? onDone() : setStep(step + 1)), [1200, 2600, 1900, 2600, 1500][step])
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step])
    return (
        <div className="flex w-full items-center justify-center gap-3">
            <LiftColumn inDen={step === 1} minus={step !== 1} pale={step >= 3} />
            <LiftColumn inDen={step !== 3} minus={step !== 3} pale={step === 1 || step === 2} />
        </div>
    )
}

// Расчёт в два шага: сначала ученик выбирает дробь, она встаёт в равенство, и только потом значение.
const eqView = (parts: (string | null)[]) => (
    <div className={`flex min-h-[110px] items-center justify-center whitespace-nowrap ${parts.some((x) => x?.includes('\\log')) ? 'gap-1 text-xl md:text-3xl' : 'gap-2 text-3xl md:text-4xl'}`}>
        {parts.map((x, i) => (
            <Fragment key={i}>
                {i > 0 && <MathText>{'$=$'}</MathText>}
                {x === null
                    ? <span className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-dashed" style={{ borderColor: GGEGE_PALETTE.purple.button }}><span className="animate-slot-label" style={{ ['--slot-c' as string]: GGEGE_PALETTE.purple.button } as React.CSSProperties}>?</span></span>
                    : <span className="inline-block"><MathText>{x}</MathText></span>}
            </Fragment>
        ))}
    </div>
)
const twoStep = (expr: string, form: string, forms: string[], val: string, vals: string[], hintForm: string, hintVal: string) => [
    { prompt: '', view: (done: boolean) => eqView([expr, done ? form : null]), options: forms, correct: form, hint: hintForm, row: forms.length === 4, compact: forms.some((o) => o.includes('\\log')) },
    { prompt: '', view: (done: boolean) => eqView([expr, form, done ? val : null]), options: vals, correct: val, hint: hintVal, row: vals.length === 4 },
]

// «Корень = степень»: слева ⁿ√a, ученик жмёт кнопку, справа появляется основание a, а число n у корня
// по дуге летит в показатель и становится знаменателем: появляется черта и сверху единица. Всё белое, цвет только у маркера.
const Radical = ({ idx, children, idxRef, idxMark, arrow, whole }: { idx: React.ReactNode; children: React.ReactNode; idxRef?: React.Ref<HTMLSpanElement>; idxMark?: boolean; arrow?: boolean; whole?: boolean }) => (
    <span className="inline-flex items-end leading-none rounded-[6px] px-1 transition-colors duration-500" style={{ backgroundColor: whole ? KEY : 'transparent' }}>
        <span ref={idxRef} className="relative inline-block self-start rounded-[4px] px-[3px] mr-[-4px] text-3xl leading-none transition-colors duration-500" style={{ backgroundColor: idxMark ? KEY : 'transparent' }}>
            {idx}
            {arrow && (
                <motion.span className="absolute left-1/2 -top-[46px] -ml-[17px] block" style={{ color: GGEGE_PALETTE.blue.button }}
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: [0, 9, 0] }}
                    transition={{ opacity: { duration: 0.3 }, y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }}>
                    <ArrowDown size={34} strokeWidth={3.5} />
                </motion.span>
            )}
        </span>
        <svg viewBox="0 0 34 64" className="h-[64px] w-[26px] shrink-0 self-stretch" fill="none" stroke="#F2F7FB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none" aria-hidden>
            <path d="M3 38 L10 33 L19 58 L32 4" />
        </svg>
        <span className="inline-block border-t-[5px] border-[#F2F7FB] px-1 pt-1 leading-none h-[64px]">{children}</span>
    </span>
)

const RootDemo = ({ a, n, label, intro, onDone }: { a: string; n: string; label: string; intro?: boolean; onDone: () => void }) => {
    const src = useRef<HTMLSpanElement>(null)
    const dst = useRef<HTMLSpanElement>(null)
    const d = useRef({ x: 0, y: 0 })
    const [phase, setPhase] = useState<'idle' | 'base' | 'fly' | 'frac'>('idle')
    // ip: -1 пауза, 0 печатается «корень — это дробная степень», 1 маркер на всём корне, 2 печатается «число у корня уезжает…»,
    // 3 маркер и стрелка на числе у корня, 4 кнопка
    const [ip, setIp] = useState(intro ? -1 : 4)
    useEffect(() => {
        if (!intro) { setIp(4); return }
        const t = setTimeout(() => setIp(0), 800)
        return () => clearTimeout(t)
    }, [intro])
    const p = useMotionValue(0)
    const x = useTransform(p, (v) => d.current.x * v)
    const y = useTransform(p, (v) => d.current.y * v - 60 * 4 * v * (1 - v))
    const sc = useTransform(p, (v) => 1 - 0.2 * v) // 30px у корня → 24px в показателе
    const go = () => {
        if (phase !== 'idle' || ip < 4 || !src.current || !dst.current) return
        playJustClick()
        const sr = src.current.getBoundingClientRect(), tr = dst.current.getBoundingClientRect()
        d.current = { x: tr.left + tr.width / 2 - (sr.left + sr.width / 2), y: tr.top + tr.height / 2 - (sr.top + sr.height / 2) }
        setPhase('base')
        setTimeout(() => {
            setPhase('fly')
            animate(p, 1, { duration: 1.1, ease: 'easeInOut', onComplete: () => setPhase('frac') })
        }, 1000)
        setTimeout(onDone, 3600)
    }
    const shown = phase !== 'idle'
    const landed = phase === 'frac'
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="relative flex items-center justify-center gap-4 text-6xl font-black text-[#F2F7FB] h-[190px]">
                <Radical idx={n} idxRef={src} idxMark={ip >= 3} arrow={ip >= 3 && phase === 'idle'} whole={ip === 1}>{a}</Radical>
                <span>=</span>
                <span className="inline-flex items-start" style={{ visibility: shown ? 'visible' : 'hidden' }}>
                    <motion.span className="inline-block" initial={false} animate={{ scale: shown ? 1 : 0.4, opacity: shown ? 1 : 0 }} transition={SPRING}>{a}</motion.span>
                    <span className="ml-1 mt-[-30px] inline-flex flex-col items-center gap-[2px] text-2xl leading-none">
                        <motion.span className="inline-block" initial={false} animate={{ scale: landed ? 1 : 0, opacity: landed ? 1 : 0 }} transition={SPRING}>1</motion.span>
                        <motion.span className="block h-[3px] w-full rounded-full bg-[#F2F7FB] origin-center" initial={false} animate={{ scaleX: landed ? 1 : 0 }} transition={{ duration: 0.3, ease: 'easeOut' }} />
                        <span ref={dst} className="inline-block px-[3px]" style={{ opacity: landed ? 1 : 0 }}>{n}</span>
                    </span>
                </span>
                {/* летящая копия числа: поверх всего, двигается только transform/opacity */}
                {phase === 'fly' && src.current && (
                    <FlyingNum from={src.current} x={x} y={y} scale={sc} text={n} />
                )}
            </div>
            {intro && ip >= 0 && (
                <MarkSay key="r0" segs={[{ t: 'Корень', c: KEY }, { t: ' — это ' }, { t: 'дробная степень', c: KEY }]}
                    onDone={() => { setTimeout(() => setIp(1), 400); setTimeout(() => setIp(2), 1700) }} />
            )}
            {intro && ip >= 2 && (
                <MarkSay key="r1" segs={[{ t: 'Число у корня', c: KEY }, { t: ' уезжает в показатель' }]}
                    onDone={() => { setTimeout(() => setIp(3), 500); setTimeout(() => setIp(4), 1500) }} />
            )}
            {phase === 'idle' && ip >= 4 && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{label}</button>
                </div>
            )}
        </div>
    )
}
const FlyingNum = ({ from, x, y, scale, text }: { from: HTMLElement; x: MotionValue<number>; y: MotionValue<number>; scale: MotionValue<number>; text: string }) => {
    // позиция исходного числа относительно строки с равенством считается один раз при появлении копии
    const [pos] = useState(() => {
        const par = from.offsetParent as HTMLElement | null
        const fr = from.getBoundingClientRect(), pr = par?.getBoundingClientRect()
        return { left: pr ? fr.left - pr.left : 0, top: pr ? fr.top - pr.top : 0 }
    })
    return (
        <motion.span className="pointer-events-none absolute text-3xl leading-none px-[3px] font-black text-[#F2F7FB]" style={{ left: pos.left, top: pos.top, x, y, scale }}>{text}</motion.span>
    )
}
export const rootDemo = (a: string, n: string, label: string, intro = false) => ({ t: 'custom' as const, render: (done: () => void) => <RootDemo a={a} n={n} label={label} intro={intro} onDone={done} /> })

// «Степень = корень» (обратное к RootDemo): слева a^(m/n). Знаменатель n копией летит в показатель корня,
// затем числитель m — в степень под корнем. Всё белое, цвет только у маркера, стрелка качается на текущем числе.
const PowerRootDemo = ({ a, m, n, intro, onDone }: { a: string; m: string; n: string; intro?: boolean; onDone: () => void }) => {
    const srcs = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)] // знаменатель, числитель
    const dsts = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)] // индекс корня, степень под корнем
    const d = useRef({ x: 0, y: 0 })
    const [k, setK] = useState<0 | 1>(0)
    const [phase, setPhase] = useState<'idle' | 'fly' | 'land'>('idle')
    const [shown, setShown] = useState(false)
    const [landed, setLanded] = useState<[boolean, boolean]>([false, false])
    const [ip, setIp] = useState(-1) // -1 пауза, 0 печатается строка, 1 маркер и стрелка, 2 кнопка
    useEffect(() => {
        if (!intro) { setIp(2); return }
        setIp(-1)
        const t = setTimeout(() => setIp(0), k === 0 ? 800 : 500)
        return () => clearTimeout(t)
    }, [intro, k])
    const p = useMotionValue(0)
    const x = useTransform(p, (v) => d.current.x * v)
    const y = useTransform(p, (v) => d.current.y * v - 60 * 4 * v * (1 - v))
    const sc = useTransform(p, () => 1)
    const go = () => {
        const s = srcs[k].current, t = dsts[k].current
        if (phase !== 'idle' || ip < 2 || !s || !t) return
        playJustClick()
        const sr = s.getBoundingClientRect(), tr = t.getBoundingClientRect()
        d.current = { x: tr.left + tr.width / 2 - (sr.left + sr.width / 2), y: tr.top + tr.height / 2 - (sr.top + sr.height / 2) }
        setPhase('fly')
        const delay = shown ? 0 : 1000
        setShown(true)
        setTimeout(() => {
            animate(p, 1, {
                duration: 1.1, ease: 'easeInOut', onComplete: () => {
                    setLanded((l) => (k === 0 ? [true, l[1]] : [l[0], true]))
                    setPhase('land')
                    setTimeout(() => {
                        if (k === 0) { p.set(0); setPhase('idle'); setK(1) } else onDone()
                    }, k === 0 ? 700 : 900)
                },
            })
        }, delay)
    }
    const mark = (i: 0 | 1) => ip >= 1 && phase === 'idle' && k === i
    const arrowStyle = { color: GGEGE_PALETTE.blue.button }
    const lineSegs = k === 0
        ? [{ t: 'Показатель корня', c: KEY }, { t: ' — в знаменатель' }]
        : [{ t: 'Степень под корнем', c: KEY }, { t: ' — в числитель' }]
    const sw = { opacity: 0 } as const
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="relative flex items-center justify-center gap-4 text-6xl font-black text-[#F2F7FB] h-[210px]">
                <Radical idx={n} idxRef={srcs[0]} idxMark={mark(0)} arrow={mark(0)}>
                    <span className="inline-flex items-start">
                        {a}
                        <span ref={srcs[1]} className="relative ml-1 inline-block rounded-[4px] px-[3px] text-3xl leading-none transition-colors duration-500" style={{ backgroundColor: mark(1) ? KEY : 'transparent' }}>
                            {m}
                            {mark(1) && (
                                <motion.span className="absolute left-1/2 -top-[46px] -ml-[17px] block" style={arrowStyle} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: [0, 9, 0] }}
                                    transition={{ opacity: { duration: 0.3 }, y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }}>
                                    <ArrowDown size={34} strokeWidth={3.5} />
                                </motion.span>
                            )}
                        </span>
                    </span>
                </Radical>
                <span>=</span>
                <motion.span className="inline-flex items-start" initial={false} animate={{ scale: shown ? 1 : 0.4, opacity: shown ? 1 : 0 }} transition={SPRING}>
                    <span>{a}</span>
                    <span className="ml-1 mt-[-36px] inline-flex flex-col items-center gap-[2px] text-3xl leading-none">
                        <span ref={dsts[1]} className="inline-block px-[3px]" style={landed[1] ? undefined : sw}>{m}</span>
                        <span className="block h-[3px] w-full rounded-full bg-[#F2F7FB]" />
                        <span ref={dsts[0]} className="inline-block px-[3px]" style={landed[0] ? undefined : sw}>{n}</span>
                    </span>
                </motion.span>
                {phase === 'fly' && srcs[k].current && (
                    <FlyingNum key={k} from={srcs[k].current as HTMLElement} x={x} y={y} scale={sc} text={k === 0 ? n : m} />
                )}
            </div>
            {intro && ip >= 0 && (
                <MarkSay key={`l${k}`} segs={lineSegs}
                    onDone={() => { setTimeout(() => setIp(1), 500); setTimeout(() => setIp(2), 1500) }} />
            )}
            {phase === 'idle' && ip >= 2 && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>
                        {k === 0 ? 'Отправить в знаменатель' : 'Отправить в числитель'}
                    </button>
                </div>
            )}
        </div>
    )
}
export const powerRootDemo = (a: string, m: string, n: string, intro = false) => ({ t: 'custom' as const, render: (done: () => void) => <PowerRootDemo a={a} m={m} n={n} intro={intro} onDone={done} /> })

// Конструктор степени из корня: сначала пропуск в основании (светится), потом пропуск-показатель сверху справа.
// Каждый этап — 3 похожих варианта; верный ответ влетает в пропуск сразу, как выбран.
const EmptySlot = ({ active, small }: { active: boolean; small?: boolean }) => (
    <span className={`inline-flex items-center justify-center rounded-xl border-2 border-dashed ${small ? 'min-w-[44px] h-[44px] text-2xl' : 'min-w-[60px] h-[60px] text-4xl'}`}
        style={{ borderColor: GGEGE_PALETTE.purple.button, backgroundColor: '#161F23', opacity: active ? 1 : 0.35 }}>
        <span className={active ? 'animate-slot-label' : undefined} style={{ ['--slot-c' as string]: GGEGE_PALETTE.purple.button } as React.CSSProperties}>?</span>
    </span>
)
const PowerBuild = ({ radical, base, baseOpts, expTex, expOpts, onDone }: { radical: string; base: string; baseOpts: string[]; expTex: string; expOpts: string[]; onDone: () => void }) => {
    const [stage, setStage] = useState<0 | 1 | 2>(0) // что уже вставлено
    const [step, setStep] = useState<0 | 1>(0) // какой вопрос на экране
    const pop = { type: 'spring' as const, stiffness: 380, damping: 12 }
    return (
        <div className="w-full flex flex-col gap-3">
            <div className="flex items-center justify-center gap-3 text-5xl font-black text-[#F2F7FB] min-h-[150px]">
                <MathText>{`$${radical} =$`}</MathText>
                {stage < 2 ? (
                    <span className="inline-flex items-start">
                        {stage === 0
                            ? <EmptySlot active />
                            : <motion.span initial={{ scale: 0.3, y: -24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={pop}><MathText>{`$${base}$`}</MathText></motion.span>}
                        <span className="ml-1 mt-[-18px] inline-flex text-3xl">
                            <EmptySlot small active={stage === 1} />
                        </span>
                    </span>
                ) : (
                    // настоящая степень KaTeX: дробь маленькая и стоит над основанием
                    <motion.span initial={{ scale: 0.85, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={pop}>
                        <MathText>{`$${base}^{${expTex.replace('dfrac', 'frac')}}$`}</MathText>
                    </motion.span>
                )}
            </div>
            {step === 0 && <ChoiceGame key="p0" onPick={() => setStage(1)} onDone={() => setStep(1)} rounds={[
                { prompt: 'Что в основании?', options: baseOpts.map((o) => `$${o}$`), correct: `$${baseOpts[0]}$`, hint: 'Число под корнем остаётся основанием' },
            ]} />}
            {step === 1 && <ChoiceGame key="p1" onPick={() => setStage(2)} onDone={() => setTimeout(onDone, 300)} rounds={[
                { prompt: 'Что в показателе?', options: expOpts.map((o) => `$${o}$`), correct: `$${expOpts[0]}$`, hint: 'Число у корня уезжает вниз, сверху единица' },
            ]} />}
        </div>
    )
}

// Раскрытие примера «бледно/ярко» (урок 528, все этапы): без маркеров и стрелок,
// строго по шагам и не спеша. Сначала пишется левая часть, дальше по шагам:
// фраза под примером, затем горит только нужный кусок (остальное бледное), потом
// всё яркое и по кускам появляется ответ справа. button — шаг ждёт нажатия ученика.
type RStep = { say?: string; button?: string; focus?: string[]; show?: number; wait?: number }
// кусок примера: k — имя для подсветки, i — порядок, в котором он пишется, zoom — увеличить в фокусе
type Piece = (k: string, i: number, node: React.ReactNode, zoom?: boolean) => React.ReactNode
const Reveal = ({ left, right, steps, onDone }: { left: (p: Piece) => React.ReactNode; right: (shown: number) => React.ReactNode; steps: RStep[]; onDone: () => void }) => {
    const [i, setI] = useState(-1) // -1 — пишется левая часть
    const [ready, setReady] = useState(false) // дописана фраза или нажата кнопка
    const cur = i >= 0 ? steps[i] : undefined
    useEffect(() => {
        if (cur && (cur.say || cur.button) && !ready) return
        const t = setTimeout(() => {
            if (i === steps.length - 1) { onDone(); return }
            setReady(false)
            setI(i + 1)
        }, i < 0 ? 2400 : cur?.wait ?? 1100)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i, ready])
    const upto = steps.slice(0, i + 1)
    const say = [...upto].reverse().find((x) => x.say)?.say
    const shown = upto.reduce((n, x) => Math.max(n, x.show ?? 0), 0)
    const focus = cur?.focus
    const piece: Piece = (k, order, node, zoom) => (
        <motion.span className="inline-block" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...SPRING, delay: 0.3 + order * 0.45 }}>
            <span className="inline-block transition-[opacity,transform] duration-700"
                style={{ opacity: focus && !focus.includes(k) ? 0.2 : 1, transform: zoom && focus?.includes(k) ? 'scale(1.35)' : undefined, transformOrigin: 'left bottom' }}>{node}</span>
        </motion.span>
    )
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-3 text-5xl font-black text-[#F2F7FB] h-[170px] whitespace-nowrap">
                {left(piece)}
                {right(shown)}
            </div>
            {say && (
                <p className="w-full text-center text-2xl font-extrabold text-[#F2F7FB] min-h-[64px]">
                    <Typewriter key={say} text={say} onDone={() => setReady(true)} />
                </p>
            )}
            {cur?.button && !ready && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={() => { playJustClick(); setReady(true) }}>{cur.button}</button>
                </div>
            )}
        </div>
    )
}
const reveal = (props: { left: (p: Piece) => React.ReactNode; right: (shown: number) => React.ReactNode; steps: RStep[] }) => ({ t: 'custom' as const, render: (done: () => void) => <Reveal {...props} onDone={done} /> })
// кусок ответа выпрыгивает, когда до него дошли
const popIn = (on: boolean) => ({ initial: false as const, animate: { scale: on ? 1 : 0, opacity: on ? 1 : 0 }, transition: SPRING })
const Ex = ({ b, e }: { b: string; e: string }) => (
    <span className="inline-flex items-start leading-none">
        <span>{b}</span>
        <span className="ml-1 -mt-[0.2em] text-[0.6em]">{e}</span>
    </span>
)
const Bar = ({ on = true }: { on?: boolean }) => <motion.span className="block h-[4px] w-full rounded-full bg-[#F2F7FB]" initial={false} animate={{ scaleX: on ? 1 : 0 }} transition={{ duration: 0.45 }} />
// степень с отдельно подсвечиваемым показателем
const powLeft = (p: Piece, b: string, e: string) => (
    <span className="inline-flex items-start leading-none">
        {p('b', 0, b)}
        <span className="ml-1 -mt-[0.2em] text-[0.6em] leading-none">{p('e', 1, e, true)}</span>
    </span>
)

// Этап 1: минус в степени опускает вниз. ask — фразы идут сами, иначе ждём кнопку ученика.
const minusReveal = (b: string, n: string, opts: { ask?: boolean; label?: string }) => reveal({
    left: (p) => <>{powLeft(p, b, `−${n}`)}{p('eq', 2, '=')}</>,
    right: (shown) => (
        <span className="inline-flex flex-col items-center gap-2 leading-none">
            <motion.span className="inline-block" {...popIn(shown >= 1)}>1</motion.span>
            <Bar on={shown >= 2} />
            <motion.span className="inline-block pt-2" {...popIn(shown >= 3)}><Ex b={b} e={n} /></motion.span>
        </span>
    ),
    steps: [
        // выделяем показатель только в первом примере, дальше после кнопки сразу пишем ответ
        ...(opts.ask
            ? [{ say: 'Что значит отрицательная степень?' }, { focus: ['e'], wait: 2400 }, { wait: 1100 }, { say: 'Значит надо кинуть в знаменатель' }]
            : [{ button: opts.label, wait: 300 }]),
        { show: 1, wait: 900 },
        { show: 2, wait: 900 },
        { show: 3, wait: 1400 },
    ],
})

// Этап 2: минус внизу поднимает наверх
const upReveal = (b: string, n: string) => reveal({
    left: (p) => (
        <>
            <span className="inline-flex flex-col items-center gap-2 leading-none">
                {p('one', 0, '1')}
                <span className="flex w-full justify-center text-[0px] leading-[0]">{p('bar', 1, <span className="block h-[4px] w-[84px] rounded-full bg-[#F2F7FB]" />)}</span>
                <span className="inline-flex items-start pt-2 leading-none">
                    {p('b', 2, b)}
                    <span className="ml-1 -mt-[0.2em] text-[0.6em] leading-none">{p('e', 3, `−${n}`, true)}</span>
                </span>
            </span>
            {p('eq', 4, '=')}
        </>
    ),
    right: (shown) => (
        <span className="inline-flex items-start leading-none">
            <motion.span className="inline-block" {...popIn(shown >= 1)}>{b}</motion.span>
            <motion.span className="inline-block ml-1 -mt-[0.2em] text-[0.6em]" {...popIn(shown >= 2)}>{n}</motion.span>
        </span>
    ),
    steps: [
        { say: 'А если минус внизу?' },
        { focus: ['e'], wait: 2400 },
        { wait: 1100 },
        { say: 'Значит надо поднять обратно наверх' },
        { show: 1, wait: 900 },
        { show: 2, wait: 1400 },
    ],
})

// Этап 3: этаж меняет только то, что с минусом
const floorsReveal = reveal({
    left: (p) => (
        <>
            <span className="inline-flex flex-col items-center gap-2 leading-none">
                {p('top', 0, '3')}
                <span className="flex w-full justify-center text-[0px] leading-[0]">{p('bar', 1, <span className="block h-[4px] w-[84px] rounded-full bg-[#F2F7FB]" />)}</span>
                <span className="pt-2">{p('low', 2, <Ex b="5" e="−2" />)}</span>
            </span>
            {p('eq', 3, '=')}
        </>
    ),
    right: (shown) => (
        <span className="inline-flex items-center gap-2">
            <motion.span className="inline-block" {...popIn(shown >= 1)}>3</motion.span>
            <motion.span className="inline-block" {...popIn(shown >= 2)}>·</motion.span>
            <motion.span className="inline-block" {...popIn(shown >= 2)}><Ex b="5" e="2" /></motion.span>
        </span>
    ),
    steps: [
        { say: 'Кто здесь с минусом?' },
        { focus: ['low'], wait: 2400 },
        { wait: 1100 },
        { say: 'Значит переезжает только пятёрка' },
        { show: 1, wait: 900 },
        { show: 2, wait: 1400 },
    ],
})

// Этап 4: нулевая степень
const zeroReveal = reveal({
    left: (p) => <>{powLeft(p, '2', '0')}{p('eq', 2, '=')}</>,
    right: (shown) => <motion.span className="inline-block" {...popIn(shown >= 1)}>1</motion.span>,
    steps: [
        { say: 'Что значит нулевая степень?' },
        { focus: ['e'], wait: 2400 },
        { wait: 1100 },
        { say: 'Значит получится единица' },
        { show: 1, wait: 1400 },
    ],
})

// Этап 5: логарифм дроби — сначала смотрим на основание и число, ответ пишем после подбора степени
function logOf(base: React.ReactNode, arg: React.ReactNode) {
    return function logLeft(p: Piece) {
        return (
    <>
        <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-end leading-none">
                {p('log', 0, 'log')}
                <span className="-mb-[0.25em] text-[0.6em]">{p('base', 1, base, true)}</span>
            </span>
            {p('arg', 2, arg, true)}
        </span>
        {p('eq', 3, '=')}
    </>
)
    }
}
const askMark = () => <span className="inline-block w-[1.6em] text-center text-[#c084fc]">?</span>
const logQuestion = (base: React.ReactNode, arg: React.ReactNode, q1: string, q2: string) => reveal({
    left: logOf(base, arg),
    right: askMark,
    steps: [{ say: q1 }, { focus: ['base'], wait: 2400 }, { say: q2 }, { focus: ['arg'], wait: 2400 }, { wait: 600 }],
})
const logResult = (base: React.ReactNode, arg: React.ReactNode, say: string, ans: React.ReactNode) => reveal({
    left: logOf(base, arg),
    right: (shown) => <motion.span className="inline-block min-w-[1.6em] text-center" {...popIn(shown >= 1)}>{ans}</motion.span>,
    steps: [{ say }, { show: 1, wait: 1400 }],
})
const Frac = ({ top, bottom }: { top: React.ReactNode; bottom: React.ReactNode }) => (
    <span className="inline-flex flex-col items-center gap-2 leading-none">
        <span className="px-1">{top}</span><Bar /><span className="px-1">{bottom}</span>
    </span>
)
const logAsk = logQuestion('2', <Frac top="1" bottom="8" />, '2 в какой степени', 'даёт одну восьмую?')
const logAnswer = logResult('2', <Frac top="1" bottom="8" />, 'Степень минус три', '−3')

// Степень с дробным показателем: дробь стоит на месте показателя
const FracPow = ({ b, n, d, minus }: { b: string; n: string; d: string; minus?: boolean }) => (
    <span className="inline-flex items-start leading-none">
        <span className="pt-4">{b}</span>
        <span className="ml-1 inline-flex items-center gap-1 text-[0.5em]">
            {minus && <span>−</span>}
            <span className="inline-flex flex-col items-center gap-[3px]">
                <span>{n}</span><span className="block h-[3px] w-full min-w-[18px] rounded-full bg-[#F2F7FB]" /><span>{d}</span>
            </span>
        </span>
    </span>
)
// Знак корня с крышей над подкоренным числом
const RootSign = ({ children }: { children: React.ReactNode }) => (
    <span className="inline-flex items-stretch leading-none">
        <svg viewBox="0 0 34 64" preserveAspectRatio="none" className="w-[24px] h-[64px]" fill="none" stroke="#F2F7FB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 38 L10 33 L19 58 L32 4" />
        </svg>
        <span className="inline-block h-[64px] border-t-[5px] border-[#F2F7FB] px-1 pt-2">{children}</span>
    </span>
)
// корень с отдельно подсвечиваемым числом у корня (n) и тем, что под корнем (a, m)
const rootLeft = (p: Piece, idx: string, a: string, m?: string) => (
    <span className="inline-flex items-start leading-none">
        <span className="text-[0.6em]">{p('n', 0, idx, true)}</span>
        <span className="-ml-2">
            <RootSign>
                <span className="inline-flex items-start">
                    {p('a', 1, a)}
                    {m && <span className="ml-1 text-[0.6em]">{p('m', 2, m, true)}</span>}
                </span>
            </RootSign>
        </span>
    </span>
)

// «Дробь в степени», этап 1: число у корня уходит в знаменатель. ask — с фразами, иначе по кнопке.
const rootReveal = (a: string, n: string, opts: { ask?: boolean; label?: string }) => reveal({
    left: (p) => <>{rootLeft(p, n, a)}{p('eq', 3, '=')}</>,
    right: (shown) => (
        <span className="inline-flex items-start leading-none">
            <motion.span className="inline-block pt-4" {...popIn(shown >= 1)}>{a}</motion.span>
            <span className="ml-1 inline-flex flex-col items-center gap-[3px] text-[0.5em]">
                <motion.span className="inline-block" {...popIn(shown >= 2)}>1</motion.span>
                <span className="block w-[20px]"><Bar on={shown >= 2} /></span>
                <motion.span className="inline-block" {...popIn(shown >= 3)}>{n}</motion.span>
            </span>
        </span>
    ),
    steps: [
        ...(opts.ask
            ? [{ say: 'Что значит корень в степени?' }, { focus: ['n'], wait: 2400 }, { wait: 1100 }, { say: 'Значит это число идёт в знаменатель' }]
            : [{ button: opts.label, wait: 300 }]),
        { show: 1, wait: 900 },
        { show: 2, wait: 900 },
        { show: 3, wait: 1400 },
    ],
})
// этап 3: корень вниз, степень под корнем вверх
const powRootReveal = (a: string, m: string, n: string, opts: { ask?: boolean; label?: string }) => reveal({
    left: (p) => <>{rootLeft(p, n, a, m)}{p('eq', 3, '=')}</>,
    right: (shown) => (
        <span className="inline-flex items-start leading-none">
            <motion.span className="inline-block pt-4" {...popIn(shown >= 1)}>{a}</motion.span>
            <span className="ml-1 inline-flex flex-col items-center gap-[3px] text-[0.5em]">
                <motion.span className="inline-block" {...popIn(shown >= 3)}>{m}</motion.span>
                <span className="block w-[20px]"><Bar on={shown >= 1} /></span>
                <motion.span className="inline-block" {...popIn(shown >= 2)}>{n}</motion.span>
            </span>
        </span>
    ),
    steps: [
        ...(opts.ask
            ? [{ say: 'А куда деть два числа?' }, { focus: ['n'], wait: 2400 }, { say: 'Число у корня идёт вниз' }, { show: 1, wait: 700 }, { show: 2, wait: 900 }, { focus: ['m'], wait: 2400 }, { say: 'Степень под корнем идёт наверх' }, { show: 3, wait: 1400 }]
            : [{ button: opts.label, wait: 300 }, { show: 1, wait: 700 }, { show: 2, wait: 900 }, { show: 3, wait: 1400 }]),
    ],
})
// этап 4: степень одна третья — это кубический корень
const thirdReveal = reveal({
    left: (p) => (
        <>
            <span className="inline-flex items-start leading-none">
                <span className="pt-4">{p('b', 0, '8')}</span>
                <span className="ml-1 text-[0.5em]">{p('e', 1, <Frac top="1" bottom="3" />, true)}</span>
            </span>
            {p('eq', 2, '=')}
        </>
    ),
    right: (shown) => (
        <span className="inline-flex items-center gap-3">
            <motion.span className="inline-flex items-start" {...popIn(shown >= 1)}><span className="text-[0.55em]">3</span><span className="-ml-2"><RootSign>8</RootSign></span></motion.span>
            <motion.span className="inline-block" {...popIn(shown >= 2)}>= 2</motion.span>
        </span>
    ),
    steps: [
        { say: 'Что значит одна третья?' },
        { focus: ['e'], wait: 2400 },
        { say: 'Это корень третьей степени' },
        { show: 1, wait: 1200 },
        { show: 2, wait: 1400 },
    ],
})

// «Минус и дробь», этап 1: сначала корень, потом минус
const comboReveal = reveal({
    left: (p) => (
        <>
            <span className="inline-flex flex-col items-center gap-2 leading-none">
                {p('one', 0, '1')}
                <span className="flex w-full justify-center text-[0px] leading-[0]">{p('bar', 1, <span className="block h-[4px] w-[96px] rounded-full bg-[#F2F7FB]" />)}</span>
                <span className="pt-2">
                    {p('root', 2, <span className="inline-flex items-start"><span className="text-[0.55em]">4</span><span className="-ml-2"><RootSign><span className="inline-flex items-start">5<span className="ml-1 text-[0.6em]">5</span></span></RootSign></span></span>)}
                </span>
            </span>
            {p('eq', 3, '=')}
        </>
    ),
    right: (shown) => <motion.span className="inline-block" {...popIn(shown >= 1)}><FracPow b="5" n="5" d="4" minus /></motion.span>,
    steps: [
        { say: 'С чего начать?' },
        { focus: ['root'], wait: 2400 },
        { say: 'Сначала корень: пять четвёртых' },
        { focus: ['one', 'bar'], wait: 2600 },
        { say: 'Внизу — значит ещё минус' },
        { show: 1, wait: 1600 },
    ],
})
// этап 2: минус переворачивает, дробь достаёт корень
const minusThirdReveal = reveal({
    left: (p) => (
        <>
            <span className="inline-flex items-start leading-none">
                <span className="pt-4">{p('b', 0, '8')}</span>
                <span className="ml-1 inline-flex items-center gap-1 text-[0.5em]">
                    {p('m', 1, '−', true)}
                    {p('e', 2, <Frac top="1" bottom="3" />, true)}
                </span>
            </span>
            {p('eq', 3, '=')}
        </>
    ),
    right: (shown) => (
        <span className="inline-flex items-center gap-3">
            <motion.span className="inline-block" {...popIn(shown >= 1)}>
                <Frac top="1" bottom={<span className="inline-flex items-start"><span className="text-[0.55em]">3</span><span className="-ml-2"><RootSign>8</RootSign></span></span>} />
            </motion.span>
            <motion.span className="inline-flex items-center gap-2" {...popIn(shown >= 2)}>= <Frac top="1" bottom="2" /></motion.span>
        </span>
    ),
    steps: [
        { say: 'Сначала смотрим на минус' },
        { focus: ['m'], wait: 2200 },
        { say: 'Значит всё идёт вниз' },
        { focus: ['e'], wait: 2200 },
        { say: 'А треть — это кубический корень' },
        { show: 1, wait: 1200 },
        { show: 2, wait: 1600 },
    ],
})

// Урок 1 из 3: только минус в степени
export const POW_MINUS: SceneLesson = {
    question: 'Минус в степени',
    mascot: 'Минус в степени',
    last: 'Готово, я лифтёр',
    scenes: [
        {
            title: 'Минус в степени', next: 'Минус — это вниз', parts: [
                minusReveal('5', '2', { ask: true }),
                { t: 'ack', label: 'Минусовая степень — спускаем вниз' },
                { t: 'say', text: 'Сел в лифт и поехал на первый этаж' },
                { t: 'pause', ms: 800 },
                { t: 'say', text: 'Ещё раз, теперь сам' },
                minusReveal('7', '3', { label: 'Отправить вниз' }),
            ],
        },
        {
            title: 'Минус меняет этаж', next: 'Минус меняет этаж дроби', parts: [
                upReveal('7', '3'),
                { t: 'ack', label: 'Минус внизу — поднимаем наверх' },
                { t: 'say', text: 'Лифт ездит в обе стороны' },
                { t: 'pause', ms: 800 },
                { t: 'custom', render: (done: () => void) => <Lift onDone={done} /> },
                { t: 'ack', label: 'Понял, как лифт' },
                { t: 'say', text: 'Теперь сам' },
                { t: 'choice', rounds: twoStep('$3^{-2}$', '$\\dfrac{1}{3^2}$', ['$\\dfrac{1}{3^2}$', '$-3^2$', '$\\dfrac{1}{2^3}$', '$-\\dfrac{1}{3^2}$'], '$\\dfrac19$', ['$\\dfrac19$', '$-\\dfrac19$', '$-9$', '$-6$'], 'Минус отправляет тройку вниз', 'Три в квадрате — это девять') },
                { t: 'choice', rounds: twoStep('$4^{-2}$', '$\\dfrac{1}{4^2}$', ['$\\dfrac{1}{4^2}$', '$-4^2$', '$\\dfrac{1}{2^4}$', '$-\\dfrac{1}{4^2}$'], '$\\dfrac{1}{16}$', ['$\\dfrac{1}{16}$', '$\\dfrac18$', '$-16$', '$-8$'], 'Минус отправляет четвёрку вниз', 'Четыре на четыре') },
                {
                    t: 'choice', label: 'Во что превратится?', rounds: [
                        ...twoStep('$\\dfrac{1}{2^{-4}}$', '$2^4$', ['$2^4$', '$\\dfrac{1}{2^4}$', '$-2^4$'], '$16$', ['$16$', '$8$', '$-16$'], 'Минус внизу поднимает двойку наверх', 'Двойка четыре раза'),
                        { prompt: '$\\dfrac{1}{125} = 5^{?}$', options: ['$-3$', '$3$', '$-25$'], correct: '$-3$', hint: '$125 = 5^3$, и он стоит внизу', ok: '$\\dfrac{1}{125} = 5^{-3}$' },
                        { prompt: 'Какое число больше?', options: ['$2^{-2}$', '$2^{-3}$', 'Равны'], correct: '$2^{-2}$', hint: 'Это $\\dfrac14$ и $\\dfrac18$. Какой кусок пиццы больше?', ok: '$\\dfrac14 > \\dfrac18$' },
                        { prompt: '$\\dfrac{1}{9^{-4}}$: минус застрял внизу. Что делаем?', options: ['Поднимаем девятку наверх', 'Трясём дробь, пока не выпадет', 'Кричим минусу «подвинься!»', 'Кормим минус пельменями'], correct: 'Поднимаем девятку наверх', hint: 'Сытый минус никуда не уйдёт. Поднимай девятку', ok: '$\\dfrac{1}{9^{-4}} = 9^4$' },
                        ...twoStep('$\\left(\\dfrac13\\right)^{-2}$', '$3^2$', ['$3^2$', '$\\dfrac{1}{3^2}$', '$-3^2$'], '$9$', ['$9$', '$6$', '$-9$'], 'Минус переворачивает дробь: было $\\dfrac13$, стало $3$', 'Три на три'),
                        ...twoStep('$(-2)^{-3}$', '$\\dfrac{1}{(-2)^3}$', ['$\\dfrac{1}{(-2)^3}$', '$\\dfrac{1}{2^3}$', '$2^3$'], '$-\\dfrac18$', ['$-\\dfrac18$', '$\\dfrac18$', '$-8$'], 'Вниз уезжает всё вместе с минусом у двойки', 'Три минуса подряд — всё ещё минус'),
                    ],
                },
            ],
        },
        {
            title: 'Многоэтажные дроби', next: 'Переворачиваю любые этажи', parts: [
                floorsReveal,
                { t: 'ack', label: 'Минус есть — переезжай' },
                {
                    t: 'choice', label: 'Меняем этажи', rounds: [
                        ...twoStep('$\\dfrac{4}{3^{-2}}$', '$4 \\cdot 3^2$', ['$4 \\cdot 3^2$', '$\\dfrac{4}{3^2}$', '$\\dfrac{3^2}{4}$'], '$36$', ['$36$', '$24$', '$-36$'], 'Переезжает только $3^{-2}$', 'Четыре на девять'),
                        ...twoStep('$\\dfrac{2^{-3}}{7}$', '$\\dfrac{1}{7 \\cdot 2^3}$', ['$\\dfrac{1}{7 \\cdot 2^3}$', '$\\dfrac{2^3}{7}$', '$-\\dfrac{2^3}{7}$'], '$\\dfrac{1}{56}$', ['$\\dfrac{1}{56}$', '$\\dfrac{1}{42}$', '$\\dfrac87$'], '$2^3$ едет вниз к семёрке', 'Семь на восемь'),
                        ...twoStep('$\\dfrac{3^{-2}}{2^{-3}}$', '$\\dfrac{2^3}{3^2}$', ['$\\dfrac{2^3}{3^2}$', '$\\dfrac{3^2}{2^3}$', '$-\\dfrac{3^2}{2^3}$'], '$\\dfrac89$', ['$\\dfrac89$', '$\\dfrac98$', '$\\dfrac66$'], 'Оба с минусом, значит меняются этажами', 'Два в кубе и три в квадрате'),
                        { prompt: 'Где переезд сделан без ошибки?', options: ['$\\dfrac{5}{2^{-3}} = 5 \\cdot 2^3$', '$\\dfrac{5^{-1}}{3} = \\dfrac{3}{5}$', '$\\dfrac{4}{9^{-2}} = \\dfrac{9^2}{4}$'], correct: '$\\dfrac{5}{2^{-3}} = 5 \\cdot 2^3$', compact: true, hint: 'Переезжает только тот, у кого минус. Остальные стоят', ok: 'Глаз-алмаз' },
                        { prompt: '$\\dfrac{11}{4^{?}} = 11 \\cdot 4^6$', options: ['$-6$', '$6$', '$\\dfrac16$'], correct: '$-6$', hint: 'Чтобы четвёрка поднялась наверх, внизу нужен минус', ok: '$\\dfrac{11}{4^{-6}} = 11 \\cdot 4^6$' },
                        ...twoStep('$\\dfrac{2 \\cdot 5^{-1}}{3^{-2}}$', '$\\dfrac{2 \\cdot 3^2}{5}$', ['$\\dfrac{2 \\cdot 3^2}{5}$', '$\\dfrac{2}{5 \\cdot 3^2}$', '$\\dfrac{5 \\cdot 3^2}{2}$'], '$\\dfrac{18}{5}$', ['$\\dfrac{18}{5}$', '$\\dfrac{12}{5}$', '$\\dfrac{2}{45}$'], 'Пятёрка едет вниз, тройка наверх, двойка стоит', 'Два на девять'),
                        { prompt: 'Тройке без минуса велят переезжать. Что она отвечает?', options: ['«Я тут прописана»', '«Бегу за чемоданом»', '«Зовите грузчиков»', '«Только с котом»'], correct: '«Я тут прописана»', hint: 'Без минуса никто не переезжает, даже с котом', ok: 'Без минуса — стой где стоишь' },
                        ...twoStep('$\\dfrac{10^{-2}}{5^{-3}}$', '$\\dfrac{5^3}{10^2}$', ['$\\dfrac{5^3}{10^2}$', '$\\dfrac{10^2}{5^3}$', '$-\\dfrac{5^3}{10^2}$'], '$\\dfrac54$', ['$\\dfrac54$', '$\\dfrac45$', '$\\dfrac32$'], 'Оба с минусом, оба меняют этаж', '$\\dfrac{125}{100}$ и сокращаем на $25$'),
                    ],
                },
                { t: 'ack', label: 'Готов к трёхэтажным' },
                { t: 'say', text: 'Бонус: трёхэтажные дроби' },
                { t: 'pause', ms: 700 },
                {
                    t: 'choice', label: 'Трёхэтажные', rounds: [
                        { prompt: '$\\dfrac{1}{\\dfrac{1}{2^{-3}}} = \\ ?$', options: ['$\\dfrac{1}{2^3}$', '$2^3$', '$-2^3$'], correct: '$\\dfrac{1}{2^3}$', hint: 'Сначала $\\dfrac{1}{2^{-3}} = 2^3$, а он стоит внизу', ok: 'Два лифта подряд: $\\dfrac{1}{2^3}$' },
                        { prompt: '$\\dfrac{\\dfrac{3^{-2}}{5}}{7^{-1}} = \\ ?$', options: ['$\\dfrac{7}{5 \\cdot 3^2}$', '$\\dfrac{7 \\cdot 3^2}{5}$', '$\\dfrac{5 \\cdot 7}{3^2}$'], correct: '$\\dfrac{7}{5 \\cdot 3^2}$', hint: '$3^{-2}$ едет вниз к пятёрке, $7^{-1}$ наверх', ok: '$\\dfrac{7}{5 \\cdot 3^2}$' },
                        { prompt: '$\\dfrac{2^{-4}}{\\dfrac{5^{-2}}{3}} = \\ ?$', options: ['$\\dfrac{3 \\cdot 5^2}{2^4}$', '$\\dfrac{3 \\cdot 2^4}{5^2}$', '$\\dfrac{5^2}{3 \\cdot 2^4}$'], correct: '$\\dfrac{3 \\cdot 5^2}{2^4}$', hint: 'Делить на дробь — значит её перевернуть: $\\dfrac{2^{-4} \\cdot 3}{5^{-2}}$', ok: '$\\dfrac{3 \\cdot 5^2}{2^4}$' },
                    ],
                },
            ],
        },
        {
            title: 'Нулевая степень', next: 'Нуль в степени — единица', parts: [
                zeroReveal,
                { t: 'ack', label: 'Нулевая степень — это единица' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$(-8)^0 = \\ ?$', options: ['$1$', '$-1$', '$0$'], correct: '$1$', hint: 'Нулевая степень всегда даёт единицу, даже из минуса', ok: '$(-8)^0 = 1$' },
                        ...twoStep('$9^0 + 9^{-1}$', '$1 + \\dfrac19$', ['$1 + \\dfrac19$', '$0 + \\dfrac19$', '$1 - 9$'], '$\\dfrac{10}{9}$', ['$\\dfrac{10}{9}$', '$\\dfrac19$', '$-8$'], 'Нулевая степень — единица, минус — вниз', 'Единица — это девять девятых'),
                    ],
                },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['$7^0 = 1$', 'Любое число, кроме нуля, в нулевой степени — единица'] },
            ],
        },
        {
            title: 'Логарифм дроби', next: 'Минус в ответе — норм', parts: [
                { t: 'say', text: 'Вернёмся к логарифмам' },
                logAsk,
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\dfrac18 = 2^{?}$', options: ['$-3$', '$3$', '$-8$'], correct: '$-3$', hint: '$8 = 2^3$, а дробь — значит минус', ok: '$\\dfrac18 = 2^{-3}$' },
                    ],
                },
                logAnswer,
                { t: 'say', text: 'Логарифм бывает отрицательным, и это нормально' },
                { t: 'ack', label: 'Минус в ответе — это нормально' },
                { t: 'card', title: 'Логарифм дроби', tex: '\\log_5 \\dfrac{1}{25} = -2' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\log_3 \\dfrac{1}{81} = \\ ?$', options: ['$-4$', '$4$', '$-27$'], correct: '$-4$', hint: '$81 = 3^4$, а в знаменателе минус', ok: '$-4$' },
                        { prompt: '$\\log_5 0{,}04 = \\ ?$', options: ['$-2$', '$2$', '$-4$'], correct: '$-2$', hint: '$0{,}04 = \\dfrac{1}{25}$. Хитро замаскировался', ok: '$0{,}04 = 5^{-2}$' },
                        { prompt: '$\\log_{\\frac12} 8 = \\ ?$', options: ['$-3$', '$3$', '$\\dfrac13$'], correct: '$-3$', hint: 'Половину надо перевернуть: минус это и делает', ok: '$\\left(\\dfrac12\\right)^{-3} = 8$' },
                        { prompt: '$\\log_7 1 = \\ ?$', options: ['$0$', '$1$', '$-1$'], correct: '$0$', hint: 'В какой степени семёрка даёт единицу?', ok: '$7^0 = 1$' },
                    ],
                },
            ],
        },
    ],
    trials: [
        { tag: 'Минус', text: '$\\left(\\dfrac23\\right)^{-2} = \\ ?$', options: ['$\\dfrac94$', '$\\dfrac49$', '$-\\dfrac49$', '$\\dfrac64$'], answer: '$\\dfrac94$', hint: 'Минус переворачивает дробь, потом квадрат' },
        { tag: 'Этаж', text: '$\\dfrac{1}{5^{-3}} = \\ ?$', options: ['$5^3$', '$\\dfrac{1}{5^3}$', '$-5^3$', '$-15$'], answer: '$5^3$', hint: 'Минус внизу поднимает наверх' },
        { tag: 'Два этажа', text: '$\\dfrac{7^{-2}}{2^{-6}} = \\ ?$', options: ['$\\dfrac{2^6}{7^2}$', '$\\dfrac{7^2}{2^6}$', '$7^2 \\cdot 2^6$', '$-\\dfrac{7^2}{2^6}$'], answer: '$\\dfrac{2^6}{7^2}$', hint: 'Оба с минусом, оба меняют этаж' },
        { tag: 'Подвох', text: 'Минус в показателе. Что с числом?', options: ['Едет на другой этаж', 'Ушло в минус на карте', 'Замёрзло, там же минус', 'Обиделось'], answer: 'Едет на другой этаж', hint: 'Куртка не нужна. Минус меняет этаж' },
        { tag: 'Ноль', text: '$2^{-1} + 2^{-2} = \\ ?$', options: ['$\\dfrac34$', '$\\dfrac18$', '$-6$', '$\\dfrac26$'], answer: '$\\dfrac34$', hint: 'Это $\\dfrac12$ плюс $\\dfrac14$' },
        { tag: 'Логарифм', text: '$\\log_2 \\dfrac{1}{32} = \\ ?$', options: ['$-5$', '$5$', '$-\\dfrac15$', '$-16$'], answer: '$-5$', hint: '$32 = 2^5$' },
        { tag: 'Логарифм', text: '$\\log_{10} 0{,}01 = \\ ?$', options: ['$-2$', '$2$', '$-1$', '$0{,}1$'], answer: '$-2$', hint: '$0{,}01 = \\dfrac{1}{100} = 10^{-2}$' },
        dessert('Минус знает свой этаж. А ты?', ['Лифт идёт вверх', 'Пентхаус отличников', 'Выше любого знаменателя', 'Из подвала выбрался']),
    ],
}

// Урок 2 из 3: только дробь в степени
export const POW_FRAC: SceneLesson = {
    question: 'Дробь в степени',
    mascot: 'Дробь в степени',
    last: 'Готово, корни мои',
    scenes: [
        {
            title: 'Корень — это степень', next: 'Корень — это дробь в степени', parts: [
                rootReveal('5', '3', { ask: true }),
                { t: 'ack', label: 'Корень — это дробь в степени' },
                { t: 'say', text: 'Ещё раз, теперь сам' },
                rootReveal('4', '5', { label: 'Отправить в знаменатель' }),
            ],
        },
        {
            title: 'Тренируем корни', next: 'Корни освоил', parts: [
                { t: 'say', text: 'Теперь сам' },
                { t: 'custom', render: (done: () => void) => <PowerBuild radical="\sqrt[9]{2}" base="2" baseOpts={['2', '9', '18']} expTex="\dfrac{1}{9}" expOpts={['\\dfrac{1}{9}', '\\dfrac{1}{2}', '9']} onDone={done} /> },
                {
                    t: 'choice', label: 'Корни', rounds: [
                        { prompt: '$\\sqrt[4]{3} = 3^{?}$', options: ['$\\dfrac14$', '$4$', '$-4$'], correct: '$\\dfrac14$', hint: 'Четвёрка у корня уезжает в знаменатель', ok: '$\\sqrt[4]{3} = 3^{\\frac14}$' },
                        { prompt: '$\\sqrt{7} = 7^{?}$', options: ['$\\dfrac12$', '$2$', '$-\\dfrac12$'], correct: '$\\dfrac12$', hint: 'У квадратного корня двойка спрятана', ok: '$\\sqrt{7} = 7^{\\frac12}$' },
                        { prompt: 'В обратную сторону: $11^{\\frac16} = \\ ?$', options: ['$\\sqrt[6]{11}$', '$\\sqrt{11^6}$', '$\\dfrac{11}{6}$'], correct: '$\\sqrt[6]{11}$', hint: 'Знаменатель показателя — это число у корня', ok: '$11^{\\frac16} = \\sqrt[6]{11}$' },
                        { prompt: 'Какое число больше?', options: ['$10^{\\frac12}$', '$10^{\\frac13}$', 'Равны'], correct: '$10^{\\frac12}$', hint: 'Половина больше трети, значит и степень больше', ok: '$\\sqrt{10} > \\sqrt[3]{10}$' },
                        { prompt: 'Числу тесно под крышей корня. Что делаем?', options: ['Переселяем в степень', 'Чиним крышу', 'Поливаем корень', 'Зовём садовника'], correct: 'Переселяем в степень', hint: 'Корень польём потом. Сначала переселение', ok: 'Новоселье в показателе' },
                    ],
                },
            ],
        },
        {
            title: 'Корень со степенью', next: 'Корень вниз, степень вверх', parts: [
                { t: 'say', text: 'А если под корнем есть степень?' },
                powRootReveal('5', '2', '3', { ask: true }),
                { t: 'ack', label: 'Корень вниз, степень вверх' },
                { t: 'say', text: 'Ещё раз' },
                powRootReveal('7', '3', '4', { label: 'Раскидать по этажам' }),
                {
                    t: 'choice', label: 'Туда и обратно', rounds: [
                        { prompt: '$2^{\\frac53} = \\ ?$', options: ['$\\sqrt[3]{2^5}$', '$\\sqrt[5]{2^3}$', '$\\dfrac{2^5}{2^3}$'], correct: '$\\sqrt[3]{2^5}$', hint: 'Нижнее число — к корню, верхнее — под крышу', ok: '$2^{\\frac53} = \\sqrt[3]{2^5}$' },
                        { prompt: '$\\sqrt[5]{6^3} = 6^{?}$', options: ['$\\dfrac35$', '$\\dfrac53$', '$15$'], correct: '$\\dfrac35$', hint: 'Корень пятой степени уезжает вниз, тройка остаётся вверху', ok: '$\\sqrt[5]{6^3} = 6^{\\frac35}$' },
                        ...twoStep('$\\sqrt[3]{4^6}$', '$4^{\\frac63}$', ['$4^{\\frac63}$', '$4^{\\frac36}$', '$4^{18}$'], '$16$', ['$16$', '$64$', '$8$'], 'Шестёрка наверх, тройка вниз', 'Шесть на три — это два'),
                        ...twoStep('$\\sqrt{5^4}$', '$5^{\\frac42}$', ['$5^{\\frac42}$', '$5^{\\frac24}$', '$5^{8}$'], '$25$', ['$25$', '$10$', '$625$'], 'У квадратного корня внизу двойка', 'Четыре на два — это два'),
                    ],
                },
                { t: 'ack', label: 'Корень вниз, степень вверх' },
            ],
        },
        {
            title: 'Степень считается', next: 'Дробная степень считается', parts: [
                thirdReveal,
                { t: 'ack', label: 'Дробную степень можно посчитать' },
                {
                    t: 'choice', rounds: [
                        ...twoStep('$49^{\\frac12}$', '$\\sqrt{49}$', ['$\\sqrt{49}$', '$\\dfrac{49}{2}$', '$49^2$'], '$7$', ['$7$', '$24{,}5$', '$14$'], 'Половина — это квадратный корень', 'Семь на семь'),
                        ...twoStep('$64^{\\frac13}$', '$\\sqrt[3]{64}$', ['$\\sqrt[3]{64}$', '$\\sqrt{64}$', '$\\dfrac{64}{3}$'], '$4$', ['$4$', '$8$', '$16$'], 'Треть — это кубический корень', 'Четыре в кубе'),
                        ...twoStep('$27^{\\frac23}$', '$\\left(\\sqrt[3]{27}\\right)^2$', ['$\\left(\\sqrt[3]{27}\\right)^2$', '$\\left(\\sqrt{27}\\right)^3$', '$27 \\cdot \\dfrac23$'], '$9$', ['$9$', '$6$', '$18$'], 'Три вниз к корню, два наверх', 'Сначала корень, потом квадрат'),
                        ...twoStep('$32^{\\frac25}$', '$\\left(\\sqrt[5]{32}\\right)^2$', ['$\\left(\\sqrt[5]{32}\\right)^2$', '$\\left(\\sqrt{32}\\right)^5$', '$32 \\cdot \\dfrac25$'], '$4$', ['$4$', '$10$', '$16$'], 'Корень пятой степени из 32 — это 2', 'Два в квадрате'),
                        { prompt: 'Степень $\\dfrac12$ без маски. Кто это?', options: ['Квадратный корень', 'Степень на диете', 'Полстепени по акции', 'Бэтмен'], correct: 'Квадратный корень', hint: 'Бэтмен в степень не ходит', ok: 'Узнали даже без маски' },
                    ],
                },
            ],
        },
        {
            title: 'Корень в логарифме', next: 'Дробь в ответе — норм', parts: [
                { t: 'say', text: 'Вернёмся к логарифмам' },
                logQuestion('2', <span className="inline-flex items-start"><span className="text-[0.55em]">3</span><span className="-ml-2"><RootSign>2</RootSign></span></span>, '2 в какой степени', 'даёт этот корень?'),
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\sqrt[3]{2} = 2^{?}$', options: ['$\\dfrac13$', '$3$', '$-\\dfrac13$'], correct: '$\\dfrac13$', hint: 'Тройка у корня уезжает в знаменатель', ok: '$\\sqrt[3]{2} = 2^{\\frac13}$' },
                    ],
                },
                logResult('2', <span className="inline-flex items-start"><span className="text-[0.55em]">3</span><span className="-ml-2"><RootSign>2</RootSign></span></span>, 'Степень одна третья', <Frac top="1" bottom="3" />),
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\log_5 \\sqrt[4]{5} = \\ ?$', options: ['$\\dfrac14$', '$4$', '$-\\dfrac14$'], correct: '$\\dfrac14$', hint: '$\\sqrt[4]{5} = 5^{\\frac14}$' },
                        { prompt: '$\\log_7 \\sqrt{7} = \\ ?$', options: ['$\\dfrac12$', '$2$', '$\\dfrac17$'], correct: '$\\dfrac12$', hint: 'У квадратного корня двойка спрятана' },
                        { prompt: '$\\log_3 \\sqrt[5]{3^2} = \\ ?$', options: ['$\\dfrac25$', '$\\dfrac52$', '$10$'], correct: '$\\dfrac25$', hint: 'Корень вниз, степень вверх' },
                        ...twoStep('$\\log_2 \\sqrt{8}$', '$\\log_2 2^{\\frac32}$', ['$\\log_2 2^{\\frac32}$', '$\\log_2 2^{\\frac23}$', '$\\log_2 4$'], '$\\dfrac32$', ['$\\dfrac32$', '$\\dfrac23$', '$4$'], '$8 = 2^3$, а квадратный корень даёт двойку вниз', 'Логарифм забирает показатель'),
                    ],
                },
            ],
        },
    ],
    trials: [
        { tag: 'Корень', text: '$\\sqrt[4]{5} = 5^{?}$', options: ['$\\dfrac14$', '$4$', '$-\\dfrac14$', '$\\dfrac54$'], answer: '$\\dfrac14$', hint: 'Четвёрка у корня уезжает в знаменатель' },
        { tag: 'Числитель', text: '$2^{\\frac72} = \\ ?$', options: ['$\\sqrt{2^7}$', '$\\sqrt[7]{2^2}$', '$\\dfrac{2^7}{2^2}$', '$\\dfrac{2^2}{2^7}$'], answer: '$\\sqrt{2^7}$', hint: 'Знаменатель 2 — корень, числитель 5 — степень под корнем' },
        { tag: 'Считаем', text: '$16^{\\frac34} = \\ ?$', options: ['$8$', '$12$', '$4$', '$64$'], answer: '$8$', hint: '$16^{\\frac14} = 2$, потом в третьей степени: 8' },
        { tag: 'Подвох', text: 'Пропала тройка у корня. Где искать?', options: ['В знаменателе степени', 'Под диваном', 'В дневнике', 'Уехала на море'], answer: 'В знаменателе степени', hint: 'В дневнике другая тройка. Эта уехала в показатель' },
        { tag: 'Туда', text: '$\\sqrt[7]{6^2} = 6^{?}$', options: ['$\\dfrac27$', '$\\dfrac72$', '$14$', '$-\\dfrac27$'], answer: '$\\dfrac27$', hint: 'Корень вниз, степень вверх' },
        { tag: 'Логарифм', text: '$\\log_6 \\sqrt[3]{6} = \\ ?$', options: ['$\\dfrac13$', '$3$', '$-\\dfrac13$', '$2$'], answer: '$\\dfrac13$', hint: 'Тройка у корня уезжает в знаменатель' },
        dessert('Какой корень у твоих успехов?', ['Квадратный и уверенный', 'Кубический, объёмный', 'Растёт из этого урока', 'Корень из десяти тысяч']),
    ],
}

// Урок 3 из 3: минус и дробь вместе (t_lessons 519)
export const LOG_NEGATIVE: SceneLesson = {
    question: 'Минус и дробь в степенях',
    mascot: 'Минус и дробь в степени',
    last: 'Готово, я шарю',
    scenes: [
        {
            title: 'Комбо: минус и дробь', next: 'Комбо собрал', parts: [
                comboReveal,
                { t: 'ack', label: 'Минус и дробь — комбо' },
                { t: 'say', text: 'И обратно: от степени к корню' },
                { t: 'pause', ms: 700 },
                {
                    t: 'choice', label: 'Комбо', rounds: [
                        { prompt: '$7^{-\\frac23} = \\ ?$', options: ['$\\dfrac{1}{\\sqrt[3]{7^2}}$', '$\\dfrac{1}{\\sqrt{7^3}}$', '$-\\sqrt[3]{7^2}$'], correct: '$\\dfrac{1}{\\sqrt[3]{7^2}}$', hint: 'Минус отправляет всё вниз, тройка внизу — корень третьей степени', ok: '$7^{-\\frac23} = \\dfrac{1}{\\sqrt[3]{7^2}}$' },
                        ...twoStep('$\\dfrac{1}{\\sqrt[3]{2^4}}$', '$\\dfrac{1}{2^{\\frac43}}$', ['$\\dfrac{1}{2^{\\frac43}}$', '$\\dfrac{1}{2^{\\frac34}}$', '$\\dfrac{1}{2^{12}}$'], '$2^{-\\frac43}$', ['$2^{-\\frac43}$', '$2^{\\frac43}$', '$-2^{\\frac43}$'], 'Сначала корень: три вниз, четыре вверх', 'Из знаменателя наверх — с минусом'),
                        { prompt: '$\\sqrt[5]{3^{-2}} = 3^{?}$', options: ['$-\\dfrac25$', '$-\\dfrac52$', '$\\dfrac25$'], correct: '$-\\dfrac25$', hint: 'Показатель −2 делим на 5', ok: '$\\sqrt[5]{3^{-2}} = 3^{-\\frac25}$' },
                        { prompt: 'Минус, дробь и корень в одном примере. Что делаем?', options: ['Идём по порядку', 'Включаем авиарежим', 'Ждём каникул', 'Меняем имя и город'], correct: 'Идём по порядку', hint: 'Найдут и там. Сначала корень, потом минус', ok: 'Так и делаем, шаг за шагом' },
                    ],
                },
            ],
        },
        {
            title: 'Числа с красивым ответом', next: 'Числа считаются', parts: [
                minusThirdReveal,
                { t: 'ack', label: 'Минус вниз, треть — корень' },
                {
                    t: 'choice', rounds: [
                        ...twoStep('$9^{-\\frac12}$', '$\\dfrac{1}{\\sqrt9}$', ['$\\dfrac{1}{\\sqrt9}$', '$-\\sqrt9$', '$\\sqrt9$'], '$\\dfrac13$', ['$\\dfrac13$', '$-3$', '$\\dfrac19$'], 'Минус вниз, половина — корень', 'Корень из девяти — три'),
                        ...twoStep('$16^{-\\frac14}$', '$\\dfrac{1}{\\sqrt[4]{16}}$', ['$\\dfrac{1}{\\sqrt[4]{16}}$', '$\\dfrac{1}{\\sqrt{16}}$', '$-\\sqrt[4]{16}$'], '$\\dfrac12$', ['$\\dfrac12$', '$\\dfrac14$', '$-2$'], 'Четверть — корень четвёртой степени', 'Два в четвёртой — шестнадцать'),
                        ...twoStep('$27^{-\\frac23}$', '$\\dfrac{1}{\\left(\\sqrt[3]{27}\\right)^2}$', ['$\\dfrac{1}{\\left(\\sqrt[3]{27}\\right)^2}$', '$\\dfrac{1}{\\left(\\sqrt{27}\\right)^3}$', '$-\\left(\\sqrt[3]{27}\\right)^2$'], '$\\dfrac19$', ['$\\dfrac19$', '$\\dfrac16$', '$-9$'], 'Минус вниз, корень третьей степени, потом квадрат', 'Три в квадрате'),
                        ...twoStep('$\\left(\\dfrac14\\right)^{-\\frac12}$', '$4^{\\frac12}$', ['$4^{\\frac12}$', '$4^{-\\frac12}$', '$\\dfrac{1}{4^2}$'], '$2$', ['$2$', '$\\dfrac12$', '$-2$'], 'Минус переворачивает дробь', 'Корень из четырёх'),
                    ],
                },
            ],
        },
        {
            title: 'Корень внизу логарифма', next: 'Корень внизу не пугает', parts: [
                logQuestion('3', <Frac top="1" bottom={<RootSign>3</RootSign>} />, '3 в какой степени', 'даёт такую дробь?'),
                {
                    t: 'choice', rounds: [
                        ...twoStep('$\\log_3 \\dfrac{1}{\\sqrt3}$', '$\\log_3 3^{-\\frac12}$', ['$\\log_3 3^{-\\frac12}$', '$\\log_3 3^{\\frac12}$', '$\\log_3 3^{-2}$'], '$-\\dfrac12$', ['$-\\dfrac12$', '$\\dfrac12$', '$-2$'], 'Корень даёт половину, знаменатель — минус', 'Логарифм забирает показатель'),
                        ...twoStep('$\\log_2 \\dfrac{1}{\\sqrt[5]{2}}$', '$\\log_2 2^{-\\frac15}$', ['$\\log_2 2^{-\\frac15}$', '$\\log_2 2^{-5}$', '$\\log_2 2^{\\frac15}$'], '$-\\dfrac15$', ['$-\\dfrac15$', '$\\dfrac15$', '$-5$'], 'Корень даёт дробь, знаменатель даёт минус', 'Показатель и есть ответ'),
                        ...twoStep('$\\log_5 \\dfrac{1}{\\sqrt[3]{25}}$', '$\\log_5 5^{-\\frac23}$', ['$\\log_5 5^{-\\frac23}$', '$\\log_5 5^{-\\frac32}$', '$\\log_5 5^{-6}$'], '$-\\dfrac23$', ['$-\\dfrac23$', '$-\\dfrac32$', '$\\dfrac23$'], '$25 = 5^2$, корень третьей степени, внизу минус', 'Показатель и есть ответ'),
                    ],
                },
            ],
        },
        {
            title: 'Разные основания и дробь внизу', next: 'Общее основание — сила', parts: [
                logQuestion('8', <Frac top="1" bottom="2" />, 'Восемь — это двойки', 'и половина тоже'),
                {
                    t: 'choice', label: 'Через двойку', rounds: [
                        { prompt: '$8 = 2^{?}$', options: ['$3$', '$4$', '$-3$'], correct: '$3$', hint: '2 · 2 · 2', ok: '$8 = 2^3$' },
                        { prompt: '$\\dfrac12 = 2^{?}$', options: ['$-1$', '$1$', '$-2$'], correct: '$-1$', hint: 'Перевёртыш двойки', ok: '$\\dfrac12 = 2^{-1}$' },
                    ],
                },
                fig('(2^3)^x = 2^{-1} \\;\\Rightarrow\\; 3x = -1'),
                {
                    t: 'choice', rounds: [
                        { prompt: '$3x = -1,\\ x = \\ ?$', options: ['$-\\dfrac13$', '$-3$', '$\\dfrac13$'], correct: '$-\\dfrac13$', hint: 'Делим −1 на 3', ok: '$\\log_8 \\dfrac12 = -\\dfrac13$. Минус и дробь сразу, комбо' },
                    ],
                },
                { t: 'ack', label: 'Всё через двойку, понял' },
                logQuestion(<Frac top="1" bottom="2" />, '16', 'Теперь дробь в основании', 'а справа шестнадцать'),
                fig('\\left(\\tfrac12\\right)^x = 16 \\;\\Rightarrow\\; 2^{-x} = 2^4'),
                {
                    t: 'choice', rounds: [
                        { prompt: '$-x = 4,\\ x = \\ ?$', options: ['$-4$', '$4$', '$\\dfrac14$'], correct: '$-4$', hint: 'Если −x = 4, то x = −4', ok: '$\\log_{\\frac12} 16 = -4$' },
                        { prompt: 'А если обе дроби? $\\log_{\\frac13} \\dfrac19 = \\ ?$', options: ['$2$', '$-2$', '$\\dfrac12$'], correct: '$2$', hint: '$\\left(\\tfrac13\\right)^2 = \\tfrac19$', ok: 'Минус на минус даёт плюс' },
                    ],
                },
            ],
        },
    ],
    trials: [
        { tag: 'Комбо', text: '$\\dfrac{1}{\\sqrt[3]{7^2}} = 7^{?}$', options: ['$-\\dfrac23$', '$\\dfrac23$', '$-\\dfrac32$', '$-6$'], answer: '$-\\dfrac23$', hint: 'Корень третьей степени, двойка вверху, а знаменатель добавляет минус' },
        { tag: 'Считаем', text: '$125^{-\\frac13} = \\ ?$', options: ['$\\dfrac15$', '$-5$', '$-\\dfrac15$', '$25$'], answer: '$\\dfrac15$', hint: '$125^{\\frac13} = 5$, потом переворот' },
        { tag: 'Обратно', text: '$5^{-\\frac34} = \\ ?$', options: ['$\\dfrac{1}{\\sqrt[4]{5^3}}$', '$\\dfrac{1}{\\sqrt[3]{5^4}}$', '$-\\sqrt[4]{5^3}$', '$\\sqrt[4]{5^3}$'], answer: '$\\dfrac{1}{\\sqrt[4]{5^3}}$', hint: 'Четвёрка — корень, минус отправляет вниз' },
        { tag: 'Подвох', text: 'Степень сразу с минусом и дробью. Кто это?', options: ['Корень в знаменателе', 'Финальный босс', 'Мой почерк', 'Шифр пиратов'], answer: 'Корень в знаменателе', hint: 'Пираты такое не решали. Дробь — это корень, минус — вниз' },
        { tag: 'Логарифм', text: '$\\log_9 \\dfrac13 = \\ ?$', options: ['$-\\dfrac12$', '$\\dfrac12$', '$-3$', '$-2$'], answer: '$-\\dfrac12$', hint: '$9 = 3^2$, $\\tfrac13 = 3^{-1}$, значит $2x = -1$' },
        { tag: 'Логарифм', text: '$\\log_7 \\dfrac{1}{\\sqrt[3]{7}} = \\ ?$', options: ['$-\\dfrac13$', '$\\dfrac13$', '$-3$', '$-7$'], answer: '$-\\dfrac13$', hint: '$\\dfrac{1}{\\sqrt[3]7} = 7^{-\\frac13}$' },
        { tag: 'Дробь внизу', text: '$\\log_{\\frac13} 27 = \\ ?$', options: ['$-3$', '$3$', '$-9$', '$\\dfrac13$'], answer: '$-3$', hint: '$\\left(\\tfrac13\\right)^{-3} = 27$' },
        dessert('Минус, дробь и логарифм разом. Ты кто?', ['Финальный босс', 'Укротитель дробей', 'Тот, кто шарит', 'Калькулятор с душой']),
    ],
}
