// lib/trophyServer.ts — серверная часть трофеев: состояние для страницы /trophies и рост после урока.

import 'server-only'
import { and, eq, gte, sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { t_lessonProgress, userAvatarItems, userDailyStats, userProgress } from '@/db/schema'
import { outfitUrl, parseOutfitUrl } from '@/lib/wardrobe'
import { stageOf, trophyById, type TrophyState } from '@/lib/trophies'

export const mskToday = sql`(now() AT TIME ZONE 'Europe/Moscow')::date`

// был ли сегодня урок тренажёра или хотя бы одна верная задача задачника
export const studiedToday = async (userId: string): Promise<boolean> => {
    const lesson = await db.select({ id: t_lessonProgress.id }).from(t_lessonProgress)
        .where(and(eq(t_lessonProgress.userId, userId), sql`${t_lessonProgress.trainingPts} > 0`,
            sql`((${t_lessonProgress.dateDone} AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Moscow')::date = ${mskToday}`))
        .limit(1)
    if (lesson.length) return true
    const today = new Date()
    today.setHours(0, 0, 0, 0) // так же, как пишет actions/challenge-progress.ts
    const tasks = await db.select({ id: userDailyStats.id }).from(userDailyStats)
        .where(and(eq(userDailyStats.userId, userId), gte(userDailyStats.date, today), sql`${userDailyStats.challengesRight} > 0`))
        .limit(1)
    return tasks.length > 0
}

export const getTrophyState = async (userId: string): Promise<TrophyState> => {
    const items = await db.select({ item: userAvatarItems.item, growth: userAvatarItems.growth }).from(userAvatarItems).where(eq(userAvatarItems.userId, userId))
    const [me] = await db.select({ done: sql<boolean>`coalesce(${userProgress.trophyHarvestDate} >= ${mskToday}, false)` })
        .from(userProgress).where(eq(userProgress.userId, userId))
    const keys = await db.execute(sql`SELECT source_ref FROM case_keys WHERE user_id = ${userId} AND source = 'shelf' AND used_at IS NOT NULL`)
    return {
        growth: Object.fromEntries(items.filter((x) => trophyById(x.item)).map((x) => [x.item, x.growth])),
        harvestedToday: !!me?.done,
        lessonToday: await studiedToday(userId),
        opened: (keys as unknown as { source_ref: string }[]).map((k) => Number(k.source_ref)),
    }
}

// Урок тренажёра растит трофей, который стоит рядом с гусём; на новой ступени аватарка перерисовывается.
export const growWornTrophy = async (userId: string): Promise<void> => {
    const [me] = await db.select({ src: userProgress.userImageSrc }).from(userProgress).where(eq(userProgress.userId, userId))
    const look = me ? parseOutfitUrl(me.src) : null
    const trophy = trophyById(look?.outfit.extra)
    if (!look || !trophy) return
    const [row] = await db.update(userAvatarItems).set({ growth: sql`${userAvatarItems.growth} + 1` })
        .where(and(eq(userAvatarItems.userId, userId), eq(userAvatarItems.item, trophy.id)))
        .returning({ growth: userAvatarItems.growth })
    if (row && stageOf(row.growth) !== stageOf(row.growth - 1))
        await db.update(userProgress).set({ userImageSrc: outfitUrl(look.bg, look.outfit, stageOf(row.growth)) }).where(eq(userProgress.userId, userId))
}
