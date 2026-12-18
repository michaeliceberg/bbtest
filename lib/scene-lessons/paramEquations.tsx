'use client'

// Параметр, часть 13 (ЕГЭ №18): уравнения с параметром без «рисунка параметра» — случаи.
// 1) a²x − 5a = 9x − 15  →  x(a² − 9) = 5a − 15: особые a = ±3.
// 2) x² + 2(a + 1)x + 9a − 5 = 0: дискриминант 4(a − 1)(a − 6).
// 3) x² − 2(a + 1)x + 9a − 5 = 0: оба корня больше 5 при 6 ≤ a < 10.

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
const minus = (v: number) => String(v).replace('-', '−')

// корни x² + bx + c = 0
const quad = (b: number, c: number) => {
    const d = b * b - 4 * c
    if (d < 0) return []
    if (d === 0) return [-b / 2]
    return [(-b - Math.sqrt(d)) / 2, (-b + Math.sqrt(d)) / 2]
}

// ===== 1. Линейное: x(a² − 9) = 5a − 15 =====
const WIN_L: ParamGameProps['win'] = { x: [-8, 8], y: [-35, 35] }
const linCount = (a: number) => (a === 3 ? 'inf' : a === -3 ? 'none' : 'one')

const LIN_SCENES: Scene[] = [
    {
        title: 'Собираем x в одну часть', next: 'Сначала приводим к виду «число на x»', parts: [
            { t: 'say', text: 'Параметр $a$ — просто число, пока не знаем какое', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: 'a^2 x - 5a = 9x - 15' },
            { t: 'say', text: 'Все $x$ влево, остальное вправо' },
            { t: 'card', title: 'РЕЗУЛЬТАТ', tex: 'x(a^2 - 9) = 5a - 15' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Слева $x$ умножен на число в скобке', 'Если скобка не нуль — делим на неё', 'Если скобка нуль — делить нельзя, смотрим отдельно'] },
            { t: 'ack', label: 'Понял, скобка у x решает всё' },
            { t: 'say', text: 'Скобка нуль, когда $a^2 - 9 = 0$, то есть $a = 3$ или $a = -3$', keep: true },
            game('Прямая и уровень', {
                win: WIN_L, range: [-5, 5], step: 1, init: 0, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                line: (a) => ({ k: a * a - 9, b: 0 }), curves: (a) => [{ f: () => 5 * a - 15 }],
                dots: (a) => (a * a === 9 ? [] : [{ x: 5 / (a + 3), y: 5 * a - 15 }]),
                info: (a) => (linCount(a) === 'inf' ? '0 · x = 0: подходит любой x' : linCount(a) === 'none' ? '0 · x = −30: решений нет' : `Один корень x = 5 / (a + 3)`),
                goals: [
                    { text: 'Поймай бесконечно много решений', ok: (a) => a === 3, note: 'a = 3: 0 · x = 0, подходит любой x' },
                    { text: 'Поймай «решений нет»', ok: (a) => a === -3, note: 'a = −3: 0 · x = −30, так не бывает' },
                    { text: 'Поймай ровно одно решение', ok: (a) => a * a !== 9, note: 'Обычное a: делим и получаем одно x' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$a = 3$: $0 \\cdot x = 0$ — любой $x$', '$a = -3$: $0 \\cdot x = -30$ — решений нет', 'Остальные $a$: одно решение'] },
            { t: 'ack', label: 'Понял, два особых a и все остальные' },
            choice([
                { prompt: 'Получилось $0 \\cdot x = 5$. Что делаем?', options: ['Решений нет', 'Любой x', 'x = 5', 'Звоним репетитору'], correct: 'Решений нет', hint: 'Нуль на что угодно — нуль, а не 5', compact: true },
                { prompt: 'Получилось $0 \\cdot x = 0$. Что делаем?', options: ['Любой x подходит', 'Решений нет', 'x = 0', 'Плачем и пересчитываем'], correct: 'Любой x подходит', hint: 'Равенство верное при любом x', compact: true },
            ]),
        ],
    },
]

export const PARAM_LINEAR: SceneLesson = {
    question: 'Линейное уравнение с параметром',
    mascot: 'Сначала скобка у x',
    last: 'Линейное укрощено',
    scenes: LIN_SCENES,
    trials: [
        { tag: 'Вид', text: 'Приведём $a^2 x - 5a = 9x - 15$ к виду…', options: ['$x(a^2 - 9) = 5a - 15$', '$x(a^2 + 9) = 5a - 15$', '$x(a^2 - 9) = 5a + 15$', '$x = 5a - 15$'], answer: '$x(a^2 - 9) = 5a - 15$', hint: 'Перенеси 9x влево, −5a вправо: знаки меняются' },
        { tag: 'Особые', text: 'Скобка $a^2 - 9$ равна нулю при…', options: ['$a = 3$ и $a = -3$', 'Только $a = 3$', '$a = 9$', '$a = 0$'], answer: '$a = 3$ и $a = -3$', hint: 'a² = 9 даёт два числа' },
        { tag: 'a = 3', text: 'При $a = 3$ правая часть $5a - 15$ равна…', options: ['$0$', '$30$', '$-30$', '$15$'], answer: '$0$', hint: '15 − 15' },
        { tag: 'a = 3', text: 'При $a = 3$ получается $0 \\cdot x = 0$. Решений…', options: ['Бесконечно много', 'Нет', 'Одно', 'Два'], answer: 'Бесконечно много', hint: 'Верно при любом x' },
        { tag: 'a = −3', text: 'При $a = -3$ получается $0 \\cdot x = -30$. Решений…', options: ['Нет', 'Бесконечно много', 'Одно', 'Два'], answer: 'Нет', hint: 'Нуль на x нулём и остаётся' },
        { tag: 'Остальные', text: 'При $a = 2$ решение?', options: ['Одно', 'Бесконечно много', 'Нет', 'Два'], answer: 'Одно', hint: 'Скобка не нуль, делим на неё' },
        { tag: 'Деление', text: 'Что нельзя делать, пока не проверил, нуль ли скобка?', options: ['Делить на неё', 'Умножать на неё', 'Складывать', 'Смотреть на неё'], answer: 'Делить на неё', hint: 'На нуль делить нельзя' },
        dessert('На что ты сегодня не делил?', ['На нуль и на понедельник', 'На друзей, всё моё', 'На сон, спал мало', 'Ни на что, я делю только пиццу']),
    ],
}

// ===== 2. Дискриминант: x² + 2(a + 1)x + 9a − 5 = 0 =====
const WIN_D: ParamGameProps['win'] = { x: [-14, 8], y: [-26, 26] }
const dRoots = (a: number) => quad(2 * (a + 1), 9 * a - 5)
const fD = (a: number) => (x: number) => x * x + 2 * (a + 1) * x + 9 * a - 5

const DISC_SCENES: Scene[] = [
    {
        title: 'Три случая дискриминанта', next: 'Считаем дискриминант', parts: [
            { t: 'say', text: 'Корни квадратного уравнения решает дискриминант', keep: true },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: 'D = (2a + 2)^2 - 4(9a - 5) = 4a^2 - 28a + 24' },
            { t: 'say', text: 'Делим на $4$: получим $a^2 - 7a + 6$' },
            { t: 'say', text: 'Корни: $a = 1$ и $a = 6$' },
            game('Двигаем параболу', {
                win: WIN_D, range: [-2, 8], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: fD(a) }], dots: (a) => dRoots(a).map((x) => ({ x, y: 0 })), info: (a) => `Корней: ${dRoots(a).length}`,
                goals: [
                    { text: 'Поймай ровно один корень', ok: (a) => dRoots(a).length === 1, note: 'D = 0 бывает при a = 1 и a = 6: парабола касается оси' },
                    { text: 'Поймай два корня', ok: (a) => dRoots(a).length === 2, note: 'D > 0: парабола режет ось дважды' },
                    { text: 'Убери корни совсем', ok: (a) => dRoots(a).length === 0, note: 'D < 0: парабола висит над осью' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$a < 1$ или $a > 6$: два корня', '$a = 1$ или $a = 6$: один корень', '$1 < a < 6$: корней нет'] },
            { t: 'ack', label: 'Понял, нули дискриминанта — края' },
            choice([
                { prompt: 'При $a = 3$ корней…', options: ['Нет', 'Один', 'Два', 'Три'], correct: 'Нет', hint: '3 лежит между 1 и 6', compact: true },
                { prompt: 'При $a = 10$ корней…', options: ['Два', 'Нет', 'Один', 'Четыре'], correct: 'Два', hint: '10 больше 6', compact: true },
            ]),
        ],
    },
]

export const PARAM_DISCRIMINANT: SceneLesson = {
    question: 'Сколько корней у квадратного',
    mascot: 'Дискриминант решает',
    last: 'Дискриминант покорён',
    scenes: DISC_SCENES,
    trials: [
        { tag: 'Дискриминант', text: 'При каком знаке $D$ один корень?', options: ['$D = 0$', '$D > 0$', '$D < 0$', 'Всегда'], answer: '$D = 0$', hint: 'Парабола касается оси' },
        { tag: 'Дискриминант', text: 'При каком знаке $D$ нет корней?', options: ['$D < 0$', '$D = 0$', '$D > 0$', 'Никогда'], answer: '$D < 0$', hint: 'Парабола не достаёт до оси' },
        { tag: 'Корни a', text: 'Корни $a^2 - 7a + 6 = 0$?', options: ['$1$ и $6$', '$-1$ и $-6$', '$2$ и $3$', '$0$ и $7$'], answer: '$1$ и $6$', hint: '1 · 6 = 6 и 1 + 6 = 7' },
        { tag: 'Случай', text: 'При $a = 0$ корней…', options: ['Два', 'Один', 'Нет', 'Три'], answer: 'Два', hint: '0 меньше 1, там D > 0' },
        { tag: 'Случай', text: 'При $a = 6$ корней…', options: ['Один', 'Два', 'Нет', 'Три'], answer: 'Один', hint: 'D = 0' },
        { tag: 'Случай', text: 'При $a = 4$ корней…', options: ['Нет', 'Один', 'Два', 'Четыре'], answer: 'Нет', hint: '4 между 1 и 6' },
        { tag: 'Ответ', text: 'При каких $a$ корней нет?', options: ['$1 < a < 6$', '$a < 1$ или $a > 6$', '$a = 1$ или $a = 6$', 'При любых'], answer: '$1 < a < 6$', hint: 'Между корнями дискриминанта он отрицателен' },
        dessert('Сколько у тебя корней сегодня?', ['Два, и оба верные', 'Один, зато мой', 'Ни одного, но с настроением', 'Корни у дерева, а я в отпуске']),
    ],
}

// ===== 3. Корни правее 5: x² − 2(a + 1)x + 9a − 5 = 0 =====
const WIN_R: ParamGameProps['win'] = { x: [-4, 14], y: [-20, 40] }
const rRoots = (a: number) => quad(-2 * (a + 1), 9 * a - 5)
const fR = (a: number) => (x: number) => x * x - 2 * (a + 1) * x + 9 * a - 5
const bothRight = (a: number) => a >= 6 && a < 10
const fiveLine = (_a: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => (
    <line x1={X(5)} x2={X(5)} y1={Y(WIN_R.y[0])} y2={Y(WIN_R.y[1])} stroke={GOLD} strokeWidth={3} strokeDasharray="8 7" />
)

const RIGHT_SCENES: Scene[] = [
    {
        title: 'Оба корня правее пяти', next: 'Три условия для параболы', parts: [
            { t: 'say', text: 'Нужно, чтобы оба корня были больше $5$', keep: true },
            { t: 'card', title: 'ПАРАБОЛА', tex: 'f(x) = x^2 - 2(a + 1)x + 9a - 5' },
            game('Корни правее 5', {
                win: WIN_R, range: [0, 12], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: fR(a) }], extra: fiveLine, dots: (a) => rRoots(a).map((x) => ({ x, y: 0 })),
                info: (a) => (rRoots(a).length === 0 ? 'Корней нет' : `Корни: ${rRoots(a).map((x) => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−')).join(' и ')}`),
                goals: [
                    { text: 'Поставь оба корня правее жёлтой линии', ok: bothRight, note: 'Оба корня больше 5: нужны три условия сразу' },
                    { text: 'Сделай корни так, чтобы один был левее пяти', ok: (a) => a > 10 || a < 1, note: 'Парабола достаёт ось и слева, и справа от 5' },
                    { text: 'Убери корни', ok: (a) => rRoots(a).length === 0, note: 'Дискриминант отрицателен: условие не выполнено' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Корни есть: $D \\geq 0$', 'Вершина правее $5$', 'Значение в пяти положительно: $f(5) > 0$'] },
            { t: 'ack', label: 'Понял, три условия на одну параболу' },
            choice([
                { prompt: 'Вершина параболы $x = a + 1$ правее пяти. Что получаем?', options: ['$a > 4$', '$a < 4$', '$a > 6$', '$a < 10$'], correct: '$a > 4$', hint: 'a + 1 > 5', compact: true },
                { prompt: '$f(5) = 10 - a > 0$. Что получаем?', options: ['$a < 10$', '$a > 10$', '$a < 5$', '$a > 5$'], correct: '$a < 10$', hint: 'Перенеси a вправо', compact: true },
            ]),
            { t: 'say', text: '$D \\geq 0$ даёт $a \\leq 1$ или $a \\geq 6$' },
            { t: 'say', text: 'Вместе с $a > 4$ и $a < 10$ остаётся отрезок $[6;\\,10)$' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Ответ: $6 \\leq a < 10$', 'Левый край — касание, $D = 0$', 'Правый край не входит: корень равен 5'] },
            { t: 'ack', label: 'Понял, ответ от шести до десяти' },
        ],
    },
]

export const PARAM_ROOTS_RIGHT: SceneLesson = {
    question: 'Корни правее числа',
    mascot: 'Три условия для корней',
    last: 'Корни расставлены',
    scenes: RIGHT_SCENES,
    trials: [
        { tag: 'Условия', text: 'Сколько условий нужно, чтобы оба корня были правее 5?', options: ['3', '1', '2', '5'], answer: '3', hint: 'Дискриминант, вершина, значение в пяти' },
        { tag: 'Дискриминант', text: 'Корни существуют, когда…', options: ['$D \\geq 0$', '$D < 0$', '$D = -1$', 'Всегда'], answer: '$D \\geq 0$', hint: 'Нуль тоже подходит: корень один' },
        { tag: 'Вершина', text: 'Вершина $x = a + 1$ правее пяти при…', options: ['$a > 4$', '$a > 5$', '$a < 4$', '$a > 6$'], answer: '$a > 4$', hint: 'a + 1 > 5' },
        { tag: 'Значение', text: 'Чему равно $f(5)$?', options: ['$10 - a$', '$a - 10$', '$25 - a$', '$5a$'], answer: '$10 - a$', hint: '25 − 10(a + 1) + 9a − 5' },
        { tag: 'Значение', text: 'Для чего нужно $f(5) > 0$?', options: ['Чтобы пятёрка была вне корней', 'Чтобы D был нуль', 'Чтобы корней не было', 'Чтобы вершина была ниже'], answer: 'Чтобы пятёрка была вне корней', hint: 'Парабола ветвями вверх: в пяти она выше оси' },
        { tag: 'Ответ', text: 'При каких $a$ оба корня больше 5?', options: ['$6 \\leq a < 10$', '$4 < a < 10$', '$a \\geq 6$', '$1 \\leq a \\leq 6$'], answer: '$6 \\leq a < 10$', hint: 'Пересечение трёх условий' },
        { tag: 'Край', text: 'Почему $a = 10$ не входит?', options: ['Один корень равен 5', 'D отрицателен', 'Вершина левее', 'Корней нет'], answer: 'Один корень равен 5', hint: 'Нужно строго больше 5' },
        dessert('Куда ты сегодня сдвинул корни?', ['Подальше от дедлайна', 'К сотке, правее пятёрки', 'В отпуск без заботы', 'Вправо, как и мой рост']),
    ],
}
