// components/geometry/WalkthroughLog.tsx
//
// Общие строительные блоки "накопительного" лога для ВСЕХ интерактивных
// разборов по шагам — и курсовых (TangentialQuadWalkthrough,
// TrapezoidWalkthrough), и тренажёрных (SINWALK/LOGWALK/LOGSUBWALK/
// LOGDEFWALK/LOGPOWWALK, app/t-lesson/[t_lessonId]/type-*walk.tsx). Принцип
// (по прямой просьбе пользователя, обкатан на TangentialQuadWalkthrough):
// текст решения печатается по буквам (Typewriter) и НЕ стирается по
// мере перехода к следующему шагу — новые блоки дописываются НИЖЕ уже
// показанных, страница сама скроллит к новому блоку так, чтобы он начинался
// у ВЕРХА экрана (см. useSceneFocus). Ссылка на
// условие — не сдвиг маркера по статичному тексту, а НОВАЯ короткая
// цитата с оранжевой пометкой "Условие" рядом. Если диаграмма меняется —
// рисуется НОВый экземпляр ниже, старый не трогается.

import { MemeClip, pickMemeClip, REMEMBER_CLIPS, type ClipName } from '@/components/meme-clip'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import Latex from 'react-latex-next'
import Confetti from 'react-confetti'
import { createPortal } from 'react-dom'
import { useWindowSize } from 'react-use'
import { RotateCcw } from 'lucide-react'
import { UnclearButton } from './unclear-button'
import { playDoneMini, preloadUiSounds } from '@/lib/sound'
import { HighlightWord } from './WalkthroughMarker'
import { Typewriter } from './Typewriter'
import { pickMoreMeme, memeFlip } from '@/lib/moreMemes'
import { SideMeme } from '@/components/side-meme'
import { cancelPendingRightMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { LOTTIE_STEP_BY_STEP_FIERY_LIST, getRandomLottie } from '@/src/constants/lottieConstants'
import { cn } from '@/lib/utils'
import Lottie, { preloadLottie } from '@/components/lottie-player'
import { showGaga } from '@/components/gaga-buddy'

// lottie-react трогает document при монтировании — статический импорт в
// SSR-путь уже не раз ронял dev/prod в этом проекте (см. CLAUDE.md,
// TrainerMascot.tsx и др.), поэтому всегда через dynamic(ssr:false).
// Lottie грузится через общую обёртку (JSON — по URL, не в бандле)

// Единый "цвет внимания" ("смотри сюда"/"важно") для всех разборов по
// шагам — оранжевый из «Палитры ggege» (см. CLAUDE.md), используется и
// здесь (BlinkingExclaim), и в других геометрических диаграммах (см.
// LEGS_HIGHLIGHT_COLOR в TrapezoidDiagram.tsx) — одна точка правды,
// чтобы цвет "важно/смотри сюда" не расходился по разным разборам.
export const ATTENTION_COLOR = GGEGE_PALETTE.orange.button

// Эталонная «обводка фломастером» (оранжево-золотая, нарисованная от руки петля с
// нахлёстом) — взята из урока «Тангенс = синус / косинус» (type-trigvalwalk.tsx,
// MarkerCircle), принята пользователем за образец (2026-10-05). Кладётся внутрь
// элемента с position: relative — растягивается на его размер + 12px с каждой стороны.
// Стикер-«стекло» (стандарт с 2026-10-09): цветная рамка, тёмная полупрозрачная подложка с оттенком цвета
// и размытие того, что под стикером (линии окружности, пунктир) — значение всегда читается.
// Использовать для всех стикеров поверх рисунков (HTML-элементы поверх SVG).
export const glassStickerStyle = (color: string): React.CSSProperties => ({
    color,
    borderColor: color,
    background: `linear-gradient(${hexToRgba(color, 0.22)}, ${hexToRgba(color, 0.22)}), rgba(22, 31, 35, 0.62)`,
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
})

// «Стикер текста» (2026-10-09): короткая фраза в облачке посередине экрана, поверх всех анимаций,
// стеклянный фон размывает то, что под ним. Появляется с отскоком, держится holdMs и с отскоком
// исчезает, потом зовёт onDone. Через портал в body — иначе transform у предков сдвигает fixed.
export const TextSticker = ({ text, color = '#F2C35B', holdMs = 1500, onDone }: { text: React.ReactNode; color?: string; holdMs?: number; onDone?: () => void }) => {
    const [mounted, setMounted] = useState(false)
    const [out, setOut] = useState(false)
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        setMounted(true)
        const t1 = setTimeout(() => setOut(true), 450 + holdMs)
        const t2 = setTimeout(() => doneRef.current?.(), 450 + holdMs + 450)
        return () => { clearTimeout(t1); clearTimeout(t2) }
    }, [holdMs])
    if (!mounted) return null
    return createPortal(
        <div className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center px-6">
            <motion.div initial={{ scale: 0, opacity: 0 }}
                animate={out ? { scale: [1, 1.12, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
                transition={out ? { duration: 0.4, ease: 'easeIn' } : { type: 'spring', stiffness: 380, damping: 11 }}
                className="rounded-3xl border-2 px-7 py-4 text-3xl md:text-4xl font-black text-center shadow-2xl"
                style={{ ...glassStickerStyle(color), backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}>
                {text}
            </motion.div>
        </div>,
        document.body,
    )
}

// «Операция многоточие» (2026-10-10): пауза-раздумье между фразами — «.» → «..» → «...» (два круга), потом onDone.
// Место под точки занято заранее, ничего не прыгает.
export const EllipsisPause = ({ onDone, rounds = 2, stepMs = 450, className }: { onDone?: () => void; rounds?: number; stepMs?: number; className?: string }) => {
    const [n, setN] = useState(1)
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        let k = 1
        const id = setInterval(() => {
            k += 1
            if (k > rounds * 3) { clearInterval(id); setN(3); doneRef.current?.(); return }
            setN(((k - 1) % 3) + 1)
        }, stepMs)
        return () => clearInterval(id)
    }, [rounds, stepMs])
    return (
        <div className={className ?? 'w-full h-9 text-center text-3xl font-black leading-none text-[#F2F7FB] tracking-[0.2em]'}>
            {'.'.repeat(n)}
        </div>
    )
}

export const MARKER_LOOP_COLOR = '#F2C35B'
export const MARKER_LOOP_PATH = 'M 86 24 C 66 0, 16 4, 7 44 C 0 86, 58 102, 90 80 C 104 64, 99 34, 72 18'
export const MarkerLoop = ({ active = true, delay = 0, color = MARKER_LOOP_COLOR, pad = 12 }: { active?: boolean; delay?: number; color?: string; pad?: number }) => (
    <svg
        className="pointer-events-none absolute z-10 overflow-visible"
        viewBox="0 0 100 100" preserveAspectRatio="none"
        style={{ left: -pad, top: -pad, width: `calc(100% + ${pad * 2}px)`, height: `calc(100% + ${pad * 2}px)` }}
    >
        <motion.path
            d={MARKER_LOOP_PATH} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={active ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut', delay }}
        />
    </svg>
)

export const PENDING_COLOR = '#5C6B73'
export const CORRECT_COLOR = '#A1D151'
export const WRONG_COLOR = '#DC605B'
// Цвет мигающего курсора-приглашения "|" на месте ещё не введённого
// числового ответа (см. CURSOR_LATEX/useGlyphBlink ниже) — тот же синий
// акцент, что уже используется в проекте для "сюда сейчас вводим"
// (type-insert.tsx ACTIVE_COLOR).
export const ACTIVE_COLOR = '#4A90D9'

// Подписи кнопки "Дальше" в разборах по шагам — по прямой просьбе
// пользователя вместо всегда одинакового "Дальше" иногда показываем что-то
// живое ("Понятно", "Я понял"...), в т.ч. несколько зумерских словечек —
// тот же принцип разнообразия, что уже есть у MOTIVATIONAL_NEXT_PHRASES
// в usefulFunctions.ts, но с другим тоном (не "я молодец", а "ок, погнали
// дальше") — отдельный пул, не смешивается с тем.
export const WALKTHROUGH_NEXT_PHRASES = [
    'Понятно',
    'Давай дальше',
    'Я понял',
    'Пока легко',
    'Го дальше',
    'Всё чётко',
    'Норм, го',
    'Вкатился',
    'Погнали',
    'Изи',
    'ГААААААЗ',
    'Газуем дальше',
    'Форсим дальше',
    'Жми на газ',
    'Фармим дальше',
    'Го фармить',
    'Фармим знания',
    'Фарм продолжается',
    'GG, дальше',
    'GG, го',
    'GG WP, дальше',
    'Джи-Джи, дальше',
    'Джи-Джи, го',
];

// defaultLabel — обычное "Дальше"/"Готово" и т.п., chance — как часто
// вместо него показывать одну из фраз выше.
// Вместо «Дальше» — всегда смешное слово (просьба пользователя, 2026-10-02:
// «как в математике» — сперва было только в уроке 490). Колода без повторов:
// пока не выпадут все фразы, ни одна не повторится. «ГААААЗ» — редкая.
export const FUN_NEXT_PHRASES = [
    'Агась', 'Го!', 'Понял-принял', 'Изи', 'Погнали', 'Фармим дальше', 'Ясно-понятно', 'Ок, бро', 'Вкатился', 'База',
    'Жми на газ', 'Чётко', 'Без базара', 'Понятно, го', 'Окей-окей', 'Принято', 'Летс го', 'Записал',
    'Кайф, дальше', 'Чекнул', 'Залетаем', 'Врубился', 'Мотаю на ус', 'Всё по фактам', 'Дошло', 'Так-так, дальше',
    'Логично', 'Ну го', 'Зашло', 'Опа, понял', 'Красиво', 'Едем дальше', 'Шарю', 'Агонь', 'Изи катка',
    'Ещё!', 'Гоу-гоу', 'Вот это да', 'ГААААЗ',
];
let funDeck: string[] = [];
let lastFun = '';
export const pickFunNextLabel = (): string => {
    if (funDeck.length === 0) {
        funDeck = [...FUN_NEXT_PHRASES];
        for (let i = funDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [funDeck[i], funDeck[j]] = [funDeck[j], funDeck[i]];
        }
        if (funDeck[funDeck.length - 1] === lastFun) funDeck.unshift(funDeck.pop()!);
    }
    lastFun = funDeck.pop()!;
    return lastFun;
};

// Аргументы оставлены для совместимости — теперь всегда смешное слово.
// eslint-disable-next-line no-unused-vars
export const pickWalkthroughNextLabel = (_defaultLabel: string, _chance?: number): string => pickFunNextLabel();

// Подписи той же кнопки "Дальше", но ПОСЛЕ НЕВЕРНОГО ответа тренировочного
// задания — по прямой просьбе пользователя (2026-09-19, "текст будет не
// тот же самый подбадривающий... а например 'Да понял я, понял'/
// 'Андестенд'") другой тон: не поздравление ("Изи"/"Погнали" после ошибки
// читалось бы как издёвка), а зумерское "принял, проехали" — согласие с
// объяснением, не самопохвала. Отдельный пул, чтобы не смешивать с
// WALKTHROUGH_NEXT_PHRASES.
export const WALKTHROUGH_WRONG_NEXT_PHRASES = [
    'Да понял я, понял',
    'Андестенд',
    'Кэп, принято',
    'Всё, звучит логично',
    'Ясно-понятно',
    'Затер себе на подкорку',
    'Ну лан, погнали дальше',
    'Чекнул, го дальше',
    'Забрал урок',
    'Мотаю на ус',
    'Слышь, ну ладно',
    'Бывает, го дальше',
];

export const pickWalkthroughWrongLabel = (defaultLabel: string, chance: number = 0.4): string => {
    if (Math.random() < chance) {
        return WALKTHROUGH_WRONG_NEXT_PHRASES[Math.floor(Math.random() * WALKTHROUGH_WRONG_NEXT_PHRASES.length)];
    }
    return defaultLabel;
};

// Транзиентный (автоматически гаснущий) баннер при клике на НЕВЕРНЫЙ
// вариант в режиме "пробуй, пока не угадаешь" тренировочных заданий —
// по прямой просьбе пользователя (2026-09-20) отдельный зумерский пул,
// не смешивается ни с WALKTHROUGH_WRONG_NEXT_PHRASES (та — тон кнопки
// "Дальше" ПОСЛЕ завершения попытки), ни с CORRECT_FEEDBACK_PHRASES.
export const WRONG_TRY_PHRASES = [
    'О нет, попробуй ещё',
    'Мимо, го ещё разок',
    'Не в этот раз, бро',
    'Упс, не то',
    'Стоп, не он — пробуй дальше',
    'Мимо кассы',
    'Ауч, давай ещё раз',
    'Неа, не считово',
    'Промах — пробуй дальше',
    'Так не пойдёт, го снова',
    'Кринж, но бывает — пробуй ещё',
    'Не туда, чекни другой',
];

export const pickWrongTryPhrase = (): string => {
    return WRONG_TRY_PHRASES[Math.floor(Math.random() * WRONG_TRY_PHRASES.length)];
};

// Кнопка "Дальше"/"Готово" разборов по шагам — по прямой просьбе
// пользователя (2026-09-18, "не очень похожа на кнопку") приведена к
// ТОЧНО ТОЙ ЖЕ 3D-псевдо-кнопке, что уже использует общая нижняя кнопка
// тренажёра (components/trainer-question.tsx, getButtonColor/style —
// boxShadow-"ступенька" + active:translate-y-1, а не border-b-4), с теми
// же цветами (light-green #A1D151/тёмная тень #876E4A когда активна,
// нейтральный #3A464E/#1A2A3A пока задизейблена) — единый визуальный
// язык вместо своих произвольных цветов на каждый разбор. w-full/flex-1
// (не max-w-xs, как было раньше) — растягивается на всю ширину контента,
// а не остаётся узкой "таблеткой" по центру. h-[52px] — явная высота
// (вместо одного лишь py-3, которое давало высоту от line-height текста)
// — нужна, чтобы иконочные BackButton/ReplayButton рядом (их контент —
// иконка 20px, не строка текста) могли совпасть по высоте день-в-день, а
// не только по py-* (см. их же комментарий: без явной высоты кнопки
// расходились на 2px — 50px у иконочных vs 52px у этой, пойман
// пользователем визуально).
// Пока на кнопку нельзя нажать (идёт печать/анимация сцены) — она ПОЛНОСТЬЮ
// прозрачна и некликабельна, но место под неё сохранено (ряд не прыгает).
// Проявляется, когда уже можно жать (просьба пользователя 2026-10-01: «зачем
// видеть кнопку и её текст заранее, если на неё ещё нельзя нажать»).
let wtNextListenerOn = false
export const walkthroughButtonClass = (enabled: boolean) => cn(
    'wt-next flex-1 h-[52px] flex items-center justify-center rounded-lg font-bold text-lg transition-all duration-300 active:translate-y-1 active:!shadow-none',
    enabled ? 'bg-[#A1D151] text-[#151F24] cursor-pointer opacity-100 scale-100' : 'bg-[#A1D151] text-[#151F24] opacity-0 scale-95 pointer-events-none',
);
export const walkthroughButtonStyle = (enabled: boolean): { boxShadow: string } => ({
    boxShadow: enabled ? '0 4px 0 #876E4A' : '0 4px 0 #1A2A3A',
});

// ===== "Фокус" на текущей сцене накопительного лога — по прямой просьбе
// пользователя (2026-09-18): когда начинается новая сцена, все ПРЕДЫДУЩИЕ
// становятся бледнее (opacity), чтобы взгляд сразу понимал, куда смотреть
// теперь; плюс автоскролл к новой сцене (см. useEffect ниже). Общий кусок
// для ВСЕХ разборов — тренажёрных (SINWALK/LOGWALK/LOGDEFWALK/LOGSUBWALK/
// LOGPOWWALK и др.) и курсовых (TrapezoidWalkthrough/TangentialQuadWalkthrough,
// 2026-09-19) — каждый передаёт свой `latestKey` (какая сцена сейчас новая)
// и `contentSettled` (напечатался ли текст текущей сцены — см. ниже, зачем).
//
// "Назад" (см. BackButton) больше НЕ живёт в этом хуке — по прямой
// просьбе пользователя (2026-09-19, "надо сделать полный шаг назад,
// чтобы сцена начала заново проигрываться, а последнюю сцену стереть")
// кнопка "назад" стала настоящим откатом РЕАЛЬНОГО состояния
// (step/trialIndex и т.п.), а не просто визуальным "полистать". Раз
// откат состояния всегда РЕАЛЕН, "активная" сцена — просто latestKey
// БЕЗ отдельного focusedKey/goBack — сцены, которых больше нет
// (step/trialIndex откатились до них), сами перестают рендериться. Сам
// откат состояния — уникальный для каждого разбора (свои квизы/answers)
// и реализован в каждом type-*walk.tsx отдельно, эта функция уже не
// про него.
//
// ПЕРЕДЕЛАНО 2026-09-30 по прямой жалобе пользователя (LENZWALK, клик
// "Го по-тихому"): раньше при появлении ВТОРОЙ сцены хук ОДИН раз навешивал
// `paddingTop` на общий контейнер лога, чтобы ранние сцены стартовали
// примерно с середины экрана ("центрирование") — но раз этот паддинг
// добавляется ПОСЛЕ того, как первая сцена уже отрисована и видна, он
// физически раздвигает контейнер СВЕРХУ и визуально СДВИГАЕТ ВНИЗ уже
// показанную сцену — ровно тот дёрганый скачок, на который пожаловался
// пользователь ("вся верхняя сцена сдвигается вниз"). Пользователь явно
// попросил отказаться от идеи центрирования вообще и вместо этого всегда
// подводить НОВУЮ сцену к ВЕРХУ экрана (целиком помещается на телефон),
// не трогая позицию уже показанного контента. `topPaddingVh`-параметр
// (центрирующий отступ) убран целиком вместе с веткой "выше 60% экрана —
// к верху, иначе — низ на 3/4" — теперь один и тот же расчёт для любой
// сцены: её верхний край подъезжает к фиксированному отступу от верха
// вьюпорта. "Серое" затемнение старых сцен (SceneWrapper, opacity) не
// трогалось — работает как и раньше.
export function useSceneFocus(latestKey: string, contentSettled: boolean) {
    const refs = useRef<Record<string, HTMLDivElement | null>>({})
    const isActive = (key: string) => key === latestKey
    const sceneRef = (key: string) => (el: HTMLDivElement | null) => { refs.current[key] = el }

    // САМАЯ ПЕРВАЯ сцена лога рендерится СРАЗУ под уже видимым облаком
    // маскота (см. trainer-question.tsx) — по прямой жалобе пользователя
    // (2026-09-23, FARADAYWALK) ей НЕ нужен автоскролл вообще — для
    // высоких первых сцен (увеличенный магнит) скролл уводил страницу ВНИЗ
    // настолько, что облако с Лотти пропадало из вида. Запоминаем ключ
    // самой первой сцены ОДИН раз (при первом рендере, синхронно, не в
    // эффекте) и, пока latestKey всё ещё указывает на неё — полностью
    // пропускаем скролл (эффект на неё срабатывает дважды — на появление и
    // на contentSettled, оба раза должны быть пропущены). Начиная со
    // ВТОРОЙ сцены — обычное поведение, как и раньше: пользователь уже
    // пролистал лог, маскот выше уже не единственная точка внимания.
    const firstKeyRef = useRef<string | null>(null)
    if (firstKeyRef.current === null) firstKeyRef.current = latestKey
    // Ключ сцены, к которой уже скроллили (чтобы отличить «новая сцена» от «сцена доиграла»).
    const shownKeyRef = useRef<string | null>(null)

    // Скроллим к САМОЙ СЦЕНЕ (не к маркеру в конце лога) — раньше
    // useStickToBottom целился в пустой `endRef`, стоящий ПОСЛЕДНИМ в
    // потоке (сразу за ним в DOM только кнопочная панель) — центрировать
    // точку, под которой физически нет контента, browser не может
    // (скролл упирается в максимум раньше, чем достигает центра) —
    // реальная причина жалобы "новая сцена внизу экрана". У самой сцены
    // есть протяжённость, такой проблемы нет. Срабатывает дважды: сразу
    // по появлению (сцена уже примерно на месте) и повторно, когда
    // contentSettled меняется (текст дописан начисто — на случай если
    // печать текста успела подрасти высоту уже после первого скролла).
    // Верхний край новой сцены ставим у верха вьюпорта (с небольшим
    // отступом) — ВСЕГДА, независимо от высоты сцены, чтобы она целиком
    // помещалась на экран телефона и НЕ требовала центрирования. Чтобы
    // вообще было куда скроллить (страница кончается сразу за кнопками),
    // контейнеру разбора один раз добавляется нижний отступ — он ничего
    // не сдвигает (пустое место добавляется ПОСЛЕ последнего элемента, не
    // перед первым), поэтому старый контент от него не дёргается.
    useEffect(() => {
        const el = refs.current[latestKey]
        if (!el) return
        if (latestKey === firstKeyRef.current) return
        const container = el.parentElement?.parentElement
        if (container && !container.dataset.scrollPad) {
            container.dataset.scrollPad = '1'
            container.style.paddingBottom = '60vh'
        }
        const rect = el.getBoundingClientRect()
        // Новая сцена — верх к верху экрана. А когда сцена ДОИГРАЛА (contentSettled) — к верху НЕ прыгаем:
        // у длинной сцены (Виета 502, «тупо проверяем x = 1») это уносило экран далеко вверх от кнопки.
        // Только если низ сцены ушёл за экран — подтягиваем его (с запасом под кнопку «Дальше»).
        const isNewScene = shownKeyRef.current !== latestKey
        shownKeyRef.current = latestKey
        if (isNewScene) {
            window.scrollBy({ top: rect.top - 80, behavior: 'auto' })
        } else {
            const overflow = rect.bottom - (window.innerHeight - 110)
            if (overflow > 0) window.scrollBy({ top: overflow, behavior: 'smooth' })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [latestKey, contentSettled])

    // Звук «дальше» — в момент НАЖАТИЯ кнопки перехода (зелёная кнопка walkthroughButtonClass, класс wt-next),
    // а не когда она появилась (просьба пользователя 2026-10-30). Один слушатель на документ.
    useEffect(() => {
        preloadUiSounds()
        if (wtNextListenerOn) return
        wtNextListenerOn = true
        document.addEventListener('click', (e) => {
            const btn = (e.target as HTMLElement | null)?.closest?.('.wt-next') as HTMLButtonElement | null
            // Кнопки ВНУТРИ сцены («Понял, минус тоже важен!» и т.п.) — не переход к новой сцене, их не озвучиваем.
            if (btn && !btn.disabled && !btn.closest('[data-wt-scene]')) playDoneMini()
        }, true)
    }, [])

    return { isActive, sceneRef }
}

// Счётчики "повторов" на ключ сцены — раньше жили только в SINWALK (для
// кнопки "Повторить"), теперь общие: тот же механизм двигает и
// "Повторить", и полный откат "назад" (обоим нужно ПЕРЕМОНТИРОВАТЬ
// содержимое сцены, чтобы её анимация — Typewriter/DiagramBlock/
// NumSticker bounce — проигралась заново, а не осталась в уже
// осевшем состоянии). Key самой сцены/SceneWrapper — СТАБИЛЬНЫЙ (`step-N`,
// без nonce), а вложенный внутрь неё контент — `key={`step-N-${nonceFor('step-N')}`}`.
// Молнии «КОМБО» в разборах (как в обычном тренажёре): считаем задания подряд,
// решённые С ПЕРВОЙ попытки. 5 (10, 15…) — жёлтая, 8 (16…) — синяя. Ошибка
// обнуляет серию. Молнию рисует TQUIZ (слушает событие) — тем же LightningStrike.
export const WALKTHROUGH_COMBO_EVENT = 'walkthrough-combo'
export function useWalkthroughCombo() {
    const streak = useRef(0)
    return useCallback((firstTry: boolean) => {
        if (!firstTry) { streak.current = 0; return }
        streak.current += 1
        const n = streak.current
        // Шлём на каждый ответ с первой попытки: TQUIZ запоминает рекорд серии для экрана итогов,
        // а молнию рисует только на кратных 5 и 8.
        window.dispatchEvent(new CustomEvent(WALKTHROUGH_COMBO_EVENT, { detail: { n } }))
    }, [])
}

export function useReplayNonces() {
    const [nonces, setNonces] = useState<Record<string, number>>({})
    const bump = (key: string) => setNonces((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }))
    const nonceFor = (key: string) => nonces[key] ?? 0
    return { bump, nonceFor }
}

// Обёртка ОДНОЙ сцены лога — тускнеет, когда перестаёт быть "текущей" (см.
// useSceneFocus). Key/ref на НЕЙ обязаны быть СТАБИЛЬНЫМИ (не завязаны на
// replay-nonce конкретного разбора, см. SINWALK) — иначе клик "Повторить"
// пересоздавал бы саму обёртку вместе с DOM-узлом, который нужен для
// скролла "назад", вместо того чтобы пересоздавать только содержимое.
export const SceneWrapper = ({ active, innerRef, children }: { active: boolean; innerRef?: React.Ref<HTMLDivElement>; children: React.ReactNode }) => {
    const localRef = useRef<HTMLDivElement | null>(null)
    const setRef = useCallback((el: HTMLDivElement | null) => {
        localRef.current = el
        if (typeof innerRef === 'function') innerRef(el)
        else if (innerRef) (innerRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    }, [innerRef])
    // Ушли к новой сцене — ролики прошлой не просто тускнеют, а останавливаются
    // (иначе зацикленные видео продолжают крутиться и отвлекать/греть процессор).
    // Observer — на случай, если видео смонтируется в уже неактивной сцене.
    useEffect(() => {
        const el = localRef.current
        if (active || !el) return
        const pauseAll = () => el.querySelectorAll('video').forEach((v) => { if (!v.paused) v.pause() })
        pauseAll()
        const mo = new MutationObserver(pauseAll)
        mo.observe(el, { childList: true, subtree: true })
        return () => mo.disconnect()
    }, [active])
    return (
        <motion.div
            ref={setRef}
            data-wt-scene=""
            data-wt-active={active ? '1' : '0'}
            animate={{ opacity: active ? 1 : 0.4 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="w-full flex flex-col gap-4"
        >
            {children}
        </motion.div>
    )
}

// Общий визуальный язык квадратных иконочных кнопок (Back/Replay) — та
// же boxShadow-"ступенька" + active:translate-y-1, что и у зелёной
// walkthroughButtonClass (см. её комментарий выше) вместо старого
// border-2/border-b-4 — тот старый вариант был на 2px ниже зелёной
// кнопки (50px vs 52px, border добавлял высоту в layout, boxShadow — нет)
// и визуально "гулял" по высоте относительно неё, что и заметил
// пользователь. h-[52px] — та же явная высота, что и у walkthroughButtonClass.
const iconButtonClass = (disabled: boolean | undefined) => cn(
    'shrink-0 w-12 h-[52px] rounded-lg transition-all duration-200 active:translate-y-1 active:!shadow-none flex items-center justify-center',
    disabled ? 'bg-[#3A464E] text-[#5C6B73] cursor-not-allowed opacity-90' : 'bg-[#1B252B] text-[#9AA7B0] hover:text-[#F2F7FB] cursor-pointer',
)
const iconButtonStyle = (disabled: boolean | undefined): { boxShadow: string } => ({
    boxShadow: disabled ? '0 4px 0 #1A2A3A' : '0 4px 0 #0A1216',
})

// Кнопка-стрелка "назад" — реальный откат к предыдущей сцене (см.
// useSceneFocus выше) — ставится РЯДОМ с ReplayButton там, где она есть,
// и отдельно там, где её нет.
// Раньше — стрелка «назад» (откат к прошлой сцене). По просьбе пользователя (2026-10-23) на её месте
// во всех разборах — кнопка «Непонятно» (модалка + сообщение админу в Telegram, см. unclear-button.tsx).
// Имя и пропы оставлены, чтобы не трогать ~30 разборов; onClick/disabled больше не используются.
export const BackButton = (_props: { onClick: () => void; disabled?: boolean }) => (
    <UnclearButton className={iconButtonClass(false)} style={iconButtonStyle(false)} />
)

// Кнопка "повторить" — переигрывает анимацию ТЕКУЩЕЙ (уже показанной)
// сцены заново, не трогая состояние (в отличие от BackButton, которая
// откатывает состояние на предыдущую сцену). Раньше жила только локально
// в SINWALK — по прямой просьбе пользователя ("почему в этом stepbystep
// нет кнопки повтора") обобщена сюда и подключена во всех разборах:
// вызывающий просто зовёт `bumpNonce(latestSceneKey)` (та же пара из
// useReplayNonces(), что уже используется для отката BackButton'ом), не
// трогая ни `step`, ни ответы — сцена ремонтируется с тем же состоянием,
// проигрывая entrance-анимацию (Typewriter/DiagramBlock/NumSticker bounce)
// заново.
export const ReplayButton = ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title="Повторить анимацию"
        className={iconButtonClass(disabled)}
        style={iconButtonStyle(disabled)}
    >
        <RotateCcw className="w-5 h-5" />
    </button>
)

// ===== Админская "карта этапов" — ШАБЛОННЫЙ переиспользуемый компонент
// (по прямой просьбе пользователя, утверждён на SINWALK 2026-09-23) —
// вертикальный столбик пронумерованных кружков-ссылок, позволяющий
// admin'у прыгать в любую сцену разбора, не проходя урок заново. Любой
// новый *WALK-разбор подключает его ОДНОЙ строкой:
//   {isAdmin && <AdminSceneMap entries={...} onJump={jumpToScene} disabled={advancing} />}
// без единого доп. ref/effect в самом файле разбора — вся логика (в т.ч.
// автоскролл активного кружка и позиционирование панели) — здесь.
//
// Цветовая конвенция (см. историю в CLAUDE.md): вводные/обучающие сцены —
// нейтральный серый (MAP_INTRO_COLOR), а ВЕСЬ тренировочный блок
// (сколько бы заданий в нём ни было) — ОДИН кружок красного цвета
// (MAP_PRACTICE_COLOR), не по кружку на каждое упражнение — иначе карта
// быстро раздувается для уроков с большим числом тренировочных заданий.
// Любые сцены ПОСЛЕ тренировки (recap/новый материал и т.п.) — снова
// серые, как и вводные, если явно не задумана своя роль.
export const MAP_INTRO_COLOR = '#8B98A1'
export const MAP_PRACTICE_COLOR = '#DC605B'

export type AdminMapEntry = { dotKey: string; label: string; jumpKey: string; isActive: boolean; color: string }

// Ширина панели (кружки + подписи) — совпадает с шириной spacer'а ниже
// (w-11 = 44px), одна константа вместо двух мест, которые могли бы
// разойтись.
const MAP_PANEL_WIDTH_PX = 44
// Суммарный горизонтальный отступ ОТ ВЬЮПОРТА до самого max-w-контейнера
// разбора — сумма ВСЕХ обёрточных px-* на пути от <body> до этого
// контейнера. Общий для ЛЮБОГО *WALK-разбора, т.к. все они рендерятся
// внутри ОДНОЙ и той же общей "оболочки вопроса"
// (components/trainer-question.tsx): px-4 (16px) на моушн-обёртке
// вопроса + px-1 (4px) на обёртке над ней = 20px с каждой стороны. Если
// эта оболочка когда-нибудь поменяет свои паддинги — поправить только
// здесь, один раз на все разборы.
const QUESTION_SHELL_INSET_PX = 20

// Карта этапов временно ВЫКЛЮЧЕНА для всех (по просьбе пользователя 2026-10-05,
// «пока нигде пользоваться не будем»): компонент и его подключения в *WALK-разборах
// остаются в коде, чтобы вернуть — достаточно поставить true.
const ADMIN_SCENE_MAP_ENABLED = false

// enabled — включить карту точечно для конкретного разбора, не трогая общий выключатель.
export const AdminSceneMap = (props: AdminSceneMapProps) => (ADMIN_SCENE_MAP_ENABLED || props.enabled ? <AdminSceneMapPanel {...props} /> : null)

type AdminSceneMapProps = { entries: AdminMapEntry[]; onJump: (jumpKey: string) => void; disabled?: boolean; containerMaxWidthRem?: number; enabled?: boolean }

const AdminSceneMapPanel = ({
    entries, onJump, disabled, containerMaxWidthRem = 46,
}: AdminSceneMapProps) => {
    // position:sticky для этой панели на практике НЕ работает — ближайший
    // "overflow-y-auto" предок (motion.div вопроса в components/trainer-
    // question.tsx) сам никогда не скроллится (его высота просто растёт
    // вместе с контентом внутри min-h-screen, а не h-screen с реально
    // ограниченной высотой) — реальный скролл идёт на уровне <html>.
    // sticky, посчитанный относительно якоря, который сам никогда не
    // скроллится, не отражает реальный скролл страницы вообще
    // (подтверждено живьём — top уезжал в -474px при scrollY=614) — карта
    // просто уезжала за пределы экрана вместо того, чтобы "тащиться" за
    // пользователем. Исправлено настоящим position:fixed — он всегда
    // честно относительно вьюпорта, "прикноплен" к экрану независимо от
    // прокрутки. Вертикально — по прямой просьбе пользователя, по центру
    // экрана (top:50%+translateY(-50%)), а не у верхнего края.
    //
    // Горизонталь (left) — ЧИСТЫЙ CSS calc(), НЕ JS-замер через ref. Первая
    // версия мерила позицию spacer'а через getBoundingClientRect() в
    // эффекте — и на телефоне после первой загрузки панель иногда не
    // появлялась вовсе (поворот экрана её "чинил"). Причина глубже, чем
    // просто "рано измерили": контейнер вопроса — framer-motion motion.div
    // со slide-in анимацией (x:100→0); ЛЮБОЙ ненулевой transform на
    // предке — по спецификации CSS — на время своего действия делает ЕГО
    // (а не вьюпорт) точкой отсчёта для ВСЕХ потомков с position:fixed.
    // Пока анимация играет (обычно доли секунды, но эффект тот же
    // механизм, что и сам баг), JS-замер попадал на непрогнозируемый
    // момент — то до, то после того как transform схлопнется обратно в
    // "none". Чистый calc() эту гонку не устраняет полностью (доля
    // секунды self-fix, как и у самого слайда текста), зато не зависит ни
    // от какого асинхронного момента ПОСЛЕ анимации — тот же результат,
    // что и у измерения, но БЕЗ состояния/эффекта/ререндера. Формула:
    // контейнер разбора — max-w-{containerMaxWidthRem}rem, отцентрирован
    // (mx-auto) внутри доступной ширины (100vw минус общий отступ
    // QUESTION_SHELL_INSET_PX с каждой стороны) — при СИММЕТРИЧНЫХ
    // отступах слева/справа центр контейнера совпадает с центром вьюпорта
    // (50vw) независимо от величины отступа, поэтому правый край
    // контейнера = 50vw + containerWidth/2, а left панели = этот край
    // минус её собственная ширина (панель — последний элемент в
    // flex-row, физически прижата к правому краю контейнера).
    const containerWidthCss = `min(calc(100vw - ${QUESTION_SHELL_INSET_PX * 2}px), ${containerMaxWidthRem}rem)`
    const panelLeftCss = `calc(50vw + (${containerWidthCss}) / 2 - ${MAP_PANEL_WIDTH_PX}px)`

    // Автопрокрутка карты к активному кружку — тот же ref+scrollIntoView
    // паттерн, что уже проверен в ChallengeNav (/lesson/376), срабатывает
    // на КАЖДУЮ смену активной сцены. Панель — настоящий position:fixed,
    // поэтому этот scrollIntoView трогает ТОЛЬКО собственный маленький
    // overflow-y-auto список кружков, не всю страницу.
    const activeDotRef = useRef<HTMLButtonElement>(null)
    const activeIdx = entries.findIndex((e) => e.isActive)
    const activeKey = entries[activeIdx]?.dotKey
    useEffect(() => {
        activeDotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
    }, [activeKey])

    return (
        <>
            <div className="shrink-0" style={{ width: MAP_PANEL_WIDTH_PX }} />
            <div
                className="fixed z-30 flex flex-col items-center gap-1.5 py-2"
                style={{ top: '50%', left: panelLeftCss, transform: 'translateY(-50%)', width: MAP_PANEL_WIDTH_PX }}
            >
                <div className="text-[9px] text-[#6B7A83] font-bold tracking-wide mb-1">ЭТАПЫ</div>
                <div
                    className="flex flex-col items-center gap-2 max-h-[70vh] overflow-y-auto py-1 [&::-webkit-scrollbar]:hidden"
                    style={{ scrollbarWidth: 'none' }}
                >
                    {entries.map((entry, idx) => (
                        <button
                            key={entry.dotKey}
                            ref={entry.isActive ? activeDotRef : undefined}
                            type="button"
                            title={entry.label}
                            onClick={() => onJump(entry.jumpKey)}
                            disabled={disabled}
                            className="rounded-full transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center justify-center font-black leading-none"
                            style={{
                                width: entry.isActive ? 22 : 16,
                                height: entry.isActive ? 22 : 16,
                                fontSize: entry.isActive ? 10 : 8,
                                backgroundColor: entry.isActive ? entry.color : hexToRgba(entry.color, 0.4),
                                border: entry.isActive ? '2px solid #F2F7FB' : 'none',
                                color: '#F2F7FB',
                            }}
                        >
                            {idx + 1}
                        </button>
                    ))}
                </div>
                <div className="text-[9px] text-[#6B7A83] mt-1 whitespace-nowrap">{activeIdx + 1}/{entries.length}</div>
            </div>
        </>
    )
}

// Конфетти на "локальный" верный ответ ВНУТРИ разбора по шагам — по
// прямой просьбе пользователя, во ВСЕХ таких разборах (SINWALK, LOGWALK
// и будущих): и на финальный итог обучающей части (например "Ответ:
// log₂15"), и на каждый верный ответ тренировочного задания. Легче, чем
// уже существующие Confetti в CaseReel.tsx/celebration.tsx (это частый,
// повторяющийся эффект внутри ОДНОГО урока, не разовое празднование
// завершения всего урока) — recycle=false (падает один раз и
// останавливается, не зацикливается), умеренное numberOfPieces. Родитель
// сам решает, когда монтировать/размонтировать (см. TypeSinWalk/
// TypeLogWalk — обычно "пока текущий шаг/задание видно").
export const LocalAnswerConfetti = () => {
    const { width, height } = useWindowSize()
    return (
        <Confetti
            width={width}
            height={height}
            recycle={false}
            numberOfPieces={130}
            gravity={0.25}
            style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 60 }}
        />
    )
}

// Milestone-проверка для "огненного" оформления фидбек-плашки
// (FieryFeedbackBanner ниже) в тренировочных заданиях разбора — по
// прямой просьбе пользователя: на первом упражнении (1/N) и далее на
// каждом четвёртом (1, 4, 8, 12...). trialIndex — 0-индексированный (как
// везде в этих файлах: `i`/`trialIndex` в цикле по trials/trialConfigs),
// внутри переводится в порядковый номер упражнения (1-индекс) для
// сравнения.
export function isFieryMilestoneTrial(trialIndex: number): boolean {
    const n = trialIndex + 1
    return n === 1 || n % 4 === 0
}

// Плашка с фидбеком на верный ответ тренировочного задания. Обычная
// (fiery=false) — тонкая однострочная плашка, как и была всегда.
// "Огненная" (fiery=true, только на milestone-заданиях — см.
// isFieryMilestoneTrial) — крупнее по высоте, текст сдвинут правее, а
// слева — зацикленный (loop, без остановки, пока плашка на экране)
// Lottie-ролик, случайно выбранный из 7 присланных пользователем
// (public/Lottie/stepByStepFiery/). Раньше "огненный" эффект был
// отдельным fullscreen-оверлеем (`FieryCelebration`) поверх всего экрана —
// по прямой просьбе пользователя (сливался с фоном, слишком навязчиво)
// заменён на этот инлайн-вариант внутри самой плашки.
// Облачко и Lottie появляются одновременно: ждём подгрузки модуля
// lottie-react (dynamic-импорт), только потом показываем банер.
export const useLottieModuleReady = (needed: boolean, data?: unknown) => {
    const [ready, setReady] = useState(false)
    useEffect(() => {
        if (!needed) return
        preloadLottie(data).then(() => setReady(true)).catch(() => setReady(true))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [needed])
    return ready
}

// Мем справа от зелёной фразы — только у самой свежей фразы (у прошлых заданий исчезает), чтобы мемов не было слишком много.
let feedbackSeq = 0
const FEEDBACK_EVENT = 'walk-feedback-latest'
const useIsLatestFeedback = () => {
    const [id] = useState(() => ++feedbackSeq)
    const [latest, setLatest] = useState(true)
    useEffect(() => {
        window.dispatchEvent(new CustomEvent(FEEDBACK_EVENT, { detail: id }))
        const on = (e: Event) => setLatest((e as CustomEvent<number>).detail === id)
        window.addEventListener(FEEDBACK_EVENT, on)
        return () => window.removeEventListener(FEEDBACK_EVENT, on)
    }, [id])
    return latest
}

// Подбадривающий Мигель вместо Lottie-огоньков (их из приложения убрали): случайная поза, прилетает с отскоком + конфетти.
const FIERY_MIGUELS = ['happy', 'bullseye', 'dance', 'proud', 'fire', 'combo', 'salute-stars', 'trophy', 'victory', 'pizza', 'confetti', 'lounger', 'business-class', 'gamer', 'cat-mouse', 'judge', 'mvp', 'maracas', 'megaphone-balloons', 'pullup', 'fireworks', 'high-five'].map((n) => `/miguel/miguel-${n}.webp`)
// Фразы Мигеля на 1-й и каждый 4-й верный ответ: командир подбадривает своего бойца.
export const MIGUEL_CHEERS = [
    'Чётко, боец!', 'Так держать, новобранец!', 'Амиго, ты в ударе!', 'Вот это выправка!',
    'Мигель гордится тобой, боец!', 'Это было красиво, амиго!', 'Отряд, смотрите: боец это сделал!',
    'Так решают настоящие команданте!', 'Ещё одна высота взята!', 'Мышки в ангаре дрожат от твоей скорости!',
    'Лёгкая победа, амиго!', 'Котик бы одобрил: это проще, чем поймать мышку!', 'Из тебя выйдет генерал, боец!',
]
export const pickMiguelCheer = (i: number) => MIGUEL_CHEERS[(i * 5 + 2) % MIGUEL_CHEERS.length]

export const FieryMiguel = () => {
    const [src, setSrc] = useState<string | null>(null)
    useEffect(() => { setSrc(FIERY_MIGUELS[Math.floor(Math.random() * FIERY_MIGUELS.length)]) }, [])
    return (
        <div className="w-1/4 max-w-[110px] shrink-0">
            {src && (
                <>
                    {/* Стикеры Мигеля смотрят влево, а облачко справа: отражаем по горизонтали (на статичной обёртке). */}
                    <div style={{ transform: 'scaleX(-1)' }}>
                        <motion.img src={src} alt="" draggable={false} className="w-full object-contain pointer-events-none select-none"
                            initial={{ scale: 0.3, y: 30, rotate: -10, opacity: 0 }} animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 11 }} />
                    </div>
                    <LocalAnswerConfetti />
                </>
            )}
        </div>
    )
}

// Плашка с фидбеком на верный ответ тренировочного задания: зелёная фраза и справа покачивающийся стикер-мем из пака (SideMeme).
// Prop fiery оставлен ради совместимости вызовов: слева Мигеля больше не показываем (2026-11-11, по просьбе пользователя) —
// он пропадал при переходе к следующему заданию и вместо него появлялся бледный мем справа. Милестоуны (1-е и каждое 4-е) ничем не выделяем.
export const FieryFeedbackBanner = ({ children }: { children: React.ReactNode; fiery?: boolean }) => {
    // зелёная фраза уже есть — облачко-мем над кнопкой не нужно (свой мем справа)
    useEffect(() => { cancelPendingRightMeme() }, [])
    const latest = useIsLatestFeedback()
    return (
        <div className="w-full flex items-center gap-2">
            <div className="flex-1 min-w-0 flex items-center gap-2 rounded-xl px-4 py-2 font-bold justify-center bg-[#A1D15122] text-[#A1D151]">
                {children}
            </div>
            {latest && <SideMeme mood="yay" />}
        </div>
    )
}

// Похвала за верный ответ в тренировочных заданиях разбора — по прямой
// просьбе пользователя вместо всегда одинакового "Верно!" — живые
// зумерские фразы-подбадривания. Гендерно-нейтральные (не "красавчик"/
// "красавица" и т.п.) — пол пользователя не угадываем. Список расширен
// (2026-09-19, по прямой просьбе пользователя — "Бомба" повторялась
// слишком часто) — больше вариантов снижает шанс подряд идущего повтора
// одной и той же фразы на нескольких заданиях одного урока.
export const CORRECT_FEEDBACK_PHRASES = [
    'Верно!',
    'Красава!',
    'Молоток!',
    'Огонь!',
    'Топчик!',
    'Бомба!',
    'Бомбезно!',
    'Бомбово!',
    'Бомбически!',
    'Бомбастика!',
    'Просто бомба!',
    'Бомбезный ответ!',
    'Бомбезно рассуждаешь!',
    'Бомбово решил!',
    'Бомбическая логика!',
    'Магия! Прямо Хогвартс!',
    'Дамблдор бы одобрил!',
    'Пять баллов Гриффиндору!',
    'Заклинание сработало!',
    'Волшебство, а не решение!',
    'Шрёдингер доволен: кот жив!',
    'Гамильтониан гордится!',
    'Пси-функция схлопнулась правильно!',
    'Мозг светится!',
    'Ты просто космос!',
    'Горжусь тобой!',
    'У тебя получается!',
    'Изи!',
    'В точку!',
    'Отпадно!',
    'Красота!',
    'Шик!',
    'Пушка!',
    'Мощно!',
    'Круто!',
    'Респект!',
    'Шаришь!',
    'Вот это да!',
    'Сила!',
    'Годнота!',
    'На волне!',
    'Всё по красоте!',
    'ГААААЗ!',
    'Газ в пол!',
    'GG!',
    'GG WP!',
    'GG EZ!',
    'ГГ, чётко!',
    'Джи-Джи!',
    'Джи-Джи, изи!',
    'Форсишь!',
    'Жёстко форсишь!',
    'Разогнался!',
    'Фармишь!',
    'Знания нафармлены!',
    'Жирный фарм!',
    'Фарм идёт!',
    'Чётко!',
    'Чистая работа!',
    'Как по нотам!',
    'Не подкопаться!',
    'Мозг включён!',
    'Голова варит!',
    'Математика сдалась!',
    'Формула на твоей стороне!',
    'Вот это скорость!',
    'Ни одной ошибки в мыслях!',
    'Идеально!',
    'Безупречно!',
    'Блестяще!',
    'Браво!',
    'Класс!',
    'Супер!',
    'Лучше не бывает!',
    'Попал в десятку!',
    'Прямо в яблочко!',
    'Снайпер!',
    'Точный удар!',
    'Это было сильно!',
    'Вот так и надо!',
    'Так держать!',
    'Не сбавляй!',
    'Разгоняешься!',
    'Набираешь ход!',
    'Лёгкая победа!',
    'Победа в одно касание!',
    'Задача вскрыта!',
    'Сейф открыт!',
    'Код подобран!',
    'Комбинация подобрана!',
    'Замок щёлкнул!',
    'Взломщик задач!',
    'Отмычка сработала!',
    'Сейф с ответом открыт!',
    'Щёлк! Дверца открылась!',
    'Слух как у медвежатника!',
    'Задача покорена!',
    'Раз-два и готово!',
    'Щёлкаешь как орешки!',
    'Орешки расколоты!',
    'Тема взята!',
    'Высота взята!',
    'Уровень пройден!',
    'Босс дрогнул!',
    'Лёд тронулся!',
    'Мозг на максималках!',
    'Прокачался!',
    'Опыт капает!',
    'Ты в потоке!',
    'Поймал волну!',
    'Вайб правильный!',
    'Вайб отличника!',
    'Ну ты даёшь!',
    'Вот это финт!',
    'Лови плюс!',
    'Плюсик в копилку!',
    'Копилка рада!',
    'Респект и уважуха!',
    'Уважуха!',
    'Сильный ход!',
    'Ход конём!',
    'Гроссмейстер!',
    'Профи!',
    'Мастер!',
    'Гений!',
    'Умница!',
    'Умняшка!',
    'Какой ум!',
    'Это просто разнос!',
    'Разнёс задачу!',
    'Зачёт!',
    'Пятёрка!',
    'Пять с плюсом!',
    'Отлично!',
    'Прекрасно!',
    'Превосходно!',
    'Восхитительно!',
    'Эпично!',
    'Легенда!',
    'Мощнейше!',
    'Взрыв мозга!',
    'Фейерверк!',
    'Салют!',
    'Ракета!',
    'Космос!',
    'Взлетаем!',
    'Турбо!',
    'Нитро!',
    'Ультра!',
    'Хит!',
    'Золото!',
    'Платина!',
    'Алмаз!',
    'Джекпот!',
    'Выбил страйк!',
    'Гол!',
    'Трёхочковый!',
    'Чемпион!',
    'Король задач!',
    'Королевский ответ!',
    'Всё чётко, без вопросов!',
    'Вопросов нет!',
    'Крыть нечем!',
    'Вот это поворот!',
];

// Порядок фраз перемешиваем один раз за сессию в браузере: фраза выбирается по индексу от «зерна» задания (детерминированно,
// чтобы не мигала при перерисовке), поэтому сами фразы под индексами меняются от захода к заходу, а не одни и те же «Бомба!» каждый раз.
// Фразы показываются только после ответа, то есть в браузере (не в серверном HTML), расхождения с гидрацией нет.
if (typeof window !== 'undefined') {
    for (let i = CORRECT_FEEDBACK_PHRASES.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[CORRECT_FEEDBACK_PHRASES[i], CORRECT_FEEDBACK_PHRASES[j]] = [CORRECT_FEEDBACK_PHRASES[j], CORRECT_FEEDBACK_PHRASES[i]]
    }
}

// Тот же приём, что в type-insert.tsx (трейнер) — цвет пропуска задаётся
// через \textcolor и потом ищется в уже отрисованном KaTeX по СВОЕМУ
// computed-цвету (браузер всегда возвращает rgb(), не исходный hex).
export const hexToRgb = (hex: string): string => {
    const n = parseInt(hex.slice(1), 16)
    return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}
export const PENDING_COLOR_RGB = hexToRgb(PENDING_COLOR)
export const ACTIVE_COLOR_RGB = hexToRgb(ACTIVE_COLOR)

// LaTeX-кусок пустого пропуска — пробел (\;) + синий мигающий "|" —
// вместо статичного "?", который никак не сообщал, что сюда нужно
// что-то ввести (по прямой просьбе пользователя, "надо чтобы было более
// user friendly"). Мигание применяется отдельно, см. useGlyphBlink.
export const CURSOR_LATEX = `\\;\\textcolor{${ACTIVE_COLOR}}{|}`

// Находит в уже отрисованном KaTeX (внутри containerRef) узел-глиф "|"
// нужного цвета и включает мигание — тот же WAAPI/класс-приём, что и у
// .animate-blank-blink/.animate-insert-float (react-latex-next не
// мемоизирует рендер, поэтому переприкладываем и через useLayoutEffect
// сразу после изменения, и интервалом-подстраховкой). В отличие от
// AB/CD-мигания в TangentialQuadWalkthrough — тут не нужно выбирать
// АКТИВНОГО из нескольких кандидатов: пока формула не проверена и ничего
// не набрано, курсор в ней всегда ровно один.
export function useGlyphBlink(containerRef: React.RefObject<HTMLElement | null>, deps: unknown[]) {
    const apply = () => {
        const container = containerRef.current
        if (!container) return
        // KaTeX в математическом режиме рендерит "|" не буквальной
        // вертикальной чертой, а своим каноничным глифом "∣" (U+2223,
        // "divides") — textContent содержит именно ЭТОТ символ, не
        // исходный "|" из LaTeX-строки; сравнение только с "|" никогда
        // не совпадало, мигание тихо не включалось.
        Array.from(container.querySelectorAll<HTMLElement>('[style*="color"]'))
            .filter((el) => el.style.color === ACTIVE_COLOR_RGB && (el.textContent === '|' || el.textContent === '∣'))
            .forEach((el) => el.classList.add('animate-caret-blink'))
    }
    useLayoutEffect(apply, deps) // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        const id = setInterval(apply, 400)
        return () => clearInterval(id)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps)
}

export const BlinkingExclaim = () => (
    <motion.span
        className="inline-block ml-1 font-black"
        style={{ color: ATTENTION_COLOR }}
        animate={{ opacity: [1, 0.25, 1] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
    >!</motion.span>
)

// Короткая цитата из условия — не всё условие, только та часть, которую
// сейчас разбираем; печатается по буквам, затем подсвечивается маркером.
export const ConditionCitation = ({ text, onSettled }: { text: string; onSettled?: () => void }) => {
    const [typed, setTyped] = useState(false)
    const [marked, setMarked] = useState(false)
    return (
        <div className="flex items-start gap-2.5 w-full">
            <span className="shrink-0 mt-[3px] text-[10px] font-bold uppercase tracking-wider" style={{ color: '#F0A868' }}>
                Условие
            </span>
            <div className="flex-1 text-sm md:text-base text-[#F2F7FB] leading-relaxed">
                <HighlightWord active={marked}>
                    <Typewriter
                        text={text}
                        cursor={!typed}
                        onDone={() => {
                            setTyped(true)
                            setTimeout(() => {
                                setMarked(true)
                                setTimeout(() => onSettled?.(), 700)
                            }, 200)
                        }}
                    />
                </HighlightWord>
            </div>
        </div>
    )
}

// Обычная печатаемая строка объяснения (без цитирования условия).
export const TypedLine = ({ text, className, onSettled, delayAfter = 500 }: { text: string; className?: string; onSettled?: () => void; delayAfter?: number }) => {
    return (
        <div className={className}>
            <Typewriter text={text} onDone={() => setTimeout(() => onSettled?.(), delayAfter)} />
        </div>
    )
}

// Печатаемая строка объяснения с ОДНОЙ ключевой фразой внутри — печатается
// целиком обычным Typewriter'ом (так печать не спотыкается о разметку
// посреди слова), а после завершения печати именно эта фраза заменяется на
// специально оформленную версию (жирный цвет, опционально мигающая) —
// привлекает внимание к новому термину. Параметризуема цветом, чтобы
// разные разборы переиспользовали один и тот же приём под свою
// терминологию/палитру (см. TypeSinWalk — "гипотенуза"/"противолежащий
// катет", каждая тем же цветом, что и её подпись на диаграмме).
export const TypedKeyPhraseLine = ({
    before, phrase, after = '.', color, pulse = false, highlight = false, className, onSettled, delayAfter = 450,
}: {
    before: string; phrase: string; after?: string; color: string; pulse?: boolean; highlight?: boolean
    className?: string; onSettled?: () => void; delayAfter?: number
}) => {
    const [typed, setTyped] = useState(false)
    return (
        <div className={className ?? 'w-full text-base md:text-lg text-[#F2F7FB]'}>
            {!typed ? (
                <Typewriter
                    text={`${before}${phrase}${after}`}
                    onDone={() => { setTyped(true); setTimeout(() => onSettled?.(), delayAfter) }}
                />
            ) : (
                <>
                    {before}
                    {highlight ? (
                        <HighlightWord active color={color}>{phrase}</HighlightWord>
                    ) : pulse ? (
                        <motion.span
                            style={{ color, fontWeight: 800 }}
                            animate={{ opacity: [1, 0.4, 1] }}
                            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                        >{phrase}</motion.span>
                    ) : (
                        <span style={{ color, fontWeight: 800 }}>{phrase}</span>
                    )}
                    {after}
                </>
            )}
        </div>
    )
}

const formulaBounce = {
    initial: { opacity: 0, y: 10, scale: 0.85 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { type: 'spring' as const, duration: 0.5, bounce: 0.4 },
}

// latex может меняться реактивно (например, живая подстановка цифр
// прямо в формулу) — сам блок при этом НЕ ремаунтится, входная
// bounce-анимация проигрывается один раз при первом появлении блока.
export const FormulaBlock = ({ latex, onSettled, innerRef, className }: { latex: string; onSettled?: () => void; innerRef?: React.Ref<HTMLDivElement>; className?: string }) => {
    useEffect(() => {
        const t = setTimeout(() => onSettled?.(), 550)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <motion.div
            ref={innerRef}
            initial={formulaBounce.initial}
            animate={formulaBounce.animate}
            transition={formulaBounce.transition}
            className={className ?? 'text-xl md:text-2xl font-bold text-[#F2F7FB] py-1 text-center w-full'}
        >
            <Latex>{latex}</Latex>
        </motion.div>
    )
}

// Обёртка для новой диаграммы-снимка в логе — сама диаграмма передаётся
// children'ом (разная для разных разборов), обёртка только даёт общий
// bounce/fade-эффект появления + сигнал "готово" в цепочку раскрытия.
export const DiagramBlock = ({ children, onSettled }: { children: React.ReactNode; onSettled?: () => void }) => {
    useEffect(() => {
        const t = setTimeout(() => onSettled?.(), 400)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="w-full"
        >
            {children}
        </motion.div>
    )
}

// ===== Плашка «ЗАПОМНИ!» (общая для всех step-by-step, 2026-10-13) =====
// Золотая плашка в стиле «Урок» на /trainer (класс .lesson-pill: градиент + пробегающий блик),
// справа — случайный ролик-мем (components/meme-clip) или стикер (выбираем после монтирования, чтобы
// сервер и браузер не разошлись). title — надпись на плашке, children — тело под ней (если нужно).
export const REMEMBER_STICKERS = ['/remember-stickers/rock.webp', '/remember-stickers/kid.webp']

export const RememberPlate = ({ title = 'ЗАПОМНИ!', children, sticker: fixedSticker, flipSticker, stickerDelayMs = 500 }: { title?: React.ReactNode; children?: React.ReactNode; sticker?: string; flipSticker?: boolean; stickerDelayMs?: number }) => {
    const [sticker, setSticker] = useState<string | null>(fixedSticker ?? null)
    const [autoFlip, setAutoFlip] = useState(false)
    const [clip, setClip] = useState<ClipName | null>(null)
    // Иногда к плашке «ЗАПОМНИ» подключается Га-Га («Внимание! Это важно»)
    useEffect(() => { if (Math.random() < 0.4) showGaga('rule', { delayMs: 700 }) }, [])
    useEffect(() => {
        if (fixedSticker !== undefined) return
        // половина — ролики-мемы; остальное — стикеры rock/kid и удивлённые мемы public/more-memes, все лицом к плашке (влево)
        if (Math.random() < 0.5) { setClip(pickMemeClip(REMEMBER_CLIPS)); return }
        if (Math.random() < 0.5) { setSticker(REMEMBER_STICKERS[Math.floor(Math.random() * REMEMBER_STICKERS.length)]); setAutoFlip(false); return }
        const m = pickMoreMeme('wow')
        setSticker(m.src); setAutoFlip(memeFlip(m, 'left'))
    }, [fixedSticker])
    // sticker='none' — места под стикер нет картинки (пока родитель её выбирает)
    const shown = fixedSticker === 'none' ? null : fixedSticker || sticker
    // Сначала рисуется табличка, и только через 500 мс справа прилетает стикер (внимание идёт по очереди).
    const [stickerOn, setStickerOn] = useState(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { const t = setTimeout(() => setStickerOn(true), stickerDelayMs); return () => clearTimeout(t) }, [])
    // Золотая рамка (не заливка): заголовок сверху, тело — внутри той же рамки под разделителем.
    return (
        <div className="w-full flex items-center gap-3">
            <div className="flex-1 min-w-0 flex flex-col items-stretch rounded-xl overflow-hidden"
                style={{ backgroundColor: '#161F23', border: '2px solid rgba(232, 182, 54, 0.85)', boxShadow: '0 0 14px -4px rgba(232, 182, 54, 0.45)' }}>
                <div className="flex items-center justify-center px-4 py-3 font-black text-lg md:text-xl text-center tracking-wide text-[#F2C35B]">
                    {title}
                </div>
                {children && (
                    <div className="flex flex-col items-center gap-2 px-4 py-3 font-black text-center text-[#F2F7FB]"
                        style={{ borderTop: '1px solid rgba(232, 182, 54, 0.35)' }}>
                        {children}
                    </div>
                )}
            </div>
            <div className="w-24 h-24 md:w-28 md:h-28 shrink-0 flex items-center justify-center" style={{ transform: (flipSticker ?? autoFlip) ? 'scaleX(-1)' : undefined }}>
                {clip && stickerOn && (
                    <motion.div key={clip} className="w-full h-full" initial={{ x: 90, scale: 0.4, opacity: 0, rotate: -12 }} animate={{ x: 0, scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 14 }}>
                        <MemeClip name={clip} className="w-full h-full" />
                    </motion.div>
                )}
                {shown && stickerOn && (
                    <motion.img key={shown} src={shown} alt="" draggable={false}
                        initial={{ x: 90, scale: 0.4, opacity: 0, rotate: -12 }} animate={{ x: 0, scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 14 }}
                        className="max-w-full max-h-full object-contain pointer-events-none select-none" />
                )}
            </div>
        </div>
    )
}

// ===== Плашка «ЗАКРЕП» (общая для всех step-by-step, 2026-10-13) =====
// Итог/правило, которое «закрепляем» на практике. Фиолетовая плашка (отличается от золотой ЗАПОМНИ!),
// справа — видео Хабиба (public/video/khabi-zakrep.webm, без прозрачности, по кругу).
export const ZakrepPlate = ({ title = 'ЗАКРЕП', children }: { title?: React.ReactNode; children?: React.ReactNode }) => (
    <div className="w-full flex items-start gap-3">
        <div className="flex-1 min-w-0 flex flex-col items-stretch gap-2">
            <div className="flex items-center justify-center rounded-xl px-4 py-3 font-black text-lg md:text-xl text-center tracking-wide"
                style={{ backgroundColor: '#161F23', border: '2px solid rgba(167, 139, 250, 0.75)', color: '#C4B5FD' }}>
                {title}
            </div>
            {children && (
                <div className="flex flex-col items-center gap-2 rounded-xl px-4 py-3 font-black text-center text-[#F2F7FB]"
                    style={{ backgroundColor: '#161F23', border: '2px solid rgba(167, 139, 250, 0.35)' }}>
                    {children}
                </div>
            )}
        </div>
        <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 14 }}
            className="w-24 h-24 md:w-28 md:h-28 shrink-0 rounded-2xl overflow-hidden border-2 border-[#A78BFA]">
            <ZakrepVideo />
        </motion.div>
    </div>
)
// Видео Хабиба играет 2 раза и встаёт на паузу на последнем кадре.
const ZakrepVideo = () => {
    const plays = useRef(0)
    return (
        <video src="/video/khabi-zakrep.webm" autoPlay muted playsInline disablePictureInPicture
            onEnded={(e) => { plays.current += 1; if (plays.current < 2) void e.currentTarget.play().catch(() => {}) }}
            className="w-full h-full object-cover pointer-events-none" />
    )
}
