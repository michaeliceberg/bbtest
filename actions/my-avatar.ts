'use server'

import { eq } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userProgress } from '@/db/schema'
import { auth } from '@/lib/server-auth'

// Картинка текущего образа гуся ученика (для эффекта «эпичный взрыв»). Без входа — null.
export async function getMyAvatarSrc(): Promise<string | null> {
    const userId = (await auth())?.user?.id
    if (!userId) return null
    const [me] = await db.select({ src: userProgress.userImageSrc }).from(userProgress).where(eq(userProgress.userId, userId))
    return me?.src?.startsWith('/api/avatar/') ? me.src : null
}
