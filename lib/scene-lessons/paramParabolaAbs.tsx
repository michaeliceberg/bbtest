'use client'

// Параметр, часть 6 (ЕГЭ №18): парабола под модулем y = |x² − 2x − 3| — «W».
// Нижняя часть параболы переворачивается вверх, прямая y = a считает корни: 0, 2, 3 или 4.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const f = (x: number) => x * x - 2 * x - 3                // корни −1 и 3, вершина (1; −4)
const WIN: ParamGameProps['win'] = { x: [-4, 6], y: [-2, 7] }

// Корни |x² − 2x − 3| = a: x = 1 ± √(4 + a) (из f = a) и x = 1 ± √(4 − a) (из f = −a)
const roots = (a: number): number[] => {
    if (a < 0) return []
    const xs = [1 - Math.sqrt(4 + a), 1 + Math.sqrt(4 + a)]
    if (a <= 4) xs.push(1 - Math.sqrt(4 - a), 1 + Math.sqrt(4 - a))
    return xs.filter((x, i) => xs.findIndex((z) => Math.abs(z - x) < 1e-9) === i)
}
const hits = (a: number) => roots(a).map((x) => ({ x, y: a }))

const SCENES: Scene[] = [
    {
        title: 'Переворачиваем низ', next: 'Модуль зеркалит всё, что ниже оси', parts: [
            { t: 'say', text: 'Модуль не любит минус', keep: true },
            { t: 'card', title: 'ПАРАБОЛА ПОД МОДУЛЕМ', tex: 'y = |x^2 - 2x - 3|' },
            { t: 'say', text: 'Сначала вершина: $x = 2 : 2 = 1$' },
            { t: 'card', title: 'ВЕРШИНА', tex: 'y(1) = 1 - 2 - 3 = -4' },
            { t: 'say', text: 'Потом нули: $x = -1$ и $x = 3$' },
            choice([
                { prompt: 'Вершина $(1;\\,-4)$ лежит ниже оси. Что с ней сделает модуль?', options: ['$(1;\\,4)$', '$(1;\\,-4)$', '$(-1;\\,4)$', '$(1;\\,0)$'], correct: '$(1;\\,4)$', hint: '|−4| = 4: точка зеркалится вверх', compact: true },
                { prompt: 'Что будет в точках $x = -1$ и $x = 3$?', options: ['Острые углы на оси', 'Гладкие впадины', 'Выколотые точки', 'Горбы'], correct: 'Острые углы на оси', hint: 'Парабола режет ось и переворачивается: появляется излом', compact: true },
            ]),
            { t: 'say', text: 'Верхние куски остаются, нижний — переворачивается' },
            game('Переверни низ', {
                win: WIN, range: [-1, 1], step: 0.5, init: 1, eq: (c, a) => <>всё ниже оси × {sgn(a, () => c, () => <>−{c}</>)}</>,
                curves: (s) => [{ f: (x) => (f(x) >= 0 ? f(x) : s * f(x)) }], info: (s) => (s === 1 ? 'Парабола как была' : s === 0 ? 'Низ прижат к оси' : s < 0 ? 'Низ смотрит вверх' : 'Низ поднимается'),
                goals: [
                    { text: 'Прижми нижнюю часть к оси', ok: (s) => s === 0, note: 'Ноль: низ лёг на ось x' },
                    { text: 'Переверни нижнюю часть вверх', ok: (s) => s === -1, note: 'Получилась буква W: это и есть модуль' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$|x^2 - 2x - 3|$ не бывает ниже оси', 'Корни параболы $-1$ и $3$ — острые углы', 'Вершина перевёрнутой части: $(1;\\,4)$'] },
            { t: 'ack', label: 'Понял, модуль зеркалит низ' },
        ],
    },
    {
        title: 'Считаем корни', next: '0, 2, 3 или 4 корня', parts: [
            { t: 'say', text: 'Прямая $y = a$ ездит по букве W', keep: true },
            game('Корни у W', {
                win: WIN, range: [-1, 6], step: 1, init: 6, eq: (c, a) => sgn(a, (v) => <>y = {v}</>, (v) => <>y = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: [{ f: (x) => Math.abs(f(x)) }], dots: hits, info: (a) => `Корней: ${roots(a).length}`,
                goals: [
                    { text: 'Поймай ровно 4 корня', ok: (a) => roots(a).length === 4, note: 'Между осью и горбом: четыре точки' },
                    { text: 'Поймай ровно 3 корня', ok: (a) => roots(a).length === 3, note: 'Макушка горба: три точки' },
                    { text: 'Поймай ровно 2 корня', ok: (a) => roots(a).length === 2, note: 'Две точки: выше горба или прямо на оси' },
                    { text: 'Поймай 0 корней', ok: (a) => roots(a).length === 0, note: 'Под осью корней нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Ниже оси — $0$ корней', 'На оси ($a = 0$) — $2$ корня', 'Между осью и горбом — $4$ корня', 'На макушке горба ($a = 4$) — $3$ корня', 'Выше горба — $2$ корня'] },
            { t: 'ack', label: 'Понял, три корня — на макушке' },
            choice([
                { prompt: 'Сколько корней у $|x^2 - 2x - 3| = 2$?', options: ['4', '3', '2', '0'], correct: '4', hint: 'Высота 2 между осью (0) и макушкой горба (4)', compact: true },
                { prompt: 'Сколько корней у $|x^2 - 2x - 3| = 4$?', options: ['3', '4', '2', '1'], correct: '3', hint: 'Высота 4 — как раз макушка горба', compact: true },
                { prompt: 'Ровно 3 корня, а у тебя вышло 4. Что делаешь?', options: ['Поднимаю прямую на макушку', 'Плачу', 'Закрываю тетрадь', 'Пишу в ответ 3 и надеюсь'], correct: 'Поднимаю прямую на макушку', hint: 'Три корня бывают только когда прямая касается горба', compact: true },
            ]),
        ],
    },
]

export const PARAM_PARABOLA_ABS: SceneLesson = {
    question: 'Парабола с модулем',
    mascot: 'Модуль превращает параболу в W',
    last: 'Буква W покорена',
    scenes: SCENES,
    trials: [
        { tag: 'Форма', text: 'Что делает модуль с частью параболы ниже оси x?', options: ['Переворачивает вверх', 'Удаляет', 'Сдвигает вправо', 'Ничего'], answer: 'Переворачивает вверх', hint: 'Модуль всегда неотрицательный' },
        { tag: 'Макушка', text: 'Макушка горба у $|x^2 - 2x - 3|$ на высоте…', options: ['$4$', '$-4$', '$3$', '$1$'], answer: '$4$', hint: 'Вершина параболы была на −4, после переворота стала на 4' },
        { tag: 'Корни', text: 'Сколько корней у $|x^2 - 2x - 3| = 0$?', options: ['2', '1', '3', '4'], answer: '2', hint: 'Нули параболы: −1 и 3' },
        { tag: 'Корни', text: 'Сколько корней у $|x^2 - 2x - 3| = 3$?', options: ['4', '3', '2', '0'], answer: '4', hint: 'Высота 3 между осью и макушкой 4' },
        { tag: 'Корни', text: 'Сколько корней у $|x^2 - 2x - 3| = 7$?', options: ['2', '4', '3', '0'], answer: '2', hint: 'Выше горба прямая режет только внешние ветки' },
        { tag: 'Корни', text: 'Сколько корней у $|x^2 - 2x - 3| = -1$?', options: ['0', '1', '2', '4'], answer: '0', hint: 'Модуль не бывает отрицательным' },
        { tag: 'Параметр', text: 'При каком $a$ у $|x^2 - 2x - 3| = a$ ровно три корня?', options: ['$4$', '$0$', '$3$', '$-4$'], answer: '$4$', hint: 'Три корня — когда прямая лежит на макушке горба' },
        dessert('Какую букву ты сегодня выучил?', ['W — как wow', 'Ту, что на 100 баллов', 'Букву на пути к вузу', 'W, но вверх ногами тоже']),
    ],
}
