'use client'

// Параметр, часть 2 (ЕГЭ №18): ползунок двигает сами графики — параболу и гиперболу.
// Парабола: y = x² + a (вверх-вниз), y = (x − a)² (вправо-влево), корни x² + a = 0 как пересечения с осью x.
// Гипербола: y = 1/x + a (асимптота y = a), y = 1/(x − a) (асимптота x = a).

import { motion } from 'framer-motion'
import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { GOLD } from '@/components/geometry/plot-kit'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, num, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-5, 5], y: [-3, 7] }
const WINH: ParamGameProps['win'] = { x: [-5, 5], y: [-5, 5] }

// ===== Парабола =====
const PARAB_SCENES: Scene[] = [
    {
        title: 'Вверх и вниз', next: 'Число в конце — вверх-вниз', parts: [
            { t: 'say', text: 'Парабола $y = x^2$ стоит на нуле', keep: true },
            { t: 'say', text: 'Добавим параметр в конец: $y = x^2 + a$' },
            game('Парабола вверх-вниз', {
                win: WIN, range: [-2, 5], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = x² + {v}</>, (v) => <>y = x² − {v}</>),
                curves: (a) => [{ f: (x) => x * x + a }], pivot: (a) => ({ x: 0, y: a }),
                goals: [
                    { text: 'Подними вершину на 3', ok: (a) => a === 3, note: 'Плюс — парабола вверх', target: { x: 0, y: 3 } },
                    { text: 'Опусти вершину на 2', ok: (a) => a === -2, note: 'Минус — парабола вниз', target: { x: 0, y: -2 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = x^2 + 2$ — вершина в $(0;\\,2)$', '$y = x^2 - 3$ — вершина в $(0;\\,-3)$', 'Число в конце — высота вершины'] },
            { t: 'ack', label: 'Понял, число в конце — вверх-вниз' },
        ],
    },
    {
        title: 'Вправо и влево', next: 'Скобка — вправо-влево', parts: [
            { t: 'say', text: 'Теперь число в скобке: $y = (x - a)^2$', keep: true },
            { t: 'say', text: 'Смотри, куда уезжает вершина' },
            game('Парабола вправо-влево', {
                win: WIN, range: [-4, 4], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = (x − {v})²</>, (v) => <>y = (x + {v})²</>),
                curves: (a) => [{ f: (x) => (x - a) ** 2 }], pivot: (a) => ({ x: a, y: 0 }),
                goals: [
                    { text: 'Отправь вершину вправо на 2', ok: (a) => a === 2, note: '(x − 2)²: минус в скобке — вправо', target: { x: 2, y: 0 } },
                    { text: 'Отправь вершину влево на 4', ok: (a) => a === -4, note: '(x + 4)²: плюс в скобке — влево', target: { x: -4, y: 0 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = (x - 2)^2$ — вершина вправо на $2$', '$y = (x + 4)^2$ — вершина влево на $4$', 'Скобку приравняй к нулю: $x - 2 = 0$ — вершина в $2$'] },
            { t: 'ack', label: 'Понял, скобку приравниваю к нулю' },
            choice([
                { prompt: 'Куда уедет вершина у $y = (x + 6)^2$?', options: ['Влево на 6', 'Вправо на 6', 'Вверх на 6', 'Вниз на 6'], correct: 'Влево на 6', hint: 'Плюс в скобке — влево: вершина там, где x + 6 равно нулю', compact: true },
            ]),
        ],
    },
    {
        title: 'Корни — это пересечения', next: 'Корни: точки на оси x', parts: [
            { t: 'say', text: 'Корни $x^2 + a = 0$ — точки на оси x', keep: true },
            { t: 'say', text: 'Двигай параболу и считай зелёные точки' },
            game('Сколько корней', {
                win: WIN, range: [-4, 4], step: 1, init: 2, eq: (c, a) => sgn(a, (v) => <>x² + {v} = 0</>, (v) => <>x² − {v} = 0</>),
                curves: (a) => [{ f: (x) => x * x + a }],
                dots: (a) => (a < 0 ? [{ x: -Math.sqrt(-a), y: 0 }, { x: Math.sqrt(-a), y: 0 }] : a === 0 ? [{ x: 0, y: 0 }] : []),
                info: (a) => `Корней: ${a < 0 ? 2 : a === 0 ? 1 : 0}`,
                goals: [
                    { text: 'Сделай ровно 2 корня', ok: (a) => a < 0, note: 'Вершина под осью: парабола режет её дважды' },
                    { text: 'Сделай ровно 1 корень', ok: (a) => a === 0, note: 'Вершина на оси: один корень' },
                    { text: 'Сделай 0 корней', ok: (a) => a > 0, note: 'Вершина над осью: корней нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вершина под осью — два корня', 'Вершина на оси — один корень', 'Вершина над осью — корней нет'] },
            { t: 'ack', label: 'Понял, вершина решает' },
            choice([
                { prompt: 'У $x^2 + 5 = 0$ сколько корней?', options: ['0', '1', '2'], correct: '0', hint: 'Вершина на высоте 5, она над осью', compact: true },
                { prompt: '$x^2 - 9 = 0$ и ты забыл про минус корень. Что делаешь?', options: ['Беру оба: 3 и −3', 'Плачу', 'Пишу только 3', 'Иду за чаем'], correct: 'Беру оба: 3 и −3', hint: 'Вершина под осью — значит два корня', compact: true },
            ]),
        ],
    },
]

export const PARAM_PARABOLA: SceneLesson = {
    question: 'Двигаем параболу',
    mascot: 'Параметр двигает параболу',
    last: 'Парабола послушна',
    scenes: PARAB_SCENES,
    trials: [
        { tag: 'Вершина', text: 'Где вершина параболы $y = x^2 + 4$?', options: ['$(0;\\,4)$', '$(4;\\,0)$', '$(0;\\,-4)$', '$(-4;\\,0)$'], answer: '$(0;\\,4)$', hint: 'Число в конце — высота вершины' },
        { tag: 'Вершина', text: 'Где вершина параболы $y = x^2 - 7$?', options: ['$(0;\\,-7)$', '$(0;\\,7)$', '$(-7;\\,0)$', '$(7;\\,0)$'], answer: '$(0;\\,-7)$', hint: 'Минус в конце — вершина ниже нуля' },
        { tag: 'Скобка', text: 'Где вершина параболы $y = (x - 5)^2$?', options: ['$(5;\\,0)$', '$(-5;\\,0)$', '$(0;\\,5)$', '$(0;\\,-5)$'], answer: '$(5;\\,0)$', hint: 'Скобка равна нулю при x = 5' },
        { tag: 'Скобка', text: 'Где вершина параболы $y = (x + 3)^2$?', options: ['$(-3;\\,0)$', '$(3;\\,0)$', '$(0;\\,-3)$', '$(0;\\,3)$'], answer: '$(-3;\\,0)$', hint: 'x + 3 = 0 при x = −3' },
        { tag: 'Обе сразу', text: 'Где вершина параболы $y = (x - 2)^2 + 3$?', options: ['$(2;\\,3)$', '$(-2;\\,3)$', '$(2;\\,-3)$', '$(3;\\,2)$'], answer: '$(2;\\,3)$', hint: 'Скобка даёт x, добавка даёт высоту' },
        { tag: 'Корни', text: 'Сколько корней у $x^2 + 1 = 0$?', options: ['0', '1', '2', '3'], answer: '0', hint: 'Вершина на высоте 1 над осью, парабола осью не режется' },
        { tag: 'Корни', text: 'Сколько корней у $x^2 - 4 = 0$?', options: ['2', '0', '1', '4'], answer: '2', hint: 'Вершина на высоте −4 под осью' },
        dessert('Куда едет твоя вершина?', ['К сотке на ЕГЭ', 'Вверх, как настроение', 'Вправо, к каникулам', 'Туда, где нет скобок']),
    ],
}

// ===== Гипербола =====
const hyper = (a: number, c: number) => [
    { f: (x: number) => 1 / (x - a) + c, from: -5, to: a - 0.02 },
    { f: (x: number) => 1 / (x - a) + c, from: a + 0.02, to: 5 },
]
const dash = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeWidth={4} strokeDasharray="9 9" strokeLinecap="round" />

const HYPER_SCENES: Scene[] = [
    {
        title: 'Вверх и вниз', next: 'Число в конце — вверх-вниз', parts: [
            { t: 'say', text: 'Гипербола $y = \\dfrac{1}{x}$ прижимается к осям', keep: true },
            { t: 'say', text: 'Добавим число: $y = \\dfrac{1}{x} + a$' },
            game('Гипербола вверх-вниз', {
                win: WINH, range: [-3, 3], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = 1/x + {v}</>, (v) => <>y = 1/x − {v}</>),
                curves: (a) => hyper(0, a), extra: (a, { X, Y }) => dash(X(-5), Y(a), X(5), Y(a)),
                goals: [
                    { text: 'Подними пунктир на 2', ok: (a) => a === 2, note: 'Гипербола едет за пунктиром вверх', target: { x: 0, y: 2 } },
                    { text: 'Опусти пунктир на −2', ok: (a) => a === -2, note: 'Минус — вниз', target: { x: 0, y: -2 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Жёлтый пунктир — гипербола к нему тянется, но не касается', '$y = \\dfrac{1}{x} + 2$ тянется к высоте $2$'] },
            { t: 'ack', label: 'Понял, пунктир едет вверх-вниз' },
        ],
    },
    {
        title: 'Вправо и влево', next: 'Скобка — вправо-влево', parts: [
            { t: 'say', text: 'Теперь число внизу: $y = \\dfrac{1}{x - a}$', keep: true },
            { t: 'say', text: 'Пунктир стоит вертикально' },
            game('Гипербола вправо-влево', {
                win: WINH, range: [-3, 3], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = 1/(x − {v})</>, (v) => <>y = 1/(x + {v})</>),
                curves: (a) => hyper(a, 0), extra: (a, { X, Y }) => dash(X(a), Y(-5), X(a), Y(5)),
                goals: [
                    { text: 'Отправь пунктир вправо на 2', ok: (a) => a === 2, note: 'x − 2: минус — вправо', target: { x: 2, y: 0 } },
                    { text: 'Отправь пунктир влево на 2', ok: (a) => a === -2, note: 'x + 2: плюс — влево', target: { x: -2, y: 0 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['В знаменателе нельзя нуль', '$\\dfrac{1}{x - 2}$: нельзя $x = 2$, там пунктир', 'Скобку приравняй к нулю: $x - 2 = 0$ — пунктир в $2$'] },
            { t: 'ack', label: 'Понял, пунктир там, где нуль' },
            choice([
                { prompt: 'Где вертикальный пунктир у $y = \\dfrac{1}{x + 4}$?', options: ['$x = -4$', '$x = 4$', '$y = 4$', '$y = -4$'], correct: '$x = -4$', hint: 'Пунктир там, где знаменатель равен нулю: x + 4 = 0', compact: true },
            ]),
        ],
    },
    {
        title: 'Проводим через точку', next: 'Подгоняем параметр под точку', parts: [
            { t: 'say', text: 'Подгони $y = \\dfrac{1}{x} + a$ под жёлтую точку', keep: true },
            game('Гипербола и точка', {
                win: WINH, range: [-3, 3], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>y = 1/x + {v}</>, (v) => <>y = 1/x − {v}</>),
                curves: (a) => hyper(0, a), extra: (a, { X, Y }) => dash(X(-5), Y(a), X(5), Y(a)),
                goals: [
                    { text: 'Проведи гиперболу через точку', ok: (a) => a === 2, note: '1/1 + 2 = 3: точно в точку', target: { x: 1, y: 3 } },
                    { text: 'Теперь через эту', ok: (a) => a === -2, note: '1/(−1) − 2 = −3: попал', target: { x: -1, y: -3 } },
                ],
            }),
            { t: 'ack', label: 'Понял, подставляю точку' },
        ],
    },
]

export const PARAM_HYPERBOLA: SceneLesson = {
    question: 'Двигаем гиперболу',
    mascot: 'Параметр двигает гиперболу',
    last: 'Гипербола послушна',
    scenes: HYPER_SCENES,
    trials: [
        { tag: 'Пунктир', text: 'К какой высоте тянется $y = \\dfrac{1}{x} + 3$?', options: ['$3$', '$-3$', '$0$', '$\\dfrac13$'], answer: '$3$', hint: 'Число в конце — высота пунктира' },
        { tag: 'Пунктир', text: 'К какой высоте тянется $y = \\dfrac{1}{x} - 5$?', options: ['$-5$', '$5$', '$0$', '$-\\dfrac15$'], answer: '$-5$', hint: 'Минус — пунктир ниже оси x' },
        { tag: 'Пунктир', text: 'Где вертикальный пунктир у $y = \\dfrac{1}{x - 3}$?', options: ['$x = 3$', '$x = -3$', '$y = 3$', '$x = 0$'], answer: '$x = 3$', hint: 'Знаменатель равен нулю при x = 3' },
        { tag: 'Пунктир', text: 'Где вертикальный пунктир у $y = \\dfrac{1}{x + 1}$?', options: ['$x = -1$', '$x = 1$', '$y = -1$', '$x = 0$'], answer: '$x = -1$', hint: 'x + 1 = 0 при x = −1' },
        { tag: 'Точка', text: 'Гипербола $y = \\dfrac{1}{x} + a$ проходит через $(1;\\,4)$. Чему равно $a$?', options: ['$3$', '$4$', '$5$', '$-3$'], answer: '$3$', hint: 'Подставь x = 1: 1 + a = 4' },
        { tag: 'Нуль', text: 'Можно ли подставить $x = 0$ в $y = \\dfrac{1}{x}$?', options: ['Нет, на нуль делить нельзя', 'Да, будет 0', 'Да, будет 1', 'Только по средам'], answer: 'Нет, на нуль делить нельзя', hint: 'Поэтому гипербола не пересекает ось y' },
        dessert('Что у тебя тянется к пунктиру?', ['Гипербола и я к сотке', 'Рука к чаю', 'Мысли к каникулам', 'Дедлайн к дедлайну']),
    ],
}
