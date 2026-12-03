'use server';

// actions/guest-lesson.ts
//
// Анонимный доступ к одному бесплатному пробному уроку тренажёра (см.
// PUBLIC_TRIAL_T_LESSON_ID в app/t-lesson/[t_lessonId]/page.tsx). Тот же
// принцип, что и у actions/open-diagnostic-case.ts (никакой сессии,
// идентичность по числовому leadId), но с ключевым отличием: кейс
// открывается и показывает приз СРАЗУ по завершении урока, без Telegram-
// гейта, а зарегистрироваться предлагается уже ПОСЛЕ показа приза — чтобы
// его "забрать" (эффект неприятия потери). Приз сохраняется на самом лиде
// (не перевыпадает при рефреше) — claimGuestLeadReward переносит именно
// его на реальный аккаунт после регистрации.

import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { and, eq, isNull, sql } from 'drizzle-orm';
import db from '@/db/drizzle';
import { guestLessonLeads, t_lessonProgress, userProgress } from '@/db/schema';
import { getTLessonPublic } from '@/db/queries';
import { canGuestOpen } from '@/lib/lessonShareKey';
import { auth } from '@/lib/auth';
import { readAttribution } from '@/lib/attribution';
import { DIAGNOSTIC_CASE_POOL, pickWeightedReward, type CaseReward } from '@/lib/caseRewards';
import { applyResolvedReward } from '@/lib/caseApply';
import type { OpenCaseResult } from '@/actions/open-case';

const GUEST_LEAD_COOKIE = 'guestLeadId';
const GUEST_PENDING_COOKIE = 'guestLeadPending';
// Неделя — достаточно, чтобы гость успел закончить урок и решиться
// зарегистрироваться, не бессрочно.
const GUEST_LEAD_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

// Значение куки подписано: номера лидов идут подряд, и без подписи можно было бы подставить чужой.
const signLeadId = (leadId: number) => {
	const secret = process.env.NEXTAUTH_SECRET;
	if (!secret) throw new Error('NEXTAUTH_SECRET не задан');
	return createHmac('sha256', secret).update(`guest-lead:${leadId}`).digest('base64url');
};

// Лид из куки этого посетителя, null — куки нет или она не наша.
function readOwnLeadId(jar: Awaited<ReturnType<typeof cookies>>): number | null {
	const [id, sig] = (jar.get(GUEST_LEAD_COOKIE)?.value ?? '').split('.');
	const leadId = Number(id);
	if (!Number.isInteger(leadId) || leadId <= 0 || !sig) return null;
	const a = Buffer.from(sig);
	const b = Buffer.from(signLeadId(leadId));
	return a.length === b.length && timingSafeEqual(a, b) ? leadId : null;
}

// Создаётся один раз на маунте гостевого экрана приза (см.
// components/guest-reward-screen.tsx) — не по клику, тот же приём, что и
// у startDiagnosticTelegramLead (actions/diagnostic.ts), чтобы к моменту
// клика по "Крутить" лид уже существовал.
// Лид заводится только на урок, который гость действительно может открыть (shareKey — подпись ?k= из ссылки):
// по нему урок потом засчитывается аккаунту.
export async function createGuestLead(tLessonId: number, nickname: string, vibes: string[] = [], shareKey?: string) {
	if (!Number.isInteger(tLessonId) || tLessonId <= 0 || tLessonId > 2147483647) return { leadId: null };
	if (!canGuestOpen(await getTLessonPublic(tLessonId), shareKey)) return { leadId: null };

	const attribution = readAttribution();
	const [row] = await db.insert(guestLessonLeads).values({
		tLessonId,
		nickname,
		vibes: vibes.slice(0, 30).join(',') || null,
		visitorId: attribution.visitorId,
		utmSource: attribution.touch?.source ?? null,
		utmMedium: attribution.touch?.medium ?? null,
		utmCampaign: attribution.touch?.campaign ?? null,
		utmContent: attribution.touch?.content ?? null,
		landing: attribution.touch?.landing ?? null,
	}).returning({ id: guestLessonLeads.id });

	const jar = await cookies();
	jar.set(GUEST_LEAD_COOKIE, `${row.id}.${signLeadId(row.id)}`, {
		httpOnly: true,
		maxAge: GUEST_LEAD_COOKIE_MAX_AGE,
		sameSite: 'lax',
		path: '/',
	});
	// Метка для клиента (httpOnly-куку он прочитать не может): «у гостя есть что переносить на аккаунт».
	jar.set(GUEST_PENDING_COOKIE, '1', { maxAge: GUEST_LEAD_COOKIE_MAX_AGE, sameSite: 'lax', path: '/' });

	return { leadId: row.id };
}

// Экран "Что тебе заходит?" показывается ПОСЛЕ открытия кейса — выбор и
// новый позывной дописываем в уже созданный лид (лид — из cookie, не с
// клиента, чтобы нельзя было переписать чужой).
export async function updateGuestLeadVibes(nickname: string, vibes: string[]) {
	const leadId = readOwnLeadId(await cookies());
	if (leadId == null) return { ok: false };
	await db.update(guestLessonLeads)
		.set({ nickname: nickname.slice(0, 80), vibes: vibes.slice(0, 30).join(',') || null })
		.where(eq(guestLessonLeads.id, leadId));
	return { ok: true };
}

// spinAction для CaseReel — без auth(), как и openDiagnosticCase. Приз
// пишется прямо в строку лида (reward_kind/reward_amount), не в
// userProgress — реального аккаунта ещё нет.
export async function openGuestLeadCase(leadId: number): Promise<OpenCaseResult> {
	if (readOwnLeadId(await cookies()) !== leadId) return { success: false, error: 'Лид не найден' };
	const lead = await db.query.guestLessonLeads.findFirst({ where: eq(guestLessonLeads.id, leadId) });
	if (!lead) return { success: false, error: 'Лид не найден' };
	if (lead.caseOpened) return { success: false, error: 'Кейс уже открыт' };

	const reward = pickWeightedReward(DIAGNOSTIC_CASE_POOL);

	// Условие в самом UPDATE: параллельные запросы не перевыбросят приз.
	const opened = await db.update(guestLessonLeads).set({
		caseOpened: true,
		rewardKind: reward.kind,
		rewardAmount: reward.amount,
	}).where(and(eq(guestLessonLeads.id, leadId), eq(guestLessonLeads.caseOpened, false)))
		.returning({ id: guestLessonLeads.id });
	if (!opened.length) return { success: false, error: 'Кейс уже открыт' };

	return { success: true, reward, pizzaSlicesNow: 0, justMaxedPizza: false };
}

function clearGuestCookies(jar: Awaited<ReturnType<typeof cookies>>) {
	jar.delete(GUEST_LEAD_COOKIE);
	jar.delete(GUEST_PENDING_COOKIE);
}

export type ClaimGuestRewardResult =
	| { success: true; reward: CaseReward }
	| { success: false; error: string };

// Вызывается ПОСЛЕ регистрации (см. components/guest-reward-claimer.tsx,
// смонтирован на /trainer) — требует сессию, читает leadId из cookie,
// переносит УЖЕ показанный гостю приз на новый аккаунт. Гостевой приз — один на
// аккаунт за всё время и только аккаунту, созданному после прохождения урока гостем.
export async function claimGuestLeadReward(): Promise<ClaimGuestRewardResult> {
	const session = await auth();
	if (!session?.user?.id) {
		return { success: false, error: 'Не авторизован' };
	}
	const userId = session.user.id;

	const jar = await cookies();
	const leadId = readOwnLeadId(jar);
	if (leadId == null) {
		clearGuestCookies(jar);
		return { success: false, error: 'Нет приза для переноса' };
	}

	// Профиля ещё нет (курс не выбран) — начислять некуда, куки оставляем до следующего раза.
	const account = await db.query.userProgress.findFirst({
		where: eq(userProgress.userId, userId),
		columns: { createdAt: true },
	});
	if (!account) return { success: false, error: 'Профиль ещё не создан' };

	const claim = await db.transaction(async (tx) => {
		// Переносы одного аккаунта идут строго по очереди, поэтому проверки ниже нельзя обогнать вторым запросом.
		await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${'guest-claim:' + userId}))`);

		const lead = await tx.query.guestLessonLeads.findFirst({ where: eq(guestLessonLeads.id, leadId) });
		if (!lead || (lead.claimedByUserId && lead.claimedByUserId !== userId)) return null;

		const reward: CaseReward | null = lead.caseOpened && lead.rewardKind && lead.rewardAmount != null
			? { kind: lead.rewardKind as CaseReward['kind'], amount: lead.rewardAmount, weight: 0 }
			: null;
		// Уже перенесён на этот же аккаунт (например повторный маунт) — не начисляем повторно.
		if (lead.claimedByUserId) return reward && { reward, apply: false };

		// Урок, пройденный гостем, засчитываем аккаунту (даже если кейс он не открыл) — иначе
		// после регистрации придётся проходить тот же урок заново. Он входит в «3 урока трека»
		// для реферальной пиццы (lib/referralRewards.ts) и открытия задачника.
		const already = await tx.query.t_lessonProgress.findFirst({
			where: and(eq(t_lessonProgress.userId, userId), eq(t_lessonProgress.t_lessonId, lead.tLessonId)),
		});
		if (!already) {
			await tx.insert(t_lessonProgress).values({
				userId,
				t_lessonId: lead.tLessonId,
				doneRightPercent: 100,
				trainingPts: 50,
				doneRight: 0,
				doneWrong: 0,
				// Гостевой урок уже получил свой приз на экране гостя.
				casePlanned: true,
			});
		}

		if (!reward) return null;
		const isNewAccount = !!account.createdAt && !!lead.createdAt && account.createdAt >= lead.createdAt;
		if (!isNewAccount) return null;
		const prior = await tx.query.guestLessonLeads.findFirst({
			where: eq(guestLessonLeads.claimedByUserId, userId),
			columns: { id: true },
		});
		if (prior) return null;

		const marked = await tx.update(guestLessonLeads)
			.set({ claimedByUserId: userId, claimedAt: new Date() })
			.where(and(eq(guestLessonLeads.id, leadId), isNull(guestLessonLeads.claimedByUserId)))
			.returning({ id: guestLessonLeads.id });
		return marked.length ? { reward, apply: true } : null;
	});

	if (!claim) {
		clearGuestCookies(jar);
		return { success: false, error: 'Нет приза для переноса' };
	}

	if (claim.apply) {
		try {
			await applyResolvedReward(userId, claim.reward);
		} catch (e) {
			// Начислить не вышло — снимаем отметку, чтобы приз можно было забрать повторно.
			await db.update(guestLessonLeads)
				.set({ claimedByUserId: null, claimedAt: null })
				.where(eq(guestLessonLeads.id, leadId));
			throw e;
		}
	}

	clearGuestCookies(jar);

	return { success: true, reward: claim.reward };
}
