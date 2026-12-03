// lib/wardrobeServer.ts — что из гардероба принадлежит ученику.

import { eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userAvatarItems } from '@/db/schema'

export const getOwnedItems = async (userId: string): Promise<string[]> =>
    (await db.select({ item: userAvatarItems.item }).from(userAvatarItems).where(eq(userAvatarItems.userId, userId))).map((r) => r.item)

export const grantItems = async (userId: string, items: string[], source: string) => {
    if (items.length) await db.insert(userAvatarItems).values(items.map((item) => ({ userId, item, source }))).onConflictDoNothing()
}
