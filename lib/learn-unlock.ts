// lib/learn-unlock.ts
//
// Задачник закрыт, пока ученик не прошёл любые 3 разных урока тренажёра (с 2026-12-01; раньше —
// три вводных разбора предмета из lib/trialTracks.ts). Урок считается пройденным, если есть запись
// t_lesson_progress с trainingPts > 0 (тот же признак, что для XP/ачивок). Админы видят задачник всегда.
// После открытия один раз показывается экран components/learn-unlock-celebration.tsx.

import 'server-only'
import { and, eq, gt, inArray } from 'drizzle-orm'
import db from '@/db/drizzle'
import { t_lessonProgress } from '@/db/schema'
import { ALL_TRACK_LESSONS, TRIAL_SUBJECTS, TRIAL_TRACKS, type TrialSubject } from '@/lib/trialTracks'


// Предмет задачника по названию курса: «…Математика…» → математика, остальное — физика.
export const learnSubjectOf = (courseTitle: string | null | undefined): TrialSubject =>
    /матем/i.test(courseTitle ?? '') ? 'math' : 'physics'

export const LEARN_UNLOCK_LESSONS = 3

// Сколько ещё уроков до задачника (для подписи в сайдбаре: «Выполни ещё 3 любых урока»)
export async function learnLessonsLeft(userId: string): Promise<number> {
    const rows = await db
        .selectDistinct({ id: t_lessonProgress.t_lessonId })
        .from(t_lessonProgress)
        .where(and(eq(t_lessonProgress.userId, userId), gt(t_lessonProgress.trainingPts, 0)))
        .limit(LEARN_UNLOCK_LESSONS)
    return Math.max(0, LEARN_UNLOCK_LESSONS - rows.length)
}

export async function isLearnUnlocked(userId: string, isAdmin: boolean, _courseTitle?: string | null): Promise<boolean> {
    if (isAdmin) return true
    const rows = await db
        .selectDistinct({ id: t_lessonProgress.t_lessonId })
        .from(t_lessonProgress)
        .where(and(eq(t_lessonProgress.userId, userId), gt(t_lessonProgress.trainingPts, 0)))
        .limit(LEARN_UNLOCK_LESSONS)
    return rows.length >= LEARN_UNLOCK_LESSONS
}

// Реферальная пицца (2026-10-02): трек физики (485/484/491) ИЛИ математики
// (490/488/489), см. lib/trialTracks.ts. Возвращает минимум недопройденных
// уроков по трекам (0 — какой-то трек пройден целиком).
export async function referralLessonsLeft(userId: string): Promise<number> {
    const rows = await db
        .selectDistinct({ id: t_lessonProgress.t_lessonId })
        .from(t_lessonProgress)
        .where(and(
            eq(t_lessonProgress.userId, userId),
            inArray(t_lessonProgress.t_lessonId, ALL_TRACK_LESSONS),
            gt(t_lessonProgress.trainingPts, 0),
        ))
    const done = new Set(rows.map((r) => r.id))
    return Math.min(...TRIAL_SUBJECTS.map((s) => TRIAL_TRACKS[s].lessons.filter((id) => !done.has(id)).length))
}
