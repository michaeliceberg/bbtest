'use client'

// Параметр, часть 4 (ЕГЭ №18): модуль-«уголок».
// y = |x| + a (вверх-вниз), y = |x − a| + 2 (вершина бежит по прямой y = 2),
// y = a|x + 3| + 1 (раствор уголка, минус переворачивает), пересечения прямой y = a с уголком.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { GOLD } from '@/components/geometry/plot-kit'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)
const dash = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeWidth={4} strokeDasharray="9 9" strokeLinecap="round" />

const WIN: ParamGameProps['win'] = { x: [-6, 6], y: [-4, 6] }
const WIN2: ParamGameProps['win'] = { x: [-6, 6], y: [-4, 6] }

const SCENES: Scene[] = [
    {
        title: 'Что такое уголок', next: 'Модуль — уголок с вершиной в нуле', parts: [
            { t: 'say', text: 'Модуль рисует уголок', keep: true },
            { t: 'card', title: 'УГОЛОК', tex: 'y = |x|' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = |x|$ — уголок с вершиной в $(0;\\,0)$', '$y = -|x|$ — уголок вниз', '$y = 2|x|$ уже, $y = \\tfrac12|x|$ шире'] },
            { t: 'ack', label: 'Понял, модуль — это уголок' },
        ],
    },
    {
        title: 'Вверх и вниз', next: 'Число в конце — вверх-вниз', parts: [
            { t: 'say', text: 'Добавим параметр в конец: $y = |x| + a$', keep: true },
            game('Уголок вверх-вниз', {
                win: WIN, range: [-3, 5], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = |x| + {v}</>, (v) => <>y = |x| − {v}</>),
                curves: (a) => [{ f: (x) => Math.abs(x) + a }], pivot: (a) => ({ x: 0, y: a }),
                goals: [
                    { text: 'Подними вершину на 2', ok: (a) => a === 2, note: 'Вершина в (0; 2)', target: { x: 0, y: 2 } },
                    { text: 'Опусти вершину на 3', ok: (a) => a === -3, note: 'Минус — уголок вниз', target: { x: 0, y: -3 } },
                ],
            }),
            { t: 'ack', label: 'Понял, число в конце — высота вершины' },
        ],
    },
    {
        title: 'Вершина бежит', next: 'Вершина бежит по пунктиру', parts: [
            { t: 'say', text: 'Теперь параметр в скобке: $y = |x - a| + 2$', keep: true },
            game('Вершина бежит', {
                win: WIN, range: [-4, 4], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = |x − {v}| + 2</>, (v) => <>y = |x + {v}| + 2</>),
                curves: (a) => [{ f: (x) => Math.abs(x - a) + 2 }], pivot: (a) => ({ x: a, y: 2 }), extra: (_, { X, Y }) => dash(X(-6), Y(2), X(6), Y(2)),
                goals: [
                    { text: 'Отправь вершину вправо на 3', ok: (a) => a === 3, note: 'Минус в скобке — вправо', target: { x: 3, y: 2 } },
                    { text: 'Отправь вершину влево на 2', ok: (a) => a === -2, note: 'Плюс в скобке — влево', target: { x: -2, y: 2 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = |x - 1| + 1$ — вершина в $(1;\\,1)$', '$y = |x - 4| + 2$ — вершина бежит по $y = 2$', 'Скобку приравняй к нулю: $x - 4 = 0$, вершина при $x = 4$'] },
            { t: 'ack', label: 'Понял, вершина бежит по прямой' },
            choice([
                { prompt: 'Где вершина у $y = |x + 3| + 5$?', options: ['$(-3;\\,5)$', '$(3;\\,5)$', '$(-3;\\,-5)$', '$(5;\\,-3)$'], correct: '$(-3;\\,5)$', hint: 'Приравняй скобку к нулю: x + 3 = 0, x = −3; число в конце — высота', compact: true },
            ]),
        ],
    },
    {
        title: 'Раствор уголка', next: 'Число перед модулем — крутизна', parts: [
            { t: 'say', text: 'Параметр перед модулем: $y = a|x + 3| + 1$', keep: true },
            { t: 'say', text: 'Вершина стоит на месте, меняются стороны' },
            game('Раствор уголка', {
                win: WIN2, range: [-3, 3], step: 0.5, init: 1,
                eq: (c, a) => sgn(a, (v) => <>y = {v}|x + 3| + 1</>, (v) => <>y = −{v}|x + 3| + 1</>),
                curves: (a) => [{ f: (x) => a * Math.abs(x + 3) + 1 }], pivot: { x: -3, y: 1 },
                goals: [
                    { text: 'Проведи уголок через жёлтую точку', ok: (a) => a === 2, note: '2 · 2 + 1 = 5: попал', target: { x: -1, y: 5 } },
                    { text: 'Переверни уголок вниз через эту точку', ok: (a) => a === -1, note: 'Минус перевернул уголок', target: { x: -5, y: -1 } },
                    { text: 'Сделай уголок плоской линией', ok: (a) => a === 0, note: 'Ноль: остался только y = 1' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Число больше — уголок уже', 'Минус — уголок перевернулся', 'Ноль — просто прямая'] },
            { t: 'ack', label: 'Понял, минус переворачивает' },
        ],
    },
    {
        title: 'Прямая и уголок', next: 'Считаем точки пересечения', parts: [
            { t: 'say', text: 'Прямая $y = a$ ездит по уголку $y = |x - 2|$', keep: true },
            game('Прямая и уголок', {
                win: WIN, range: [-3, 5], step: 1, init: -2, eq: (c, a) => sgn(a, (v) => <>y = {v}</>, (v) => <>y = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: [{ f: (x) => Math.abs(x - 2) }],
                dots: (a) => (a < 0 ? [] : a === 0 ? [{ x: 2, y: 0 }] : [{ x: 2 - a, y: a }, { x: 2 + a, y: a }]),
                info: (a) => `Точек пересечения: ${a < 0 ? 0 : a === 0 ? 1 : 2}`,
                goals: [
                    { text: 'Сделай ровно 2 точки', ok: (a) => a > 0, note: 'Выше вершины прямая режет обе стороны' },
                    { text: 'Сделай ровно 1 точку', ok: (a) => a === 0, note: 'Попала в вершину: одно решение' },
                    { text: 'Сделай 0 точек', ok: (a) => a < 0, note: 'Под уголком решений нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Выше вершины — две точки', 'Ровно на вершине — одна', 'Ниже — ни одной', 'Один корень у модуля — это вершина'] },
            { t: 'ack', label: 'Понял, одна точка — вершина' },
            choice([
                { prompt: 'У $|x - 2| = 3$ сколько корней?', options: ['2', '1', '0', '3'], correct: '2', hint: 'Высота 3 выше вершины: две точки, то есть x = 5 и x = −1', compact: true },
                { prompt: '$|x - 2| = -3$ и ты нашёл корень. Что с ним?', options: ['Ошибка: модуль не бывает отрицательным', 'Всё верно', 'Надо ещё умножить на −1', 'Ничего, идём пить чай'], correct: 'Ошибка: модуль не бывает отрицательным', hint: 'Высота −3 под уголком — решений нет', compact: true },
            ]),
        ],
    },
]

export const PARAM_ABS: SceneLesson = {
    question: 'Двигаем уголок',
    mascot: 'Уголок из модуля',
    last: 'Уголок покорён',
    scenes: SCENES,
    trials: [
        { tag: 'Вершина', text: 'Вершина уголка $y = |x| + 2$?', options: ['$(0;\\,2)$', '$(2;\\,0)$', '$(0;\\,-2)$', '$(-2;\\,0)$'], answer: '$(0;\\,2)$', hint: 'Число в конце — высота вершины' },
        { tag: 'Вершина', text: 'Вершина уголка $y = |x - 1| + 1$?', options: ['$(1;\\,1)$', '$(-1;\\,1)$', '$(1;\\,-1)$', '$(-1;\\,-1)$'], answer: '$(1;\\,1)$', hint: 'Знак в скобке наоборот: x − 1 = 0 при x = 1' },
        { tag: 'Вершина', text: 'Вершина уголка $y = |x + 4| - 2$?', options: ['$(-4;\\,-2)$', '$(4;\\,-2)$', '$(-4;\\,2)$', '$(4;\\,2)$'], answer: '$(-4;\\,-2)$', hint: 'Скобка даёт x = −4, число в конце — высоту −2' },
        { tag: 'Прямая', text: 'Вершина $y = |x - a| + 2$ бежит по прямой…', options: ['$y = 2$', '$x = 2$', '$y = a$', '$x = a$'], answer: '$y = 2$', hint: 'Высота вершины всегда 2, меняется только x' },
        { tag: 'Форма', text: 'Что делает минус перед модулем в $y = -|x|$?', options: ['Переворачивает уголок вниз', 'Сдвигает вправо', 'Делает уже', 'Убирает уголок'], answer: 'Переворачивает уголок вниз', hint: 'Все значения y становятся не больше нуля' },
        { tag: 'Корни', text: 'Сколько корней у $|x - 2| = 0$?', options: ['1', '0', '2', '3'], answer: '1', hint: 'Прямая y = 0 попадает ровно в вершину' },
        { tag: 'Корни', text: 'Сколько корней у $|x| = 5$?', options: ['2', '1', '0', '5'], answer: '2', hint: 'Высота 5 выше вершины: x = 5 и x = −5' },
        dessert('Что у тебя сегодня с углом?', ['Угол атаки на 100 баллов', 'Острый, как ум', 'Угол обзора на ЕГЭ — широкий', 'Уголок в тетради для отдыха']),
    ],
}

