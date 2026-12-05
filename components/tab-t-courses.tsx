// components/tab-t-courses.tsx

'use client'

import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { allTypesCT, t_challengeOptions, t_lessonProgress, t_units } from "@/db/schema";
import { GetTLessonStat, GetTUnitCompletionPercent, markFinishedWalks } from "@/usefulFunctions";
import 'katex/dist/katex.min.css';
import Latex from 'react-latex-next';
import { useEffect, useState } from "react";
import Link from "next/link";
import { Infinity as InfinityIcon, Zap } from "lucide-react";
import { Button } from "./ui/button";
import { TrainerGradeTree, SkillTopic } from "./trainer-grade-tree";
import type { LessonShareInfo } from "./lesson-share-button";
import { TRAINER_ONLY_ACTIVE_GROUP } from "@/lib/trainer-topic";
import type { UiTheme } from "@/lib/cozyTheme";
import { isTLessonFree } from "@/lib/pro";
import { isStepByStepLesson, isBossExamStage } from "@/lib/trainerStageFlags";

type Props = {
    t_courses: {
        id: number;
        title: string;
        imageSrc: string;
    }[],

    t_units: {
        id: number;
        title: string;
        description: string;
        imageSrc: string;
        t_courseId: number;
        order: number;
        // Межюнитная зависимость (см. db/schema.ts) — nullable, у
        // подавляющего большинства юнитов не задана.
        unlockAfterTUnitId: number | null;
        unlockAfterLessonOrder: number | null;
        blockTitle: string | null;
        t_lessons: {
            id: number;
            title: string;
            order: number;
            t_unitId: number;
            // Точечная доп. блокировка одного этапа (см. db/schema.ts).
            extraUnlockAfterTUnitId: number | null;
            badge?: string | null;
            egePart?: number | null;
            t_challenges: {
                imageSrc: string;
                numRans: string;
                difficulty: string;
                id: number;
                points: number;
                order: number;
                type: allTypesCT;
                question: string;
                author: string;
                t_lessonId: number;
                stage: number;
                t_challengeOptions: typeof t_challengeOptions.$inferSelect[];
            }[];
        }[];
    }[],

    t_lessonProgress: typeof t_lessonProgress.$inferSelect[],

    TRatingUsers: {
        t_lesson_id: number;
        usersSortedStat: {
            DRP: number,
            DR_DRP: number;
            user_id: string | undefined;
            user_name: string | undefined;
        }[];
    }[],

    user_id: string,

    allClasses: {
        id: number;
        title: string;
        imageSrc: string;
    }[],

    allClassHW: {
        id: number;
        classId: number;
        task: string | null;
        taskTrainer: string | null;
        dateHw: Date;
    }[] | null,

    allUsers: {
        userId: string;
        userName: string;
        userImageSrc: string;
        points: number;
        classId: number | null;
    }[],

    this_class_id: number | null,

    // Админ видит ВСЕ этапы тренажёра разблокированными (не обязан
    // проходить последовательно) — тот же приём, что уже есть для юнитов
    // основного курса (см. isAdmin в app/(main)/learn/unit.tsx).
    isAdmin?: boolean,
    // Подписка PRO (или замок выключен) — иначе платные уроки помечаются плашкой PRO.
    hasPro?: boolean,
    // Стиль оформления (lib/uiTheme.ts): игровой или тёплый.
    theme?: UiTheme,
    simple?: boolean,
    petProps?: { streak: number; hasExtendedToday: boolean; setDone: boolean; away?: boolean; dayKey: number; poseKey?: number },
    coursePicker?: { courses: { id: number; title: string }[]; activeCourseId: number },
    shareInfo?: LessonShareInfo | null,
    egeTasksByTUnit?: Record<number, number[]>,

    all_t_lessonProgress: {
        id: number;
        userId: string;
        doneRight: number;
        dateDone: Date;
        t_lessonId: number;
        doneRightPercent: number;
        doneWrong: number;
        trainingPts: number;
    }[],
}

export const TabTCourses = ({
    t_courses,
    t_units,
    t_lessonProgress,
    TRatingUsers,
    user_id,
    allClasses,
    allClassHW,
    allUsers,
    this_class_id,
    all_t_lessonProgress,
    isAdmin = false,
    hasPro = true,
    theme = 'metal',
    simple = false,
    petProps,
    coursePicker,
    shareInfo = null,
    egeTasksByTUnit = {},
}: Props) => {
    const [showFormulas, setShowFormulas] = useState(false)

    const onClickHandler = () => {
        setShowFormulas(!showFormulas)
    }

    // Запоминаем последнюю выбранную вкладку курса тренажёра — иначе
    // после возврата с урока (например, из "Арифметики") /trainer всегда
    // открывался бы на первом по порядку курсе (Физика-11), а не на том,
    // с которым пользователь реально занимался. defaultValue у Tabs
    // хватило бы только на "открылось один раз за сессию" — здесь нужнее
    // именно "куда бы я ни вернулся, помни" (переживает уход на /t-lesson
    // и обратно, и вообще любую навигацию), поэтому localStorage, а не
    // просто React state. null — детерминированный SSR-плейсхолдер,
    // настоящее чтение localStorage — только внутри useEffect после
    // монтирования (та же причина, что и у прошлых hydration-фиксов в
    // этом проекте — localStorage недоступен на сервере).
    // Табы курсов убраны — курс определяется активным курсом задачника.
    const ACTIVE_T_COURSE_TAB_KEY = 'trainerActiveTCourseTab'
    const [activeTab, setActiveTab] = useState<string | null>(null)

    useEffect(() => {
        try {
            const saved = localStorage.getItem(ACTIVE_T_COURSE_TAB_KEY)
            if (saved && t_courses.some((c) => c.title === saved)) {
                setActiveTab(saved)
            }
        } catch {
            // localStorage недоступен (приватный режим и т.п.) — не критично,
            // просто останется дефолт (первый курс)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleTabChange = (value: string) => {
        setActiveTab(value)
        try {
            localStorage.setItem(ACTIVE_T_COURSE_TAB_KEY, value)
        } catch {
            // не критично
        }
    }

    const usersThisClass = allUsers.filter(user => user.classId == this_class_id)
    const thisClassHW = allClassHW?.filter(el => el.classId == this_class_id)

    const big = usersThisClass.map(user => {
        const lessonsDoneByThisUser = all_t_lessonProgress.filter(t_less_propg => t_less_propg.userId == user.userId)
        if (thisClassHW) {
            const thisUserListHWStat = thisClassHW.map(cur_hw => {
                let controlMultiply = 1
                let ListOfMissedLessonsIds: number[] = []
                const hw_trainer_string = cur_hw.taskTrainer
                if (hw_trainer_string != null && hw_trainer_string != "") {
                    const hw_trainer = hw_trainer_string.split(',').map((str) => Number(str));
                    hw_trainer.map(cur_les_in_hw => {
                        const doneRightPercent = lessonsDoneByThisUser.filter(lessonDone => lessonDone.t_lessonId == cur_les_in_hw)[0]?.doneRightPercent
                        const timesDoneCurLessonAfterHWDate = lessonsDoneByThisUser.filter(lessonDone =>
                            (lessonDone.t_lessonId == cur_les_in_hw) && (lessonDone.dateDone > cur_hw.dateHw))?.length
                        if (doneRightPercent > 90 && timesDoneCurLessonAfterHWDate > 0) {
                            // ничего не делаем
                        } else {
                            controlMultiply = controlMultiply * 0
                            ListOfMissedLessonsIds.push(cur_les_in_hw)
                        }
                    })
                }
                return {
                    dateHW: cur_hw.dateHw,
                    isDone: controlMultiply,
                    ListOfMissedLessonsIds: ListOfMissedLessonsIds,
                }
            })
            return {
                thisUserListHWStat: thisUserListHWStat,
                userName: user.userName,
                userId: user.userId,
            }
        }
    })

    const thisUserStatHW = big.filter(user => user?.userId == user_id)[0]
    let missedLIds: number[] = []
    thisUserStatHW?.thisUserListHWStat.map(cur_hw => {
        cur_hw.ListOfMissedLessonsIds.map(lesson_id => {
            missedLIds.push(lesson_id)
        })
    })

    return (
        <div className="w-full">
            <Tabs
                value={activeTab ?? t_courses[0]?.title}
                onValueChange={handleTabChange}
                className="w-full"
            >
                {/* Табы курсов — во всю ширину страницы (по прямой просьбе
                    пользователя, "аккуратнее"), не узкая центрированная
                    группа: TabsList сам w-full+flex, каждый TabsTrigger —
                    flex-1, чтобы вкладки равномерно делили всю ширину. */}

                {/* Контент для каждого курса */}
                {t_courses.map((t_course, indexCourse) => {
                    // Темы (t_unit) по умолчанию друг от друга не зависят и
                    // открыты сразу — ученик может начать готовиться с любой
                    // темы. А вот этапы (t_lesson, обычно 4) ВНУТРИ темы
                    // открываются по порядку, по мере тренировки именно этой
                    // темы (см. TrainerGradeTree). Некоторые темы (по прямой
                    // просьбе пользователя, курс "Математика-11") — исключение:
                    // тема целиком залочена, пока не пройдена (частично или
                    // целиком) тема-предок — см. unlockAfterTUnitId ниже.
                    const unitsInCourse = t_units
                        .filter(u => u.t_courseId === t_course.id)
                        // Раньше не сортировалось вообще — держалось на
                        // случайном порядке возврата БД. Теперь порядок
                        // отображения тем (сверху вниз) — по полю order,
                        // важно и само по себе, и для того, чтобы соседние
                        // chainLinked-темы визуально группировались подряд
                        // (см. TrainerGradeTree).
                        .sort((a, b) => a.order - b.order)

                    // Множество тем, участвующих в видимой межюнитной цепочке
                    // — сама тема ссылается на предка ИЛИ на неё кто-то
                    // ссылается. Общий признак, не завязан на конкретные id —
                    // работает для любого будущего набора связанных тем.
                    const chainMemberIds = new Set<number>()
                    unitsInCourse.forEach((u) => {
                        if (u.unlockAfterTUnitId) {
                            chainMemberIds.add(u.id)
                            chainMemberIds.add(u.unlockAfterTUnitId)
                        }
                    })

                    // Юнит, где пользователь решал последним — его блок
                    // разворачивается по умолчанию.
                    let lastActiveUnitId: number | null = null
                    {
                        const lessonToUnit = new Map<number, number>()
                        unitsInCourse.forEach((u) => u.t_lessons.forEach((l) => lessonToUnit.set(l.id, u.id)))
                        let latest = 0
                        t_lessonProgress.forEach((p) => {
                            const uid = lessonToUnit.get(p.t_lessonId)
                            const ts = new Date(p.dateDone).getTime()
                            if (uid && ts > latest) { latest = ts; lastActiveUnitId = uid }
                        })
                    }

                    // Прогресс для кольца, замков и медалей: пройденный до конца разбор — 100% (см. markFinishedWalks).
                    const mapProgress = markFinishedWalks(t_lessonProgress, new Set(unitsInCourse.flatMap((u) => u.t_lessons)
                        .filter((l) => isStepByStepLesson(l.t_challenges.map((c) => c.type))).map((l) => l.id)))

                    const topics: SkillTopic[] = unitsInCourse.map((t_unit) => {
                        // Раньше не сортировалось вообще — порядок этапов
                        // (в т.ч. "какой из них последний-босс" и раскладка
                        // змейкой) держался на случайном порядке возврата
                        // БД, а не на поле order, которое для этого и
                        // существует. Обычно совпадало (Postgres часто
                        // возвращает строки по id), но не гарантированно.
                        const sortedLessons = [...t_unit.t_lessons].sort((a, b) => a.order - b.order)
                        const stages = sortedLessons.map((t_lesson) => {
                            let extraLocked = false
                            let extraLockedPrereqTitle: string | null = null
                            if (t_lesson.extraUnlockAfterTUnitId && !isAdmin) {
                                const prereqUnit = unitsInCourse.find((u) => u.id === t_lesson.extraUnlockAfterTUnitId)
                                if (prereqUnit) {
                                    const prereqLessonIds = prereqUnit.t_lessons.map((l) => l.id)
                                    extraLocked = GetTUnitCompletionPercent(mapProgress, prereqLessonIds) < 1
                                    extraLockedPrereqTitle = prereqUnit.title
                                }
                            }
                            return {
                                id: t_lesson.id,
                                percentage: Math.round(GetTLessonStat(mapProgress, t_lesson.id).totalPercentDR * 100),
                                title: t_lesson.title,
                                badge: t_lesson.badge ?? null,
                                egePart: t_lesson.egePart ?? null,
                                extraLocked,
                                extraLockedPrereqTitle,
                                isStepByStep: isStepByStepLesson(t_lesson.t_challenges.map((c) => c.type)),
                                isBossExam: isBossExamStage(t_lesson.title),
                                proLocked: !hasPro && !isTLessonFree(t_lesson.id, t_lesson.id === sortedLessons[0]?.id),
                                bossWins: isBossExamStage(t_lesson.title) ? t_lessonProgress.filter((p) => p.t_lessonId === t_lesson.id && p.trainingPts > 0).length : 0,
                            }
                        })

                        const lessonIds = t_unit.t_lessons.map((l) => l.id)
                        const percentage = Math.round(GetTUnitCompletionPercent(mapProgress, lessonIds) * 100)

                        // Межюнитная блокировка всей темы (см. db/schema.ts
                        // t_units.unlockAfterTUnitId) — залочена, пока в
                        // теме-предке не набрано 100% (GetTUnitCompletionPercent)
                        // по лессонам с order<=unlockAfterLessonOrder (если
                        // задан) либо по ВСЕМ лессонам предка (если null).
                        let locked = false
                        let lockPrereqTitle: string | null = null
                        let lockPrereqPartial = false
                        if (t_unit.unlockAfterTUnitId && !isAdmin) {
                            const prereqUnit = unitsInCourse.find((u) => u.id === t_unit.unlockAfterTUnitId)
                            if (prereqUnit) {
                                const prereqLessonIds = prereqUnit.t_lessons
                                    .filter((l) => t_unit.unlockAfterLessonOrder == null || l.order <= t_unit.unlockAfterLessonOrder!)
                                    .map((l) => l.id)
                                locked = GetTUnitCompletionPercent(mapProgress, prereqLessonIds) < 1
                                lockPrereqTitle = prereqUnit.title
                                lockPrereqPartial = t_unit.unlockAfterLessonOrder != null
                            }
                        }

                        return {
                            id: t_unit.id,
                            title: t_unit.title,
                            percentage,
                            stages,
                            locked,
                            lockPrereqTitle,
                            lockPrereqPartial,
                            chainLinked: chainMemberIds.has(t_unit.id),
                            blockTitle: t_unit.blockTitle ?? null,
                            imageSrc: t_unit.imageSrc || null,
                            isLastActive: t_unit.id === lastActiveUnitId,
                            egeTasks: egeTasksByTUnit[t_unit.id] ?? [],
                        }
                    })

                    return (
                    <TabsContent key={indexCourse * 19339} value={t_course.title} className="mt-0">

                        {t_course.title === 'Арифметика' && (
                            <div className="flex flex-wrap justify-center gap-3 mb-4">
                                <Link
                                    href="/trainer-speed"
                                    className={theme === 'cozy'
                                        ? "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-b-4 active:border-b-2 transition-colors font-bold text-[#FFF1DC]"
                                        : "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-b-4 active:border-b-2 bg-[#161F23] border-[#3A464E] hover:bg-[#232F34] transition-colors font-bold text-[#F2F7FB]"}
                                    style={theme === 'cozy' ? { background: '#2D2A27', borderColor: '#1C1A18' } : undefined}
                                >
                                    <Zap className="w-5 h-5 text-[#E8A23D]" />
                                    Таблица умножения на скорость
                                </Link>
                                <Link
                                    href="/trainer-chain"
                                    className={theme === 'cozy'
                                        ? "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-b-4 active:border-b-2 transition-colors font-bold text-[#FFF1DC]"
                                        : "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-b-4 active:border-b-2 bg-[#161F23] border-[#3A464E] hover:bg-[#232F34] transition-colors font-bold text-[#F2F7FB]"}
                                    style={theme === 'cozy' ? { background: '#2D2A27', borderColor: '#1C1A18' } : undefined}
                                >
                                    <InfinityIcon className="w-5 h-5 text-[#4A90D9]" />
                                    Бесконечная цепочка на умножение
                                </Link>
                            </div>
                        )}

                        <div className="w-full mt-2">
                            <TrainerGradeTree key={t_course.id} topics={topics} isAdmin={isAdmin} theme={theme} simple={simple} petProps={petProps} coursePicker={coursePicker} shareInfo={shareInfo} onlyActiveGroup={TRAINER_ONLY_ACTIVE_GROUP[t_course.title]} />
                        </div>

                        {/* "Показать все формулы" — убрано по просьбе пользователя (2026-09-03):
                            падало с крашем на MULTISTEP-задачах (нет t_challengeOptions,
                            answer живёт в multistepData — <Latex>{undefined}</Latex> роняло
                            react-latex-next). Не чинили, просто закомментировали — сам
                            onClickHandler/showFormulas state оставлен нетронутым на случай,
                            если понадобится вернуть.
                        <div className="flex justify-center mt-8">
                            <Button
                                onClick={onClickHandler}
                                variant='primaryOutline'
                                className="px-6"
                            >
                                {showFormulas ? 'Скрыть формулы' : 'Показать все формулы'}
                            </Button>
                        </div>

                        {showFormulas && (
                            <div className="mt-6 p-6 bg-[#1A252B] rounded-xl border">
                                <h3 className="text-xl font-bold mb-4 text-center">📖 Все формулы</h3>
                                <div className="space-y-6">
                                    {t_units.filter(u => u.t_courseId === t_course.id).map((t_unit, index) => (
                                        <div key={index * 14213} className="border-b pb-4 last:border-b-0">
                                            <h4 className="font-bold text-lg mb-3 text-green-700">{t_unit.title}</h4>
                                            <div className="space-y-3 pl-4">
                                                {t_units.filter(ul => ul.id == t_unit.id)[0].t_lessons.map((t_lesson, idx) => (
                                                    <div key={idx * 2241}>
                                                        <p className="font-medium text-[#9AA7B0] mb-2">{t_lesson.title}:</p>
                                                        <div className="space-y-2 pl-4">
                                                            {t_lesson.t_challenges.map((t_challenge, i) => (
                                                                <div key={i * 9135} className="p-3 bg-[#151F23] rounded-lg border">
                                                                    <Latex>{t_challenge.question}</Latex>
                                                                    <div className="text-green-600 mt-1 text-sm">
                                                                        Ответ: <Latex>{t_challenge.t_challengeOptions[0]?.text || '(см. multistepData)'}</Latex>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        */}
                    </TabsContent>
                    )
                })}
            </Tabs>
        </div>
    )
}

export default TabTCourses;