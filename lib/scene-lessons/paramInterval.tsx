'use client'

// Параметр, часть 18 (ЕГЭ №18): корни в промежутке (видео 4:20) и линейное неравенство (видео 3:49).
// x² − 2(a + 1)x + 9a − 5 = 0, оба корня в (−6; 6): D ≥ 0, вершина a + 1 в (−6; 6), f(−6) > 0, f(6) > 0 ⇒ −43/21 < a ≤ 1.
// (a² − a)x < 3 − 3a: a = 0 — любой x, a = 1 — нет решений, a < 0 или a > 1 — x < −3/a, 0 < a < 1 — x > −3/a.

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

const WIN: ParamGameProps['win'] = { x: [-9, 9], y: [-12, 40] }
const f = (a: number) => (x: number) => x * x - 2 * (a + 1) * x + 9 * a - 5
const disc = (a: number) => 4 * (a - 1) * (a - 6)
const roots = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const m = a + 1, s = Math.sqrt(d) / 2
    return d === 0 ? [m] : [m - s, m + s]
}
const inside = (a: number) => roots(a).length > 0 && roots(a).every((x) => x > -6 && x < 6)
const edges = (_a: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => (
    <>
        {[-6, 6].map((x) => <line key={x} x1={X(x)} x2={X(x)} y1={Y(WIN.y[0])} y2={Y(WIN.y[1])} stroke={GOLD} strokeWidth={3} strokeDasharray="8 7" />)}
    </>
)

const SCENES_INTERVAL: Scene[] = [
    {
        title: 'Корни между шестёрками', next: 'Четыре условия', parts: [
            { t: 'say', text: 'Оба корня должны попасть между $-6$ и $6$', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: 'x^2 - 2(a + 1)x + 9a - 5 = 0,\\quad |x| < 6' },
            game('Корни в промежутке', {
                win: WIN, range: [-4, 7], step: 0.5, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: f(a) }], extra: edges, dots: (a) => roots(a).map((x) => ({ x, y: 0 })),
                info: (a) => (roots(a).length === 0 ? 'Корней нет' : inside(a) ? 'Оба корня между пунктирами: подходит' : 'Корень выскочил за пунктир'),
                goals: [
                    { text: 'Загони оба корня между пунктирами', ok: inside, note: 'Оба корня в промежутке: подходит' },
                    { text: 'Выгони корень за правый пунктир', ok: (a) => roots(a).length > 0 && roots(a).some((x) => x >= 6), note: 'Правый корень вышел за шесть' },
                    { text: 'Выгони корень за левый пунктир', ok: (a) => roots(a).length > 0 && roots(a).some((x) => x <= -6), note: 'Левый корень вышел за минус шесть' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Корни есть: дискриминант не меньше нуля', 'Вершина между $-6$ и $6$', 'На обоих краях парабола выше оси: в $-6$ и в $6$ больше нуля'] },
            { t: 'ack', label: 'Понял, на краях парабола выше оси' },
            choice([
                { prompt: 'Вершина между $-6$ и $6$, дискриминант положительный. Этого хватит?', options: ['Нет, ветвь может вылезти за край', 'Да', 'Только при D = 0', 'Не знаю, плачу'], correct: 'Нет, ветвь может вылезти за край', hint: 'Нужно ещё смотреть значения в −6 и в 6', compact: true },
                { prompt: 'Условие $|x| < 6$ строгое. Значение на краю…', options: ['строго больше нуля', 'не меньше нуля', 'равно нулю', 'любое'], correct: 'строго больше нуля', hint: 'Парабола не должна даже касаться края', compact: true },
            ]),
        ],
    },
    {
        title: 'Считаем четыре условия', next: 'Пересечение даёт ответ', parts: [
            { t: 'say', text: 'Вершина: $a + 1$ между $-6$ и $6$', keep: true },
            { t: 'card', title: 'ВЕРШИНА', tex: '-7 < a < 5' },
            { t: 'card', title: 'В МИНУС ШЕСТИ', tex: '43 + 21a > 0 \\Rightarrow a > -\\tfrac{43}{21}' },
            { t: 'card', title: 'В ШЕСТИ', tex: '19 - 3a > 0 \\Rightarrow a < \\tfrac{19}{3}' },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: '4(a - 1)(a - 6) \\geq 0 \\Rightarrow a \\leq 1 \\text{ или } a \\geq 6' },
            { t: 'say', text: 'Берём то, что подходит под все четыре' },
            { t: 'card', title: 'ОТВЕТ', tex: '-\\tfrac{43}{21} < a \\leq 1' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вершина требует $a < 5$, поэтому $a \\geq 6$ отпадает', 'Дискриминант нуль разрешён: корень один, но он в промежутке'] },
            { t: 'ack', label: 'Понял, ответ от −43/21 до 1' },
            choice([
                { prompt: 'Подходит ли $a = 1$?', options: ['Да: один корень $x = 2$ внутри', 'Нет, корень один', 'Нет, он на краю', 'Только в понедельник'], correct: 'Да: один корень $x = 2$ внутри', hint: 'При D = 0 корень один, 2 лежит между −6 и 6', compact: true },
            ]),
        ],
    },
]

export const PARAM_INTERVAL: SceneLesson = {
    question: 'Корни в промежутке',
    mascot: 'Корни между границами',
    last: 'На краях выше оси',
    scenes: SCENES_INTERVAL,
    trials: [
        { tag: 'Вершина', text: 'Корни в $(-6;\\,6)$. Где вершина?', options: ['Между $-6$ и $6$', 'Левее $-6$', 'Правее $6$', 'Где угодно'], answer: 'Между $-6$ и $6$', hint: 'Корни по обе стороны от вершины' },
        { tag: 'Край', text: 'Что с параболой в точке $x = 6$?', options: ['Выше оси', 'Ниже оси', 'На оси', 'Не важно'], answer: 'Выше оси', hint: 'Ветви вверх, корни левее края' },
        { tag: 'Строго', text: 'А если бы условие было $|x| \\leq 6$?', options: ['На краю нуль разрешён', 'Всё то же', 'Корней нет', 'Нужна ещё вершина'], answer: 'На краю нуль разрешён', hint: 'Парабола может пройти через край' },
        { tag: 'Дискриминант', text: 'Нуль у дискриминанта разрешён?', options: ['Да, корень один и он в промежутке', 'Нет', 'Только в конце', 'Никогда'], answer: 'Да, корень один и он в промежутке', hint: 'Один корень в промежутке подходит' },
        { tag: 'Вершина', text: 'Из $-6 < a + 1 < 6$ получается…', options: ['$-7 < a < 5$', '$-6 < a < 6$', '$-5 < a < 7$', '$a < 5$'], answer: '$-7 < a < 5$', hint: 'Вычитаем 1' },
        { tag: 'Ответ', text: 'Какой ответ?', options: ['$-\\tfrac{43}{21} < a \\leq 1$', '$a \\geq 6$', '$-7 < a < 5$', '$1 < a < 6$'], answer: '$-\\tfrac{43}{21} < a \\leq 1$', hint: 'Пересечение четырёх условий' },
        dessert('Где у тебя сегодня корни?', ['Между шестёрками, всё чётко', 'На краю, но держусь', 'Один, зато свой', 'В отпуске, но на связи']),
    ],
}

// ───── линейное неравенство (a² − a)x < 3 − 3a ─────
const SCENES_LINEAR: Scene[] = [
    {
        title: 'Три случая', next: 'Смотрим на число перед x', parts: [
            { t: 'say', text: 'Смотрим на число перед $x$', keep: true },
            { t: 'card', title: 'НЕРАВЕНСТВО', tex: '(a^2 - a)x < 3 - 3a' },
            { t: 'say', text: 'Число перед $x$ может быть нулём, плюсом или минусом' },
            { t: 'card', title: 'НУЛЬ', tex: 'a = 0:\\ 0 < 3 \\text{ — любой } x;\\quad a = 1:\\ 0 < 0 \\text{ — нет решений}' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Перед $x$ нуль: неравенство превращается в $0 < \\text{число}$', '$0 < 3$ верно — подходит любой $x$', '$0 < 0$ неверно — решений нет'] },
            { t: 'ack', label: 'Понял, при нуле смотрим на правую часть' },
            choice([
                { prompt: 'При $a = 0$ неравенство $0 \\cdot x < 3$. Сколько решений?', options: ['Любое $x$', 'Нет', 'Одно', 'Два'], correct: 'Любое $x$', hint: '0 < 3 верно всегда', compact: true },
                { prompt: 'При $a = 1$ неравенство $0 \\cdot x < 0$. Сколько решений?', options: ['Нет решений', 'Любое $x$', 'Одно', 'Всё зависит от x'], correct: 'Нет решений', hint: '0 < 0 неверно', compact: true },
            ]),
        ],
    },
    {
        title: 'Делим и смотрим на знак', next: 'Минус разворачивает знак', parts: [
            { t: 'say', text: 'Делим на число перед $x$: у минуса знак разворачивается', keep: true },
            { t: 'card', title: 'ПЛЮС', tex: 'a < 0 \\text{ или } a > 1:\\ x < -\\tfrac{3}{a}' },
            { t: 'card', title: 'МИНУС', tex: '0 < a < 1:\\ x > -\\tfrac{3}{a}' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Делим на плюс — знак остаётся', 'Делим на минус — знак разворачивается', '$a^2 - a$ при $a = \\tfrac12$ отрицательное: $\\tfrac14 - \\tfrac12 = -\\tfrac14$'] },
            { t: 'ack', label: 'Понял, на минус делим — знак разворачивается' },
            choice([
                { prompt: 'При $a = 2$ число $a^2 - a$ равно $2$. Знак неравенства…', options: ['остаётся', 'разворачивается', 'исчезает', 'меняется на равно'], correct: 'остаётся', hint: 'Делим на плюс два', compact: true },
                { prompt: 'При $a = \\tfrac12$ число $a^2 - a$ отрицательное. Знак…', options: ['разворачивается', 'остаётся', 'исчезает', 'не знаю, плачу'], correct: 'разворачивается', hint: 'Делим на минус', compact: true },
            ]),
        ],
    },
]

export const PARAM_LINEAR_INEQ: SceneLesson = {
    question: 'Линейное неравенство',
    mascot: 'Знак при делении',
    last: 'Плюс или минус перед x',
    scenes: SCENES_LINEAR,
    trials: [
        { tag: 'Нуль', text: '$0 \\cdot x < 5$. Сколько решений?', options: ['Любое $x$', 'Нет', 'Одно', 'Два'], answer: 'Любое $x$', hint: '0 < 5 верно' },
        { tag: 'Нуль', text: '$0 \\cdot x < -2$. Сколько решений?', options: ['Нет', 'Любое $x$', 'Одно', 'Два'], answer: 'Нет', hint: '0 < −2 неверно' },
        { tag: 'Плюс', text: '$3x < 6$. Ответ?', options: ['$x < 2$', '$x > 2$', '$x < 18$', '$x > 18$'], answer: '$x < 2$', hint: 'Делим на плюс три' },
        { tag: 'Минус', text: '$-3x < 6$. Ответ?', options: ['$x > -2$', '$x < -2$', '$x < 2$', '$x > 2$'], answer: '$x > -2$', hint: 'Делим на минус три — знак разворачивается' },
        { tag: 'Случаи', text: 'Сколько случаев в $(a^2 - a)x < 3 - 3a$?', options: ['Пять: четыре промежутка и точки $0$, $1$', 'Один', 'Два', 'Бесконечно много'], answer: 'Пять: четыре промежутка и точки $0$, $1$', hint: 'a < 0, a = 0, 0 < a < 1, a = 1, a > 1' },
        dessert('Что у тебя сегодня перед x?', ['Плюс, и знак на месте', 'Минус, но развернулся красиво', 'Нуль, зато спокойно', 'Дробь, но я справлюсь']),
    ],
}
