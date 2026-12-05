// lib/trophies.ts
//
// Механики трофеев профессий (lib/careerGear.ts, extra): урожай раз в день, рост от уроков и полка с кейсами.
// Без серверного кода: правила нужны и странице /trophies, и серверу (lib/trophyServer.ts, actions/trophies.ts).

import { CAREER_GEAR } from '@/lib/careerGear'

export type Trophy = { id: string; name: string; level: number; harvest: string }

// что «приносит» трофей, когда с него собирают урожай
const HARVEST: Record<string, string> = {
    'pizza-tower': 'Коробка сверху оказалась с чаевыми',
    'giant-bubble': 'Пузырь лопнул, а внутри монеты',
    'pickles': 'Рассол созрел. Осмос отработал смену',
    'icecream-tower': 'Восьмой шарик продан по двойной цене',
    'pretzel': 'Из трёх дырок выпала сдача',
    'big-fish': 'Рыба поделилась тайником',
    'cactus': 'Кактус сменил причёску и получил гонорар',
    'latte': 'В пенке нарисовалась монетка',
    'honey': 'Пчела принесла мёд и квитанцию',
    'taxi-car': 'Такси накатало за смену',
    'rescued-kitten': 'Котик нашёл клад в каске',
    'cheese-wheel': 'В дырке сыра кто-то спрятал заначку',
    'choco-rabbit': 'Золотая лента подорожала',
    'sunflower': 'Семечки посчитаны и проданы по Фибоначчи',
    'octopus': 'Осьминог отдал жемчуг на время',
    'rabbit-hat': 'Из шляпы достали не кролика, а монеты',
    'turntable': 'Трек зашёл, донаты капают',
    'music-box': 'Шкатулка сыграла и звякнула',
    'golden-boot': 'Премия за гол по параболе',
    'ramen': 'На дне таза лежал бонус',
    'cannon': 'Пушка выстрелила конфетти и монетами',
    'guitar': 'Соседи заплатили за тишину',
    'film-award': 'Кассовые сборы пришли',
    'piggy': 'Проценты капнули. Сложные, конечно',
    'diamond': 'Алмаз сверкнул так, что насыпали монет',
    'jar-blackhole': 'Дыра вернула кое-что из поглощённого',
    'baby-giraffe': 'Жирафёнок достал монеты с верхней полки',
    'parrot-chest': 'Попугай не выдержал и отсыпал золота',
    'space-potato': 'Урожай картошки с орбиты',
    'baby-dragon': 'Дракончик поделился. Один раз',
    'diamond-broom': 'Подмёл и нашёл. Классика',
}

export const TROPHIES: Trophy[] = CAREER_GEAR.flatMap((g) =>
    g.extra ? [{ id: g.extra[0], name: g.extra[1], level: g.level, harvest: HARVEST[g.extra[0]] ?? 'Урожай собран' }] : [],
)
export const trophyById = (id: string | undefined): Trophy | undefined => TROPHIES.find((t) => t.id === id)

// Уровни трофея: сколько уроков тренажёра нужно пройти с трофеем рядом. Картинка предмета та же, с уровнем растут размер, эффекты и урожай
export const GROWTH_STEPS = [0, 5, 15] as const
export const STAGE_NAMES = ['Новичок', 'Подрос', 'Легенда'] as const
export type Stage = 0 | 1 | 2
export const stageOf = (growth: number): Stage => (growth >= GROWTH_STEPS[2] ? 2 : growth >= GROWTH_STEPS[1] ? 1 : 0)
export const nextStep = (growth: number): number | null => GROWTH_STEPS.find((s) => s > growth) ?? null

// Урожай в монетах: чем взрослее трофей, тем щедрее
export const HARVEST_RANGE: [number, number][] = [[10, 15], [16, 22], [23, 30]]
export const rollHarvest = (stage: Stage, r = Math.random()): number => {
    const [from, to] = HARVEST_RANGE[stage]
    return from + Math.floor(r * (to - from + 1))
}

// Полка: за каждые SHELF_EVERY собранных трофеев редкий кейс
export const SHELF_EVERY = 5
export const SHELF_MILESTONES = Array.from({ length: Math.floor(TROPHIES.length / SHELF_EVERY) }, (_, i) => (i + 1) * SHELF_EVERY)

export type TrophyState = {
    // свои трофеи и сколько уроков каждый вырос
    growth: Record<string, number>
    harvestedToday: boolean
    lessonToday: boolean
    // вехи полки, кейсы за которые уже открыты
    opened: number[]
}
