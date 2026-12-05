'use server'

// actions/walk-stars.ts — монеты за звезду, зажжённую по ходу пошагового разбора (lib/walkStarsServer.ts).

import { sql } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import db from '@/db/drizzle'
import { getAccessibleTLesson } from '@/lib/trainerAccess'
import { grantWalkStars } from '@/lib/walkStarsServer'

export async function claimWalkStars(lessonId: number, upTo: number): Promise<{ coins: number }> {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId || !Number.isInteger(lessonId) || !(await getAccessibleTLesson(userId, lessonId))) return { coins: 0 }
    const passed = (await db.execute(sql`
        SELECT 1 FROM t_lesson_progress WHERE user_id = ${userId} AND t_lesson_id = ${lessonId} AND training_pts > 0 LIMIT 1`)) as unknown as unknown[]
    if (passed.length) return { coins: 0 }
    return { coins: await grantWalkStars(userId, lessonId, upTo, true) }
}
