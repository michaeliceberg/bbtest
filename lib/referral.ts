// lib/referral.ts
//
import { TRIAL_TRACKS, type TrialSubject } from '@/lib/trialTracks'

// Базовая реферальная ссылка (Фаза 2, 2026-09-29, один уровень — без
// банд/ролей, это Фаза 3). Ссылка несёт ПОЛНЫЙ userId (не короткий
// производный код, как в utils/telegram.ts's generateBindCode) —
// ошибочная атрибуция здесь означает ложное начисление приза, поэтому
// не рискуем неоднозначным суффиксным совпадением ради красоты URL.

export const REFERRAL_COOKIE = 'referredBy'
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 дней

// code — короткий код приглашения (lib/invite.ts), НЕ userId: в userId бывает
// телефон.
export const getReferralLink = (code: string): string => `https://ggege.ru/?ref=${code}`
// Приглашение в банду (app/g/[code]) — с кнопкой «Вступить» и для тех, у кого аккаунт уже есть.
export const getGangInviteLink = (code: string): string => `https://ggege.ru/g/${code}`

// Бонус рефереру за нового ученика — пицца (по прямой просьбе
// пользователя, "ощутимая награда"): база 1 кусочек, +1 при уровне ≥5,
// +1 при ≥15 сетов и испытаний дня за всё время, потолок 3 — ровно
// диапазон "1-3 кусочка", который пользователь выбрал при обсуждении.
export const REFERRAL_BONUS_LEVEL_THRESHOLD = 5
export const REFERRAL_BONUS_QUESTS_THRESHOLD = 15

export const computeReferralBonus = (referrerLevel: number, referrerQuestsTotal: number): number => {
	let bonus = 1
	if (referrerLevel >= REFERRAL_BONUS_LEVEL_THRESHOLD) bonus += 1
	if (referrerQuestsTotal >= REFERRAL_BONUS_QUESTS_THRESHOLD) bonus += 1
	return Math.min(3, bonus)
}

// Приглашение друга после урока: ggege.ru/i/КОД — страница с картинкой-превью
// для мессенджеров (app/i/[code]), сама переводит в пробный урок 485.
// l/t/s — урок, время (сек), серия: попадают в картинку-превью.
// c=m — приглашение в пробный урок математики (490), без c — физики (485).
export const TRIAL_T_LESSON_ID = TRIAL_TRACKS.physics.trial
// Ссылка-приглашение на конкретную тему без регистрации. Для первого урока трека — обычная /i/КОД(?c=m),
// для остальных тем (Виета и т.п.) — /i/КОД?u=<урок>, страница /i перекинет прямо в этот урок.
export const getTopicInviteLink = (code: string, lesson: number, subject: TrialSubject): string => {
	if (lesson === TRIAL_TRACKS[subject].trial) return getInviteLink(code, undefined, subject)
	const q = new URLSearchParams()
	if (subject === 'math') q.set('c', 'm')
	q.set('u', String(lesson))
	return `https://ggege.ru/i/${code}?${q.toString()}`
}

export const getInviteLink = (code: string | null | undefined, extra?: { l?: number; t?: number; s?: number }, subject: TrialSubject = 'physics'): string => {
	if (!code) return `https://ggege.ru/t-lesson/${TRIAL_TRACKS[subject].trial}`
	const q = new URLSearchParams()
	if (subject === 'math') q.set('c', 'm')
	if (extra?.l) q.set('l', String(extra.l))
	if (extra?.t) q.set('t', String(extra.t))
	if (extra?.s && extra.s >= 3) q.set('s', String(extra.s))
	const qs = q.toString()
	return `https://ggege.ru/i/${code}${qs ? `?${qs}` : ''}`
}

// Ссылка-приглашение на конкретный пошаговый урок (кнопка «поделиться» на карте /trainer, 2026-10-23).
// Без кода (ученик ещё без кода приглашения) — прямая ссылка на урок, он тоже открыт гостю.
// key — подпись платного разбора (lib/lessonShareKey.ts), есть только у ученика с PRO.
export const getLessonInviteLink = (code: string | null | undefined, lesson: number, subject: TrialSubject, key?: string): string => {
	const url = new URL(code ? getTopicInviteLink(code, lesson, subject) : `https://ggege.ru/t-lesson/${lesson}`)
	if (key) url.searchParams.set('k', key)
	return url.toString()
}
