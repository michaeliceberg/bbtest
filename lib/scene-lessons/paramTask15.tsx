'use client'

// ЕГЭ 18, задача 15: |x² + a² − 6x + 4a| = 2x − 2a, ровно два корня. Ответ: (−8; −1−√5) ∪ (0; 1) ∪ (−1+√5; 2).
// Метод «параметр на оси»: рисуем в плоскости (x; a). Две окружности (x−4)² + (a+3)² = 25 и (x−2)² + (a+1)² = 5, только ниже прямой a = x.
// Горизонталь a = const считает корни x.

import { ParamChip } from './paramKit'
import { EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, circC, condScene, fillC, line, lineC, look, PC, pdeck, tapP, upd, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-3, 10], y: [-9, 3] }
const TEXT = "Найдите все значения $a$, при каждом из которых уравнение\n{{e1|$|x^2+a^2-6x+4a|=2x-2a$}}\nимеет {{cnt|ровно два различных корня.}}"
const COLORS = { e1: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const ang = (cx: number, cy: number, x: number, y: number) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI
const A1 = ang(4, -3, 1, 1), A1b = ang(4, -3, 0, 0), A2 = ang(2, -1, 1, 1), A2b = ang(2, -1, 0, 0)
const C1 = circC('c1', 4, -3, 5, { c: PC.sky }, A1b - 360, A1), C1x = circC('c1x', 4, -3, 5, { c: PC.sky }, A1, A1b)
const C2 = circC('c2', 2, -1, Math.sqrt(5), { c: PC.teal }, A2b - 360, A2), C2x = circC('c2x', 2, -1, Math.sqrt(5), { c: PC.teal }, A2, A2b)
const DIAG = lineC('diag', 1, 0, -3, 3, { c: PC.orange })
const REG = fillC('reg', (x) => Math.min(x, 3), () => -9, -3, 10, PC.orange, 0.12)
const O: PDot = { id: 'O', x: 0, y: 0, name: '(0; 0)', dx: 10, dy: 22, c: PC.gold }
const E: PDot = { id: 'E', x: 1, y: 1, name: '(1; 1)', dx: 10, dy: -8, c: PC.gold }
const BASE: PSpec = { win: WIN, xlab: 'x', ylab: 'a' }
const FULL: PSpec = { ...BASE, curves: [C1, { ...C1x, c: '#4a5a64' }, C2, { ...C2x, c: '#4a5a64' }, DIAG], dots: [O, E] }

const roots = (a: number): number[] => {
    const R: number[] = []
    for (const x of qr(1, -8, a * a + 6 * a)) if (x >= a - EPS) R.push(Math.round(x * 1e7) / 1e7)
    for (const x of qr(1, -4, a * a + 2 * a)) if (x >= a - EPS) R.push(Math.round(x * 1e7) / 1e7)
    return [...new Set(R)]
}
export const hits = (a: number) => roots(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: { pts: [[WIN.x[0], a], [WIN.x[1], a]] as PP[] }, dots: [O, E, ...roots(a).map((x, i): PDot => ({ id: `h${i}`, x, y: a, c: PC.green, pulse: mark }))] })
const eq = (a: number) => <>a = <ParamChip v={a} /></>
const R5 = Math.sqrt(5)

export const P18_15 = lesson('ЕГЭ 18: модуль и две окружности', 'Горизонталь считает корни', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали строить',
        beats: {
            e1: [{ ask: { round: askRound('Модуль равен $2x-2a$. Значит, это выражение', ['не меньше нуля', 'любое', 'только отрицательное', 'равно нулю'], 'Модуль не бывает отрицательным') } },
                { ask: { round: askRound('Модуль раскрываем', ['двумя способами', 'одним способом', 'тремя способами', 'не раскрываем'], 'Либо выражение внутри равно $2x-2a$, либо $-(2x-2a)$') } }],
            cnt: [{ ask: { round: askRound('Корень уравнения — это значение', ['$x$', '$a$', '$y$', 'дискриминанта'], 'Мы ищем $x$, при котором равенство верно') } }],
        },
    }),
    {
        title: 'Две окружности', next: 'Вижу окружности в плоскости (x; a)', parts: [
            pdeck({ ...BASE, cf: ['e1'] }, [
                line('Сделаем $a$ второй осью: плоскость $(x;\\,a)$', 1600),
                look('Первый случай: $x^2+a^2-6x+4a=2x-2a$. Всё влево: $x^2-8x+a^2+6a=0$. Выделим квадраты: $(x-4)^2+(a+3)^2=$', ['25', '9', '16', '5'], '$-8x$ даёт $(x-4)^2$ и $-16$, $6a$ даёт $(a+3)^2$ и $-9$. Значит, $16+9$', { curves: [C1, C1x] }),
                look('Радиус этой окружности', ['5', '25', '$\\sqrt5$', '3'], 'Квадрат радиуса 25'),
                look('Второй случай: $x^2+a^2-6x+4a=-(2x-2a)$, то есть $x^2-4x+a^2+2a=0$. Тогда $(x-2)^2+(a+1)^2=$', ['5', '1', '4', '25'], '$4+1$', { curves: [C1, C1x, C2, C2x] }),
                look('Правая часть $2x-2a\\ge0$. Тогда', ['$a\\le x$', '$a\\ge x$', '$a\\le-x$', '$a\\ge2$'], 'Раздели на 2 и перенеси $a$', { curves: [C1, C1x, C2, C2x, DIAG], fills: [REG] }),
                tapP({ prompt: <>Нажми на <b style={{ color: PC.orange }}>две дуги</b> под прямой</>, answers: ['c1', 'c2'], ok: 'Подходят большие дуги, малые сверху лишние', why: 'Эта дуга выше прямой $a=x$ или не та', patch: (f) => (f.length === 2 ? { pale: ['c1x', 'c2x'] } : {}) }),
                upd({ pale: ['c1x', 'c2x'] }),
                look('Окружности пересекают прямую $a=x$ в точках', ['$(0;0)$ и $(1;1)$', '$(1;0)$ и $(0;1)$', '$(0;0)$ и $(2;2)$', '$(4;-3)$ и $(2;-1)$'], 'Подставь $a=x$: $2x^2-2x=0$', { dots: [O, E] }),
                ack('Понял, корни x — это точки дуг на горизонтали a'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['cnt'], base: FULL, at, hits, target: 2, cond: COND,
        keyIntro: 'Число корней меняется на этих высотах:',
        slide: { range: [-9, 3], step: 0.25, init: -9, eq, counts: [2, 4, 3] },
        keys: [
            { a: -8, prompt: 'Нижняя точка большой окружности: центр $a=-3$, радиус 5.\n$a=-3-5=$', options: ['−8', '−2', '2', '−5'], hint: 'От центра вниз на радиус' },
            { a: -1 - R5, prompt: 'Нижняя точка малой окружности: центр $a=-1$, радиус $\\sqrt5$.\n$a=$', options: ['$-1-\\sqrt5$', '$-1+\\sqrt5$', '$1-\\sqrt5$', '$-\\sqrt5$'], hint: 'От центра вниз на радиус' },
            { a: 0, prompt: 'Окружности пересекают диагональ в точке $(0;0)$.\nВысота $a=$', options: ['0', '1', '2', '−1'], hint: 'Вторая координата точки' },
            { a: 1, prompt: 'И в точке $(1;1)$.\nВысота $a=$', options: ['1', '0', '2', '−1'], hint: 'Вторая координата точки' },
            { a: -1 + R5, prompt: 'Верхняя точка малой окружности: центр $a=-1$, радиус $\\sqrt5$.\n$a=$', options: ['$-1+\\sqrt5$', '$-1-\\sqrt5$', '$1+\\sqrt5$', '$\\sqrt5$'], hint: 'От центра вверх на радиус' },
            { a: 2, prompt: 'Верхняя точка большой окружности: центр $a=-3$, радиус 5.\n$a=-3+5=$', options: ['2', '−8', '8', '5'], hint: 'От центра вверх на радиус' },
        ],
        checks: [-8, -7, { a: -1 - R5, tex: '-1-\\sqrt5' }, -2, 0, 0.5, 1, 1.1, { a: -1 + R5, tex: '-1+\\sqrt5' }, 1.5, 2],
        answer: { options: ['$(-8;-1-\\sqrt5)\\cup(0;1)\\cup(-1+\\sqrt5;2)$', '$(-8;-1-\\sqrt5]\\cup(0;1)\\cup[-1+\\sqrt5;2)$', '$(-8;2)$', '$(-8;-1-\\sqrt5)\\cup(1;-1+\\sqrt5)$'], hint: 'В точках $-1\\pm\\sqrt5$ и на концах корней не два: выкалываем' },
    }),
], 'Горизонталь пересчитала корни. А ты?', ['Пересчитал и успокоился', 'Две окружности, один я', 'Параметр на оси, баллы на подъёме', 'Корни найдены, нервы целы'])
