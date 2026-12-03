// actions/janitor.ts — стартовый образ гуся («приём на должность дворника») и бесплатное переодевание в /account.

'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import db from '@/db/drizzle'
import { userProgress } from '@/db/schema'
import { auth } from '@/lib/auth'
import { unlockAchievements } from '@/lib/achievements'
import { isValidJanitorChoice, janitorUrl, type JanitorChoice } from '@/lib/janitor'

export const saveJanitorLook = async (bg: number, choice: JanitorChoice): Promise<{ success: boolean; imageSrc?: string }> => {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) throw new Error('Вы не авторизованы!')
    if (!isValidJanitorChoice(bg, choice)) return { success: false }

    const row = await db.query.userProgress.findFirst({ where: eq(userProgress.userId, userId), columns: { janitorHiredAt: true } })
    if (!row) return { success: false }

    const imageSrc = janitorUrl(bg, choice)
    await db.update(userProgress)
        .set({ userImageSrc: imageSrc, janitorHiredAt: row.janitorHiredAt ?? new Date() })
        .where(eq(userProgress.userId, userId))

    revalidatePath('/', 'layout')
    // достижение «Ребрендинг» — за переодевание уже нанятого дворника
    if (row.janitorHiredAt) await unlockAchievements(userId, ['avatar_change'], { seen: false }).catch(() => {})
    return { success: true, imageSrc }
}
