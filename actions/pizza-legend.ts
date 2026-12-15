'use server'

import { sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import db from '@/db/drizzle'
import { auth } from '@/lib/server-auth'
import { PIZZA_HAT } from '@/lib/wardrobe'
import { grantItems } from '@/lib/wardrobeServer'
import { issueCertificate } from '@/lib/pizzaCertificate'
import { isRealPizzaCode } from '@/lib/pizzaLegends'
import { sendMessageToTelegram } from '@/utils/telegram'

const PREFIX = 'data:image/jpeg;base64,'
const MAX_LEN = 900_000 // лимит тела server action — 1 МБ

const currentUser = async () => (await auth())?.user?.id ?? null

const isAdmin = async () => {
    const userId = await currentUser()
    return !!userId && (await db.execute(sql`SELECT 1 FROM user_progress WHERE user_id = ${userId} AND is_admin = 1`)).length > 0
}

const refresh = () => {
    revalidatePath('/pizza-hall')
    revalidatePath('/admin/pizza')
}

export async function markPizzaSurpriseSeen() {
    const userId = await currentUser()
    if (!userId) return
    await db.execute(sql`UPDATE pizza_winners SET seen_at = coalesce(seen_at, now()) WHERE user_id = ${userId}`)
}

/** Фото уже сжато в браузере (canvas → jpeg, EXIF с геометкой при этом пропадает). До одобрения его видят только автор и админ. */
export async function uploadPizzaPhoto(dataUrl: string, parentsAllowed: boolean): Promise<{ ok: boolean; error?: string }> {
    const userId = await currentUser()
    if (!userId) return { ok: false, error: 'Сначала войди в аккаунт' }
    if (!parentsAllowed) return { ok: false, error: 'Нужно разрешение родителей' }
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith(`${PREFIX}/9j/`) || dataUrl.length > MAX_LEN) {
        return { ok: false, error: 'Не получилось прочитать фото, попробуй другое' }
    }
    const rows = await db.execute(sql`
        UPDATE pizza_winners SET photo = ${dataUrl.slice(PREFIX.length)}, photo_status = 'pending', photo_at = now(), consent_at = now()
        WHERE user_id = ${userId} RETURNING id`)
    if (!rows.length) return { ok: false, error: 'Фото могут прислать только легенды пиццы' }
    await sendMessageToTelegram('🍕 Легенда пиццы прислала фото. Проверьте: https://ggege.ru/admin/pizza')
    refresh()
    return { ok: true }
}

export async function removePizzaPhoto() {
    const userId = await currentUser()
    if (!userId) return
    await db.execute(sql`UPDATE pizza_winners SET photo = NULL, photo_status = 'none', photo_at = NULL, consent_at = NULL WHERE user_id = ${userId}`)
    refresh()
}

export async function moderatePizzaPhoto(formData: FormData) {
    if (!(await isAdmin())) return
    const id = Number(formData.get('id'))
    if (!Number.isInteger(id)) return
    if (formData.get('verdict') === 'approve') {
        const rows = await db.execute(sql`UPDATE pizza_winners SET photo_status = 'approved' WHERE id = ${id} AND photo IS NOT NULL RETURNING user_id`)
        // награда за фото: секретный колпак (остаётся у ученика, даже если фото потом уберут)
        const owner = (rows[0] as { user_id?: string } | undefined)?.user_id
        if (owner) await grantItems(owner, [PIZZA_HAT], 'pizza')
    } else {
        await db.execute(sql`UPDATE pizza_winners SET photo = NULL, photo_status = 'rejected' WHERE id = ${id}`)
    }
    refresh()
}

/** Админ вписывает купленный сертификат: код ученику, минус 8 кусочков, запись в «Легендах пиццы». */
export async function issuePizzaCertificate(formData: FormData) {
    if (!(await isAdmin())) return
    const userId = String(formData.get('userId') ?? '')
    const code = String(formData.get('code') ?? '').trim()
    const validUntil = String(formData.get('validUntil') ?? '') || null
    const valid = userId && isRealPizzaCode(code) && code.length <= 100 && (!validUntil || /^\d{4}-\d{2}-\d{2}$/.test(validUntil))
    const result = valid ? await db.transaction((tx) => issueCertificate(tx, userId, code, validUntil)) : 'bad_input'
    if (result === 'ok') {
        refresh()
        revalidatePath('/trainer')
    }
    redirect(`/admin/pizza?result=${result}`)
}
