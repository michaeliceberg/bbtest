'use client'

// Параметр, часть 9 (ЕГЭ №18): касание и параметр на оси.
// Урок «Касание»: прямая y = 3x + a ездит по параболе y = x² − 5x + 3, касание — когда дискриминант равен нулю (a = −13).
// Урок «Параметр на оси»: из x² − 2x + a = 0 выражаем a = −x² + 2x и считаем корни, выколотая точка x ≠ 0.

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
const inWin = (win: ParamGameProps['win'], pts: { x: number; y: number }[]) => pts.filter((p) => p.x >= win.x[0] && p.x <= win.x[1] && p.y >= win.y[0] && p.y <= win.y[1])

// ===== Касание: y = 3x + a и y = x² − 5x + 3, дискриминант D = 52 + 4a =====
const WIN_T: ParamGameProps['win'] = { x: [-2, 8], y: [-8, 6] }
const disc = (a: number) => 52 + 4 * a
const tangHits = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const xs = d === 0 ? [4] : [(8 - Math.sqrt(d)) / 2, (8 + Math.sqrt(d)) / 2]
    return inWin(WIN_T, xs.map((x) => ({ x, y: 3 * x + a })))
}
const tangCount = (a: number) => (disc(a) < 0 ? 0 : disc(a) === 0 ? 1 : 2)

const TANG_SCENES: Scene[] = [
    {
        title: 'Прямая едет по параболе', next: 'Считаем пересечения', parts: [
            { t: 'say', text: 'Параллельные прямые $y = 3x + a$ едут по параболе', keep: true },
            { t: 'card', title: 'ПАРАБОЛА', tex: 'y = x^2 - 5x + 3' },
            game('Прямая и парабола', {
                win: WIN_T, range: [-16, 2], step: 1, init: -16, eq: (c, a) => sgn(a, (v) => <>y = 3x + {v}</>, (v) => <>y = 3x − {v}</>),
                line: (a) => ({ k: 3, b: a }), curves: [{ f: (x) => x * x - 5 * x + 3 }], dots: tangHits, info: (a) => `Общих точек: ${tangCount(a)}`,
                goals: [
                    { text: 'Сделай ровно 2 общие точки', ok: (a) => tangCount(a) === 2, note: 'Прямая режет параболу' },
                    { text: 'Поймай ровно 1 общую точку', ok: (a) => tangCount(a) === 1, note: 'Одна точка — прямая только касается' },
                    { text: 'Убери общие точки', ok: (a) => tangCount(a) === 0, note: 'Прямая правее и ниже: пересечений нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Касание — одна общая точка', 'Приравняли: $x^2 - 8x + 16 = 0$ — один корень', 'Дискриминант в этот момент равен $0$'] },
            { t: 'ack', label: 'Понял, касание — это D равно нулю' },
        ],
    },
    {
        title: 'Дискриминант подсказывает', next: 'Дискриминант равен нулю — касание', parts: [
            { t: 'say', text: 'Приравняем: $3x + a = x^2 - 5x + 3$', keep: true },
            { t: 'say', text: 'Получим $x^2 - 8x + 3 - a = 0$' },
            game('Дискриминант', {
                win: WIN_T, range: [-16, 2], step: 1, init: 1, eq: (c, a) => sgn(a, (v) => <>y = 3x + {v}</>, (v) => <>y = 3x − {v}</>),
                line: (a) => ({ k: 3, b: a }), curves: [{ f: (x) => x * x - 5 * x + 3 }], dots: tangHits, info: (a) => `Дискриминант: ${disc(a)}`.replace('-', '−'),
                goals: [
                    { text: 'Сделай дискриминант больше нуля', ok: (a) => disc(a) > 0, note: 'Больше нуля: две точки' },
                    { text: 'Сделай дискриминант равным нулю', ok: (a) => disc(a) === 0, note: 'Нуль: касание. Это и есть ответ: a = −13' },
                    { text: 'Сделай дискриминант отрицательным', ok: (a) => disc(a) < 0, note: 'Минус: общих точек нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$D > 0$ — две точки', '$D = 0$ — касание', '$D < 0$ — нет точек'] },
            { t: 'ack', label: 'Понял, три случая дискриминанта' },
            choice([
                { prompt: 'Прямая касается параболы. Чему равен дискриминант?', options: ['$0$', '$1$', '$-1$', '$2$'], correct: '$0$', hint: 'Одна общая точка — один корень, то есть дискриминант нуль', compact: true },
                { prompt: 'D получился $-8$, а нужно касание. Что делаем?', options: ['Подбираем параметр так, чтобы D стал 0', 'Плачем', 'Выбрасываем минус', 'Звоним мудрому репетитору'], correct: 'Подбираем параметр так, чтобы D стал 0', hint: 'Касание бывает только при D = 0', compact: true },
            ]),
        ],
    },
]

export const PARAM_TANGENT: SceneLesson = {
    question: 'Касание прямой и параболы',
    mascot: 'Дискриминант ловит касание',
    last: 'Касание поймано',
    scenes: TANG_SCENES,
    trials: [
        { tag: 'Касание', text: 'Сколько общих точек у касательной и параболы?', options: ['1', '2', '0', '3'], answer: '1', hint: 'Касательная только касается, одна точка' },
        { tag: 'Дискриминант', text: 'При касании дискриминант равен…', options: ['$0$', '$1$', '$-1$', '$4$'], answer: '$0$', hint: 'Нуль дискриминанта — один корень' },
        { tag: 'Дискриминант', text: 'Если $D > 0$, сколько общих точек?', options: ['2', '1', '0', '4'], answer: '2', hint: 'Положительный дискриминант — два корня' },
        { tag: 'Дискриминант', text: 'Если $D < 0$, сколько общих точек?', options: ['0', '1', '2', '3'], answer: '0', hint: 'Отрицательный дискриминант — корней нет' },
        { tag: 'Параллель', text: 'Прямые $y = 3x + 5$ и $y = 3x - 13$ стоят…', options: ['Параллельно', 'Пересекаются', 'Совпадают', 'Перпендикулярно'], answer: 'Параллельно', hint: 'Число перед x одинаковое' },
        { tag: 'Касание', text: 'Какая прямая из семейства $y = 3x + a$ касается параболы $y = x^2 - 5x + 3$?', options: ['$y = 3x - 13$', '$y = 3x + 13$', '$y = 3x$', '$y = 3x - 3$'], answer: '$y = 3x - 13$', hint: 'Нужен a = −13: тогда общая точка (4; −1)' },
        { tag: 'Точка', text: 'В какой точке касается $y = 3x - 13$?', options: ['$(4;\\,-1)$', '$(2;\\,-7)$', '$(0;\\,-13)$', '$(-1;\\,-16)$'], answer: '$(4;\\,-1)$', hint: 'x = 4: 3 · 4 − 13 = −1, а парабола 16 − 20 + 3 = −1' },
        dessert('Что у тебя сегодня касается?', ['Мечты и сотки', 'Земли после экзамена', 'Прямой, но по касательной к вузу', 'Параболы, только одним краешком']),
    ],
}

// ===== Параметр на оси: a = −x² + 2x, x ≠ 0 =====
const WIN_A: ParamGameProps['win'] = { x: [-3, 5], y: [-4, 3] }
const aRoots = (a: number) => {
    if (a > 1) return []
    const s = Math.sqrt(1 - a)
    return [1 - s, 1 + s].filter((x, i, arr) => arr.findIndex((z) => Math.abs(z - x) < 1e-9) === i && Math.abs(x) > 1e-9)
}
const holeRing = (_a: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => (
    <circle cx={X(0)} cy={Y(0)} r={9} fill="#161F23" stroke={GOLD} strokeWidth={4} />
)

const AXIS_SCENES: Scene[] = [
    {
        title: 'Выражаем a', next: 'Параметр — отдельно, x — отдельно', parts: [
            { t: 'say', text: 'Уравнение: $x^2 - 2x + a = 0$, при этом $x \\neq 0$', keep: true },
            { t: 'say', text: 'Перенесём $a$: получим $a = -x^2 + 2x$' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Слева только $a$, справа только $x$', 'Справа — парабола с вершиной $(1;\\,1)$', 'Прямая $a = 0$ или $a = 3$ ездит по ней'] },
            { t: 'ack', label: 'Понял, параметр уходит в одну сторону' },
            game('Корни на оси a', {
                win: WIN_A, range: [-3, 3], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: [{ f: (x) => -x * x + 2 * x }], dots: (a) => aRoots(a).map((x) => ({ x, y: a })), extra: holeRing,
                info: (a) => `Корней: ${aRoots(a).length}`,
                goals: [
                    { text: 'Поймай ровно 1 корень', ok: (a) => aRoots(a).length === 1, note: 'Ровно один — так бывает и на вершине, и там, где потерялась точка' },
                    { text: 'Поймай ровно 2 корня', ok: (a) => aRoots(a).length === 2, note: 'Прямая режет параболу дважды, а выколотая точка не мешает' },
                    { text: 'Поймай 0 корней', ok: (a) => aRoots(a).length === 0, note: 'Выше вершины корней нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Жёлтое кольцо — выколотая точка $(0;\\,0)$', 'Она «съедает» корень при $a = 0$', 'Один корень: вершина $a = 1$ или потерянный корень $a = 0$'] },
            { t: 'ack', label: 'Понял, выколотая точка съедает корень' },
            choice([
                { prompt: 'При $a = 0$ уравнение $x^2 - 2x = 0$ имеет корни $0$ и $2$, а $x \\neq 0$. Сколько корней?', options: ['1', '2', '0', '3'], correct: '1', hint: 'Корень x = 0 запрещён, остаётся только 2', compact: true },
            ]),
        ],
    },
]

export const PARAM_AXIS: SceneLesson = {
    question: 'Параметр на оси',
    mascot: 'Параметр отдельно, x отдельно',
    last: 'Параметр выражен',
    scenes: AXIS_SCENES,
    trials: [
        { tag: 'Выражение', text: 'Выразим $a$ из $x^2 - 2x + a = 0$:', options: ['$a = -x^2 + 2x$', '$a = x^2 - 2x$', '$a = x^2 + 2x$', '$a = -x^2 - 2x$'], answer: '$a = -x^2 + 2x$', hint: 'Перенеси x² − 2x в другую часть, знаки меняются' },
        { tag: 'Вершина', text: 'Вершина параболы $a = -x^2 + 2x$?', options: ['$(1;\\,1)$', '$(1;\\,-1)$', '$(2;\\,0)$', '$(0;\\,0)$'], answer: '$(1;\\,1)$', hint: 'x вершины = 2 : 2 = 1, а = −1 + 2 = 1' },
        { tag: 'Корни', text: 'Сколько корней при $a = 2$ у $a = -x^2 + 2x$?', options: ['0', '1', '2', '3'], answer: '0', hint: 'Вершина на высоте 1, прямая выше' },
        { tag: 'Корни', text: 'Сколько корней при $a = -3$ у $a = -x^2 + 2x$?', options: ['2', '1', '0', '3'], answer: '2', hint: 'Ниже вершины прямая режет обе ветки' },
        { tag: 'Выколотая', text: 'При $a = 0$ корни $0$ и $2$, но $x \\neq 0$. Сколько корней?', options: ['1', '2', '0', '3'], answer: '1', hint: 'Нуль запрещён' },
        { tag: 'Выколотая', text: 'Что значит жёлтое пустое кольцо на графике?', options: ['Точка не входит', 'Точка входит', 'Центр круга', 'Вершина'], answer: 'Точка не входит', hint: 'Это выколотая точка: корень, который запрещён условием' },
        { tag: 'Один корень', text: 'При каких $a$ у $a = -x^2 + 2x$, $x \\neq 0$, ровно один корень?', options: ['$0$ и $1$', 'Только $1$', 'Только $0$', '$2$ и $3$'], answer: '$0$ и $1$', hint: 'Вершина и случай, когда один корень потерялся' },
        dessert('Где у тебя сегодня выколота точка?', ['В расписании ради отдыха', 'В дедлайне, но я успею', 'В списке дел, самое скучное', 'Нигде, у меня всё в сборе']),
    ],
}
