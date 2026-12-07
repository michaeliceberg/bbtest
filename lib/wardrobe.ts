// lib/wardrobe.ts
//
// Гардероб гуся (этап 2 кастомизации): каталог вещей, цены и сборка адреса аватарки из надетого.
// Имя вещи = имя файла слоя в public/avatar-parts/<слот>/ без метки редкости; картинка для витрины — public/avatar-icons/<имя>.webp.
// Цены прикинуты по заработку активного ученика (2026-12): ~100–300 монет и ~10–30 гемов в день; еда котика 129–375 монет.
// Эпические (корона, нимб) не продаются — только из кейсов (этап 3).

import { avatarUrl } from '@/lib/avatar'
import { BACKDROPS, DEFAULT_BACKDROP, backdropByKey } from '@/lib/avatar-backdrops'
import { CAREER_GEAR } from '@/lib/careerGear'

export const PIZZA_HAT = 'pizzalegend'

export type Slot = 'clothes' | 'hat' | 'face' | 'hair' | 'beak' | 'extra' | 'bg'
// фон есть всегда и хранится отдельно, остальные места могут быть пустыми
export type WornSlot = Exclude<Slot, 'bg'>
export const SLOT_TABS: { slot: Slot; title: string; code: string }[] = [
    { slot: 'clothes', title: 'Одежда', code: 'c' },
    { slot: 'hat', title: 'Шапки', code: 'h' },
    { slot: 'face', title: 'Очки', code: 'f' },
    { slot: 'hair', title: 'Волосы', code: 'r' },
    { slot: 'beak', title: 'В клюв', code: 'b' },
    { slot: 'extra', title: 'Предмет', code: 'e' },
    { slot: 'bg', title: 'Фон', code: 'g' },
]

// level — вещь профессии: не продаётся, открывается с уровнем (lib/careerGear.ts)
export type Price = { coins: number } | { gems: number } | { level: number } | 'case' | 'free' | 'pizza'
export type WardrobeItem = { id: string; slot: Slot; name: string; price: Price }

// [группа, название, сколько вариантов (0 — один файл без номера), цена]
type Group = [string, string, number, Price]
const GROUPS: Record<WornSlot, Group[]> = {
    clothes: [
        ['apron', 'Фартук', 3, { coins: 150 }],
        ['sailor', 'Тельняшка', 2, { coins: 450 }],
        ['sweater', 'Свитер с оленем', 4, { coins: 550 }],
        ['labcoat', 'Халат учёного', 4, { coins: 600 }],
        ['kitchel', 'Китель', 4, { coins: 700 }],
        ['vest', 'Жилетка с бабочкой', 3, { coins: 800 }],
        ['robe', 'Мантия', 2, { gems: 60 }],
        ['scarf', 'Факультетский шарф', 1, { gems: 90 }],
    ],
    hat: [
        ['paper', 'Треуголка из бумаги', 3, { coins: 300 }],
        ['hardhat', 'Каска', 3, { coins: 500 }],
        ['nightcap', 'Колпак с помпоном', 2, { coins: 600 }],
        ['beret', 'Берет', 3, { coins: 600 }],
        ['ushanka', 'Ушанка', 1, { coins: 800 }],
        ['graduate', 'Шапка выпускника', 3, { gems: 70 }],
        ['pilot', 'Шлем лётчика', 1, { gems: 80 }],
        ['wizard', 'Колпак волшебника', 3, { gems: 100 }],
        ['crown', 'Корона', 3, 'case'],
        ['halo', 'Нимб', 3, 'case'],
        // секретная вещь легенды пиццы: выдаётся за одобренное фото (actions/pizza-legend.ts)
        [PIZZA_HAT, 'Колпак легенды пиццы', 0, 'pizza'],
    ],
    face: [
        ['round', 'Круглые очки', 0, { coins: 300 }],
        ['sunglasses', 'Тёмные очки', 0, { coins: 400 }],
        ['glasses-3d', '3D-очки', 0, { coins: 500 }],
        ['welder', 'Очки сварщика', 0, { coins: 600 }],
        ['aviators', 'Авиаторы', 0, { gems: 40 }],
        ['monocle', 'Монокль', 0, { gems: 70 }],
    ],
    hair: [
        ['ginger', 'Рыжий чуб', 2, { coins: 300 }],
        ['bun', 'Пучок', 1, { coins: 350 }],
        ['slick', 'Блонд-кок', 1, { coins: 500 }],
        ['curls', 'Кудри', 2, { gems: 50 }],
    ],
    beak: [
        ['feather', 'Перо', 2, { coins: 150 }],
        ['twig', 'Веточка', 2, { coins: 150 }],
        ['wheat', 'Колосок', 2, { coins: 150 }],
        ['pencil', 'Карандаш', 1, { coins: 200 }],
        ['lollipop', 'Леденец', 2, { coins: 250 }],
        ['thermometer', 'Градусник', 1, { coins: 300 }],
        ['whistle', 'Свисток', 1, { coins: 350 }],
        ['pipe', 'Мыльная трубка', 1, { gems: 40 }],
    ],
    extra: [
        ['broom', 'Метла', 3, { coins: 150 }],
        ['tea', 'Чай', 3, { coins: 150 }],
        ['books', 'Книжки', 1, { coins: 150 }],
        ['potion', 'Колба', 2, { coins: 450 }],
        ['wand', 'Палочка', 3, { gems: 60 }],
        ['owl', 'Сова', 3, { gems: 150 }],
    ],
}

export const bgItemId = (key: string) => `bg-${key}`

export const WARDROBE: WardrobeItem[] = [
    ...SLOT_TABS.flatMap(({ slot }) => slot === 'bg' ? [] :
        GROUPS[slot].flatMap(([group, name, n, price]) =>
            n === 0 ? [{ id: group, slot: slot as Slot, name, price }]
                : Array.from({ length: n }, (_, i) => ({ id: `${group}-${i + 1}`, slot: slot as Slot, name: n > 1 ? `${name} ${i + 1}` : name, price })),
        ),
    ),
    ...CAREER_GEAR.flatMap((g): WardrobeItem[] => (['clothes', 'extra'] as const).flatMap((slot) => {
        const gear = g[slot]
        return gear ? [{ id: gear[0], slot, name: gear[1], price: { level: g.level } }] : []
    })),
    ...BACKDROPS.map((b): WardrobeItem => ({ id: bgItemId(b.key), slot: 'bg', name: b.name, price: b.price })),
]
export const wardrobeItem = (id: string): WardrobeItem | undefined => WARDROBE.find((x) => x.id === id)

export type Outfit = Partial<Record<WornSlot, string>>

// Адрес аватарки: /api/avatar/w_g-atom_c-apron-1_e-broom-3 (рисует lib/avatar-parts.ts). s-1, s-2 — ступень роста трофея.
export const outfitUrl = (bg: string, outfit: Outfit, stage = 0): string =>
    avatarUrl(['w', `g-${bg}`, ...SLOT_TABS.flatMap((t) => (t.slot !== 'bg' && outfit[t.slot] ? [`${t.code}-${outfit[t.slot]}`] : [])), ...(stage > 0 && outfit.extra ? [`s-${stage}`] : [])].join('_'))

export const parseOutfitUrl = (url: string): { bg: string; outfit: Outfit } | null => {
    const seed = url.split('/').pop() ?? ''
    if (!seed.startsWith('w_')) return null
    const outfit: Outfit = {}
    let bg = DEFAULT_BACKDROP
    for (const token of seed.slice(2).split('_')) {
        const code = token[0], id = token.slice(2)
        if (code === 'g') { if (backdropByKey(id)) bg = id; continue }
        const item = wardrobeItem(id)
        if (item && item.slot !== 'bg' && SLOT_TABS.some((t) => t.code === code && t.slot === item.slot)) outfit[item.slot] = id
    }
    return { bg, outfit }
}
