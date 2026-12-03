// lib/lessonShareKey.ts — подпись ссылки на платный разбор (?k=). Выдаётся только ученикам с PRO
// на карте /trainer; без неё гость платный урок по номеру в адресе не откроет.
import 'server-only'
import { createHmac, timingSafeEqual } from 'crypto'
import { isFreeGuestLesson, isShareableLesson } from '@/lib/guestLessons'

export const lessonShareKey = (lessonId: number): string | null => {
	const secret = process.env.NEXTAUTH_SECRET
	if (!secret) return null
	return createHmac('sha256', secret).update(`lesson-share:${lessonId}`).digest('base64url').slice(0, 16)
}

const isValidKey = (lessonId: number, key: unknown): boolean => {
	const expected = lessonShareKey(lessonId)
	if (!expected || typeof key !== 'string') return false
	const a = Buffer.from(key)
	const b = Buffer.from(expected)
	return a.length === b.length && timingSafeEqual(a, b)
}

export const canGuestOpen = (lesson: Parameters<typeof isShareableLesson>[0], key: unknown): boolean =>
	isFreeGuestLesson(lesson) || (!!lesson && isShareableLesson(lesson) && isValidKey(lesson.id, key))
