// app/t-lesson/[t_lessonId]/type-sinwalk.tsx
//
// Тип SINWALK — интерактивный разбор по шагам "что такое синус угла"
// (тренажёр "Геометрия: Синус, косинус, тангенс", урок ПЕРЕД остальными
// этапами темы). Тот же "накопительный лог" (WalkthroughLog.tsx) и та же
// философия самодостаточного типа, что уже у MULTISTEP/FRACTRICK —
// компонент сам ведёт свою внутреннюю хореографию и зовёт onComplete
// РОВНО один раз в конце; общая нижняя кнопка (components/trainer-
// question.tsx) в это время задизейблена (answerState остаётся
// "pending", пока onComplete не сработает — см. handleMultistepComplete),
// а по факту завершения превращается в обычное "далее"/"ответить".
//
// Сюжет — прямая инструкция пользователя, по шагам:
// 1. Рисуем прямоугольный треугольник, пауза.
// 2. Прямой угол (bounce), стрелка к гипотенузе, подпись "гипотенуза".
// 3. Выбираем один из острых углов, bounce-появление "α".
// 4. Стрелка от α к противолежащему катету (сторона, НЕ касающаяся α),
//    подпись "противолежащий катет".
// 5. Блок 1 практики (PRACTICE1_COUNT заданий) — треугольник каждый раз в
//    НОВОМ повороте/зеркале/с новым выбором α, нужно кликнуть по
//    противолежащему катету на самом чертеже (не по кнопкам-вариантам).
// 6. "Прилежащий катет" (AdjacentSwapScene) — второе название для второго
//    катета, введено ПОСЛЕ блока 1, а не в самом начале, — раз ученик уже
//    попрактиковался искать один катет, вводить второе название и сразу
//    тренировать оба проще для восприятия.
// 7. Блок 2 практики (PRACTICE2_COUNT заданий) — по прямой просьбе
//    пользователя ВСЕ задания только на прилежащий катет (было 6: 3
//    фиксированных + 3 вперемешку с противолежащим — убрано, для второго
//    закрепления достаточно 3 и без смешивания). Тот же треугольник-клик,
//    что и в блоке 1, просто с розовым стикером ADJACENT_LEG_COLOR вместо
//    зелёного LEG_COLOR в инструкции — см. renderTrial ниже.
//
// Обучающие кадры (rotationDeg=0, фиксированная ориентация) — длинные
// подписи "гипотенуза"/"противолежащий катет" читаемы только без
// поворота (см. комментарий в RightTriangleDiagram.tsx). Тренировочные
// кадры вращаются свободно — там подписывается только короткая "α".

'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import type { QuestionType } from './page'
import {
    RightTriangleDiagram, oppositeLegOf, adjacentLegOf,
    HYPOTENUSE_COLOR, LEG_COLOR, ADJACENT_LEG_COLOR,
    ZOOM_TOTAL_S, SIDE_DRAW_DURATION, HYP_ARROW_TOTAL_S,
    type AlphaVertex, type SideId,
} from '@/components/geometry/RightTriangleDiagram'
import { Typewriter, withBreaks } from '@/components/geometry/Typewriter'
import { Mk } from '@/components/geometry/plot-kit'
import { SceneRunner, type Part } from '@/components/geometry/scene-engine'
import {
    TypedLine, DiagramBlock, pickWrongTryPhrase, CORRECT_FEEDBACK_PHRASES,
    walkthroughButtonClass, walkthroughButtonStyle, LocalAnswerConfetti,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    isFieryMilestoneTrial, FieryFeedbackBanner,
    AdminSceneMap, MAP_INTRO_COLOR, MAP_PRACTICE_COLOR, type AdminMapEntry,
    useWalkthroughCombo,
} from '@/components/geometry/WalkthroughLog'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'

// Пауза ПОСЛЕ клика "Дальше", ДО начала новой анимации следующей сцены
// (зума, дорисовки стороны и т.п.) — по прямой просьбе пользователя,
// чтобы глаз успевал заметить "это новая сцена", а не воспринимал переход
// как непрерывное продолжение предыдущей.
const SCENE_TRANSITION_PAUSE_MS = 1000

// Пауза МЕЖДУ окончанием СОБСТВЕННОЙ анимации диаграммы этого шага (зум-
// цикл/дорисовка стороны+bounce подписи) и появлением печатаемого текста
// ниже — по прямой просьбе пользователя ("сначала анимация, потом пауза,
// потом текст"), а не одновременно, как раньше. Тот же порядок величины,
// что и SCENE_TRANSITION_PAUSE_MS выше.
const DIAGRAM_TO_TEXT_PAUSE_MS = 900

// Момент, когда СОБСТВЕННАЯ анимация диаграммы каждого из шагов 2-4
// полностью устаканивается (не только когда элемент появляется, а когда
// ВЕСЬ цикл — включая zoom-аут — закончился, см. CLAUDE.md "если шаг
// сопровождается zoom-эффектом... любые подписи должны ждать, пока
// зум-цикл ПОЛНОСТЬЮ завершится"):
// — шаг 2 (гипотенуза, без zoomFocus) — линия дорисовывается
//   SIDE_DRAW_DURATION, подпись начинает bounce-появляться сразу после
//   (delay=SIDE_DRAW_DURATION) и сама занимает ~0.6с (spring) — общий
//   запас с небольшим буфером.
const STEP2_SETTLE_MS = (SIDE_DRAW_DURATION + 0.6) * 1000
// Сам шаг 2 (гипотенуза) теперь сначала рисует стрелку от прямого угла.
const STEP2_ARROW_SETTLE_MS = (HYP_ARROW_TOTAL_S + SIDE_DRAW_DURATION + 0.6) * 1000

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
    // Админская "карта сцен" справа — по прямой просьбе пользователя,
    // чтобы при тестировании не прощёлкивать весь урок заново, а прыгать
    // сразу в любую сцену (см. jumpToScene ниже). Обычные ученики её не
    // видят — гейтится реальным серверным userProgress.isAdmin, не
    // клиентским предположением.
    isAdmin?: boolean
}

// Блок 1 практики — только противолежащий катет (единственное понятие,
// известное на этот момент урока).
const PRACTICE1_COUNT = 4
// Блок 2 практики (ПОСЛЕ "Прилежащий катет", см. AdjacentSwapScene) — по
// прямой просьбе пользователя ВСЕ задания только на только что введённый
// прилежащий катет (было 6: 3 фиксированных + 3 вперемешку с
// противолежащим — сокращено и убрано смешивание, см. makeAskForList).
const PRACTICE2_COUNT = 3
// Блок 3 — всё вперемешку, вместе с гипотенузой
const MIXED: AskFor[] = ['adjacent', 'hyp', 'opposite', 'adjacent', 'opposite']
const BLOCK3_START = PRACTICE1_COUNT + PRACTICE2_COUNT
// 0° сознательно исключён — это уже показанная обучающая ориентация,
// тренировка должна выглядеть заметно "новой" с первого же задания.
const ROTATIONS = [35, -35, 55, -55, 75, -75, 110, -110, 140, -140, 160, -160]

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]

// Какую сторону ищем в задании — противолежащую (не касается α) или
// прилежащую (касается α); см. makeAskForList для порядка блока 2.
type AskFor = 'opposite' | 'adjacent' | 'hyp'

type TrialConfig = { rotationDeg: number; mirror: boolean; alphaVertex: AlphaVertex; askFor: AskFor }

// Похвала за верный ответ — ВЫБРАНА ДЕТЕРМИНИРОВАННО из уже случайных
// (но стабильных на весь заход в урок) полей самого задания, а НЕ через
// Math.random()/useMemo прямо в JSX внутри .map() — вызов хуков внутри
// цикла .map() нарушил бы Rules of Hooks (число вызовов росло бы вместе
// с trialConfigs), а обычный Math.random() в теле рендера давал бы НОВУЮ
// фразу на каждый лишний ре-рендер, а не одну стабильную на задание.
const pickTrialFeedback = (cfg: TrialConfig): string => {
    const seed = cfg.rotationDeg * 3 + (cfg.mirror ? 17 : 0) + (cfg.alphaVertex === 'P' ? 5 : 0)
    return CORRECT_FEEDBACK_PHRASES[Math.abs(seed) % CORRECT_FEEDBACK_PHRASES.length]
}

// Список "что спрашиваем" на ВСЕ задания обоих блоков разом (длина =
// PRACTICE1_COUNT + PRACTICE2_COUNT) — блок 1 целиком "opposite", блок 2
// целиком "adjacent".
const makeAskForList = (): AskFor[] => [
    ...Array.from({ length: PRACTICE1_COUNT }, (): AskFor => 'opposite'),
    ...Array.from({ length: PRACTICE2_COUNT }, (): AskFor => 'adjacent'),
    ...MIXED,
]

const makeTrialConfigs = (askForList: AskFor[]): TrialConfig[] => {
    const configs: TrialConfig[] = []
    let lastRotation: number | null = null
    for (const askFor of askForList) {
        let rotationDeg = pick(ROTATIONS)
        let guard = 0
        while (rotationDeg === lastRotation && guard < 6) {
            rotationDeg = pick(ROTATIONS)
            guard++
        }
        lastRotation = rotationDeg
        configs.push({ rotationDeg, mirror: Math.random() < 0.5, alphaVertex: Math.random() < 0.5 ? 'P' : 'Q', askFor })
    }
    return configs
}

const INTRO_NEXT = ['Вижу треугольник', 'Прямой угол нашёл', 'Гипотенуза напротив прямого', 'α выбран, погнали', 'Напротив α — противолежащий']
const TRIAL_NEXT = ['Попал в катет', 'Глаз-алмаз, идём', 'Треугольник повержен', 'Ещё один в копилку', 'Катеты меня боятся']

// Число шагов обучающей части — по прямой просьбе пользователя шаги
// больше НЕ проигрываются каскадом сами по себе: каждый требует явного
// клика "Дальше", чтобы дать время рассмотреть рисунок, прежде чем идти
// дальше (см. handleIntroNext).
const INTRO_STEPS = 5

// Число сцен "adjacent"-фазы (после тренировки) — раньше было 2 (adj-0
// напоминал уже известный "противолежащий катет" на полной картинке, adj-1
// вводил "прилежащий катет"), но recap-шаг убран по прямой просьбе
// пользователя как избыточный — остался только один шаг, вводящий
// "прилежащий катет" (AdjacentSwapScene, теперь сам под ключом adj-0).
// Настоящее завершение урока (onComplete/onAnswer) происходит ЗДЕСЬ, не в
// конце практики — см. handleAdjacentNext/handleNextTrial ниже.
const ADJACENT_STEPS = 1

// Шаг 1 (прямой угол и катеты): печатается «У него есть прямой угол.» →
// ОЧЕНЬ крупный bounce прямого угла → печатается «Находится между двумя
// катетами треугольника.» → подписи «катет» по очереди с bounce.
// Чертёж не выше трети экрана, текст вплотную под ним (без больших зазоров).
const DIAGRAM_COMPACT = 'w-full [&_svg]:max-h-[40vh]'
// Все обучающие сцены (0-4) показывают чертёж В ОДНОМ МАСШТАБЕ: окно одинаковое
// (резервируем место под прямой угол, подписи катетов/гипотенузы/противолежащего и α).
// Подпись «прилежащий» под основанием резервируют только сцены, где она есть (WITH_ADJ), иначе пустота.
const INTRO_BOUNDS = { compact: true, reserveBounds: true, reserveLabels: ['hyp', 'opp'] as ('hyp' | 'opp' | 'adj')[], alphaVertex: 'P' as const }

const WITH_ADJ = ['hyp', 'opp', 'adj'] as ('hyp' | 'opp' | 'adj')[]

// Короткая шутка под основной мыслью: печатается после паузы, потом открывается кнопка
const Joke = ({ text, onDone }: { text: string; onDone?: () => void }) => {
    const [on, setOn] = useState(false)
    useEffect(() => { const t = setTimeout(() => setOn(true), 700); return () => clearTimeout(t) }, [])
    return (
        <div className="w-full min-h-[1.75rem] text-base md:text-lg text-[#9AA7B0]">
            {on && <Typewriter text={text} onDone={() => onDone?.()} />}
        </div>
    )
}

const Step1Scene = ({ onSettled }: { onSettled?: () => void }) => {
    const [rightOn, setRightOn] = useState(false)
    const [line2, setLine2] = useState(false)
    const [typed2, setTyped2] = useState(false)
    const [legsOn, setLegsOn] = useState(false)
    return (
        <div className="w-full flex flex-col gap-1">
            <div className={DIAGRAM_COMPACT}>
                <DiagramBlock>
                    <RightTriangleDiagram {...INTRO_BOUNDS} alphaShown={false} rightAngleMarkShown={rightOn} rightAngleBigBounce legsLabelShown={legsOn} legsLabelDelay={0} />
                </DiagramBlock>
            </div>
            {/* Оба предложения — одним абзацем сразу под чертежом. */}
            <div className="w-full text-base md:text-lg text-[#F2F7FB] leading-snug">
                {!rightOn ? (
                    <Typewriter
                        text="У него есть прямой угол."
                        onDone={() => {
                            setTimeout(() => {
                                setRightOn(true)
                                setTimeout(() => setLine2(true), 1300)
                            }, 450)
                        }}
                    />
                ) : (
                    <span>У него есть прямой угол.</span>
                )}
                {line2 && (
                    <>
                        {' '}
                        {!typed2 ? (
                            <Typewriter
                                text="Он находится между двумя катетами."
                                onDone={() => {
                                    setTyped2(true)
                                    setTimeout(() => {
                                        setLegsOn(true)
                                        setTimeout(() => onSettled?.(), 1500)
                                    }, 450)
                                }}
                            />
                        ) : (
                            <span>
                                Он находится между двумя <Mk c={LEG_COLOR}>катетами</Mk>.
                            </span>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

// Шаг 2 (гипотенуза): треугольник с прямым углом и катетами УЖЕ нарисован →
// печатается «Напротив прямого угла — гипотенуза.» → стрелка от прямого угла
// → фиолетовая гипотенуза → подпись «гипотенуза» с bounce.
const Step2Scene = ({ onSettled }: { onSettled?: () => void }) => {
    const [drawOn, setDrawOn] = useState(false)
    const [joke, setJoke] = useState(false)
    const [stretch, setStretch] = useState(false)
    // шутка допечатана → слово на чертеже растягивается → возвращается «гипотенуза» → кнопка
    const stretchWord = () => {
        setTimeout(() => setStretch(true), 400)
        setTimeout(() => { setStretch(false); onSettled?.() }, 2800)
    }
    return (
        <div className="w-full flex flex-col gap-1">
            <div className={DIAGRAM_COMPACT}>
            <DiagramBlock>
                <RightTriangleDiagram
                    {...INTRO_BOUNDS} alphaShown={false} rightAngleMarkShown legsLabelShown instantBase
                    hypotenuseArrow={drawOn} hypotenuseHighlighted={drawOn} hypotenuseLabelShown={drawOn} hypStretch={stretch}
                />
            </DiagramBlock>
            </div>
            <TypedLineWithSticker
                before="Напротив прямого угла — "
                plainTextForTyping="гипотенуза"
                stickerContent="гипотенуза"
                stickerColor={HYPOTENUSE_COLOR}
                after="."
                onTyped={() => {
                    setDrawOn(true)
                    setTimeout(() => setJoke(true), STEP2_ARROW_SETTLE_MS)
                }}
            />
            {joke && <Joke text="Самая длиииинная сторона треугольника" onDone={stretchWord} />}
        </div>
    )
}

// Шаг 3 (угол α): без зума. Печатается «Пусть нижний угол равен альфа» → тем
// же «фломастером» (стандартная обводка проекта) обводится ТОЛЬКО нижний угол →
// обводка сразу исчезает → из нижнего угла с bounce вылетает α.
const Step3Scene = ({ onSettled }: { onSettled?: () => void }) => {
    const [markers, setMarkers] = useState<AlphaVertex[]>([])
    const [fade, setFade] = useState(false)
    const [alphaOn, setAlphaOn] = useState(false)
    const [joke, setJoke] = useState(false)
    const handleTyped = () => {
        setMarkers(['P'])
        setTimeout(() => { setFade(true); setAlphaOn(true) }, 700 + 500)
        setTimeout(() => setJoke(true), 700 + 500 + 1000)
    }
    return (
        <>
            <div className={DIAGRAM_COMPACT}><DiagramBlock>
                <RightTriangleDiagram
                    {...INTRO_BOUNDS} rightAngleMarkShown legsLabelShown hypotenuseHighlighted hypotenuseLabelShown
                    alphaShown={alphaOn} alphaFlyFromVertex
                    angleMarkers={markers} angleMarkersHidden={fade}
                />
            </DiagramBlock></div>
            <TypedLine
                className="w-full text-base md:text-lg text-[#F2F7FB]"
                text="Пусть нижний угол равен альфа"
                onSettled={handleTyped}
            />
            {joke && <Joke text="Знакомься: α. Теперь он тут главный." onDone={onSettled} />}
        </>
    )
}

// Шаг 4 (противолежащий катет) — без движения камеры, строго по очереди:
// остальные стороны бледнеют → стрелка от α к катету → катет обводится зелёным →
// слово «катет» превращается в «противолежащий катет» (стрелка уходит) → текст → ручка на чертеже.
const STEP4_STAGES_MS = [300, 1100, 2000, 3200]

const Step4Scene = ({ onSettled }: { onSettled?: () => void }) => {
    const [stage, setStage] = useState(0)
    const [textVisible, setTextVisible] = useState(false)
    const [hand, setHand] = useState(false)
    const [joke, setJoke] = useState(false)
    useEffect(() => {
        const timers = STEP4_STAGES_MS.map((ms, i) => setTimeout(() => setStage(i + 1), ms))
        timers.push(setTimeout(() => setTextVisible(true), STEP4_STAGES_MS[3] + DIAGRAM_TO_TEXT_PAUSE_MS))
        return () => timers.forEach(clearTimeout)
    }, [])
    return (
        <>
            <div className={DIAGRAM_COMPACT}><DiagramBlock>
                <RightTriangleDiagram
                    {...INTRO_BOUNDS} rightAngleMarkShown legsLabelShown instantBase hypotenuseHighlighted hypotenuseLabelShown
                    keepLegWord dimOthers={stage >= 1} alphaArrow={stage >= 2} oppositeWave={hand}
                    oppositeLegHighlighted={stage >= 3} oppositeLegLabelShown={stage >= 4}
                />
            </DiagramBlock></div>
            {textVisible && (
                <div className="w-full text-base md:text-lg text-[#F2F7FB]">
                    <TypedLineWithSticker
                        className="inline"
                        before="Катет напротив угла α называется "
                        plainTextForTyping="противолежащий"
                        stickerContent="противолежащий"
                        stickerColor={LEG_COLOR}
                        after=" катет."
                        onSettled={() => {
                            setHand(true)
                            setTimeout(() => setJoke(true), 1200)
                        }}
                    />
                </div>
            )}
            {joke && <Joke text="Сидит напротив и машет α ручкой." onDone={onSettled} />}
        </>
    )
}

// Печатаемая строка с ОДНИМ встроенным стикером-словом — Typewriter
// печатает ПЛОСКИЙ текст (без разметки), а по завершении печати (onTyped
// — РОВНО в этот момент, не после доп. паузы) заменяется на размеченную
// версию со стикером. onTyped отдельно от onSettled (которая срабатывает
// на 450мс позже) — по прямой просьбе пользователя диаграмма должна
// поменяться "в этот момент", т.е. синхронно с появлением стикера, а не
// с задержкой, которая используется для продвижения общего флоу.
const TypedLineWithSticker = ({
    before, stickerContent, plainTextForTyping, stickerColor, after = '', onTyped, onSettled, emphasisWord, className,
}: {
    before: string; stickerContent: React.ReactNode; plainTextForTyping: string; stickerColor: string; after?: string; onTyped?: () => void; onSettled?: () => void
    // Слово ВНУТРИ before, которое по завершении печати нужно показать
    // крупным капсом (например "рядом" → "РЯДОМ") — по прямой просьбе
    // пользователя, отдельно от Sticker'а (это просто визуальный акцент
    // размером, без цветной рамки). Печатается Typewriter'ом как обычный
    // текст (строчными), крупный капс подставляется только ПОСЛЕ печати —
    // тот же принцип, что и у самого стикера.
    emphasisWord?: string
    // По умолчанию — та же полноширинная строка, что и раньше (обучающие
    // сцены); задания практики (renderTrial) передают свой className —
    // строка там стоит РЯДОМ с круглой плашкой "N/M" в одном flex-ряду, ей
    // нужен flex-1, а не w-full.
    className?: string
}) => {
    const [typed, setTyped] = useState(false)
    const beforeParts = emphasisWord ? before.split(emphasisWord) : [before]
    return (
        <div className={className ?? 'w-full text-base md:text-lg text-[#F2F7FB]'}>
            {!typed ? (
                <Typewriter
                    text={`${before}${plainTextForTyping}${after}`}
                    onDone={() => { setTyped(true); onTyped?.(); setTimeout(() => onSettled?.(), 450) }}
                />
            ) : (
                <>
                    {emphasisWord && beforeParts.length === 2 ? (
                        <>
                            {beforeParts[0]}
                            <span className="font-black uppercase text-lg md:text-xl align-middle">{emphasisWord}</span>
                            {beforeParts[1]}
                        </>
                    ) : before}
                    <Mk c={stickerColor}>{stickerContent}</Mk>
                    {withBreaks(after)}
                </>
            )}
        </div>
    )
}

// Шаг "adj-0" — второй катет (рядом с α, "нижний" на этой диаграмме —
// R-P) получает своё название. Раньше этому шагу предшествовал отдельный
// "recap"-шаг (AdjacentRecapScene, напоминал уже известный "противолежащий
// катет" на той же картинке) — по прямой просьбе пользователя убран
// целиком как избыточный (одна и та же информация уже дана на шаге 4
// обучающей части и закреплена всей тренировкой). По прямой просьбе
// пользователя — ТРИ РАЗНЕСЁННЫХ ВО ВРЕМЕНИ БИТА, не одновременно: (1)
// сначала доигрывает СОБСТВЕННАЯ entrance-анимация диаграммы (гипотенуза+
// противолежащий катет рисуются при монтировании — тот же STEP2_SETTLE_MS,
// что и у гипотенузы), прилежащий катет всё ещё обычный зелёный "катет";
// (2) только ПОТОМ (после паузы) начинает печататься текст; (3) и только
// ПОСЛЕ ТОГО, как текст полностью допечатан (не одновременно со стикером
// "прилежащий" в тексте, как было раньше) — ещё одна пауза, и уже тогда
// катет подсвечивается/переименовывается в "прилежащий катет" (тот же
// "стандарт подсветки стороны" — толстая линия + 2-строчная подпись).
// onSettled (разблокирует кнопку) ждёт ВСЮ цепочку целиком — до конца
// собственной draw+bounce анимации самого прилежащего катета, не раньше.
const AdjacentSwapScene = ({ onSettled }: { onSettled?: () => void }) => {
    const [textVisible, setTextVisible] = useState(false)
    const [swapped, setSwapped] = useState(false)
    const [joke, setJoke] = useState(false)
    const [cat, setCat] = useState(false)
    // сначала шутка про кота, потом приходит сам кот
    const bringCat = () => {
        setTimeout(() => setCat(true), 500)
        setTimeout(() => onSettled?.(), 2000)
    }
    useEffect(() => {
        const t = setTimeout(() => setTextVisible(true), STEP2_SETTLE_MS + DIAGRAM_TO_TEXT_PAUSE_MS)
        return () => clearTimeout(t)
    }, [])
    return (
        <>
            {/* Сначала только гипотенуза и α — противолежащий катет не отвлекает,
                речь про прилежащий (он подсвечивается вместе с подписью). */}
            <div className={DIAGRAM_COMPACT}><DiagramBlock>
                <RightTriangleDiagram
                    {...INTRO_BOUNDS} reserveLabels={WITH_ADJ} rightAngleMarkShown hypotenuseHighlighted hypotenuseLabelShown instantBase
                    adjacentLegHighlighted={swapped} adjacentLegLabelShown={swapped} adjacentCat={cat}
                />
            </DiagramBlock></div>
            {textVisible && (
                // after=" катет." (не просто ".") — по прямой просьбе
                // пользователя единый формат "качественное слово(стикер)
                // катет" для ОБОИХ катетов, см. Step4Scene выше.
                <TypedLineWithSticker
                    before="Катет рядом с углом α называется "
                    emphasisWord="рядом"
                    plainTextForTyping="прилежащий"
                    stickerContent="прилежащий"
                    stickerColor={ADJACENT_LEG_COLOR}
                    after=" катет."
                    onTyped={() => {
                        setTimeout(() => {
                            setSwapped(true)
                            setTimeout(() => setJoke(true), STEP2_SETTLE_MS)
                        }, DIAGRAM_TO_TEXT_PAUSE_MS)
                    }}
                />
            )}
            {joke && <Joke text="Прилёг рядом с α, как кот у батареи." onDone={bringCat} />}
        </>
    )
}

// Треугольник со всеми подписями: даём рассмотреть, потом идут вопросы
const RememberTriangle = ({ onDone }: { onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 3500); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="w-full overflow-hidden rounded-xl border-2 border-[#E8B636]/85">
            <div className="border-b border-[#E8B636]/35 py-2 text-center text-lg font-black tracking-wide text-[#F2C35B]">ЗАПОМНИ</div>
            <div className={DIAGRAM_COMPACT}>
                <RightTriangleDiagram
                    {...INTRO_BOUNDS} reserveLabels={WITH_ADJ} rightAngleMarkShown
                    hypotenuseArrow hypotenuseHighlighted hypotenuseLabelShown
                    oppositeLegHighlighted oppositeLegLabelShown adjacentLegHighlighted adjacentLegLabelShown
                />
            </div>
        </div>
    )
}

// Финал: шпаргалка, вопрос-шутка и десерт (любой ответ верный)
const FINALE: Part[] = [
    // шпаргалка рисунком; keep — не бледнеет, пока не отвечены вопросы под ней
    { t: 'custom', plain: true, keep: true, render: (done) => <RememberTriangle onDone={done} /> },
    {
        t: 'choice', rounds: [
            { prompt: 'Какой катет лежит рядом с α?', options: ['Прилежащий', 'Противолежащий', 'Гипотенуза'], correct: 'Прилежащий', hint: 'Прилежит — значит прилёг рядом', compact: true },
            { prompt: 'Треугольник перевернули. Что делаем?', options: ['Ищем прямой угол', 'Переворачиваем телефон', 'Рыдаем над катетами', 'Спрашиваем у кота'], correct: 'Ищем прямой угол', hint: 'Напротив прямого угла гипотенуза, как ни крути', compact: true },
            { prompt: 'А ты какой катет по жизни?', options: ['Прилежащий: всегда рядом', 'Противолежащий: из принципа против', 'Гипотенуза: длиннее всех', 'Прямой угол: я за порядок'], correct: 'Прилежащий: всегда рядом', hint: '', allCorrect: true, compact: true },
        ],
    },
]

export const TypeSinWalk = ({ onAnswer, onComplete, isAdmin = false }: Props) => {
    const [phase, setPhase] = useState<'intro' | 'practice' | 'adjacent' | 'finale'>('intro')
    const [finaleReady, setFinaleReady] = useState(false)
    const [hadMistake, setHadMistake] = useState(false)

    // "adjacent"-фаза (2 сцены ПОСЛЕ тренировки, см. ADJACENT_STEPS выше)
    // — та же схема, что и у обучающего step/stepReady/introNextLabel
    // ниже, только под свою фазу: adjStep продвигается ТОЛЬКО по клику
    // "Дальше", adjStepReady включается, когда сцена доиграла (текст
    // допечатан).
    const [adjStep, setAdjStep] = useState(0)
    const [adjStepReady, setAdjStepReady] = useState(false)

    // Текущий обучающий шаг (0..INTRO_STEPS-1) — продвигается ТОЛЬКО по
    // клику "Дальше"; stepReady включается, когда печать текста текущего
    // шага завершилась (кнопка до этого задизейблена — нечего листать
    // дальше, пока текст ещё печатается).
    const [step, setStep] = useState(0)
    const [stepReady, setStepReady] = useState(false)
    // true между кликом "Дальше" и фактическим применением следующего шага
    // (см. SCENE_TRANSITION_PAUSE_MS) — блокирует повторный клик во время
    // паузы и держит экран неизменным, прежде чем начнётся новая сцена.
    const [advancing, setAdvancing] = useState(false)
    const [trialConfigs, setTrialConfigs] = useState<TrialConfig[]>(() => makeTrialConfigs(makeAskForList()))
    const [trialIndex, setTrialIndex] = useState(0)
    const [checked, setChecked] = useState(false)
    // Режим "пробуй, пока не угадаешь" (та же механика, что и у
    // LOGCOMBOWALK/LOGDEFWALK) — неверно нажатые стороны ТЕКУЩЕГО задания
    // накапливаются здесь (красятся красным и перестают быть кликабельны,
    // см. RightTriangleDiagram.wrongSides), пока пользователь не найдёт
    // верную; сбрасывается при переходе к новому заданию/откате назад.
    // wrongFlash — ПЕРСИСТЕНТНОЕ сообщение под диаграммой на неверный
    // клик (не гаснет по таймеру, остаётся до следующего клика).
    const [wrongTried, setWrongTried] = useState<SideId[]>([])
    const registerCombo = useWalkthroughCombo()
    const [wrongFlash, setWrongFlash] = useState<string | null>(null)

    // Счётчики "повторов" — ОТДЕЛЬНЫЙ nonce на каждый шаг/задание
    // ('step-0'..'step-4', 'trial-0'..'trial-3'), а не один общий на всё
    // (см. useReplayNonces в WalkthroughLog.tsx — тот же общий хук теперь
    // используют и кнопка "Повторить", и полный откат "назад", обоим
    // нужно ПЕРЕМОНТИРОВАТЬ содержимое сцены, чтобы анимация проигралась
    // заново). Это важно: если бы nonce был один общий и входил в key
    // каждого блока БЕЗУСЛОВНО, клик "повторить" на шаге 3 пересоздавал
    // бы (и заново печатал текст) ВСЕ уже пройденные шаги 0-2 тоже —
    // реальный баг, пойманный пользователем живьём ("почему в предыдущей
    // сцене снова проигрывается анимация текста"). Причина была именно в
    // ФОРМАТЕ key: раньше он переключался между `step1-${nonce}` (пока
    // шаг активен) и просто `step1` (как только шаг становится пройден)
    // — а любая смена ФОРМАТА key — это уже смена key для React, даже
    // если nonce не менялся, поэтому переход НА следующий шаг сам по
    // себе пересоздавал/перепечатывал предыдущий. Теперь key каждого
    // блока — ВСЕГДА один и тот же формат `step-N-${nonce}`, не зависит
    // от того, активен шаг сейчас или уже пройден — он не меняется просто
    // от перехода дальше, только от явного клика "повторить"/"назад"
    // ИМЕННО на этом шаге.
    const { bump: bumpNonce, nonceFor: replayNonceFor } = useReplayNonces()
    const currentReplayKey = phase === 'intro' ? `step-${step}` : phase === 'practice' ? `trial-${trialIndex}` : phase === 'finale' ? 'finale' : `adj-${adjStep}`
    const handleReplay = () => bumpNonce(currentReplayKey)

    const correctSideFor = (cfg: TrialConfig): SideId => (cfg.askFor === 'hyp' ? 'hyp' : cfg.askFor === 'adjacent' ? adjacentLegOf(cfg.alphaVertex) : oppositeLegOf(cfg.alphaVertex))
    const currentCorrectSide = correctSideFor(trialConfigs[trialIndex])

    const handleSideClick = (side: SideId) => {
        if (checked) return
        if (wrongTried.includes(side)) return
        if (side === currentCorrectSide) {
            registerCombo(wrongTried.length === 0)
            showAnswerMeme(true)
            setChecked(true)
            setTrialNextLabel(TRIAL_NEXT[trialIndex % TRIAL_NEXT.length])
        } else {
            playSound(WRONG_ANSWER_SOUND)
            setHadMistake(true)
            showAnswerMeme(false)
            setWrongTried((prev) => [...prev, side])
            setWrongFlash(pickWrongTryPhrase())
        }
    }

    // По прямой просьбе пользователя "Прилежащий катет" вводится ПОСЛЕ
    // блока 1 практики (не в самом начале урока, не в конце) — поэтому
    // клик "Дальше" на ПОСЛЕДНЕМ задании блока 1 (idx === PRACTICE1_COUNT-1)
    // ведёт не в следующее задание и не сразу в конец урока, а в
    // "adjacent"-фазу (AdjacentSwapScene); та, закончившись
    // (handleAdjacentNext ниже), сама возвращает в практику — на первое
    // задание блока 2. Настоящее завершение урока происходит здесь же,
    // просто теперь на ПОСЛЕДНЕМ задании блока 2 (idx === trialConfigs.
    // length-1), а не сразу после блока 1.
    const handleNextTrial = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            const isEndOfBlock1 = trialIndex === PRACTICE1_COUNT - 1
            if (isEndOfBlock1) {
                setAdvancing(false)
                setPhase('adjacent')
                return
            }
            if (trialIndex + 1 >= trialConfigs.length) {
                setAdvancing(false)
                setPhase('finale')
                return
            }
            setTrialIndex((i) => i + 1)
            setChecked(false)
            setWrongTried([])
            setWrongFlash(null)
            setAdvancing(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    const finish = () => {
        const isFullyCorrect = !hadMistake
        onComplete(isFullyCorrect)
        onAnswer(isFullyCorrect ? 'right' : 'wrong')
    }

    // Клик "Дальше" в adjacent-фазе — та же пауза, что и у handleIntroNext/
    // handleNextTrial. ADJACENT_STEPS===1 (единственная сцена, adj-0) —
    // урок здесь НЕ заканчивается (в отличие от более ранней версии этого
    // разбора, когда "прилежащий катет" был последней сценой урока): по
    // прямой просьбе пользователя после него идёт блок 2 практики, поэтому
    // handleAdjacentNext просто возвращает в практику на первое задание
    // блока 2 (trialIndex было PRACTICE1_COUNT-1, становится PRACTICE1_
    // COUNT) — настоящее завершение теперь только в handleNextTrial выше.
    const handleAdjacentNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            setPhase('practice')
            setTrialIndex((i) => i + 1)
            setChecked(false)
            setWrongTried([])
            setWrongFlash(null)
            setAdvancing(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    // Клик "Дальше" в обучающей части — единственный способ продвинуться
    // (никакого автопроигрыша). На последнем шаге переводит в практику.
    // Пауза (advancing) — ДО применения следующего шага, чтобы новая
    // сцена (например zoom-эффект) не начиналась вплотную к клику.
    const handleIntroNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            if (step + 1 >= INTRO_STEPS) {
                setPhase('practice')
            } else {
                setStep((s) => s + 1)
                setStepReady(false)
            }
            setAdvancing(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }

    // Подпись кнопки "Дальше" — иногда варьируется (см. WALKTHROUGH_NEXT_
    // PHRASES); пересчитывается на каждый НОВЫЙ шаг/задание, а не на любой
    // ре-рендер, иначе текст менялся бы "на лету" под уже видимой кнопкой.
    // Случайный выбор — ТОЛЬКО после монтирования (useEffect), не в самом
    // рендере/useMemo: тот выполняется и при SSR, и при первом клиентском
    // рендере независимо — Math.random() даёт разные значения на сервере
    // и клиенте и ломает гидратацию (тот же класс бага, что уже не раз
    // документирован в CLAUDE.md для случайного текста, видимого в SSR-HTML).
    // trialNextLabel выставляется ПРЯМО в handleSideClick, не эффектом на
    // trialIndex — раз "Дальше" появляется только ПОСЛЕ верного клика
    // (режим "пробуй, пока не угадаешь"), тон всегда поздравительный.
    // Подписи кнопок — тезис сцены, а не «Дальше»
    const [trialNextLabel, setTrialNextLabel] = useState('Дальше')

    // Затемнение прошлых сцен + автоскролл к новой (см. useSceneFocus в
    // WalkthroughLog.tsx) — ключи сцен СТАБИЛЬНЫЕ (`step-N`/`trial-N`, без
    // replayNonce), иначе клик "Повторить" сбрасывал бы ref.
    const latestSceneKey = currentReplayKey
    const prevSceneKeyOf = (key: string): string | null => {
        if (key === 'finale') return `trial-${trialConfigs.length - 1}`
        if (key.startsWith('adj-')) {
            const idx = Number(key.slice('adj-'.length))
            // adj-0 (единственная сцена) сидит МЕЖДУ блоками практики — её
            // "предыдущая" сцена всегда последнее задание блока 1, а не
            // последнее задание вообще (то было верно, пока adjacent была
            // последней фазой урока; теперь после неё есть ещё блок 2).
            return idx > 0 ? `adj-${idx - 1}` : `trial-${PRACTICE1_COUNT - 1}`
        }
        if (key.startsWith('trial-')) {
            const idx = Number(key.slice('trial-'.length))
            // Первое задание блока 2 (idx===PRACTICE1_COUNT) — предыдущая
            // сцена в накопительном логе это adj-0 ("Прилежащий катет"),
            // а не соседнее по индексу trial-(PRACTICE1_COUNT-1) напрямую.
            if (idx === PRACTICE1_COUNT) return 'adj-0'
            return idx > 0 ? `trial-${idx - 1}` : `step-${INTRO_STEPS - 1}`
        }
        if (key.startsWith('step-')) {
            const idx = Number(key.slice('step-'.length))
            return idx > 0 ? `step-${idx - 1}` : null
        }
        return null
    }
    const contentSettled = phase === 'intro' ? stepReady : phase === 'practice' ? checked : phase === 'finale' ? finaleReady : adjStepReady
    // topPaddingVh=6 (было 22 по умолчанию) — по прямой просьбе пользователя
    // "рисовать треугольник выше": шаг 0 (голый треугольник, compact
    // viewBox, см. RightTriangleDiagram.compact) — короткая сцена, и
    // стандартные 22vh пустого места перед ней оставляли слишком большой
    // отступ сверху. Остальные шаги/тренировка по-прежнему центрируются
    // тем же скроллом (см. delta в useSceneFocus) — уменьшился только
    // стартовый ЗАПАС места, а не сама логика центрирования.
    const { isActive: isSceneActive, sceneRef } = useSceneFocus(latestSceneKey, contentSettled)
    const canGoBack = prevSceneKeyOf(latestSceneKey) !== null

    // "Назад" — по прямой просьбе пользователя (2026-09-19) РЕАЛЬНЫЙ откат
    // на предыдущую сцену (не просто "полистать взглядом"): состояние
    // step/trialIndex/phase откатывается на target, answer этой сцены
    // сбрасывается (можно ответить заново), nonce цели бампается (её
    // содержимое ПЕРЕМОНТИРУЕТСЯ — Typewriter/DiagramBlock/подсветка
    // стороны проигрываются заново). Сцены ПОСЛЕ target (в т.ч. та, с
    // которой кликнули "назад") сами исчезают из DOM — рендер-условие
    // `step >= i`/`trialIndex+1` уже не покрывает их, отдельно "стирать"
    // ничего не нужно.
    // Применить состояние ЛЮБОЙ сцены по её ключу — общая точка для
    // "назад" (откат на СОСЕДНЮЮ предыдущую) и админской карты сцен
    // (прыжок в ПРОИЗВОЛЬНУЮ, не обязательно соседнюю, см. ниже) — раньше
    // это было только внутри handleBack, здесь вынесено, чтобы не
    // дублировать те же 3 ветки применения состояния дважды.
    const jumpToScene = (target: string) => {
        if (advancing) return
        bumpNonce(target)
        if (target === 'finale') {
            setPhase('finale')
            setTrialIndex(trialConfigs.length - 1)
            setChecked(true)
            setFinaleReady(false)
        } else if (target.startsWith('adj-')) {
            const idx = Number(target.slice('adj-'.length))
            setPhase('adjacent')
            setAdjStep(idx)
            setAdjStepReady(false)
        } else if (target.startsWith('trial-')) {
            const idx = Number(target.slice('trial-'.length))
            setPhase('practice')
            setTrialIndex(idx)
            setChecked(false)
            setWrongTried([])
            setWrongFlash(null)
        } else if (target.startsWith('step-')) {
            const idx = Number(target.slice('step-'.length))
            setPhase('intro')
            setStep(idx)
            setStepReady(false)
        }
    }

    const handleBack = () => {
        const target = prevSceneKeyOf(latestSceneKey)
        if (!target) return
        jumpToScene(target)
    }

    // ===== Админская "карта этапов" — теперь ШАБЛОННЫЙ переиспользуемый
    // AdminSceneMap (components/geometry/WalkthroughLog.tsx, см. его
    // комментарий) — здесь остаётся только СПИСОК пунктов, вся логика
    // позиционирования/автоскролла живёт в самом компоненте. Раньше на
    // тренировку был один кружок на всё (нельзя было прыгнуть на
    // конкретное задание), потом — по кружку на каждое из 4 заданий
    // (карта разрослась до 11 пунктов); по прямой просьбе пользователя
    // ("сократить количество этапов на карте") тренировочный блок снова
    // ОДИН пункт — но теперь ещё и особого, "тренировочного" красного
    // цвета (MAP_PRACTICE_COLOR), а не того же цвета, что и обучающие
    // шаги. Сцены ПОСЛЕ практики (adjacent-фаза) — снова обычный серый
    // MAP_INTRO_COLOR, как и вводные шаги (раньше был отдельный ADJACENT_
    // LEG_COLOR — тот остаётся только у подсветки САМОЙ диаграммы/стикера
    // "прилежащий", не у точки на карте).
    const sceneMapEntries: AdminMapEntry[] = [
        ...Array.from({ length: INTRO_STEPS }, (_, i) => ({
            dotKey: `step-${i}`,
            label: ['Треугольник', 'Прямой угол', 'Гипотенуза', 'Угол α', 'Противолежащий катет'][i] ?? `Шаг ${i + 1}`,
            jumpKey: `step-${i}`,
            isActive: phase === 'intro' && step === i,
            color: MAP_INTRO_COLOR,
        })),
        // Блок 1 практики — ОТДЕЛЬНЫЙ пункт карты (этап 6), не общий на всю
        // практику: теперь между двумя блоками практики стоит сцена
        // "Прилежащий катет" (этап 7), и по прямой просьбе пользователя
        // карта должна отражать эту структуру (6 → блок 1, 7 → прилежащий
        // катет, 8 → блок 2), а не сваливать оба блока в один пункт 6.
        {
            dotKey: 'practice-block-1',
            label: `Тренировка 1 (${PRACTICE1_COUNT} заданий)`,
            jumpKey: 'trial-0',
            isActive: phase === 'practice' && trialIndex < PRACTICE1_COUNT,
            color: MAP_PRACTICE_COLOR,
        },
        ...Array.from({ length: ADJACENT_STEPS }, (_, i) => ({
            dotKey: `adj-${i}`,
            label: ['Прилежащий катет'][i] ?? `Adj ${i + 1}`,
            jumpKey: `adj-${i}`,
            isActive: phase === 'adjacent' && adjStep === i,
            color: MAP_INTRO_COLOR,
        })),
        // Блок 2 практики — этап 8, jumpKey сразу на первое задание блока 2
        // (не trial-0), чтобы прыжок с карты не откатывал обратно в блок 1.
        {
            dotKey: 'practice-block-2',
            label: `Тренировка 2 (${PRACTICE2_COUNT} задания)`,
            jumpKey: `trial-${PRACTICE1_COUNT}`,
            isActive: phase === 'practice' && trialIndex >= PRACTICE1_COUNT && trialIndex < BLOCK3_START,
            color: MAP_PRACTICE_COLOR,
        },
        {
            dotKey: 'practice-block-3',
            label: `Всё вперемешку (${MIXED.length} заданий)`,
            jumpKey: `trial-${BLOCK3_START}`,
            isActive: phase === 'practice' && trialIndex >= BLOCK3_START,
            color: MAP_PRACTICE_COLOR,
        },
        { dotKey: 'finale', label: 'Финал', jumpKey: 'finale', isActive: phase === 'finale', color: MAP_INTRO_COLOR },
    ]

    // Одна задача практики (и блок 1 — только противолежащий, и блок 2 —
    // только прилежащий, см. TrialConfig.askFor) — вынесена в функцию,
    // т.к. теперь рендерится ДВУМЯ отдельными .map() (см. return ниже, JSX
    // блока 2 идёт ПОСЛЕ сцены "Прилежащий катет" в накопительном логе, не
    // одним общим списком с блоком 1).
    const renderTrial = (i: number) => {
        const cfg = trialConfigs[i]
        const isCurrent = i === trialIndex
        const isDone = i < trialIndex || (isCurrent && checked)
        const correctSide = correctSideFor(cfg)
        const askForWord = cfg.askFor === 'hyp' ? 'гипотенузе' : cfg.askFor === 'adjacent' ? 'прилежащему' : 'противолежащему'
        const askForColor = cfg.askFor === 'hyp' ? HYPOTENUSE_COLOR : cfg.askFor === 'adjacent' ? ADJACENT_LEG_COLOR : LEG_COLOR
        return (
            <SceneWrapper key={`trial-${i}`} innerRef={sceneRef(`trial-${i}`)} active={isSceneActive(`trial-${i}`)}>
            <div key={`trial-${i}-${replayNonceFor(`trial-${i}`)}`} className="w-full flex flex-col gap-3">
                {/* "N из M" — отдельная цветная плашка (не часть печатаемого
                    текста). Слово-цель ("противолежащему"/"прилежащему") —
                    боксовый стикер (см. Sticker/TypedLineWithSticker выше),
                    цвет совпадает с тем, каким этот катет подписан на
                    диаграмме (зелёный LEG_COLOR / розовый ADJACENT_LEG_
                    COLOR) — по прямой просьбе пользователя ВЗАМЕН старого
                    текстовыделителя (HighlightWord), единственного места в
                    этом разборе, где он использовался. */}
                {i === BLOCK3_START && <div className="w-full text-center text-lg font-black text-[#F2F7FB]">А теперь всё вперемешку. Не расслабляемся</div>}
                {/* сложность — столбиком справа от вопроса, а рисунку отдаём всю ширину */}
                <TrialDifficulty n={i + 1} total={trialConfigs.length}>
                    <div className="flex flex-col items-start gap-3 w-full">
                        <TrialCounter n={i + 1} total={trialConfigs.length} />
                    <TypedLineWithSticker
                        className="w-full text-center text-xl md:text-2xl font-bold text-[#F2F7FB]"
                        before="Кликни по "
                        plainTextForTyping={askForWord}
                        stickerContent={askForWord}
                        stickerColor={askForColor}
                        after={cfg.askFor === 'hyp' ? '.' : ' катету.'}
                    />
                    </div>
                </TrialDifficulty>
                {/* -mt: колонка со сложностью выше вопроса, поэтому рисунок подтягиваем ближе */}
                <div className="w-full -mt-5"><DiagramBlock>
                    <RightTriangleDiagram
                        fill
                        rotationDeg={cfg.rotationDeg}
                        mirror={cfg.mirror}
                        rightAngleMarkShown
                        alphaVertex={cfg.alphaVertex}
                        interactive={isCurrent && !checked}
                        onSideClick={isCurrent ? handleSideClick : undefined}
                        wrongSides={isCurrent ? wrongTried : []}
                        correctSide={correctSide}
                        checked={isDone}
                    />
                </DiagramBlock></div>
                {/* Режим "пробуй, пока не угадаешь" — неверный клик красит
                    сторону красным и блокирует её (см. RightTriangleDiagram.
                    wrongSides), но НЕ завершает задание; wrongFlash —
                    персистентное сообщение под диаграммой (не гаснет по
                    таймеру, остаётся до следующего клика). */}
                {isCurrent && !checked && wrongFlash && (
                    <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold w-full justify-center bg-[#DC605B22] text-[#DC605B]">
                        <X className="w-5 h-5" /> {wrongFlash}
                    </div>
                )}
                {isDone && (
                    <FieryFeedbackBanner fiery={isCurrent && isFieryMilestoneTrial(i)}>
                        <Check className="w-5 h-5" /> {pickTrialFeedback(cfg)}
                    </FieryFeedbackBanner>
                )}
                {/* Конфетти на верный ответ — по прямой просьбе пользователя,
                    во всех step-by-step разборах (см. LocalAnswerConfetti).
                    Только пока это ТЕКУЩЕЕ задание И мы ещё в самой
                    практике — естественно размонтируется при переходе к
                    следующему заданию ИЛИ (для ПОСЛЕДНЕГО задания блока,
                    у которого trialIndex/isCurrent больше не меняются) при
                    переходе в adjacent-фазу — без явной проверки phase
                    конфетти иначе осталось бы висеть бессрочно. */}
                {isCurrent && isDone && phase === 'practice' && <LocalAnswerConfetti />}
            </div>
            </SceneWrapper>
        )
    }

    return (
        <div className={`w-full mx-auto flex flex-row items-start gap-3 ${isAdmin ? 'max-w-[46rem]' : 'max-w-2xl'}`}>
        <div className="min-w-0 flex-1 flex flex-col items-center gap-4">
            <div className="w-full flex flex-col gap-4">
                {/* Шаг 0 — просто треугольник. Заголовок вопроса ("Что такое
                    синус угла?") здесь НЕ дублируется — его уже показывает
                    облако маскота над карточкой (TrainerMascot.taskMessage),
                    свой <h2> с тем же текстом раньше был лишним повтором. */}
                <SceneWrapper key="step-0" innerRef={sceneRef('step-0')} active={isSceneActive('step-0')}>
                    <Fragment key={`step-0-${replayNonceFor('step-0')}`}>
                        {/* compact — узкий viewBox без запаса под произвольный
                            поворот (тут его и не будет — просто голый
                            треугольник, никакого zoomFocus/вращения), по
                            прямой просьбе пользователя убрать огромный
                            пустой отступ сверху/снизу на самой первой сцене. */}
                        <div className={DIAGRAM_COMPACT}><DiagramBlock><RightTriangleDiagram {...INTRO_BOUNDS} alphaShown={false} /></DiagramBlock></div>
                        <TypedLine
                            className="w-full text-base md:text-lg text-[#F2F7FB]"
                            text="Это прямоугольный треугольник"
                            onSettled={() => setStepReady(true)}
                        />
                    </Fragment>
                </SceneWrapper>

                {/* Шаг 1 — появляется маркер прямого угла (с zoom-эффектом
                    "смотри сюда" — камера ненадолго приближается к углу,
                    рисует маркер, затем ПОЛНОСТЬЮ отдаляется обратно — и
                    только ПОСЛЕ этого, поочерёдно, а не одновременно с
                    зум-аутом, появляются зелёные подписи "катет" на обеих
                    сторонах, см. RightTriangleDiagram). Слово "катетами" в
                    тексте ниже — просто жирным зелёным (без текстовыделителя,
                    по прямой просьбе пользователя убрать этот эффект). */}
                {step >= 1 && (
                    <SceneWrapper key="step-1" innerRef={sceneRef('step-1')} active={isSceneActive('step-1')}>
                        <Fragment key={`step-1-${replayNonceFor('step-1')}`}>
                            <Step1Scene onSettled={() => setStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Шаг 2 — гипотенуза (ключевая фраза, подпись вдоль стороны).
                    Текст ждёт, пока диаграмма сама себя доиграет (Step2Scene). */}
                {step >= 2 && (
                    <SceneWrapper key="step-2" innerRef={sceneRef('step-2')} active={isSceneActive('step-2')}>
                        <Fragment key={`step-2-${replayNonceFor('step-2')}`}>
                            <Step2Scene onSettled={() => setStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Шаг 3 — выбираем угол α (тоже с zoom-эффектом на саму
                    вершину, где рисуется дуга угла) — текст ждёт полного
                    zoom-цикла (Step3Scene). */}
                {step >= 3 && (
                    <SceneWrapper key="step-3" innerRef={sceneRef('step-3')} active={isSceneActive('step-3')}>
                        <Fragment key={`step-3-${replayNonceFor('step-3')}`}>
                            <Step3Scene onSettled={() => setStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Шаг 4 — противолежащий катет: стрелка от α, см. Step4Scene. */}
                {step >= 4 && (
                    <SceneWrapper key="step-4" innerRef={sceneRef('step-4')} active={isSceneActive('step-4')}>
                        <Fragment key={`step-4-${replayNonceFor('step-4')}`}>
                            <Step4Scene onSettled={() => setStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* (phase === 'practice' || 'adjacent') — не только
                    'practice': как только фаза переходит в 'adjacent'
                    (блок 1 практики пройден), уже показанные задания НЕ
                    должны исчезать из DOM (тот же принцип "накопительного
                    лога", что и у шагов 0-4 выше, которые вообще не
                    проверяют phase) — просто тускнеют, как и остальные
                    пройденные сцены. Блок 1 (i < PRACTICE1_COUNT) и блок 2
                    (i >= PRACTICE1_COUNT) — ДВА отдельных .map(), а не один
                    общий: между ними в накопительном логе стоит сцена
                    "Прилежащий катет" (adj-0, см. ниже), JSX-порядок здесь
                    ЭТО и есть визуальный/хронологический порядок. */}
                {phase !== 'intro' &&
                    Array.from({ length: Math.min(trialIndex + 1, PRACTICE1_COUNT) }).map((_, i) => renderTrial(i))}

                {/* Сцена "Прилежащий катет" (AdjacentSwapScene) — ПОСЛЕ
                    блока 1, ПЕРЕД блоком 2 практики (по прямой просьбе
                    пользователя ввести второе название катета не сразу, а
                    когда первое уже закреплено). Раньше здесь была ещё и
                    отдельная recap-сцена (adj-0, AdjacentRecapScene) —
                    убрана как избыточная. Условие — `phase === 'adjacent'`
                    (сцена ещё показывается сейчас) ИЛИ `trialIndex >=
                    PRACTICE1_COUNT` (сцена уже пройдена, мы в блоке 2) —
                    в отличие от прежней версии, где adjacent была ПОСЛЕДНЕЙ
                    фазой урока и достаточно было проверить только
                    `phase === 'adjacent'`. */}
                {(phase === 'adjacent' || trialIndex >= PRACTICE1_COUNT) && (
                    <SceneWrapper key="adj-0" innerRef={sceneRef('adj-0')} active={isSceneActive('adj-0')}>
                        <Fragment key={`adj-0-${replayNonceFor('adj-0')}`}>
                            <AdjacentSwapScene onSettled={() => setAdjStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                )}

                {/* Блок 2 практики (PRACTICE1_COUNT..trialConfigs.length-1)
                    — доступен только после того, как adjacent-фаза уже
                    пройдена хотя бы раз (trialIndex >= PRACTICE1_COUNT),
                    см. handleAdjacentNext. */}
                {trialIndex >= PRACTICE1_COUNT &&
                    Array.from({ length: trialIndex + 1 - PRACTICE1_COUNT }).map((_, j) => renderTrial(PRACTICE1_COUNT + j))}

                {phase === 'finale' && (
                    <SceneWrapper key="finale" innerRef={sceneRef('finale')} active={isSceneActive('finale')}>
                        <div key={`finale-${replayNonceFor('finale')}`} className="w-full flex flex-col gap-4">
                            <SceneRunner parts={FINALE} onSettled={() => setFinaleReady(true)} />
                        </div>
                    </SceneWrapper>
                )}
            </div>

            {phase === 'intro' ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button type="button" onClick={handleIntroNext} disabled={!stepReady || advancing} className={walkthroughButtonClass(stepReady && !advancing)} style={walkthroughButtonStyle(stepReady && !advancing)}>
                        {INTRO_NEXT[step]}
                    </button>
                </div>
            ) : phase === 'practice' ? (
                checked ? (
                    <div className="w-full flex items-center gap-2">
                        <ReplayButton onClick={handleReplay} disabled={advancing} />
                        <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                        <button type="button" onClick={handleNextTrial} disabled={advancing} className={walkthroughButtonClass(!advancing)} style={walkthroughButtonStyle(!advancing)}>
                            {/* "Готово" здесь больше НЕ используется — после
                                тренировки идёт ещё adjacent-фаза (см. ниже),
                                значит ни один клик в практике не является
                                настоящим концом урока. */}
                            {trialNextLabel}
                        </button>
                    </div>
                ) : null
            ) : phase === 'finale' ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={() => { setFinaleReady(false); handleReplay() }} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button type="button" onClick={finish} disabled={!finaleReady} className={walkthroughButtonClass(finaleReady)} style={walkthroughButtonStyle(finaleReady)}>
                        Теперь катеты не спутаю
                    </button>
                </div>
            ) : (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button type="button" onClick={handleAdjacentNext} disabled={!adjStepReady || advancing} className={walkthroughButtonClass(adjStepReady && !advancing)} style={walkthroughButtonStyle(adjStepReady && !advancing)}>
                        {/* Никогда "Готово" — adjacent-фаза больше не
                            заканчивает урок (см. handleAdjacentNext), после
                            неё всегда идёт блок 2 практики. */}
                        Прилежащий прилёг рядом
                    </button>
                </div>
            )}
        </div>

        {/* Шаблонная переиспользуемая карта этапов (см. её комментарий в
            WalkthroughLog.tsx) — одна строка вместо ref/effect-обвязки,
            видна ТОЛЬКО isAdmin, обычным ученикам не рендерится вовсе. */}
        <WalkProgress entries={sceneMapEntries} />
        {isAdmin && <AdminSceneMap entries={sceneMapEntries} onJump={jumpToScene} disabled={advancing} />}
        </div>
    )
}
