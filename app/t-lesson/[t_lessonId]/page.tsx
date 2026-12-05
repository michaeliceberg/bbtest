import { getEgeMove } from '@/lib/egeMove'
import { PUBLIC_TRIAL_T_LESSON_IDS, PUBLIC_TOPICS, EXTRA_PUBLIC_LESSONS, subjectByTCourse } from '@/lib/trialTracks';
import { canGuestOpen } from '@/lib/lessonShareKey';
import { ReferralCatcher } from '@/components/referral-catcher';
import { getOrCreateInvite, resolveInviteCode } from '@/lib/invite';
import { ReferralGate } from '@/components/referral-gate';
import type { TrialSubject } from '@/lib/trialTracks';
// app/t-lesson/[t_lessonId]/page.tsx

import { stormView } from "@/lib/storm"
import { getAllTLessonProgress, getAllUsersProgress, getTLesson, getTLessonPublic, getUserProgress, getHotQuestionsForUnit } from "@/db/queries"
import { redirect } from "next/navigation"
import { Shuffle2, ShuffleTS } from "@/usefulFunctions"

// CONNECT: две колонки тасуются независимо, и в 1 из 6 случаев (3 пары) ответ
// оказывается ровно напротив своего вопроса — ученик видел «1-1, 2-2, 3-3»
// три раза подряд. Ставим правую колонку так, чтобы ни одна пара не стояла
// в одной строке (случайная перестановка без совпадений).
function crossShuffleConnect<T extends { questionType?: string; optionsQ?: { pairId: number }[]; optionsA?: { pairId: number }[] }>(q: T): T {
    if (q.questionType !== 'CONNECT' || !q.optionsQ || !q.optionsA || q.optionsA.length < 2) return q
    const rowOf = new Map(q.optionsQ.map((o, i) => [o.pairId, i]))
    for (let attempt = 0; attempt < 50; attempt++) {
        const a = ShuffleTS([...q.optionsA])
        if (a.every((o, i) => rowOf.get(o.pairId) !== i)) return { ...q, optionsA: a }
    }
    return q
}
import { pickInsertBlank, corruptFormulaLetter, extractLetterCandidates } from "@/lib/formulaLetters"
import { getFormulaIconKey } from "@/lib/formulaIcons"
import { getTopicSticker } from "@/lib/topicStickers"
import { STEP_BY_STEP_CHALLENGE_TYPES, isStepByStepLesson } from "@/lib/trainerStageFlags"
import { getStageFlags, isBossExamStage } from "@/lib/trainerStageFlags"
import { pickGuestNickname } from "@/lib/nickname"
import TQuiz from "@/app/t-lesson/[t_lessonId]/TQUIZ"
import { allTypesCT, tChallengeMistakes, lessonRatings, t_lessons } from "@/db/schema";
import { hasProFor, isTLessonFree } from "@/lib/pro";
import db from "@/db/drizzle";
import { and, asc, eq, gt } from "drizzle-orm";
import { LESSON_CONTENT_UPDATED_AT } from "@/lib/lessonRating";
import { jokeTopicOf } from "@/lib/zaNauku";

// Единственный урок тренажёра, открытый анонимным (не залогиненным)
// посетителям — бесплатная "пробная" воронка (см. обсуждение с
// пользователем, 2026-09-29): человек проходит настоящий интерактивный
// разбор без регистрации, в конце открывается кейс с призом, а
// зарегистрироваться предлагается уже ПОСЛЕ показа приза, чтобы его
// "забрать" (actions/guest-lesson.ts). Один конкретный урок, не общий
// признак "публичности" на схеме — проще завести здесь, чем городить
// новое поле БД ради единственного случая.
// НЕ export — Next.js App Router разрешает у page.tsx только
// определённый набор именованных экспортов (metadata/generateStaticParams
// и т.п.), любой другой ломает генерацию типов маршрутов
// (.next/types/.../page.ts, "does not satisfy the constraint").
// Уроки без регистрации — по одному на предмет: PUBLIC_TRIAL_T_LESSON_IDS (lib/trialTracks.ts).

// Только для type='MULTISTEP' — один шаг многошагового задания (см.
// CLAUDE.md "тренажёр Арифметики", приём "0,75×32 → перевести в дробь →
// сократить → умножить"). cancelVisual — опционально, только у шага с
// анимацией зачёркивания сокращаемых чисел в двух дробях.
export type MultistepStep = {
    prompt: string;
    formula?: string;
    cancelVisual?: {
        leftNum: string;
        leftDen: string;
        rightNum: string;
        rightDen: string;
    };
    answer: string;
};

// Только для type='FRACTRICK' — "умножить/разделить на унитарную дробь"
// (0,5/0,25/0,125), см. CLAUDE.md "тренажёр Арифметики". Двухэтапный
// флоу (по прямой просьбе пользователя): ЭТАП 1 — переписать decimal как
// дробь ("N × 0,25 = N × 1/?", rightOp='/' — правая часть N×(1/answer);
// "N ÷ 0,5 = N × ?", rightOp='times' — правая часть N×answer, это уже
// готовое умножение, дробь тут не нужна) — answer/answer-варианты те же,
// что раньше. ЭТАП 2 (новый) — после подтверждения этапа 1 условие
// "сдвигается влево", отбрасывая исходное "N op decimal =", и остаётся
// готовое умножение "N × answer = ?" (или "N × (1/answer) = ?"), нужно
// посчитать РЕАЛЬНЫЙ числовой результат (stage2Answer/stage2Options) —
// вычисляется здесь же, в page.tsx, из уже имеющихся n/answer, дистракторы
// собираются из таких же вычисленных результатов ДРУГИХ FRACTRICK-задач
// урока (см. ветку ниже). colorN/colorDecimal — по прямой просьбе
// пользователя: палитра РАЗНАЯ у разных примеров (не всегда фиолетовый/
// зелёный), но ВНУТРИ одного примера n красится одним цветом на обеих
// сторонах, decimal и answer — другим (общим), чтобы цвет сам показывал
// соответствие чисел.
export type FracTrickVisual = {
    n: string;
    op: '\\times' | '\\div';
    decimal: string;
    rightOp: '/' | 'times';
    answer: string;
    colorN: string;
    colorDecimal: string;
    stage2Answer: string;
    stage2Options: string[];
};

// Только для type='TRIGTABLE' — таблица значений тригонометрии (строки
// sin/cos/tg/ctg, столбцы 30°/45°/60°) с одним или несколькими пропусками.
// values[row][col] — LaTeX-фрагмент БЕЗ "$" (обёртка добавляется в самом
// компоненте type-trigtable.tsx, и у ячейки, и у варианта ответа — так
// формат хранения общий для полных и пропущенных ячеек). blanks — какие
// именно (row,col) пропущены, options — пул вариантов снизу (уже включает
// правильные значения ПО ОДНОМУ НА КАЖДЫЙ пропуск — если два пропуска
// требуют одно и то же значение, в options должно быть два одинаковых на
// вид элемента, иначе одного варианта не хватит на оба пропуска — плюс
// несколько "отвлекающих" значений).
export type TrigTableData = {
    rowLabels: string[];
    colLabels: string[];
    values: string[][];
    blanks: { row: number; col: number }[];
    options: string[];
};

// Только для type='UNITCIRCLE' — тригонометрический круг с точками-
// "магнитами" (см. CLAUDE.md/просьба пользователя — тренажёр на
// расположение корней тригонометрических уравнений на окружности,
// часть б) задания №13 ЕГЭ). Два режима:
// - 'locate' — вопрос называет ОДИН угол (в т.ч. отрицательный или
//   больше 2π — "где находится 3π?"), пользователь выбирает ОДНУ точку
//   на круге (angle mod 2π должен совпасть с точкой из points).
// - 'select' — вопрос называет уравнение ("sin x = 1/2"), пользователь
//   отмечает ВСЕ подходящие точки (чекбоксы, 1-4 штуки).
// points — фиксированный (обычно один и тот же для всех задач урока, но
// не обязан быть) набор из 16 стандартных точек круга (кратные 30° +
// нечётные кратные 45°) — label БЕЗ "$" (обёртка в самом компоненте),
// angle — позиция в радианах [0, 2π). correctIndices — индексы (в
// points) верных точек, ответ сравнивается как отсортированный набор
// индексов (см. correctAnswer ниже) — порядок клика не важен.
// 'label' — по прямой просьбе пользователя (2026-09-08): вместо "найди
// ВСЕ точки среди всех 16" — на круге показывается пунктирная
// направляющая (горизонтальная для sin x=a, вертикальная для cos x=a)
// на нужном уровне, она пересекает окружность РОВНО в 1-2 точках — они
// единственные кликабельны (реальный "radiobutton" на самой точке), а
// остальные 14 точек в этом режиме неактивны/приглушены. Клик по точке
// делает её активной, снизу появляется список вариантов (несколько
// правдоподобных подписей угла) — выбор подставляет ИМЕННО этой точке
// её собственную подпись (не общий набор "верно/неверно" на весь
// экран — у каждой точки СВОЙ верный ответ, задача — подписать обе
// заранее подсвеченные точки правильно).
export type UnitCircleData = {
    mode: 'locate' | 'select' | 'label' | 'sector' | 'draw';
    points: { label: string; angle: number }[];
    correctIndices: number[];
    // Только для 'label' — какие индексы (в points) отмечены
    // направляющей и какие варианты подписи предлагаются для КАЖДОЙ из
    // них (правильный вариант — points[pointIndex].label, среди
    // options — обязательно).
    labelTargets?: { pointIndex: number; options: string[] }[];
    // Только для 'label' — по какой оси идёт направляющая (sin —
    // горизонтальная, cos — вертикальная) и на каком уровне (значение
    // sin/cos, от -1 до 1) — используется компонентом только для
    // рисования пунктирной линии, на проверку ответа не влияет.
    guideAxis?: 'sin' | 'cos' | 'tan';
    guideValue?: number;
    // Только для 'label' — LaTeX-запись guideValue (например
    // "\\dfrac{\\sqrt{2}}{2}") для засечки-подписи прямо на оси, рядом с
    // пунктирной направляющей — без него компонент показал бы голое
    // число вместо красивой дроби/корня.
    guideValueLabel?: string;
    // Только для 'sector' — статический вопрос "какой это угол?": уже
    // нарисован закрашенный сектор от 0 (справа, "cos"-направление) до
    // sectorAngle СО ЗНАКОМ (положительный крутится против часовой —
    // растущий угол, отрицательный по часовой). sectorOptions — LaTeX-
    // варианты ответа БЕЗ обёртки "$...$" (компонент сам оборачивает);
    // sectorCorrectOption — какой из них верный, дословно как элемент
    // sectorOptions (не индекс — тот же способ, что уже использует TQUIZ
    // для точного строкового сравнения correctAnswer у этого типа).
    sectorAngle?: number;
    sectorOptions?: string[];
    sectorCorrectOption?: string;
    // Только для 'draw' — интерактив "нарисуй этот угол" (см.
    // type-unitcircle.tsx): drawTargetAngle — целевой угол СО ЗНАКОМ,
    // который нужно выставить перетаскиванием ручки по кругу. correctAnswer
    // вычисляется через ту же angleKey() (округление до 4 знаков —
    // защита от расхождения последнего разряда float между Node и
    // браузером, тот же приём, что и у pointPos.toFixed(4) ниже), что
    // компонент использует для угла, до которого пользователь довёл ручку.
    drawTargetAngle?: number;
};

// Только для type='VIETA' — тренажёр теоремы Виета (по прямой просьбе
// пользователя): "подбери два числа так, чтобы x1·x2 = P, x1+x2 = S" —
// клик по x1 выбирает число из пула вариантов, оно сразу подставляется
// в ОБА уравнения одновременно (то же для x2). product/sum — уже
// КОНКРЕТНЫЕ числа (даже если задача выросла из квадратного уравнения —
// туда подставляются c и -b, а не символы "c"/"-b", сама подстановка
// символ→число показывается отдельной анимацией внутри компонента).
// options — пул чисел под выбор (включает оба корня + отвлекающие).
// correctRoots — верная пара (порядок роли не играет, x1/x2
// взаимозаменяемы — сравнение как отсортированное множество).
// quadratic — если задан, ПЕРЕД подбором корней показывается короткая
// вводная анимация "x²+bx+c=0 → a/b/c → x1·x2=c, x1+x2=-b → числа".
export type VietaData = {
    product: number;
    sum: number;
    options: number[];
    correctRoots: [number, number];
    quadratic?: { a: number; b: number; c: number };
    // Подготовительный режим (первый, самый простой урок темы) — по
    // прямой просьбе пользователя: вместо ДВУХ уравнений сразу показываем
    // только ОДНО ("x1+x2=S" или "x1·x2=P"), готовим к полной задаче.
    // product/sum при этом всё равно посчитаны честно от correctRoots
    // (см. verify() в seedVietaTrainer.ts) — просто не оба показываются.
    // undefined — обычный режим "оба равенства сразу" (как раньше).
    mode?: 'sum' | 'product';
};

export type QuestionType = {
    questionType: allTypesCT;
    question: string;
    imageSrc: string;
    options: string[];
    numRans: string;
    optionsQ: {
        optQ: string;
        pairId: number;
        id: number;
    }[],
    optionsA: {
        optA: string;
        pairId: number;
        id: number;
    }[],
    optionsConstructRight: string[],
    correctAnswer: string,
    timeLimit: number,
    difficulty: string,
    // Только для INSERT — формула с 1-2 пропущенными буквами
    // (\boxed{\phantom{1}}, \boxed{\phantom{2}}).
    blankedFormula?: string,
    // Только для INSERT — какие буквы верные (длина 1 или 2, порядок —
    // слева направо по пропускам в формуле). correctAnswer при этом —
    // отсортированный join через запятую этого же массива (см.
    // lib/formulaLetters.ts — при 2 пропусках порядок сомножителей
    // неважен, поэтому сравнение ответа идёт как множество, не позиционно).
    insertCorrectLetters?: string[],
    // Только для CHECK ("правильно ли записана формула?") — сама формула
    // для показа, либо оригинал (correctAnswer='CORRECT'), либо с одной
    // подменённой буквой (correctAnswer='WRONG').
    checkFormula?: string,
    // Только для CHECK — исходное УСЛОВИЕ, из которого получена формула
    // (например "$\sin x=\frac{\sqrt2}{2}$" для тригонометрии/логарифмов).
    // По прямой просьбе пользователя (2026-09-09): в физике t_challenge.question
    // сам по себе самодостаточен ("Сила тяжести $F=?$" — формулу можно
    // судить в отрыве от контекста), а в тригонометрии/логарифмах без
    // условия сам вопрос "Формула записана верно?" бессмысленен — нельзя
    // понять, верно ли "π/4+2πk", не зная, какое уравнение оно решает.
    // См. isConditionalCheckSubject() ниже.
    checkCondition?: string,
    // Только для PICMATCH ("сопоставь картинку и формулу", пилот на теме
    // Динамика) — ключ иконки для components/FormulaIcon.tsx.
    iconKey?: string,
    // Только для (отключённого) MEMORY — оставлено ради type-memory.tsx,
    // который не рендерится, но не удалён (может пригодиться позже).
    memoryCards?: { id: number; pairId: number; text: string }[],
    // Внутреннее поле для сортировки "от простого к сложному" (см. ниже
    // у ShuffleTS/.sort) — 0 = словарный вопрос (что такое/единица
    // измерения, обычный текст-ответ), 1 = формула (LaTeX-ответ). Не
    // используется рендер-компонентами, только порядком вопросов внутри
    // урока.
    contentTier?: number,
    challengeId?: number,
    // Только для HOT ("горячий вопрос", см. CLAUDE.md) — единица измерения
    // рядом с полем ввода и верхняя граница слайдера (случайно подобрана
    // так, чтобы гарантированно быть больше правильного ответа —
    // correctAnswer при этом просто хранит целое число этим же способом,
    // что и другие типы, строкой).
    hotUnit?: string,
    hotSliderMax?: number,
    // Только для MULTISTEP — см. MultistepStep выше.
    multistepSteps?: MultistepStep[],
    // Только для FRACTRICK — см. FracTrickVisual выше.
    fracTrick?: FracTrickVisual,
    // Только для TRIGTABLE — см. TrigTableData выше.
    trigTable?: TrigTableData,
    // Только для UNITCIRCLE — см. UnitCircleData выше.
    unitCircle?: UnitCircleData,
    // Только для VIETA — см. VietaData выше.
    vieta?: VietaData,
    // "Картинка темы" (public/topic-stickers/*.svg) — гиря для силы
    // тяжести, пружина для упругости и т.п., см. lib/topicStickers.ts.
    // Не подобрано для каждой задачи — undefined, если сопоставление
    // неоднозначно (например голое "P" без формулы рядом).
    topicSticker?: string,
}

type Props = {
    params: {
        t_lessonId: string  // ← может быть string из URL
    }
    searchParams: {
        stage?: string
        ref?: string
        move?: string
        k?: string // подпись ссылки на платный разбор (lib/lessonShareKey.ts)
        back?: string // номер задания ЕГЭ: урок открыт из задачника, вернуться туда
    }
}

const LessonIdPage = async ({ params, searchParams }: Props) => {
    const t_lessonId = parseInt(params.t_lessonId);

    if (isNaN(t_lessonId)) {
        redirect('/trainer');
    }

    // Этап (1-4) внутри темы — приходит явно через ?stage=N со страницы
    // выбора темы. Без параметра (старые ссылки, математический тренажёр
    // без этапов) — берём ВСЕ задачи темы, как было раньше.
    const stageParam = searchParams?.stage ? parseInt(searchParams.stage) : null;
    const [
        userProgress,
        all_t_lessonProgress,
        allUsersProgress,
    ] = await Promise.all([
        getUserProgress(),
        getAllTLessonProgress(),
        getAllUsersProgress(),
    ]);

    // Единственное исключение из "нужна сессия" — анонимный посетитель на
    // PUBLIC_TRIAL_T_LESSON_ID (см. константу выше): вместо getTLesson()
    // (жёсткий auth()-гейт) берём getTLessonPublic() — тот же запрос без
    // гейта. Залогиненный пользователь на этом же уроке идёт обычным путём
    // (isGuest=false), поведение для него не меняется вообще.
    // Гостю открыты бесплатные и пробные разборы, а платные — только по ссылке с подписью ?k=
    // от ученика с PRO (lib/guestLessons.ts, lib/lessonShareKey.ts).
    const publicLesson = !userProgress ? await getTLessonPublic(t_lessonId) : null;
    const isGuest = !userProgress && canGuestOpen(publicLesson, searchParams?.k);
    const t_lesson = !userProgress ? publicLesson : await getTLesson(t_lessonId);
    const guestNickname = isGuest ? pickGuestNickname() : null;
    // Код приглашения + позывной для «Позвать друга» на итогах урока.
    const invite = userProgress ? await getOrCreateInvite(userProgress.userId) : null;
    // Оценку урока спрашиваем один раз (см. LessonRatingScreen) — и ещё раз,
    // если урок переделали после оценки (LESSON_CONTENT_UPDATED_AT).
    const lessonUpdatedAt = LESSON_CONTENT_UPDATED_AT[t_lessonId];
    const lessonAlreadyRated = userProgress
        ? !!(await db.query.lessonRatings.findFirst({
            where: and(
                eq(lessonRatings.userId, userProgress.userId),
                eq(lessonRatings.tLessonId, t_lessonId),
                lessonUpdatedAt ? gt(lessonRatings.createdAt, new Date(lessonUpdatedAt)) : undefined,
            ),
            columns: { id: true },
        }))
        : false;

    if (!t_lesson || (!userProgress && !isGuest)) {
        redirect('/trainer');
    }

    // Подписка PRO: без неё открыт только первый урок юнита и уроки пробных треков (lib/pro.ts).
    if (userProgress && !hasProFor(userProgress)) {
        const firstInUnit = await db.query.t_lessons.findFirst({
            where: eq(t_lessons.t_unitId, t_lesson.t_unitId),
            orderBy: [asc(t_lessons.order)],
            columns: { id: true },
        });
        if (!isTLessonFree(t_lessonId, firstInUnit?.id === t_lessonId)) {
            redirect(`/pro?from=lesson&l=${t_lessonId}`);
        }
    }

    // "Горячий вопрос" привязан к ТЕМЕ (t_unit), не к конкретному этапу —
    // может выпасть в любом уроке этой темы. Отдельный запрос (а не в
    // общем Promise.all выше) — t_unitId известен только после того, как
    // t_lesson уже пришёл.
    const hotQuestionsPool = await getHotQuestionsForUnit(t_lesson.t_unitId);

    // В начале страницы, после получения t_lesson
    // console.log('t_lesson:', t_lesson);
    // console.log('t_lesson.t_challenges:', t_lesson?.t_challenges);
    // console.log('t_lesson.t_challenges length:', t_lesson?.t_challenges?.length);

    if (!t_lesson || ((!t_lesson.t_challenges || t_lesson.t_challenges.length === 0) && !isBossExamStage(t_lesson.title))) {
    // console.log('Редирект на /trainer: нет challenges');
    redirect('/trainer');
}

    // Проверка, есть ли challenges
    if ((!t_lesson.t_challenges || t_lesson.t_challenges.length === 0) && !isBossExamStage(t_lesson.title)) {
        redirect('/trainer');
    }

    // Бесконечный босс-экзамен темы — вместо собственных задач урока (их
    // нет) на каждый заход собираем 20 СЛУЧАЙНЫХ M_ASC-задач из остальных
    // уроков темы (кроме самих разборов), чтобы босса можно было
    // проходить много раз по кругу.
    const isBossExam = isBossExamStage(t_lesson.title);
    // userProgress гарантированно не null здесь — босс-экзамен никогда не
    // является PUBLIC_TRIAL_T_LESSON_ID (проверка isGuest только для него),
    // но TS этого не знает после ослабления типа выше — явная проверка.
    if (isBossExam && userProgress) {
        const pool = t_lesson.t_unit.t_lessons
            .filter((l) => l.id !== t_lesson.id)
            .flatMap((l) => l.t_challenges)
            .filter((c) => c.type === 'M_ASC' && c.t_challengeOptions.length > 0);
        // Слабые места (ошибки прошлых прохождений) выпадают чаще:
        // вес = 1 + 2 * число ошибок. Выбор взвешенный, без повторов.
        const mistakeRows = await db.select().from(tChallengeMistakes).where(eq(tChallengeMistakes.userId, userProgress.userId));
        const weightById = new Map(mistakeRows.map((m) => [m.t_challengeId, m.wrongCount]));
        const bag = pool.map((c) => ({ c, w: 1 + 2 * (weightById.get(c.id) ?? 0) }));
        const shuffledPool: typeof pool = [];
        while (shuffledPool.length < 20 && bag.length > 0) {
            const total = bag.reduce((sum, b) => sum + b.w, 0);
            let r = Math.random() * total;
            let idx = bag.findIndex((b) => (r -= b.w) < 0);
            if (idx < 0) idx = bag.length - 1;
            shuffledPool.push(bag[idx].c);
            bag.splice(idx, 1);
        }
        t_lesson.t_challenges = shuffledPool.map((c, i) => ({ ...c, order: i + 1 }));
    }

    // Кнопка "Следующий урок" на финальном экране (TQUIZ.tsx) — следующий
    // по order этап внутри той же темы (t_unit), null если текущий этап —
    // последний (кнопка тогда не показывается вовсе, см. TQUIZ.tsx).
    // Query-параметры (?boss=1 и т.п.) считаются той же позиционной
    // логикой, что и прямые ссылки с карты скиллов (components/
    // trainer-grade-tree.tsx) — иначе один и тот же этап показывал бы
    // разную разметку в зависимости от того, как на него попали.
    const siblingLessons = t_lesson.t_unit.t_lessons;
    const currentLessonIdx = siblingLessons.findIndex((l) => l.id === t_lesson.id);
    const nextLesson = currentLessonIdx >= 0 ? siblingLessons[currentLessonIdx + 1] : undefined;
    const nextTLessonHref = nextLesson
        ? `/t-lesson/${nextLesson.id}`
        : null;
    // Босс / сундук / мегасундук / мифический — считает сервер по позиции урока
    // и названию, из URL не читаем (иначе параметр можно подменить вручную).
    const stageFlags = getStageFlags(Math.max(currentLessonIdx, 0), siblingLessons.length, t_lesson.title);
    const { isChest: isChestStage, isMegaChest: isMegaChestStage, isMythic: isMythicStage } = stageFlags;
    // Пошаговый разбор (step-by-step) — не бой с боссом, даже если он последний в юните:
    // красная полоса «БОСС» там не нужна.
    const isBossStage = stageFlags.isBoss && !isStepByStepLesson(t_lesson.t_challenges.map((c) => c.type));

    const lessonChallenges = stageParam
        ? t_lesson.t_challenges.filter(t_ch => t_ch.stage === stageParam)
        : t_lesson.t_challenges;

    if (lessonChallenges.length === 0) {
        redirect('/trainer');
    }

    // Пул обманок для ASSIST/SWIPE/SCROLL/CONNECT/PICMATCH — по всей ТЕМЕ
    // (t_unit), а не только текущему уроку. У маленьких словарных уроков
    // "своего рода" кандидата (та же единица измерения/название величины)
    // иногда нет вообще ВНУТРИ одного урока (5-8 задач) — например пара
    // "F_тяж"/"F_упр" делит одну и ту же единицу "Н", и единственный
    // сосед-единица исключается как дубль-по-значению, оставляя пул
    // обманок пустым; без соседних уроков это тихо откатывалось на
    // дистракторы ЧУЖОГО рода (названия величин вместо единиц измерения
    // — "Н" среди {сила тяжести, сила упругости}, и наоборот). Тема
    // целиком почти всегда даёт настоящих "своих" соседей (Дж, кг·м/с,
    // с, Па и т.п. — в других уроках той же темы). См. topicChallenges.
    const topicChallenges = siblingLessons.flatMap((l) => l.t_challenges);

    let questions: QuestionType[];

    function getRandomElements<T>(arr: T[], count: number): T[] {
        if (count > arr.length) {
            return arr; // возвращаем весь массив, если запрошено больше элементов
        }
        const shuffled = [...arr];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, count);
    }

    const ACStype = ['ASSIST', 'CONNECT', 'INSERT', 'SWIPE', 'SCROLL', 'CHECK', 'PICMATCH', 'SPEED'] as const;
    type ACStype = typeof ACStype[number];

    // INSERT (вписать букву) — по явной просьбе пользователя должен
    // выпадать чаще остальных стилей. Отдельный ВЗВЕШЕННЫЙ пул только для
    // случайного выбора ниже — сам ACStype (типовые проверки/isMAscLike)
    // не трогаем. INSERT вдвое чаще ASSIST/CONNECT/SWIPE/SCROLL/CHECK
    // (2/7 ≈ 29%); если конкретной формуле не хватает букв/обманок —
    // pickInsertBlank всё равно тихо откатится на ASSIST (см. ниже), так
    // что более высокий вес не может ничего сломать, только чаще
    // пробовать. CHECK ("верно ли записана формула?") — новый тип,
    // 2026-09-01, тот же вес, что у остальных базовых стилей.
    // PICMATCH ("сопоставь картинку и формулу") — пилот, покрывает только
    // формулы с иконкой в lib/formulaIcons.ts (сейчас — тема Динамика);
    // для остальных getFormulaIconKey вернёт null и ветка ниже тихо
    // откатится на ASSIST — с более низким весом, чем у остальных
    // стилей, не смысла пробовать чаще, чем есть шанс попасть в формулу
    // с иконкой.
    const WEIGHTED_ASC_POOL: ACStype[] = ['ASSIST', 'CONNECT', 'INSERT', 'INSERT', 'SWIPE', 'SCROLL', 'CHECK', 'PICMATCH'];

    // "M_ASC-подобные" типы — задачи с одной формулой-ответом, отрисовываемые
    // одним из 5 рендер-стилей (ASSIST/CONNECT/INSERT/SWIPE/SCROLL). Для
    // M_ASC стиль выбирается случайно (см. randomASCtype ниже); задачу можно
    // сохранить сразу с ЗАФИКСИРОВАННЫМ стилем (type = 'ASSIST' и т.п.
    // напрямую в БД) — тогда она всегда рендерится этим одним стилем, без
    // рандома. Оба варианта конструируются идентично, поэтому и как
    // источник обманок/пар друг для друга (see фильтры el.type ниже)
    // задачи с любым из этих типов равноценны.
    const isMAscLike = (type: string): boolean => type === 'M_ASC' || (ACStype as readonly string[]).includes(type);

    // Явно авторские CHECK-задачи (см. ветку randomASCtype === 'CHECK' ниже)
    // хранят в t_challengeOptions[0].text не настоящий ответ, а служебный
    // вердикт 'CORRECT'/'WRONG' — если такую задачу пустить в общий пул
    // сиблингов-дистракторов для ДРУГИХ вопросов урока (ASSIST/SWIPE/SCROLL/
    // CONNECT), 'CORRECT'/'WRONG' попадёт туда как бессмысленный "вариант
    // ответа". Обычный (авто-порченный из M_ASC) CHECK этой проблемы не
    // имеет — его answer это настоящая формула, просто РЕНДЕРИТСЯ иначе —
    // поэтому здесь фильтруем по самому type='CHECK' (только явно
    // авторский контент имеет такой тип в БД), а не по questionType.
    const isEligibleSibling = (type: string): boolean => isMAscLike(type) && type !== 'CHECK';

    // Уровень сложности рендер-стиля — используется ниже, чтобы урок шёл
    // от простого к сложному (см. комментарий у ShuffleTS/.sort). ASSIST/
    // CONNECT — узнать среди готовых вариантов, проще всего; SWIPE/SCROLL —
    // тоже узнавание, но с непривычным взаимодействием; INSERT — самому
    // вспомнить и вписать букву, сложнее всего. Типы не из этого списка
    // (WORKBOOK, RUSSIANDICTANT и т.п.) — по умолчанию "средний" уровень.
    const RENDER_DIFFICULTY_TIER: Record<string, number> = {
        ASSIST: 0, CONNECT: 0, PICMATCH: 0,
        SWIPE: 1, SCROLL: 1, CHECK: 1,
        INSERT: 2,
    };

    // Обычно у M_ASC-задачи ровно один t_challengeOptions (сам correct
    // не проверяется — по конвенции это единственная строка). Но когда
    // единица измерения/название неоднозначны (Дж = и работа, и энергия),
    // на задачу может быть НЕСКОЛЬКО строк с correct=true — тогда все они
    // склеиваются через "|" (см. usefulFunctions.isCorrectAnswer) и любая
    // засчитывается верной. Кнопкой-опцией среди вариантов всё равно
    // показывается только ОДНА (каноничная, [0]) — склеенный список нужен
    // только для самой проверки правильности.
    const getCorrectAnswerText = (t_challenge: { t_challengeOptions: { text: string; correct: boolean }[] }): string => {
        const correctOnes = t_challenge.t_challengeOptions.filter((o) => o.correct).map((o) => o.text);
        return (correctOnes.length > 0 ? correctOnes.join('|') : t_challenge.t_challengeOptions[0]?.text) || '';
    };

    // С появлением словарных вопросов (Что такое X? / В чём измеряется X?)
    // в одном уроке с формулами — простые кандидаты в обманки "любой
    // другой M_ASC-сосед урока" стали смешивать жанры: формула-LaTeX могла
    // всплыть как вариант ответа у вопроса с обычным текстовым ответом
    // (и наоборот). Единственный непохожий по виду вариант среди остальных
    // угадывается без решения задачи — тот же класс проблемы, что уже
    // чинили для числовых дистракторов (см. fixDistractorsEGEPhysics.ts).
    // Простая эвристика по наличию `$` (LaTeX-формула vs обычный текст)
    // ограничивает пул обманок вопросами того же "жанра".
    const looksLikeFormula = (text: string): boolean => text.includes('$');
    const sameAnswerGenre = (a: string, b: string): boolean => looksLikeFormula(a) === looksLikeFormula(b);

    // Для CHECK ("формула записана верно?") — физическая формула
    // самодостаточна ("Сила тяжести $F_{тяж}=?$" судится сама по себе,
    // повторять условие незачем), а тригонометрия/логарифмы — нет: их
    // t_challenge.question ЦЕЛИКОМ состоит из уравнения/выражения без
    // единого русского слова ("$\sin(x)=\frac{\sqrt3}{2}\quad x=?$") —
    // сама формула-ответ бессмысленна без этого условия. Отличаем по
    // наличию кириллицы (физика её всегда содержит — название величины),
    // а не по жёстко зашитому unitId — так правило само подхватит любой
    // будущий чисто-математический юнит без отдельной правки.
    const isConditionalCheckSubject = (question: string): boolean => !/[а-яА-ЯёЁ]/.test(question);

    // "В чём измеряется X?" отвечает ЕДИНИЦЕЙ измерения (Н, Дж, с...), а
    // "Что такое X?"/"Что измеряется в Y?" — НАЗВАНИЕМ величины (сила
    // тяжести, кинетическая энергия...). Обе категории — простой текст
    // без "$", поэтому sameAnswerGenre их не различает: без отдельной
    // проверки единица измерения могла попасть в пул обманок для
    // вопроса, ожидающего название величины (и наоборот) — категориальная
    // ошибка (не влияет на корректность самой проверки ответа, но
    // выглядит нелепо: "Дж" как вариант ответа на "Что измеряется в
    // Дж?"). Найдено живьём при добавлении словарного слоя на
    // энергию/импульс (2026-08-30).
    // Расширено (2026-09-04) сверх исходной "В чём измеряется" —
    // словарные факты "Дробей и десятичных" (см. rebuildFractionsUnit.ts)
    // тоже textовый genre (нет "$"), а значит без разделения по родам
    // "Чему равно 0,5 в виде обыкновенной дроби?" (ждёт ответ-ДРОБЬ) мог
    // получить в дистракторы ответ ИЗ ОБРАТНОГО вопроса "Чему равно 1/2 в
    // виде десятичной дроби?" — то есть саму же десятичную "0,5" или
    // "0,25" как вариант ответа на вопрос про дробь: не просто неверный
    // вариант, а вариант ДРУГОГО ТИПА данных, ответить которым на вопрос
    // "в виде дроби" в принципе бессмысленно. Пойман пользователем
    // живьём. getAnswerKind — общий классификатор "рода" вопроса вместо
    // старой булевой isUnitAnswerQuestion; для родов, не описанных явно
    // ниже, возвращает 'other' — как и раньше, эвристика мягкая, сужает
    // пул через pickPreferringKind с fallback на родовой пул при полном
    // отсутствии однородных кандидатов, а не жёстко требует совпадения.
    const getAnswerKind = (question: string): string => {
        if (/^В чём измеряется/.test(question)) return 'unit';
        // Короткая формулировка "Дробей и десятичных" (см. dictionaryFacts
        // в rebuildFractionsUnit.ts, было "Чему равно X в виде Y?", стало
        // "X это") — источник-десятичная ("0,5 это") ждёт ответ-ДРОБЬ,
        // источник-дробь ("1/2 это") ждёт ответ-ДЕСЯТИЧНУЮ, различаем по
        // тому, есть ли в самом X запятая (десятичная) или слэш (дробь).
        if (/^\d+,\d+ это$/.test(question)) return 'to-fraction';
        if (/^\d+\/\d+ это$/.test(question)) return 'to-decimal';
        // Радианы/градусы (DEGREE_VOCAB, seedUnitCircleTrainer.ts) — тот
        // же класс бага, что и unit/name выше: вопрос "$\pi$ это" ждёт
        // ответ-ГРАДУСЫ ("180°"), а обратный "$180°$ это" — ответ-РАДИАНЫ
        // ("π"). Оба answer-текста "$...$"-обёрнуты (одна genre), поэтому
        // без разделения по роду градусный ответ мог попасть в дистракторы
        // вопроса, ожидающего π-выражение (и наоборот) — "180° = 30°"
        // выглядит нелепо. Различаем по символу в самом вопросе — "\pi"
        // однозначно значит "ждём градусы", "°" — "ждём радианы".
        if (/\\pi/.test(question)) return 'radians-to-degrees';
        if (/°/.test(question)) return 'degrees-to-radians';
        return 'other';
    };
    const sameAnswerKind = (aQuestion: string, bQuestion: string): boolean =>
        getAnswerKind(aQuestion) === getAnswerKind(bQuestion);

    // Обманки СТРОГО того же рода (см. sameAnswerKind выше), пока их
    // хватает хоть на одну — getRandomElements сам аккуратно вернёт
    // МЕНЬШЕ count, если в пуле не хватает элементов (не крашится, не
    // требует ровно N), а SWIPE/SCROLL/CONNECT и так уже откатываются на
    // ASSIST, если после этого элементов меньше нужного — так что "мало,
    // но честно" не ломает рендер. Расширяем до родового (кросс-род)
    // пула ТОЛЬКО если своего рода нет вовсе (0) — раньше расширяли уже
    // при простой НЕХВАТКЕ (kindPool.length < count), из-за чего единица
    // измерения могла попасть в варианты ответа вопроса, ожидающего
    // название величины, просто потому что "своих" названий было мало
    // (например 3 при потребности в 5), а не потому что их не было
    // вовсе — пользователь поймал именно этот случай живьём ("Дж" среди
    // вариантов на "Что измеряется в кг⋅м/с?", хотя это другая единица,
    // не даже сама себе). Кросс-род — только настоящий "не осталось
    // вообще ничего своего рода" fallback (см. баг "3 подряд" в уроке 39
    // выше, где оба "В чём измеряется" вопроса делят один ответ).
    const pickPreferringKind = <T extends { t_challengeOptions: { text: string }[] }>(genrePool: T[], kindPool: T[], count: number): T[] =>
        getRandomElements(kindPool.length > 0 ? kindPool : genrePool, count);

    // Число обманок для ASSIST/PICMATCH растёт вместе с этапом ТЕМЫ
    // (t_lesson.order — этот урок и есть этап, см. "t_unit = тема,
    // t_lesson = этап" в CLAUDE.md), а не фиксировано на 5 (6 вариантов
    // всего) для любого урока. Прямая просьба пользователя: "если в
    // первых уроках предлагаешь по 5 вариантов ответа — ученик
    // запутается, надо учиться интуитивно на простых вопросах" — общее
    // правило для ВСЕХ тем тренажёра (Электростатика была лишь примером),
    // не точечная правка одного урока. Первый этап темы — всего 2
    // обманки (3 варианта), второй — 3 обманки (4 варианта), дальше —
    // прежние 5 (6 вариантов), уже проверенные на реальном контенте.
    // Другие рендер-стили (SWIPE/SCROLL/CONNECT) и так предлагают мало
    // вариантов (2-3) и не были той жалобой, которую озвучил пользователь
    // — не трогаем, чтобы не сузить пул обманок там, где он и так мал.
    const distractorCount = t_lesson.order <= 1 ? 2 : t_lesson.order === 2 ? 3 : 5;

    // Реверс-вопрос "Что измеряется в $X$?" содержит X буквально в
    // тексте своего же вопроса — X (сама единица) не должна быть среди
    // вариантов ОТВЕТА на этот вопрос ("чем измеряется джоуль?" →
    // "джоуль" бессмысленно). В отличие от sameAnswerKind (эвристика,
    // которая мягко расширяется fallback'ом в pickPreferringKind при
    // нехватке пула и поэтому иногда всё равно пропускает единицу,
    // включая именно ЭТУ САМУЮ единицу) — это жёсткое правило без
    // исключений, применяется ДО pickPreferringKind (сужает сам пул,
    // а не фильтрует его результат, иначе оставшийся count оказался бы
    // меньше нужного). Найдено пользователем живьём после первого
    // фикса sameAnswerKind — тот фикс снижал ЧАСТОТУ утечки, но не
    // исключал именно этот, самый режущий глаз случай.
    const selfUnitToExclude = (question: string): string | undefined =>
        question.match(/^Что измеряется в \$(.+)\$\?$/)?.[1];

    // Разные challenges МОГУТ случайно иметь одинаковый текст ответа
    // (например "Что такое F_тяж?" → "сила тяжести" и "Что измеряется в
    // Н?" → "сила тяжести" как канонический [0] — два РАЗНЫХ challenge с
    // одинаковым отображаемым текстом). Без дедупликации оба могли попасть
    // в один и тот же пул обманок и показать пользователю один и тот же
    // вариант ответа дважды в списке кнопок.
    const dedupeByAnswerText = <T extends { t_challengeOptions: { text: string }[] }>(items: T[]): T[] => {
        const seen = new Set<string>();
        return items.filter((el) => {
            const text = el.t_challengeOptions[0]?.text || '';
            if (seen.has(text)) return false;
            seen.add(text);
            return true;
        });
    };

    // Общий рендер ASSIST-варианта (переиспользуется и как основной тип,
    // и как fallback для INSERT, когда в формуле нет подходящей буквы —
    // см. lib/formulaLetters.ts).
    // Авторские неверные варианты (t_challengeOptions с correct=false) —
    // если заданы у самой задачи, идут ПЕРВЫМИ (они подобраны под
    // конкретный вопрос — похожи на верный ответ); недостающее добираем из
    // соседей по теме. Для старых M_ASC без таких вариантов — без изменений.
    const mergeWrongTexts = (t_challenge: { t_challengeOptions: { text: string; correct: boolean }[] }, siblingTexts: string[], count: number): string[] => {
        const stored = getRandomElements(
            t_challenge.t_challengeOptions.filter((o) => !o.correct).map((o) => o.text),
            count,
        );
        const rest = siblingTexts.filter((t) => !stored.includes(t)).slice(0, Math.max(0, count - stored.length));
        return [...stored, ...rest];
    };

    const buildAssistQuestion = (t_challenge: typeof lessonChallenges[number]): QuestionType => {
        const excludedUnit = selfUnitToExclude(t_challenge.question);
        // el.question !== t_challenge.question — один и тот же символ иногда
        // переиспользован в теме под РАЗНЫЕ величины (P — и "давление" в
        // одном уроке, и "вес тела" в другом; после расширения пула на всю
        // тему оба стали видны друг другу). Раньше это исключалось только у
        // CONNECT (где дублировалась видимая карточка вопроса) — но баг
        // шире: у "В чём измеряется $P$?" (давление→Па) среди дистракторов
        // всплывало "Н" — НАСТОЯЩИЙ верный ответ ДРУГОГО "P" (вес тела), а
        // не просто правдоподобная ошибка. Ответивший "Н" рассуждает верно
        // для другого смысла того же символа — нечестно засчитывать это как
        // ошибку. Тот же принцип для ЛЮБОГО рендер-стиля, не только CONNECT.
        // Найдено пользователем живьём после первого (частичного) фикса.
        const other5QuestionsGenre = dedupeByAnswerText(topicChallenges.filter((el) =>
            isEligibleSibling(el.type)
            && el.question !== t_challenge.question
            && t_challenge.t_challengeOptions[0]?.text !== el.t_challengeOptions[0]?.text
            && el.t_challengeOptions[0]?.text !== excludedUnit
            && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
        ));
        const other5QuestionsKind = other5QuestionsGenre.filter((el) => sameAnswerKind(t_challenge.question, el.question));
        const fiveQuestions = pickPreferringKind(other5QuestionsGenre, other5QuestionsKind, distractorCount);
        const fiveWrongOptions = mergeWrongTexts(t_challenge, fiveQuestions.map(el => el.t_challengeOptions[0]?.text || ''), distractorCount);
        const fiveWrongOptionsPlusRight = [...fiveWrongOptions, t_challenge.t_challengeOptions[0]?.text || ''];

        return {
            questionType: 'ASSIST' as const,
            question: t_challenge.question,
            imageSrc: t_challenge.imageSrc,
            options: Shuffle2(fiveWrongOptionsPlusRight),
            numRans: '1',
            optionsQ: [],
            optionsA: [],
            optionsConstructRight: [],
            difficulty: t_challenge.difficulty,
            correctAnswer: getCorrectAnswerText(t_challenge),
            timeLimit: 40,
        };
    };

    // Индекс-выровненный со lessonChallenges массив — 0 = словарный вопрос
    // (обычный текст-ответ), 1 = формула (LaTeX-ответ). Считается ДО
    // основного .map() по тому же принципу, что sameAnswerGenre/
    // looksLikeFormula выше, и приклеивается к готовым QuestionType вторым
    // .map() после (см. ниже) — так не пришлось трогать ни одну из веток
    // ASSIST/INSERT/SWIPE/SCROLL/CONNECT ниже.
    const contentTiers = lessonChallenges.map((c) => looksLikeFormula(c.t_challengeOptions[0]?.text || '') ? 1 : 0);

    // "Картинка темы" (см. lib/topicStickers.ts) — тот же приём index-
    // выровненного массива, что и у contentTiers выше: считаем по
    // ИСХОДНОМУ t_challenge (вопрос+варианты) ДО основного .map(), клеим
    // вторым проходом ниже — не трогая ни одну из веток рендер-типов.
    // Самодостаточным *WALK-разборам (SINWALK/LOGWALK/.../FARADAYWALK) —
    // никогда: у них своя диаграмма, а текст question (заголовок урока,
    // не физическая формула) может случайно совпасть с чужим правилом
    // (FARADAYWALK — "Закон Фарадея" матчился на induction.svg, реальный
    // баг, найденный пользователем — магнит-в-катушке поверх собственной
    // сцены с магнитом).
    const topicStickers = lessonChallenges.map((c) => STEP_BY_STEP_CHALLENGE_TYPES.has(c.type) ? undefined : getTopicSticker({
        question: c.question,
        t_challengeOptions: c.t_challengeOptions.map((o) => ({ text: o.text, correct: o.correct })),
    }, t_lesson.t_unitId));

    // Гарантированный INSERT — раньше стиль рендера выбирался чисто
    // случайно (WEIGHTED_ASC_POOL) НЕЗАВИСИМО для каждой задачи, поэтому
    // при 2 формулах в уроке и ~33% на INSERT шанс не увидеть его вообще
    // ни разу за урок был больше 40% — пользователь поймал это живьём
    // ("прошёл lesson 1, ни одной INSERT"). Явно выбираем ОДНУ
    // формула-задачу (не словарную — INSERT для них откатывается на
    // ASSIST, см. ниже) и принудительно рендерим её как INSERT; для
    // остальных M_ASC-задач стиль по-прежнему случайный (в т.ч. тоже
    // может выпасть INSERT — лишние вхождения не проблема). Если в уроке
    // вообще нет формул (чисто словарный урок) — null, никого не форсим.
    const formulaMAscChallengeIds = lessonChallenges
        .filter((c) => c.type === 'M_ASC' && looksLikeFormula(c.t_challengeOptions[0]?.text || ''))
        .map((c) => c.id);
    const guaranteedInsertChallengeId = formulaMAscChallengeIds.length > 0
        ? formulaMAscChallengeIds[Math.floor(Math.random() * formulaMAscChallengeIds.length)]
        : null;

    // Буквы, уже спрошенные INSERT'ом по КАЖДОЙ формуле (ключ — id
    // challenge, значение — набор уже использованных наборов букв, вида
    // "g" или "g,m") — общий между основным проходом ниже и вторым
    // проходом extraInsertQuestions (см. ниже), чтобы доп. вопросы по
    // той же формуле гарантированно прятали ДРУГИЕ буквы, а не повторяли
    // уже показанный пропуск.
    const insertLetterSetsByChallenge = new Map<number, Set<string>>();

    // Общий билдер INSERT-вопроса — переиспользуется и основным .map()
    // ниже (через randomASCtype === 'INSERT'), и вторым проходом
    // extraInsertQuestions (реально добавляет ДОПОЛНИТЕЛЬНЫЕ вопросы на
    // ту же формулу — явная просьба пользователя "увеличить количество
    // заданий INSERT", 2026-09-01, а не просто поднять вероятность
    // рендер-стиля). usedLetterSets — из insertLetterSetsByChallenge,
    // до 6 попыток подобрать пропуск, чьё буквенное множество ещё не
    // встречалось у ЭТОЙ формулы в уроке; не нашли — вернём undefined
    // (для основного прохода это откат на ASSIST, для доп. вопросов —
    // просто не добавляем).
    const buildInsertQuestion = (
        t_challenge: typeof lessonChallenges[number],
        wantDouble: boolean,
        usedLetterSets: Set<string>,
    ): QuestionType | undefined => {
        // INSERT имеет смысл только для формул (LaTeX-ответ, содержит
        // "$") — см. подробный комментарий у прежнего инлайн-варианта
        // этой проверки ниже по файлу.
        if (!looksLikeFormula(t_challenge.t_challengeOptions[0]?.text || '')) return undefined;

        const siblingChallenges = t_lesson.t_challenges.filter((el) =>
            isEligibleSibling(el.type) && el.id !== t_challenge.id
            && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
        );

        let insertBlank: ReturnType<typeof pickInsertBlank> = null;
        for (let attempt = 0; attempt < 6; attempt++) {
            const candidate = pickInsertBlank(t_challenge, siblingChallenges, wantDouble);
            if (!candidate) break;
            const key = [...candidate.correctLetters].sort().join(',');
            if (!usedLetterSets.has(key)) {
                insertBlank = candidate;
                usedLetterSets.add(key);
                break;
            }
        }
        if (!insertBlank) return undefined;

        return {
            questionType: 'INSERT' as const,
            question: t_challenge.question,
            imageSrc: t_challenge.imageSrc,
            options: Shuffle2([...insertBlank.correctLetters, ...insertBlank.distractorLetters]),
            numRans: '1',
            optionsQ: [],
            optionsA: [],
            optionsConstructRight: [],
            difficulty: t_challenge.difficulty,
            correctAnswer: [...insertBlank.correctLetters].sort().join(','),
            blankedFormula: insertBlank.blankedFormula,
            insertCorrectLetters: insertBlank.correctLetters,
            timeLimit: 40,
        };
    };

    questions = lessonChallenges.map((t_challenge, index): QuestionType | undefined => {
        if (t_challenge.type === 'SINWALK') {
            // Полностью самодостаточный тип (см. type-sinwalk.tsx) — вся
            // хореография и тренировочные испытания генерируются на лету
            // внутри самого компонента (случайный поворот/зеркало/угол
            // альфа при каждом монтировании), никаких данных из БД читать
            // не требуется — тот же принцип "вопрос ничего не хранит",
            // что уже у CHECK/SPEED.
            return {
                questionType: 'SINWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGWALK') {
            // Тот же самодостаточный принцип, что у SINWALK (см. выше) —
            // разбор правила сложения логарифмов (log_a x + log_a y =
            // log_a(x*y)) на фиксированном примере 2/3/5, тренировочные
            // задания генерируются на лету внутри type-logwalk.tsx.
            return {
                questionType: 'LOGWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGSUBWALK') {
            // Тот же самодостаточный принцип, что у LOGWALK (см. выше) —
            // разбор правила вычитания логарифмов (log_a x - log_a y =
            // log_a(x÷y)) на фиксированном примере 2/15/5/3, тренировочные
            // задания генерируются на лету внутри type-logsubwalk.tsx.
            return {
                questionType: 'LOGSUBWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGPOWWALK') {
            // Тот же самодостаточный принцип, что у LOGWALK/LOGSUBWALK —
            // разбор правила "степень в основании и аргументе"
            // (log_{a^n} b^m = (m/n)·log_a b) на фиксированном примере
            // 2/3/5/7, тренировочные задания генерируются на лету внутри
            // type-logpowwalk.tsx.
            return {
                questionType: 'LOGPOWWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGDIVWALK') {
            // Тот же самодостаточный принцип, что у LOGSUBWALK/LOGSWAPWALK —
            // разбор правила деления логарифмов с одинаковым основанием
            // (log_a x / log_a y = log_y x) на фиксированном примере 2/9/3,
            // тренировочные задания генерируются на лету внутри
            // type-logdivwalk.tsx.
            return {
                questionType: 'LOGDIVWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGCOMBOWALK') {
            // Тот же самодостаточный принцип, что у LOGDIVWALK/LOGSWAPWALK —
            // разбор "цепного правила" логарифмов (log_a b · log_b c =
            // log_a c) на фиксированном примере 2/3/4, тренировочные
            // задания генерируются на лету внутри type-logcombowalk.tsx.
            return {
                questionType: 'LOGCOMBOWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGFLIPWALK') {
            // Тот же самодостаточный принцип, что у LOGCOMBOWALK/
            // LOGDIVWALK — разбор "перевёртыша" логарифма (log_a(b) =
            // 1/log_b(a)) на фиксированном примере 8/2, тренировочные
            // задания генерируются на лету внутри type-logflipwalk.tsx.
            return {
                questionType: 'LOGFLIPWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'FARADAYWALK') {
            // Тот же самодостаточный принцип, что у LOGCOMBOWALK/
            // LOGDIVWALK — разбор "перевёртыша" логарифма (log_a(b) =
            // 1/log_b(a)) на фиксированном примере 8/2, тренировочные
            // задания генерируются на лету внутри type-logflipwalk.tsx.
            return {
                questionType: 'FARADAYWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LENZWALK') {
            // Индукционный ток и правило Ленца — самодостаточный разбор, см. type-lenzwalk.tsx.
            return {
                questionType: 'LENZWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'DIRWALK') {
            // Тот же самодостаточный принцип, что у FARADAYWALK/SINWALK —
            // разбор "направление магнитного поля" вокруг прямого провода
            // и вокруг кольца (правило буравчика/крышечки от колы). См.
            // type-dirwalk.tsx.
            return {
                questionType: 'DIRWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'TRIGSCWALK' || t_challenge.type === 'TRIGTGWALK' || t_challenge.type === 'TRIGCIRCWALK' || t_challenge.type === 'REDFORMWALK' || t_challenge.type === 'TRIGANSWALK' || t_challenge.type === 'VIETAWALK' || t_challenge.type === 'CIRCLEWALK' || t_challenge.type === 'AREA6WALK' || t_challenge.type === 'POWWALK' || t_challenge.type === 'SECTWALK' || t_challenge.type === 'PROPWALK' || t_challenge.type === 'LINEWALK' || t_challenge.type === 'MENELAUSWALK' || t_challenge.type === 'SCENEWALK') {
            // Разборы «Таблица 30°, 45°, 60°» — самодостаточные, см. type-trigvalwalk.tsx.
            return {
                questionType: t_challenge.type,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LEGFINDWALK') {
            // "Как найти катет" — самодостаточный разбор, см. type-legfindwalk.tsx.
            return {
                questionType: 'LEGFINDWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'HYPFINDWALK') {
            // "Как найти гипотенузу" — самодостаточный разбор, см. type-hypfindwalk.tsx.
            return {
                questionType: 'HYPFINDWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'TTPWALK' || t_challenge.type === 'STEREOWALK') {
            // «Теорема о трёх перпендикулярах» — самодостаточный разбор, см. type-ttpwalk.tsx.
            return {
                questionType: t_challenge.type,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'SIMWALK') {
            // "Подобие треугольников" — самодостаточный разбор, см. type-simwalk.tsx.
            return {
                questionType: 'SIMWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'SINCOSDEFWALK') {
            // Тот же самодостаточный принцип, что у SINWALK — разбор
            // "sin/cos как отношение сторон" + тренировка на числовых
            // треугольниках (заполнение дроби кликами по числам). См.
            // type-sincosdefwalk.tsx.
            return {
                questionType: 'SINCOSDEFWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGSWAPWALK') {
            // Тот же самодостаточный принцип, что у LOGWALK/LOGSUBWALK/
            // LOGPOWWALK — разбор тождества "логарифм в степени"
            // (a^{log_b c} = c^{log_b a}, числа a и c меняются местами) на
            // ДВУХ фиксированных примерах (8/2/3 и 25/5/4), тренировочные
            // задания генерируются на лету внутри type-logswapwalk.tsx.
            return {
                questionType: 'LOGSWAPWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'LOGDEFWALK') {
            // Тот же самодостаточный принцип, что у SINWALK/LOGWALK — разбор
            // "что такое логарифм" (определение через 2³=8→log₂8=3, разбор
            // ОДЗ, финальная мини-викторина "бывает ли такой логарифм?") —
            // весь контент фиксирован внутри type-logdefwalk.tsx, никаких
            // данных из БД читать не требуется.
            return {
                questionType: 'LOGDEFWALK' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: 'right',
                timeLimit: 999,
            };
        }

        if (t_challenge.type === 'MULTISTEP') {
            let steps: MultistepStep[] = [];
            try {
                steps = t_challenge.multistepData ? JSON.parse(t_challenge.multistepData) : [];
            } catch {
                steps = [];
            }
            if (steps.length === 0) return undefined;

            return {
                questionType: 'MULTISTEP' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: steps[steps.length - 1].answer,
                timeLimit: 60,
                multistepSteps: steps,
            };
        }

        if (t_challenge.type === 'FRACTRICK') {
            type FracTrickStored = Omit<FracTrickVisual, 'stage2Answer' | 'stage2Options'>;
            let visual: FracTrickStored | null = null;
            try {
                visual = t_challenge.fracTrickData ? JSON.parse(t_challenge.fracTrickData) : null;
            } catch {
                visual = null;
            }
            if (!visual) return undefined;

            // ЭТАП 2 — реальный числовой результат уже готового умножения
            // (rightOp='/' → N × (1/answer) = N/answer; rightOp='times' →
            // N × answer) — считается на лету из уже сохранённых n/answer,
            // отдельного поля в БД не заводили (см. FracTrickVisual выше).
            const computeStage2 = (v: { n: string; answer: string; rightOp: '/' | 'times' }): number => {
                const n = parseFloat(v.n);
                const den = parseFloat(v.answer);
                return v.rightOp === '/' ? n / den : n * den;
            };
            // Округление гасит погрешность плавающей точки (7×0,5 и т.п.),
            // запятая — русская десятичная нотация, как и везде в проекте.
            const formatRuNumber = (num: number): string => {
                const rounded = Math.round(num * 1000) / 1000;
                return String(rounded).replace('.', ',');
            };
            const stage2Answer = formatRuNumber(computeStage2(visual));

            // Дистракторы — из ДРУГИХ FRACTRICK-задач того же урока: для
            // этапа 1 их ответ = знаменатель ИХ дроби, для этапа 2 — их же
            // вычисленный результат (естественно отличается от текущего).
            // Не через общий isEligibleSibling/t_challengeOptions — у
            // FRACTRICK нет t_challengeOptions вообще (данные целиком в
            // fracTrickData, тот же принцип, что уже у MULTISTEP выше).
            const siblingAnswers = new Set<string>();
            const stage2SiblingAnswers = new Set<string>();
            for (const sibling of t_lesson.t_challenges) {
                if (sibling.type !== 'FRACTRICK' || sibling.id === t_challenge.id) continue;
                try {
                    const siblingVisual: FracTrickStored | null = sibling.fracTrickData
                        ? JSON.parse(sibling.fracTrickData)
                        : null;
                    if (siblingVisual) {
                        if (siblingVisual.answer !== visual.answer) {
                            siblingAnswers.add(siblingVisual.answer);
                        }
                        const siblingStage2 = formatRuNumber(computeStage2(siblingVisual));
                        if (siblingStage2 !== stage2Answer) {
                            stage2SiblingAnswers.add(siblingStage2);
                        }
                    }
                } catch {
                    // пропускаем битую запись
                }
            }
            const distractors = getRandomElements(Array.from(siblingAnswers), 5);
            const options = ShuffleTS([visual.answer, ...distractors]);

            const stage2Distractors = getRandomElements(Array.from(stage2SiblingAnswers), 3);
            const stage2Options = ShuffleTS([stage2Answer, ...stage2Distractors]);

            return {
                questionType: 'FRACTRICK' as const,
                question: '',
                imageSrc: t_challenge.imageSrc,
                options,
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: visual.answer,
                timeLimit: 20,
                fracTrick: { ...visual, stage2Answer, stage2Options },
            };
        }

        if (t_challenge.type === 'TRIGTABLE') {
            let trigTable: TrigTableData | null = null;
            try {
                trigTable = t_challenge.trigTableData ? JSON.parse(t_challenge.trigTableData) : null;
            } catch {
                trigTable = null;
            }
            if (!trigTable || trigTable.blanks.length === 0) return undefined;

            return {
                questionType: 'TRIGTABLE' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                // "|||" — тот же формат, что собирает сам type-trigtable.tsx
                // из выбранных вариантов (в порядке пропусков) — TQUIZ.tsx
                // сравнивает TRIGTABLE ТОЧНЫМ совпадением всей строки, как
                // INSERT, а не через isCorrectAnswer (там "|" занят под
                // OR-семантику синонимов, тут порядок и состав пропусков).
                correctAnswer: trigTable.blanks.map((b) => trigTable!.values[b.row][b.col]).join('|||'),
                timeLimit: 60,
                trigTable,
            };
        }

        if (t_challenge.type === 'UNITCIRCLE') {
            let unitCircle: UnitCircleData | null = null;
            try {
                unitCircle = t_challenge.unitCircleData ? JSON.parse(t_challenge.unitCircleData) : null;
            } catch {
                unitCircle = null;
            }
            if (!unitCircle) return undefined;
            if (unitCircle.mode === 'label') {
                if (!unitCircle.labelTargets || unitCircle.labelTargets.length === 0) return undefined;
            } else if (unitCircle.mode === 'sector') {
                if (!unitCircle.sectorOptions || unitCircle.sectorOptions.length === 0 || !unitCircle.sectorCorrectOption) return undefined;
            } else if (unitCircle.mode === 'draw') {
                if (unitCircle.drawTargetAngle === undefined) return undefined;
            } else if (unitCircle.correctIndices.length === 0) {
                return undefined;
            }

            // 'label' — у каждой отмеченной точки СВОЙ верный ответ (не
            // просто набор индексов): "pointIndex:label", отсортированные
            // по возрастанию pointIndex и склеенные через "|||" — тот же
            // разделитель точного сравнения, что у остальных режимов, но
            // порядок фиксирован по индексу точки (не по клику), т.к.
            // сравнение ключ-в-ключ, не множество.
            // 'sector' — верный вариант хранится дословно (не индекс) — так
            // проще: он же и есть готовый correctAnswer для точного
            // строкового сравнения в TQUIZ.tsx.
            // 'draw' — angleKey() округляет до 4 знаков, та же защита от
            // расхождения последнего разряда float между Node/браузером,
            // что и у pointPos.toFixed(4) в type-unitcircle.tsx (та же
            // функция продублирована там — компонент сам считает ключ от
            // угла, до которого дотащил ручку пользователь).
            const correctAnswer = unitCircle.mode === 'label'
                ? [...unitCircle.labelTargets!]
                    .sort((a, b) => a.pointIndex - b.pointIndex)
                    .map((t) => `${t.pointIndex}:${unitCircle!.points[t.pointIndex].label}`)
                    .join('|||')
                : unitCircle.mode === 'sector'
                ? unitCircle.sectorCorrectOption!
                : unitCircle.mode === 'draw'
                ? unitCircle.drawTargetAngle!.toFixed(4)
                : [...unitCircle.correctIndices].sort((a, b) => a - b).join('|||');

            return {
                questionType: 'UNITCIRCLE' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer,
                timeLimit: 60,
                unitCircle,
            };
        }

        if (t_challenge.type === 'VIETA') {
            let vieta: VietaData | null = null;
            try {
                vieta = t_challenge.vietaData ? JSON.parse(t_challenge.vietaData) : null;
            } catch {
                vieta = null;
            }
            if (!vieta) return undefined;

            return {
                questionType: 'VIETA' as const,
                // одно равенство → оба, корни положительные → корни с минусом → из уравнения (внутри уровня порядок случайный)
                contentTier: vieta.mode ? 0 : vieta.quadratic ? 3 : vieta.correctRoots.some((r) => r < 0) ? 2 : 1,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: [],
                numRans: t_challenge.numRans,
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                // Тот же формат точного сравнения "|||", что у TRIGTABLE/
                // UNITCIRCLE — отсортированная по возрастанию пара корней,
                // порядок клика (что x1, что x2) не важен.
                correctAnswer: [...vieta.correctRoots].sort((a, b) => a - b).join('|||'),
                timeLimit: 90,
                vieta,
            };
        }

        // DIAGRAM — картинка (прямоугольный треугольник и т.п.) + СВОИ
        // собственные t_challengeOptions напрямую, БЕЗ обычного механизма
        // "обманки из соседей по уроку" (buildAssistQuestion/isEligibleSibling
        // ниже) — тому механизму нужно, чтобы у соседних задач совпадал
        // текст-ответ с чем-то осмысленным для пула, а здесь варианты это
        // 4 конкретные формулы одного и того же вида (например c·cosα /
        // c·sinα / c/sinα / c/cosα) — их не собрать из ответов ДРУГИХ задач
        // урока (там своих 2 значения от силы, не 4). Рендерится тем же
        // готовым ASSIST-компонентом (картинка+варианты уже поддерживаются
        // trainer-question.tsx), просто options строятся из САМОЙ задачи.
        if (t_challenge.type === 'DIAGRAM') {
            return {
                questionType: 'ASSIST' as const,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: Shuffle2(t_challenge.t_challengeOptions.map((o) => o.text)),
                numRans: '1',
                optionsQ: [],
                optionsA: [],
                optionsConstructRight: [],
                difficulty: t_challenge.difficulty,
                correctAnswer: getCorrectAnswerText(t_challenge),
                timeLimit: 40,
            };
        }

        if (isMAscLike(t_challenge.type)) {
            // M_ASC — случайный стиль рендера (кроме той ОДНОЙ задачи,
            // которой гарантирован INSERT — см. guaranteedInsertChallengeId
            // выше); зафиксированный тип (сам t_challenge.type равен одному
            // из ACStype) — всегда этот стиль.
            const randomASCtype: ACStype = t_challenge.type !== 'M_ASC'
                ? t_challenge.type as ACStype
                : t_challenge.id === guaranteedInsertChallengeId
                    ? 'INSERT'
                    : WEIGHTED_ASC_POOL[Math.floor(Math.random() * WEIGHTED_ASC_POOL.length)];

            if (randomASCtype === 'ASSIST' as const) {
                return buildAssistQuestion(t_challenge);
            }
            else if (randomASCtype === 'SPEED' as const) {
                // Та же сборка вариантов/дистракторов, что у ASSIST (см.
                // buildAssistQuestion) — отличается только рендер-компонент
                // (свой таймер с горящими цифрами + мгновенный ответ по
                // клику, без общей кнопки "Ответить" внизу, см. type-speed.tsx).
                return { ...buildAssistQuestion(t_challenge), questionType: 'SPEED' as const };
            }
            else if (randomASCtype === 'INSERT' as const) {
                // Усложнённая версия (2 пропуска вместо 1) — примерно в
                // 40% случаев; buildInsertQuestion/pickInsertBlank сами
                // тихо откатятся на 1 пропуск, если в формуле нет
                // подходящего слитного произведения из ≥2 букв или не
                // хватает обманок под 2.
                const wantDoubleBlank = Math.random() < 0.4;
                const usedLetterSets = insertLetterSetsByChallenge.get(t_challenge.id) ?? new Set<string>();
                insertLetterSetsByChallenge.set(t_challenge.id, usedLetterSets);
                const built = buildInsertQuestion(t_challenge, wantDoubleBlank, usedLetterSets);

                // Формула без "$" (словарный ответ), без подходящей буквы
                // или без обманок в уроке — откатываемся на обычный
                // ASSIST для этой задачи (см. buildInsertQuestion).
                return built ?? buildAssistQuestion(t_challenge);
            }
            else if (randomASCtype === 'SWIPE' as const) {
                const excludedUnitSwipe = selfUnitToExclude(t_challenge.question);
                const otherQuestionsForSwipeGenre = dedupeByAnswerText(topicChallenges.filter((el) =>
                    isEligibleSibling(el.type)
                    && el.question !== t_challenge.question
                    && t_challenge.t_challengeOptions[0]?.text !== el.t_challengeOptions[0]?.text
                    && el.t_challengeOptions[0]?.text !== excludedUnitSwipe
                    && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
                ));
                const otherQuestionsForSwipeKind = otherQuestionsForSwipeGenre.filter((el) => sameAnswerKind(t_challenge.question, el.question));
                const oneWrongQuestion = pickPreferringKind(otherQuestionsForSwipeGenre, otherQuestionsForSwipeKind, 1);

                // Нет с чем сравнить (единственная M_ASC-задача урока) —
                // откатываемся на ASSIST.
                const swipeWrong = mergeWrongTexts(t_challenge, oneWrongQuestion.map((q) => q.t_challengeOptions[0]?.text || ''), 1);
                if (swipeWrong.length === 0) {
                    return buildAssistQuestion(t_challenge);
                }

                return {
                    questionType: 'SWIPE' as const,
                    question: t_challenge.question,
                    imageSrc: t_challenge.imageSrc,
                    options: Shuffle2([
                        t_challenge.t_challengeOptions[0]?.text || '',
                        swipeWrong[0],
                    ]),
                    numRans: '1',
                    optionsQ: [],
                    optionsA: [],
                    optionsConstructRight: [],
                    difficulty: t_challenge.difficulty,
                    correctAnswer: getCorrectAnswerText(t_challenge),
                    timeLimit: 30,
                };
            }
            else if (randomASCtype === 'SCROLL' as const) {
                const excludedUnitScroll = selfUnitToExclude(t_challenge.question);
                const otherQuestionsForScrollGenre = dedupeByAnswerText(topicChallenges.filter((el) =>
                    isEligibleSibling(el.type)
                    && el.question !== t_challenge.question
                    && t_challenge.t_challengeOptions[0]?.text !== el.t_challengeOptions[0]?.text
                    && el.t_challengeOptions[0]?.text !== excludedUnitScroll
                    && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
                ));
                const otherQuestionsForScrollKind = otherQuestionsForScrollGenre.filter((el) => sameAnswerKind(t_challenge.question, el.question));
                const twoWrongQuestions = pickPreferringKind(otherQuestionsForScrollGenre, otherQuestionsForScrollKind, 2);

                // Меньше 2 обманок в уроке — откатываемся на ASSIST.
                const scrollWrong = mergeWrongTexts(t_challenge, twoWrongQuestions.map((q) => q.t_challengeOptions[0]?.text || ''), 2);
                if (scrollWrong.length < 2) {
                    return buildAssistQuestion(t_challenge);
                }

                return {
                    questionType: 'SCROLL' as const,
                    question: t_challenge.question,
                    imageSrc: t_challenge.imageSrc,
                    options: Shuffle2([
                        t_challenge.t_challengeOptions[0]?.text || '',
                        scrollWrong[0],
                        scrollWrong[1],
                    ]),
                    numRans: '1',
                    optionsQ: [],
                    optionsA: [],
                    optionsConstructRight: [],
                    difficulty: t_challenge.difficulty,
                    correctAnswer: getCorrectAnswerText(t_challenge),
                    timeLimit: 30,
                };
            }
            else if (randomASCtype === 'CHECK' as const) {
                // Явно авторский CHECK — challenge создан НАПРЯМУЮ с
                // type='CHECK' (не M_ASC, случайно выбранный в этот
                // рендер-стиль) и сам несёт готовое утверждение
                // (t_challenge.question) + служебный вердикт в
                // t_challengeOptions[0].text ('CORRECT'/'WRONG') — без
                // автогенерации через порчу буквы формулы ниже. Нужно для
                // контента вроде "3/8 = 0,125" (дроби/десятичные), где
                // ложное утверждение придумывается вручную, а не берётся
                // порчей случайной буквы в настоящей физической формуле.
                const explicitVerdict = t_challenge.t_challengeOptions[0]?.text;
                if (explicitVerdict === 'CORRECT' || explicitVerdict === 'WRONG') {
                    return {
                        questionType: 'CHECK' as const,
                        question: 'Утверждение верно?',
                        imageSrc: t_challenge.imageSrc,
                        options: ['CORRECT', 'WRONG'],
                        numRans: '1',
                        optionsQ: [],
                        optionsA: [],
                        optionsConstructRight: [],
                        difficulty: t_challenge.difficulty,
                        correctAnswer: explicitVerdict,
                        checkFormula: t_challenge.question,
                        timeLimit: 20,
                    };
                }

                // CHECK ("верно ли записана формула?") имеет смысл только
                // для формул (LaTeX-ответ) — по тем же причинам, что и
                // INSERT (см. выше): у словарного текстового ответа нет
                // отдельных "букв-переменных" для правдоподобной порчи.
                if (!looksLikeFormula(t_challenge.t_challengeOptions[0]?.text || '')) {
                    return buildAssistQuestion(t_challenge);
                }

                const formulaText = t_challenge.t_challengeOptions[0]?.text || '';

                // Ответ — голое значение без букв ("$90°$", "$-1$"): портить
                // нечего, а показать одно значение без вопроса — бессмыслица
                // («Это верно? 90°»). Собираем полное утверждение из вопроса:
                // "$\sin \pi = ?$" → "$\sin \pi = -1$", "$\pi$ это" → "$\pi$ это $180°$".
                // Неверная версия — с авторским неверным вариантом (или ответом соседа).
                if (extractLetterCandidates(formulaText).length === 0) {
                    const authoredWrongs = t_challenge.t_challengeOptions
                        .filter((o) => !o.correct && looksLikeFormula(o.text))
                        .map((o) => o.text);
                    const siblingWrongs = t_lesson.t_challenges
                        .filter((el) => isEligibleSibling(el.type) && el.id !== t_challenge.id)
                        .map((el) => el.t_challengeOptions[0]?.text || '')
                        .filter((t) => looksLikeFormula(t) && t !== formulaText);
                    const wrongPool = authoredWrongs.length > 0 ? authoredWrongs : siblingWrongs;
                    const wantWrongValue = Math.random() < 0.5 && wrongPool.length > 0;
                    const value = wantWrongValue ? wrongPool[Math.floor(Math.random() * wrongPool.length)] : formulaText;
                    const q = t_challenge.question.trim();
                    const qi = q.lastIndexOf('?');
                    // "?" внутри формулы (нечётное число "$" до него) — подставляем значение;
                    // вопрос вида "… это" — дописываем значение; иначе утверждение не собрать.
                    const qInMath = qi >= 0 && (q.slice(0, qi).match(/\$/g)?.length ?? 0) % 2 === 1;
                    if (!qInMath && !/это$/.test(q)) return buildAssistQuestion(t_challenge);
                    const statement = qInMath
                        ? q.slice(0, qi) + value.replace(/\$/g, '') + q.slice(qi + 1)
                        : `${q} ${value}`;
                    return {
                        questionType: 'CHECK' as const,
                        question: 'Это верно?',
                        imageSrc: t_challenge.imageSrc,
                        options: ['CORRECT', 'WRONG'],
                        numRans: '1',
                        optionsQ: [],
                        optionsA: [],
                        optionsConstructRight: [],
                        difficulty: t_challenge.difficulty,
                        correctAnswer: wantWrongValue ? 'WRONG' : 'CORRECT',
                        checkFormula: statement,
                        timeLimit: 20,
                    };
                }

                const siblingLetterPool = t_lesson.t_challenges
                    .filter((el) => isEligibleSibling(el.type) && el.id !== t_challenge.id
                        && looksLikeFormula(el.t_challengeOptions[0]?.text || ''))
                    .flatMap((el) => extractLetterCandidates(el.t_challengeOptions[0]?.text || ''));

                // ~50/50 — показываем формулу как есть или с одной
                // подменённой буквой. Если испортить нечем (в формуле нет
                // ни одной подходящей буквы) — откатываемся на ASSIST, а
                // не молча показываем "всегда верно".
                const wantWrong = Math.random() < 0.5;
                const corrupted = wantWrong ? corruptFormulaLetter(formulaText, siblingLetterPool) : null;
                if (wantWrong && !corrupted) {
                    return buildAssistQuestion(t_challenge);
                }

                return {
                    questionType: 'CHECK' as const,
                    question: t_lesson.t_unit.t_courseId === 5 ? 'Это верно?' : 'Формула записана верно?',
                    imageSrc: t_challenge.imageSrc,
                    options: ['CORRECT', 'WRONG'],
                    numRans: '1',
                    optionsQ: [],
                    optionsA: [],
                    optionsConstructRight: [],
                    difficulty: t_challenge.difficulty,
                    correctAnswer: corrupted ? 'WRONG' : 'CORRECT',
                    checkFormula: corrupted ? corrupted.corruptedLatex : formulaText,
                    checkCondition: isConditionalCheckSubject(t_challenge.question) ? t_challenge.question : undefined,
                    timeLimit: 20,
                };
            }
            else if (randomASCtype === 'PICMATCH' as const) {
                // "Сопоставь картинку и формулу" — по прямой просьбе
                // пользователя ("какая формула ассоциируется с этой
                // картинкой?"). Раньше картинкой служила ТОЛЬКО узкая
                // ручная разметка lib/formulaIcons.ts (13 формул темы
                // Динамика, абстрактные lucide-иконки вроде "круг с
                // волнами" для периода колебаний) — теперь вдобавок
                // принимается уже готовая "картинка темы" (public/
                // topic-stickers/*.svg, topicStickers[index], та же, что
                // обычно просто украшает вопрос) — она покрывает все 39+
                // формул физики разом, включая все 13 старых. topicSticker
                // в приоритете (пользователь явно предпочитает нарисованную
                // картинку абстрактной иконке — она живьём отрисовалась на
                // боссовском этапе Динамики вместо ожидаемого рисунка
                // пружины); iconKey из formulaIcons.ts — только fallback на
                // случай будущей формулы без своего topicSticker. Нет ни
                // того, ни другого — откатываемся на ASSIST, тихо, как и
                // везде выше.
                //
                // Дополнительно (найдено пользователем живьём) — PICMATCH
                // задаёт фиксированный вопрос "Какая формула соответствует
                // картинке?" (см. taskMessage-переопределение в
                // trainer-question.tsx), поэтому имеет смысл ТОЛЬКО когда
                // ответ САМОЙ задачи — формула. Без этой проверки словарный
                // вопрос вроде "В чём измеряется F_упр?" (ответ "Н") тоже
                // мог случайно выпасть PICMATCH'ем — картинка есть у любого
                // вопроса темы (topicSticker не завязан на жанр), а верным
                // "какой формуле она соответствует" ответом оказывалась
                // единица измерения — бессмыслица.
                if (!looksLikeFormula(t_challenge.t_challengeOptions[0]?.text || '')) {
                    return buildAssistQuestion(t_challenge);
                }

                const stickerFallback = topicStickers[index];
                const iconKey = stickerFallback ? null : getFormulaIconKey(t_challenge.question);
                if (!iconKey && !stickerFallback) {
                    return buildAssistQuestion(t_challenge);
                }

                // Пул вариантов-формул — та же логика genre/kind-фильтров,
                // что и в buildAssistQuestion, но без переиспользования
                // самой функции (там question = t_challenge.question,
                // который здесь заменён на иконку — сохраняем question
                // текстом на случай текстового фолбэка в самом рендере).
                const excludedUnitPic = selfUnitToExclude(t_challenge.question);
                const otherQuestionsPicGenre = dedupeByAnswerText(topicChallenges.filter((el) =>
                    isEligibleSibling(el.type)
                    && el.question !== t_challenge.question
                    && t_challenge.t_challengeOptions[0]?.text !== el.t_challengeOptions[0]?.text
                    && el.t_challengeOptions[0]?.text !== excludedUnitPic
                    && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
                ));
                const otherQuestionsPicKind = otherQuestionsPicGenre.filter((el) => sameAnswerKind(t_challenge.question, el.question));
                const fiveQuestionsPic = pickPreferringKind(otherQuestionsPicGenre, otherQuestionsPicKind, distractorCount);
                const fiveWrongOptionsPic = fiveQuestionsPic.map(el => el.t_challengeOptions[0]?.text || '');

                return {
                    questionType: 'PICMATCH' as const,
                    question: t_challenge.question,
                    imageSrc: t_challenge.imageSrc,
                    options: Shuffle2([...fiveWrongOptionsPic, t_challenge.t_challengeOptions[0]?.text || '']),
                    numRans: '1',
                    optionsQ: [],
                    optionsA: [],
                    optionsConstructRight: [],
                    difficulty: t_challenge.difficulty,
                    correctAnswer: getCorrectAnswerText(t_challenge),
                    iconKey: iconKey ?? undefined,
                    timeLimit: 30,
                };
            }
            else {
                // randomASCtype === 'CONNECT'
                const excludedUnitConnect = selfUnitToExclude(t_challenge.question);
                // el.question !== t_challenge.question — см. общий комментарий
                // в buildAssistQuestion выше (тот же принцип здесь, у CONNECT
                // дополнительно видимый эффект — ТЕКСТ вопроса соседа рисуется
                // отдельной кликабельной карточкой, см. type-connect.tsx, и
                // без этого исключения два challenge с одним и тем же
                // символом под разные величины показывали бы одну и ту же
                // подпись "Что такое $P$?" ДВАЖДЫ с разными парами).
                const otherQuestionsGenre = dedupeByAnswerText(topicChallenges.filter((el, i) =>
                    isEligibleSibling(el.type)
                    && el.question !== t_challenge.question
                    && t_challenge.t_challengeOptions[0]?.text !== el.t_challengeOptions[0]?.text
                    && el.t_challengeOptions[0]?.text !== excludedUnitConnect
                    && sameAnswerGenre(t_challenge.t_challengeOptions[0]?.text || '', el.t_challengeOptions[0]?.text || '')
                ));
                const otherQuestionsKind = otherQuestionsGenre.filter((el) => sameAnswerKind(t_challenge.question, el.question));
                const twoQuestions = pickPreferringKind(otherQuestionsGenre, otherQuestionsKind, 2);

                // Меньше 2 других пар в уроке — откатываемся на ASSIST (тот
                // же паттерн, что уже есть у SWIPE/SCROLL выше). Без этой
                // проверки twoQuestions[1] (а при otherQuestions.length===0
                // и twoQuestions[0] тоже) был бы undefined — optQ/optA
                // подставлялись бы как пустая строка через "|| ''", давая
                // кнопки с пустым текстом и id=0 у обеих недостающих пар.
                // Клик по такой кнопке не ломался явно, но matching-логика
                // (id=0 у нескольких "разных" пар сразу) никогда не могла
                // засчитать все 3 пары собранными — "ответить" оставался
                // заблокирован навсегда. Баг найден пользователем живьём.
                if (twoQuestions.length < 2) {
                    return buildAssistQuestion(t_challenge);
                }

                return {
                    questionType: 'CONNECT' as const,
                    question: "Соедините",
                    imageSrc: t_challenge.imageSrc,
                    options: [],
                    numRans: t_challenge.numRans,
                    optionsQ: ShuffleTS([
                        {
                            optQ: t_challenge.question,
                            pairId: 0,
                            id: t_challenge.t_challengeOptions[0]?.id || 0,
                        },
                        {
                            optQ: twoQuestions[0]?.question || '',
                            pairId: 1,
                            id: twoQuestions[0]?.t_challengeOptions[0]?.id || 0,
                        },
                        {
                            optQ: twoQuestions[1]?.question || '',
                            pairId: 2,
                            id: twoQuestions[1]?.t_challengeOptions[0]?.id || 0,
                        },
                    ]),
                    optionsA: ShuffleTS([
                        {
                            optA: t_challenge.t_challengeOptions[0]?.text || '',
                            pairId: 0,
                            id: t_challenge.t_challengeOptions[0]?.id || 0,
                        },
                        {
                            optA: twoQuestions[0]?.t_challengeOptions[0]?.text || '',
                            pairId: 1,
                            id: twoQuestions[0]?.t_challengeOptions[0]?.id || 0,
                        },
                        {
                            optA: twoQuestions[1]?.t_challengeOptions[0]?.text || '',
                            pairId: 2,
                            id: twoQuestions[1]?.t_challengeOptions[0]?.id || 0,
                        }
                    ]),
                    optionsConstructRight: [
                        t_challenge.t_challengeOptions[0]?.text || '',
                        t_challenge.t_challengeOptions[1]?.text || '',
                        t_challenge.t_challengeOptions[2]?.text || ''
                    ],
                    difficulty: t_challenge.difficulty,
                    correctAnswer: getCorrectAnswerText(t_challenge),
                    timeLimit: 45,
                };
            }
        } 
        else {
            // НЕ M_ASC
            return {
                questionType: t_challenge.type,
                question: t_challenge.question,
                imageSrc: t_challenge.imageSrc,
                options: Shuffle2(t_challenge.t_challengeOptions?.map(el => el.text) || []),
                numRans: t_challenge.numRans,
                optionsQ: ShuffleTS([
                    {
                        optQ: t_challenge.t_challengeOptions[0]?.text || '',
                        pairId: 0,
                        id: t_challenge.t_challengeOptions[0]?.id || 0,
                    },
                    {
                        optQ: t_challenge.t_challengeOptions[1]?.text || '',
                        pairId: 1,
                        id: t_challenge.t_challengeOptions[1]?.id || 0,
                    },
                    {
                        optQ: t_challenge.t_challengeOptions[2]?.text || '',
                        pairId: 2,
                        id: t_challenge.t_challengeOptions[2]?.id || 0,
                    },
                ]),
                optionsA: ShuffleTS([
                    {
                        optA: t_challenge.t_challengeOptions[3]?.text || '',
                        pairId: 0,
                        id: t_challenge.t_challengeOptions[3]?.id || 0,
                    },
                    {
                        optA: t_challenge.t_challengeOptions[4]?.text || '',
                        pairId: 1,
                        id: t_challenge.t_challengeOptions[4]?.id || 0,
                    },
                    {
                        optA: t_challenge.t_challengeOptions[5]?.text || '',
                        pairId: 2,
                        id: t_challenge.t_challengeOptions[5]?.id || 0,
                    }
                ]),
                optionsConstructRight: [
                    t_challenge.t_challengeOptions[0]?.text || '',
                    t_challenge.t_challengeOptions[1]?.text || '',
                    t_challenge.t_challengeOptions[2]?.text || ''
                ],
                difficulty: t_challenge.difficulty,
                correctAnswer: t_challenge.t_challengeOptions[0]?.text || '',
                timeLimit: 25,
            };
        }
    }).map((q, idx): QuestionType | undefined => q ? { ...crossShuffleConnect(q), contentTier: q.contentTier ?? contentTiers[idx], challengeId: lessonChallenges[idx]?.id, topicSticker: topicStickers[idx] ?? undefined } : q)
      .filter((q): q is QuestionType => q !== undefined);

    // Реально увеличиваем число заданий INSERT (явная просьба
    // пользователя, 2026-09-01 — "больше вопросов", не просто выше шанс
    // рендер-стиля на ту же длину урока). Для каждой формулы-M_ASC урока
    // пробуем добавить ЕЩЁ один однобуквенный и ЕЩЁ один двухбуквенный
    // INSERT-вопрос — с ДРУГИМИ спрятанными буквами, чем уже могло
    // выпасть в основном проходе выше (insertLetterSetsByChallenge). Не
    // добавляем безусловно на каждую формулу — на большом "Контрольная"-
    // уроке (5-9 формул) это удвоило/утроило бы длину урока; вместо
    // этого собираем кандидатов и берём случайно не больше
    // MAX_EXTRA_INSERT — короткие уроки (1-3 формулы) получают их почти
    // все, длинные — предсказуемо ограниченную добавку.
    const MAX_EXTRA_INSERT = 6;
    const extraInsertCandidates: QuestionType[] = [];
    for (const t_challenge of lessonChallenges) {
        if (!isMAscLike(t_challenge.type)) continue;
        if (!looksLikeFormula(t_challenge.t_challengeOptions[0]?.text || '')) continue;

        const usedLetterSets = insertLetterSetsByChallenge.get(t_challenge.id) ?? new Set<string>();
        insertLetterSetsByChallenge.set(t_challenge.id, usedLetterSets);

        const extraSticker = getTopicSticker({
            question: t_challenge.question,
            t_challengeOptions: t_challenge.t_challengeOptions.map((o) => ({ text: o.text, correct: o.correct })),
        }, t_lesson.t_unitId) ?? undefined;

        const single = buildInsertQuestion(t_challenge, false, usedLetterSets);
        if (single) extraInsertCandidates.push({ ...single, contentTier: 1, topicSticker: extraSticker });

        const double = buildInsertQuestion(t_challenge, true, usedLetterSets);
        if (double) extraInsertCandidates.push({ ...double, contentTier: 1, topicSticker: extraSticker });
    }
    questions = [...questions, ...getRandomElements(extraInsertCandidates, MAX_EXTRA_INSERT)];

    // 🔥 ДОБАВЛЕНА ПРОВЕРКА: если questions пустой или первый вопрос undefined
    if (!questions || questions.length === 0 || !questions[0]) {
        redirect('/trainer');
    }

    // ЕСЛИ ТИП GEOSIN , то НЕ шафлим, а идем в порядке
    if (questions[0].questionType !== 'GEOSIN') {
        // Сложность по возрастанию по ДВУМ осям: сначала тип КОНТЕНТА
        // (contentTier — словарный вопрос раньше формулы, "что такое
        // сила" раньше "F=?"), и уже ВНУТРИ каждого из них — сложность
        // РЕНДЕРА (RENDER_DIFFICULTY_TIER — ASSIST/CONNECT проще, SWIPE/
        // SCROLL средне, INSERT сложнее всего). contentTier — старший
        // разряд (умножен на 10, с большим запасом над макс. рендер-
        // тиром 2), поэтому ЛЮБОЙ словарный вопрос идёт раньше ЛЮБОГО
        // формульного, а INSERT (всегда формула на практике, см.
        // lib/formulaLetters.ts) естественно оказывается в самом конце —
        // никакого спецкейса под него не потребовалось. Сортировка после
        // шаффла (Array.sort стабильна) — порядок уровней зафиксирован, а
        // порядок вопросов ВНУТРИ одного уровня всё ещё случайный при
        // каждом заходе в урок.
        const combinedTier = (q: QuestionType) => (q.contentTier ?? 0) * 10 + (RENDER_DIFFICULTY_TIER[q.questionType] ?? 1);
        questions = ShuffleTS(questions)
            .sort((a, b) => combinedTier(a) - combinedTier(b));
    }

    // "Горячий вопрос" (см. CLAUDE.md) — редкий (10%) факультативный
    // вопрос про реальную величину ("Сколько весит мышь?"), привязан к
    // ТЕМЕ (t_unit), не к конкретной формуле урока — не формула и не
    // термин, отдельный жанр, поэтому не участвует в сортировке по
    // сложности выше и добавляется уже ПОСЛЕ неё. Позиция — случайная, но
    // НЕ самая первая (эффект внезапной вставки посреди решения, а не
    // "первый же вопрос урока").
    const HOT_QUESTION_CHANCE = 0.1;
    // Гостю (PUBLIC_TRIAL_T_LESSON_ID, см. isGuest выше) "горячий вопрос"
    // не показываем — его мегакейс-награда (openLessonCase) требует
    // сессию и просто no-op'нется без неё, только сбивая с толку.
    if (!isGuest && questions[0].questionType !== 'GEOSIN' && hotQuestionsPool.length > 0 && Math.random() < HOT_QUESTION_CHANCE) {
        const hotSource = hotQuestionsPool[Math.floor(Math.random() * hotQuestionsPool.length)];
        // Верхняя граница слайдера — случайно в 4-25 раз больше правильного
        // ответа, КАЖДЫЙ РАЗ новая (а не фиксированная под конкретный
        // факт) — "чтобы веселее было попасть в ответ", не одна и та же
        // шкала при каждой попытке одного и того же вопроса.
        const multiplier = 4 + Math.random() * 21;
        const hotQuestion: QuestionType = {
            questionType: 'HOT',
            question: hotSource.question,
            imageSrc: '0',
            options: [],
            numRans: '1',
            optionsQ: [],
            optionsA: [],
            optionsConstructRight: [],
            difficulty: '1',
            correctAnswer: String(hotSource.correctValue),
            timeLimit: 7,
            hotUnit: hotSource.unit,
            hotSliderMax: Math.max(hotSource.correctValue + 1, Math.round(hotSource.correctValue * multiplier)),
        };
        const insertAt = questions.length <= 1
            ? questions.length
            : 1 + Math.floor(Math.random() * questions.length);
        questions = [...questions.slice(0, insertAt), hotQuestion, ...questions.slice(insertAt)];
    }

    // СЧИТАЕМ Статистику правильно решенных задач
    // «Ход» по башне ЕГЭ (/move/[id]): урок открыт как шаг хода — на финале «Дальше — задачи».
    let moveId: number | null = null
    if (!isGuest && searchParams?.move && userProgress) {
        const mv = await getEgeMove(Number(searchParams.move), userProgress.userId).catch(() => null)
        if (mv && mv.step === 'trainer' && mv.tLessonId === t_lessonId) moveId = mv.id
    }
    const currentLessonProgress = all_t_lessonProgress?.filter(el => el.t_lessonId === t_lessonId) || [];
    const UniqueUserIds = Array.from(new Set(currentLessonProgress.map(el => el.userId)));

    const usersStat = UniqueUserIds.map(user_id => {
        const CLCUProgress = currentLessonProgress.filter(progress => progress.userId === user_id);
        const doneRight = CLCUProgress.reduce((total, elem) => total + elem.doneRight, 0);
        const doneWrong = CLCUProgress.reduce((total, elem) => total + elem.doneWrong, 0);
        const DRP = (doneRight + doneWrong) > 0 ? doneRight / (doneRight + doneWrong) : 0;
        const DR_DRP = doneRight * DRP;

        const user = allUsersProgress?.find(pr => pr.userId === user_id);
        return {
            DR_DRP: DR_DRP,
            user_id: user?.userId,
            user_name: user?.userName,
            user_imgSrc: user?.userImageSrc,
        };
    });

    usersStat.sort((a, b) => b.DR_DRP - a.DR_DRP);

    // Гость по приглашению — экран «Пройди 3 урока — получишь кусочек пиццы».
    const inviter = isGuest && searchParams?.ref ? await resolveInviteCode(searchParams.ref).catch(() => null) : null;

    return (
        <>
        {/* ?ref= из приглашения в пробный урок — ставит cookie referredBy */}
        <ReferralCatcher />
        {/* По приглашению урок стартует только после «ГААААЗ» на экране приветствия */}
        <MaybeReferralGate show={!!(isGuest && searchParams?.ref)} inviterNickname={inviter?.nickname ?? null} subject={subjectByTCourse(t_lesson.t_unit.t_courseId)}
            topic={PUBLIC_TRIAL_T_LESSON_IDS.includes(t_lessonId) && !EXTRA_PUBLIC_LESSONS[t_lessonId] ? undefined : (PUBLIC_TOPICS.find((x) => x.lesson === t_lessonId)?.label ?? t_lesson.title)}>
        <TQuiz
            moveId={moveId}
            backTask={!isGuest && Number(searchParams?.back) >= 1 && Number(searchParams?.back) <= 20 ? Number(searchParams?.back) : null}
            t_lessonId={t_lesson.id}
            t_lessonTitle={t_lesson.title}
            jokeTopic={jokeTopicOf(t_lesson.t_unit.title, t_lesson.title)}
            questions1={questions}
            userName={isGuest ? guestNickname! : userProgress!.userName}
            isGuest={isGuest}
            inviteSubject={subjectByTCourse(t_lesson.t_unit.t_courseId)}
            invite={invite}
            lessonAlreadyRated={lessonAlreadyRated}
            passedBefore={!!userProgress && currentLessonProgress.some((x) => x.userId === userProgress.userId && x.trainingPts > 0)}
            storm={stormView(userProgress)}
            stage={stageParam}
            isBossStage={isBossStage}
            isChestStage={isChestStage}
            isMegaChestStage={isMegaChestStage}
            isMythicStage={isMythicStage}
            isBossExam={isBossExam}
            nextTLessonHref={nextTLessonHref}
            // Админская "карта сцен" в степбайстеп-разборах (SINWALK и
            // т.п., см. TypeSinWalk) — прыжок в любую сцену без
            // прощёлкивания урока, тот же паттерн isAdmin-проверки, что
            // уже используется на /learn (userProgress.isAdmin===1).
            isAdmin={isGuest ? false : userProgress!.isAdmin === 1}
        />
        </MaybeReferralGate>
        </>
    );
}

const MaybeReferralGate = ({ show, inviterNickname, subject, topic, children }: { show: boolean; inviterNickname: string | null; subject: TrialSubject; topic?: string; children: React.ReactNode }) =>
    show ? <ReferralGate inviterNickname={inviterNickname} subject={subject} topic={topic}>{children}</ReferralGate> : <>{children}</>;

export default LessonIdPage;

