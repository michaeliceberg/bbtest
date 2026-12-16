// app/t-lesson/[t_lessonId]/type-sincosdefwalk.tsx
//
// Тип SINCOSDEFWALK — интерактивный разбор "sin/cos как отношение сторон"
// (тренажёр "Геометрия: Синус, косинус, тангенс", урок СРАЗУ ПОСЛЕ SINWALK
// — "что такое противолежащий/прилежащий катет" уже пройдено, здесь эти
// понятия используются, не объясняются заново). Тот же принцип
// самодостаточного типа, что и у SINWALK/LOG*WALK — компонент сам ведёт
// свою внутреннюю хореографию и зовёт onComplete РОВНО один раз в конце.
//
// Сюжет — прямая инструкция пользователя:
// 1. Сцена "формула sin": треугольник сверху (подписаны только гипотенуза
//    и противолежащий катет), под ним "sin α = противолежащий/гипотенуза"
//    (стикеры на словах, настоящая дробь). Затем 3 задания на sin.
// 2. Сцена "формула cos": тот же треугольник, но подписан прилежащий катет
//    (противолежащий — нет), под ним "cos α = прилежащий/гипотенуза".
//    Затем 3 задания на cos.
// 3. Сцена "формула tg": подписаны оба катета, гипотенуза без подписи,
//    "tg α = противолежащий/прилежащий", затем 3 задания на tg.
//    Порядок сцен — см. SCENES.
// Тренировка (3+3 задания, см. makeTrials) —
//    НОВЫЙ треугольник на каждое задание, стороны подписаны ЧИСЛАМИ
//    (случайная пифагорова тройка 3-4-5/5-12-13/6-8-10, случайный угол α,
//    случайный поворот/зеркало — та же идея визуального разнообразия,
//    что и в тренировке SINWALK), нужно заполнить дробь "sin α = ?/?"
//    (или cos), кликая числа из пула снизу — они "прилетают" в дробь
//    (framer-motion shared layoutId, настоящий FLIP-переход между пулом
//    и пропуском, а не просто bounce на месте). Клик по уже стоящему в
//    дроби числу возвращает его обратно в пул. Числа на диаграмме — ВСЕГДА
//    нейтрального белого цвета (не подсказывают роль стороны цветом,
//    как это делает SINWALK для наименования — здесь ученик САМ должен
//    определить по положению относительно α, какая сторона куда идёт).

'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import type { QuestionType } from './page'
import {
    RightTriangleDiagram, LEG_COLOR, ADJACENT_LEG_COLOR, HYPOTENUSE_COLOR, SIDE_DRAW_DURATION,
    type AlphaVertex,
} from '@/components/geometry/RightTriangleDiagram'
import { Typewriter } from '@/components/geometry/Typewriter'
import {
    TypedLine, DiagramBlock, pickWalkthroughNextLabel, pickWrongTryPhrase, CORRECT_FEEDBACK_PHRASES,
    walkthroughButtonClass, walkthroughButtonStyle, LocalAnswerConfetti,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    isFieryMilestoneTrial, FieryFeedbackBanner,
    AdminSceneMap, MAP_INTRO_COLOR, MAP_PRACTICE_COLOR, type AdminMapEntry,
    useWalkthroughCombo,
} from '@/components/geometry/WalkthroughLog'
import { hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
    isAdmin?: boolean
}

// Пауза ПОСЛЕ клика "Дальше", ДО начала следующей сцены — тот же принцип
// (и то же значение), что и у SINWALK.
const SCENE_TRANSITION_PAUSE_MS = 1000

// ===== Боксовый стикер — тот же визуальный язык, что уже устоялся в
// LOG*WALK/SINWALK-разборах — локальная копия, общего экспорта нет
// (каждый *WALK-файл несёт свою, см. историю в CLAUDE.md). =====
const Sticker = ({ value, color }: { value: React.ReactNode; color: string }) => (
    <motion.span
        initial={{ scale: 2.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 15 }}
        className="inline-flex items-center justify-center rounded-lg border-2 font-extrabold align-middle px-2 py-1 leading-none whitespace-nowrap"
        style={{ borderColor: color, backgroundColor: hexToRgba(color, 0.18), color }}
    >
        {value}
    </motion.span>
)

// Настоящая дробь (числитель НАД знаменателем, не "a/b" строкой) — оба
// стикера и разделительная черта лежат в flex-col с items-stretch, черта
// автоматически растягивается до ширины САМОГО широкого стикера (тот же
// приём, что классический CSS-фрокшн-бар).
// Черта дроби заметно толще и выступает за края стикеров с обеих сторон
// (по жалобе пользователя: между двумя стикерами тонкую черту почти не было
// видно — непонятно, что одно делится на другое).
const StaticFraction = ({
    numerator, denominator,
}: { numerator: { text: string; color: string }; denominator: { text: string; color: string } }) => (
    <span className="inline-flex flex-col items-center mx-4 align-middle">
        <Sticker value={numerator.text} color={numerator.color} />
        <span className="self-stretch -mx-3 h-[5px] my-2.5 rounded-full bg-[#F2F7FB]" />
        <Sticker value={denominator.text} color={denominator.color} />
    </span>
)

// Печатаемая строка "sin α = " → по завершении печати появляется дробь со
// стикерами (тот же принцип, что и TypedLineWithSticker в SINWALK — типа
// плоский текст, потом размеченная версия).
const TypedFractionLine = ({
    label, numerator, denominator, onSettled,
}: {
    label: string
    numerator: { text: string; color: string }
    denominator: { text: string; color: string }
    onSettled?: () => void
}) => {
    const [typed, setTyped] = useState(false)
    return (
        <div className="w-full text-lg md:text-xl font-bold text-[#F2F7FB] flex items-center justify-center flex-wrap gap-1">
            {!typed ? (
                <Typewriter text={`${label} = `} onDone={() => { setTyped(true); setTimeout(() => onSettled?.(), 450) }} />
            ) : (
                <>
                    <span>{label} = </span>
                    <StaticFraction numerator={numerator} denominator={denominator} />
                </>
            )}
        </div>
    )
}

// Короткая строка под формулой: чем запомнить (эмоция на чертеже → слова → кнопка)
const Mnemonic = ({ text, onDone }: { text: string; onDone?: () => void }) => {
    const [on, setOn] = useState(false)
    useEffect(() => { const t = setTimeout(() => setOn(true), 600); return () => clearTimeout(t) }, [])
    return (
        <div className="w-full min-h-[1.75rem] text-center text-base md:text-lg text-[#9AA7B0]">
            {on && <Typewriter text={text} onDone={() => onDone?.()} />}
        </div>
    )
}

// Сцены cos и tg: на одном треугольнике всё появляется по очереди (стороны → эмоция), потом формула.
// cos — кот на прилежащем катете; tg — ручка сверху, кот снизу, гипотенуза спит.
const CONCEPT_STAGES_MS: Record<'cos' | 'tg', number[]> = {
    cos: [300, 1900, 3600, 5000],
    tg: [300, 1900, 2600, 4200, 5300, 6100],
}

const ConceptScene = ({ kind, onSettled }: { kind: 'cos' | 'tg'; onSettled?: () => void }) => {
    const [stage, setStage] = useState(0)
    const [typed, setTyped] = useState(false)
    const marks = CONCEPT_STAGES_MS[kind]
    useEffect(() => {
        const timers = marks.map((ms, i) => setTimeout(() => setStage(i + 1), ms))
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const isTg = kind === 'tg'
    const formula = isTg
        ? { label: 'tg α', num: { text: 'противолежащий', color: LEG_COLOR }, den: { text: 'прилежащий', color: ADJACENT_LEG_COLOR } }
        : { label: 'cos α', num: { text: 'прилежащий', color: ADJACENT_LEG_COLOR }, den: { text: 'гипотенуза', color: HYPOTENUSE_COLOR } }
    const hypOn = !isTg && stage >= 1
    const oppOn = isTg && stage >= 1
    const adjOn = isTg ? stage >= 3 : stage >= 2
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <div className={CONCEPT_DIAGRAM}>
                <DiagramBlock>
                    <RightTriangleDiagram
                        compact rightAngleMarkShown alphaColor={WHITE} alphaVertex="P"
                        reserveLabels={isTg ? ['opp', 'adj'] : ['hyp', 'adj']}
                        hypotenuseHighlighted={hypOn} hypotenuseLabelShown={hypOn}
                        oppositeLegHighlighted={oppOn} oppositeLegLabelShown={oppOn}
                        adjacentLegHighlighted={adjOn} adjacentLegLabelShown={adjOn}
                        oppositeWave={isTg && stage >= 2}
                        adjacentCat={isTg ? stage >= 4 : stage >= 3}
                        hypSleep={isTg && stage >= 5}
                    />
                </DiagramBlock>
            </div>
            <div className="w-full flex justify-center min-h-[7rem]">
                {stage >= marks.length && (
                    <TypedFractionLine label={formula.label} numerator={formula.num} denominator={formula.den} onSettled={() => setTyped(true)} />
                )}
            </div>
            {typed && <Mnemonic text={isTg ? 'Тангенсу гипотенуза не нужна. Пусть спит.' : 'Косинус там, где кот.'} onDone={onSettled} />}
        </div>
    )
}

// Чертёж не выше 36% экрана, чтобы формула и кнопка помещались на телефоне без прокрутки
const CONCEPT_DIAGRAM = 'w-full max-w-[460px] [&_svg]:max-h-[36vh]'

// ===== Сцена «формула sin» — последовательно (2026-10, по просьбе
// пользователя): треугольник с белым прямым углом и белым α → гипотенуза
// + подпись → противолежащий катет + подпись → кнопка «А что такое
// синус?» → печатается «sin α =» → подпись «противолежащий катет»
// (повёрнутая, в две строки) переезжает в числитель дроби, поворачиваясь и
// вытягиваясь в одну строку → так же «гипотенуза» едет в знаменатель. =====
const WHITE = '#F2F7FB'
const SIN_STEP_GAP_MS = 500
const LABEL_SETTLE_MS = (SIDE_DRAW_DURATION + 0.6) * 1000
const FLY_S = 1.0

type SinStage = 'diagram' | 'formula'
type Flight = { sx: number; sy: number; rot: number; dx: number; dy: number; lines: string[]; one: string; color: string }

const FlyingLabel = ({ f, onLanded }: { f: Flight; onLanded: () => void }) => (
    <div className="absolute pointer-events-none z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: f.sx, top: f.sy }}>
        <motion.div
            initial={{ x: 0, y: 0, rotate: f.rot }}
            animate={{ x: f.dx, y: f.dy, rotate: 0 }}
            transition={{ duration: FLY_S, ease: [0.4, 0, 0.2, 1] }}
            onAnimationComplete={onLanded}
            className="relative"
        >
            <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center font-extrabold leading-tight whitespace-nowrap"
                style={{ color: f.color, fontSize: 15, fontFamily: 'var(--font-nunito), sans-serif' }}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
            >
                {f.lines.map((l) => <div key={l}>{l}</div>)}
            </motion.div>
            <motion.span
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-lg border-2 font-extrabold px-2 py-1 leading-none whitespace-nowrap text-lg md:text-xl"
                style={{ borderColor: f.color, backgroundColor: hexToRgba(f.color, 0.18), color: f.color }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
            >
                {f.one}
            </motion.span>
        </motion.div>
    </div>
)

const SinConceptScene = ({
    stage, onDiagramSettled, onFormulaSettled,
}: { stage: SinStage; onDiagramSettled?: () => void; onFormulaSettled?: () => void }) => {
    const rootRef = useRef<HTMLDivElement>(null)
    const numRef = useRef<HTMLDivElement>(null)
    const denRef = useRef<HTMLDivElement>(null)
    const [hypOn, setHypOn] = useState(false)
    const [oppOn, setOppOn] = useState(false)
    const [typed, setTyped] = useState(false)
    const [showFrac, setShowFrac] = useState(false)
    const [oppFlight, setOppFlight] = useState<Flight | null>(null)
    const [hypFlight, setHypFlight] = useState<Flight | null>(null)
    const [oppLanded, setOppLanded] = useState(false)
    const [hypLanded, setHypLanded] = useState(false)
    const [hand, setHand] = useState(false)
    const [mnemonic, setMnemonic] = useState(false)

    // Диаграмма: прямой угол и α сразу → гипотенуза → противолежащий катет.
    useEffect(() => {
        const t1 = 1400
        const t2 = t1 + LABEL_SETTLE_MS + SIN_STEP_GAP_MS
        const t3 = t2 + LABEL_SETTLE_MS + 200
        const timers = [
            setTimeout(() => setHypOn(true), t1),
            setTimeout(() => setOppOn(true), t2),
            setTimeout(() => setHand(true), t3),
            setTimeout(() => onDiagramSettled?.(), t3 + 900),
        ]
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Печатный «sin α =» → пауза → дробь (пустые места) → пауза → подписи едут.
    useEffect(() => {
        if (!typed) return
        const t = setTimeout(() => setShowFrac(true), 800)
        return () => clearTimeout(t)
    }, [typed])

    const startFlight = (needle: string, slot: React.RefObject<HTMLDivElement>, lines: string[], one: string, color: string): Flight | null => {
        const root = rootRef.current
        const target = slot.current
        if (!root || !target) return null
        const label = [...root.querySelectorAll('svg text')].find((t) => (t.textContent ?? '').includes(needle)) as SVGTextElement | undefined
        if (!label) return null
        const rr = root.getBoundingClientRect()
        const lr = label.getBoundingClientRect()
        const tr = target.getBoundingClientRect()
        const m = (label.parentElement?.getAttribute('transform') ?? '').match(/rotate\((-?[\d.]+)/)
        label.style.visibility = 'hidden'
        const sx = lr.left + lr.width / 2 - rr.left
        const sy = lr.top + lr.height / 2 - rr.top
        return {
            sx, sy, rot: m ? Number(m[1]) : 0,
            dx: tr.left + tr.width / 2 - rr.left - sx,
            dy: tr.top + tr.height / 2 - rr.top - sy,
            lines, one, color,
        }
    }

    useEffect(() => {
        if (!showFrac) return
        const t = setTimeout(() => setOppFlight(startFlight('противолежащий', numRef, ['противолежащий', 'катет'], 'противолежащий катет', LEG_COLOR)), 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showFrac])

    useEffect(() => {
        if (!oppLanded) return
        const t = setTimeout(() => setHypFlight(startFlight('гипотенуза', denRef, ['гипотенуза'], 'гипотенуза', HYPOTENUSE_COLOR)), 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [oppLanded])

    useEffect(() => {
        if (!hypLanded) return
        const t = setTimeout(() => setMnemonic(true), 300)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hypLanded])

    const slot = (ref: React.RefObject<HTMLDivElement>, text: string, color: string, landed: boolean) => (
        <div ref={ref} className="relative">
            <div className={landed ? '' : 'invisible'}><Sticker value={text} color={color} /></div>
            {!landed && <div className="absolute inset-0 rounded-lg border-2 border-dashed border-[#3A464E]" />}
        </div>
    )

    return (
        <div ref={rootRef} className="relative w-full flex flex-col items-center gap-2">
            <div className={CONCEPT_DIAGRAM}>
                <DiagramBlock>
                    <RightTriangleDiagram
                        compact rightAngleMarkShown
                        alphaVertex="P" alphaColor={WHITE}
                        hypotenuseHighlighted={hypOn} hypotenuseLabelShown={hypOn}
                        oppositeLegHighlighted={oppOn} oppositeLegLabelShown={oppOn}
                        reserveLabels={['hyp', 'opp']}
                        oppositeWave={hand}
                    />
                </DiagramBlock>
            </div>
            <div className="w-full flex justify-center min-h-[7rem]">
                {stage === 'formula' && (
                    <div className="w-full text-lg md:text-xl font-bold text-[#F2F7FB] flex items-center justify-center flex-wrap gap-1">
                        {!typed ? (
                            <Typewriter text="sin α = " onDone={() => setTyped(true)} />
                        ) : (
                            <>
                                <span>sin α = </span>
                                {showFrac && (
                                    <span className="inline-flex flex-col items-center mx-4 align-middle">
                                        {slot(numRef, 'противолежащий катет', LEG_COLOR, oppLanded)}
                                        <span className="self-stretch -mx-3 h-[5px] my-2.5 rounded-full bg-[#F2F7FB]" />
                                        {slot(denRef, 'гипотенуза', HYPOTENUSE_COLOR, hypLanded)}
                                    </span>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
            {mnemonic && <Mnemonic text="Синус дружит с тем катетом, что машет." onDone={onFormulaSettled} />}
            {oppFlight && !oppLanded && <FlyingLabel f={oppFlight} onLanded={() => setOppLanded(true)} />}
            {hypFlight && !hypLanded && <FlyingLabel f={hypFlight} onLanded={() => setHypLanded(true)} />}
        </div>
    )
}

// ===== Тренировка =====

// Пифагоровы тройки (сторона, сторона, гипотенуза — третье число ВСЕГДА
// наибольшее, поэтому роль гипотенузы однозначна по величине; какая из
// первых двух достанется legRP, а какая legRQ — решает makeTrial случайно).
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [6, 8, 10]]
// 0° сознательно исключён — тот же принцип, что и в тренировке SINWALK:
// обучающая (неповёрнутая) ориентация уже показана в концепции, тренировка
// должна выглядеть заметно "новой" картинкой с первого же задания.
const ROTATIONS = [35, -35, 55, -55, 75, -75, 110, -110, 140, -140, 160, -160]
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

type Kind = 'sin' | 'cos' | 'tg'
type TrialConfig = {
    legRPValue: number
    legRQValue: number
    hypValue: number
    alphaVertex: AlphaVertex
    rotationDeg: number
    mirror: boolean
    kind: Kind
}

const oppositeValueOf = (cfg: TrialConfig) => (cfg.alphaVertex === 'P' ? cfg.legRQValue : cfg.legRPValue)
const adjacentValueOf = (cfg: TrialConfig) => (cfg.alphaVertex === 'P' ? cfg.legRPValue : cfg.legRQValue)
const correctNumerator = (cfg: TrialConfig) => (cfg.kind === 'cos' ? adjacentValueOf(cfg) : oppositeValueOf(cfg))
// tg α = противолежащий / прилежащий, sin и cos — делим на гипотенузу.
const correctDenominator = (cfg: TrialConfig) => (cfg.kind === 'tg' ? adjacentValueOf(cfg) : cfg.hypValue)

// Сначала 3 задания на sin (сразу после сцены "формула sin"), затем
// 3 на cos (сразу после сцены "формула cos") — см. SCENES ниже.
const KIND_LIST: Kind[] = ['sin', 'sin', 'sin', 'cos', 'cos', 'cos', 'tg', 'tg', 'tg']
const TRIALS_PER_BLOCK = 3

// Порядок сцен урока: формула sin → 3 тренировки sin → формула cos →
// 3 тренировки cos.
const SCENES = [
    'intro-sin', 'trial-0', 'trial-1', 'trial-2',
    'intro-cos', 'trial-3', 'trial-4', 'trial-5',
    'intro-tg', 'trial-6', 'trial-7', 'trial-8',
] as const
type SceneKey = typeof SCENES[number]
// Подпись кнопки под формулой — тезис сцены
const INTRO_NEXT: Record<string, string> = { 'intro-sin': 'Синус и ручка, понял', 'intro-cos': 'Косинус и кот, понял', 'intro-tg': 'Тангенс без гипотенузы' }

const trialIdxOf = (key: string): number | null => (key.startsWith('trial-') ? Number(key.slice('trial-'.length)) : null)

const makeTrials = (): TrialConfig[] => {
    const kinds = KIND_LIST
    let lastRotation: number | null = null
    return kinds.map((kind) => {
        const [a, b, hyp] = pick(TRIPLES)
        const swapLegs = Math.random() < 0.5
        let rotationDeg = pick(ROTATIONS)
        let guard = 0
        while (rotationDeg === lastRotation && guard < 6) {
            rotationDeg = pick(ROTATIONS)
            guard++
        }
        lastRotation = rotationDeg
        return {
            legRPValue: swapLegs ? a : b,
            legRQValue: swapLegs ? b : a,
            hypValue: hyp,
            alphaVertex: Math.random() < 0.5 ? 'P' : 'Q',
            rotationDeg,
            mirror: Math.random() < 0.5,
            kind,
        }
    })
}

// Похвала за верный ответ — детерминированно из полей самого задания (тот
// же принцип, что и pickTrialFeedback в SINWALK — не Math.random() прямо
// в рендере, чтобы фраза не "мигала" на посторонних ре-рендерах).
const pickTrialFeedback = (cfg: TrialConfig): string => {
    const seed = cfg.rotationDeg * 3 + cfg.hypValue * 7 + (cfg.mirror ? 17 : 0) + (cfg.kind === 'sin' ? 5 : cfg.kind === 'tg' ? 11 : 0)
    return CORRECT_FEEDBACK_PHRASES[Math.abs(seed) % CORRECT_FEEDBACK_PHRASES.length]
}

const CHIP_BASE = 'w-11 h-11 rounded-lg border-2 flex items-center justify-center text-lg font-black shrink-0'

// Число, которое можно кликнуть — либо лежит в пуле снизу, либо уже стоит
// в числителе/знаменателе дроби. Один и тот же layoutId у ОБОИХ мест, где
// оно может оказаться, — framer-motion сам анимирует FLIP-переход между
// позициями (тот самый эффект "прилетает", запрошенный пользователем), а
// не просто bounce на месте.
const ValueChip = ({
    value, tone, onClick, disabled,
}: { value: number; layoutId?: string; tone: 'pool' | 'selected' | 'wrong'; onClick: () => void; disabled?: boolean }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
            CHIP_BASE, 'transition-colors',
            tone === 'pool' && 'border-[#3A464E] bg-[#1B252B] text-[#F2F7FB] cursor-pointer hover:border-[#4A90D9]',
            tone === 'selected' && 'border-[#4A90D9] bg-[#161F23] text-[#F2F7FB] cursor-pointer',
            tone === 'wrong' && 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B] cursor-pointer',
        )}
    >
        {tone === 'pool' ? value : (
            // Число падает в пропуск сверху с отскоком (как x₁/x₂ в уроке Виета).
            <motion.span key={value} initial={{ scale: 0.3, y: -24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }} className="inline-block">{value}</motion.span>
        )}
    </button>
)

// Пустой пропуск, ждущий число — активный (сейчас сюда попадёт следующий
// клик по пулу) пульсирует синим, неактивный — тускло-серый.
// hint — подсказка вместо "?" (только в 1-м задании блока): сокращённое
// название стороны её же цветом ("против"/"прилеж"/"гипот").
const EmptySlot = ({ active, hint }: { active: boolean; hint?: { text: string; color: string } }) => (
    <div
        className={cn(
            CHIP_BASE, 'border-dashed',
            hint && 'w-auto min-w-11 px-2 text-sm font-extrabold',
            !hint && (active ? 'border-[#4A90D9] text-[#4A90D9]' : 'border-[#3A464E] text-[#5A6A72]'),
        )}
        style={hint ? { borderColor: hint.color, color: hint.color, backgroundColor: hexToRgba(hint.color, 0.1) } : undefined}
    >
        <span className={cn(active && 'animate-slot-label')} style={{ ['--slot-c' as string]: hint ? hint.color : '#4A90D9' }}>{hint ? hint.text : '?'}</span>
    </div>
)

const SIDE_HINT = {
    opp: { text: 'против', color: LEG_COLOR },
    adj: { text: 'прилеж', color: ADJACENT_LEG_COLOR },
    hyp: { text: 'гипот', color: HYPOTENUSE_COLOR },
}
const slotHintsOf = (kind: Kind) =>
    kind === 'sin' ? { num: SIDE_HINT.opp, den: SIDE_HINT.hyp }
        : kind === 'cos' ? { num: SIDE_HINT.adj, den: SIDE_HINT.hyp }
            : { num: SIDE_HINT.opp, den: SIDE_HINT.adj }

// Уже проверенное (верное) задание — застывший, не интерактивный вид: и
// для ПРОШЛЫХ заданий в накопительном логе, и для ТЕКУЩЕГО сразу после
// того, как найдена верная пара (checked=true) — там больше нечего
// анимировать shared-layoutId'ом, поэтому НЕ ValueChip (просто div).
const StaticChip = ({ value }: { value: number }) => (
    <div className={cn(CHIP_BASE, 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]')}>{value}</div>
)

export const TypeSinCosDefWalk = ({ onAnswer, onComplete, isAdmin = false }: Props) => {
    const [sceneIdx, setSceneIdx] = useState(0)
    const [readyIntros, setReadyIntros] = useState<Record<string, boolean>>({})
    const [advancing, setAdvancing] = useState(false)
    const [hadMistake, setHadMistake] = useState(false)
    const [sinStage, setSinStage] = useState<SinStage>('diagram')

    const [trials] = useState<TrialConfig[]>(() => makeTrials())
    const [numerator, setNumerator] = useState<number | null>(null)
    const [denominator, setDenominator] = useState<number | null>(null)
    const [activeSlot, setActiveSlot] = useState<'num' | 'den'>('num')
    const [checked, setChecked] = useState(false)
    const [wrongFlash, setWrongFlash] = useState<string | null>(null)

    const latestSceneKey: SceneKey = SCENES[sceneIdx]
    const currentTrialIdx = trialIdxOf(latestSceneKey)
    const isIntro = currentTrialIdx === null
    const isLastScene = sceneIdx + 1 >= SCENES.length

    const { bump: bumpNonce, nonceFor: replayNonceFor } = useReplayNonces()
    const handleReplay = () => {
        if (latestSceneKey === 'intro-sin') setSinStage('diagram')
        if (isIntro) setReadyIntros((r) => ({ ...r, [latestSceneKey]: false }))
        bumpNonce(latestSceneKey)
    }

    const cfg = currentTrialIdx !== null ? trials[currentTrialIdx] : null

    // молнии «КОМБО»: засчитываем только задания, решённые с первой попытки
    const registerCombo = useWalkthroughCombo()
    const trialMissRef = useRef(false)
    useEffect(() => { trialMissRef.current = false }, [currentTrialIdx])

    // Клик по числу в пуле — заполняет активный пропуск; если ОБА пропуска
    // после этого заполнены, сразу проверяет пару (мгновенная проверка, без
    // кнопки "Ответить"). round-robin активного пропуска — как в INSERT.
    const evaluate = (numVal: number | null, denVal: number | null) => {
        if (numVal === null || denVal === null || !cfg) return
        if (numVal === correctNumerator(cfg) && denVal === correctDenominator(cfg)) {
            registerCombo(!trialMissRef.current)
            showAnswerMeme(true)
            setChecked(true)
            setWrongFlash(null)
        } else {
            playSound(WRONG_ANSWER_SOUND)
            setHadMistake(true)
            showAnswerMeme(false)
            trialMissRef.current = true
            setWrongFlash(pickWrongTryPhrase())
            // Как в уроке Виета: пропуски краснеют, через 1,5 с сбрасываются — собираем заново.
            resettingRef.current = true
            setTimeout(() => {
                resettingRef.current = false
                setNumerator(null); setDenominator(null); setActiveSlot('num')
            }, 1500)
        }
    }

    const resettingRef = useRef(false)
    const handlePoolClick = (value: number) => {
        if (checked || resettingRef.current) return
        setWrongFlash(null)
        if (activeSlot === 'num') {
            setNumerator(value)
            if (denominator !== null) evaluate(value, denominator)
            else setActiveSlot('den')
        } else {
            setDenominator(value)
            if (numerator !== null) evaluate(numerator, value)
            else setActiveSlot('num')
        }
    }

    const handleClearSlot = (slot: 'num' | 'den') => {
        if (checked || resettingRef.current) return
        setWrongFlash(null)
        // Следующий клик по пулу всегда идёт СВЕРХУ ВНИЗ: если после снятия
        // оба места пусты — в числитель; если занято одно — в оставшееся пустое.
        const nextNum = slot === 'num' ? null : numerator
        if (slot === 'num') setNumerator(null)
        else setDenominator(null)
        setActiveSlot(nextNum === null ? 'num' : 'den')
    }

    const resetTrialState = () => {
        setNumerator(null)
        setDenominator(null)
        setActiveSlot('num')
        setChecked(false)
        setWrongFlash(null)
    }

    const handleNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            setAdvancing(false)
            if (isLastScene) {
                const isFullyCorrect = !hadMistake
                onComplete(isFullyCorrect)
                onAnswer(isFullyCorrect ? 'right' : 'wrong')
                return
            }
            resetTrialState()
            setSceneIdx((i) => i + 1)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    // Подпись кнопки "Дальше" после верного ответа — иногда живая фраза.
    const [trialNextLabel, setTrialNextLabel] = useState('Дальше')

    const contentSettled = isIntro ? !!readyIntros[latestSceneKey] : checked
    const { isActive: isSceneActive, sceneRef } = useSceneFocus(latestSceneKey, contentSettled)
    const canGoBack = sceneIdx > 0

    const jumpToScene = (target: string) => {
        if (advancing) return
        const idx = SCENES.indexOf(target as SceneKey)
        if (idx < 0) return
        bumpNonce(target)
        resetTrialState()
        if (target === 'intro-sin') setSinStage('diagram')
        if (trialIdxOf(target) === null) setReadyIntros((r) => ({ ...r, [target]: false }))
        setSceneIdx(idx)
    }

    const handleBack = () => {
        if (!canGoBack) return
        jumpToScene(SCENES[sceneIdx - 1])
    }

    const cosIntroIdx = SCENES.indexOf('intro-cos')
    const tgIntroIdx = SCENES.indexOf('intro-tg')
    const sceneMapEntries: AdminMapEntry[] = [
        { dotKey: 'intro-sin', label: 'Формула sin', jumpKey: 'intro-sin', isActive: sceneIdx === 0, color: MAP_INTRO_COLOR },
        { dotKey: 'practice-sin', label: `Тренировка sin (${TRIALS_PER_BLOCK})`, jumpKey: 'trial-0', isActive: sceneIdx > 0 && sceneIdx < cosIntroIdx, color: MAP_PRACTICE_COLOR },
        { dotKey: 'intro-cos', label: 'Формула cos', jumpKey: 'intro-cos', isActive: sceneIdx === cosIntroIdx, color: MAP_INTRO_COLOR },
        { dotKey: 'practice-cos', label: `Тренировка cos (${TRIALS_PER_BLOCK})`, jumpKey: 'trial-3', isActive: sceneIdx > cosIntroIdx && sceneIdx < tgIntroIdx, color: MAP_PRACTICE_COLOR },
        { dotKey: 'intro-tg', label: 'Формула tg', jumpKey: 'intro-tg', isActive: sceneIdx === tgIntroIdx, color: MAP_INTRO_COLOR },
        { dotKey: 'practice-tg', label: `Тренировка tg (${TRIALS_PER_BLOCK})`, jumpKey: 'trial-6', isActive: sceneIdx > tgIntroIdx, color: MAP_PRACTICE_COLOR },
    ]

    const renderIntro = (key: SceneKey, kind: Kind) => (
        <SceneWrapper key={key} innerRef={sceneRef(key)} active={isSceneActive(key)}>
            <Fragment key={`${key}-${replayNonceFor(key)}`}>
                {key === 'intro-sin' ? (
                    <SinConceptScene
                        stage={sinStage}
                        onDiagramSettled={() => setReadyIntros((r) => ({ ...r, [key]: true }))}
                        onFormulaSettled={() => setReadyIntros((r) => ({ ...r, [key]: true }))}
                    />
                ) : (
                    <ConceptScene kind={kind as 'cos' | 'tg'} onSettled={() => setReadyIntros((r) => ({ ...r, [key]: true }))} />
                )}
            </Fragment>
        </SceneWrapper>
    )

    const renderTrial = (i: number) => {
        const t = trials[i]
        const isCurrent = i === currentTrialIdx
        const isDone = !isCurrent || checked
        const showInteractive = isCurrent && !checked
        const corrNum = correctNumerator(t)
        const corrDen = correctDenominator(t)
        const poolValues = [t.legRPValue, t.legRQValue, t.hypValue]
        const dividerColor = isDone ? '#A1D151' : (showInteractive && wrongFlash) ? '#DC605B' : '#F2F7FB'
        const localIdx = i % TRIALS_PER_BLOCK
        // Подсказка в ПЕРВОМ задании каждого блока: подсвечены ровно те
        // стороны, что входят в формулу (sin — противолежащий+гипотенуза,
        // cos — прилежащий+гипотенуза, tg — оба катета). Во 2-м и 3-м — нет.
        const hint = localIdx === 0
        const slotHints = hint ? slotHintsOf(t.kind) : null

        return (
            <SceneWrapper key={`trial-${i}`} innerRef={sceneRef(`trial-${i}`)} active={isSceneActive(`trial-${i}`)}>
            <div key={`trial-${i}-${replayNonceFor(`trial-${i}`)}`} className="w-full flex flex-col gap-3">
                <TrialDifficulty big n={localIdx + 1} total={TRIALS_PER_BLOCK} figure={<div className="w-full flex justify-center">
                    <div className="w-full max-w-[340px] [&_svg]:max-h-[30vh]">
                        <DiagramBlock>
                            <RightTriangleDiagram
                                compact
                                rotationDeg={t.rotationDeg}
                                mirror={t.mirror}
                                rightAngleMarkShown
                                alphaVertex={t.alphaVertex}
                                sideNumberLabels={{ legRP: t.legRPValue, legRQ: t.legRQValue, hyp: t.hypValue }}
                                oppositeLegHighlighted={hint && t.kind !== 'cos'}
                                adjacentLegHighlighted={hint && t.kind !== 'sin'}
                                hypotenuseHighlighted={hint && t.kind !== 'tg'}
                            />
                        </DiagramBlock>
                    </div>
                </div>}>
<div className="flex items-center gap-3 w-full">
                    <TrialCounter n={localIdx + 1} total={TRIALS_PER_BLOCK} />
                    <p className="flex-1 text-base md:text-lg text-[#F2F7FB]">Чему равен {t.kind} α?</p>
                </div>
</TrialDifficulty>
                {/* Дробь и пул чисел — в одну строку (экономия высоты). */}
                <div className="flex items-center justify-center gap-x-10 gap-y-5 flex-wrap">
                <div className="flex items-center justify-center gap-2 text-xl md:text-2xl font-bold text-[#F2F7FB]">
                    <span>{t.kind} α = </span>
                    <div className="inline-flex flex-col items-stretch">
                        {showInteractive ? (
                            numerator !== null
                                ? <ValueChip value={numerator} layoutId={`chip-t${i}-${numerator}`} tone={wrongFlash ? 'wrong' : 'selected'} onClick={() => handleClearSlot('num')} />
                                : <EmptySlot active={activeSlot === 'num'} hint={slotHints?.num} />
                        ) : (
                            <StaticChip value={corrNum} />
                        )}
                        <div className="h-0.5 my-1 rounded" style={{ backgroundColor: dividerColor }} />
                        {showInteractive ? (
                            denominator !== null
                                ? <ValueChip value={denominator} layoutId={`chip-t${i}-${denominator}`} tone={wrongFlash ? 'wrong' : 'selected'} onClick={() => handleClearSlot('den')} />
                                : <EmptySlot active={activeSlot === 'den'} hint={slotHints?.den} />
                        ) : (
                            <StaticChip value={corrDen} />
                        )}
                    </div>
                </div>
                {showInteractive && (
                    <div className="drop-in-options flex items-center justify-center gap-2">
                        {poolValues
                            .filter((v) => v !== numerator && v !== denominator)
                            .map((v) => (
                                <ValueChip key={v} value={v} layoutId={`chip-t${i}-${v}`} tone="pool" onClick={() => handlePoolClick(v)} />
                            ))}
                    </div>
                )}
                </div>
                {/* "Пробуй, пока не угадаешь" — числа НЕ блокируются, кликом
                    по ним можно вернуть их в пул и попробовать другую пару. */}
                {showInteractive && wrongFlash && (
                    <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold w-full justify-center bg-[#DC605B22] text-[#DC605B]">
                        <X className="w-5 h-5" /> {wrongFlash}
                    </div>
                )}
                {isDone && (
                    <FieryFeedbackBanner fiery={isCurrent && isFieryMilestoneTrial(localIdx)}>
                        <Check className="w-5 h-5" /> {pickTrialFeedback(t)}
                    </FieryFeedbackBanner>
                )}
                {isCurrent && isDone && <LocalAnswerConfetti />}
            </div>
            </SceneWrapper>
        )
    }

    const sinNeedsFormulaClick = latestSceneKey === 'intro-sin' && sinStage === 'diagram'
    const nextEnabled = isIntro ? !!readyIntros[latestSceneKey] && !advancing : checked && !advancing

    return (
        <div className={`w-full mx-auto flex flex-row items-start gap-3 ${isAdmin ? 'max-w-[46rem]' : 'max-w-2xl'}`}>
        <div className="min-w-0 flex-1 flex flex-col items-center gap-4">
            <div className="w-full flex flex-col gap-4">
                {SCENES.slice(0, sceneIdx + 1).map((key) => {
                    const ti = trialIdxOf(key)
                    if (ti !== null) return renderTrial(ti)
                    return renderIntro(key, key.slice('intro-'.length) as Kind)
                })}
            </div>

            {isIntro || checked ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button
                        type="button"
                        onClick={() => {
                            if (sinNeedsFormulaClick) {
                                setSinStage('formula')
                                setReadyIntros((r) => ({ ...r, 'intro-sin': false }))
                                return
                            }
                            if (!isIntro) setTrialNextLabel(pickWalkthroughNextLabel(isLastScene ? 'Готово' : 'Дальше'))
                            handleNext()
                        }}
                        disabled={!nextEnabled}
                        className={walkthroughButtonClass(nextEnabled)}
                        style={walkthroughButtonStyle(nextEnabled)}
                    >
                        {sinNeedsFormulaClick ? 'А что такое синус?' : isIntro ? INTRO_NEXT[latestSceneKey] : isLastScene ? 'Готово' : trialNextLabel}
                    </button>
                </div>
            ) : (
                <div className="w-full flex items-center gap-2">
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                </div>
            )}
        </div>

        <WalkProgress entries={sceneMapEntries} />
        {isAdmin && <AdminSceneMap entries={sceneMapEntries} onJump={jumpToScene} disabled={advancing} />}
        </div>
    )
}
