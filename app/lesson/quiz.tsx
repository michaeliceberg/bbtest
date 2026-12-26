// app/lesson/quiz.tsx

'use client';

import { motion } from "framer-motion";
import { playSound, preloadSound, WRONG_ANSWER_SOUND } from "@/lib/sound";
import { rightAudioList, wrongAudioList } from "@/lib/memeAudio";
import { SuperType, challengeOptions, challengeProgress, challenges } from "@/db/schema";
import { useEffect, useState, useTransition, useRef } from "react";
import { Header } from "./header";
import { QuestionBubble } from "./question-bubble";
import { Challenge } from "./challenge";
import { KeyboardInput } from "./keyboard-input";
import { Footer } from "./footer";
import { upsertChallengeProgress } from "@/actions/challenge-progress";
import { advanceEgeMove } from "@/actions/ege-move";
import { showEgeGain } from "@/components/ege-gain-toast";
import { showFreezeSaved } from "@/components/game-notices";
import { showCatCall } from "@/components/cat-call-toast";
import { toast } from "sonner";
import {useWindowSize} from "react-use";

import Image from "next/image";
import { ResultCard } from "./result-card";
import { useRouter } from "next/navigation";
import Confetti from 'react-confetti'
import { checkAchievements } from "@/lib/achievementsClient";
import { LivesShop } from "@/components/lives-shop";
import { HintLamp, HintProvider } from "@/components/hint-button";
import { TypeSceneWalk } from "@/app/t-lesson/[t_lessonId]/type-scenewalk";
import { LoseHeartModal } from "@/components/modals/lose-heart-modal";
import { Button } from "@/components/ui/button";
import { useWrongAnswerModal } from "@/store/use-wronganswer-modal";
import { useRightAnswerModal } from "@/store/use-rightanswer-modal";
import { ChallengeNav } from "./challenge-nav";
import { vibrate } from "@/lib/haptics";
import { useAchievementStore } from "@/store/use-achievement-store";
import { useStreakCelebrationStore } from "@/store/use-streak-celebration-store";
import { useLevelUpStore } from "@/store/use-level-up-store";
import Link from "next/link";
import { ChevronRight, Footprints } from "lucide-react";
import { LOTTIE_SKILL_ASK_LIST, getRandomLottie } from "@/src/constants/lottieConstants";
import { HighlightedNumbersText } from "@/components/HighlightedNumbersText";
import { getSkillTier, SKILL_PRACTICING_COLOR, SKILL_READY_GRADIENT, SKILL_READY_BORDER } from "@/lib/skillTier";
import { detectPanelOrientation, PanelOrientation } from "@/lib/graphPanel";
import { SolveModeChoice } from "@/components/geometry/SolveModeChoice";
import { TrapezoidWalkthrough } from "@/components/geometry/TrapezoidWalkthrough";
import { TangentialQuadWalkthrough } from "@/components/geometry/TangentialQuadWalkthrough";
import { CubicGuided } from "@/components/geometry/cubic-guided";
import { parseCubic } from "@/lib/guided/cubic";
import Lottie from '@/components/lottie-player'
import { reportGagaAnswer } from '@/components/gaga-buddy'

// Lottie грузится через общую обёртку (JSON — по URL, не в бандле)


// Реестр интерактивных разборов по шагам — id задачи → её компонент.
// Раньше был единственный захардкоженный WALKTHROUGH_CHALLENGE_ID/
// TrapezoidWalkthrough (единственный живой пример); при появлении
// ВТОРОГО разбора (TangentialQuadWalkthrough) обобщено в реестр, чтобы
// не плодить отдельную ветку if/else на каждую новую задачу. Живёт вне
// компонента — статичные данные, не должны пересоздаваться на каждый
// рендер.
const WALKTHROUGH_REGISTRY: Record<number, React.ComponentType<{ onComplete: (allCorrect: boolean) => void }>> = {
    1679: TrapezoidWalkthrough,        // Трапеция — курс "ЕГЭ Математика Профиль"
    4594: TangentialQuadWalkthrough,   // Вписанная окружность в четырёхугольник
}

// Бейдж-ссылка на тему тренажёра, привязанную к текущей задаче — раньше
// жил внизу карточки задачи (app/lesson/question-bubble.tsx), пользователь
// попросил перенести его наверх, рядом с названием урока, и сделать явную
// кнопку-переход, а не кликабельную, но неочевидную пилюлю. Процент и
// сама кнопка "Перейти в тренажёр" — два отдельных визуальных элемента
// (по просьбе пользователя "85% обособленно, а правее кнопка"), но обе
// части одной ссылки — клик по любой из них ведёт в тренажёр.
const TrainerHeaderLink = ({ tag, unitColor }: { tag: { id: number; title: string; percentage: number }; unitColor: { button: string; bottom: string } }) => {
    const tier = getSkillTier(tag.percentage);
    const [askAnimation] = useState(() => getRandomLottie(LOTTIE_SKILL_ASK_LIST));

    if (tier === 'locked') {
        return (
            <Link
                href={`/t-lesson/${tag.id}`}
                title={`Скилл тренажёра: ${tag.title}`}
                className="flex items-center gap-1.5 shrink-0 pl-0.5 pr-2.5 py-0.5 rounded-xl border-2 border-b-4 active:border-b-2 transition-colors"
                style={{ backgroundColor: `${unitColor.button}14`, borderColor: `${unitColor.button}55`, color: unitColor.button }}
            >
                <Lottie className="w-6 h-6 shrink-0" animationData={askAnimation} loop />
                <span className="text-xs font-medium">Пройди тренажёр</span>
            </Link>
        );
    }

    const isReady = tier === 'ready';
    const dividerColor = isReady ? 'rgba(245, 240, 255, 0.35)' : `${SKILL_PRACTICING_COLOR}55`;
    const buttonStyle = isReady
        ? {
            background: SKILL_READY_GRADIENT,
            borderColor: SKILL_READY_BORDER,
            color: '#F5F0FF',
            boxShadow: '0 0 10px -3px rgba(167, 139, 250, 0.55)',
        }
        : {
            backgroundColor: `${SKILL_PRACTICING_COLOR}1F`,
            borderColor: `${SKILL_PRACTICING_COLOR}66`,
            color: SKILL_PRACTICING_COLOR,
        };

    // Процент и переход — раньше два отдельных элемента (число само по
    // себе + рядом кнопка), пользователь попросил объединить в одну
    // кнопку вида "( 85% | Перейти в тренажёр › )" — разделитель-палочка
    // между числом и текстом вместо раздельных блоков. Форма — та же
    // "псевдо-3D" кнопка, что у клавиш KEYBOARD (rounded-xl, border-2
    // border-b-4/active:border-b-2), а не пилюля.
    return (
        <Link
            href={`/t-lesson/${tag.id}`}
            title={`Скилл тренажёра: ${tag.title}${isReady ? ' — готов' : ' — нужна практика'}`}
            className="flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-xl border-2 border-b-4 active:border-b-2 text-xs font-semibold shrink-0 transition-colors"
            style={buttonStyle}
        >
            <span className="font-extrabold">{tag.percentage}%</span>
            <span className="w-px self-stretch" style={{ backgroundColor: dividerColor }} />
            <span className="flex items-center gap-1">
                Перейти в тренажёр
                <ChevronRight className="w-3.5 h-3.5" />
            </span>
        </Link>
    );
};

// Доля заданий ASSIST с числовым ответом, которые показываем как KEYBOARD
// вместо сетки вариантов — для разнообразия UI. Сам тип в БД не меняется.
const KEYBOARD_RATIO_PERCENT = 30

type Props = {
    initialPercentage: number
    initialHearts: number
    initialLessonId: number
    initialLessonChallenges: (typeof challenges.$inferSelect & {
        completed: boolean
        challengeOptions: typeof challengeOptions.$inferSelect[]
        skillTags: { id: number; title: string; percentage: number }[]
    })[]
    userSubscription: any
    challengeProgress: typeof challengeProgress.$inferSelect[] 
    lessonTitle: string
    oldCourseProgress: SuperType
    activeCourseTitle: string
    hwChallengeIds?: number[]
    dailyChallengeIds?: number[]
    courseId: number
    unitColor: { button: string; bottom: string }
    // «Ход» по башне ЕГЭ (/move/[id]/tasks): на финале — «Дальше» в ход, а не на /learn.
    moveId?: number | null
    moveTarget?: number
    forceKeyboardIds?: number[]
    isAdmin?: boolean
}

const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
};

// Анимационные варианты для контента
const contentVariants = {
    initial: (direction: number) => ({
        opacity: 0,
        x: direction > 0 ? 40 : -40,
        y: 0,
    }),
    animate: {
        opacity: 1,
        x: 0,
        y: 0,
        transition: {
            type: "tween",
            duration: 0.25,
            ease: "easeInOut"
        }
    },
    exit: (direction: number) => ({
        opacity: 0,
        x: direction > 0 ? -40 : 40,
        y: 0,
        transition: {
            duration: 0.2
        }
    })
};

export const Quiz = ({
    initialPercentage,
    initialHearts,
    initialLessonId,
    initialLessonChallenges,
    userSubscription,
    challengeProgress: savedProgress,
    lessonTitle,
    oldCourseProgress,
    activeCourseTitle,
    hwChallengeIds,
    dailyChallengeIds,
    courseId,
    unitColor,
    moveId,
    moveTarget,
    forceKeyboardIds,
    isAdmin = false,
}: Props) => {
    const [livesOpen, setLivesOpen] = useState(false)
    const openHeartsModal = () => setLivesOpen(true)
    const livesShop = <LivesShop open={livesOpen} onClose={() => setLivesOpen(false)} onChange={(n) => setHearts(n)} />
    const { open: openWrongModal } = useWrongAnswerModal()
    const { openR: openRightModal } = useRightAnswerModal()
    const showAchievement = useAchievementStore((state) => state.showAchievement)
    const showStreakCelebration = useStreakCelebrationStore((state) => state.showStreakCelebration)
    const showLevelUp = useLevelUpStore((state) => state.showLevelUp)

    // Повторное прохождение решённого урока: проходим с нуля, прогресс этой попытки живёт только здесь
    // (сервер за решённую задачу ничего не начисляет и не отнимает).
    const [replay] = useState(() => !moveId && initialPercentage === 100)
    const [replayProgress, setReplayProgress] = useState<Props['challengeProgress']>([])
    const challengeProgress = replay ? replayProgress : savedProgress
    const trackReplay = (challengeId: number, doneRight: boolean) => {
        if (!replay) return
        setReplayProgress((prev) => [
            ...prev.filter((p) => p.challengeId !== challengeId),
            { id: challengeId, userId: '', challengeId, completed: true, doneRight, dateDone: new Date() } as Props['challengeProgress'][number],
        ])
    }

    const { width, height } = useWindowSize()
    const router = useRouter()


    const [pending, startTransition] = useTransition()
    const [lessonId] = useState(initialLessonId)
    const [hearts, setHearts] = useState(initialHearts)
    const [percentage, setPercentage] = useState(() => {
        return initialPercentage === 100 ? 0 : initialPercentage
    })
    const [challenges] = useState(initialLessonChallenges)
    const [showMascotCorrect, setShowMascotCorrect] = useState(false)
    const [showMascotWrong, setShowMascotWrong] = useState(false)
    const [animationDirection, setAnimationDirection] = useState(1)

    const challengesDoneWrong = challengeProgress.filter((el) => el.doneRight === false)
    const challengesIds = challenges.map(el => el.id)
    const challengesDone = challengeProgress.filter((el) => challengesIds.includes(el.challengeId))
    const wrongChallengesId = challengesDoneWrong.map(a => a.challengeId)
    const doneChallengesId = challengesDone.map(a => a.challengeId)
    const challengesInLessonThatIsNOTDone = challenges.filter((el) => !doneChallengesId.includes(el.id))
    // Отвечены, но ни разу не верно. Пока такие есть, урок не «завершён»: ученик их перерешивает,
    // иначе не набрать 4 верных для следующего урока (2026-12-02: ученик застрял на финальном экране с 2 ошибками).
    const doneRightIds = new Set(challengesDone.filter((el) => el.doneRight === true).map((el) => el.challengeId))
    const challengesToRetry = moveId ? [] : challenges.filter((el) => doneChallengesId.includes(el.id) && !doneRightIds.has(el.id))

    const [activeIndex, setActiveIndex] = useState(
        (challengesInLessonThatIsNOTDone[0] ?? challengesToRetry[0] ?? challenges[0]).id
    )

    const [isDoneWrongChallenge, setIsDoneWrongChallenge] = useState(false)
    const [isDoneChallenge, setIsDoneChallenge] = useState(false)
    const [timesDoneWrong, setTimesDoneWrong] = useState(0)
    const [timesDone, setTimesDone] = useState(0)
    const [dateLastDone, setDateLastDone] = useState(new Date(2025, 4, 1))
    const [selectedOption, setSelectedOption] = useState<number>()
    // Множественный выбор (тип SELECT — "выберите N верных утверждений"):
    // отдельный стейт-набор id, не трогаем selectedOption, чтобы не задеть
    // остальные типы заданий.
    const [selectedOptions, setSelectedOptions] = useState<Set<number>>(new Set())
    // Тип CONSTRUCT ("определите характер изменения") — выбор по одному
    // варианту на каждую физическую величину, ключ — имя величины
    // (закодировано в тексте опции как "величина::вариант").
    const [characterSelections, setCharacterSelections] = useState<Record<string, number>>({})
    const [typedAnswer, setTypedAnswer] = useState('')
    const [status, setStatus] = useState<"correct" | "wrong" | "none">('none')
    // Неверные попытки на текущей задаче: красные варианты блокируются, ученик пробует снова (каждая ошибка — минус жизнь).
    const [wrongPickIds, setWrongPickIds] = useState<Set<number>>(new Set())
    const [loseHeart, setLoseHeart] = useState<{ hearts: number; text?: string } | null>(null)
    // Задачи, чей прогресс (полоса) уже засчитан в этой сессии — повторная попытка не двигает полосу второй раз.
    const countedRef = useRef<Set<number>>(new Set())
    const [options, setOptions] = useState<typeof challengeOptions.$inferSelect[]>([])
    // Интерактивные разборы по шагам (см. WALKTHROUGH_REGISTRY выше) — null =
    // ещё не выбрано (показываем экран выбора режима), 'self'/'guided' —
    // выбранный режим на ЭТУ попытку.
    const [walkthroughMode, setWalkthroughMode] = useState<'self' | 'guided' | null>(null)
    // Флаг "подставили верный ответ программно, надо засчитать" — сам вызов
    // onContinue() отложен в useEffect (ниже, после его определения), а не
    // сразу после setSelectedOption/setTypedAnswer: React не обновляет
    // состояние синхронно, вызов onContinue() в том же тике замкнулся бы на
    // ЕЩЁ СТАРОЕ значение (typedAnswer/selectedOption) — тот же класс
    // stale-closure бага, что уже не раз ловили в этом проекте.
    const [pendingWalkthroughSubmit, setPendingWalkthroughSubmit] = useState(false)

    let [challenge] = challenges.filter(el => el.id == activeIndex)
    const isHWChallenge = hwChallengeIds?.includes(challenge?.id) ?? false;

    // Задача, уже отвеченная (верно или нет), блокируется на 24 часа — та же
    // логика, что открывает/прячет сетку вариантов в Challenge. Без этого
    // кнопка "Ответить" оставалась задизейбленной навсегда даже после того,
    // как Challenge уже открывал варианты для пересдачи.
    // Неверно решённая задача блокировки не имеет: перерешать можно сразу (ценой жизни).
    const canSolve = !dateLastDone || isDoneWrongChallenge || (new Date().getTime() - new Date(dateLastDone).getTime()) > 24 * 60 * 60 * 1000
    // «Решена верно» — только тогда повтор считается практикой (без очков и без потери жизни).
    const solvedRight = isDoneChallenge && !isDoneWrongChallenge

    // Часть заданий ASSIST показываем как KEYBOARD — не переписываем тип в
    // БД (дистракторы остаются на месте для обычного вида), а решаем на
    // лету, детерминированно по id задачи, чтобы при пересдаче вид не
    // менялся. Годится только если ответ — просто число (клавиатура не
    // умеет вводить текст/единицы измерения).
    const effectiveType = (() => {
        if (challenge?.type !== 'ASSIST') return challenge?.type
        const correctText = challenge.challengeOptions?.find((o) => o.correct)?.text?.trim()
        if (!correctText || !/^-?\d+([.,]\d+)?$/.test(correctText)) return challenge.type
        // В ходе задачи на замену и перерешивание после ошибки — только клавиатурой (наугад не подобрать).
        if (forceKeyboardIds?.includes(challenge.id)) return 'KEYBOARD'
        const roll = ((challenge.id * 2654435761) >>> 0) % 100
        return roll < KEYBOARD_RATIO_PERCENT ? 'KEYBOARD' : challenge.type
    })()

    // Звуки через lib/sound.ts (Web Audio): заранее скачиваются и раскодируются,
    // играют без задержки (через HTMLAudioElement на iPhone звук запаздывал).
    // /finish.wav в проекте нет — звук финала молча не играет (так было и раньше).
    // Звуки окон правильного/неправильного ответа (мемы) — тоже заранее,
    // но только здесь, в уроке задачника (сами окна смонтированы на всём сайте).
    useEffect(() => {
        preloadSound('/correct.wav')
        preloadSound(WRONG_ANSWER_SOUND)
        rightAudioList.forEach(preloadSound)
        wrongAudioList.forEach(preloadSound)
    }, [])

    const playFinishSound = () => playSound('/finish.wav')
    const playCorrectSound = () => playSound('/correct.wav')
    const playIncorrectSound = () => playSound(WRONG_ANSWER_SOUND)

    useEffect(() => {
        if (challenges.length === challengesDone.length && challengesToRetry.length === 0) {
            playFinishSound()
        }
    }, [challenges.length, challengesDone.length, challengesToRetry.length])

    const onClickNumber = (num: number) => {
        const newIndex = num - 1;
        if (newIndex > activeIndex) {
            setAnimationDirection(1);
        } else if (newIndex < activeIndex) {
            setAnimationDirection(-1);
        }
        setActiveIndex(newIndex)
        setSelectedOption(undefined)
        setSelectedOptions(new Set())
        setCharacterSelections({})
        setTypedAnswer('')
        setStatus('none')
        setWrongPickIds(new Set())
        setLoseHeart(null)
        setWalkthroughMode(null)
        setIsDoneWrongChallenge(wrongChallengesId.includes(newIndex))
        setIsDoneChallenge(doneChallengesId.includes(newIndex))
        setDateLastDone(challengesDone.filter(el => el.challengeId === newIndex)
            [(challengesDone.filter(el => el.challengeId === newIndex)).length - 1]
            ?.dateDone)
        setTimesDone(doneChallengesId.filter(x => x == newIndex).length)
        setTimesDoneWrong(wrongChallengesId.filter(x => x == newIndex).length)

        let toShuffle = challenges.filter(el => el.id == newIndex)[0].challengeOptions
        Shuffle(toShuffle)
        setOptions(toShuffle)
    }

    const Shuffle = (array: any) => {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
    }

    useEffect(() => {
        if (challenge?.challengeOptions) {
            const randomizeArray = [...challenge.challengeOptions].sort(() => 0.5 - Math.random());
            setOptions(randomizeArray);
        }
    }, [challenge?.challengeOptions]);

    // matching-задачи (CONSTRUCT, Unit 10 физики) с композитной картинкой из
    // N панелей (см. lib/graphPanel.ts) показывают её ВЫРЕЗКАМИ по группам
    // внутри самого задания (app/lesson/character-change.tsx) — общую
    // иллюстрацию над условием в этом случае нужно СПРЯТАТЬ, иначе тот же
    // график будет виден дважды. Считаем один раз здесь (а не внутри
    // character-change.tsx) — тот же результат нужен ОБОИМ местам рендера
    // (иллюстрация сверху / вырезки внутри), два независимых распознавания
    // рисковали бы разъехаться.
    const characterGroupCountForPanelCheck = challenge?.type === 'CONSTRUCT'
        ? new Set((challenge.challengeOptions ?? []).map((o) => o.text.split('::')[0])).size
        : 0
    const [panelOrientation, setPanelOrientation] = useState<PanelOrientation | null>(null)
    useEffect(() => {
        setPanelOrientation(null)
        const src = challenge?.imageSrc
        if (challenge?.type !== 'CONSTRUCT' || !src || characterGroupCountForPanelCheck < 2) return
        let cancelled = false
        const img = new window.Image()
        img.onload = () => {
            if (!cancelled) setPanelOrientation(detectPanelOrientation(img.naturalWidth, img.naturalHeight, characterGroupCountForPanelCheck))
        }
        img.src = src
        return () => { cancelled = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [challenge?.type, challenge?.imageSrc, characterGroupCountForPanelCheck])
    const isGraphPanelMode = panelOrientation !== null

    const onNext = () => {
        setAnimationDirection(1);
        // Все задачи уже отвечены — идём к следующей нерешённой верно, а не по порядку.
        if (challengesInLessonThatIsNOTDone.length === 0 && challengesToRetry.length > 0) {
            const at = challenges.findIndex((c) => c.id === activeIndex)
            const next = [...challenges.slice(at + 1), ...challenges.slice(0, at + 1)]
                .find((c) => c.id !== activeIndex && challengesToRetry.some((r) => r.id === c.id))
            if (next) {
                setActiveIndex(next.id)
                setShowMascotCorrect(false)
                setShowMascotWrong(false)
                return
            }
        }
        setActiveIndex((current) => current + 1)
        setShowMascotCorrect(false)
        setShowMascotWrong(false)
    }

    const isMultiSelect = challenge?.type === 'SELECT'
    const isCharacterChange = challenge?.type === 'CONSTRUCT'

    const onSelect = (id: number) => {
        if (status !== "none") return
        if (isMultiSelect) {
            setSelectedOptions((prev) => {
                const next = new Set(prev)
                if (next.has(id)) {
                    next.delete(id)
                } else {
                    next.add(id)
                }
                return next
            })
            return
        }
        setSelectedOption(id)
    }

    const onSelectCharacter = (quantity: string, optionId: number) => {
        if (status !== "none") return
        setCharacterSelections((prev) => ({ ...prev, [quantity]: optionId }))
    }

    // const onContinue = () => {
    //     if (!selectedOption) return

    //     if (status === 'wrong') {
    //         onNext()
    //         setStatus('none')
    //         setSelectedOption(undefined)
    //         return
    //     }

    //     if (status === 'correct') {
    //         onNext()
    //         setStatus('none')
    //         setSelectedOption(undefined)
    //         return
    //     }

    //     const correctOption = options.find((option) => option.correct)

    //     if (!correctOption) {
    //         return
    //     }

        
    //     if (correctOption && correctOption.id === selectedOption) {
    //         startTransition(() => {
    //             openRightModal()
    //             setShowMascotCorrect(true)
    //             setTimeout(() => setShowMascotCorrect(false), 1500)

    //             upsertChallengeProgress({
    //                 challengeId: challenge.id,
    //                 doneRight: true,
    //                 isPractice: isDoneChallenge,
    //             })
    //                 .then((response) => {
    //                     if (!response?.success) {
    //                         if (response?.message === 'hearts') {
    //                             openHeartsModal()
    //                         }
    //                         return
    //                     }

    //                     playCorrectSound()
    //                     setStatus('correct')
    //                     setPercentage((prev) => prev + 100 / challenges.length)

    //                     if (initialPercentage === 100) {
    //                         setHearts((prev) => Math.min(prev + 1, 5))
    //                     }
    //                 })
    //                 .catch(() => toast.error('Что-то пошло не так! Попробуйте ещё раз'))
    //         })
    //     } else {
    //         startTransition(() => {
    //             openWrongModal()
    //             setShowMascotWrong(true)
    //             setTimeout(() => setShowMascotWrong(false), 1500)

    //             upsertChallengeProgress({
    //                 challengeId: challenge.id,
    //                 doneRight: false,
    //                 isPractice: isDoneChallenge,
    //             })
    //                 .then((response) => {
    //                     if (!response?.success) {
    //                         if (response?.message === 'hearts') {
    //                             openHeartsModal()
    //                         }
    //                         return
    //                     }

    //                     playIncorrectSound()
    //                     setStatus('wrong')
    //                     setPercentage((prev) => prev + 100 / challenges.length)
    //                     setHearts((prev) => Math.max(prev - 1, 0))
    //                 })
    //                 .catch(() => toast.error('Что-то пошло не так! Попробуйте ещё раз'))
    //         })
    //     }
    // }


        const isKeyboardChallenge = effectiveType === 'KEYBOARD'

        const characterGroupNames = isCharacterChange
            ? [...new Set(options.map((o) => o.text.split('::')[0]))]
            : []
        const characterAllAnswered = characterGroupNames.every((name) => characterSelections[name] !== undefined)

        const onContinue = () => {
        if (isCharacterChange ? !characterAllAnswered : isMultiSelect ? selectedOptions.size === 0 : (isKeyboardChallenge ? !typedAnswer : !selectedOption)) return

        if (status === 'wrong') {
            onNext()
            setStatus('none')
            setSelectedOption(undefined)
            setSelectedOptions(new Set())
            setCharacterSelections({})
            setTypedAnswer('')
            return
        }

        if (status === 'correct') {
            onNext()
            setStatus('none')
            setSelectedOption(undefined)
            setSelectedOptions(new Set())
            setCharacterSelections({})
            setTypedAnswer('')
            return
        }

        const correctOption = options.find((option) => option.correct)

        if (!correctOption) {
            return
        }

        const normalizeAnswer = (s: string) => s.trim().replace(/\./g, ',').replace(/\s+/g, '')
        const isAnswerCorrect = isCharacterChange
            ? characterGroupNames.every((name) => {
                const picked = characterSelections[name]
                return options.find((o) => o.id === picked)?.correct === true
            })
            : isMultiSelect
            ? (() => {
                const correctIds = new Set(options.filter((o) => o.correct).map((o) => o.id))
                return correctIds.size === selectedOptions.size
                    && [...selectedOptions].every((id) => correctIds.has(id))
            })()
            : isKeyboardChallenge
                ? normalizeAnswer(typedAnswer) === normalizeAnswer(correctOption.text)
                : correctOption.id === selectedOption

        if (isAnswerCorrect) {
            startTransition(() => {
                // 🔥 Сначала отправляем запрос
                upsertChallengeProgress({
                    challengeId: challenge.id,
                    doneRight: true,
                    isPractice: solvedRight,
                })
                    .then((response) => {
                        if (!response?.success) {
                            if (response?.message === 'hearts') {
                                setHearts(0)
                                openHeartsModal()
                            }
                            return
                        }
                        // В ходе (/move/[id]/tasks) страница не попадает под revalidatePath урока —
                        // освежаем сами, чтобы засчитанная задача появилась в прогрессе хода.
                        if (moveId) router.refresh()

                        trackReplay(challenge.id, true)
                        // Повтор решённой задачи — без окна с наградой: монеты уже получены
                        if (!response.repeat) {
                            openRightModal(response.pointsEarned || challenge.points, response.gemsEarned || Math.floor(challenge.points / 10));
                        }
                        setShowMascotCorrect(true)
                        setTimeout(() => setShowMascotCorrect(false), 1500)

                        playCorrectSound()
                        reportGagaAnswer(true)
                        vibrate('success')
                        setStatus('correct')
                        if (!isDoneChallenge && !countedRef.current.has(challenge.id)) {
                            countedRef.current.add(challenge.id)
                            setPercentage((prev) => prev + 100 / challenges.length)
                        }

                        if (response?.leveledUp && response.newLevel) {
                            const gained = response.levelsGained ?? 1
                            showLevelUp(response.newLevel - gained, response.newLevel, response.levelUpGems ?? 0)
                        }
                        // streakExtended — true только на ПЕРВЫЙ верный ответ,
                        // продливший серию на новый день (см. lib/streak.ts) —
                        // не показываем анимацию на каждый последующий верный
                        // ответ в тот же день.
                        if (response?.streakExtended && response.newStreak) {
                            showStreakCelebration(response.newStreak)
                        }
                        if (response?.streakFrozenDays) showFreezeSaved(response.newStreak)
                        response?.newAchievements?.forEach((ach) => showAchievement(ach))
                        // первая верная задача задачника — у ворот ангара мяукает котик (components/hangar-cat.tsx)
                        if (response?.catCalled) setTimeout(showCatCall, 1500)
                        showEgeGain(response?.egeGain)
                    })
                    .catch(() => toast.error('Что-то пошло не так! Попробуйте ещё раз'))
            })
        } else {
            startTransition(() => {
                // 🔥 Для неправильного ответа тоже можно передавать очки (0)
                upsertChallengeProgress({
                    challengeId: challenge.id,
                    doneRight: false,
                    isPractice: solvedRight,
                })
                    .then((response) => {
                        if (!response?.success) {
                            if (response?.message === 'hearts') {
                                setHearts(0)
                                openHeartsModal()
                            }
                            return
                        }
                        // В ходе (/move/[id]/tasks) страница не попадает под revalidatePath урока —
                        // освежаем сами, чтобы засчитанная задача появилась в прогрессе хода.
                        if (moveId) router.refresh()

                        trackReplay(challenge.id, false)
                        playIncorrectSound()
                        reportGagaAnswer(false)
                        vibrate('error')
                        // Остаёмся на задаче: выбранный вариант краснеет и блокируется, ученик пробует снова.
                        const lostText = isKeyboardChallenge ? typedAnswer.trim() : undefined
                        if (!isDoneChallenge && !countedRef.current.has(challenge.id)) {
                            countedRef.current.add(challenge.id)
                            setPercentage((prev) => prev + 100 / challenges.length)
                        }
                        if (!solvedRight && !response.repeat) {
                            // число с сервера: страница могла висеть с вчера, а утром жизни пополнились
                            const newHearts = response.heartsLeft ?? Math.max(hearts - 1, 0)
                            setHearts(newHearts)
                            setLoseHeart({ hearts: newHearts, text: lostText })
                            if (newHearts === 0) checkAchievements() // «Press F to pay respect»
                        }
                        if (!isKeyboardChallenge && !isMultiSelect && !isCharacterChange && selectedOption !== undefined) {
                            setWrongPickIds((prev) => new Set(prev).add(selectedOption))
                        }
                        setSelectedOption(undefined)
                        setSelectedOptions(new Set())
                        setCharacterSelections({})
                        setTypedAnswer('')
                    })
                    .catch(() => toast.error('Что-то пошло не так! Попробуйте ещё раз'))
            })
        }
    }

    // См. комментарий у pendingWalkthroughSubmit выше — вызываем onContinue
    // только ПОСЛЕ того, как React зафиксировал новое значение
    // selectedOption/typedAnswer (эффект гарантированно видит свежее
    // состояние, в отличие от прямого вызова в том же обработчике).
    useEffect(() => {
        if (!pendingWalkthroughSubmit) return
        setPendingWalkthroughSubmit(false)
        onContinue()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingWalkthroughSubmit])

    const handleWalkthroughComplete = (allCorrect: boolean) => {
        // Разбор по шагам сам по себе не требует "правильно с первого
        // раза" — оценка идёт по факту прохождения (тот же принцип, что
        // и у MULTISTEP в тренажёре): подставляем настоящий правильный
        // ответ задачи и подтверждаем его через уже существующий onContinue
        // (та же логика очков/сердечек/ачивок/XP, что и у обычного ответа —
        // не дублируем её здесь).
        const correctOption = options.find((o) => o.correct)
        if (!correctOption) return
        if (effectiveType === 'KEYBOARD') {
            setTypedAnswer(correctOption.text)
        } else {
            setSelectedOption(correctOption.id)
        }
        setPendingWalkthroughSubmit(true)
    }

    if (!challenge) {
        challenge = challenges[0]
    }

    // Ход по башне ЕГЭ: все задачи отвечены, но верных меньше нужного — не финал,
    // а задача-близнец на замену (или перерешать ошибку, если близнецов нет).
    const moveWrong = moveId ? challengesDone.filter((p) => !p.doneRight).length : 0
    if (moveId && challenges.length === challengesDone.length && challengesDone.length - moveWrong < (moveTarget ?? challenges.length)) {
        return (
            <div className="flex flex-col gap-y-5 max-w-lg mx-auto text-center items-center justify-center min-h-[70vh] px-4">
                <p className="text-6xl">💪</p>
                <h1 className="text-2xl md:text-3xl font-black text-[#F2F7FB]">Почти!</h1>
                <p className="text-[#C9D3D9] font-bold">
                    {moveWrong === 1 ? 'Одна ошибка' : `Ошибок: ${moveWrong}`} — сет засчитывается только на верных ответах.
                    <br />Держи задачу на замену 👇
                </p>
                <button
                    type="button"
                    disabled={pending}
                    onClick={() => startTransition(async () => {
                        const r = await advanceEgeMove(moveId, 'tasks').catch(() => 'noop' as const)
                        if (r === 'next') router.push(`/move/${moveId}`)
                        router.refresh()
                    })}
                    className="mt-2 w-full rounded-2xl py-3.5 text-base font-black uppercase tracking-wide text-[#151F24] disabled:opacity-60"
                    style={{ backgroundColor: '#F09B38', boxShadow: '0 5px 0 #C07C2B' }}
                >
                    Решить на замену ➜
                </button>
            </div>
        )
    }

    if (challenges.length === challengesDone.length && challengesToRetry.length === 0) {
        return (
            <>
                <Confetti
                    width={width}
                    height={height}
                    recycle={false}
                    numberOfPieces={500}
                    tweenDuration={10000}
                />
                <motion.div 
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    variants={pageVariants}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col gap-y-6 max-w-lg mx-auto text-center items-center justify-center min-h-[70vh] px-4"
                >
                    <Image
                        src='/finish.svg'
                        alt="Finish"
                        height={100}
                        width={100}
                        className="w-24 h-24 md:w-32 md:h-32"
                    />
                    <h1 className="text-2xl md:text-3xl font-bold text-neutral-700">
                        {moveId ? 'Задачи сета решены! 🎉' : 'Отличная работа! 🎉'}
                    </h1>
                    <p className="text-[#9AA7B0]">{moveId ? 'Все ответы верные' : replay ? 'Повторили! Монеты за этот урок уже получены' : 'Вы завершили урок'}</p>
                    <div className="flex items-center gap-4 w-full justify-center mt-4">
                        {!replay && <ResultCard variant='points' value={challenges.length * 10} />}
                        <ResultCard variant='hearts' value={hearts} />
                    </div>
                    <Button 
                        onClick={async () => {
                            if (moveId) {
                                await advanceEgeMove(moveId, 'tasks').catch(() => null)
                                router.push(`/move/${moveId}`)
                                router.refresh()
                            } else router.push('/learn')
                        }}
                        className="mt-6 px-8 py-3 text-base"
                        size="lg"
                    >
                        {moveId ? 'Доесть сет ➜' : 'Продолжить'}
                    </Button>
                </motion.div>
            </>
        )
    }

    // Интерактивный разбор по шагам — см. WALKTHROUGH_REGISTRY выше.
    // Отдельный ранний return (не встроено внутрь обычного JSX ниже) —
    // сознательно, чтобы не трогать основную, и так сложную разметку
    // карточки/футера для остальных типов заданий.
    // Убрано условие "!isDoneChallenge" по прямой просьбе пользователя —
    // разбор по шагам должен оставаться доступен для пересмотра/повторного
    // прохождения СКОЛЬКО УГОДНО раз, а не только один раз до первого
    // верного ответа. walkthroughMode сбрасывается на null при каждом
    // заходе на задачу (см. onClickNumber выше), так что экран выбора
    // режима снова появляется при каждом новом визите на неё — "Решу сам"
    // по-прежнему доступен как раньше, просто выбор больше не запоминается
    // между визитами.
    const WalkthroughComponent = WALKTHROUGH_REGISTRY[challenge.id]
    // Тип задач с режимом «по шагам» (решение строится из чисел условия): на первой задаче типа сразу
    // предлагаем выбор режима, на остальных — кнопкой под лампочкой подсказки.
    const hasTypeSteps = parseCubic(challenge.question) !== null
    const firstOfType = challenges.find((c) => parseCubic(c.question) !== null)?.id === challenge.id
    const offerSteps = hasTypeSteps && (walkthroughMode === 'guided' || (walkthroughMode === null && firstOfType && !isDoneChallenge))
    // Пошаговый разбор (SCENEWALK) в задачнике: сердечки не теряются (ответ засчитывается верным
    // по факту прохождения, как у остальных разборов), после финала сразу идёт обычное «продолжить».
    if (challenge?.type === 'SCENEWALK') {
        return (
            <HintProvider kind="u" lessonId={lessonId}>
            <div className="min-h-screen bg-[#151F23] flex flex-col">
                <Header
                    hearts={hearts}
                    percentage={percentage}
                    hasActiveSubscription={!!userSubscription?.isActive}
                    onHearts={openHeartsModal}
                />
                {livesShop}
                <div className="max-w-xl mx-auto w-full px-4 pt-3 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: unitColor.button }} />
                    <h2 className="min-w-0 flex-1 text-sm md:text-base font-bold text-[#F2F7FB] truncate">{lessonTitle}</h2>
                </div>
                <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-4">
                    <TypeSceneWalk
                        key={challenge.id}
                        question={{ questionType: 'SCENEWALK', question: challenge.question, imageSrc: '', options: [], numRans: 0, optionsQ: [], optionsA: [], optionsConstructRight: [], difficulty: challenge.difficulty, correctAnswer: 'right', timeLimit: 999 } as never}
                        onAnswer={() => {}}
                        onComplete={(allCorrect) => handleWalkthroughComplete(allCorrect)}
                        isAdmin={isAdmin}
                    />
                </div>
                {status !== 'none' && <div className="h-28" />}
                {status !== 'none' && <Footer disabled={pending} status={status} onCheck={onContinue} />}
            </div>
            </HintProvider>
        )
    }
    if ((WalkthroughComponent && walkthroughMode !== 'self') || offerSteps) {
        return (
            <HintProvider kind="u" lessonId={lessonId}>
            <div className="min-h-screen bg-[#151F23] flex flex-col">
                <Header
                    hearts={hearts}
                    percentage={percentage}
                    hasActiveSubscription={!!userSubscription?.isActive}
                    onHearts={openHeartsModal}
                />
                {livesShop}
                <div className="max-w-xl mx-auto w-full px-4 pt-3 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: unitColor.button }} />
                    <h2 className="min-w-0 flex-1 text-sm md:text-base font-bold text-[#F2F7FB] truncate">{lessonTitle}</h2>
                </div>

                {/* Этот ранний return раньше НЕ включал меню выбора задачи —
                    из экрана выбора режима/самого разбора не было способа
                    переключиться на другую задачу (пользователь: "как будто
                    мы обязаны пройти задачу №1"). Добавлено то же самое
                    меню, что и в обычном рендере ниже. */}
                <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-2">
                    <ChallengeNav
                        challenges={challenges}
                        activeId={Number(activeIndex)}
                        doneChallengesId={doneChallengesId}
                        wrongChallengesId={wrongChallengesId}
                        dailyChallengeIds={dailyChallengeIds}
                        hwChallengeIds={hwChallengeIds}
                        walkthroughChallengeIds={Object.keys(WALKTHROUGH_REGISTRY).map(Number)}
                        unitColor={unitColor}
                        onClickNumber={onClickNumber}
                    />
                </div>

                <div className="flex-1 max-w-xl w-full mx-auto px-4 py-4">
                    {walkthroughMode === 'guided' ? (
                        (() => {
                            const finish = (allCorrect: boolean) => {
                                handleWalkthroughComplete(allCorrect)
                                // Переключаем на обычный экран СРАЗУ — верный
                                // ответ уже подставлен (см. handleWalkthroughComplete),
                                // дальше это обычный поток "ответ засчитан",
                                // тот же, что и без разбора по шагам.
                                setWalkthroughMode('self')
                            }
                            return WalkthroughComponent
                                ? <WalkthroughComponent onComplete={finish} />
                                : <CubicGuided key={challenge.id} question={challenge.question} onComplete={finish} />
                        })()
                    ) : (
                        <div className="w-full max-w-xl mx-auto flex flex-col gap-4">
                            {/* Условие задачи — по просьбе пользователя, ДО выбора
                                режима ("Разберём по шагам"/"Решу сам") непонятно,
                                что вообще решать. Сам разбор (WalkthroughComponent)
                                показывает своё собственное условие внутри — здесь
                                оно нужно только на ЭТОМ, промежуточном экране. */}
                            <div className="w-full rounded-xl border-2 border-[#3A464E] bg-[#161F23] px-4 py-3 text-center text-sm md:text-base text-[#F2F7FB] leading-relaxed">
                                <HighlightedNumbersText text={challenge.question} />
                            </div>
                            <div className="flex justify-end empty:hidden"><HintLamp /></div>
                            <SolveModeChoice onChoose={setWalkthroughMode} />
                        </div>
                    )}
                </div>
            </div>
            </HintProvider>
        )
    }

    const hasQuestionBubble = effectiveType === "ASSIST" || effectiveType === "KEYBOARD" || effectiveType === "SELECT" || effectiveType === "CONSTRUCT"

    const title = hasQuestionBubble
        ? lessonTitle
        : challenge.question

    return (
        <HintProvider kind="u" lessonId={lessonId}>
        <div className="min-h-screen bg-[#151F23] flex flex-col">
            <Header
                hearts={hearts}
                percentage={percentage}
                hasActiveSubscription={!!userSubscription?.isActive}
                onHearts={openHeartsModal}
            />

            {/* Название урока + (если у активной задачи есть тег скила)
                ссылка на соответствующую тему тренажёра — раньше стояла
                внизу карточки задачи, перенесена сюда по просьбе
                пользователя: видна сразу, ещё до того как читать условие. */}
            <div className="max-w-xl mx-auto w-full px-4 pt-3 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex flex-1 items-center gap-2 min-w-0">
                    <div className="w-1 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: unitColor.button }} />
                    <h2 className="text-sm md:text-base font-bold text-[#F2F7FB] truncate">{lessonTitle}</h2>
                </div>
                {challenge.skillTags && challenge.skillTags.length > 0 && (
                    <div className="flex items-center gap-3 flex-wrap">
                        {challenge.skillTags.map((tag) => (
                            <TrainerHeaderLink key={tag.id} tag={tag} unitColor={unitColor} />
                        ))}
                    </div>
                )}
            </div>

            {/* Меню выбора задачи */}
            <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-2">
                <ChallengeNav
                    challenges={challenges}
                    activeId={Number(activeIndex)}
                    doneChallengesId={doneChallengesId}
                    wrongChallengesId={wrongChallengesId}
                    dailyChallengeIds={dailyChallengeIds}
                    hwChallengeIds={hwChallengeIds}
                    walkthroughChallengeIds={Object.keys(WALKTHROUGH_REGISTRY).map(Number)}
                    unitColor={unitColor}
                    onClickNumber={onClickNumber}
                />
            </div>



            {/* Основной контент */}
            <div className="flex-1 max-w-xl w-full mx-auto px-4 py-3 md:py-4">
                <div className="w-full">
                    <div className="mb-2 flex items-center justify-end gap-2 empty:hidden">
                        {hasTypeSteps && status === 'none' && (
                            <button type="button" onClick={() => setWalkthroughMode('guided')}
                                className="mb-[3px] flex h-10 items-center gap-1.5 rounded-xl border-2 border-[#7dd3fc]/55 bg-[#7dd3fc]/15 px-3 text-sm font-black text-[#7dd3fc] shadow-[0_3px_0_#3B7391] active:translate-y-[3px] active:shadow-none">
                                <Footprints className="h-4 w-4" />По шагам
                            </button>
                        )}
                        <HintLamp />
                    </div>
                    {/* Для типов без QuestionBubble заголовок — это сам вопрос */}
                    {!hasQuestionBubble && (
                        <motion.div
                            key={`title-${activeIndex}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="mb-5 md:mb-7"
                        >
                            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-[#F2F7FB] text-center md:text-left">
                                {title}
                            </h1>
                        </motion.div>
                    )}

                    {/* Question Bubble и Challenge с анимацией — key-ремаунт
                        без AnimatePresence/mode="wait": та же причина, что и
                        в остальных местах проекта (см. CLAUDE.md, баги
                        "TypeAssist"/"trainer-question.tsx") — mode="wait"
                        держит новый контент невидимым, пока не отыграет exit
                        предыдущего, а framer-motion не всегда честно
                        вызывает колбэк завершения exit — особенно при
                        быстрых переходах через клик по номеру в
                        ChallengeNav (не через обычную кнопку "Далее"), что и
                        давало полностью пустой экран на некоторых задачах. */}
                        <motion.div
                            key={activeIndex}
                            custom={animationDirection}
                            variants={contentVariants}
                            initial="initial"
                            animate="animate"
                            className="space-y-3 md:space-y-4"
                        >
                            {hasQuestionBubble && (
                                <QuestionBubble
                                    unitColor={unitColor}
                                    question={challenge.question}
                                    imageSrc={isGraphPanelMode ? undefined : challenge.imageSrc}
                                    pts={challenge.points}
                                    author={challenge.author}
                                    timesDoneWrong={timesDoneWrong}
                                    timesDone={timesDone}
                                    isHWChallenge={isHWChallenge}
                                    isCompleted={isDoneChallenge}
                                    isCorrect={showMascotCorrect}
                                    isWrong={showMascotWrong}
                                    challengeId={challenge.id}
                                    isMultiSelect={isMultiSelect}
                                    options={options}
                                    hasOptions={!isKeyboardChallenge}
                                />
                            )}

                            {isKeyboardChallenge ? (
                                <KeyboardInput
                                    value={typedAnswer}
                                    onChange={setTypedAnswer}
                                    disabled={pending || status !== 'none'}
                                    // Минус нужен клавиатуре только если у ЭТОЙ конкретной
                                    // задачи ответ действительно может быть отрицательным
                                    // (физика — скорость/заряд и т.п.) — для геометрии и
                                    // подобных задач с заведомо неотрицательным ответом
                                    // (например "Решение прямоугольного треугольника")
                                    // кнопка минуса лишняя и не нужна. Тот же корректный
                                    // ответ, что уже используется чуть выше при отборе
                                    // KEYBOARD-рендера (effectiveType).
                                    allowNegative={challenge.challengeOptions?.find((o) => o.correct)?.text?.trim().startsWith('-') ?? true}
                                />
                            ) : (
                            <Challenge
                                options={options}
                                onSelect={onSelect}
                                status={status}
                                selectedOption={selectedOption}
                                selectedOptions={selectedOptions}
                                characterSelections={characterSelections}
                                onSelectCharacter={onSelectCharacter}
                                disabled={pending}
                                type={challenge.type}
                                isDoneWrongChallenge={isDoneWrongChallenge}
                                isDoneChallenge={isDoneChallenge}
                                dateLastDone={dateLastDone}
                                wrongPickIds={wrongPickIds}
                                challengeId={challenge.id}
                                unitColor={unitColor}
                                imageSrc={challenge.imageSrc}
                                panelOrientation={panelOrientation}
                            />
                            )}
                        </motion.div>
                </div>
            </div>

            <LoseHeartModal
                open={loseHeart !== null}
                hearts={loseHeart?.hearts ?? 0}
                wrongText={loseHeart?.text}
                onRetry={() => setLoseHeart(null)}
                onSkip={() => { setLoseHeart(null); onNext() }}
                onBuy={() => { setLoseHeart(null); openHeartsModal() }}
            />
            {livesShop}

            <Footer
                disabled={(isDoneChallenge && !canSolve) || pending || (isCharacterChange ? !characterAllAnswered : isMultiSelect ? selectedOptions.size === 0 : (isKeyboardChallenge ? !typedAnswer : !selectedOption))}
                status={status}
                onCheck={onContinue}
            />
        </div>
        </HintProvider>
    )
}
