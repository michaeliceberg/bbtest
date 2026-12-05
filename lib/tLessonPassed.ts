import 'server-only'
import { sql, type SQL } from 'drizzle-orm'
import { STEP_BY_STEP_CHALLENGE_TYPES } from '@/lib/trainerStageFlags'

// «Урок тренажёра пройден» в SQL — то же правило, что на карте (markFinishedWalks + GetTLessonStat в usefulFunctions.ts):
// верных ответов ≥ 50%, а пошаговый разбор пройден, как только пройден до конца (training_pts > 0).

/** Урок состоит из пошагового разбора. lessonId — колонка внешнего запроса. */
export const isWalkTLessonSql = (lessonId: SQL): SQL => sql`EXISTS (SELECT 1 FROM t_challenges wc WHERE wc.lesson_id = ${lessonId}
    AND wc.type::text IN (${sql.join(Array.from(STEP_BY_STEP_CHALLENGE_TYPES).map((t) => sql`${t}`), sql`, `)}))`

/** true / false: пройден ли урок учеником. lessonId — колонка внешнего запроса. */
export const tLessonPassedSql = (userId: string, lessonId: SQL): SQL => sql`COALESCE((
    SELECT (sum(p.done_right) > 0 AND sum(p.done_right)::float / nullif(sum(p.done_right + p.done_wrong), 0) >= 0.5)
        OR (bool_or(p.training_pts > 0) AND ${isWalkTLessonSql(lessonId)})
    FROM t_lesson_progress p WHERE p.t_lesson_id = ${lessonId} AND p.user_id = ${userId}), false)`
