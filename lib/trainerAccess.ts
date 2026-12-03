// lib/trainerAccess.ts — серверная проверка: урок тренажёра существует и открыт этому ученику.
// Правило то же, что на странице урока (app/t-lesson/[t_lessonId]/page.tsx, lib/pro.ts).
import 'server-only'
import { eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { t_lessons, userProgress } from '@/db/schema'
import { hasProFor, isTLessonFree } from '@/lib/pro'
import { PRO_GRACE_HOURS } from '@/lib/trainerLimits'

export async function getAccessibleTLesson(userId: string, tLessonId: number) {
	if (!Number.isInteger(tLessonId) || tLessonId <= 0 || tLessonId > 2147483647) return null
	const lesson = await db.query.t_lessons.findFirst({
		where: eq(t_lessons.id, tLessonId),
		with: { t_unit: { with: { t_course: true, t_lessons: { columns: { id: true }, orderBy: (l, { asc }) => [asc(l.order)] } } } },
	})
	if (!lesson) return null
	if (isTLessonFree(tLessonId, lesson.t_unit.t_lessons[0]?.id === tLessonId)) return lesson
	const up = await db.query.userProgress.findFirst({
		where: eq(userProgress.userId, userId),
		columns: { isAdmin: true, proUntil: true },
	})
	const proUntil = up?.proUntil ? new Date(up.proUntil.getTime() + PRO_GRACE_HOURS * 3600_000) : null
	return hasProFor(up && { isAdmin: up.isAdmin, proUntil }) ? lesson : null
}
