import 'server-only'

// Монеты за звёзды разбора. Только при первом прохождении урока, каждая звезда — один раз
// (таблица walk_star_coins, создана прямым SQL 2026-12-05).

import { eq, sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userProgress, walkStarCoins } from '@/db/schema'
import { WALK_STAR_COINS, WALK_STARS } from '@/lib/walkStars'
import { isStepByStepLesson } from '@/lib/trainerStageFlags'

type Row = Record<string, unknown>

// Накрутка: звёзды сообщает браузер, поэтому берём их не чаще раза в MIN_GAP_SEC и не больше DAY_CAP в сутки.
const MIN_GAP_SEC = 10
const DAY_CAP = 45

const isWalkLesson = async (lessonId: number) => {
    const rows = (await db.execute(sql`SELECT type FROM t_challenges WHERE lesson_id = ${lessonId}`)) as unknown as Row[]
    return isStepByStepLesson(rows.map((r) => String(r.type)))
}

/** Начислить ещё не взятые звёзды урока до upTo включительно; вернуть, сколько монет добавлено. */
export async function grantWalkStars(userId: string, lessonId: number, upTo: number, limited: boolean): Promise<number> {
    const top = Math.min(WALK_STARS.length, Math.max(0, Math.floor(upTo) || 0))
    if (!top || !(await isWalkLesson(lessonId))) return 0
    return db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${'walk-star:' + userId}))`)
        if (limited) {
            const [u] = (await tx.execute(sql`
                SELECT count(*)::int AS day, count(*) FILTER (WHERE created_at > now() - make_interval(secs => ${MIN_GAP_SEC}))::int AS recent
                FROM walk_star_coins WHERE user_id = ${userId} AND created_at > now() - interval '24 hours'`)) as unknown as Row[]
            if (Number(u.recent) > 0 || Number(u.day) >= DAY_CAP) return 0
        }
        const added = await tx.insert(walkStarCoins)
            .values(Array.from({ length: top }, (_, i) => ({ userId, tLessonId: lessonId, star: i + 1 })))
            .onConflictDoNothing()
            .returning({ star: walkStarCoins.star })
        const coins = added.length * WALK_STAR_COINS
        if (coins) await tx.update(userProgress).set({ points: sql`${userProgress.points} + ${coins}` }).where(eq(userProgress.userId, userId))
        return coins
    })
}
