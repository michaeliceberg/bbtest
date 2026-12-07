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
import { BACKDROPS, DEFAULT_BACKDROP, backdropByKey } from '@/lib/avatar-backdrops'
import { CAREER_ITEM_IDS } from '@/lib/careerGear'
import { PIZZA_HAT } from '@/lib/wardrobe'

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

const uri = new Map<string, string>()
const fileUri = (file: string) => {
	let v = uri.get(file)
	if (!v) {
		v = `data:image/${file.toLowerCase().endsWith('.png') ? 'png' : 'webp'};base64,${fs.readFileSync(file).toString('base64')}`
		uri.set(file, v)
	}
	return v
}
const dataUri = (slot: string, file: string) => fileUri(path.join(DIR, slot, file))

// Есть ли смысл включать конструктор: тело и хотя бы две детали других слоёв
export const layeredAvatarReady = (): boolean => {
	const l = list()
	return (l.body?.length ?? 0) > 0 && SLOTS.filter((s) => s.id !== 'body').reduce((n, s) => n + (l[s.id]?.length ?? 0), 0) >= 2
}

type Chosen = { slot: string; file: string; group: string }

// Свои картинки уровней пока выключены: предмет остаётся тем же, уровень виден по эффектам. Вернёмся к картинкам — включить.
const TROPHY_STAGE_PICTURES = false
// Выросший трофей: крупнее, со свечением и звёздами, у легенды ещё и золотые лучи. Если нарисована своя картинка ступени
// (public/avatar-parts/extra-grown/<имя>-s1.webp, -s2.webp), берём её.
const star = (x: number, y: number, r: number, fill: string) =>
	`<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}" stroke="#3A2A10" stroke-width="2"/>`
// behind — лучи и свечение (под гусём, чтобы не засвечивали лицо), front — сам предмет и звёзды
const renderTrophy = (file: string, stage: number): { behind: string; front: string } => {
	const grown = path.join(DIR, 'extra-grown', `${file.split('.')[0]}-s${stage}.webp`)
	// extra-shadow — тот же предмет с тенями и ореолом, чтобы не сливался с фоном (docs/avatars/tools/build_item_shadow.py)
	const shaded = path.join(DIR, 'extra-shadow', file)
	const href = TROPHY_STAGE_PICTURES && stage > 0 && fs.existsSync(grown) ? fileUri(grown) : fs.existsSync(shaded) ? fileUri(shaded) : dataUri('extra', file)
	const x = [392, 384, 376][stage] ?? 392, k = [1.2, 1.3, 1.4][stage] ?? 1.2
	const color = stage > 1 ? '#FFD66B' : '#E6F4FF'
	const glow = stage ? `<radialGradient id="tg"><stop offset="0" stop-color="${color}" stop-opacity="0.85"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="360" r="${stage > 1 ? 170 : 130}" fill="url(#tg)"/>` : ''
	const stars = stage ? star(x - 92, 300, 18, color) + star(x + 62, 236, 24, color) + (stage > 1 ? star(x - 40, 214, 14, color) + star(x + 88, 372, 16, color) : '') : ''
	const rays = stage > 1 ? `<g fill="${color}" opacity="0.45">${Array.from({ length: 10 }, (_, i) => `<path d="M${x} 350L${x - 17} 140H${x + 17}Z" transform="rotate(${i * 36 + 12} ${x} 350)"/>`).join('')}</g>` : ''
	return { behind: rays + glow, front: `<image href="${href}" width="512" height="512" transform="translate(${x} 450) scale(${k}) translate(-408 -470)"/>${stars}` }
}
// Ключ с выбранным образом (lib/janitor.ts): w_g-3_c-apron-1_e-broom-3_b-wheat-2 — детали не случайные, а ровно названные.
const LOADOUT_SLOT: Record<string, string> = { c: 'clothes', r: 'hair', f: 'face', b: 'beak', h: 'hat', e: 'extra' }
const parseLoadout = (seed: string, l: Record<string, Part[]>): { bg: string; stage: number; chosen: Chosen[] } => {
	let bg = DEFAULT_BACKDROP, stage = 0
	const want = new Map<string, string>()
	for (const token of seed.slice(2).split('_')) {
		const code = token[0], id = token.slice(2)
		if (code === 'g') { if (backdropByKey(id)) bg = id }
		else if (code === 's') stage = id === '2' ? 2 : id === '1' ? 1 : 0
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
	return { bg, stage, chosen }
}

export const renderLayeredAvatar = (seed: string): string | null => {
	if (!layeredAvatarReady()) return null
	const l = list(), r = rng(seed)
	const loadout = seed.startsWith('w_') ? parseLoadout(seed, l) : null
	// случайному гусю достаются только бесплатные фоны (цветные лучи); бросок кости один и тот же, ключи не «переезжают»
	const free = BACKDROPS.filter((b) => b.price === 'free')
	const backdrop = (loadout ? backdropByKey(loadout.bg) : free[Math.floor(r() * free.length)]) ?? free[0]
	// фон-картинку вшиваем в сам SVG: из <img> внешние файлы не подгружаются
	const back = backdrop.image ? `<image href="${fileUri(path.join(process.cwd(), 'public', backdrop.image))}" width="512" height="512"/>` : backdrop.svg()
	let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${back}`
	// Сначала выбираем детали всех слотов (порядок бросков фиксирован), потом рисуем: с шапкой хохолок тела не торчит (body-bald)
	const chosen: Chosen[] = loadout ? loadout.chosen : []
	for (const s of loadout ? [] : SLOTS) {
		const parts = (l[s.id] ?? []).filter((p) => !CAREER_ITEM_IDS.has(p.group) && p.group !== PIZZA_HAT) // вещи профессий и приз легенды надо заслужить
		const roll = r(), pick = r(), variant = r() // броски делаем всегда, чтобы набор деталей не «плыл» при добавлении новых файлов в другие слоты
		if (!parts.length || roll >= s.chance) continue
		const p = pickWeighted(parts, pick)
		chosen.push({ slot: s.id, file: p.files[Math.floor(variant * p.files.length)], group: p.group })
	}
	const hat = chosen.find((c) => c.slot === 'hat')
	// В одежде гусь «отъезжает» назад (×0.72), иначе от неё видна только узкая полоска. Слой одежды 768×768 (см. fit_part.py neck=).
	// От тела под одеждой остаются голова и шея: родные косынка и куртка спрятаны.
	const dressed = chosen.some((c) => c.slot === 'clothes')
	let aside = '', behind = ''
	const head = svg.length // сюда, сразу после фона, встанет то, что должно быть под гусём
	if (dressed) svg += `<clipPath id="neck"><path d="M0 0H512V395H335L331 425L325 456L307 471L285 480L262 482L243 476L230 462L232 448L243 425L255 400L257 395H0Z"/></clipPath><g transform="translate(71.7 0) scale(0.72)">`
	for (const c of chosen) {
		let folder = c.slot, file = c.file
		// под шапкой (кроме нимба) и под причёской родной хохолок тела не торчит
		if (c.slot === 'body' && ((hat && hat.group !== 'halo') || chosen.some((x) => x.slot === 'hair')) && fs.existsSync(path.join(DIR, 'body-bald', file))) folder = 'body-bald'
		const href = dataUri(folder, file)
		if (c.slot === 'clothes') svg += `<image href="${href}" x="-128" width="768" height="768"/>`
		else if (c.slot === 'extra') { const t = renderTrophy(c.file, loadout?.stage ?? 0); behind += t.behind; aside += t.front } // стоит рядом: не отъезжает вместе с гусём; крупнее и ближе к центру, чтобы круг не обрезал
		else svg += `<image href="${href}" width="512" height="512"${c.slot === 'body' && dressed ? ' clip-path="url(#neck)"' : ''}/>`
	}
	svg += (dressed ? '</g>' : '') + aside
	return svg.slice(0, head) + behind + svg.slice(head) + '</svg>'
}
