// lib/avatar-parts.ts
//
// Конструктор аватарки-гуся из слоёв (2026-12-01). Ключ-строка (seed) детерминированно выбирает фон и по одной детали
// из каждой папки public/avatar-parts/<слот>/. Все слои — прозрачные PNG/WebP 512×512 в общих координатах (см. docs/avatars/README.md).
// SVG собирается на сервере из слоёв, вшитых как data-URI (в <img src=svg> внешние картинки не грузятся).
// Пока в папках нет ни одной детали кроме тела, возвращаем null — маршрут отдаёт старую Multiavatar-картинку.
//
// Имя файла: `crown-1.epic.webp` — группа «crown», вариант 1, редкость epic (0.08; rare — 0.25, без метки — 1).
// Папка слоя ↔ шанс, что слой вообще есть, и порядок отрисовки — в SLOTS.

import fs from 'fs'
import path from 'path'

type Slot = { id: string; chance: number }
// Порядок = порядок отрисовки (нижний слой первым). У hair и hat — без «спорных» наложений: шапка закрывает причёску.
export const SLOTS: Slot[] = [
	{ id: 'body', chance: 1 },
	{ id: 'clothes', chance: 0.9 },
	{ id: 'hair', chance: 0.55 },
	{ id: 'face', chance: 0.45 },
	{ id: 'beak', chance: 0.6 },
	{ id: 'hat', chance: 0.8 },
	{ id: 'extra', chance: 0.35 },
]

const RARITY: Record<string, number> = { rare: 0.25, epic: 0.08 }
const DIR = path.join(process.cwd(), 'public', 'avatar-parts')

// Группа = варианты одной вещи: crown-1, crown-2, crown-3 → «crown». Сначала выбирается группа (с весом редкости), потом случайный вариант внутри.
type Part = { files: string[]; weight: number; group: string }
let listing: Record<string, Part[]> | null = null
const list = (): Record<string, Part[]> => {
	if (listing) return listing
	const out: Record<string, Part[]> = {}
	for (const s of SLOTS) {
		let files: string[] = []
		try { files = fs.readdirSync(path.join(DIR, s.id)).filter((f) => /\.(webp|png)$/i.test(f)).sort() } catch { /* папки нет */ }
		const groups = new Map<string, Part>()
		for (const f of files) {
			const base = f.replace(/\.(webp|png)$/i, '')
			const parts = base.split('.')
			const rarity = parts.length > 1 ? parts[parts.length - 1] : ''
			const group = parts[0].replace(/-\d+$/, '')
			const g = groups.get(group)
			if (g) g.files.push(f)
			else groups.set(group, { files: [f], weight: RARITY[rarity] ?? 1, group })
		}
		out[s.id] = Array.from(groups.values())
	}
	listing = out
	return out
}

// FNV-1a + mulberry32: одна строка → один и тот же поток случайных чисел
const rng = (seed: string) => {
	let h = 2166136261
	for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) }
	let a = h >>> 0
	return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const pickWeighted = (parts: Part[], r: number): Part => {
	const sum = parts.reduce((s, p) => s + p.weight, 0)
	let x = r * sum
	for (const p of parts) { x -= p.weight; if (x <= 0) return p }
	return parts[parts.length - 1]
}

// Фоны: [основной, лучи]; лучи расходятся из-за головы
const BACKGROUNDS: [string, string][] = [
	['#78C4FA', '#96D6FF'], ['#FFAA28', '#FFC450'], ['#E0323A', '#E84A50'], ['#4A9A32', '#5BB43C'],
	['#8E5BD6', '#A478E6'], ['#1FA9A0', '#3CC2B8'], ['#1B262C', '#24323A'], ['#E0558F', '#EA73A6'],
]
const rays = (c1: string, c2: string) => {
	const n = 14, cx = 256, cy = 200
	let d = `<rect width="512" height="512" fill="${c1}"/>`
	for (let i = 0; i < n; i++) {
		const a0 = (2 * Math.PI * i) / n, a1 = a0 + Math.PI / n
		d += `<polygon points="${cx},${cy} ${(cx + 900 * Math.cos(a0)).toFixed(1)},${(cy + 900 * Math.sin(a0)).toFixed(1)} ${(cx + 900 * Math.cos(a1)).toFixed(1)},${(cy + 900 * Math.sin(a1)).toFixed(1)}" fill="${c2}"/>`
	}
	return d
}

const uri = new Map<string, string>()
const dataUri = (slot: string, file: string) => {
	const k = `${slot}/${file}`
	let v = uri.get(k)
	if (!v) {
		const buf = fs.readFileSync(path.join(DIR, slot, file))
		v = `data:image/${file.toLowerCase().endsWith('.png') ? 'png' : 'webp'};base64,${buf.toString('base64')}`
		uri.set(k, v)
	}
	return v
}

// Есть ли смысл включать конструктор: тело и хотя бы две детали других слоёв
export const layeredAvatarReady = (): boolean => {
	const l = list()
	return (l.body?.length ?? 0) > 0 && SLOTS.filter((s) => s.id !== 'body').reduce((n, s) => n + (l[s.id]?.length ?? 0), 0) >= 2
}

type Chosen = { slot: string; file: string; group: string }
// Ключ с выбранным образом (lib/janitor.ts): w_g-3_c-apron-1_e-broom-3_b-wheat-2 — детали не случайные, а ровно названные.
const LOADOUT_SLOT: Record<string, string> = { c: 'clothes', r: 'hair', f: 'face', b: 'beak', h: 'hat', e: 'extra' }
const parseLoadout = (seed: string, l: Record<string, Part[]>): { bg: number; chosen: Chosen[] } => {
	let bg = 3
	const want = new Map<string, string>()
	for (const token of seed.slice(2).split('_')) {
		const code = token[0], id = token.slice(2)
		if (code === 'g') bg = Math.abs(Math.trunc(Number(id)) || 0) % BACKGROUNDS.length
		else if (LOADOUT_SLOT[code]) want.set(LOADOUT_SLOT[code], id)
	}
	const chosen: Chosen[] = []
	for (const s of SLOTS) {
		const id = s.id === 'body' ? 'student' : want.get(s.id)
		if (!id) continue
		for (const p of l[s.id] ?? []) {
			const file = p.files.find((f) => f.split('.')[0] === id)
			if (file) { chosen.push({ slot: s.id, file, group: p.group }); break }
		}
	}
	return { bg, chosen }
}

export const renderLayeredAvatar = (seed: string): string | null => {
	if (!layeredAvatarReady()) return null
	const l = list(), r = rng(seed)
	const loadout = seed.startsWith('w_') ? parseLoadout(seed, l) : null
	const [c1, c2] = BACKGROUNDS[loadout ? loadout.bg : Math.floor(r() * BACKGROUNDS.length)]
	let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${rays(c1, c2)}`
	// Сначала выбираем детали всех слотов (порядок бросков фиксирован), потом рисуем: с шапкой хохолок тела не торчит (body-bald)
	const chosen: Chosen[] = loadout ? loadout.chosen : []
	for (const s of loadout ? [] : SLOTS) {
		const parts = l[s.id] ?? []
		const roll = r(), pick = r(), variant = r() // броски делаем всегда, чтобы набор деталей не «плыл» при добавлении новых файлов в другие слоты
		if (!parts.length || roll >= s.chance) continue
		const p = pickWeighted(parts, pick)
		chosen.push({ slot: s.id, file: p.files[Math.floor(variant * p.files.length)], group: p.group })
	}
	const hat = chosen.find((c) => c.slot === 'hat')
	// В одежде гусь «отъезжает» назад (×0.8), иначе от неё видна только узкая полоска. Слой одежды 640×640 (см. fit_part.py neck=).
	// От тела под одеждой остаются голова и шея: родные косынка и куртка спрятаны.
	const dressed = chosen.some((c) => c.slot === 'clothes')
	let aside = ''
	if (dressed) svg += `<clipPath id="neck"><path d="M0 0H512V395H335L331 425L325 456L307 471L285 480L262 482L243 476L230 462L232 448L243 425L255 400L257 395H0Z"/></clipPath><g transform="translate(51.2 8) scale(0.8)">`
	for (const c of chosen) {
		let folder = c.slot, file = c.file
		// под шапкой (кроме нимба) и под причёской родной хохолок тела не торчит
		if (c.slot === 'body' && ((hat && hat.group !== 'halo') || chosen.some((x) => x.slot === 'hair')) && fs.existsSync(path.join(DIR, 'body-bald', file))) folder = 'body-bald'
		const href = dataUri(folder, file)
		if (c.slot === 'clothes') svg += `<image href="${href}" x="-64" width="640" height="640"/>`
		else if (c.slot === 'extra') aside += `<image href="${href}" width="512" height="512"/>` // стоит рядом: не отъезжает вместе с гусём
		else svg += `<image href="${href}" width="512" height="512"${c.slot === 'body' && dressed ? ' clip-path="url(#neck)"' : ''}/>`
	}
	svg += (dressed ? '</g>' : '') + aside
	return svg + '</svg>'
}
