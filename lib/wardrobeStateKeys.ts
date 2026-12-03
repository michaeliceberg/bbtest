// lib/wardrobeStateKeys.ts — какие ачивки гардероба следуют из базы (отдельный файл, чтобы lib/achievements и lib/wardrobeServer не ссылались друг на друга).

import { eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userAvatarItems, userProgress } from '@/db/schema'
import { parseOutfitUrl } from '@/lib/wardrobe'
import { wardrobeAchievementKeys } from '@/lib/wardrobeAchievements'

export const wardrobeStateKeys = async (userId: string): Promise<string[]> => {
    const rows = await db.select({ item: userAvatarItems.item, source: userAvatarItems.source }).from(userAvatarItems).where(eq(userAvatarItems.userId, userId))
    const me = await db.query.userProgress.findFirst({ where: eq(userProgress.userId, userId), columns: { userImageSrc: true, janitorHiredAt: true } })
    if (!me) return []
    return wardrobeAchievementKeys({
        owned: rows.map((r) => r.item),
        bought: rows.filter((r) => r.source === 'shop').map((r) => r.item),
        outfit: parseOutfitUrl(me.userImageSrc)?.outfit ?? {},
        hired: !!me.janitorHiredAt,
    })
}
