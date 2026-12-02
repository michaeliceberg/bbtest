'use server'

// actions/ege-move.ts — «ход» по башне ЕГЭ (см. lib/egeMove.ts).

import { and, eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import db from '@/db/drizzle'
import { egeMoves } from '@/db/schema'
import { addMoveReplacements, finishEgeMove, createEgeMove, getActiveEgeMove, getEgeMove, moveTaskStatus, nextStepAfter, setNumberToday, setTierOf } from '@/lib/egeMove'
import { applyCaseReward, type OpenCaseResult } from '@/lib/caseApply'
import { getLessonCasePool } from '@/lib/caseRewards'

// Продолжить незаконченный ход или собрать новый. Возвращает id хода.
export async function startEgeMove(): Promise<{ id: number } | { error: string }> {
    const session = await auth()
    if (!session?.user?.id) return { error: 'Не авторизован' }
    const userId = session.user.id
    const active = await getActiveEgeMove(userId)
    if (active) return { id: active.id }
    const m = await createEgeMove(userId)
    return m ? { id: m.id } : { error: 'Новых блюд для сета пока нет — загляни позже' }
}

// Шаг закончен (from = 'trainer' | 'tasks') — переходим к следующему.
// Задачи: ход закрывается только на нужном числе ВЕРНЫХ ответов. Есть ошибки —
// добавляем задачи-близнецы ('replaced'); близнецов нет — ошибку перерешиваем ('retry').
export async function advanceEgeMove(id: number, fromArg: 'trainer' | 'trainer2' | 'tasks'): Promise<'next' | 'replaced' | 'retry' | 'noop'> {
    const session = await auth()
    if (!session?.user?.id) return 'noop'
    const m = await getEgeMove(Number(id), session.user.id)
    // урок тренажёра в сете (TQUIZ шлёт 'trainer') — это и первый, и второй урок «2 тренажёров»
    const from = fromArg === 'trainer' && m?.step === 'trainer2' ? 'trainer2' : fromArg
    if (!m || m.step !== from) return 'noop'
    if (from === 'tasks') {
        const st = await moveTaskStatus(m, session.user.id)
        if (st.correct < st.target) {
            if (st.pending > 0) return 'noop'
            return (await addMoveReplacements(m, session.user.id)) > 0 ? 'replaced' : 'retry'
        }
    }
    const next = nextStepAfter(m, from)
    if (next === 'done') await finishEgeMove(m, from)
    else await db.update(egeMoves).set({ step: next }).where(and(eq(egeMoves.id, m.id), eq(egeMoves.step, from)))
    return 'next'
}

// Бонус за законченный сет — кейс, один раз; редкость — по номеру сета за день (setTierOf).
export async function claimEgeMoveCase(id: number): Promise<OpenCaseResult> {
    const session = await auth()
    if (!session?.user?.id) return { success: false, error: 'Не авторизован' }
    const marked = await db.update(egeMoves)
        .set({ caseClaimed: true })
        .where(and(eq(egeMoves.id, Number(id)), eq(egeMoves.userId, session.user.id), eq(egeMoves.step, 'done'), eq(egeMoves.caseClaimed, false)))
        .returning({ id: egeMoves.id })
    if (marked.length === 0) return { success: false, error: 'Кейс уже получен' }
    const m = await getEgeMove(Number(id), session.user.id)
    const tier = setTierOf(await setNumberToday(session.user.id, m))
    return applyCaseReward(getLessonCasePool(tier))
}
