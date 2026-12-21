'use client'

// ЕГЭ 18, задача 9: 2x − y + a = 0, 2|y| − x² + 2x = 0, ровно два решения. Ответ: (−∞; −4,5) ∪ (−4; 0) ∪ (0,5; +∞).
// Прямая y = 2x + a едет по «рогатой» кривой |y| = (x² − 2x)/2: ветви влево и вправо от точек A(0;0) и B(2;0).

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, fnC, look, mvLine, PC, condScene, line, tapP, upd, pdeck, type PDot, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-5, 7], y: [-12, 12] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$2x-y+a=0,$}}\n{{e2|$2|y|-x^2+2x=0$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

const up = (x: number) => (x * x - 2 * x) / 2
const U1 = fnC('u1', up, -4, 0, { c: PC.sky }), UD = fnC('ud', up, 0, 2, { c: PC.sky }), U2 = fnC('u2', up, 2, 6, { c: PC.sky })
const lo = (x: number) => -up(x)
const L1 = fnC('l1', lo, -4, 0, { c: PC.teal }), LD = fnC('ld', lo, 0, 2, { c: PC.teal }), L2 = fnC('l2', lo, 2, 6, { c: PC.teal })
const A: PDot = { id: 'A', x: 0, y: 0, name: 'A', dx: -26, dy: -10 }
const B: PDot = { id: 'B', x: 2, y: 0, name: 'B', dx: 12, dy: -12 }
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [U1, UD, U2, L1, LD, L2], pale: ['ud', 'ld'], dots: [A, B] }

const pts = (a: number): [number, number][] => {
    const P: [number, number][] = []
    for (const x of qr(1, -6, -2 * a)) if (x <= EPS || x >= 2 - EPS) P.push([x, 2 * x + a])
    for (const x of qr(1, 2, 2 * a)) if (x <= EPS || x >= 2 - EPS) P.push([x, 2 * x + a])
    return distinct(P.map(([x, y]) => [Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7]))
}
export const hits = (a: number) => pts(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(2, a, WIN), dots: [A, B, ...pts(a).map((p, i): PDot => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark }))] })
const eq = (a: number) => (a < 0 ? <>y = 2x − <ParamChip v={-a} /></> : <>y = 2x + <ParamChip v={a} /></>)

export const P18_09 = lesson('ЕГЭ 18: прямая и ветви с модулем', 'Прямая и ветви с модулем', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали раскрывать модуль',
        beats: {
            e1: [{ ask: { round: askRound('Выразим $y$ из $2x-y+a=0$:', ['$y=2x+a$', '$y=2x-a$', '$y=a-2x$', '$y=-2x-a$'], 'Перенеси $y$ вправо'), onCorrect: { mv: mvLine(2, 0, WIN) } }, wait: 900 },
                { ask: { round: askRound('Параметр $a$ двигает прямую', ['вверх и вниз', 'меняет наклон', 'вращает вокруг точки', 'ничего не делает'], 'Число $a$ — высота пересечения с осью $y$') } }],
            e2: [{ ask: { round: askRound('Модуль раскрываем', ['двумя способами', 'одним способом', 'тремя способами', 'не раскрываем'], 'Либо $y\\ge0$, либо $y<0$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'вершина параболы', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ должна подходить обоим уравнениям') } }],
        },
    }),
    {
        title: 'Раскрываем модуль', next: 'Вижу ветви вправо и влево', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                line('$2|y|=x^2-2x$. Два случая', 1500),
                look('Если $y\\ge0$, модуль просто убираем: $2y=x^2-2x$. Тогда $y=$', ['$\\dfrac{x^2-2x}{2}$', '$x^2-2x$', '$2x^2-4x$', '$\\dfrac{x^2+2x}{2}$'], 'Раздели обе части на 2', { curves: [U1, UD, U2] }),
                look('Это парабола. Ветви смотрят', ['вверх', 'вниз', 'вправо', 'влево'], 'Перед $x^2$ стоит плюс'),
                tapP({ prompt: <>Нужно y ≥ 0. Нажми на <b style={{ color: PC.sky }}>два куска выше оси</b></>, answers: ['u1', 'u2'], ok: 'Нижний кусок между 0 и 2 не подходит', why: 'Этот кусок ниже оси $x$ или не тот', patch: (f) => (f.length === 2 ? { pale: ['ud'] } : {}) }),
                upd({ pale: ['ud'] }),
                look('Если $y<0$, модуль меняет знак: $-2y=x^2-2x$. Тогда $y=$', ['$-\\dfrac{x^2-2x}{2}$', '$\\dfrac{x^2-2x}{2}$', '$-x^2+2x$', '$\\dfrac{2x-x^2}{4}$'], 'Раздели на $-2$', { curves: [U1, UD, U2, L1, LD, L2], pale: ['ud', 'ld'] }),
                tapP({ prompt: <>Нужно y &lt; 0. Нажми на <b style={{ color: PC.teal }}>два куска ниже оси</b></>, answers: ['l1', 'l2'], ok: 'Верхний кусок между 0 и 2 не подходит', why: 'Этот кусок выше оси $x$ или не тот' }),
                look('Ветви стыкуются там, где $x^2-2x=0$. Корни', ['0 и 2', '1 и 2', '−2 и 0', '0 и 1'], '$x(x-2)=0$', { dots: [A, B] }),
                ack('Понял, ветви выходят из A и B вправо и влево'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 2, cond: COND,
        slide: { range: [-8, 4], step: 0.25, init: -8, eq, counts: [4, 3, 2] },
        keys: [
            { a: -4.5, prompt: 'Касание верхней ветви.\n$x^2-6x-2a=0$, $D=36+8a$. $D=0$ при $a=$', options: ['−4,5', '4,5', '−36', '−8'], hint: '$36+8a=0$' },
            { a: -4, prompt: 'Через точку $B(2;0)$.\n$0=2\\cdot2+a$, значит $a=$', options: ['−4', '4', '0', '−2'], hint: 'Подставь $x=2$, $y=0$' },
            { a: 0, prompt: 'Через точку $A(0;0)$.\n$0=2\\cdot0+a$, значит $a=$', options: ['0', '2', '−2', '4'], hint: 'Подставь $x=0$, $y=0$' },
            { a: 0.5, prompt: 'Касание нижней ветви.\n$x^2+2x+2a=0$, $D=4-8a$. $D=0$ при $a=$', options: ['0,5', '−0,5', '2', '4'], hint: '$4-8a=0$' },
        ],
        checks: [-6, -4.5, -4.25, -4, -2, 0, 0.25, 0.5, 2],
        answer: {
            options: ['$(-\\infty;-4{,}5)\\cup(-4;0)\\cup(0{,}5;+\\infty)$', '$(-\\infty;-4{,}5]\\cup[-4;0]\\cup[0{,}5;+\\infty)$', '$(-4{,}5;-4)\\cup(0;0{,}5)$', '$(-\\infty;-4)\\cup(0;+\\infty)$'],
            hint: 'В точках −4,5, −4, 0 и 0,5 решений не два: их выкалываем',
        },
    }),
], 'Ветви разошлись. А ты?', ['Расхожусь только с двойками', 'Рогатая кривая, а я без рогов', 'Параметр катится, баллы растут', 'Ровно два решения и ни одной паники'])
