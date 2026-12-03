// actions/wardrobe.ts — покупка вещей гуся и переодевание (страница /wardrobe).

'use server'

import { and, eq, gte, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import db from '@/db/drizzle'
import { userAvatarItems, userProgress } from '@/db/schema'
import { auth } from '@/lib/auth'
import { unlockAchievements } from '@/lib/achievements'
import { getOwnedItems } from '@/lib/wardrobeServer'
import { BG_COUNT, outfitUrl, wardrobeItem, type Outfit, type Slot } from '@/lib/wardrobe'

const requireUser = async () => {
    const session = await auth()
    if (!session?.user?.id) throw new Error('Вы не авторизованы!')
    return session.user.id
}

export type BuyResult = { success: boolean; error?: string; points?: number; gems?: number }

export const buyAvatarItem = async (id: string): Promise<BuyResult> => {
    const userId = await requireUser()
    const item = wardrobeItem(id)
    if (!item || item.price === 'case') return { success: false, error: 'Эту вещь не купить' }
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
        revalidatePath('/wardrobe')
        return { success: true, points: res?.points, gems: res?.gems }
    } catch (e) {
        if (e instanceof Error && e.message === NO_MONEY) return { success: false, error: gems ? 'Не хватает гемов' : 'Не хватает монет' }
        throw e
    }
}

// Надеть можно только своё; пустой слот — вещь снята.
export const saveOutfit = async (bg: number, outfit: Outfit): Promise<{ success: boolean }> => {
    const userId = await requireUser()
    if (!Number.isInteger(bg) || bg < 0 || bg >= BG_COUNT) return { success: false }
    const owned = new Set(await getOwnedItems(userId))
    const clean: Outfit = {}
    for (const [slot, id] of Object.entries(outfit) as [Slot, string][]) {
        if (!id) continue
        if (!owned.has(id) || wardrobeItem(id)?.slot !== slot) return { success: false }
        clean[slot] = id
    }
    await db.update(userProgress).set({ userImageSrc: outfitUrl(bg, clean) }).where(eq(userProgress.userId, userId))
    revalidatePath('/', 'layout')
    await unlockAchievements(userId, ['avatar_change'], { seen: false }).catch(() => {})
    return { success: true }
}
