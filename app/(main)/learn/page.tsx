import { hasAchievement } from '@/lib/achievements'
import { getCatStatus } from '@/lib/catMice'
import { getUnitButtonColor } from '@/src/constants/lessonButtonColors'
import { getEgeRulerData } from '@/lib/egeRuler'
import { EgeRuler } from '@/components/ege-ruler'
import { egeSectionOf, type EgeSection } from '@/lib/egeSections'
import { hasProFor } from '@/lib/pro'
import { ProBadge } from '@/components/pro-badge'
import Link from 'next/link'
// app/learn/page.tsx

import { FeedWrapper } from '@/components/feed-wrapper';
import { StickyWrapper } from '@/components/sticky-wrapper';
import { UserProgress } from '@/components/user-progress';
import {
  getChallengeProgress,
  getCourses,
  getTodayStats,
  getUserAllStatsByCourse,
  getUserCourseProgress,
  getUserCourses,
  getUserHomework,
  getUserProgress
} from '@/db/queries';
import { redirect } from 'next/navigation';
import { Header } from '../trainer/header';
import { getSetBarData } from '@/lib/setBar';
import { getBallometerData } from '@/lib/ballometer';
import { BallometerCard, BallometerChip, BallometerHello, BallometerSide } from '@/components/ballometer';
import { LearnUnitNav } from '@/components/learn-unit-nav';
import { Unit } from './unit';
import { format } from 'date-fns';
import { Promo } from '@/components/promo';
import { Quests } from '@/components/quests';
import { HomeworkList } from '@/components/homework-list';
import { auth } from '@/lib/server-auth';
import { recalculateDailyStats } from '@/actions/recalculate-daily-stats';
import { cookies } from 'next/headers';
import { getCourseUnitsWithProgress } from '@/lib/lesson-access';
import { LearnWrapper } from '@/components/learn-wrapper';
import { ScrollToLesson } from '@/components/scroll-to-lesson';
import { getPendingLevelCase } from '@/lib/levelCase';
import { LevelCard } from '@/components/level-card';
import { HangarInline } from '@/components/hangar-entry';
import { EgeHome, type CatMood } from '@/components/ege-home';
import { catAlertOf } from '@/lib/catMice';
import { getTrainerTopics } from '@/lib/egeTopics';
import { EGE_TASK_SHORT } from '@/lib/egeNumbers';
import { StreakChip } from '@/components/streak-chip';
import { SetBar } from '@/components/set-bar';
import { SectionBannerArt } from '@/components/topic-banner-art';
import { LearnSectionHeader } from '@/components/learn-section-header';
import { getHangarItems } from '@/lib/hangar';
import { getEgeMap } from '@/lib/egeMap';
import { getHangarLayout } from '@/actions/hangar-layout';
import { hangarItemPic, hangarTarpPic } from '@/lib/hangarModel';
import { getLvlLottieCount } from '@/lib/lvl-lottie';
import { StreakRiskBanner } from '@/components/streak-risk-banner';
import { LEARN_ONLY_UNIT, pickActiveCourseId } from '@/lib/trainer-topic';
import { Suspense } from 'react';
import { isLearnUnlocked } from '@/lib/learn-unlock';
import { CourseProgressStrip } from '@/components/course-progress-strip';
import { LearnUnitFold } from '@/components/learn-unit-fold';
import { TrainerKeyChips } from '@/components/trainer-key-chips';
import { Lock } from 'lucide-react';
import { getTrainerKeysByTask } from '@/lib/egeTrainerLinks';
import { taskOfSlot } from '@/lib/egeNumbers'
import { shortLessonTitle } from '@/lib/lessonTitle';

// Номер задания ЕГЭ из названия раздела («15. Стереометрия…» → 15).
const unitNum = (title: string) => { const m = title.match(/^(\d+)\./); return m ? Number(m[1]) : null }

const bgList = [
  '/bg-svg/anchors-away.svg',
  '/bg-svg/Usersaztec.svg',
  '/bg-svg/bubbles.svg',
  '/bg-svg/circles-and-squares.svg',
  '/bg-svg/cutout.svg',
  '/bg-svg/floating-cogs.svg',
  '/bg-svg/glamorous.svg',
  '/bg-svg/i-like-food.svg',
  '/bg-svg/jigsaw.svg',
  '/bg-svg/leaf.svg',
  '/bg-svg/random-shapes.svg',
  '/bg-svg/skulls.svg',
  '/bg-svg/tic-tac-toe.svg',
  '/bg-svg/topography.svg',
  '/bg-svg/yyy.svg',
];

const randomizeArray = [...bgList].sort(() => 0.5 - Math.random());

interface LessonStat {
  lesson: number;
  done: number[];
  unitId: number;
  unitTitle: string;
  percentageDoneLesson: number;
}

const LearnPage = async ({ searchParams }: { searchParams?: { task?: string; hangar?: string; unveil?: string } }) => {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/');
  }

  const userId = session.user.id;

  const cookieStore = cookies();
  const activeCourseIdFromCookie = cookieStore.get('activeCourseId')?.value;
  
  const [userProgress, allCourses] = await Promise.all([
    getUserProgress(),
    getCourses()
  ]);

  if (!userProgress) {
    redirect('/courses');
  }


  // Та же функция выбора курса, что в сайдбаре и тренажёре (lib/trainer-topic.ts).
  const userCourseIds = (await getUserCourses()).map((c) => c.id);
  const pickedId = pickActiveCourseId(activeCourseIdFromCookie, userCourseIds, userProgress.activeCourse?.id);
  let activeCourse = userProgress.activeCourse;
  const foundCourse = pickedId != null ? allCourses.find(c => c.id === pickedId) : undefined;
  if (foundCourse) activeCourse = foundCourse;
  
  if (!activeCourse) {
    redirect('/courses');
  }

  const activeCourseId = activeCourse.id;

  // Задачник курса закрыт до 3 вводных разборов его предмета (lib/learn-unlock.ts).
  if (!(await isLearnUnlocked(userId, userProgress.isAdmin === 1, activeCourse.title))) {
    redirect('/trainer');
  }

  await recalculateDailyStats(userId, activeCourseId);
  // Полоска «Сета» в шапке (lib/setBar.ts) — только для «ЕГЭ Математика»
  const setBar = await getSetBarData(userId, activeCourse.title);
  // Баллометр — там же, где сет; у остальных курсов пока старая карточка Promo
  const ballometer = setBar ? await getBallometerData(userId).catch(() => null) : null;
    // «Линейка ЕГЭ» у правого края — там же, где сет (только «ЕГЭ Математика»)
    const egeRuler = setBar && userId ? await getEgeRulerData(userId, { hasPro: hasProFor(userProgress), setTaskNum: setBar.taskNum }).catch(() => null) : null;

  // generateHomework (автогенерация "Челлендж дня" — 2 ЖЁСТКО
  // ЗАФИКСИРОВАННЫЕ задачи курса каждый день, components/homework-list.tsx)
  // здесь больше не вызывается — пользователь явно попросил объединить
  // этот виджет с "Квест дня" (components/trainer-quest-card.tsx), у
  // которого та же механика (дедлайн/очки/история/стрик), но БЕЗ
  // привязки к конкретным id ("любая задача" вместо "вот эти 2"). Сама
  // функция (actions/generate-homework.ts) не удалена — тем же принципом,
  // что и другие вытесненные, но не удалённые реализации в этом проекте
  // (например trainer-skill-tree.tsx рядом с TrainerGradeTree) — на
  // случай, если понадобится вернуть точечные фиксированные задания.
  // ДЗ от УЧИТЕЛЯ (type='teacher') эта правка не затрагивает вообще —
  // generateHomework никогда не создавала такие строки, только 'daily'.
  const allHomework = await getUserHomework(userId, activeCourseId);


  const [challengeProgress, todayStats, allStats, courseProgressData, unitsWithProgress] = await Promise.all([
    getChallengeProgress(),
    getTodayStats(activeCourseId),
    getUserAllStatsByCourse(activeCourseId),
    getUserCourseProgress(activeCourseId),
    getCourseUnitsWithProgress(userId, activeCourseId)
  ]);

  if (!challengeProgress) {
    redirect('/learn');
  }

  const homeworkStatusMap = new Map<number, { homeworkId: number; status: string; dueDate: Date; correctCount: number; totalCount: number }>();
  const lessonStatsMap = new Map<number, LessonStat>();
  
  const activeHomework = allHomework.filter((h) => h.status === 'pending');
  const expiredHomework = allHomework.filter((h) => h.status === 'expired');
  const completedHomework = allHomework.filter((h) => h.status === 'completed');
  
  [...activeHomework, ...expiredHomework].forEach((hw) => {
    if (hw.challengeIds) {
      const challengeIds = hw.challengeIds.split(',').map(Number);
      challengeIds.forEach((challengeId: number) => {
        homeworkStatusMap.set(challengeId, {
          homeworkId: hw.id,
          status: hw.status,
          dueDate: hw.dueDate,
          correctCount: hw.correctCount,
          totalCount: hw.totalCount,
        });
      });
    }
  });

  for (const unit of unitsWithProgress) {
    for (const lesson of unit.lessons || []) {
      const challenges = lesson.challenges || [];
      let doneRight = 0;
      let doneWrong = 0;
      let numChallengesInLesson = challenges.length;

      for (const challenge of challenges) {
        const progress = challengeProgress?.find(cp => cp.challengeId === challenge.id && cp.completed);
        if (progress) {
          if (progress.doneRight) {
            doneRight++;
          } else {
            doneWrong++;
          }
        }
      }

      const percentageDone = numChallengesInLesson > 0
        ? Math.round(((doneRight + doneWrong) / numChallengesInLesson) * 100) / 100
        : 0;

      lessonStatsMap.set(lesson.id, {
        lesson: lesson.id,
        unitId: unit.id,
        unitTitle: unit.title,
        done: [numChallengesInLesson, doneRight, doneWrong],
        percentageDoneLesson: percentageDone,
      });
    }
  }

  const lessonStat: LessonStat[] = Array.from(lessonStatsMap.values());

  // Урок, в котором последний раз решали задачи в этом курсе — чтобы после
  // переключения курса плавно проскроллить туда и показать "Продолжить".
  const challengeToLessonId = new Map<number, number>();
  for (const unit of unitsWithProgress) {
    for (const lesson of unit.lessons || []) {
      for (const ch of lesson.challenges || []) {
        challengeToLessonId.set(ch.id, lesson.id);
      }
    }
  }
  let lastTouchedLessonId: number | null = null;
  let lastTouchedTime = 0;
  for (const cp of challengeProgress ?? []) {
    const lessonId = challengeToLessonId.get(cp.challengeId);
    if (!lessonId || !cp.dateDone) continue;
    const t = new Date(cp.dateDone).getTime();
    if (t > lastTouchedTime) {
      lastTouchedTime = t;
      lastTouchedLessonId = lessonId;
    }
  }

  // Честный процент раздела для CourseProgressStrip — доля РЕШЁННЫХ
  // ЗАДАЧ во всём unit, а не доля "открытых" (unlocked) уроков. unit.percent
  // из getCourseUnitsWithProgress — это lessonsWithNextUnlocked/totalLessons,
  // а урок засчитывается открытым уже после нескольких решённых задач
  // (не всех) — на юните из уроков по 20-30 задач это давало обманчиво
  // высокий процент ("Векторы 50%" при реально решённых 4 задачах из
  // многих). Пользователь поймал это живьём.
  const completedChallengeIds = new Set(
    (challengeProgress ?? []).filter((cp) => cp.completed).map((cp) => cp.challengeId)
  );
  const unitChallengeStats = new Map<number, { total: number; completed: number }>();
  for (const unit of unitsWithProgress) {
    let total = 0;
    let completed = 0;
    for (const lesson of unit.lessons || []) {
      for (const ch of lesson.challenges || []) {
        total++;
        if (completedChallengeIds.has(ch.id)) completed++;
      }
    }
    unitChallengeStats.set(unit.id, { total, completed });
  }

  // «Продолжить» зовёт к следующему уроку: если последний тронутый урок уже пройден целиком,
  // плашка переезжает на следующий за ним в этом же разделе (он открыт и ещё не пройден).
  // Снаружи нужен только для плашки; ScrollToLesson и «Продолжить: №N» берут исходный урок.
  let continueLessonId: number | null = lastTouchedLessonId;
  if (lastTouchedLessonId) {
    for (const unit of unitsWithProgress) {
      const ls = unit.lessons || [];
      const i = ls.findIndex((l) => l.id === lastTouchedLessonId);
      if (i < 0) continue;
      const done = (l: (typeof ls)[number]) => (l.challenges || []).length > 0 && (l.challenges || []).every((c) => completedChallengeIds.has(c.id));
      if (done(ls[i])) {
        const nxt = ls.slice(i + 1).find((l) => !done(l));
        if (nxt) continueLessonId = nxt.id;
      }
      break;
    }
  }

  const unitsWithFormattedLessons = unitsWithProgress.map(unit => ({
    ...unit,
    lessons: unit.lessons?.map(lesson => ({
      id: lesson.id,
      title: shortLessonTitle(lesson.title),
      order: lesson.order,
      unitId: lesson.unitId,
      completed: lesson.completed || false,
      challenges: lesson.challenges.map(challenge => ({
        id: challenge.id,
        type: challenge.type,
        question: challenge.question,
        order: challenge.order,
        points: challenge.points,
        author: challenge.author,
        difficulty: challenge.difficulty,
        imageSrc: challenge.imageSrc,
        lessonId: challenge.lessonId,
      })),
    })) || [],
  }));

  const totalChallenges = lessonStat.reduce((sum, l) => sum + l.done[0], 0);
  const totalDone = lessonStat.reduce((sum, l) => sum + l.done[1] + l.done[2], 0);
  const totalLeft = totalChallenges - totalDone;

  const examDate = new Date(2027, 5, 1);
  const now = new Date();
  const daysToExam = Math.max(1, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 3600 * 24)));

  const recommendedPerDay = Math.round((totalLeft / daysToExam) * 100) / 100;
  const recommendedToday = Math.max(1, Math.round(recommendedPerDay * 4));

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  // Сколько задач ИЗ ЭТОГО КУРСА пользователь реально РЕШИЛ (doneRight,
  // не просто попытался) за последние 7 дней — раньше здесь было
  // `lessonStat.some(l => l.done[0] === cp.challengeId)`, что сравнивало
  // challengeId с total-count урока (l.done[0]) — бессмысленное сравнение
  // двух несопоставимых чисел, почти всегда false. Правильная проверка
  // принадлежности задачи курсу — уже готовая `challengeToLessonId`
  // (Map<challengeId, lessonId>, построена выше по unitsWithProgress).
  const lastWeekChallenges = challengeProgress?.filter(cp =>
    cp.doneRight &&
    challengeToLessonId.has(cp.challengeId) &&
    new Date(cp.dateDone) > weekAgo
  ) || [];

  const challengesPerDayLastWeek = lastWeekChallenges.length / 7;
  const currentPerDay = Math.max(1, Math.round(challengesPerDayLastWeek * 100) / 100);

  const daysToFinish = Math.round(totalLeft / currentPerDay);
  const finishDate = new Date(now.getTime() + daysToFinish * 24 * 60 * 60 * 1000);
  const formattedFinishDate = format(finishDate, 'dd.MM.yyyy');
  const daysLate = daysToFinish - daysToExam;

  const bgSvgSrc = randomizeArray.slice(0, unitsWithFormattedLessons.length);
  // Задачи из активных (ещё не сданных) заданий — раздельно ДЗ от учителя
  // (🍩) и челлендж дня (⚡), чтобы над названием урока была верная иконка.
  const collectActiveChallengeIds = (type: 'teacher' | 'daily') =>
    Array.from(
      new Set(
        activeHomework
          .filter((hw) => hw.type === type)
          .flatMap((hw) => (hw.challengeIds ? hw.challengeIds.split(',').map(Number) : []))
      )
    );
  const teacherMissedCIds = collectActiveChallengeIds('teacher');
  const dailyMissedCIds = collectActiveChallengeIds('daily');

  const currentPoints = userProgress.points;
  const currentGems = userProgress.gems;
  const currentHearts = userProgress.hearts;
  const currentXp = userProgress.xp;
  const isAdmin = userProgress.isAdmin === 1;
  const hwAssigned = todayStats?.hwAssigned || 0;
  const hwDone = todayStats?.hwDone || 0;
  const hwList = [hwAssigned, hwDone, 0];
  const isHwCompleted = todayStats?.hwCompleted ?? false;

  // "Ударный режим под угрозой" (components/streak-risk-banner.tsx) —
  // сама проверка часа ("поздно ли уже") целиком на клиенте (локальное
  // время браузера), здесь только честно считаем "продлевал ли сегодня".
  const currentStreak = courseProgressData?.streak ?? 0;
  const streakLastActive = courseProgressData?.lastActiveDate ? new Date(courseProgressData.lastActiveDate) : null;
  if (streakLastActive) streakLastActive.setHours(0, 0, 0, 0);
  const todayForStreak = new Date();
  todayForStreak.setHours(0, 0, 0, 0);
  const hasExtendedStreakToday = !!streakLastActive && streakLastActive.getTime() === todayForStreak.getTime();

  // Фокус (просьба пользователя 2026-09-29): в некоторых курсах открыт только
  // один юнит — остальные заблокированы, страница сама скроллит к нему.
  const focusUnitMatch = LEARN_ONLY_UNIT[activeCourseId];
  const focusUnit = focusUnitMatch ? unitsWithFormattedLessons.find((u) => u.title.includes(focusUnitMatch)) : undefined;
  const isForcedLocked = (unitId: number) => !!focusUnit && unitId !== focusUnit.id;
  const unitUnlocked = (u: { id: number; isUnlocked: boolean }) => (focusUnit ? u.id === focusUnit.id : u.isUnlocked);
  const focusScrollLessonId = focusUnit
    ? (focusUnit.lessons?.find((l: { id: number }) => l.id === lastTouchedLessonId)?.id ?? focusUnit.lessons?.[0]?.id ?? null)
    : null;

  // /learn?task=N (из плитки заданий на карте тренажёра) — раскрыть раздел этого задания ЕГЭ.
  const taskNum = Number(searchParams?.task) || null
  const taskUnit = taskNum && !focusUnit
    ? unitsWithFormattedLessons.find((u) => unitNum(u.title) === taskNum && unitUnlocked(u))
    : undefined
  // Темы тренажёра — «каркас» для каждого задания ЕГЭ (кнопки в разделе и медали над плитками).
  const levelCase = await getPendingLevelCase(userId)
  const trainerKeys = activeCourse.title.includes('ЕГЭ Математика') ? await getTrainerKeysByTask(userId) : {}
  // Ангар («Мой путь») — только у ЕГЭ Математики: плитка справа от карточки уровня.
  const [hangarItems, hangarLayout, catSboxDone, catStatus] = activeCourse.title.includes('ЕГЭ Математика')
    ? await Promise.all([getEgeMap(userId, 'math_profile').then((m) => getHangarItems(userId, m, trainerKeys)), getHangarLayout(), hasAchievement(userId, 'schrodinger'), getCatStatus(userId)])
    : [null, null, false, null]
  // Три экрана задачника ЕГЭ Математики: раздел (?task=N), ангар (?hangar=1 / ?unveil=N) и стартовая страница с карточками заданий
  const topicGroups = hangarItems && !taskNum && !searchParams?.hangar && !searchParams?.unveil ? await getTrainerTopics(userId, activeCourseId).catch(() => []) : []
  const onSectionScreen = !!hangarItems && !!taskNum && hangarItems.some((h) => taskOfSlot(h.num) === taskNum)
  const onHangarScreen = !!hangarItems && !onSectionScreen && !!(searchParams?.hangar || searchParams?.unveil)
  const onHomeScreen = !!hangarItems && !onSectionScreen && !onHangarScreen
  const catMood: CatMood = !catStatus ? 'none' : catAlertOf(catStatus) === 'raid' ? 'raid' : catAlertOf(catStatus) === 'hungry' ? 'hungry' : userProgress.catStage === 1 ? 'meow' : catStatus.hasCat ? 'happy' : 'none'
  const continueTask = (() => {
    if (!lastTouchedLessonId) return null
    const u = unitsWithFormattedLessons.find((x) => x.lessons?.some((l: { id: number }) => l.id === lastTouchedLessonId))
    const n = u ? unitNum(u.title) : null
    return n ? { href: `/learn?task=${n}`, label: `Продолжить: №${n}`, sub: EGE_TASK_SHORT[n] } : null
  })()

  // Раскрыт только один раздел: по умолчанию — где решали последним, иначе первый открытый непройденный.
  const defaultOpenUnitId: number | null =
    taskUnit?.id
    ?? focusUnit?.id
    ?? unitsWithFormattedLessons.find((u) => u.lessons?.some((l: { id: number }) => l.id === lastTouchedLessonId))?.id
    ?? unitsWithFormattedLessons.find((u) => unitUnlocked(u) && !u.isCompleted)?.id
    ?? unitsWithFormattedLessons[0]?.id
    ?? null;

  const renderUnit = (unit: (typeof unitsWithFormattedLessons)[number], index: number, showTrainerChips = true) => (
    <Unit
      id={unit.id}
      unitIndex={index}
      order={unit.order}
      description={unit.description}
      title={unit.title}
      lessons={unit.lessons}
      activeLesson={undefined}
      lessonStat={lessonStat}
      percentageDone={0}
      imgSrc={unit.imageSrc}
      RecomNumChallengesToday={recommendedToday}
      bgSvgSrc={bgSvgSrc[index]}
      missedCIds={teacherMissedCIds}
      dailyMissedCIds={dailyMissedCIds}
      homeworkStatusMap={homeworkStatusMap}
      isUnlocked={unitUnlocked(unit)}
      isCompleted={isForcedLocked(unit.id) ? false : unit.isCompleted}
      unitProgressPercent={unit.percent}
      needMoreLessons={unit.needMoreLessons}
      isNextUnitUnlocked={unit.isNextUnitUnlocked}
      isAdmin={isAdmin}
      lastTouchedLessonId={continueLessonId}
      belowBanner={(() => { const n = unitNum(unit.title); return showTrainerChips && n && trainerKeys[n] ? <TrainerKeyChips num={n} keys={trainerKeys[n]} accent={getUnitButtonColor(index)} /> : null })()}
    />
  )

  return (
    <LearnWrapper courseId={activeCourseId}>
      <Suspense fallback={null}>
        {/* ЕГЭ Математика (ангар): экраны ангара и раздела открываются с самого верха */}
        {hangarItems ? null : taskUnit
          ? <ScrollToLesson lessonId={taskUnit.lessons?.[0]?.id ?? null} always />
          : focusUnit
          ? <ScrollToLesson lessonId={focusScrollLessonId} always />
          : <ScrollToLesson lessonId={continueLessonId} />}
      </Suspense>
      <div className='flex flex-row-reverse gap-[48px] px-6'>
        {/* экран ангара: правой колонки нет — ангар на всю ширину (серия и Сетометр в углу ангара) */}
        {!onHangarScreen && <StickyWrapper>
          <UserProgress
            activeCourse={activeCourse}
            hearts={currentHearts}
            points={currentPoints}
            gems={currentGems}
            xp={currentXp}
            ggStickers={userProgress.ggStickers}
            hasActiveSubscription={false}
          />

          <HomeworkList
            activeHomework={activeHomework}
            expiredHomework={expiredHomework}
            completedHomework={completedHomework}
          />

          {ballometer ? <BallometerCard d={ballometer} /> : (
            <Promo
              YourDaysLate={daysLate}
              formattedDate={formattedFinishDate}
            />
          )}
          
          {/* «Домашнее задание» — только если ДЗ на сегодня выдано */}
          {hwAssigned > 0 && (
            <Quests 
              points={currentPoints} 
              hwList={hwList}
              isCompleted={isHwCompleted}
            />
          )}
        </StickyWrapper>}

        <FeedWrapper>
          {/* Шапка как на /trainer: кнопка с разделом, который сейчас на экране, по нажатию — меню разделов */}
          {/* на экране ангара полоска сета лежит поверх картинки ангара (иначе пульт ангара не влезает в экран телефона) */}
          <Header title={`Задачник ${activeCourse.title}`} setBar={onHangarScreen ? null : setBar} />
                {egeRuler && !onHangarScreen && !onHomeScreen && <EgeRuler data={{ ...egeRuler, currentTaskNum: taskNum }} />}
                {/* Сетометр у правого края над линейкой; на экране ангара линейки нет — там значок в углу ангара */}
                {ballometer && !onHangarScreen && !onHomeScreen && <BallometerSide d={ballometer} />}
          {/* Ангар: разделы — это задания ЕГЭ, переход между ними по /learn?task=N */}
          {hangarItems ? <LearnUnitNav
            navigate
            selectedUnitId={onSectionScreen ? unitsWithFormattedLessons.find((u) => unitNum(u.title) === taskNum)?.id ?? null : null}
            home={{ title: `Задачник ${activeCourse.title}`, label: 'Все задания', href: '/learn' }}
            units={unitsWithFormattedLessons.flatMap((unit, index) => {
              const n = unitNum(unit.title)
              if (!n || !hangarItems.some((h) => taskOfSlot(h.num) === n)) return []
              if (unitsWithFormattedLessons.findIndex((u) => unitNum(u.title) === n) !== index) return [] // второй юнит раздела (домашка) — без своего пункта
              const stats = unitChallengeStats.get(unit.id)
              const percent = stats && stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
              return [{ id: unit.id, title: unit.title, unitIndex: index, percent, isUnlocked: true, isCompleted: percent === 100, section: egeSectionOf(activeCourse.title, unit.title), href: `/learn?task=${n}` }]
            })}
          /> : <LearnUnitNav
            units={unitsWithFormattedLessons.map((unit, index) => {
              const stats = unitChallengeStats.get(unit.id);
              return {
                id: unit.id,
                title: unit.title,
                unitIndex: index,
                percent: stats && stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
                isUnlocked: unitUnlocked(unit),
                isCompleted: isForcedLocked(unit.id) ? false : unit.isCompleted,
                section: egeSectionOf(activeCourse.title, unit.title),
              };
            })}
          />}

          <div className='mt-2 lg:mt-5'>
            {hangarItems ? (() => {
              // ЕГЭ Математика: ангар — карта задачника. Без ?task — экран ангара, с ?task=N — экран раздела N.
              const item = taskNum ? hangarItems.find((h) => taskOfSlot(h.num) === taskNum) : null
              if (!item && onHomeScreen) return (
                <>
                  <EgeHome items={hangarItems} mood={catMood} cont={continueTask} topicGroups={topicGroups}
                    top={<div className='flex flex-wrap items-center gap-2'><StreakChip streak={currentStreak} hasExtendedToday={hasExtendedStreakToday} freezes={userProgress.streakFreezes} />{ballometer && <BallometerChip d={ballometer} className='h-8 bg-[#151F23]/90' />}</div>} />
                  <div className={levelCase ? 'mt-4' : undefined}>
                    <LevelCard xp={currentXp} lvlLottieCount={getLvlLottieCount()} levelCase={levelCase} onlyWhenCase />
                  </div>
                </>
              )
              if (!item) return (
                <>
                  <HangarInline openNum={Number(searchParams?.unveil) || null} items={hangarItems} layout={hangarLayout} catStage={userProgress.catStage} catFridgeFixed={userProgress.catFridgeFixed} catName={userProgress.catName} catSboxDone={catSboxDone} miceEvent={catStatus?.event ?? null} catFedAt={catStatus?.fedAt ?? null} catFood={{ milk: userProgress.catMilk, sausage: userProgress.catSausage, sourcream: userProgress.catSourcream, fish: userProgress.catFish, fedDate: userProgress.catFedDate, streak: userProgress.catFeedStreak, fat: userProgress.catFat }}
                    cornerTop={setBar ? <SetBar data={setBar} backdropZ={1240} /> : undefined}
                    cornerRight={<div className='flex flex-col items-start gap-1.5'><Link href='/learn' className='rounded-xl border-2 border-b-4 border-[#2A363C] bg-[#151F23]/90 px-3 py-1 text-sm font-black text-[#E6EDF1] shadow-lg active:border-b-2'>Все задания</Link><StreakChip streak={currentStreak} hasExtendedToday={hasExtendedStreakToday} freezes={userProgress.streakFreezes} />{ballometer && <BallometerChip d={ballometer} className='h-8 bg-[#151F23]/90 shadow-lg' />}</div>} />
                  {ballometer && <BallometerHello d={ballometer} />}
                  <div className={levelCase ? 'mt-4' : undefined}>
                    <LevelCard xp={currentXp} lvlLottieCount={getLvlLottieCount()} levelCase={levelCase} onlyWhenCase />
                  </div>
                </>
              )
              const idx = unitsWithFormattedLessons.findIndex((u) => unitNum(u.title) === taskOfSlot(item.num))
              const unit = idx >= 0 ? unitsWithFormattedLessons[idx] : null
              const locked = !!item.locked && !isAdmin
              return (
                <>
                  <LearnSectionHeader num={taskOfSlot(item.num)} title={item.title} art={<SectionBannerArt title={item.title} egeTasks={[taskOfSlot(item.num)]} />} tasks={item.tasks} trainers={item.trainers ?? []} fixed={item.state === 'fixed'} accent={getUnitButtonColor(Math.max(idx, 0)).button} accentBottom={getUnitButtonColor(Math.max(idx, 0)).bottom} />
                  {/* Тренажёры — первые кружки дорожки; уроки ниже заперты, пока ни одна тема не начата */}
                  {/* Тренажёры отсюда убраны (2026-12-28): теория открывается кнопкой «Теория» на главной. Остаётся только вход для закрытого раздела. */}
                  {locked && trainerKeys[taskOfSlot(item.num)]?.length > 0 && (() => {
                    const ks = trainerKeys[taskOfSlot(item.num)]; const k = ks.find((x) => x.percent < 50) ?? ks[0]
                    return <Link href={`/t-lesson/${k.nextLessonId}?back=${taskOfSlot(item.num)}`} className='mx-auto mt-5 block w-fit rounded-xl border-b-4 px-4 py-2 text-sm font-black text-[#10181C] active:border-b-0' style={{ background: '#78C93C', borderBottomColor: '#60A12F' }}>Начни с теории</Link>
                  })()}
                  {unit ? (
                    <>
                      {locked && item.canUnveil && (
                        <Link href={`/learn?unveil=${item.num}`} className='mx-auto mt-5 block w-fit rounded-xl border-b-4 px-4 py-2 text-sm font-black text-[#3A2A08] active:border-b-0' style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', borderBottomColor: '#B8862E' }}>Снять брезент в ангаре</Link>
                      )}
                      {locked && !item.canUnveil && <p className='mt-5 flex items-center justify-center gap-1.5 text-xs font-black text-[#C9D3D9]'><Lock className='h-3.5 w-3.5' />Задачи откроются после тренажёра</p>}
                      {/* Баннер раздела (data-unit-banner) здесь дублирует шапку с предметом — прячем (unit.tsx не трогаем). */}
                      <div aria-hidden={locked} className={`mt-4 [&_[data-unit-banner]]:hidden ${locked ? 'pointer-events-none opacity-35' : ''}`}>{renderUnit(unit, idx, false)}</div>
                      {/* Соседние юниты того же задания (например «19. Домашка…») — отдельными блоками под основным */}
                      {unitsWithFormattedLessons.map((u2, i2) => (i2 !== idx && unitNum(u2.title) === taskOfSlot(item.num)) ? (
                        <div key={u2.id} aria-hidden={locked} className={`mt-6 [&_[data-unit-banner]]:hidden ${locked ? 'pointer-events-none opacity-35' : ''}`}>
                          <p className='mb-2 text-center text-sm font-black uppercase tracking-wide text-[#9AA7B0]'>{u2.title.replace(/^\d+\.\s*/, '')}</p>
                          {renderUnit(u2, i2, false)}
                        </div>
                      ) : null)}
                    </>
                  ) : (
                    <p className='mt-4 text-center text-sm font-bold text-[#9AA7B0]'>Задачи к этому заданию скоро появятся</p>
                  )}
                </>
              )
            })() : (
            <>
            <StreakRiskBanner streak={currentStreak} hasExtendedToday={hasExtendedStreakToday} freezes={userProgress.streakFreezes} gems={userProgress.gems} />

            {/* Уровень — в шапке; карточка уровня только если ждёт кейс за уровень, чтобы его можно было открыть */}
            <div className={levelCase ? 'mb-4' : undefined}>
              <LevelCard xp={currentXp} lvlLottieCount={getLvlLottieCount()} levelCase={levelCase} onlyWhenCase />
            </div>

            {/* Другие курсы — шкала разделов */}
            <CourseProgressStrip
              defaultOpenId={defaultOpenUnitId}
              trainerKeys={trainerKeys}
              units={unitsWithFormattedLessons.map((unit, index) => {
                const stats = unitChallengeStats.get(unit.id);
                const percent = stats && stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
                return {
                  id: unit.id,
                  title: unit.title,
                  order: unit.order,
                  unitIndex: index,
                  percent,
                  isUnlocked: unitUnlocked(unit),
                  isCompleted: isForcedLocked(unit.id) ? false : unit.isCompleted,
                  section: egeSectionOf(activeCourse.title, unit.title),
                };
              })}
            />

            {unitsWithFormattedLessons.map((unit, index) => {
              // ЕГЭ Математика: разделитель «Часть 1 / Часть 2 / Дополнительно» по номеру задания в названии юнита
              const section = egeSectionOf(activeCourse.title, unit.title)
              const prevSection = index > 0 ? egeSectionOf(activeCourse.title, unitsWithFormattedLessons[index - 1].title) : null
              return (
              <div key={unit.id} className='mb-3' data-learn-unit-id={unit.id} data-learn-task-num={unitNum(unit.title) ?? undefined}>
                {section && section !== 'part1' && section !== prevSection && <EgeSectionHeader section={section} pro={section === 'part2' && !hasProFor(userProgress)} />}
                <LearnUnitFold
                  id={unit.id}
                  title={unit.title}
                  unitIndex={index}
                  percent={(() => { const st = unitChallengeStats.get(unit.id); return st && st.total > 0 ? Math.round((st.completed / st.total) * 100) : 0 })()}
                  isUnlocked={unitUnlocked(unit)}
                  isCompleted={isForcedLocked(unit.id) ? false : unit.isCompleted}
                  defaultOpenId={defaultOpenUnitId}
                  trainers={(() => { const n = unitNum(unit.title); const ks = n ? trainerKeys[n] : undefined; return ks?.length ? { done: ks.reduce((s, k) => s + k.doneLessons, 0), total: ks.reduce((s, k) => s + k.totalLessons, 0) } : null })()}
                >
                {renderUnit(unit, index)}
                </LearnUnitFold>
              </div>
              )
            })}
            </>
            )}
          </div>
        </FeedWrapper>
      </div>
    </LearnWrapper>
  );
};

const SECTION_COPY: Record<EgeSection, { title: string; sub: string; color: string }> = {
  part1: { title: 'Часть 1 · краткий ответ', sub: 'Задания 1–12, по 1 баллу. Ответ — число.', color: '#53ADEF' },
  part2: { title: 'Часть 2 · развёрнутый ответ', sub: 'Задания 13–19, от 2 до 4 баллов. Здесь тренируем ответ — на экзамене нужно записать полное решение.', color: '#C385F7' },
  extra: { title: 'Дополнительно', sub: 'Темы, которые нужны для решения других заданий.', color: '#9AA7B0' },
}

const EgeSectionHeader = ({ section, pro }: { section: EgeSection; pro?: boolean }) => {
  const c = SECTION_COPY[section]
  return (
    <div className='mb-6 mt-2 rounded-2xl border-2 px-4 py-3' style={{ borderColor: `${c.color}66`, backgroundColor: `${c.color}14` }}>
      <div className='flex items-center justify-between gap-2'>
        <p className='text-lg font-black' style={{ color: c.color }}>{c.title}</p>
        {pro && <Link href='/pro?from=learn'><ProBadge /></Link>}
      </div>
      <p className='text-xs font-bold text-[#9AA7B0]'>{c.sub}</p>
    </div>
  )
}

export default LearnPage;


