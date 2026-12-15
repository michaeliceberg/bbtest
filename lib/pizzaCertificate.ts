// Выдача настоящего сертификата Додо: за него СПИСЫВАЕТСЯ целая пицца (8 кусочков), поэтому вторую и
// следующие пиццы можно копить заново. Всё в одной транзакции: не хватило кусочков или код уже выдавали —
// не меняется ничего (двойное нажатие кнопки второй раз не спишет).
import { sql } from 'drizzle-orm'
import type db from '@/db/drizzle'
import { MAX_PIZZA_SLICES } from '@/lib/caseRewards'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

export type IssueResult = 'ok' | 'not_enough' | 'code_used'

export async function issueCertificate(tx: Tx, userId: string, code: string, validUntil: string | null): Promise<IssueResult> {
    const used = await tx.execute(sql`SELECT 1 FROM dodo_promo_codes WHERE code = ${code}`)
    if (used.length) return 'code_used'
    const paid = await tx.execute(sql`
        UPDATE user_progress SET pizza_slices = pizza_slices - ${MAX_PIZZA_SLICES}, dodo_promo_code = ${code}
        WHERE user_id = ${userId} AND pizza_slices >= ${MAX_PIZZA_SLICES} RETURNING user_id`)
    if (!paid.length) return 'not_enough'
    await tx.execute(sql`INSERT INTO dodo_promo_codes (code, assigned_to_user_id, assigned_at) VALUES (${code}, ${userId}, now())`)
    // Номер легенды остаётся прежним; seen_at = NULL — сюрприз покажется снова
    await tx.execute(sql`
        INSERT INTO pizza_winners (user_id, valid_until) VALUES (${userId}, ${validUntil})
        ON CONFLICT (user_id) DO UPDATE SET valid_until = EXCLUDED.valid_until, seen_at = NULL`)
    return 'ok'
}
