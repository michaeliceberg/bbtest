// app/t-lesson/[t_lessonId]/type-logdefwalk.tsx
//
// Тип LOGDEFWALK — интерактивный разбор "что такое логарифм" (тренажёр
// "Логарифмы", НОВЫЙ первый урок темы, остальные — включая LOGWALK
// "Как складывать логарифмы" — сдвинуты дальше). Тот же самодостаточный
// принцип, что у SINWALK/LOGWALK: компонент сам ведёт хореографию и
// зовёт onAnswer/onComplete РОВНО один раз в конце; общая нижняя кнопка
// скрыта — своя кнопка "Дальше"/"Готово" на протяжении всего прохождения.
//
// Сюжет — прямая инструкция пользователя:
// 1. "2³ = ?" — мини-викторина. После выбора 8 — строго по очереди (см.
//    DefinitionSequence): "Тогда log₂8=3" → фраза про степень с подсветкой
//    двойки и восьмёрки → из log₂8=3 числа слетают в "2³=8".
// 2. Практика — 4 мини-викторины: log₅25=?, log₆36=?, log₁₀1000=?,
//    log₂16=?.
// 3. "ЗАПОМНИ!" — в логарифм нельзя подставлять отрицательные числа
//    (примеры с красными стикерами на невалидной части), и нельзя
//    писать 1 в основание (тоже красный стикер).
// 4. Финальная мини-викторина "бывает ли такой логарифм?" — 6 ПРИМЕРОВ
//    БЕЗ стикеров (по прямой просьбе пользователя — "не спойлерить"),
//    ответ ДА/НЕТ.
//
// Квизы 0-4 (индексы совпадают с шагами 0-4) хранят свой ответ в ОТДЕЛЬНОМ
// массиве quizAnswers — НЕ в одном общем состоянии, которое сбрасывалось
// бы между шагами: раз это "накопительный лог" (все прошлые шаги
// остаются на экране), состояние прошлого шага должно переживать переход
// на следующий, иначе его блок в логе начал бы отражать ответ УЖЕ
// СЛЕДУЮЩЕГО шага (реальный класс бага, отловленный на этапе проектирования,
// не постфактум).

'use client'

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { showAnswerMeme, cancelPendingRightMeme } from '@/components/answer-meme-burst'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { QuestionType } from './page'
import {
    DiagramBlock,
    pickWalkthroughNextLabel, pickWalkthroughWrongLabel, pickWrongTryPhrase, CORRECT_FEEDBACK_PHRASES,
    ACTIVE_COLOR, WRONG_COLOR, CORRECT_COLOR, ATTENTION_COLOR,
    walkthroughButtonClass, walkthroughButtonStyle, LocalAnswerConfetti,
    BlinkingExclaim, SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    AdminSceneMap, MAP_INTRO_COLOR, MAP_PRACTICE_COLOR, type AdminMapEntry,
    isFieryMilestoneTrial, FieryMiguel,
    useWalkthroughCombo,
    RememberPlate, FieryFeedbackBanner } from '@/components/geometry/WalkthroughLog'
import { Typewriter, withBreaks } from '@/components/geometry/Typewriter'
import { FlightLayer, useFlights } from '@/components/geometry/given-panel'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { TrialDifficulty, type DifficultyLevel, FlyingDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import Lottie from '@/components/lottie-player'

// lottie-react трогает document на импорте — без ssr:false падает на
// сервере (та же SSR-ловушка, что уже чинили у TrainerMascot/
// question-bubble/type-hot.tsx, см. CLAUDE.md).
// Lottie грузится через общую обёртку (JSON — по URL, не в бандле)

const SCENE_TRANSITION_PAUSE_MS = 1000

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
}

// Степень/показатель (то, что мы ищем — "вот ключевой термин этого
// урока") — фиолетовый, роль уже закреплена в палитре ggege за "вот что
// мы сейчас ищем" — единственный акцент в мосте "2³=8 → log₂8=3" (по
// прямой просьбе пользователя стикером теперь выделяется ТОЛЬКО степень,
// не основание/аргумент). Невалидные значения — WRONG_COLOR (красный,
// единая feedback-семантика проекта, не новый цвет).
const RESULT_COLOR = GGEGE_PALETTE.purple.button

// ===== Общие строительные блоки (HTML+CSS, без KaTeX — та же причина,
// что и в LOGWALK: короткая целочисленная запись не требует формульного
// рендера, а HTML избавляет от KaTeX-сегментирования). =====

const Sticker = ({ value, color, small = false }: { value: React.ReactNode; color: string; small?: boolean }) => (
    <motion.span
        initial={{ scale: 2.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 15 }}
        className={cn(
            'inline-flex items-center justify-center rounded-lg border-2 font-extrabold align-middle',
            // leading-none ПОСЛЕ text-[...] — иначе tailwind-merge тихо
            // вырезает leading-none (см. тот же баг, найденный и описанный
            // в type-logwalk.tsx).
            small ? 'px-1 text-[0.6em]' : 'px-1.5 py-0.5',
            'leading-none',
        )}
        style={{ borderColor: color, backgroundColor: hexToRgba(color, 0.18), color }}
    >
        {value}
    </motion.span>
)

const Plain = ({ children }: { children: React.ReactNode }) => (
    <span className="text-[#F2F7FB]">{children}</span>
)

const FormulaRow = ({ children }: { children: React.ReactNode }) => (
    <div className="w-full flex items-center justify-center flex-wrap gap-x-2 gap-y-2 text-2xl md:text-3xl font-extrabold py-1">
        {children}
    </div>
)

// "logₐ(x)" — база — subscript, аргумент — обычный размер. Оба принимают
// готовый ReactNode (Plain или Sticker) — компонент не решает сам, как
// красить, только раскладывает.
const LogExpr = ({ base, arg, tail }: { base: React.ReactNode; arg: React.ReactNode; tail?: React.ReactNode }) => (
    <span className="inline-flex items-baseline whitespace-nowrap">
        <Plain>log</Plain>
        <sub className="ml-0.5">{base}</sub>
        <span className="ml-1">{arg}</span>
        {tail}
    </span>
)

const PowerExpr = ({ base, exp }: { base: React.ReactNode; exp: React.ReactNode }) => (
    <span className="inline-flex items-baseline whitespace-nowrap">
        {base}
        <sup className="ml-0.5">{exp}</sup>
    </span>
)

// Пауза между битами сцены — тот же ≥800мс стандарт, что и везде в
// проекте для разборов по шагам (см. CLAUDE.md, "Управление шагами").
const DEFINE_PAUSE_MS = 900
// Сцена определения: "Тогда log₂8=3" → фраза-объяснение (на «возвести 2» в
// строке логарифма горит только двойка, на «получить 8» — только восьмёрка)
// → из этой строки числа по очереди слетают вниз и складываются в "2³=8"
// (улетевшие наверху остаются бледными). Только потом кнопка.
type DefFocus = '2' | '8' | null

// Кусок строки логарифма: бледный, если в фокусе другая цифра или число уже
// улетело вниз (pale); цифра в фокусе подрастает.
const Dim = ({ focus, k, pale, children }: { focus: DefFocus; k?: '2' | '8'; pale?: boolean; children: React.ReactNode }) => (
    <span
        className={cn('transition-[opacity,transform] duration-300', k && 'inline-block')}
        style={{ opacity: focus && focus !== k ? 0.18 : pale ? 0.25 : 1, transform: k && focus === k ? 'scale(1.3)' : undefined }}
    >
        {children}
    </span>
)

const FOCUS_HOLD_MS = 1800

// Фраза печатается по кускам: «степень» встаёт стикером сразу, как дошли до
// неё; потом подсветка двойки держится, пока печатается конец, и переходит на 8.
const DegreeSentence = ({ onFocus, onDone }: { onFocus: (f: DefFocus) => void; onDone: () => void }) => {
    // 0 начало, 1 стикер, 2 «…возвести 2», 3 горит 2, 4 «…получить 8», 5 горит 8, 6 всё яркое
    const [part, setPart] = useState(0)
    useEffect(() => {
        const next = () => setPart(part + 1)
        let t: ReturnType<typeof setTimeout> | undefined
        if (part === 1) t = setTimeout(next, 700)
        if (part === 3) { onFocus('2'); t = setTimeout(next, 1200) }
        if (part === 5) {
            const on = setTimeout(() => onFocus('8'), 400)
            t = setTimeout(() => { onFocus(null); next() }, 400 + FOCUS_HOLD_MS)
            return () => { clearTimeout(on); clearTimeout(t) }
        }
        if (part === 6) t = setTimeout(onDone, DEFINE_PAUSE_MS)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [part])

    return (
        <div className="w-full text-base md:text-lg text-[#F2F7FB]">
            {part === 0 ? (
                <Typewriter text="То есть логарифм показывает степень" onDone={() => setPart(1)} />
            ) : (
                <>То есть логарифм показывает <Sticker value="степень" color={RESULT_COLOR} /></>
            )}
            {part === 2 && <Typewriter text=", в которую надо возвести 2," onDone={() => setTimeout(() => setPart(3), 300)} />}
            {part >= 3 && ', в которую надо возвести 2,'}
            {part === 4 && <Typewriter text=" чтобы получить 8." onDone={() => setPart(5)} />}
            {part >= 5 && ' чтобы получить 8.'}
        </div>
    )
}

// Число слетает на своё место тем же полётом, что в «Дано» (урок 536): белая
// копия летит по дуге поверх всего, растёт по пути и на месте встаёт с баунсом.
// Оригинал наверху бледнеет (это делает родитель), чтобы было видно, откуда улетело.
const FLY_MS = 1100
const FLIGHT_FONT_PX = 17 // размер числа в FlightLayer при scale 1

const FlyFrom = ({ containerRef, fromMarker, onLand, text, landedContent }: {
    containerRef: React.RefObject<HTMLDivElement | null>; fromMarker: string; onLand: () => void; text: string; landedContent?: React.ReactNode
}) => {
    const { ref, flights, fly } = useFlights()
    const textRef = useRef<HTMLSpanElement>(null)
    const [landed, setLanded] = useState(false)
    const started = useRef(false)
    useEffect(() => {
        const src = containerRef.current?.querySelector<HTMLElement>(`[data-marker="${fromMarker}"]`)
        const dst = textRef.current
        if (started.current || !src || !dst) return
        started.current = true
        fly(src.getBoundingClientRect(), dst.getBoundingClientRect(), text, {
            scale: parseFloat(getComputedStyle(dst).fontSize) / FLIGHT_FONT_PX,
            ms: FLY_MS,
            onArrive: () => { setLanded(true); onLand() },
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <span ref={ref as React.RefObject<HTMLSpanElement>} className="relative inline-block">
            {landed ? (
                <motion.span ref={textRef} className="inline-block" initial={{ scale: 1.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}>{landedContent ?? text}</motion.span>
            ) : (
                <span ref={textRef} className="inline-block invisible">{text}</span>
            )}
            <FlightLayer flights={flights} />
        </span>
    )
}

// Степень, собранная из логарифма: основание → показатель → "=" → число.
// from — data-marker`ы, откуда что летит; expLanded — что показать на месте показателя.
const PowerFromLog = ({ containerRef, from, base, exp, result, expLanded, onStep, onDone }: {
    containerRef: React.RefObject<HTMLDivElement | null>; from: { base: string; exp: string; result: string }
    base: string; exp: string; result: string; expLanded?: React.ReactNode
    onStep: (n: number) => void; onDone: () => void
}) => {
    // 1 летит основание, 2 — показатель, 3 пишем "=", 4 летит число
    const [n, setN] = useState(1)
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
    const later = (fn: () => void, ms = 400) => { timer.current = setTimeout(fn, ms) }
    useEffect(() => {
        onStep(n)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    useEffect(() => {
        if (n !== 3) return
        const t = setTimeout(() => setN(4), 700)
        return () => clearTimeout(t)
    }, [n])

    return (
        <div className="w-full flex items-center justify-center gap-x-2 text-4xl font-extrabold text-[#F2F7FB] pt-5 pb-1">
            <span className="inline-flex items-start">
                <FlyFrom containerRef={containerRef} fromMarker={from.base} onLand={() => later(() => setN((v) => Math.max(v, 2)))} text={base} />
                <span className="relative -top-3 ml-0.5 text-[0.7em] leading-none">
                    {n >= 2
                        ? <FlyFrom containerRef={containerRef} fromMarker={from.exp} onLand={() => later(() => setN((v) => Math.max(v, 3)))} text={exp} landedContent={expLanded} />
                        : <span className="invisible">{exp}</span>}
                </span>
            </span>
            <motion.span
                className="inline-block"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={n >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 16 }}
            >
                =
            </motion.span>
            {n >= 4
                ? <FlyFrom containerRef={containerRef} fromMarker={from.result} onLand={() => later(onDone, 600)} text={result} />
                : <span className="invisible">{result}</span>}
        </div>
    )
}

// Бледная прямая пунктирная стрелка «откуда пришло число»: от тройки в степени наверху
// к той же тройке в строке. Статичный; точки меряются по самим цифрам и
// пересчитываются при смене размеров, поэтому держится на любом экране.
const DashTrail = ({ rootRef, fromMarker, toMarker }: { rootRef: React.RefObject<HTMLDivElement | null>; fromMarker: string; toMarker: string }) => {
    const [shape, setShape] = useState<{ line: string; head: string } | null>(null)
    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        const measure = () => {
            const a = root.querySelector(`[data-marker="${fromMarker}"]`)?.getBoundingClientRect()
            const b = root.querySelector(`[data-marker="${toMarker}"]`)?.getBoundingClientRect()
            if (!a || !b) return
            const box = root.getBoundingClientRect()
            const x1 = a.right - box.left, y1 = a.bottom - box.top + 2
            const x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top - 4
            const len = Math.hypot(x2 - x1, y2 - y1)
            if (len < 30) return
            const ux = (x2 - x1) / len, uy = (y2 - y1) / len
            const wing = (side: number) => `${(x2 - ux * 10 - uy * 6 * side).toFixed(1)} ${(y2 - uy * 10 + ux * 6 * side).toFixed(1)}`
            setShape({ line: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, head: `M ${wing(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${wing(-1)}` })
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(root)
        return () => observer.disconnect()
    }, [rootRef, fromMarker, toMarker])
    if (!shape) return null
    return (
        <motion.svg
            aria-hidden className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} transition={{ duration: 0.4 }}
            fill="none" stroke={RESULT_COLOR} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
        >
            <path d={shape.line} strokeDasharray="4 8" />
            <path d={shape.head} />
        </motion.svg>
    )
}

// Пауза после ответа: ученик читает похвалу, и только потом идёт «Тогда…»
const PRAISE_PAUSE_MS = 1800
// куски строки «Тогда log₂8=» появляются по очереди
const Appear = ({ i, children }: { i: number; children: React.ReactNode }) => (
    <motion.span className="inline-block" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.45, duration: 0.3 }}>
        {children}
    </motion.span>
)

// sourceRef — вся первая сцена (тройка слетает из «2³=8» наверху); onWait отдаёт
// наружу «продолжить» для кнопки «Ух ты!» внизу (null — кнопки нет).
const DefinitionSequence = ({ sourceRef, onTake, onTrail, onWait, onSettled }: {
    sourceRef: React.RefObject<HTMLDivElement | null>; onTake: (taken: boolean) => void; onTrail: (shown: boolean) => void; onWait: (resume: (() => void) | null) => void; onSettled?: () => void
}) => {
    // 0 похвала, 1 пишем «Тогда log₂8=», 2 летит тройка, 3 ждём «Ух ты!», 4 фраза, 5 собираем 2³=8
    const [phase, setPhase] = useState(0)
    const [focus, setFocus] = useState<DefFocus>(null)
    const [flown, setFlown] = useState(0) // сколько шагов сборки 2³=8 уже началось
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (phase !== 0 && phase !== 1) return
        const t = setTimeout(() => setPhase(phase + 1), phase === 0 ? PRAISE_PAUSE_MS : 2300)
        return () => clearTimeout(t)
    }, [phase])

    // «повторить»/переход по карте посреди ожидания — кнопку убираем
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => () => { onWait(null); onTake(false); onTrail(false) }, [])
    // тройка улетела из «2³=8» наверху — там она остаётся бледной
    useEffect(() => {
        if (phase >= 2) onTake(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase])

    // Сцена растёт через несколько внутренних фаз, пока внешний
    // useSceneFocus скроллит только на вход в шаг и на самый конец —
    // тот же локальный докскролл на каждую фазу, что уже чинил ту же
    // проблему в FluxScene (FARADAYWALK).
    useEffect(() => {
        containerRef.current?.scrollIntoView({ behavior: 'auto', block: 'nearest' })
    }, [phase])

    // тройка долетела — пауза и кнопка
    const landed = useRef<ReturnType<typeof setTimeout> | null>(null)
    useEffect(() => () => { if (landed.current) clearTimeout(landed.current) }, [])
    const handleThreeLanded = () => {
        if (landed.current) return
        landed.current = setTimeout(() => {
            onTrail(true)
            setPhase(3)
            onWait(() => { onWait(null); setPhase(4) })
        }, 600)
    }

    return (
        <div ref={containerRef} className="relative w-full flex flex-col items-center gap-5 py-2">
            {phase >= 1 && (
                <FormulaRow>
                    <Dim focus={focus}><Appear i={0}><Plain>Тогда</Plain></Appear></Dim>
                    <span className="inline-flex items-baseline whitespace-nowrap">
                        <Dim focus={focus}><Appear i={1}><Plain>log</Plain></Appear></Dim>
                        <sub className="ml-0.5"><Dim focus={focus} k="2" pale={flown >= 1}><Appear i={2}><span data-marker="base2"><Plain>2</Plain></span></Appear></Dim></sub>
                        <span className="ml-1"><Dim focus={focus} k="8" pale={flown >= 4}><Appear i={2}><span data-marker="arg8" className="inline-block"><Plain>8</Plain></span></Appear></Dim></span>
                        <Dim focus={focus}><Appear i={3}><Plain>=</Plain></Appear></Dim>
                        <Dim focus={focus} pale={flown >= 2}>
                            <span data-marker="result3" className="inline-flex items-baseline ml-1">
                                {phase >= 2
                                    ? <FlyFrom containerRef={sourceRef} fromMarker="topexp3" onLand={handleThreeLanded} text="3" />
                                    : <span className="invisible">3</span>}
                            </span>
                        </Dim>
                    </span>
                </FormulaRow>
            )}
            {phase >= 4 && <DegreeSentence onFocus={setFocus} onDone={() => setPhase(5)} />}
            {phase >= 5 && <PowerFromLog containerRef={containerRef} from={{ base: 'base2', exp: 'result3', result: 'arg8' }} base="2" exp="3" result="8" onStep={setFlown} onDone={() => onSettled?.()} />}
        </div>
    )
}

// Показывает выбранное число цветом по итогу проверки — тот же приём,
// что и в LOGWALK (выбор подставляется в формулу и красится сразу).
const PickedValue = ({ value, isCorrect }: { value: number; isCorrect: boolean }) => (
    <motion.span
        key={value}
        initial={{ scale: 2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 15 }}
        style={{ color: isCorrect ? CORRECT_COLOR : WRONG_COLOR }}
    >
        {value}
    </motion.span>
)

const QuestionMark = () => <span style={{ color: ACTIVE_COLOR }} className="font-black">?</span>

// Режим "пробуй, пока не угадаешь" (та же механика, что и у LOGCOMBOWALK) —
// неверно нажатые варианты красятся красным и блокируются, остальные
// остаются кликабельны.
const OptionButton = ({
    value, onClick, disabled, state = 'idle',
}: { value: number; onClick?: () => void; disabled?: boolean; state?: 'idle' | 'wrong' }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
            'min-w-[64px] py-3 px-4 rounded-xl border-2 text-lg md:text-xl font-bold transition-colors',
            state === 'wrong'
                ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]'
                : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]',
        )}
    >
        {value}
    </button>
)

// Персистентное сообщение под вариантами — та же строка, что и в
// LOGCOMBOWALK: по умолчанию нейтральная подсказка, после первого
// неверного клика — красный баннер со случайной зумерской фразой,
// остаётся на экране (не гаснет само) до следующего клика.
const OptionsHint = ({ wrongFlash }: { wrongFlash: string | null }) => (
    wrongFlash ? (
        <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold w-full justify-center bg-[#DC605B22] text-[#DC605B]">
            <X className="w-5 h-5" /> {wrongFlash}
        </div>
    ) : (
        null
    )
)

// Похвала за верный ответ — детерминированно из seed (не Math.random()
// прямо в рендере, см. тот же приём в type-sinwalk.tsx/type-logwalk.tsx).
// fiery — только для финальной тренировки ("Бывает ли такой логарифм?",
// см. вызов ниже с isFieryMilestoneTrial) и только когда ответ верный —
// крупнее по высоте, слева зацикленный (loop, без остановки) Lottie-
// ролик из тех же 7 файлов, что и в остальных 8 walkthrough-разборах (см.
// FieryFeedbackBanner в WalkthroughLog.tsx) — тут не переиспользован
// напрямую, т.к. у LOGDEFWALK уже своя локальная Lottie-инфраструктура
// (см. paperPolice/Lottie выше) и своя форма feedback-баннера (correct/
// correctText вместо детей).
const FeedbackBanner = ({ correct, correctText = '', seed }: { correct: boolean; correctText?: string; seed: number; fiery?: boolean }) => {
    const text = correct ? CORRECT_FEEDBACK_PHRASES[Math.abs(seed) % CORRECT_FEEDBACK_PHRASES.length] : correctText
    if (correct) return <FieryFeedbackBanner>{text}</FieryFeedbackBanner>
    return (
        <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold w-full justify-center bg-[#DC605B22] text-[#DC605B]">
            {text}
        </div>
    )
}

const QuizCounter = ({ n, total }: { n: number; total: number }) => (
    <TrialCounter n={n} total={total} className="self-start" />
)

// Пауза, пока только что написанное слово «встаёт» стикером
const STICKER_PAUSE_MS = 600

// Строка с одним стикером внутри. Слово становится стикером СРАЗУ, как только
// дописано, и лишь потом печатается продолжение (правило из CLAUDE.md).
const TypedLineWithSticker = ({
    before, stickerContent, plainTextForTyping, stickerColor, after = '', onSettled,
}: {
    before: string; stickerContent: React.ReactNode; plainTextForTyping: string; stickerColor: string; after?: string; onSettled?: () => void
}) => {
    // 0 печатаем до слова, 1 стикер, 2 печатаем дальше, 3 готово
    const [part, setPart] = useState(0)
    useEffect(() => {
        if (part !== 1 && part !== 3) return
        const t = setTimeout(() => (part === 1 ? setPart(after ? 2 : 3) : onSettled?.()), part === 1 ? STICKER_PAUSE_MS : 450)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [part])
    return (
        <div className="w-full text-base md:text-lg text-[#F2F7FB]">
            {part === 0 ? (
                <Typewriter text={`${before}${plainTextForTyping}`} onDone={() => setPart(1)} />
            ) : (
                <>
                    {withBreaks(before)}
                    <Sticker value={stickerContent} color={stickerColor} />
                </>
            )}
            {part === 2 && <Typewriter text={after} onDone={() => setPart(3)} />}
            {part === 3 && withBreaks(after)}
        </div>
    )
}

// Баннер "ВНИМАААААНИЕ!" (был "ЗАПОМНИ!", заменён по прямой просьбе
// пользователя) — привлекает внимание к правилам ОДЗ логарифма. По
// уточнению пользователя — Lottie "полицейский с бумагой" (public/Lottie/
// stepByStep/paperPolice.json) теперь рисуется КРУПНО отдельно (не внутри
// самой плашки-кнопки, как раньше), а справа от него — сама плашка с
// текстом "ВНИМАААААНИЕ!" (тот же оранжевый ATTENTION_COLOR и мигающий
// "!"/BlinkingExclaim, что уже используются в разборах для "смотри сюда/
// важно") — тот же пропорции Lottie, что уже задействованы в
// TrainerMascot.tsx (w-16 h-16 md:w-20 md:h-20) для "персонаж + текст
// справа".
const RememberBanner = () => <RememberPlate title="ВНИМАААААНИЕ!" />

// «ЗАПОМНИ!!!!!»: буквы и пять восклицательных знаков печатаются по одному
const BangTitle = () => (
    <span aria-label="ЗАПОМНИ!!!!!">
        {[...'ЗАПОМНИ!!!!!'].map((ch, i) => (
            <motion.span
                key={i} aria-hidden className="inline-block"
                initial={{ opacity: 0, scale: ch === '!' ? 2.4 : 1 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i < 7 ? i * 0.07 : 0.6 + (i - 7) * 0.2, duration: 0.18 }}
            >
                {ch}
            </motion.span>
        ))}
    </span>
)

// Печатаемая строка ЗАПОМНИ/ВНИМАНИЕ-баннера с ДВУМЯ красными акцентами —
// слово "нельзя" И ключевая фраза дальше — ОБА красными боксовыми
// СТИКЕРАМИ (та же рамка, что и у числовых стикеров), не текстовыделителем.
// Раньше фраза шла через HighlightWord ("выезжающая" подложка) — по
// прямой просьбе пользователя (2026-09-18, "надо не текстовыделителем, а
// красным стикером, чтобы всё было в одном стиле") переведена на Sticker,
// единый визуальный язык с "нельзя".
const TypedForbidLine = ({
    before, stickerWord, between, phrase, after = '.', color, onSettled,
}: {
    before: string; stickerWord: string; between: string; phrase: string; after?: string; color: string; onSettled?: () => void
}) => {
    // каждое выделенное слово становится стикером сразу, как дописано:
    // 0 до «нельзя», 1 стикер, 2 до фразы, 3 стикер, 4 готово
    const [part, setPart] = useState(0)
    useEffect(() => {
        if (part !== 1 && part !== 3 && part !== 4) return
        const t = setTimeout(() => (part === 4 ? onSettled?.() : setPart(part + 1)), part === 4 ? 450 : STICKER_PAUSE_MS)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [part])
    return (
        <div className="w-full text-base md:text-lg text-[#F2F7FB]">
            {part === 0 ? (
                <Typewriter text={`${before}${stickerWord}`} onDone={() => setPart(1)} />
            ) : (
                <>
                    {withBreaks(before)}
                    <Sticker value={stickerWord} color={color} />
                </>
            )}
            {part === 2 && <Typewriter text={`${between}${phrase}`} onDone={() => setPart(3)} />}
            {part >= 3 && (
                <>
                    {withBreaks(between)}
                    <Sticker value={phrase} color={color} />
                    {withBreaks(after)}
                </>
            )}
        </div>
    )
}

// ===== Мини-викторины 0-4 (см. QUIZ_STEP_DEFS) =====

type LogQuizDef = { base: number; arg: number; correct: number; options: number[] }

const DEFINE_OPTIONS = [6, 8, 9, 16]
const DEFINE_CORRECT = 8

const LOG_QUIZZES: LogQuizDef[] = [
    { base: 5, arg: 25, correct: 2, options: [2, 5, 10, 25] },
    { base: 6, arg: 36, correct: 2, options: [2, 6, 12, 36] },
    { base: 10, arg: 1000, correct: 3, options: [3, 10, 100, 1000] },
    { base: 2, arg: 16, correct: 4, options: [2, 4, 8, 16] },
]

// Индексы шагов: 0 — определение (2³=?), 1-4 — LOG_QUIZZES[0..3],
// 5 — ЗАПОМНИ (отрицательные числа), 6 — ЗАПОМНИ (основание 1).
const TOTAL_INTRO_STEPS = 7

// Задание «1 из 4»: log₅25=? → «другими словами…» → 5, «?» и 25 слетают в
// «5^? = 25» → только потом варианты (children). Ответ встаёт в степень, а
// оттуда улетает в «?» наверху (в степени остаётся бледным).
const FirstQuizBuild = ({ def, answer, onLanded, children }: { def: LogQuizDef; answer: number | null; onLanded: (landed: boolean) => void; children: React.ReactNode }) => {
    // 0 формула и фраза, 1 летят числа, 2 можно отвечать
    const [phase, setPhase] = useState(0)
    const [flown, setFlown] = useState(0)
    const [up, setUp] = useState(0) // ответ из степени: 0 стоит, 1 летит наверх, 2 прилетел
    const containerRef = useRef<HTMLDivElement>(null)
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
    useEffect(() => {
        if (phase > 0) containerRef.current?.scrollIntoView({ behavior: 'auto', block: 'nearest' })
    }, [phase])
    // ответил — даём увидеть число в степени, и оно летит наверх
    useEffect(() => {
        if (phase !== 2 || answer === null) return
        const t = setTimeout(() => setUp(1), 900)
        return () => clearTimeout(t)
    }, [phase, answer])
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => () => onLanded(false), [])
    // пока не ответили, улетевшее наверху бледное
    const pale = (from: number) => ({ opacity: answer === null && flown >= from ? 0.25 : 1 })
    const fade = 'inline-block transition-opacity duration-300'

    return (
        <div ref={containerRef} className="w-full flex flex-col items-center gap-4">
            <DiagramBlock>
                <FormulaRow>
                    <LogExpr
                        base={<span data-marker="q-base" className={fade} style={pale(1)}><Plain>{def.base}</Plain></span>}
                        arg={<span data-marker="q-arg" className={fade} style={pale(4)}><Plain>{def.arg}</Plain></span>}
                        tail={<><Plain>=</Plain><span data-marker="q-ask" className={fade} style={pale(2)}>{up === 0 || answer === null
                            ? <QuestionMark />
                            : <FlyFrom containerRef={containerRef} fromMarker="q-up" text={String(answer)}
                                landedContent={<PickedValue value={answer} isCorrect={answer === def.correct} />}
                                onLand={() => { setUp(2); onLanded(true) }} />}</span></>}
                    />
                </FormulaRow>
            </DiagramBlock>
            <TypedLineWithSticker
                before="Другими словами — в какую "
                stickerContent="степень"
                plainTextForTyping="степень"
                stickerColor={RESULT_COLOR}
                after={` надо возвести ${def.base}, чтобы получилось ${def.arg}?`}
                onSettled={() => { timer.current = setTimeout(() => setPhase(1), 600) }}
            />
            {phase >= 1 && (
                <PowerFromLog
                    containerRef={containerRef} from={{ base: 'q-base', exp: 'q-ask', result: 'q-arg' }}
                    base={String(def.base)} exp="?" result={String(def.arg)}
                    expLanded={answer === null
                        ? <span className="inline-flex items-center justify-center min-w-[1.3em] px-1 py-0.5 rounded-md border-2 border-dashed leading-none" style={{ borderColor: RESULT_COLOR }}><span className="animate-slot-label">?</span></span>
                        : <motion.span data-marker="q-up" className="inline-block" style={{ color: CORRECT_COLOR }} initial={{ scale: 2 }} animate={{ scale: 1, opacity: up >= 1 ? 0.25 : 1 }}>{answer}</motion.span>}
                    onStep={setFlown} onDone={() => setPhase(2)}
                />
            )}
            {phase >= 2 && children}
        </div>
    )
}

// ===== Финальная викторина "бывает ли такой логарифм?" — 6 ФИКСИРОВАННЫХ
// примеров (не случайная генерация — пользователь дал точный список),
// БЕЗ стикеров вообще (по прямой просьбе — не подсказывать цветом). =====

type ExistItem = { base: number; arg: number; correct: boolean; level: DifficultyLevel }
const EXIST_ITEMS: ExistItem[] = [
    { base: -3, arg: 27, correct: false, level: 2 },
    { base: 3, arg: 81, correct: true, level: 1 },
    { base: 1, arg: 4, correct: false, level: 2 },
    { base: 24, arg: 576, correct: true, level: 3 },
    { base: 10, arg: -100, correct: false, level: 1 },
    { base: 4, arg: 1, correct: true, level: 2 },
]

// Вопрос-десерт: любой ответ верный
const DESSERT_QUESTION = 'Учитель спросил log₂8. Твоя реакция?'
const DESSERT_OPTIONS = ['Спокойно говорю: «Три»', 'Ищу, куда слетела тройка', 'Смотрю на учителя как на степень']

const YesNoButton = ({
    label, onClick, disabled, state,
}: {
    label: string; onClick?: () => void; disabled?: boolean; state: 'idle' | 'correct' | 'wrong'
}) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
            'min-w-[100px] py-3 px-6 rounded-xl border-2 text-lg md:text-xl font-bold transition-colors',
            state === 'correct' && 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]',
            state === 'wrong' && 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]',
            state === 'idle' && 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]',
        )}
    >
        {label}
    </button>
)

// Сцена «ВНИМАНИЕ»: сначала плашка, через полсекунды справа стикер (это делает RememberPlate), потом всё строго по очереди:
// вводная строка → пауза → пример → пауза → справа «прилетает» штамп «нельзя» → следующий пример … → пауза 1 с → кнопка.
type ForbidRow = { pre?: string; base: React.ReactNode; arg: React.ReactNode; stamp: string }
const Stamp = ({ text }: { text: string }) => (
    <motion.span className="inline-block" initial={{ x: 90, rotate: 14, scale: 1.7, opacity: 0 }} animate={{ x: 0, rotate: -5, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 16 }}>
        <Sticker value={text} color={WRONG_COLOR} small />
    </motion.span>
)
const ForbidScene = ({ intro, rows, onSettled, remember = false }: {
    remember?: boolean
    intro: { before: string; stickerWord: string; between: string; phrase: string }
    rows: ForbidRow[]
    onSettled: () => void
}) => {
    // этапы: 0 плашка, 1 вводная строка, дальше для каждой строки: [пояснение], пример, штамп
    const idx: { pre: number | null; row: number; stamp: number }[] = []
    let n = 2
    rows.forEach((r) => { idx.push({ pre: r.pre ? n++ : null, row: n++, stamp: n++ }) })
    const last = n - 1
    const [stage, setStage] = useState(0)
    const advance = (from: number, ms: number) => setTimeout(() => setStage((s) => (s === from ? s + 1 : s)), ms)
    useEffect(() => {
        if (stage === 0) { const t = advance(0, remember ? 2400 : 1700); return () => clearTimeout(t) }
        if (stage === last) { const t = setTimeout(onSettled, 1000); return () => clearTimeout(t) }
        const isRow = idx.some((x) => x.row === stage)
        const isStamp = idx.some((x) => x.stamp === stage)
        if (isRow) { const t = advance(stage, 900); return () => clearTimeout(t) }
        if (isStamp) { const t = advance(stage, 1100); return () => clearTimeout(t) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stage])
    return (
        <>
            <DiagramBlock>{remember ? <RememberPlate title={<BangTitle />} stickerDelayMs={1700} /> : <RememberBanner />}</DiagramBlock>
            {stage >= 1 && (
                <TypedForbidLine {...intro} color={WRONG_COLOR} onSettled={() => { advance(1, 900) }} />
            )}
            {stage >= 2 && (
                <div className="w-full flex flex-col items-center gap-3">
                    {rows.map((r, i) => (
                        <Fragment key={i}>
                            {idx[i].pre !== null && stage >= idx[i].pre! && (
                                <div className="w-full text-base md:text-lg text-[#F2F7FB]">
                                    <Typewriter text={r.pre!} onDone={() => { advance(idx[i].pre!, 800) }} />
                                </div>
                            )}
                            {stage >= idx[i].row && (
                                <FormulaRow>
                                    <motion.span className="inline-block" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                                        <LogExpr base={r.base} arg={r.arg} />
                                    </motion.span>
                                    {stage >= idx[i].stamp && <Stamp text={r.stamp} />}
                                </FormulaRow>
                            )}
                        </Fragment>
                    ))}
                </div>
            )}
        </>
    )
}

export const TypeLogDefWalk = ({ onAnswer, onComplete, isAdmin = false }: Props & { isAdmin?: boolean }) => {
    const [phase, setPhase] = useState<'intro' | 'existence' | 'dessert'>('intro')
    const [hadMistake, setHadMistake] = useState(false)

    const [step, setStep] = useState(0)
    const [startStep, setStartStep] = useState(0) // админская карта: с какого шага показывать сцены
    const [stepReady, setStepReady] = useState(false)
    const [advancing, setAdvancing] = useState(false)

    // Ответы квизов 0-4 — ПО ИНДЕКСУ ШАГА, не общее состояние (см.
    // комментарий в начале файла про накопительный лог). Значение
    // попадает сюда ТОЛЬКО когда оно верное (см. handleQuizPick) — режим
    // "пробуй, пока не угадаешь", та же механика, что и у LOGCOMBOWALK.
    const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>(Array(5).fill(null))
    // Неверно нажатые варианты ТЕКУЩЕГО (единственного активного на данный
    // момент — шаги 0-4 линейны) квиза + персистентное сообщение под
    // вариантами — сбрасываются при переходе на следующий шаг/откате назад.
    const [quizWrongTried, setQuizWrongTried] = useState<number[]>([])
    const [quizWrongFlash, setQuizWrongFlash] = useState<string | null>(null)
    // молнии «КОМБО»: задания подряд с первой попытки (вводное «2³=?» не считаем)
    const registerCombo = useWalkthroughCombo()

    // первая сцена: ждём «Ух ты!» (колбэк «продолжить»)
    const [defResume, setDefResume] = useState<(() => void) | null>(null)
    const onDefWait = useCallback((resume: (() => void) | null) => setDefResume(() => resume), [])
    const step0Ref = useRef<HTMLDivElement>(null)
    // задание «1 из 4»: похвала ждёт, пока ответ долетит наверх
    const [firstLanded, setFirstLanded] = useState(false)
    const [topTaken, setTopTaken] = useState(false) // тройка из «2³=8» улетела вниз
    const [trail, setTrail] = useState(false) // пунктир от неё к строке логарифма

    const [dessertPick, setDessertPick] = useState<number | null>(null)
    const pickDessert = (i: number) => {
        if (dessertPick !== null) return
        setDessertPick(i)
        showAnswerMeme(true)
        setConfettiFor('dessert')
    }
    const finish = () => {
        const isFullyCorrect = !hadMistake
        onComplete(isFullyCorrect)
        onAnswer(isFullyCorrect ? 'right' : 'wrong')
    }

    const [existIndex, setExistIndex] = useState(0)
    const [existAnswers, setExistAnswers] = useState<(boolean | null)[]>(Array(EXIST_ITEMS.length).fill(null))
    const [existChecked, setExistChecked] = useState(false)

    // Конфетти на "локальный" верный ответ — ОДНО общее состояние с
    // ключом момента, а не постоянное "answer===correct" на каждый шаг:
    // накопительный лог держит ВСЕ прошлые шаги на экране одновременно,
    // и если условие рендера конфетти навсегда остаётся true после
    // правильного ответа, все прошлые бёрсты остаются смонтированными
    // разом — реальный баг, пойманный живьём (экран засыпан конфетти со
    // всех 4 практических квизов сразу, как только доходишь до 5-го
    // шага). Автоочистка по таймеру — конфетти играет один раз и
    // пропадает, как и у остальных "локальных ответов" в проекте.
    const [confettiFor, setConfettiFor] = useState<string | null>(null)
    useEffect(() => {
        if (!confettiFor) return
        const t = setTimeout(() => setConfettiFor(null), 2200)
        return () => clearTimeout(t)
    }, [confettiFor])

    const handleQuizPick = (stepIdx: number, value: number, correct: number) => {
        if (quizAnswers[stepIdx] !== null) return
        if (quizWrongTried.includes(value)) return
        if (value !== correct) {
            playSound(WRONG_ANSWER_SOUND)
            setHadMistake(true)
            showAnswerMeme(false)
            setQuizWrongTried((prev) => [...prev, value])
            setQuizWrongFlash(pickWrongTryPhrase())
            return
        }
        if (stepIdx !== 0) registerCombo(quizWrongTried.length === 0)
        if (stepIdx !== 1) showAnswerMeme(true)
        const next = [...quizAnswers]
        next[stepIdx] = value
        setQuizAnswers(next)
        if (stepIdx !== 1) setConfettiFor(`step-${stepIdx}`)
        setQuizWrongTried([])
        setQuizWrongFlash(null)
        // Шаги 0 и 1 не открывают "Дальше" сразу — сначала должна
        // допечататься реплика-раскрытие определения (см. её onSettled).
        if (stepIdx > 1) setStepReady(true)
    }

    const handleFirstLanded = useCallback((landed: boolean) => {
        setFirstLanded(landed)
        if (!landed) return
        showAnswerMeme(true)
        setConfettiFor('step-1')
        setStepReady(true)
    }, [])

    const handleExistPick = (guess: boolean) => {
        if (existChecked) return
        const next = [...existAnswers]
        next[existIndex] = guess
        setExistAnswers(next)
        setExistChecked(true)
        registerCombo(guess === EXIST_ITEMS[existIndex].correct)
        if (guess !== EXIST_ITEMS[existIndex].correct) {
            playSound(WRONG_ANSWER_SOUND)
            setHadMistake(true)
            showAnswerMeme(false)
            setExistNextLabel(pickWalkthroughWrongLabel('Дальше'))
        } else {
            showAnswerMeme(true)
            setConfettiFor(`exist-${existIndex}`)
            setExistNextLabel(pickWalkthroughNextLabel('Дальше'))
        }
    }

    const handleIntroNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            if (step + 1 >= TOTAL_INTRO_STEPS) {
                setPhase('existence')
            } else {
                setStep((s) => s + 1)
                setStepReady(false)
            }
            setQuizWrongTried([])
            setQuizWrongFlash(null)
            setAdvancing(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    const handleExistNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            const isLast = existIndex + 1 >= EXIST_ITEMS.length
            if (isLast) {
                setAdvancing(false)
                setPhase('dessert')
                return
            }
            setExistIndex((i) => i + 1)
            setExistChecked(false)
            setAdvancing(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    // existNextLabel выставляется ПРЯМО в handleExistPick (не эффектом на
    // existIndex) — её тон зависит от того, верно ли ответили сейчас.
    const [introNextLabel, setIntroNextLabel] = useState('Дальше')
    const [existNextLabel, setExistNextLabel] = useState('Дальше')
    useEffect(() => { setIntroNextLabel(pickWalkthroughNextLabel('Дальше')) }, [step])

    // Счётчики "повторов" — нужны кнопке "назад" для перемонтирования
    // содержимого целевой сцены (см. type-sinwalk.tsx).
    const { bump: bumpNonce, nonceFor } = useReplayNonces()

    // Затемнение прошлых сцен + автоскролл к новой (см. useSceneFocus в
    // WalkthroughLog.tsx) — та же схема ключей, что и в SINWALK/LOGWALK,
    // только вторая фаза называется "exist-N", а не "trial-N".
    const latestSceneKey = phase === 'intro' ? `step-${step}` : phase === 'dessert' ? 'dessert' : `exist-${existIndex}`
    const prevSceneKeyOf = (key: string): string | null => {
        if (key === 'dessert') return `exist-${EXIST_ITEMS.length - 1}`
        if (key.startsWith('exist-')) {
            const idx = Number(key.slice('exist-'.length))
            return idx > 0 ? `exist-${idx - 1}` : `step-${TOTAL_INTRO_STEPS - 1}`
        }
        if (key.startsWith('step-')) {
            const idx = Number(key.slice('step-'.length))
            return idx > 0 ? `step-${idx - 1}` : null
        }
        return null
    }
    const contentSettled = phase === 'intro' ? stepReady : phase === 'dessert' ? dessertPick !== null : existChecked
    const { isActive: isSceneActive, sceneRef } = useSceneFocus(latestSceneKey, contentSettled)
    const canGoBack = prevSceneKeyOf(latestSceneKey) !== null
    // "Повторить" — переигрывает анимацию ТЕКУЩЕЙ сцены заново, не трогая
    // состояние (в отличие от handleBack ниже) — та же пара useReplayNonces,
    // что уже используется для отката.
    const handleReplay = () => {
        if (latestSceneKey === 'step-0' || latestSceneKey === 'step-1') setStepReady(false)
        bumpNonce(latestSceneKey)
    }

    // "Назад" — реальный откат состояния на предыдущую сцену (см.
    // type-logwalk.tsx для подробного комментария). Шаги 0-4 — мини-квизы
    // (quizAnswers), их ответ сбрасывается тоже — иначе сцена показала бы
    // уже отвеченное состояние вместо того, чтобы "начать заново".
    const handleBack = () => {
        if (advancing) return
        const target = prevSceneKeyOf(latestSceneKey)
        if (!target) return
        bumpNonce(target)
        setDessertPick(null)
        if (target.startsWith('exist-')) {
            const idx = Number(target.slice('exist-'.length))
            setPhase('existence')
            setExistIndex(idx)
            setExistChecked(false)
            setExistAnswers((prev) => { const next = [...prev]; next[idx] = null; return next })
        } else if (target.startsWith('step-')) {
            const idx = Number(target.slice('step-'.length))
            setPhase('intro')
            setStep(idx)
            setStepReady(false)
            if (idx <= 4) {
                setQuizAnswers((prev) => { const next = [...prev]; next[idx] = null; return next })
                setQuizWrongTried([])
                setQuizWrongFlash(null)
            }
        }
    }

    // Админская карта этапов: быстрый переход к любой сцене или заданию (без прохождения урока целиком)
    const SCENE_MAP_LABELS = ['Определение: 2³ = 8', 'Квиз 1', 'Квиз 2', 'Квиз 3', 'Квиз 4', 'ЗАПОМНИ: минусы нельзя', 'ВНИМАНИЕ: основание 1']
    const jumpTo = (key: string) => {
        if (advancing) return
        bumpNonce(key)
        setQuizWrongTried([]); setQuizWrongFlash(null)
        setDessertPick(null)
        if (key === 'dessert') {
            setPhase('dessert'); setExistIndex(EXIST_ITEMS.length - 1); setExistChecked(true)
            setStartStep(TOTAL_INTRO_STEPS); setStep(TOTAL_INTRO_STEPS - 1)
        } else if (key.startsWith('exist-')) {
            const idx = Number(key.slice(6))
            setPhase('existence'); setExistIndex(idx); setExistChecked(false)
            setExistAnswers((prev) => prev.map((v, k) => (k >= idx ? null : v)))
            setStartStep(TOTAL_INTRO_STEPS); setStep(TOTAL_INTRO_STEPS - 1)
        } else {
            const idx = Number(key.slice(5))
            setPhase('intro'); setStartStep(idx); setStep(idx); setStepReady(false)
            if (idx <= 4) setQuizAnswers((prev) => prev.map((v, k) => (k >= idx ? null : v)))
        }
    }
    const mapEntries: AdminMapEntry[] = [
        ...SCENE_MAP_LABELS.map((label, i) => ({ dotKey: `s${i}`, label, jumpKey: `step-${i}`, isActive: phase === 'intro' && step === i, color: MAP_INTRO_COLOR })),
        ...EXIST_ITEMS.map((_, i) => ({ dotKey: `e${i}`, label: `Бывает ли такой логарифм? ${i + 1}`, jumpKey: `exist-${i}`, isActive: phase === 'existence' && existIndex === i, color: MAP_PRACTICE_COLOR })),
        { dotKey: 'd', label: 'Десерт', jumpKey: 'dessert', isActive: phase === 'dessert', color: MAP_PRACTICE_COLOR },
    ]

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-4">
            <WalkProgress entries={mapEntries} />
            {isAdmin && <AdminSceneMap enabled entries={mapEntries} onJump={jumpTo} disabled={advancing} />}
            <div className="w-full flex flex-col gap-4">
                {/* Шаг 0 — определение через 2³=8 → log₂8=3. */}
                {startStep === 0 && (
                <SceneWrapper key="step-0" innerRef={sceneRef('step-0')} active={isSceneActive('step-0')}>
                    <Fragment key={`step-0-${nonceFor('step-0')}`}>
                        <div ref={step0Ref} className="relative w-full flex flex-col gap-4">
                        {/* первым в разметке: плашка похвалы ложится поверх стрелки */}
                        {trail && <DashTrail rootRef={step0Ref} fromMarker="topexp3" toMarker="result3" />}
                        <DiagramBlock>
                            <FormulaRow>
                                <PowerExpr base={<Plain>2</Plain>} exp={<span data-marker="topexp3" className="inline-block transition-opacity duration-300" style={{ opacity: topTaken ? 0.25 : 1 }}><Plain>3</Plain></span>} />
                                <Plain>=</Plain>
                                {quizAnswers[0] === null ? <QuestionMark /> : <PickedValue value={quizAnswers[0]} isCorrect={quizAnswers[0] === DEFINE_CORRECT} />}
                            </FormulaRow>
                        </DiagramBlock>
                        {quizAnswers[0] === null && (
                            <>
                                <div className="drop-in-options flex flex-wrap justify-center gap-3">
                                    {DEFINE_OPTIONS.map((num) => {
                                        const isWrong = quizWrongTried.includes(num)
                                        return (
                                            <OptionButton
                                                key={num}
                                                value={num}
                                                state={isWrong ? 'wrong' : 'idle'}
                                                disabled={isWrong}
                                                onClick={() => handleQuizPick(0, num, DEFINE_CORRECT)}
                                            />
                                        )
                                    })}
                                </div>
                                <OptionsHint wrongFlash={quizWrongFlash} />
                            </>
                        )}
                        {quizAnswers[0] !== null && (
                            <>
                                <div className="relative w-full">
                                    <FeedbackBanner correct seed={quizAnswers[0]} />
                                </div>
                                {confettiFor === 'step-0' && <LocalAnswerConfetti />}
                                <DefinitionSequence sourceRef={step0Ref} onTake={setTopTaken} onTrail={setTrail} onWait={onDefWait} onSettled={() => setStepReady(true)} />
                            </>
                        )}
                        </div>
                    </Fragment>
                </SceneWrapper>
                )}

                {/* Шаги 1-4 — практика: чему равен log_a x? */}
                {LOG_QUIZZES.map((def, idx) => {
                    const i = idx + 1
                    if (step < i || i < startStep) return null
                    const answer = quizAnswers[i]
                    return (
                        <SceneWrapper key={`step-${i}`} innerRef={sceneRef(`step-${i}`)} active={isSceneActive(`step-${i}`)}>
                            <Fragment key={`step-${i}-${nonceFor(`step-${i}`)}`}>
                                <TrialDifficulty n={i} total={4} big>
<QuizCounter n={i} total={4} />
</TrialDifficulty>
                                {(() => {
                                    const options = answer === null && (
                                    <>
                                        <div className="drop-in-options flex flex-wrap justify-center gap-3">
                                            {def.options.map((num) => {
                                                const isWrong = quizWrongTried.includes(num)
                                                return (
                                                    <OptionButton
                                                        key={num}
                                                        value={num}
                                                        state={isWrong ? 'wrong' : 'idle'}
                                                        disabled={isWrong}
                                                        onClick={() => handleQuizPick(i, num, def.correct)}
                                                    />
                                                )
                                            })}
                                        </div>
                                        <OptionsHint wrongFlash={quizWrongFlash} />
                                    </>
                                )
                                    return idx === 0 ? (
                                        <FirstQuizBuild def={def} answer={answer} onLanded={handleFirstLanded}>{options}</FirstQuizBuild>
                                    ) : (
                                        <>
                                            <DiagramBlock>
                                                <FormulaRow>
                                                    <LogExpr
                                                        base={<Plain>{def.base}</Plain>}
                                                        arg={<Plain>{def.arg}</Plain>}
                                                        tail={<><Plain>=</Plain>{answer === null ? <QuestionMark /> : <PickedValue value={answer} isCorrect={answer === def.correct} />}</>}
                                                    />
                                                </FormulaRow>
                                            </DiagramBlock>
                                            {options}
                                        </>
                                    )
                                })()}
                                {answer !== null && (idx !== 0 || firstLanded) && (
                                    <>
                                        <FeedbackBanner correct seed={answer + i * 11} fiery={isFieryMilestoneTrial(i - 1)} />
                                        {confettiFor === `step-${i}` && <LocalAnswerConfetti />}
                                    </>
                                )}
                            </Fragment>
                        </SceneWrapper>
                    )
                })}

                {/* Шаг 5 — ВНИМАНИЕ: отрицательные числа. */}
                {step >= 5 && startStep <= 5 && (
                    <SceneWrapper key="step-5" innerRef={sceneRef('step-5')} active={isSceneActive('step-5')}>
                        <Fragment key={`step-5-${nonceFor('step-5')}`}>
                            <ForbidScene
                                remember
                                intro={{ before: 'В логарифм ', stickerWord: 'нельзя', between: ' подставлять ', phrase: 'отрицательные числа' }}
                                rows={[
                                    { base: <Sticker value={-2} color={WRONG_COLOR} small />, arg: <Plain>8</Plain>, stamp: 'НЕЛЬЗЯ!' },
                                    { base: <Plain>5</Plain>, arg: <Sticker value={-25} color={WRONG_COLOR} />, stamp: 'НЕЛЬЗЯ!' },
                                    { pre: 'А такое — тем более', base: <Sticker value={-6} color={WRONG_COLOR} small />, arg: <Sticker value={-36} color={WRONG_COLOR} />, stamp: 'ВООБЩЕ НЕЛЬЗЯ!' },
                                ]}
                                onSettled={() => setStepReady(true)}
                            />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Шаг 6 — ВНИМАНИЕ: основание не может быть 1. */}
                {step >= 6 && startStep <= 6 && (
                    <SceneWrapper key="step-6" innerRef={sceneRef('step-6')} active={isSceneActive('step-6')}>
                        <Fragment key={`step-6-${nonceFor('step-6')}`}>
                            <ForbidScene
                                intro={{ before: 'А ещё в основание логарифма ', stickerWord: 'нельзя', between: ' писать ', phrase: '1' }}
                                rows={[
                                    { base: <Sticker value={1} color={WRONG_COLOR} small />, arg: <Plain>8</Plain>, stamp: 'НЕЛЬЗЯ!' },
                                    { base: <Sticker value={1} color={WRONG_COLOR} small />, arg: <Plain>25</Plain>, stamp: 'НЕЛЬЗЯ!' },
                                ]}
                                onSettled={() => setStepReady(true)}
                            />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Финальная викторина — "бывает ли такой логарифм?", БЕЗ
                    стикеров (не подсказываем цветом). */}
                {phase !== 'intro' && EXIST_ITEMS.slice(0, existIndex + 1).map((item, i) => {
                    const isCurrent = i === existIndex
                    const isDone = i < existIndex || (isCurrent && existChecked)
                    const guess = existAnswers[i]
                    return (
                        <SceneWrapper key={`exist-${i}`} innerRef={sceneRef(`exist-${i}`)} active={isSceneActive(`exist-${i}`)}>
                        <Fragment key={`exist-${i}-${nonceFor(`exist-${i}`)}`}>
                            <div className="relative w-full flex flex-col items-center gap-2">
                                <div className="absolute right-0 top-0">
                                    <FlyingDifficulty level={item.level} />
                                </div>
                                <TrialCounter n={i + 1} total={EXIST_ITEMS.length} className="self-start" />
                                <p className="w-full text-center text-base md:text-lg text-[#F2F7FB]">Бывает ли такой логарифм?</p>
                            </div>
                            <DiagramBlock>
                                <FormulaRow>
                                    <LogExpr base={<Plain>{item.base}</Plain>} arg={<Plain>{item.arg}</Plain>} />
                                    <Plain>?</Plain>
                                </FormulaRow>
                            </DiagramBlock>
                            {isCurrent && !existChecked && (
                                <div className="flex justify-center gap-3">
                                    <YesNoButton label="ДА" onClick={() => handleExistPick(true)} state="idle" />
                                    <YesNoButton label="НЕТ" onClick={() => handleExistPick(false)} state="idle" />
                                </div>
                            )}
                            {isDone && (
                                <>
                                    <div className="flex justify-center gap-3">
                                        <YesNoButton label="ДА" disabled state={item.correct ? 'correct' : (guess === true ? 'wrong' : 'idle')} />
                                        <YesNoButton label="НЕТ" disabled state={!item.correct ? 'correct' : (guess === false ? 'wrong' : 'idle')} />
                                    </div>
                                    <FeedbackBanner
                                        correct={guess === item.correct}
                                        correctText={item.correct ? 'Неверно — такой логарифм существует.' : 'Неверно — такого логарифма не бывает.'}
                                        seed={i * 19 + (guess ? 1 : 0)}
                                        fiery={isFieryMilestoneTrial(i)}
                                    />
                                    {confettiFor === `exist-${i}` && <LocalAnswerConfetti />}
                                </>
                            )}
                        </Fragment>
                        </SceneWrapper>
                    )
                })}

                {phase === 'dessert' && (
                    <SceneWrapper key="dessert" innerRef={sceneRef('dessert')} active={isSceneActive('dessert')}>
                        <Fragment key={`dessert-${nonceFor('dessert')}`}>
                            <div className="w-full flex justify-end"><FlyingDifficulty level={1} /></div>
                            <p className="w-full text-center text-2xl font-extrabold text-[#F2F7FB]">{DESSERT_QUESTION}</p>
                            <div className="drop-in-options w-full flex flex-col gap-3">
                                {DESSERT_OPTIONS.map((label, i) => (
                                    <button
                                        key={label} type="button" onClick={() => pickDessert(i)} disabled={dessertPick !== null}
                                        className={cn('w-full py-3 px-4 rounded-xl border-2 text-lg font-bold transition-colors',
                                            dessertPick === i ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]' : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]')}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            {dessertPick !== null && (
                                <>
                                    <FeedbackBanner correct seed={dessertPick + 7} />
                                    {confettiFor === 'dessert' && <LocalAnswerConfetti />}
                                </>
                            )}
                        </Fragment>
                    </SceneWrapper>
                )}
            </div>

            {phase === 'dessert' ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing} />
                    {dessertPick !== null && (
                        <button type="button" onClick={finish} className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)}>
                            Я и есть степень!
                        </button>
                    )}
                </div>
            ) : phase === 'intro' ? (
                (step <= 4 && quizAnswers[step] === null) ? (
                    <div className="w-full flex items-center gap-2">
                        <ReplayButton onClick={handleReplay} disabled={advancing} />
                        <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    </div>
                ) : (
                    <div className="w-full flex items-center gap-2">
                        <ReplayButton onClick={handleReplay} disabled={advancing} />
                        <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                        {step === 0 && defResume ? (
                            <button type="button" onClick={defResume} className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)}>
                                Ух ты!
                            </button>
                        ) : (step !== 0 || stepReady) && (
                            <button type="button" onClick={handleIntroNext} disabled={!stepReady || advancing} className={walkthroughButtonClass(stepReady && !advancing)} style={walkthroughButtonStyle(stepReady && !advancing)}>
                                {step === 0 ? 'Понял, логарифм — это степень' : step === 5 ? 'Понял, минусы нельзя' : step === 6 ? 'Понял, единицу нельзя' : introNextLabel}
                            </button>
                        )}
                    </div>
                )
            ) : existChecked ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button type="button" onClick={handleExistNext} disabled={advancing} className={walkthroughButtonClass(!advancing)} style={walkthroughButtonStyle(!advancing)}>
                        {existIndex + 1 >= EXIST_ITEMS.length ? 'Хочу десерт' : existNextLabel}
                    </button>
                </div>
            ) : (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                </div>
            )}
        </div>
    )
}
