'use client'

// Параметр, часть 19 (ЕГЭ №18): положительные корни при параметре у x² (видео 4:26).
// (a + 1)x² − (2a + 1)x + a − 2 = 0, корни положительные.
// a = −1: уравнение линейное, x = 3 — подходит. a > −1: ветви вверх, D = 8a + 9 ≥ 0, вершина > 0, f(0) > 0 ⇒ a > 2.
// a < −1: ветви вниз, D ≥ 0, вершина > 0, f(0) < 0 ⇒ −9/8 ≤ a < −1. Ответ: −9/8 ≤ a ≤ −1 или a > 2.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-4, 8], y: [-8, 12] }
const f = (a: number) => (x: number) => (a + 1) * x * x - (2 * a + 1) * x + a - 2
const roots = (a: number): number[] => {
    if (a === -1) return [3]
    const d = 8 * a + 9
    if (d < 0) return []
    const s = Math.sqrt(d)
    const r = [((2 * a + 1) - s) / (2 * (a + 1)), ((2 * a + 1) + s) / (2 * (a + 1))].sort((p, q) => p - q)
    return d === 0 ? [r[0]] : r
}
const allPositive = (a: number) => roots(a).length > 0 && roots(a).every((x) => x > 0)

const SCENES: Scene[] = [
    {
        title: 'Когда нет квадрата', next: 'Сначала особый случай', parts: [
            { t: 'say', text: 'Перед $x^2$ стоит параметр', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: '(a + 1)x^2 - (2a + 1)x + a - 2 = 0' },
            { t: 'say', text: 'Корни должны быть положительными' },
            { t: 'say', text: 'При $a = -1$ скобка перед $x^2$ равна нулю' },
            { t: 'card', title: 'a = −1', tex: 'x - 3 = 0 \\Rightarrow x = 3' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['При $a = -1$ квадрата нет — уравнение линейное', 'Корень $x = 3$ положительный — подходит', 'Этот случай легко забыть, смотрим его первым'] },
            { t: 'ack', label: 'Понял, сначала проверяю a = −1' },
            choice([
                { prompt: 'Что стало с уравнением при $a = -1$?', options: ['Стало линейным', 'Осталось квадратным', 'Исчезло', 'Стало кубическим'], correct: 'Стало линейным', hint: 'Перед x² нуль, остаётся −(−2+1)x + (−1) − 2', compact: true },
                { prompt: 'Подходит ли корень $x = 3$?', options: ['Да, он положительный', 'Нет', 'Только в квадрате', 'Не знаю, плачу'], correct: 'Да, он положительный', hint: '3 больше нуля', compact: true },
            ]),
        ],
    },
    {
        title: 'Ветви вверх и вниз', next: 'Два случая по знаку скобки', parts: [
            { t: 'say', text: 'Ветви идут вверх или вниз', keep: true },
            game('Положительные корни', {
                win: WIN, range: [-3, 5], step: 0.125, init: 0, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: f(a) }], dots: (a) => roots(a).map((x) => ({ x, y: 0 })),
                info: (a) => (a === -1 ? 'Линия, а не парабола: корень 3' : roots(a).length === 0 ? 'Корней нет' : allPositive(a) ? 'Все корни справа от нуля' : 'Есть корень слева от нуля'),
                goals: [
                    { text: 'Сделай уравнение линейным', ok: (a) => a === -1, note: 'Квадрат пропал, корень 3' },
                    { text: 'Ветви вниз, оба корня правее нуля', ok: (a) => a < -1 && allPositive(a), note: 'Ветви вниз: в нуле парабола ниже оси' },
                    { text: 'Ветви вверх, оба корня правее нуля', ok: (a) => a > -1 && allPositive(a), note: 'Ветви вверх: в нуле парабола выше оси' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Скобка перед $x^2$ больше нуля — ветви вверх', 'Скобка меньше нуля — ветви вниз', 'Для каждого случая условия свои'] },
            { t: 'ack', label: 'Понял, ветви вверх и вниз разбираю отдельно' },
        ],
    },
    {
        title: 'Считаем оба случая', next: 'Объединяем ответы', parts: [
            { t: 'say', text: 'Ветви вверх: $a > -1$', keep: true },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: 'D = 8a + 9 \\geq 0 \\Rightarrow a \\geq -\\tfrac98' },
            { t: 'card', title: 'ВЕРШИНА ПРАВЕЕ НУЛЯ', tex: 'a > -\\tfrac12' },
            { t: 'card', title: 'В НУЛЕ ВЫШЕ ОСИ', tex: 'a - 2 > 0 \\Rightarrow a > 2' },
            { t: 'say', text: 'Ветви вверх подходят при $a > 2$' },
            { t: 'say', text: 'Ветви вниз: $a < -1$, в нуле парабола ниже оси' },
            { t: 'card', title: 'В НУЛЕ НИЖЕ ОСИ', tex: 'a - 2 < 0 \\Rightarrow a < 2 \\text{ — верно}' },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: '-\\tfrac98 \\leq a < -1' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Ветви вниз: в нуле парабола ниже оси', 'При $a = -\\tfrac98$ корень один, $x = 5$, он положительный', 'Три случая: $a = -1$, $-\\tfrac98 \\leq a < -1$, $a > 2$'] },
            { t: 'ack', label: 'Понял, три случая складываю в ответ' },
            { t: 'card', title: 'ОТВЕТ', tex: '-\\tfrac98 \\leq a \\leq -1 \\text{ или } a > 2' },
            choice([
                { prompt: 'Ветви вниз и оба корня положительные. Что в нуле?', options: ['Парабола ниже оси', 'Парабола выше оси', 'Парабола на оси', 'Не важно'], correct: 'Парабола ниже оси', hint: 'Ветви вниз уходят под ось по обе стороны от корней', compact: true },
                { prompt: 'Подходит ли $a = -\\tfrac98$?', options: ['Да, корень один и он положительный', 'Нет, корень один', 'Нет, он отрицательный', 'Только в понедельник'], correct: 'Да, корень один и он положительный', hint: 'При D = 0 корень x = 5', compact: true },
            ]),
        ],
    },
]

export const PARAM_POSITIVE: SceneLesson = {
    question: 'Положительные корни',
    mascot: 'Особый случай',
    last: 'Ветви вверх и вниз',
    scenes: SCENES,
    trials: [
        { tag: 'Особый случай', text: 'Перед $x^2$ скобка $(a + 1)$. При каком $a$ нет квадрата?', options: ['$a = -1$', '$a = 1$', '$a = 0$', '$a = 2$'], answer: '$a = -1$', hint: '−1 + 1 = 0' },
        { tag: 'Линейное', text: 'Линейное уравнение $x - 3 = 0$. Корень положительный?', options: ['Да', 'Нет', 'Только при a = 0', 'Корня нет'], answer: 'Да', hint: 'x = 3' },
        { tag: 'Ветви', text: 'Скобка перед $x^2$ положительная. Ветви…', options: ['вверх', 'вниз', 'вбок', 'исчезают'], answer: 'вверх', hint: 'Положительный коэффициент' },
        { tag: 'Нуль', text: 'Ветви вверх, оба корня положительные. В нуле парабола…', options: ['выше оси', 'ниже оси', 'на оси', 'не важно'], answer: 'выше оси', hint: 'Корни справа от нуля' },
        { tag: 'Нуль', text: 'Ветви вниз, оба корня положительные. В нуле парабола…', options: ['ниже оси', 'выше оси', 'на оси', 'не важно'], answer: 'ниже оси', hint: 'Вверх она поднимается лишь между корнями' },
        { tag: 'Ответ', text: 'Какой ответ?', options: ['$-\\tfrac98 \\leq a \\leq -1$ или $a > 2$', '$a > 2$', '$-\\tfrac98 \\leq a < -1$', '$a > -1$'], answer: '$-\\tfrac98 \\leq a \\leq -1$ или $a > 2$', hint: 'Три случая вместе' },
        dessert('Куда у тебя ветви?', ['Вверх, к сотке', 'Вниз, но с достоинством', 'Линейные, без квадрата', 'К чаю, и только к нему']),
    ],
}
