'use client'

// Параметр, часть 19 (ЕГЭ №18): замена t = 5^(x²), четыре решения (видео 5:16).
// 25^(x²) − 2(a + 1)·5^(x²) + 9a − 5 = 0 имеет четыре решения ⇔ t² − 2(a + 1)t + 9a − 5 = 0 имеет два разных корня больше 1
// ⇔ D > 0, вершина a + 1 > 1, значение в единице 7a − 6 > 0 ⇔ 6/7 < a < 1 или a > 6.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const GOLD = '#FFC800'
const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-3, 12], y: [-8, 16] }
const f = (a: number) => (t: number) => t * t - 2 * (a + 1) * t + 9 * a - 5
const disc = (a: number) => 4 * (a - 1) * (a - 6)
const roots = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const m = a + 1, s = Math.sqrt(d) / 2
    return d === 0 ? [m] : [m - s, m + s]
}
const bothAboveOne = (a: number) => roots(a).length === 2 && roots(a)[0] > 1
const edge = (_a: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => (
    <line x1={X(1)} x2={X(1)} y1={Y(WIN.y[0])} y2={Y(WIN.y[1])} stroke={GOLD} strokeWidth={3} strokeDasharray="8 7" />
)

const SCENES: Scene[] = [
    {
        title: 'Квадрат в показателе', next: 'Здесь t больше единицы', parts: [
            { t: 'say', text: 'Теперь нужно четыре решения', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: '25^{x^2} - 2(a + 1)\\cdot 5^{x^2} + 9a - 5 = 0' },
            { t: 'say', text: 'Снова $t = 5^{x^2}$, но показатель теперь $x^2$' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$x^2$ не бывает отрицательным: $0^2 = 0$, $3^2 = 9$', 'Самая маленькая степень: $5^0 = 1$', 'Значит, $t$ не меньше единицы'] },
            { t: 'ack', label: 'Понял, t не меньше единицы' },
            choice([
                { prompt: 'Может ли $5^{x^2}$ равняться $\\tfrac15$?', options: ['Нет, меньше единицы не бывает', 'Да, при $x = -1$', 'Да, при $x = 1$', 'Не знаю, плачу'], correct: 'Нет, меньше единицы не бывает', hint: 'Показатель $x^2$ не меньше нуля, а $5^0 = 1$', compact: true },
                { prompt: 'Сколько $x$ даёт $5^{x^2} = 5$?', options: ['Два: $x = 1$ и $x = -1$', 'Один', 'Ни одного', 'Четыре'], correct: 'Два: $x = 1$ и $x = -1$', hint: 'Из $x^2 = 1$ получаем плюс и минус', compact: true },
                { prompt: 'А $5^{x^2} = 1$ даёт сколько $x$?', options: ['Один: $x = 0$', 'Два', 'Ни одного', 'Три'], correct: 'Один: $x = 0$', hint: 'Из $x^2 = 0$ получаем только нуль', compact: true },
            ]),
        ],
    },
    {
        title: 'Два t больше единицы', next: 'Парабола правее единицы', parts: [
            { t: 'say', text: 'Каждое $t$ больше единицы даёт два $x$', keep: true },
            { t: 'say', text: 'Четыре решения — два разных $t$ больше единицы' },
            game('Корни правее единицы', {
                win: WIN, range: [-1, 8], step: 0.125, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: f(a) }], extra: edge, dots: (a) => roots(a).map((x) => ({ x, y: 0 })),
                info: (a) => (roots(a).length === 0 ? 'Корней нет: нет решений' : roots(a).length === 1 ? 'Одно t: не больше двух x' : bothAboveOne(a) ? 'Оба t правее единицы: четыре x' : 'Одно t не больше единицы: максимум два x'),
                goals: [
                    { text: 'Поставь оба корня правее пунктира', ok: bothAboveOne, note: 'Два t больше единицы дают четыре x' },
                    { text: 'Пусть левый корень зайдёт за пунктир', ok: (a) => roots(a).length === 2 && roots(a)[0] <= 1, note: 'Такое t уже не даёт два x' },
                    { text: 'Поймай касание оси', ok: (a) => roots(a).length === 1, note: 'Одно t даёт не больше двух x' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Два корня правее единицы — четыре $x$', 'Один корень правее единицы — два $x$', 'Корень ровно в единице — один $x$'] },
            { t: 'ack', label: 'Понял, нужны два корня правее единицы' },
        ],
    },
    {
        title: 'Три условия', next: 'Теперь от единицы, а не от нуля', parts: [
            { t: 'say', text: 'Условия те же, но граница — единица', keep: true },
            { t: 'card', title: 'ДВА РАЗНЫХ КОРНЯ', tex: 'D = 4(a - 1)(a - 6) > 0 \\Rightarrow a < 1 \\text{ или } a > 6' },
            { t: 'card', title: 'ВЕРШИНА ПРАВЕЕ ЕДИНИЦЫ', tex: 'a + 1 > 1 \\Rightarrow a > 0' },
            { t: 'card', title: 'В ЕДИНИЦЕ ВЫШЕ ОСИ', tex: '1 - 2(a + 1) + 9a - 5 = 7a - 6 > 0 \\Rightarrow a > \\tfrac67' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Через единицу проходить нельзя: $t = 1$ даёт только один $x$', 'Поэтому в единице строго «больше нуля»'] },
            { t: 'ack', label: 'Понял, в единице строго выше оси' },
            { t: 'card', title: 'ОТВЕТ', tex: '\\tfrac67 < a < 1 \\text{ или } a > 6' },
            choice([
                { prompt: 'В прошлом уроке граница была нуль. Теперь…', options: ['единица', 'двойка', 'тоже нуль', 'пятёрка'], correct: 'единица', hint: 'Тогда $5^x$ было больше нуля, теперь $5^{x^2}$ не меньше единицы', compact: true },
                { prompt: 'Вершина $a + 1 > 1$ даёт…', options: ['$a > 0$', '$a > 1$', '$a > -1$', '$a < 0$'], correct: '$a > 0$', hint: 'Вычитаем единицу из обеих частей', compact: true },
            ]),
        ],
    },
]

export const PARAM_EXP_SQUARE: SceneLesson = {
    question: 'Квадрат в показателе',
    mascot: 'Замена с квадратом',
    last: 'Два t больше единицы',
    scenes: SCENES,
    trials: [
        { tag: 'Замена', text: 'Что берём за $t$ в $25^{x^2}$?', options: ['$t = 5^{x^2}$', '$t = x^2$', '$t = 25$', '$t = 5x$'], answer: '$t = 5^{x^2}$', hint: '25 — это 5 в квадрате' },
        { tag: 'Граница', text: 'Какой может быть $t = 5^{x^2}$?', options: ['Не меньше единицы', 'Любой', 'Только положительный', 'Только целый'], answer: 'Не меньше единицы', hint: 'Самая маленькая степень $5^0 = 1$' },
        { tag: 'Число корней', text: 'Сколько $x$ даёт одно $t > 1$?', options: ['Два', 'Один', 'Ни одного', 'Четыре'], answer: 'Два', hint: 'Из $x^2$ получаем плюс и минус' },
        { tag: 'Цель', text: 'Чтобы было четыре $x$, нужно…', options: ['два разных $t$ больше единицы', 'одно $t$ больше единицы', 'два $t$ меньше единицы', '$t = 1$'], answer: 'два разных $t$ больше единицы', hint: 'Каждое t даёт два x' },
        { tag: 'Единица', text: 'В единице парабола должна быть…', options: ['выше оси', 'ниже оси', 'на оси', 'где угодно'], answer: 'выше оси', hint: 'Корень в единице даёт всего один x' },
        { tag: 'Вершина', text: 'Вершина должна стоять…', options: ['правее единицы', 'левее единицы', 'в нуле', 'левее нуля'], answer: 'правее единицы', hint: 'Корни по обе стороны от вершины, оба правее единицы' },
        { tag: 'Ответ', text: 'Какой ответ?', options: ['$\\tfrac67 < a < 1$ или $a > 6$', '$\\tfrac59 < a < 1$ или $a > 6$', '$a > 0$', '$1 < a < 6$'], answer: '$\\tfrac67 < a < 1$ или $a > 6$', hint: 'Пересекаем три условия' },
        dessert('Сколько у тебя сегодня решений?', ['Четыре, и все с плюсом и минусом', 'Одно, зато моё', 'Ни одного, зато сижу с чаем', 'Целая парабола']),
    ],
}
