// «Легенды пиццы» (2026-12-07): ученики, получившие НАСТОЯЩИЙ сертификат Додо. Таблица pizza_winners
// (создана прямым SQL), номер легенды = порядок появления. Коды-заглушки DODO-XXXXXX не считаются.
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'

export type PhotoStatus = 'none' | 'pending' | 'approved' | 'rejected'

export type Legend = {
    id: number
    number: number
    userId: string
    name: string
    avatar: string
    wonAt: string
    validUntil: string | null
    seen: boolean
    photoStatus: PhotoStatus
    photoVersion: number
}

export const isRealPizzaCode = (code: string | null | undefined): code is string => !!code && !code.startsWith('DODO-')

export async function getLegends(): Promise<Legend[]> {
    const rows = await db.execute(sql`
        SELECT w.id, row_number() OVER (ORDER BY w.id) AS number, w.user_id, u.user_name, u.user_image_src,
            w.won_at::text AS won_at, w.valid_until::text AS valid_until, w.seen_at IS NOT NULL AS seen,
            w.photo_status, coalesce(extract(epoch FROM w.photo_at), 0)::bigint AS photo_version
        FROM pizza_winners w JOIN user_progress u ON u.user_id = w.user_id
        ORDER BY w.id`)
    return (rows as unknown as Record<string, unknown>[]).map((r) => ({
        id: Number(r.id),
        number: Number(r.number),
        userId: String(r.user_id),
        name: String(r.user_name),
        avatar: String(r.user_image_src),
        wonAt: String(r.won_at),
        validUntil: r.valid_until ? String(r.valid_until) : null,
        seen: !!r.seen,
        photoStatus: r.photo_status as PhotoStatus,
        photoVersion: Number(r.photo_version),
    }))
}

/** Легенда этого ученика. С настоящим кодом, но без строки (код вписали в базу) — строка создаётся тут. */
export async function getMyLegend(userId: string, code: string | null | undefined): Promise<Legend | null> {
    if (!isRealPizzaCode(code)) return null
    await db.execute(sql`INSERT INTO pizza_winners (user_id) VALUES (${userId}) ON CONFLICT (user_id) DO NOTHING`)
    return (await getLegends()).find((l) => l.userId === userId) ?? null
}
