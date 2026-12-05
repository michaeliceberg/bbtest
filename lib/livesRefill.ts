import 'server-only'
import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { DAILY_LIVES } from '@/lib/lives'

// Утреннее пополнение — лениво, при первом обращении за день (по Москве). Жизни меняются только после этого вызова,
// поэтому результат тот же, что от пополнения ровно в полночь. День отмечаем всегда, даже если жизней хватало:
// иначе потраченное в тот же день ниже порога пополнилось бы сразу.
export async function refillDailyLives(userId: string): Promise<number | null> {
    const today = sql`(now() AT TIME ZONE 'Europe/Moscow')::date`
    const r = (await db.execute(sql`UPDATE user_progress SET hearts = GREATEST(hearts, ${DAILY_LIVES}), hearts_refill_day = ${today}
        WHERE user_id = ${userId} AND hearts_refill_day IS DISTINCT FROM ${today} RETURNING hearts`)) as unknown as { hearts: number }[]
    return r.length ? Number(r[0].hearts) : null
}
