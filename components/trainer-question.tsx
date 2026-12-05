'use client'

// components/trainer-question.tsx

import { cn } from '@/lib/utils'
import TrainerProgressBar, { streakMode, COMBO_BLUE_GRADIENT } from '@/components/trainer-progress-bar'
import { WalkHeader } from '@/components/walk-header'
import { HintLamp, HintProvider } from '@/components/hint-button'
import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import dynamic from "next/dynamic"

import 'katex/dist/katex.min.css';

import Image from "next/image"
import { QuestionType } from "@/app/t-lesson/[t_lessonId]/page"
import { TypeAssist } from "@/app/t-lesson/[t_lessonId]/type-assist"
import { TypeInsert } from "@/app/t-lesson/[t_lessonId]/type-insert"
import { TypeScroll } from "@/app/t-lesson/[t_lessonId]/type-scroll"
import { TypeCheck } from "@/app/t-lesson/[t_lessonId]/type-check"
import { FormulaIcon } from "@/components/FormulaIcon"
import { TypeSlider } from "@/app/t-lesson/[t_lessonId]/type-slider"
import { TypeHot } from "@/app/t-lesson/[t_lessonId]/type-hot"
import { TypeConnect } from "@/app/t-lesson/[t_lessonId]/type-connect"
import { TypeMultistep } from "@/app/t-lesson/[t_lessonId]/type-multistep"
import { TypeSpeed } from "@/app/t-lesson/[t_lessonId]/type-speed"
import { TypeFracTrick } from "@/app/t-lesson/[t_lessonId]/type-fractrick"
import { TypeTrigTable } from "@/app/t-lesson/[t_lessonId]/type-trigtable"
import { TypeUnitCircle } from "@/app/t-lesson/[t_lessonId]/type-unitcircle"
import { TypeVieta } from "@/app/t-lesson/[t_lessonId]/type-vieta"
import { TypeSinWalk } from "@/app/t-lesson/[t_lessonId]/type-sinwalk"
import { TypeLogWalk } from "@/app/t-lesson/[t_lessonId]/type-logwalk"
import { TypeLogDefWalk } from "@/app/t-lesson/[t_lessonId]/type-logdefwalk"
import { TypeLogSubWalk } from "@/app/t-lesson/[t_lessonId]/type-logsubwalk"
import { TypeLogPowWalk } from "@/app/t-lesson/[t_lessonId]/type-logpowwalk"
import { TypeLogSwapWalk } from "@/app/t-lesson/[t_lessonId]/type-logswapwalk"
import { TypeLogDivWalk } from "@/app/t-lesson/[t_lessonId]/type-logdivwalk"
import { TypeLogComboWalk } from "@/app/t-lesson/[t_lessonId]/type-logcombowalk"
import { TypeLogFlipWalk } from "@/app/t-lesson/[t_lessonId]/type-logflipwalk"
import { TypeFaradayWalk } from "@/app/t-lesson/[t_lessonId]/type-faradaywalk"
import { TypeDirWalk } from "@/app/t-lesson/[t_lessonId]/type-dirwalk"
import { TypeLenzWalk } from "@/app/t-lesson/[t_lessonId]/type-lenzwalk"
import { TypeSinCosDefWalk } from "@/app/t-lesson/[t_lessonId]/type-sincosdefwalk"
import { TypeLegFindWalk } from "@/app/t-lesson/[t_lessonId]/type-legfindwalk"
import { TypeHypFindWalk } from "@/app/t-lesson/[t_lessonId]/type-hypfindwalk"
import { TypeSimWalk } from "@/app/t-lesson/[t_lessonId]/type-simwalk"
import { TypeTtpWalk } from "@/app/t-lesson/[t_lessonId]/type-ttpwalk"
import { TypeStereoWalk } from "@/app/t-lesson/[t_lessonId]/type-stereowalk"
import { TypeTrigValWalk } from "@/app/t-lesson/[t_lessonId]/type-trigvalwalk"
import { TypeTrigCircleWalk } from "@/app/t-lesson/[t_lessonId]/type-trigcirclewalk"
import { TypeTrigAnsWalk } from "@/app/t-lesson/[t_lessonId]/type-triganswalk"
import { TypeVietaWalk } from "@/app/t-lesson/[t_lessonId]/type-vietawalk"
import { TypeCircleWalk } from "@/app/t-lesson/[t_lessonId]/type-circlewalk"
import { TypeArea6Walk } from "@/app/t-lesson/[t_lessonId]/type-area6walk"
import { TypeMenelausWalk } from "@/app/t-lesson/[t_lessonId]/type-menelauswalk"
import { TypeSceneWalk } from "@/app/t-lesson/[t_lessonId]/type-scenewalk"
import { findSceneLesson } from "@/lib/scene-lessons"
import { TypePowWalk } from "@/app/t-lesson/[t_lessonId]/type-powwalk"
import { TypeSectWalk } from "@/app/t-lesson/[t_lessonId]/type-sectwalk"
import { TypePropWalk } from "@/app/t-lesson/[t_lessonId]/type-propwalk"
import { TypeLineWalk } from "@/app/t-lesson/[t_lessonId]/type-linewalk"
import { TypeRedFormWalk } from "@/app/t-lesson/[t_lessonId]/type-redformwalk"
import { TypeWorkbook } from "@/app/t-lesson/[t_lessonId]/type-workbook"
import { TypeConstructor } from "@/app/t-lesson/[t_lessonId]/type-constructor"

// import { AnimRightTriangleSin } from "@/app/(main)/motiontest/AnimRightTriangleSin"
import { TypeAssistTRIANGLEgdeKatet } from "@/app/t-lesson/[t_lessonId]/type-assist-triangle-katet";
import { TypeAssistTRIANGLEgdeProtivKatet } from "@/app/t-lesson/[t_lessonId]/type-assist-triangle-protiv-katet";
import { TypeAssistTRIANGLEsincostg } from "@/app/t-lesson/[t_lessonId]/type-assist-triangle-sin-cos-tg";
import { TypeAssistTRIANGLEformGip } from "@/app/t-lesson/[t_lessonId]/type-assist-triangle-form-gip";
import { TypeAssistTRIANGLETable } from "@/app/t-lesson/[t_lessonId]/type-assist-triangle-table";
import { TypeRussianDictant } from "@/app/t-lesson/[t_lessonId]/type-russian-dictant";
import { TypeSwipe } from "@/app/t-lesson/[t_lessonId]/type-swipe";
import { TypeSwipeV2 } from "@/app/t-lesson/[t_lessonId]/type-swipe-v2";

import {triangleGdeProtivKatet, triangleBissektr, triangleGdeKatet, triangleGdeSinCosTg } from "@/constants"

import { motion } from "framer-motion"
import { X, Check, Flag } from "lucide-react"
import { TrainerExitModal } from "@/components/modals/trainer-exit-modal"
import { TrainerMascot } from "./TrainerMascot"
import { TrainerBossBar } from "./trainer-boss-bar"
import { LOTTIE_BOSS_DEATH_LIST, LOTTIE_BOSS_DEATH_LOW_HP, getRandomLottie } from "@/src/constants/lottieConstants"
import { pickNextButtonLabel } from "@/usefulFunctions"
import { STEP_BY_STEP_CHALLENGE_TYPES } from "@/lib/trainerStageFlags"
import { useStageCurtainStore } from "@/store/use-stage-curtain-store"
import { AnswerMemeLayer } from "@/components/answer-meme-burst"
import { FiztechDictLayer } from "@/components/fiztech-dict-game"




interface QuestionProps {
  questions: QuestionType[],
  question: QuestionType,

  isRightList: number[]

  onAnswer: (answer: string) => void
  onTimeout: () => void

  isRightPrevious: boolean | null
  randomEmotionLottie: any
  playCorrectSound?: () => void

  // HP-босс на финальном ("корона") этапе темы — чисто визуальный слой.
  score?: number,
  isBossStage?: boolean,
  streak?: number,

  // Номер раунда "работы над ошибками" (0 — основной проход, 1+ — раунды
  // повтора, см. TQUIZ.tsx). Нужен ТОЛЬКО для remount-ключа ниже:
  // questions.indexOf(question) — это позиция в МАССИВЕ, а не identity
  // самого вопроса, и каждый новый раунд начинается заново с индекса 0 —
  // без roundKey два РАЗНЫХ вопроса на одной и той же позиции в двух
  // соседних раундах получили бы одинаковый key и не пересоздали бы
  // компонент (риск залипшего состояния, тот же класс бага, что уже
  // чинили раньше — см. CLAUDE.md).
  roundKey?: number,

  // Админская "карта сцен" (см. TypeSinWalk) — прыжок в любую сцену
  // степбайстеп-разбора без прощёлкивания урока.
  isAdmin?: boolean,

  // Ученик уже проходил этот урок — над полоской разбора пишем об этом.
  passedBefore?: boolean,
  // Урок, за звёзды разбора которого положены монеты (null — гость или повтор)
  coinLessonId?: number | null,
  // Урок для платной «Подсказки» (null — гость)
  hintLessonId?: number | null,
}

export default function TrainerQuestion({
  questions,
  isRightList,
  question,
  onAnswer,
  onTimeout,
  isRightPrevious,
  randomEmotionLottie,
  playCorrectSound,

  score = 0,
  isBossStage = false,
  streak = 0,
  roundKey = 0,
  isAdmin = false,
  passedBefore = false,
  coinLessonId = null,
  hintLessonId = null,

}: QuestionProps) {
  const curtainActive = useStageCurtainStore((s) => !!s.payload)

  const buttonRefs = {
    ref0: useRef<HTMLButtonElement>(null),
    ref1: useRef<HTMLButtonElement>(null),
    ref2: useRef<HTMLButtonElement>(null),
    ref3: useRef<HTMLButtonElement>(null),
    ref4: useRef<HTMLButtonElement>(null),
    ref5: useRef<HTMLButtonElement>(null),
  }

  let ButtonList =  [
    {
        id: 0,
        text: ' $ \\frac{ 1 } {2}  $ ',
        buttonRef: buttonRefs.ref0,
    },
    {
        id: 1,
        text: ' $ \\frac{ \\sqrt {2} } {2}  $ ',
        buttonRef: buttonRefs.ref1
    },
    {
        id: 2,
        text: ' $ \\frac{ \\sqrt {3} } {2}  $ ',
        buttonRef: buttonRefs.ref2,
    },

    {
        id: 0,
        text: ' $ \\frac{ 1 } {2}  $ ',
        buttonRef: buttonRefs.ref3,
    },
    {
        id: 1,
        text: ' $ \\frac{ \\sqrt {2} } {2}  $ ',
        buttonRef: buttonRefs.ref4,
    },
    {
        id: 2,
        text: ' $ \\frac{ \\sqrt {3} } {2}  $ ',
        buttonRef: buttonRefs.ref5,
    },

  ]

  const [showExitModal, setShowExitModal] = useState(false)
  // Лотти босса (вместо обычного маскота, только на isBossStage) —
  // случайный из 10 "death"-анимаций, выбирается один раз на попытку
  // урока (не на каждый вопрос — тот же паттерн, что randomEmotionLottie/
  // randomStreakCharacterLottie в других местах проекта). Ниже, при
  // низком HP, подменяется на deathLowHp независимо от того, какой из
  // десяти выпал изначально.
  const [randomBossLottie] = useState(() => getRandomLottie(LOTTIE_BOSS_DEATH_LIST))
  const [mascotEmotion, setMascotEmotion] = useState<"happy" | "sad" | "thinking" | "celebrating" | "waiting" | "angry" | "neutral">("waiting")
  const [answerState, setAnswerState] = useState<"pending" | "selected" | "correct" | "incorrect">("pending")
  const [selectedAssistAnswer, setSelectedAssistAnswer] = useState<string | null>(null)
  const [answerSubmitted, setAnswerSubmitted] = useState(false)

  // Мотивационная подпись кнопки "далее" вместо всегда одинаковой — по
  // просьбе пользователя. useMemo (не голый вызов внутри getButtonText())
  // — чтобы фраза выбиралась РОВНО один раз при переходе в "correct" для
  // ЭТОГО вопроса и не перевыбиралась на каждый посторонний ре-рендер
  // компонента (иначе кнопка бы "дёргалась" текстом без причины).
  const nextButtonLabel = useMemo(() => pickNextButtonLabel("далее"), [answerState, question])

  // Для CONNECT: отслеживаем когда все пары правильны
  const handleAllPairsMatched = useCallback(() => {
    playCorrectSound?.()
    setAnswerState("correct")
    setMascotEmotion("celebrating")
  }, [playCorrectSound])

  // Для MULTISTEP: в отличие от CONNECT, задание может закончиться и
  // неверно (была ошибка хотя бы на одном промежуточном шаге) — сам
  // TypeMultistep решает это внутри себя и сообщает сюда готовый вердикт.
  const handleMultistepComplete = useCallback((isCorrect: boolean) => {
    if (isCorrect) {
      playCorrectSound?.()
      setAnswerState("correct")
      setMascotEmotion("celebrating")
    } else {
      setAnswerState("incorrect")
      setMascotEmotion("sad")
    }
  }, [playCorrectSound])

  // Для ASSIST: когда выбран вариант
  const handleAssistOptionSelected = (answer: string | null) => {
    setSelectedAssistAnswer(answer)
    if (answer) {
      setAnswerState("selected")
    } else {
      setAnswerState("pending")
    }
  }

  // Реакция на правильный/неправильный ответ
  useEffect(() => {
    if (isRightPrevious === true) {
      setAnswerState("correct")
      setMascotEmotion("celebrating")
      setTimeout(() => setMascotEmotion("waiting"), 2000)
    } else if (isRightPrevious === false) {
      setAnswerState("incorrect")
      setMascotEmotion("sad")
      setTimeout(() => setMascotEmotion("thinking"), 2000)
    }
  }, [isRightPrevious])

  // При смене вопроса
  useEffect(() => {
    setAnswerState("pending")
    setSelectedAssistAnswer(null)
    setAnswerSubmitted(false)
    setMascotEmotion("thinking")
    setTimeout(() => {
      setMascotEmotion("waiting")
    }, 1500)
  }, [question])

  // Рендерим иконку-пиктограмму (только PICMATCH, см. lib/formulaIcons.ts)
  const renderFormulaIcon = () => {
    if (question.questionType === "PICMATCH" && question.iconKey) {
      return <FormulaIcon iconKey={question.iconKey} />
    }
    return null
  };

  // Рендерим изображение
  const renderImage = () => {
    if (question.imageSrc && question.imageSrc !== '0') {
      // 90×90 (было изначально) слишком мелко для диаграмм прямоугольного
      // треугольника (тема "Геометрия 9") — этот слот раньше не
      // использовался реальным контентом, увеличение безопасно. Каждая
      // из 18 SVG теперь сама объявляет viewBox точно по своему
      // содержимому (не фиксированный квадрат) — h-auto здесь обязателен:
      // ширина растягивается на всю карточку (w-full), а высота
      // подстраивается под РЕАЛЬНОЕ соотношение сторон конкретной
      // картинки (иначе прошлая версия, квадрат 440×440, оставляла
      // пустые поля по бокам на "неквадратных" поворотах треугольника).
      // width/height пропсы ниже — просто заявленное соотношение для
      // Next/Image, реальный размер на экране всегда берётся из
      // фактического viewBox самого SVG благодаря h-auto.
      return (
        <Image
          className="pt-1 mx-auto w-full max-w-[520px] h-auto max-h-[38vh] object-contain"
          src={`/trainer-images/${question.imageSrc}`}
          alt='triangle'
          height={320}
          width={520}
        />
      );
    }
    return null;
  };

  // Рендерим основной контент в зависимости от типа вопроса
  const renderMainContent = () => {
    switch (question.questionType) {
      case "ASSIST":
        return <TypeAssist
          question={question}
          onAnswer={onAnswer}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "INSERT":
        return <TypeInsert
          question={question}
          onAnswer={onAnswer}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "SCROLL":
        return <TypeScroll
          question={question}
          onAnswer={onAnswer}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "PICMATCH":
        return <TypeAssist
          question={question}
          onAnswer={onAnswer}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "CHECK":
        return <TypeCheck question={question} onAnswer={onAnswer} />

      case "SLIDER":
        return <TypeSlider questions={questions} question={question} onAnswer={onAnswer} />

      case "HOT":
        return <TypeHot question={question} onAnswer={onAnswer} />

      case "SPEED":
        return <TypeSpeed question={question} onAnswer={onAnswer} />

      case "FRACTRICK":
        // Двухэтапный: сам компонент владеет обоими подтверждениями
        // (этап 1 — переписать decimal дробью, этап 2 — посчитать
        // реальный результат) и зовёт onAnswer('right'/'wrong') только
        // ОДИН раз, по итогу второго этапа — самодостаточный тип, как
        // CHECK/SPEED/HOT, общая нижняя кнопка тут не участвует (см.
        // её скрытие ниже, рядом с CHECK).
        return <TypeFracTrick question={question} onAnswer={onAnswer} />

      case "CONNECT":
        return <TypeConnect question={question} onAnswer={onAnswer} onAllPairsMatched={handleAllPairsMatched} />

      case "MULTISTEP":
        return <TypeMultistep question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "SINWALK":
        // handleMultistepComplete здесь — только для мгновенной подсветки
        // answerState/маскота внутри ЭТОГО компонента (общая нижняя кнопка
        // для SINWALK скрыта, см. ниже — ей нечего было бы показывать).
        // Настоящее завершение вопроса (счёт/сердечки/переход дальше в
        // TQUIZ.tsx) идёт через onAnswer — TypeSinWalk зовёт его САМ, как
        // и CHECK/FRACTRICK (реальный баг: раньше onAnswer тут вообще не
        // вызывался — "Готово" ничего не делал, урок не мог закончиться).
        // См. type-sinwalk.tsx.
        return <TypeSinWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGWALK":
        // Тот же принцип, что и у SINWALK (см. комментарий выше) — только
        // разбор правила сложения логарифмов вместо синуса угла. См.
        // type-logwalk.tsx.
        return <TypeLogWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGDEFWALK":
        // Тот же принцип, что и у SINWALK/LOGWALK — разбор "что такое
        // логарифм" (определение + ОДЗ + мини-викторина "бывает ли такой
        // логарифм?"). См. type-logdefwalk.tsx.
        return <TypeLogDefWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGSUBWALK":
        // Тот же принцип, что и у LOGWALK (см. комментарий выше) — только
        // разбор правила вычитания логарифмов (аргументы делятся). См.
        // type-logsubwalk.tsx.
        return <TypeLogSubWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGPOWWALK":
        // Тот же принцип, что и у LOGWALK/LOGSUBWALK — разбор правила
        // "степень в основании и аргументе" (log_{a^n} b^m = (m/n)·log_a b).
        // См. type-logpowwalk.tsx.
        return <TypeLogPowWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGSWAPWALK":
        // Тот же принцип, что и у LOGWALK/LOGSUBWALK/LOGPOWWALK — разбор
        // тождества "логарифм в степени" (a^{log_b c} = c^{log_b a}). См.
        // type-logswapwalk.tsx.
        return <TypeLogSwapWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGDIVWALK":
        // Тот же принцип, что и у LOGSUBWALK/LOGSWAPWALK — разбор правила
        // деления логарифмов с одинаковым основанием (log_a x / log_a y =
        // log_y x). См. type-logdivwalk.tsx.
        return <TypeLogDivWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGCOMBOWALK":
        // Тот же принцип, что и у LOGDIVWALK/LOGSWAPWALK — разбор
        // "цепного правила" логарифмов (log_a b · log_b c = log_a c). См.
        // type-logcombowalk.tsx.
        return <TypeLogComboWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LOGFLIPWALK":
        // Тот же принцип, что и у LOGCOMBOWALK/LOGDIVWALK — разбор
        // "перевёртыша" логарифма (log_a(b) = 1/log_b(a)). См.
        // type-logflipwalk.tsx.
        return <TypeLogFlipWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "FARADAYWALK":
        // Интерактивная песочница "магнит + кольцо" — закон Фарадея. См. type-faradaywalk.tsx.
        return <TypeFaradayWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "DIRWALK":
        // Направление магнитного поля вокруг прямого провода и кольца —
        // правило буравчика/крышечки от колы. См. type-dirwalk.tsx.
        return <TypeDirWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "LENZWALK":
        // Индукционный ток и правило Ленца — магнит vs кольцо. См. type-lenzwalk.tsx.
        return <TypeLenzWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "TRIGSCWALK":
        // «Три волшебных угла»: синус и косинус 30°/45°/60° — см. type-trigvalwalk.tsx.
        return <TypeTrigValWalk mode="sincos" question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "TRIGTGWALK":
        // Тангенс 30°/45°/60° как синус : косинус — см. type-trigvalwalk.tsx.
        return <TypeTrigValWalk mode="tg" question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "REDFORMWALK":
        // «Формулы приведения» — первый разбор sin(x + π/2), см. type-redformwalk.tsx.
        return <TypeRedFormWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "TRIGANSWALK":
        // «Как записать ответ»: sin α = a → серии α = … + 2πk, см. type-triganswalk.tsx.
        return <TypeTrigAnsWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} />

      case "CIRCLEWALK":
        // Планиметрия → «Окружности»: 360/180/90, центральный и вписанный угол — см. type-circlewalk.tsx.
        return <TypeCircleWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "AREA6WALK":
        // Планиметрия → «Треугольник» → «6 площадей»: шесть формул площади — см. type-area6walk.tsx.
        return <TypeArea6Walk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "SCENEWALK":
        // Разбор, собранный данными (lib/scene-lessons), урок — по тексту задания. См. type-scenewalk.tsx.
        return <TypeSceneWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "MENELAUSWALK":
        // Планиметрия → «Треугольник» → «Теорема Менелая»: вершина → точка, точка → вершина — см. type-menelauswalk.tsx.
        return <TypeMenelausWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "PROPWALK":
        // «Алгебра» → «Пропорция» → «Жонглируем буквами»: выражаем одну переменную через другие — см. type-propwalk.tsx.
        return <TypePropWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />
      case "LINEWALK":
        // «Графики» → «Прямая» → «y = kx + b»: наклон, b, k по клеточкам — см. type-linewalk.tsx.
        return <TypeLineWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />
      case "SECTWALK":
        // «Стереометрия» → «Сечение» → «Кубик»: правила построения сечения куба — см. type-sectwalk.tsx.
        return <TypeSectWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "POWWALK":
        // «Степени и корни» → «Что такое степень»: 2³, собиралки, 5² · 5⁴ — см. type-powwalk.tsx.
        return <TypePowWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "VIETAWALK":
        // «Как работает теорема Виета» — см. type-vietawalk.tsx.
        return <TypeVietaWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "TRIGCIRCWALK":
        // «Тригонометрическая окружность: знакомство» — см. type-trigcirclewalk.tsx.
        return <TypeTrigCircleWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "LEGFINDWALK":
        // "Как найти катет" — см. type-legfindwalk.tsx.
        return <TypeLegFindWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "SIMWALK":
        // «Подобие треугольников» — см. type-simwalk.tsx.
        return <TypeSimWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "STEREOWALK":
        // Стереометрия после ТТП: угол прямой и плоскости / расстояние до плоскости — см. type-stereowalk.tsx.
        return <TypeStereoWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "TTPWALK":
        // «Теорема о трёх перпендикулярах» — см. type-ttpwalk.tsx.
        return <TypeTtpWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "HYPFINDWALK":
        // "Как найти гипотенузу" — см. type-hypfindwalk.tsx.
        return <TypeHypFindWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "SINCOSDEFWALK":
        // Тот же принцип, что и у SINWALK (см. комментарий выше, ей же
        // передаём isAdmin — тот же шаблонный AdminSceneMap) — разбор
        // "sin/cos как отношение сторон" + тренировка с дробью,
        // заполняемой числами из подписанного треугольника. См.
        // type-sincosdefwalk.tsx.
        return <TypeSinCosDefWalk question={question} onAnswer={onAnswer} onComplete={handleMultistepComplete} isAdmin={isAdmin} />

      case "TRIGTABLE":
        // select-then-submit, тот же контракт, что у ASSIST/INSERT/SCROLL —
        // пользователь может менять заполненные пропуски ДО нажатия общей
        // кнопки "Ответить" внизу (по прямой просьбе пользователя — раньше
        // проверка срабатывала автоматически по заполнению последнего
        // пропуска, без права передумать). См. type-trigtable.tsx.
        return <TypeTrigTable
          question={question}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "UNITCIRCLE":
        // Тот же select-then-submit контракт, что у TRIGTABLE — см.
        // type-unitcircle.tsx.
        return <TypeUnitCircle
          question={question}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      case "VIETA":
        // Тот же select-then-submit контракт, что у TRIGTABLE/UNITCIRCLE —
        // см. type-vieta.tsx.
        return <TypeVieta
          question={question}
          onOptionSelected={handleAssistOptionSelected}
          isAnswerChecked={answerState === "correct" || answerState === "incorrect"}
          isAnswerCorrect={answerState === "correct"}
        />

      // MEMORY отключён (пользователь: "душный" тип, не вызывает приятных
      // эмоций) — компонент type-memory.tsx оставлен нетронутым в
      // репозитории (красиво реализован, может понадобится переосмыслить
      // позже), просто больше не рендерится и не входит в ACStype в page.tsx.

      case "WORKBOOK":
        return <TypeWorkbook question={question.question} options={question.options} />

      case "RUSSIANDICTANT":
        return <TypeRussianDictant question={question} onAnswer={onAnswer} />

      case "SWIPE":
        return <TypeSwipeV2 question={question} onAnswer={onAnswer} />

      case "GEOSIN":
        return renderGeosinContent()

      default:
        return <TypeConstructor question={question} onAnswer={onAnswer} />
    }
  };

  const renderGeosinContent = () => {
    switch (question.difficulty) {
      case '1':
        return <TypeAssistTRIANGLEgdeKatet
          threeCoordinates={triangleGdeKatet[7].coords}
          answer={triangleGdeKatet[7].answer}
          onAnswer={onAnswer}
        />

      case '2':
        return <TypeAssistTRIANGLEgdeProtivKatet
          threeCoordinates={triangleGdeProtivKatet[7].coords}
          xCoordinates={triangleGdeProtivKatet[7].xCoord}
          answer={triangleGdeProtivKatet[7].answer}
          onAnswer={onAnswer}
          arcSVG="M 440,42 Q 420,80 460,92"
        />

      case '3':
        return <TypeAssistTRIANGLEsincostg
          threeCoordinates={triangleGdeSinCosTg[2].coords}
          xCoordinates={[triangleGdeSinCosTg[2].xCoord[0], triangleGdeSinCosTg[2].xCoord[1] - 0.09]}
          answer={triangleGdeSinCosTg[2].answer}
          onAnswer={onAnswer}
          variant='sin'
        />

      case '4':
        return <TypeAssistTRIANGLETable
          ButtonList={ButtonList}
          onAnswer={onAnswer}
        />

      case '5':
        return <TypeAssistTRIANGLEformGip
          threeCoordinates={triangleGdeSinCosTg[2].coords}
          xCoordinates={[triangleGdeSinCosTg[2].xCoord[0], triangleGdeSinCosTg[2].xCoord[1] - 0.09]}
          answer={triangleGdeSinCosTg[2].answer}
          onAnswer={onAnswer}
          variant='sin'
        />

      default:
        return null
    }
  };

  // Серия 8+ (синяя молния): кнопка в стиле голубого прогресс-бара.
  // После ошибки остаётся красной «понятно» (ошибка и так сбрасывает серию).
  const comboBlue = streakMode(streak) === 'blue' && answerState !== "incorrect"
  const comboBlueActive = comboBlue && (answerState === "correct" || answerState === "selected")

  const getButtonColor = () => {
    if (comboBlueActive) return "animate-shine-sweep"
    if (comboBlue) return "bg-[#12303A]"
    if (answerState === "correct" || answerState === "selected") {
      return "bg-[#A1D151] active:bg-[#876E4A]"
    } else if (answerState === "incorrect") {
      return "bg-[#DC605B] active:bg-[#C8524E]"
    }
    return "bg-[#3A464E] active:bg-[#4A5568]"
  }

  const getButtonTextColor = () => {
    if (comboBlueActive) return "text-[#06303C]"
    if (comboBlue) return "text-[#BFF6FF]"
    if (answerState === "correct" || answerState === "incorrect" || answerState === "selected") {
      return "text-[#151F24]"
    }
    return "text-[#F2F7FB]"
  }

  const getButtonText = () => {
    // Для ASSIST - состояние "selected" = кнопка "ответить"
    if (answerState === "selected") {
      return "ответить"
    }
    // После проверки
    if (answerState === "correct") return nextButtonLabel
    if (answerState === "incorrect") return "понятно"
    return "ответить"
  }

  const isButtonDisabled = answerState === "pending"

  // HP босса и его лотти — тот же процент, что уже шёл в TrainerBossBar
  // ниже, вынесен сюда, т.к. теперь нужен ЕЩЁ и для выбора Lottie
  // маскота (deathLowHp при <30% вместо случайного death1-10).
  const bossHp = 100 - (score / questions.length) * 100
  const isWalk = STEP_BY_STEP_CHALLENGE_TYPES.has(question.questionType)
  const bossLottie = bossHp < 30 ? LOTTIE_BOSS_DEATH_LOW_HP : randomBossLottie

  // overflow-x-hidden на корне экрана — общий "предохранитель" от
  // горизонтального скроллбара, который на короткое время (~200мс)
  // появлялся то при слайде нового вопроса (x:100→0 ниже), то при
  // появлении плашки "Отлично!" (position:absolute banner ниже) — оба
  // источника разные, но эффект один и тот же, поэтому фикс — на самом
  // внешнем контейнере экрана, а не точечно под каждую анимацию (тот же
  // приём, что уже применялся для LearnWrapper, см. CLAUDE.md).
  return (
    <HintProvider kind="t" lessonId={hintLessonId}>
    <div className={cn("min-h-screen bg-[#151F24] text-[#F2F7FB] flex flex-col", question.questionType === 'TTPWALK' ? "overflow-x-clip" : "overflow-x-hidden")}>
      {/* Облачко-мем после ответа в пошаговых разборах (showAnswerMeme). */}
      <AnswerMemeLayer />
      <FiztechDictLayer />

      {/* Крестик и прогресс-бар (не анимируются). Сердечки убраны по
          просьбе пользователя — механика жизней в тренажёре не нужна,
          неверный ответ просто уходит в "работу над ошибками". */}
      {isWalk ? (
        // Пошаговый разбор: задание одно, поэтому своя закреплённая шапка с этапами
        <WalkHeader onClose={() => setShowExitModal(true)} passedBefore={passedBefore} seed={question.question.length} coinLessonId={coinLessonId} />
      ) : (
      <div className="px-4 py-3 flex items-center gap-3">
        {/* Крестик слева */}
        <button
          onClick={() => setShowExitModal(true)}
          className="text-[#F2F7FB] hover:opacity-80 transition-opacity shrink-0"
        >
          <X size={24} />
        </button>

        {/* Прогресс-бар */}
        {/* Во время серии (5+/8+ подряд) полоска «горит» цветом молнии. */}
        <TrainerProgressBar
          percent={((questions.indexOf(question) + 1) / questions.length) * 100}
          streak={streak}
        />
      </div>
      )}

      {isBossStage && (
        <TrainerBossBar
          hp={bossHp}
          hit={isRightPrevious === true}
          streak={streak}
        />
      )}

      {/* Основной контент (скролируемый) с анимацией слайда.
          БЕЗ AnimatePresence: exit-анимация здесь иногда никогда не
          завершается (framer-motion не вызывает колбэк завершения) —
          старый вопрос навсегда остаётся в DOM (подтверждено: после
          нескольких вопросов на экране одновременно по 2+ заголовка).
          С mode="wait" это ещё хуже: новый вопрос вообще не появляется,
          пока не завершится exit старого — React-состояние
          (currentQuestionIndex) корректно продвигается дальше, форма
          ответа сбрасывается в pending, а на экране навсегда виснет
          старый вопрос. Из-за этого ответ пользователя проверяется
          против ДРУГОГО вопроса, чем тот, что он видит — воспроизведено
          и подтверждено консоль-логами (React-состояние обгоняет DOM).
          Обычный key-ремаунт (без AnimatePresence/exit) гарантированно
          и синхронно убирает старый DOM-узел через React, не полагаясь
          на завершение чужой анимации — остаётся только анимация входа. */}
        <motion.div
          // overflow-x-hidden — без него на время слайд-анимации (x:100→0
          // ниже) на странице на ~200-400мс появлялся горизонтальный
          // скроллбар: overflow-y-auto САМ ПО СЕБЕ, без явного overflow-x,
          // по известному CSS-квирку форсит и вторую ось в auto (см. тот
          // же баг и фикс в LearnWrapper, CLAUDE.md), поэтому смещённый на
          // x:100 контент не просто визуально вылезал за край, а создавал
          // РЕАЛЬНЫЙ скроллбар именно на этом контейнере. Explicit
          // overflow-x-hidden отключает эту ось явно, оставляя overflow-y
          // рабочим как и раньше.
          className={cn("flex-1 px-4 pb-3 flex flex-col", question.questionType === 'TTPWALK' ? "overflow-x-clip" : "overflow-y-auto overflow-x-hidden")}
          key={`${roundKey}-${questions.indexOf(question)}`}
          // У пошаговых разборов (одна «сцена» на весь урок) слайд справа не нужен — только появление.
          initial={{ opacity: 0, x: STEP_BY_STEP_CHALLENGE_TYPES.has(question.questionType) ? 0 : 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
        {/* Маскот — компактнее (см. TrainerMascot.tsx), меньше отступ снизу */}
        <div className="mb-1 shrink-0">
          <TrainerMascot
            emotion={mascotEmotion}
            lottieAnimations={{
              right: isBossStage ? bossLottie : randomEmotionLottie,
              wrong: isBossStage ? bossLottie : randomEmotionLottie,
              default: isBossStage ? bossLottie : randomEmotionLottie
            }}
            isRightPrevious={isRightPrevious}
            isBossStage={isBossStage}
            taskMessage={
              // PICMATCH называет формулу прямо в question.question (это
              // текст, по которому в page.tsx подбирается сама картинка) —
              // показывать его в облаке буквально выдало бы ответ раньше,
              // чем ученик посмотрит на картинку. Общий нейтральный
              // вопрос вместо этого — так же, как у остальных типов,
              // облако задаёт задание, просто здесь оно не текст-специфично.
              question.questionType === "PICMATCH"
                ? "Какая формула соответствует картинке?"
                // FARADAYWALK хранит в question заголовок урока ("Закон
                // Фарадея: двигай магнит") — облако вместо него по прямой
                // просьбе пользователя показывает короткую тему шага.
                : question.questionType === "FARADAYWALK"
                ? "Магнитное поле"
                // DIRWALK хранит в question заголовок урока ("Направление
                // магнитного поля") — облако вместо него по прямой
                // просьбе пользователя показывает короткую тему шага, тот
                // же приём, что уже у FARADAYWALK выше.
                : question.questionType === "DIRWALK"
                ? "Направление поля"
                : question.questionType === "LENZWALK"
                ? "Индукционный ток"
                : question.questionType === "TRIGTGWALK"
                ? "Тангенс"
                // SINWALK хранит в question заголовок урока ("Что такое
                // синус угла?" — заголовок ПЕРВОГО, sin/cos/tg-урока темы,
                // не отражает содержимое ИМЕННО этого разбора про катеты)
                // — облако вместо него показывает тему шага, тот же приём,
                // что уже у FARADAYWALK/DIRWALK выше.
                : question.questionType === "SINWALK"
                ? "Противолежащий и прилежащий катеты"
                // SINCOSDEFWALK хранит в question заголовок урока
                // ("Синусы Косинусы Тангенсы") — тот же приём, что и у
                // SINWALK/FARADAYWALK/DIRWALK выше.
                : question.questionType === "LEGFINDWALK"
                ? "Как найти катет"
                : question.questionType === "SIMWALK"
                ? "Подобие треугольников"
                : question.questionType === "TTPWALK"
                ? "Теорема о трёх перпендикулярах"
                : question.questionType === "STEREOWALK"
                ? "Стереометрия"
                : question.questionType === "HYPFINDWALK"
                ? "Как найти гипотенузу"
                : question.questionType === "VIETAWALK"
                ? "Теорема Виета"
                : question.questionType === "CIRCLEWALK"
                ? "Центр и Впис углы"
                : question.questionType === "AREA6WALK"
                ? "Площадь треугольника"
                : question.questionType === "PROPWALK"
                ? "Пропорция"
                : question.questionType === "MENELAUSWALK"
                ? "Теорема Менелая"
                : question.questionType === "SCENEWALK"
                ? findSceneLesson(question.question).mascot
                : question.questionType === "LINEWALK"
                ? "Прямая y = kx + b"
                : question.questionType === "SECTWALK"
                ? (/^Пирамид/i.test(question.question) ? "Сечение пирамиды" : "Сечение куба")
                : question.questionType === "POWWALK"
                ? (/^Степень в степени/i.test(question.question) ? "Степень в степени" : /^Нулевая/i.test(question.question) ? "Нулевая и минус-степень" : "Что такое степень")
                : question.questionType === "SINCOSDEFWALK"
                ? "Синус, косинус и тангенс"
                : question.questionType !== "WORKBOOK" &&
                  question.questionType !== "RUSSIANDICTANT" &&
                  question.questionType !== "SWIPE" &&
                  question.questionType !== "SPEED" &&
                  question.questionType !== "FRACTRICK"
                  ? question.question
                  : undefined
            }
          />
        </div>

        {/* Иконка/картинка задачи — сразу под облаком, крупно (это и есть
            основная картинка вопроса, а не мелкий значок сбоку от маскота,
            как было раньше) — варианты ответа ниже сами займут остаток
            места до кнопки "ответить" (см. justify-center на контейнере
            вариантов). */}
        <div className="shrink-0 px-1">
          {renderFormulaIcon()}
          {renderImage()}
          {/* Для PICMATCH без размеченной абстрактной иконки (formulaIcons.ts)
              "картинка темы" (topicSticker) — это и есть САМА картинка,
              которую нужно сопоставить с формулой (см. page.tsx — теперь
              topicSticker расширяет покрытие PICMATCH на всю физику, не
              только тему Динамика). Если у PICMATCH ЕСТЬ iconKey —
              renderFormulaIcon() её уже показал, дублировать не нужно. */}
          {!(question.questionType === "PICMATCH" && question.iconKey) && question.topicSticker && (
            <Image
              key={question.topicSticker}
              className="mx-auto w-full max-w-[220px] h-auto max-h-[34vh] object-contain"
              src={`/topic-stickers/${question.topicSticker}.svg`}
              alt=""
              width={220}
              height={275}
            />
          )}
        </div>

        {/* Варианты ответа — по просьбе пользователя расположены примерно
            посередине оставшегося пространства между картинкой и кнопкой
            "ответить" внизу (раньше просто лепились сразу под картинкой,
            оставляя много пустого места ниже). */}
        {/* У step-by-step разборов содержимое прижато к верху (сразу под
            облаком маскота), а не центрировано по вертикали — иначе над
            первой сценой оставалось большое пустое место и на телефоне
            она не влезала в экран. */}
        <div className={`flex-1 flex flex-col ${STEP_BY_STEP_CHALLENGE_TYPES.has(question.questionType) ? 'justify-start' : 'justify-center'} px-1 py-2 min-h-0`}>
          {/* Пока шторка перехода (components/stage-curtain-provider.tsx) не уехала — сцену не начинаем */}
          {/* лампочка у обычных вопросов; в пошаговых разборах она стоит у счётчика заданий */}
          {!isWalk && hintLessonId ? <div className="flex w-full justify-end empty:hidden"><HintLamp /></div> : null}
          {curtainActive ? null : renderMainContent()}
        </div>
        </motion.div>

      {/* Кнопка внизу - фиксированная. У CHECK, FRACTRICK, SINWALK,
          LOGWALK, LOGDEFWALK, LOGSUBWALK, LOGPOWWALK, LOGSWAPWALK,
          LOGDIVWALK, LOGCOMBOWALK и LOGFLIPWALK её нет вообще (не только
          disabled) — все самодостаточные и владеют подтверждением сами:
          CHECK — вообще без подтверждения (клик по ведру/галочке сразу
          засчитывает ответ), FRACTRICK — со своими ДВУМЯ внутренними
          кнопками "Ответить" (по одной на каждый из 2 этапов, см.
          type-fractrick.tsx), SINWALK/LOGWALK/LOGDEFWALK/LOGSUBWALK/
          LOGPOWWALK/LOGSWAPWALK/LOGDIVWALK/LOGCOMBOWALK/LOGFLIPWALK —
          своей кнопкой "Дальше" на протяжении ВСЕГО прохождения (и
          обучающих шагов, и тренировочных заданий) — общая кнопка внизу
          тут была бы лишней/непонятной disabled-заглушкой "ответить", по
          прямой просьбе пользователя. TRIGTABLE (как ASSIST/INSERT/
          SCROLL) — select-then-submit: общая кнопка сначала "Ответить"
          (когда все пропуски заполнены), затем "далее"/"понятно". */}
      {question.questionType !== "CHECK" && question.questionType !== "FRACTRICK" && question.questionType !== "SINWALK" && question.questionType !== "LOGWALK" && question.questionType !== "LOGDEFWALK" && question.questionType !== "LOGSUBWALK" && question.questionType !== "LOGPOWWALK" && question.questionType !== "LOGSWAPWALK" && question.questionType !== "LOGDIVWALK" && question.questionType !== "LOGCOMBOWALK" && question.questionType !== "LOGFLIPWALK" && question.questionType !== "FARADAYWALK" && question.questionType !== "DIRWALK" && question.questionType !== "LENZWALK" && question.questionType !== "SINCOSDEFWALK" && question.questionType !== "LEGFINDWALK" && question.questionType !== "HYPFINDWALK" && question.questionType !== "SIMWALK" && question.questionType !== "TRIGSCWALK" && question.questionType !== "TRIGTGWALK" && question.questionType !== "TRIGCIRCWALK" && question.questionType !== "REDFORMWALK" && question.questionType !== "TTPWALK" && question.questionType !== "STEREOWALK" && question.questionType !== "TRIGANSWALK" && question.questionType !== "VIETAWALK" && question.questionType !== "CIRCLEWALK" && question.questionType !== "AREA6WALK" && question.questionType !== "POWWALK" && question.questionType !== "SECTWALK" && question.questionType !== "PROPWALK" && question.questionType !== "LINEWALK" && question.questionType !== "MENELAUSWALK" && question.questionType !== "SCENEWALK" && (
      <div className="px-4 pb-4 pt-2 bg-[#151F24] relative">
        {/* Notification фон который выезжает при правильном ответе */}
        {answerState === "correct" && (
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute inset-x-4 bottom-16 bg-[#16293a] rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              {/* Кружок с галочкой */}
              <div className="w-6 h-6 bg-[#A1D151] rounded-full flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4 text-[#151F24]" strokeWidth={3} />
              </div>
              {/* Текст Отлично */}
              <span className="text-base font-black text-[#A1D151]">Отлично!</span>
            </div>

            {/* Иконка Flag справа */}
            <button className="cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0">
              <Flag className="w-5 h-5 text-[#A1D151]" strokeWidth={2.5} />
            </button>
          </motion.div>
        )}

        <button
          onClick={() => {
            if (!isButtonDisabled) {
              // ASSIST и INSERT — двухшаговый флоу: сначала выбор варианта
              // (answerState === "selected"), потом отдельный клик "далее"/
              // "понятно" на уже проверенный ответ, без повторной отправки.
              const isSelectThenSubmitType = question.questionType === "ASSIST" || question.questionType === "INSERT" || question.questionType === "SCROLL" || question.questionType === "PICMATCH" || question.questionType === "TRIGTABLE" || question.questionType === "UNITCIRCLE" || question.questionType === "VIETA"

              if (isSelectThenSubmitType && answerState === "selected" && selectedAssistAnswer) {
                onAnswer(selectedAssistAnswer)
                setAnswerSubmitted(true)
              }
              else if (isSelectThenSubmitType && (answerState === "correct" || answerState === "incorrect")) {
                onAnswer("next")
              }
              // Для других типов (CONNECT и т.д.)
              else if (!isSelectThenSubmitType) {
                onAnswer(answerState === "correct" ? "right" : "wrong")
                setAnswerState("pending")
              }
            }
          }}
          disabled={isButtonDisabled}
          className={`
            w-full py-3 rounded-lg font-bold text-lg transition-all duration-200
            ${getButtonColor()}
            ${getButtonTextColor()}
            ${isButtonDisabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
            shadow-lg relative
            transform active:translate-y-1
          `}
          style={
            comboBlueActive
              ? { background: COMBO_BLUE_GRADIENT, boxShadow: "0 4px 0 #157FA0, 0 0 18px rgba(107,255,255,0.55)" }
              : comboBlue
              ? { boxShadow: "0 4px 0 #0E2A33, inset 0 0 0 2px #1C9CC4, 0 0 12px rgba(107,255,255,0.25)" }
              : {
                  boxShadow: answerState === "correct"
                    ? "0 4px 0 #876E4A"
                    : answerState === "incorrect"
                    ? "0 4px 0 #C8524E"
                    : "0 4px 0 #1A2A3A"
                }
          }
        >
          {getButtonText()}
        </button>
      </div>
      )}

      {/* Модалка выхода — тот же Lottie-маскот "Не уходи!", что уже
          проверен в задачнике (components/modals/exit-modal.tsx),
          вместо прежнего резко появлявшегося статичного div. */}
      <TrainerExitModal open={showExitModal} onOpenChange={setShowExitModal} />
    </div>
    </HintProvider>
  )
}
