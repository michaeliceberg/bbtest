// lib/guestLessons.ts
//
// Какие уроки тренажёра гость может пройти без регистрации.
// С 2026-12-03: без подписи в ссылке — только бесплатные и пробные уроки (lib/pro.ts: первый урок
// юнита, пробные треки, EXTRA_PUBLIC_LESSONS). Платный пошаговый разбор гость открывает лишь по
// ссылке с подписью ?k= — её получают только ученики с PRO (lib/lessonShareKey.ts).
import { PUBLIC_TRIAL_T_LESSON_IDS } from '@/lib/trialTracks'
import { isStepByStepLesson } from '@/lib/trainerStageFlags'
import { HIDDEN_T_COURSE_IDS } from '@/lib/trainer-topic'
import { PRO_PAYWALL_ENABLED, isTLessonFree } from '@/lib/pro'

type LessonShape = { id: number; t_challenges: { type: string }[]; t_unit: { t_courseId: number; t_lessons: { id: number }[] } }

// Урок вообще из тех, что можно открыть гостю (бесплатно или по подписанной ссылке):
// пробные уроки треков и любой пошаговый разбор (*WALK) видимых курсов тренажёра.
export const isShareableLesson = (lesson: LessonShape | null | undefined): boolean => {
	if (!lesson) return false
	if (PUBLIC_TRIAL_T_LESSON_IDS.includes(lesson.id)) return true
	return isStepByStepLesson(lesson.t_challenges.map((c) => c.type)) && !HIDDEN_T_COURSE_IDS.includes(lesson.t_unit.t_courseId)
}

// Открыт гостю по обычной ссылке, без подписи. t_unit.t_lessons приходят отсортированными по order.
export const isFreeGuestLesson = (lesson: LessonShape | null | undefined): boolean => {
	if (!lesson || !isShareableLesson(lesson)) return false
	if (!PRO_PAYWALL_ENABLED || PUBLIC_TRIAL_T_LESSON_IDS.includes(lesson.id)) return true
	return isTLessonFree(lesson.id, lesson.t_unit.t_lessons[0]?.id === lesson.id)
}
