'use client'

// ЕГЭ 18, задача 4: a(x − 1) ≥ 4, 2√(x − 2) ≥ a, 3x < a + 14 — хотя бы одно решение на [4; 5]. Ответ: (1; 2√3].
// Меняем роли: рисуем в плоскости (x; a). Область между a = 4/(x − 1) и a = 2√(x − 2), выше a = 3x − 14, на полосе 4 ≤ x ≤ 5.

import type { Scene } from '@/components/geometry/scene-engine'
import { ParamChip } from './paramKit'
import { ineqLesson, ineqTail } from './paramTaskIneq'
import { ack, askRound, condScene, fnC, line, look, PC, pdeck, polyFill, sample, vertC, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [0, 6], y: [-4, 5] }
const TEXT = "Найдите все значения $a$, при каждом из которых система неравенств\n{{i1|$a(x-1)\\ge4,$}}\n{{i2|$2\\sqrt{x-2}\\ge a,$}}\n{{i3|$3x<a+14$}}\nимеет хотя бы одно решение {{seg|на отрезке $[4;\\,5]$.}}"
const COLORS = { i1: PC.blue, i2: PC.orange, i3: PC.teal, seg: PC.gold }
const base: PSpec = { win: WIN, xlab: 'x', ylab: 'a' }
const f1 = (x: number) => 4 / (x - 1), f2 = (x: number) => 2 * Math.sqrt(x - 2), f3 = (x: number) => 3 * x - 14
const H = fnC('h', f1, 1.8, 6, { c: PC.blue }), SQ = fnC('s', f2, 2, 6, { c: PC.orange }), G = fnC('g', f3, 3, 6, { c: PC.teal, dash: true })
const V4 = vertC('v4', 4, -4, 5, { c: PC.gold, w: 4 }), V5 = vertC('v5', 5, -4, 5, { c: PC.gold, w: 4 })
const REG = polyFill('reg', [...sample(f2, 4, 5, 40), ...sample(f1, 4, 5, 40).reverse()], PC.green, 0.25)
const S3 = Math.sqrt(3)
const inReg = (x: number, a: number) => x >= 4 && x <= 5 && a >= f1(x) - 1e-9 && a <= f2(x) + 1e-9 && a > f3(x) + 1e-9
const has = (a: number) => a > 1 + 1e-9 && a <= 2 * S3 + 1e-9
const at = (a: number): Partial<PSpec> => ({
    mv: { pts: [[0, a], [6, a]] },
    hl: Array.from({ length: 201 }, (_, i) => { const x = 4 + i / 200; return inReg(x, a) ? ([x, a] as PP) : null }),
})
const D1: PDot = { id: 'k1', x: 5, y: 1, name: '(5; 1)', open: true, dx: 10, dy: 20 }, D2: PDot = { id: 'k2', x: 5, y: 2 * S3, name: '(5; 2√3)', dx: -78, dy: -10 }

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: base, next: 'Погнали выражать a',
        beats: {
            i1: [{ ask: { round: askRound('На отрезке $[4;\\,5]$ число $x-1$', ['положительное', 'отрицательное', 'нулевое', 'любое'], 'От 3 до 4: больше нуля') } }],
            i2: [{ ask: { round: askRound('Корень $\\sqrt{x-2}$ существует при', ['$x\\ge2$', '$x\\le2$', '$x\\ge0$', '$x>4$'], 'Под корнем не меньше нуля') } }],
            seg: [{ patch: { curves: [V4, V5] }, wait: 1200 },
                { ask: { round: askRound('«Хотя бы одно решение» — подходит', ['хотя бы один $x$ из отрезка', 'все $x$ из отрезка', 'ровно два $x$', 'ни один $x$'], 'Достаточно одного $x$ с 4 до 5') } }],
        },
    }),
    {
        title: 'Выражаем a', next: 'Вижу три границы', parts: [
            pdeck({ ...base, curves: [V4, V5], cf: ['i1'] }, [
                line('Сменим роли: $x$ — по горизонтали, $a$ — по вертикали', 1900),
                look('$a(x-1)\\ge4$. Делим на $x-1>0$:', ['$a\\ge\\dfrac4{x-1}$', '$a\\le\\dfrac4{x-1}$', '$a\\ge4(x-1)$', '$a\\ge\\dfrac{x-1}4$'], 'Делим на положительное число: знак сохраняется', { curves: [V4, V5, H] }),
                upd2({ cf: ['i2'] }),
                look('$2\\sqrt{x-2}\\ge a$ — это', ['$a\\le2\\sqrt{x-2}$', '$a\\ge2\\sqrt{x-2}$', '$a\\le\\sqrt{x-2}$', '$a\\le2(x-2)$'], 'Читаем справа налево', { curves: [V4, V5, H, SQ] }),
                upd2({ cf: ['i3'] }),
                look('$3x<a+14$ — это $a>$', ['$3x-14$', '$14-3x$', '$3x+14$', '$x-14$'], 'Перенеси 14 влево', { curves: [V4, V5, H, SQ, G] }),
                line('Строгий знак: линия пунктиром', 1400),
                look('Нужная область — между синей и оранжевой, выше пунктира. На отрезке она', ['зелёная полоска', 'пустая', 'вся полоса', 'точка'], 'Смотри, что закрашено', { fills: [REG] }),
                ack('Понял, решение — зелёная область на полосе'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    ...ineqTail({
        cf: ['seg'], cond: { text: TEXT, colors: COLORS },
        base: { ...base, curves: [V4, V5, H, SQ, G], fills: [REG] }, at, has,
        slide: { range: [0, 5], step: 0.5, init: 0, eq: (a) => <>a = <ParamChip v={a} /></> },
        goals: [
            { text: 'Найди $a$, при котором на отрезке есть зелёное', ok: has, note: 'Линия прошла через область' },
            { text: 'Опусти линию так, чтобы решений не стало', ok: (a) => a <= 1, note: 'Ниже области зелёного нет' },
            { text: 'Подними линию так, чтобы решений не стало', ok: (a) => a > 2 * S3, note: 'Выше области зелёного нет' },
        ],
        keys: [
            { prompt: 'Правый край: $x=5$. Нижняя граница там: $a=\\dfrac4{5-1}=$', options: ['1', '4', '0,8', '5'], hint: '4 делим на 4', patch: { dots: [D1] } },
            { prompt: 'Верхняя граница там же: $a=2\\sqrt{5-2}=$', options: ['$2\\sqrt3$', '$\\sqrt3$', '6', '$2\\sqrt5$'], hint: 'Под корнем $5-2=3$', patch: { dots: [D1, D2] } },
            { prompt: 'Точка $(5;\\,1)$ пустая: знак строгий.\nПри $a=1$ решение', options: ['не подходит', 'подходит', 'только при $x=4$', 'зависит от $x$'], hint: 'При $x=5$ получилось бы $3x=a+14$, а нужно строго меньше' },
        ],
        checks: [{ a: 1, tex: '1' }, { a: 1.5, tex: '1{,}5' }, { a: 2 * S3, tex: '2\\sqrt3' }, { a: 4, tex: '4' }],
        answer: { options: ['$(1;\\,2\\sqrt3]$', '$[1;\\,2\\sqrt3]$', '$(1;\\,2\\sqrt3)$', '$[1;\\,3]$'], hint: '1 не входит (выколотая точка), $2\\sqrt3$ входит (знак нестрогий)' },
    }),
]
function upd2(p: Partial<PSpec>) { return { k: 'upd' as const, patch: p } }
export const P18_04 = ineqLesson('ЕГЭ 18: система неравенств на отрезке', 'Меняем роли x и a', S, 'Область найдена. А ты?', ['Нашёл зелёное и забрал', 'Решение есть, уверенность тоже', 'Строгий знак учёл, пунктир уважаю', 'Отрезок короткий, а баллов много'])
