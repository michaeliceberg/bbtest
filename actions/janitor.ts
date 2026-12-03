// actions/janitor.ts — «приём на должность дворника»: стартовый образ гуся, один раз. Дальше — гардероб (/wardrobe).

'use server'

import { and, eq, isNull } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import db from '@/db/drizzle'
import { userProgress } from '@/db/schema'
import { auth } from '@/lib/auth'
import { awardWardrobe, grantItems } from '@/lib/wardrobeServer'
import { isValidJanitorChoice, janitorUrl, type JanitorChoice } from '@/lib/janitor'

export const saveJanitorLook = async (bg: number, choice: JanitorChoice): Promise<{ success: boolean }> => {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) throw new Error('Вы не авторизованы!')
    if (!isValidJanitorChoice(bg, choice)) return { success: false }

    // только первый приём: повторный вызов не раздаёт вещи бесплатно
    const hired = await db.update(userProgress)
        .set({ userImageSrc: janitorUrl(bg, choice), janitorHiredAt: new Date() })
        .where(and(eq(userProgress.userId, userId), isNull(userProgress.janitorHiredAt)))
        .returning({ userId: userProgress.userId })
    if (hired.length) {
        await grantItems(userId, Object.values(choice).filter(Boolean) as string[], 'janitor')
        await awardWardrobe(userId)
    }

    revalidatePath('/', 'layout')
    return { success: true }
}
