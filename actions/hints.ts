'use server'

import { sql } from 'drizzle-orm'
import db from '@/db/drizzle'
import { auth } from '@/lib/server-auth'
import { catFatStage, satietyAt, type CatFatStage } from '@/lib/catFood'
import { getHintBlocks } from '@/lib/hints'
import { HINT_CAT_SATIETY, HINT_PRICE_GEMS, type HintCat, type HintKind } from '@/lib/hintsConst'
import type { HandbookBlock } from '@/lib/egeHandbook'

type Row = Record<string, unknown>
type Exec = Pick<typeof db, 'execute'>
const rows = async (tx: Exec, q: ReturnType<typeof sql>) => (await tx.execute(q)) as unknown as Row[]
const today = sql`(now() AT TIME ZONE 'Europe/Moscow')::date`
const valid = (kind: HintKind, id: number) => (kind === 't' || kind === 'u') && Number.isInteger(id) && id > 0

export type HintState = {
    gems: number
    cat: HintCat
    catName: string | null
    /** Толщина котика после зелий: от неё зависит картинка в окне. */
    fat: CatFatStage
    /** Подсказка этого урока уже открыта — тогда blocks заполнены и платить не нужно. */
    blocks: HandbookBlock[] | null
}

async function readState(tx: Exec, userId: string, ref: string, blocks: HandbookBlock[]): Promise<HintState | null> {
    const u = (await rows(tx, sql`SELECT gems, cat_stage, cat_name, cat_fed_at, cat_fat FROM user_progress WHERE user_id = ${userId}`))[0]
    if (!u) return null
    const bought = await rows(tx, sql`SELECT 1 FROM hint_unlocks WHERE user_id = ${userId} AND ref = ${ref}`)
    const used = await rows(tx, sql`SELECT 1 FROM hint_unlocks WHERE user_id = ${userId} AND free AND day = ${today} LIMIT 1`)
    const fedAt = u.cat_fed_at ? new Date(String(u.cat_fed_at)).toISOString() : null
    const cat: HintCat = Number(u.cat_stage) < 2 ? 'nocat' : used.length ? 'used' : satietyAt(fedAt) >= HINT_CAT_SATIETY ? 'ready' : 'hungry'
    return { gems: Number(u.gems), cat, catName: u.cat_name ? String(u.cat_name) : null, fat: catFatStage(Number(u.cat_fat)), blocks: bought.length ? blocks : null }
}

/** null — гость или для урока подсказки нет. Содержимое отдаём только после открытия. */
export async function getHintState(kind: HintKind, lessonId: number): Promise<HintState | null> {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId || !valid(kind, lessonId)) return null
    const blocks = await getHintBlocks(kind, lessonId)
    if (!blocks.length) return null
    return readState(db, userId, `${kind}:${lessonId}`, blocks)
}

/** Открыть подсказку урока: бесплатно от сытого котика (раз в день) или за гемы. Открытая остаётся открытой. */
export async function openHint(kind: HintKind, lessonId: number, pay: 'cat' | 'gems'): Promise<{ ok: boolean; state: HintState | null }> {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId || !valid(kind, lessonId)) return { ok: false, state: null }
    const blocks = await getHintBlocks(kind, lessonId)
    if (!blocks.length) return { ok: false, state: null }
    const ref = `${kind}:${lessonId}`
    return db.transaction(async (tx) => {
        // по ученику: двойной клик не спишет гемы дважды и не выдаст две бесплатные подсказки за день
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${'hint:' + userId}))`)
        const state = await readState(tx, userId, ref, blocks)
        if (!state || state.blocks) return { ok: !!state, state }
        if (pay === 'cat') {
            if (state.cat !== 'ready') return { ok: false, state }
        } else {
            const paid = await rows(tx, sql`UPDATE user_progress SET gems = gems - ${HINT_PRICE_GEMS}
                WHERE user_id = ${userId} AND gems >= ${HINT_PRICE_GEMS} RETURNING user_id`)
            if (!paid.length) return { ok: false, state }
        }
        await tx.execute(sql`INSERT INTO hint_unlocks (user_id, ref, free, day) VALUES (${userId}, ${ref}, ${pay === 'cat'}, ${today})`)
        return { ok: true, state: await readState(tx, userId, ref, blocks) }
    })
}
