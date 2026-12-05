'use server'

import { and, eq, gte, lte, sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userProgress } from '@/db/schema'
import { auth } from '@/lib/server-auth'
import { LIFE_PACKS, MAX_LIVES } from '@/lib/lives'
import { refillDailyLives } from '@/lib/livesRefill'

export type LivesState = { hearts: number; gems: number }

export async function getLives(): Promise<LivesState | null> {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) return null
    await refillDailyLives(userId)
    const up = await db.query.userProgress.findFirst({ where: eq(userProgress.userId, userId), columns: { hearts: true, gems: true } })
    return up ?? null
}

// Купить жизни за гемы — одним атомарным UPDATE: не хватает гемов или пачка не влезает до максимума — ничего не меняется.
export async function buyLives(lives: number): Promise<{ ok: boolean; state: LivesState | null }> {
    const session = await auth()
    const userId = session?.user?.id
    const pack = LIFE_PACKS.find((p) => p.lives === lives)
    if (!userId || !pack) return { ok: false, state: null }
    await refillDailyLives(userId)
    const r = await db.update(userProgress)
        .set({ hearts: sql`${userProgress.hearts} + ${pack.lives}`, gems: sql`${userProgress.gems} - ${pack.price}` })
        .where(and(eq(userProgress.userId, userId), gte(userProgress.gems, pack.price), lte(userProgress.hearts, MAX_LIVES - pack.lives)))
        .returning({ hearts: userProgress.hearts, gems: userProgress.gems })
    if (r.length) return { ok: true, state: r[0] }
    return { ok: false, state: await getLives() }
}
