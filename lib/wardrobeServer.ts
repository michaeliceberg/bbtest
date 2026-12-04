// lib/wardrobeServer.ts — что из гардероба принадлежит ученику и какие ачивки за это положены.

import { eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userAvatarItems } from '@/db/schema'
import { unlockAchievements } from '@/lib/achievements'
import { wardrobeStateKeys } from '@/lib/wardrobeStateKeys'
import { careerItemsUpTo } from '@/lib/careerGear'

export const getOwnedItems = async (userId: string): Promise<string[]> =>
    (await db.select({ item: userAvatarItems.item }).from(userAvatarItems).where(eq(userAvatarItems.userId, userId))).map((r) => r.item)

export const grantItems = async (userId: string, items: string[], source: string) => {
    if (items.length) await db.insert(userAvatarItems).values(items.map((item) => ({ userId, item, source }))).onConflictDoNothing()
}

// вещи всех пройденных профессий становятся своими; вернуть полный список своих вещей
export const grantCareerItems = async (userId: string, level: number, owned: string[]): Promise<string[]> => {
    const fresh = careerItemsUpTo(level).filter((id) => !owned.includes(id))
    await grantItems(userId, fresh, 'career')
    return [...owned, ...fresh]
}

// Выдать заслуженное; всплывашку клиент заберёт сам (checkAchievements). Сбой ачивок не должен ломать покупку.
export const awardWardrobe = async (userId: string, extra: string[] = []) => {
    try {
        await unlockAchievements(userId, [...(await wardrobeStateKeys(userId)), ...extra], { seen: false })
    } catch (e) {
        console.error('[achievements] wardrobe failed', e)
    }
}
