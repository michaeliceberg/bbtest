// Фото легенды пиццы из базы (public/ не подходит: новые файлы там 404 до деплоя).
// Только для вошедших; неодобренное — только автору и админу.
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { auth } from '@/lib/server-auth'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
    const notFound = new Response('Not found', { status: 404 })
    const userId = (await auth())?.user?.id
    const id = Number(params.id)
    if (!userId || !Number.isInteger(id)) return notFound
    const rows = await db.execute(sql`
        SELECT photo FROM pizza_winners WHERE id = ${id} AND photo IS NOT NULL AND (
            photo_status = 'approved' OR user_id = ${userId}
            OR EXISTS (SELECT 1 FROM user_progress WHERE user_id = ${userId} AND is_admin = 1))`)
    const photo = (rows[0] as { photo?: string } | undefined)?.photo
    if (!photo) return notFound
    return new Response(Buffer.from(photo, 'base64'), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-cache' } })
}
