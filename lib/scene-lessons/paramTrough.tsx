'use client'

// Параметр, часть 5 (ЕГЭ №18): «корыто» и ромб.
// Корыто y = |x − a| + |x + 2|: плоское дно между точками −2 и a. Ромб |x| + |y| = a, 3|x| + b|y| = 12 (при равных числах — квадрат).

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

// Ромб |x|/p + |y|/q = 1: вершины (±p; 0) и (0; ±q)
const rhomb = (p: number, q: number): Cv[] => p <= 0 || q <= 0 ? [] : [
    { f: (x) => q * (1 - Math.abs(x) / p), from: -p, to: p },
    { f: (x) => -q * (1 - Math.abs(x) / p), from: -p, to: p },
]

const WIN_T: ParamGameProps['win'] = { x: [-6, 6], y: [-1, 8] }
const WIN_R: ParamGameProps['win'] = { x: [-6, 6], y: [-6, 6] }
const hitsRh = (a: number) => (Math.abs(a) > 2 ? [] : Math.abs(a) === 2 ? [{ x: 0, y: a }] : [{ x: -(2 - Math.abs(a)), y: a }, { x: 2 - Math.abs(a), y: a }])

const SCENES: Scene[] = [
    {
        title: 'Корыто', next: 'Два модуля — плоское дно', parts: [
            { t: 'say', text: 'Два модуля рядом рисуют корыто', keep: true },
            { t: 'card', title: 'КОРЫТО', tex: 'y = |x - 1| + |x + 2|' },
            { t: 'say', text: 'Сначала найдём нули модулей: $x = 1$ и $x = -2$' },
            choice([
                { prompt: 'Правее обоих нулей, при $x = 3$, сумма $|x - 1| + |x + 2|$ равна…', options: ['$7$', '$5$', '$3$', '$1$'], correct: '$7$', hint: '2 + 5: оба модуля раскрываются с плюсом', compact: true },
                { prompt: 'Между нулями, при $x = 0$, сумма равна…', options: ['$3$', '$1$', '$2$', '$0$'], correct: '$3$', hint: '1 + 2: сумма не зависит от x, поэтому дно ровное', compact: true },
            ]),
            { t: 'say', text: 'Между $-2$ и $1$ дно ровное: $y = 3$' },
            game('Корыто', {
                win: WIN_T, range: [-4, 5], step: 1, init: 1, eq: (c, a) => sgn(a, (v) => <>y = |x − {v}| + |x + 2|</>, (v) => <>y = |x + {v}| + |x + 2|</>),
                curves: (a) => [{ f: (x) => Math.abs(x - a) + Math.abs(x + 2) }], info: (a) => `Дно: ширина ${Math.abs(a + 2)}, высота ${Math.abs(a + 2)}`,
                goals: [
                    { text: 'Подними дно на высоту 5', ok: (a) => a === 3, note: 'От −2 до 3: ширина 5 и высота 5' },
                    { text: 'Сделай дно шириной 2', ok: (a) => a === 0 || a === -4, note: 'Дно узкое: два шага между точками' },
                    { text: 'Сожми дно в точку', ok: (a) => a === -2, note: 'Точки совпали: корыто стало уголком' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Дно между точками $-2$ и $1$', 'Высота дна: $1 - (-2) = 3$', 'Точки совпали — дна нет, остался уголок'] },
            { t: 'ack', label: 'Понял, дно между двумя точками' },
            choice([
                { prompt: 'Дно у $y = |x - 4| + |x + 1|$ на какой высоте?', options: ['$5$', '$3$', '$4$', '$1$'], correct: '$5$', hint: 'Высота равна расстоянию между точками 4 и −1', compact: true },
            ]),
        ],
    },
    {
        title: 'Ромб', next: 'Два модуля с y — ромб', parts: [
            { t: 'say', text: 'Модули и у $x$, и у $y$ рисуют ромб', keep: true },
            game('Ромб растёт', {
                win: WIN_R, range: [-2, 5], step: 1, init: 1, eq: (c, a) => <>|x| + |y| = {sgn(a, () => c, () => <>−{c}</>)}</>,
                curves: (a) => rhomb(a, a), pivot: { x: 0, y: 0 }, info: (a) => (a < 0 ? 'Справа минус: фигуры нет' : a === 0 ? 'Одна точка' : `Вершины на расстоянии ${a}`),
                goals: [
                    { text: 'Сделай вершины на расстоянии 3', ok: (a) => a === 3, note: 'Ромб с вершинами (±3; 0) и (0; ±3)' },
                    { text: 'Сожми ромб в точку', ok: (a) => a === 0, note: 'Ноль: только начало координат' },
                    { text: 'Убери фигуру совсем', ok: (a) => a < 0, note: 'Сумма модулей не бывает отрицательной' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$|x| + |y| = 2$ — вершины $(\\pm 2;\\,0)$ и $(0;\\,\\pm 2)$', 'Справа минус — фигуры нет', 'Справа ноль — одна точка'] },
            { t: 'ack', label: 'Понял, ромб растёт с числом справа' },
        ],
    },
    {
        title: 'Ромб или квадрат', next: 'Одинаковые числа — квадрат', parts: [
            { t: 'say', text: 'Поставим число перед $|y|$: $3|x| + b|y| = 12$', keep: true },
            { t: 'say', text: 'Вершина справа стоит: $(4;\\,0)$' },
            game('Ромб тоньше и толще', {
                win: WIN_R, range: [1, 6], step: 1, init: 1, eq: (c) => <>3|x| + {c}|y| = 12</>,
                curves: (a) => rhomb(4, 12 / a), info: (a) => `Вершина сверху: (0; ${12 / a})`,
                goals: [
                    { text: 'Сделай вершину сверху на высоте 3', ok: (a) => a === 4, note: '12 : 4 = 3: ромб как на доске' },
                    { text: 'Вытяни ромб: вершина сверху на 6', ok: (a) => a === 2, note: '12 : 2 = 6: ромб высокий' },
                    { text: 'Сделай квадрат', ok: (a) => a === 3, note: 'Равные числа — одинаковые диагонали: квадрат' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$3|x| + 4|y| = 12$ — вершины $(\\pm 4;\\,0)$ и $(0;\\,\\pm 3)$', '$3|x| + 3|y| = 12$ — квадрат: $|x| + |y| = 4$', 'Вершины: делим правую часть на число'] },
            { t: 'ack', label: 'Понял, равные числа — квадрат' },
            choice([
                { prompt: 'Вершины у $2|x| + 5|y| = 10$?', options: ['$(\\pm 5;\\,0)$ и $(0;\\,\\pm 2)$', '$(\\pm 2;\\,0)$ и $(0;\\,\\pm 5)$', '$(\\pm 10;\\,0)$ и $(0;\\,\\pm 10)$', '$(\\pm 5;\\,0)$ и $(0;\\,\\pm 5)$'], correct: '$(\\pm 5;\\,0)$ и $(0;\\,\\pm 2)$', hint: 'При y = 0 остаётся 2|x| = 10, при x = 0 остаётся 5|y| = 10', compact: true },
            ]),
        ],
    },
    {
        title: 'Прямая и ромб', next: 'Считаем точки пересечения', parts: [
            { t: 'say', text: 'Прямая $y = a$ ездит по ромбу $|x| + |y| = 2$', keep: true },
            game('Прямая и ромб', {
                win: WIN_R, range: [-4, 4], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>y = {v}</>, (v) => <>y = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: rhomb(2, 2), dots: hitsRh, info: (a) => `Точек пересечения: ${hitsRh(a).length}`,
                goals: [
                    { text: 'Сделай ровно 2 точки', ok: (a) => hitsRh(a).length === 2, note: 'Прямая режет две стороны' },
                    { text: 'Сделай ровно 1 точку', ok: (a) => hitsRh(a).length === 1, note: 'Прямая точно в вершине: одна точка' },
                    { text: 'Сделай 0 точек', ok: (a) => hitsRh(a).length === 0, note: 'Прямая мимо ромба' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Прямая в самой вершине — одна точка', 'Между вершинами — две', 'У ромба касание — это угол, а не гладкая линия'] },
            { t: 'ack', label: 'Понял, одна точка — вершина' },
        ],
    },
]

export const PARAM_TROUGH: SceneLesson = {
    question: 'Корыто и ромб',
    mascot: 'Модули рисуют корыто и ромб',
    last: 'Корыто и ромб покорены',
    scenes: SCENES,
    trials: [
        { tag: 'Корыто', text: 'На какой высоте дно у $y = |x - 1| + |x + 2|$?', options: ['$3$', '$1$', '$2$', '$5$'], answer: '$3$', hint: 'Расстояние между точками 1 и −2 равно 3' },
        { tag: 'Корыто', text: 'Между какими точками дно у $y = |x - 5| + |x + 1|$?', options: ['$-1$ и $5$', '$1$ и $5$', '$-5$ и $1$', '$-1$ и $-5$'], answer: '$-1$ и $5$', hint: 'Знак в модуле наоборот: x + 1 = 0 при x = −1' },
        { tag: 'Ромб', text: 'Вершины фигуры $|x| + |y| = 3$?', options: ['$(\\pm 3;\\,0)$ и $(0;\\,\\pm 3)$', '$(\\pm 9;\\,0)$ и $(0;\\,\\pm 9)$', '$(3;\\,3)$ и $(-3;\\,-3)$', '$(0;\\,0)$'], answer: '$(\\pm 3;\\,0)$ и $(0;\\,\\pm 3)$', hint: 'При y = 0 остаётся |x| = 3, при x = 0 остаётся |y| = 3' },
        { tag: 'Ромб', text: 'Что задаёт $|x| + |y| = 0$?', options: ['Одну точку', 'Ромб', 'Квадрат', 'Ничего'], answer: 'Одну точку', hint: 'Оба модуля равны нулю только в начале координат' },
        { tag: 'Ромб', text: 'Что задаёт $|x| + |y| = -2$?', options: ['Ничего', 'Одну точку', 'Ромб', 'Прямую'], answer: 'Ничего', hint: 'Сумма модулей не бывает отрицательной' },
        { tag: 'Квадрат', text: 'Какая фигура у $5|x| + 5|y| = 10$?', options: ['Квадрат', 'Узкий ромб', 'Окружность', 'Круг'], answer: 'Квадрат', hint: 'Разделим на 5: |x| + |y| = 2, а диагонали равны' },
        { tag: 'Вершина', text: 'Верхняя вершина у $3|x| + 4|y| = 12$?', options: ['$(0;\\,3)$', '$(0;\\,4)$', '$(0;\\,12)$', '$(4;\\,0)$'], answer: '$(0;\\,3)$', hint: 'При x = 0 остаётся 4|y| = 12, значит y = 3' },
        dessert('Что у тебя сегодня плоское?', ['Дно корыта, зато прочное', 'Настроение, всё ровно', 'Шутки про ромб', 'Расписание, но я успею']),
    ],
}
