// lib/janitor.ts
//
// «Приём на должность дворника» — стартовый образ гуся (этап 1 кастомизации). Образ записывается прямо в ключ аватарки:
//   /api/avatar/w_g-3_c-apron-1_e-broom-3_b-wheat-2   (g — фон, c — одежда, e — рядом, b — в клюве)
// поэтому все места, где показывается userImageSrc (рейтинг, банды…), работают без правок. Рисует lib/avatar-parts.ts.

import { avatarUrl } from '@/lib/avatar'

export type JanitorKey = 'clothes' | 'extra' | 'beak'
export type JanitorChoice = Partial<Record<JanitorKey, string>>
type Option = { id: string; name: string; joke: string }
export type JanitorStep = { key: JanitorKey; title: string; next: string; options: Option[] }

export const JANITOR_STEPS: JanitorStep[] = [
    {
        key: 'clothes', title: 'Выдаём фартук', next: 'Фартук сидит',
        options: [
            { id: 'apron-1', name: 'С карманом', joke: 'Карман есть, денег нет. Закон сохранения пустоты' },
            { id: 'apron-2', name: 'Боевой', joke: 'Пятна по броуновскому движению. Так и было' },
            { id: 'apron-3', name: 'С лямками', joke: 'Натяжение лямок в норме, самооценка тоже' },
        ],
    },
    {
        key: 'extra', title: 'Бери инвентарь', next: 'Инвентарь принят',
        options: [
            { id: 'broom-3', name: 'Метла', joke: 'Сила трения теперь работает на тебя' },
            { id: 'tea-3', name: 'Чай', joke: 'Чай остывает. Это теплообмен, смирись' },
            { id: 'books-1', name: 'Книжки', joke: 'Потенциальная энергия стопки: пока не уронил' },
        ],
    },
    {
        key: 'beak', title: 'Что в клюв?', next: 'Выхожу на смену',
        options: [
            { id: 'feather-2', name: 'Перо', joke: 'Падает медленно. В вакууме было бы без шансов' },
            { id: 'twig-1', name: 'Веточка', joke: 'Фотосинтез прямо во рту. Эко-вайб' },
            { id: 'wheat-2', name: 'Колосок', joke: 'Жуёшь колосок — выглядишь как мудрец на чилле' },
        ],
    },
]

export const JANITOR_BG_COUNT = 8
const CODE: Record<JanitorKey, string> = { clothes: 'c', extra: 'e', beak: 'b' }

export const janitorUrl = (bg: number, choice: JanitorChoice): string =>
    avatarUrl(['w', `g-${bg}`, ...JANITOR_STEPS.flatMap((s) => (choice[s.key] ? [`${CODE[s.key]}-${choice[s.key]}`] : []))].join('_'))

// Текущий образ из адреса аватарки (для «Переодеть»)
export const parseJanitorUrl = (url: string): { bg: number | null; choice: JanitorChoice } => {
    const seed = url.split('/').pop() ?? ''
    const choice: JanitorChoice = {}
    let bg: number | null = null
    if (seed.startsWith('w_')) {
        for (const token of seed.slice(2).split('_')) {
            const code = token[0], id = token.slice(2)
            if (code === 'g') bg = Number(id)
            const step = JANITOR_STEPS.find((s) => CODE[s.key] === code && s.options.some((o) => o.id === id))
            if (step) choice[step.key] = id
        }
    }
    return { bg, choice }
}

// Сервер принимает только полный набор из списка выше
export const isValidJanitorChoice = (bg: number, choice: JanitorChoice): boolean =>
    Number.isInteger(bg) && bg >= 0 && bg < JANITOR_BG_COUNT && JANITOR_STEPS.every((s) => s.options.some((o) => o.id === choice[s.key]))
