// actions/trophies.ts — урожай с трофея и кейсы за полку (страница /trophies).

'use server'

import { and, eq, isNull, lt, or, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import db from '@/db/drizzle'
import { userAvatarItems, userProgress } from '@/db/schema'
import { auth } from '@/lib/auth'
import { parseOutfitUrl } from '@/lib/wardrobe'
import { SHELF_MILESTONES, rollHarvest, stageOf, trophyById } from '@/lib/trophies'
import { mskToday, studiedToday } from '@/lib/trophyServer'

const requireUser = async () => {
    const session = await auth()
    if (!session?.user?.id) throw new Error('Вы не авторизованы!')
    return session.user.id
}

export type HarvestResult = { success: boolean; error?: string; coins?: number; points?: number }

export const harvestTrophy = async (): Promise<HarvestResult> => {
    const userId = await requireUser()
    const [me] = await db.select({ src: userProgress.userImageSrc }).from(userProgress).where(eq(userProgress.userId, userId))
    const trophy = trophyById(me ? parseOutfitUrl(me.src)?.outfit.extra : undefined)
    if (!trophy) return { success: false, error: 'Поставь трофей рядом с гусём' }
    const [own] = await db.select({ growth: userAvatarItems.growth }).from(userAvatarItems)
        .where(and(eq(userAvatarItems.userId, userId), eq(userAvatarItems.item, trophy.id)))
    if (!own) return { success: false, error: 'Этот трофей ещё не твой' }
    if (!(await studiedToday(userId))) return { success: false, error: 'Сначала урок, потом урожай' }
    const coins = rollHarvest(stageOf(own.growth))
    // одно обновление с проверкой дня: двойное нажатие второй раз монет не даст
    const [paid] = await db.update(userProgress)
        .set({ points: sql`${userProgress.points} + ${coins}`, trophyHarvestDate: mskToday })
        .where(and(eq(userProgress.userId, userId), or(isNull(userProgress.trophyHarvestDate), lt(userProgress.trophyHarvestDate, mskToday))))
        .returning({ points: userProgress.points })
    if (!paid) return { success: false, error: 'Сегодня уже собрано' }
    revalidatePath('/trophies')
    return { success: true, coins, points: paid.points }
}

// Ключ от кейса за веху полки: один на веху. Неоткрытый ключ отдаётся повторно, открытый второй раз не выдаётся.
export const claimShelfCase = async (milestone: number): Promise<{ success: boolean; error?: string; keyId?: number }> => {
    const userId = await requireUser()
    if (!SHELF_MILESTONES.includes(milestone)) return { success: false, error: 'Такой награды нет' }
    const items = await db.select({ item: userAvatarItems.item }).from(userAvatarItems).where(eq(userAvatarItems.userId, userId))
    if (items.filter((x) => trophyById(x.item)).length < milestone) return { success: false, error: 'Трофеев пока не хватает' }
    return db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${'shelf:' + userId}))`)
        const found = (await tx.execute(sql`SELECT id, used_at FROM case_keys WHERE user_id = ${userId} AND source = 'shelf' AND source_ref = ${String(milestone)}`)) as unknown as { id: number; used_at: string | null }[]
        if (found[0]) return found[0].used_at ? { success: false, error: 'Этот кейс уже открыт' } : { success: true, keyId: Number(found[0].id) }
        const made = (await tx.execute(sql`INSERT INTO case_keys (user_id, tier, source, source_ref) VALUES (${userId}, 'rare', 'shelf', ${String(milestone)}) RETURNING id`)) as unknown as { id: number }[]
        return { success: true, keyId: Number(made[0].id) }
    })
}
