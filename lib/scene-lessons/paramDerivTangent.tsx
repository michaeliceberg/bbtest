'use client'

// Параметр, часть 11 (ЕГЭ №18): касание через производную.
// y = −4x + 4a + 3 и y = x² + 2x − 3: условие касания f = g и f′ = g′.
// f′ = g′: −4 = 2x + 2, x = −3; g(−3) = 0; 12 + 4a + 3 = 0, a = −15/4.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

const fmt = (v: number) => v.toFixed(2).replace(/\.?0+$/, '').replace('.', ',').replace('-', '−')
const WIN: ParamGameProps['win'] = { x: [-7, 3], y: [-5, 9] }
const g = (x: number) => x * x + 2 * x - 3
const disc = (a: number) => 60 + 16 * a
const hits = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const xs = d === 0 ? [-3] : [(-6 - Math.sqrt(d)) / 2, (-6 + Math.sqrt(d)) / 2]
    return xs.map((x) => ({ x, y: g(x) })).filter((p) => p.x >= WIN.x[0] && p.x <= WIN.x[1])
}
const count = (a: number) => (disc(a) < 0 ? 0 : disc(a) === 0 ? 1 : 2)
const isA = (a: number) => Math.abs(a + 3.75) < 1e-9

const SCENES: Scene[] = [
    {
        title: 'Касание: совпали и значение, и наклон', next: 'Ловим касание ползунком', parts: [
            { t: 'say', text: 'Прямая и парабола: когда одна общая точка?', keep: true },
            { t: 'card', title: 'ПАРАБОЛА И ПРЯМАЯ', tex: 'y = x^2 + 2x - 3,\\quad y = -4x + 4a + 3' },
            game('Прямая и парабола', {
                win: WIN, range: [-6, 1], step: 0.25, init: 1, eq: (c, a) => <>y = −4x + 4·({fmt(a)}) + 3</>,
                line: (a) => ({ k: -4, b: 4 * a + 3 }), curves: [{ f: g }], dots: hits, info: (a) => `Общих точек: ${count(a)}`,
                goals: [
                    { text: 'Сделай две общие точки', ok: (a) => count(a) === 2, note: 'Прямая режет параболу' },
                    { text: 'Поймай касание', ok: isA, note: 'Одна общая точка (−3; 0): прямая касается. Здесь a = −3,75' },
                    { text: 'Уведи прямую мимо параболы', ok: (a) => count(a) === 0, note: 'Прямая ниже: пересечений нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['В точке касания значения равны', 'И наклоны тоже равны', 'Наклон параболы — это производная'] },
            { t: 'ack', label: 'Понял, у касания совпадают и значения, и наклоны' },
            choice([
                { prompt: 'Что равно в точке касания у двух графиков?', options: ['Значения и производные', 'Только значения', 'Только производные', 'Оси x'], correct: 'Значения и производные', hint: 'Графики встретились и пошли в одну сторону', compact: true },
            ]),
        ],
    },
    {
        title: 'Где наклон параболы равен −4', next: 'Нашли точку касания по наклону', parts: [
            { t: 'say', text: 'Наклон параболы $y = x^2 + 2x - 3$ — производная $2x + 2$', keep: true },
            { t: 'say', text: 'Нужен наклон $-4$: тогда $2x + 2 = -4$' },
            game('Касательная едет по параболе', {
                win: WIN, range: [-6, 2], step: 0.5, init: 1, eq: (c, x) => <>точка касания x = {fmt(x)}, наклон {fmt(2 * x + 2)}</>,
                line: (x) => ({ k: 2 * x + 2, b: g(x) - (2 * x + 2) * x }), curves: [{ f: g }], dots: (x) => [{ x, y: g(x) }],
                goals: [
                    { text: 'Найди точку, где наклон равен 2', ok: (x) => x === 0, note: '2 · 0 + 2 = 2' },
                    { text: 'Найди точку, где наклон равен −4', ok: (x) => x === -3, note: '2 · (−3) + 2 = −4. Точка касания: x = −3' },
                ],
            }),
            { t: 'say', text: 'Точка $x = -3$, значение параболы $g(-3) = 0$' },
            { t: 'say', text: 'Прямая проходит через неё: $12 + 4a + 3 = 0$' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Наклон прямой $-4$ → $2x + 2 = -4$ → $x = -3$', 'Подставили в параболу: $0$', 'Из $12 + 4a + 3 = 0$ получаем $a = -3{,}75$'] },
            { t: 'ack', label: 'Понял, a равно минус три целых семьдесят пять сотых' },
            choice([
                { prompt: 'Парабола $y = x^2$, нужен наклон $6$. Где точка касания?', options: ['$x = 3$', '$x = 6$', '$x = 12$', '$x = 1$'], correct: '$x = 3$', hint: 'Производная 2x равна 6 при x = 3', compact: true },
                { prompt: 'Касательная должна быть горизонтальной. Куда смотрим?', options: ['На вершину параболы', 'На ось y', 'На пересечение с осью', 'Плачем и сдаёмся'], correct: 'На вершину параболы', hint: 'В вершине наклон равен нулю', compact: true },
            ]),
        ],
    },
]

export const PARAM_DERIV_TANGENT: SceneLesson = {
    question: 'Касание через производную',
    mascot: 'Совпали и значения, и наклоны',
    last: 'Касание через производную поймано',
    scenes: SCENES,
    trials: [
        { tag: 'Условие', text: 'Что должно совпасть в точке касания?', options: ['Значения и производные', 'Только значения', 'Только производные', 'Ничего'], answer: 'Значения и производные', hint: 'Общая точка и общий наклон' },
        { tag: 'Производная', text: 'Производная $x^2 + 2x - 3$?', options: ['$2x + 2$', '$2x - 3$', '$x + 2$', '$2x$'], answer: '$2x + 2$', hint: 'Квадрат даёт 2x, 2x даёт 2, число пропадает' },
        { tag: 'Наклон', text: 'При каком $x$ наклон $x^2 + 2x - 3$ равен $-4$?', options: ['$-3$', '$3$', '$-1$', '$-6$'], answer: '$-3$', hint: '2x + 2 = −4' },
        { tag: 'Значение', text: 'Чему равна парабола $x^2 + 2x - 3$ при $x = -3$?', options: ['$0$', '$-3$', '$12$', '$9$'], answer: '$0$', hint: '9 − 6 − 3 = 0' },
        { tag: 'Точка', text: 'Парабола $y = x^2$, наклон $4$. Точка касания?', options: ['$x = 2$', '$x = 4$', '$x = 8$', '$x = 1$'], answer: '$x = 2$', hint: 'Производная 2x равна 4' },
        { tag: 'Вершина', text: 'Какой наклон у касательной в вершине?', options: ['$0$', '$1$', '$-1$', 'Бесконечный'], answer: '$0$', hint: 'В вершине касательная горизонтальная' },
        { tag: 'Ответ', text: 'При каком $a$ прямая $y = -4x + 4a + 3$ касается параболы $y = x^2 + 2x - 3$?', options: ['$-3{,}75$', '$3{,}75$', '$-4$', '$0$'], answer: '$-3{,}75$', hint: '12 + 4a + 3 = 0' },
        dessert('Где у тебя сегодня совпали и значение, и наклон?', ['В настроении и в плане', 'В кофе и в бодрости', 'В учёбе и в мемах', 'Во всём, я идеален']),
    ],
}
