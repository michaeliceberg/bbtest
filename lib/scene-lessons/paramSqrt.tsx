'use client'

// Параметр, часть 12 (ЕГЭ №18): корень. Сдвиги √x + a и √(x + a), отражения −√x, √−x, −√−x, пересечение с y = a.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import type { Cv } from './line'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-7, 9], y: [-5, 5] }
const root = (sx: number, sy: number, dx = 0, dy = 0): Cv => ({
    f: (x) => sy * Math.sqrt(Math.max(0, sx * (x - dx))) + dy,
    from: sx > 0 ? dx : dx - 16, to: sx > 0 ? dx + 16 : dx,
})
const FORMS = ['√x', '−√x', '√−x', '−√−x']
const SIGNS: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]]

const SCENES: Scene[] = [
    {
        title: 'Корень едет вверх и вниз', next: 'Число после корня двигает вверх-вниз', parts: [
            { t: 'say', text: 'Корень — половинка параболы, лежащей на боку', keep: true },
            { t: 'card', title: 'КОРЕНЬ', tex: 'y = \\sqrt{x} + 2' },
            game('Корень вверх-вниз', {
                win: WIN, range: [-3, 3], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>y = √x + {v}</>, (v) => <>y = √x − {v}</>),
                curves: (a) => [root(1, 1, 0, a)], dots: (a) => [{ x: 0, y: a }], info: (a) => `Начало корня: (0; ${a})`.replace('-', '−'),
                goals: [
                    { text: 'Подними начало корня на высоту 2', ok: (a) => a === 2, note: 'Плюс — выше' },
                    { text: 'Опусти начало корня на −3', ok: (a) => a === -3, note: 'Минус — ниже' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$\\sqrt{x} + 2$ — всё выше на 2', '$\\sqrt{x} - 3$ — всё ниже на 3', 'Корень начинается в одной точке'] },
            { t: 'ack', label: 'Понял, число после корня — вверх или вниз' },
        ],
    },
    {
        title: 'Число под корнем', next: 'Число под корнем двигает вбок', parts: [
            { t: 'say', text: 'Число под корнем двигает вбок: приравняй его к нулю', keep: true },
            game('Корень вправо-влево', {
                win: WIN, range: [-4, 4], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = √(x + {v})</>, (v) => <>y = √(x − {v})</>),
                curves: (a) => [root(1, 1, -a, 0)], dots: (a) => [{ x: -a, y: 0 }], info: (a) => `Начало корня: (${-a}; 0)`.replace('(-', '(−').replace('(0;', '(0;'),
                goals: [
                    { text: 'Сдвинь начало влево в точку −2', ok: (a) => a === 2, note: 'Плюс под корнем — влево' },
                    { text: 'Сдвинь начало вправо в точку 3', ok: (a) => a === -3, note: 'Минус под корнем — вправо' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$\\sqrt{x + 2}$ — левее на 2', '$\\sqrt{x - 3}$ — правее на 3', 'Под корнем число должно быть не меньше нуля'] },
            { t: 'ack', label: 'Понял, приравниваю подкоренное к нулю' },
            choice([
                { prompt: 'С какой точки начинается график $y = \\sqrt{x + 5}$?', options: ['$x = -5$', '$x = 5$', '$x = 0$', '$y = 5$'], correct: '$x = -5$', hint: 'Под корнем нуль при x = −5', compact: true },
            ]),
        ],
    },
    {
        title: 'Отражения корня', next: 'Минус у корня — вниз, у x — влево', parts: [
            { t: 'say', text: 'Под корнем не бывает отрицательного', keep: true },
            choice([
                { prompt: 'Можно ли взять $x = -4$ в $\\sqrt{x}$?', options: ['Нельзя', 'Можно', 'Только если a = 0', 'Не знаю, плачу'], correct: 'Нельзя', hint: 'Корень из минус четырёх не существует', compact: true },
                { prompt: 'А в $\\sqrt{-x}$ взять $x = -4$ можно? Чему равно $y$?', options: ['Можно, $y = 2$', 'Нельзя', 'Можно, $y = -2$', 'Можно, $y = 4$'], correct: 'Можно, $y = 2$', hint: 'Подкоренное −(−4) = 4, корень из 4 равен 2', compact: true },
            ]),
            { t: 'say', text: 'Минус снаружи — вниз, минус у $x$ — влево', keep: true },
            game('Отражения', {
                win: WIN, range: [0, 3], step: 1, init: 0, eq: (c, a) => <>y = {FORMS[a]}</>,
                curves: (a) => [root(SIGNS[a][0], SIGNS[a][1])],
                goals: [
                    { text: 'Переверни корень вниз', ok: (a) => a === 1, note: 'Минус перед корнем: вниз' },
                    { text: 'Отправь корень влево', ok: (a) => a === 2, note: 'Минус у x: влево, вверх остался' },
                    { text: 'Отправь корень влево и вниз', ok: (a) => a === 3, note: 'Оба минуса: влево и вниз' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$-\\sqrt{x}$ — вправо и вниз', '$\\sqrt{-x}$ — влево и вверх', '$-\\sqrt{-x}$ — влево и вниз'] },
            { t: 'ack', label: 'Понял, минусы разворачивают корень' },
            choice([
                { prompt: 'Куда смотрит график $y = \\sqrt{-x}$?', options: ['Влево и вверх', 'Вправо и вверх', 'Вправо и вниз', 'Прямо в вуз'], correct: 'Влево и вверх', hint: 'Минус у x даёт зеркало относительно оси y', compact: true },
            ]),
        ],
    },
    {
        title: 'Корень и горизонтальная прямая', next: 'Сколько корней у √x = a', parts: [
            { t: 'say', text: 'Сколько корней у $\\sqrt{x} = a$?', keep: true },
            game('Корень и прямая', {
                win: WIN, range: [-2, 4], step: 1, init: -2, eq: (c, a) => sgn(a, (v) => <>y = {v}</>, (v) => <>y = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: [root(1, 1)], dots: (a) => (a >= 0 ? [{ x: a * a, y: a }] : []), info: (a) => `Корней: ${a >= 0 ? 1 : 0}`,
                goals: [
                    { text: 'Сделай 0 корней', ok: (a) => a < 0, note: 'Корень не бывает отрицательным: ниже оси прямая мимо' },
                    { text: 'Сделай 1 корень', ok: (a) => a >= 0, note: 'Выше оси прямая режет корень один раз' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$\\sqrt{x} = 3$: один корень, $x = 9$', '$\\sqrt{x} = -3$: корней нет', 'Корень никогда не меньше нуля'] },
            { t: 'ack', label: 'Понял, корень не бывает отрицательным' },
        ],
    },
]

export const PARAM_SQRT: SceneLesson = {
    question: 'Корень и параметр',
    mascot: 'Корень сдвигается и отражается',
    last: 'Корень укрощён',
    scenes: SCENES,
    trials: [
        { tag: 'Сдвиг', text: 'Куда сдвинет график $y = \\sqrt{x} + 3$?', options: ['Вверх на 3', 'Вниз на 3', 'Влево на 3', 'Вправо на 3'], answer: 'Вверх на 3', hint: 'Число снаружи — вверх-вниз' },
        { tag: 'Сдвиг', text: 'Куда сдвинет график $y = \\sqrt{x + 3}$?', options: ['Влево на 3', 'Вправо на 3', 'Вверх на 3', 'Вниз на 3'], answer: 'Влево на 3', hint: 'Приравняй подкоренное к нулю: x + 3 = 0, x = −3' },
        { tag: 'Начало', text: 'Начало графика $y = \\sqrt{x - 2} + 1$?', options: ['$(2;\\,1)$', '$(-2;\\,1)$', '$(2;\\,-1)$', '$(1;\\,2)$'], answer: '$(2;\\,1)$', hint: 'Под корнем вправо на 2, снаружи вверх на 1' },
        { tag: 'Отражение', text: 'Куда смотрит $y = -\\sqrt{x}$?', options: ['Вправо и вниз', 'Влево и вверх', 'Влево и вниз', 'Вправо и вверх'], answer: 'Вправо и вниз', hint: 'Минус снаружи — вниз' },
        { tag: 'Отражение', text: 'Куда смотрит $y = -\\sqrt{-x}$?', options: ['Влево и вниз', 'Вправо и вниз', 'Влево и вверх', 'Вправо и вверх'], answer: 'Влево и вниз', hint: 'Два минуса — влево и вниз' },
        { tag: 'Корни', text: 'Сколько корней у $\\sqrt{x} = -4$?', options: ['0', '1', '2', '4'], answer: '0', hint: 'Корень не бывает отрицательным' },
        { tag: 'Корни', text: 'Сколько корней у $\\sqrt{x} = 5$?', options: ['1', '0', '2', '5'], answer: '1', hint: 'Один корень, x = 25' },
        dessert('Куда растёт твой корень?', ['К сотке по ЕГЭ', 'К отдыху после экзамена', 'К вузу мечты, как порядочный', 'Вверх и вправо, как рост']),
    ],
}
