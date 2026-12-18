'use client'

// Параметр, часть 16 (ЕГЭ №18): замена t = 5ˣ (видео 5:07).
// 25ˣ − 2(a + 1)·5ˣ + 9a − 5 = 0 имеет два корня ⇔ t² − 2(a + 1)t + 9a − 5 = 0 имеет два разных положительных корня
// ⇔ D > 0, вершина правее нуля (a + 1 > 0), значение в нуле больше нуля (9a − 5 > 0) ⇔ 5/9 < a < 1 или a > 6.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-3, 12], y: [-10, 30] }
const f = (a: number) => (t: number) => t * t - 2 * (a + 1) * t + 9 * a - 5
const disc = (a: number) => 4 * (a - 1) * (a - 6)
const roots = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const m = a + 1, s = Math.sqrt(d) / 2
    return d === 0 ? [m] : [m - s, m + s]
}
const bothPositive = (a: number) => roots(a).length === 2 && roots(a)[0] > 0

const SCENES: Scene[] = [
    {
        title: 'Замена', next: 'Показательная функция не бывает ниже нуля', parts: [
            { t: 'say', text: 'Уравнение должно иметь два корня', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: '25^x - 2(a + 1)\\cdot 5^x + 9a - 5 = 0' },
            { t: 'say', text: '$25$ — это $5^2$. Назовём $5^x$ новой буквой $t$' },
            { t: 'card', title: 'ПОСЛЕ ЗАМЕНЫ', tex: 't^2 - 2(a + 1)t + 9a - 5 = 0' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$5^x$ всегда больше нуля', '$5^{-1} = \\tfrac15$, $5^0 = 1$, $5^2 = 25$ — минусов нет', 'Значит, нужны только положительные $t$'] },
            { t: 'ack', label: 'Понял, $t$ только положительные' },
            choice([
                { prompt: 'Может ли $5^x$ равняться $-3$?', options: ['Нет, никогда', 'Да, при $x = -1$', 'Да, при $x = 3$', 'Не знаю, плачу'], correct: 'Нет, никогда', hint: 'Пять в любой степени положительно', compact: true },
                { prompt: 'Сколько $x$ даёт $5^x = 25$?', options: ['Один: $x = 2$', 'Два', 'Ни одного', 'Три'], correct: 'Один: $x = 2$', hint: 'Каждому положительному t соответствует ровно один x', compact: true },
                { prompt: 'А $5^x = 0$ даёт сколько $x$?', options: ['Ни одного', 'Один', 'Два', 'Бесконечно много'], correct: 'Ни одного', hint: 'Нуль показательная функция не принимает', compact: true },
            ]),
        ],
    },
    {
        title: 'Два положительных t', next: 'Парабола с двумя корнями правее нуля', parts: [
            { t: 'say', text: 'Два $x$ — это два разных положительных $t$', keep: true },
            game('Корни правее нуля', {
                win: WIN, range: [-2, 8], step: 0.5, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: f(a) }], dots: (a) => roots(a).map((x) => ({ x, y: 0 })),
                info: (a) => (roots(a).length === 0 ? 'Корней нет: нет решений' : roots(a).length === 1 ? 'Один корень t: один x' : bothPositive(a) ? 'Оба t правее нуля: два x' : 'Один t ушёл за нуль: один x'),
                goals: [
                    { text: 'Поставь оба корня правее нуля', ok: bothPositive, note: 'Два положительных t дают два x' },
                    { text: 'Пусть левый корень уйдёт за нуль', ok: (a) => roots(a).length === 2 && roots(a)[0] <= 0, note: 'Отрицательный t решений не даёт' },
                    { text: 'Поймай касание оси', ok: (a) => roots(a).length === 1, note: 'Один t — один x, а нужно два' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Корни правее нуля — два $x$', 'Один корень за нулём — один $x$', 'Касание оси — тоже один $x$'] },
            { t: 'ack', label: 'Понял, нужны два корня правее нуля' },
        ],
    },
    {
        title: 'Три условия', next: 'Дискриминант, вершина, значение в нуле', parts: [
            { t: 'say', text: 'Пишем три условия на параболу', keep: true },
            { t: 'card', title: 'ДВА РАЗНЫХ КОРНЯ', tex: 'D = 4(a - 1)(a - 6) > 0 \\Rightarrow a < 1 \\text{ или } a > 6' },
            { t: 'card', title: 'ВЕРШИНА ПРАВЕЕ НУЛЯ', tex: 'a + 1 > 0 \\Rightarrow a > -1' },
            { t: 'card', title: 'В НУЛЕ ВЫШЕ ОСИ', tex: '9a - 5 > 0 \\Rightarrow a > \\tfrac59' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Через нуль проходить нельзя: $t = 0$ не даёт $x$', 'Поэтому в нуле строго «больше нуля»'] },
            { t: 'ack', label: 'Понял, в нуле строго выше оси' },
            { t: 'card', title: 'ОТВЕТ', tex: '\\tfrac59 < a < 1 \\text{ или } a > 6' },
            choice([
                { prompt: 'Если бы нуль разрешался, в нуле было бы…', options: ['$\\geq 0$', '$> 0$', '$< 0$', '$= 5$'], correct: '$\\geq 0$', hint: 'Тогда подошёл бы и t = 0, но здесь он не даёт x', compact: true },
                { prompt: 'Вершина левее нуля, ветви вверх. Оба корня положительные?', options: ['Нет, один уйдёт за нуль', 'Да', 'Только если D = 0', 'Зависит от погоды'], correct: 'Нет, один уйдёт за нуль', hint: 'Корни стоят по обе стороны от вершины', compact: true },
            ]),
        ],
    },
]

export const PARAM_EXP: SceneLesson = {
    question: 'Замена 5 в степени x',
    mascot: 'Показательная замена',
    last: 'Два положительных t',
    scenes: SCENES,
    trials: [
        { tag: 'Замена', text: 'Что делаем с $25^x$?', options: ['Пишем $(5^x)^2$ и берём $t = 5^x$', 'Делим на 25', 'Берём логарифм сразу', 'Убираем'], answer: 'Пишем $(5^x)^2$ и берём $t = 5^x$', hint: '25 — это 5 в квадрате' },
        { tag: 'Знак', text: 'Какими могут быть $t = 5^x$?', options: ['Только положительными', 'Любыми', 'Только целыми', 'Отрицательными'], answer: 'Только положительными', hint: 'Пять в степени больше нуля' },
        { tag: 'Число корней', text: 'Сколько $x$ даёт один положительный $t$?', options: ['Один', 'Два', 'Ни одного', 'Три'], answer: 'Один', hint: '5^x = t решается единственным образом' },
        { tag: 'Цель', text: 'Чтобы было два $x$, нужно…', options: ['два разных положительных $t$', 'один положительный $t$', 'два отрицательных $t$', '$t = 0$'], answer: 'два разных положительных $t$', hint: 'Каждый t даёт свой x' },
        { tag: 'Условие', text: 'Условие «два разных корня» — это…', options: ['$D > 0$', '$D = 0$', '$D < 0$', '$D \\geq 0$'], answer: '$D > 0$', hint: 'Корни разные' },
        { tag: 'Нуль', text: 'В нуле парабола должна быть…', options: ['выше оси', 'ниже оси', 'на оси', 'где угодно'], answer: 'выше оси', hint: 'Нуль нам не подходит' },
        { tag: 'Ответ', text: 'Какой ответ?', options: ['$\\tfrac59 < a < 1$ или $a > 6$', '$1 < a < 6$', '$a > -1$', '$a < 1$ или $a > 6$'], answer: '$\\tfrac59 < a < 1$ или $a > 6$', hint: 'Пересекаем три условия' },
        dessert('Сколько у тебя положительных t сегодня?', ['Два, и оба солнечные', 'Один, но огромный', 'Ноль, зато чай', 'Целая парабола']),
    ],
}
