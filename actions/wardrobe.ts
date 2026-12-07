// actions/wardrobe.ts — покупка вещей гуся и переодевание (страница /wardrobe).

'use server'

import { and, eq, gte, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import db from '@/db/drizzle'
import { userAvatarItems, userProgress } from '@/db/schema'
import { auth } from '@/lib/auth'
import { unlockAchievements } from '@/lib/achievements'
import { awardWardrobe, getOwnedItems } from '@/lib/wardrobeServer'
import { BROKE_BELOW } from '@/lib/wardrobeAchievements'
import { bgItemId, outfitUrl, wardrobeItem, type Outfit, type WornSlot } from '@/lib/wardrobe'
import { backdropByKey } from '@/lib/avatar-backdrops'
import { stageOf, trophyById } from '@/lib/trophies'

const requireUser = async () => {
    const session = await auth()
    if (!session?.user?.id) throw new Error('Вы не авторизованы!')
    return session.user.id
}

export type BuyResult = { success: boolean; error?: string; points?: number; gems?: number }

export const buyAvatarItem = async (id: string): Promise<BuyResult> => {
    const userId = await requireUser()
    const item = wardrobeItem(id)
    if (!item || item.price === 'case' || item.price === 'free' || item.price === 'pizza' || 'level' in item.price) return { success: false, error: 'Эту вещь не купить' }
    const coins = 'coins' in item.price ? item.price.coins : 0
    const gems = 'gems' in item.price ? item.price.gems : 0
    const NO_MONEY = 'NO_MONEY'
    try {
        const res = await db.transaction(async (tx) => {
            const added = await tx.insert(userAvatarItems).values({ userId, item: id, source: 'shop', paidCoins: coins, paidGems: gems })
                .onConflictDoNothing().returning({ item: userAvatarItems.item })
            if (!added.length) return null // уже куплено: деньги не трогаем
            const paid = await tx.update(userProgress)
                .set({ points: sql`${userProgress.points} - ${coins}`, gems: sql`${userProgress.gems} - ${gems}` })
                .where(and(eq(userProgress.userId, userId), gte(userProgress.points, coins), gte(userProgress.gems, gems)))
                .returning({ points: userProgress.points, gems: userProgress.gems })
            if (!paid.length) throw new Error(NO_MONEY) // откатит и добавление вещи
            return paid[0]
        })
        if (res) await awardWardrobe(userId, coins && res.points < BROKE_BELOW ? ['shop_broke'] : [])
        revalidatePath('/wardrobe')
        return { success: true, points: res?.points, gems: res?.gems }
    } catch (e) {
        if (e instanceof Error && e.message === NO_MONEY) return { success: false, error: gems ? 'Не хватает гемов' : 'Не хватает монет' }
        throw e
    }
}

// Надеть можно только своё; пустой слот — вещь снята.
export const saveOutfit = async (bg: string, outfit: Outfit): Promise<{ success: boolean }> => {
    const userId = await requireUser()
    const backdrop = backdropByKey(String(bg))
    if (!backdrop) return { success: false }
    const owned = new Set(await getOwnedItems(userId))
    if (backdrop.price !== 'free' && !owned.has(bgItemId(backdrop.key))) return { success: false }
    const clean: Outfit = {}
    for (const [slot, id] of Object.entries(outfit) as [WornSlot, string][]) {
        if (!id) continue
        if (!owned.has(id) || wardrobeItem(id)?.slot !== slot) return { success: false }
        clean[slot] = id
    }
    // рост трофея виден на аватарке
    const [worn] = clean.extra ? await db.select({ growth: userAvatarItems.growth }).from(userAvatarItems)
        .where(and(eq(userAvatarItems.userId, userId), eq(userAvatarItems.item, clean.extra))) : []
    await db.update(userProgress).set({ userImageSrc: outfitUrl(backdrop.key, clean, trophyById(clean.extra) ? stageOf(worn?.growth ?? 0) : 0) }).where(eq(userProgress.userId, userId))
    revalidatePath('/', 'layout')
    await unlockAchievements(userId, ['avatar_change'], { seen: false }).catch(() => {})
    await awardWardrobe(userId)
    return { success: true }
}
