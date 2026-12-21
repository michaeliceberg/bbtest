'use client'

// ЕГЭ 18, задача 12: |y| + |x| = a, y = √(x + 4), два решения. Ответ: (2; 4) ∪ {17/4}.
// Ромб |x| + |y| = a раздувается, корень y = √(x + 4) стоит на месте (только верхняя половина ромба нужна: y ≥ 0).

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fnC, line, look, PC, pdeck, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-7, 7], y: [-7, 7] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$|y|+|x|=a,$}}\n{{e2|$y=\\sqrt{x+4}$}}\nимеет {{cnt|два различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

const ROOT = fnC('root', (x) => Math.sqrt(x + 4), -4, 7, { c: PC.sky })
const C0: PDot = { id: 'C', x: -4, y: 0, name: 'C', dx: -22, dy: -10, c: PC.sky }
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [ROOT], dots: [C0] }
const rhomb = (a: number): NonNullable<PSpec['mv']> => ({ pts: [[-a, 0], [0, a], [a, 0], [0, -a], [-a, 0]] as PP[] })

const pts = (a: number): [number, number][] => {
    if (a <= 0) return []
    const P: [number, number][] = []
    for (const x of qr(1, -(2 * a + 1), a * a - 4)) if (x >= -EPS && x <= a + EPS) P.push([x, Math.sqrt(Math.max(x + 4, 0))])
    for (const x of qr(1, 2 * a - 1, a * a - 4)) if (x <= EPS && x >= -4 - EPS && a + x >= -EPS) P.push([x, Math.sqrt(Math.max(x + 4, 0))])
    return distinct(P.map(([x, y]) => [Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7]))
}
export const hits = (a: number) => pts(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: a > 0 ? rhomb(a) : undefined, dots: [C0, ...pts(a).map((p, i): PDot => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark }))] })
const eq = (a: number) => <>|y| + |x| = <ParamChip v={a} /></>

export const P18_12 = lesson('ЕГЭ 18: ромб и корень', 'Ромб раздувается', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали строить',
        beats: {
            e1: [{ patch: { mv: rhomb(3) }, wait: 1200 },
                { ask: { round: askRound('Уравнение $|y|+|x|=a$ задаёт', ['ромб', 'окружность', 'параболу', 'прямую'], 'Сумма модулей даёт четыре отрезка — ромб') } }],
            e2: [{ ask: { round: askRound('Корень не бывает', ['отрицательным', 'положительным', 'нулевым', 'дробным'], 'Значит $y\\ge0$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'вершина ромба', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Строим график корня', next: 'Вижу корень и ромб', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                look('График $y=\\sqrt{x+4}$ начинается при $x=$', ['−4', '4', '0', '−2'], 'Под корнем нуль при $x=-4$', { curves: [ROOT], dots: [C0] }),
                look('Значения $y$ у корня', ['не меньше нуля', 'любые', 'только отрицательные', 'только целые'], 'Корень не бывает отрицательным'),
                ack('Понял, кривая идёт вверх и вправо из точки C'),
            ], 400, COND),
            pdeck({ ...FULL, cf: ['e1'] }, [
                line('$|y|+|x|=a$ — ромб с центром в нуле', 1500),
                look('Вершина ромба на оси $x$ справа', ['$(a;\\,0)$', '$(0;\\,a)$', '$(a;\\,a)$', '$(-a;\\,0)$'], 'При $y=0$ получаем $|x|=a$', { mv: rhomb(3) }),
                look('Если $a$ растёт, ромб', ['раздувается', 'сдвигается вправо', 'вращается', 'сжимается'], 'Все вершины убегают от нуля', { mv: rhomb(5) }),
                look('Кривая ниже оси $x$ не заходит. Нужна половина ромба', ['верхняя', 'нижняя', 'левая', 'правая'], 'У корня $y\\ge0$'),
                ack('Понял, считаем точки на верхней половине ромба'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 2, cond: COND,
        slide: { range: [0, 6], step: 0.25, init: 0, eq, counts: [1, 2, 3] },
        keys: [
            { a: 2, prompt: 'Верхняя вершина ромба $(0;a)$ попала на кривую.\n$a=\\sqrt{0+4}=$', options: ['2', '4', '0', '1'], hint: 'Подставь $x=0$ в $\\sqrt{x+4}$' },
            { a: 4, prompt: 'Левая вершина $(-a;0)$ попала в начало кривой $C(-4;0)$.\n$a=$', options: ['4', '−4', '2', '0'], hint: '$-a=-4$' },
            { a: 4.25, prompt: 'Левая сторона ромба касается кривой.\n$x^2+(2a-1)x+a^2-4=0$, $D=17-4a$. $D=0$ при $a=$', options: ['$\\tfrac{17}{4}$', '$\\tfrac{4}{17}$', '$17$', '$4$'], hint: '$17-4a=0$' },
        ],
        checks: [1, 2, 3, 4, 4.1, { a: 4.25, tex: '\\tfrac{17}{4}' }, 4.5],
        answer: { options: ['$(2;4)\\cup\\{\\tfrac{17}{4}\\}$', '$(2;4]\\cup\\{\\tfrac{17}{4}\\}$', '$(2;\\tfrac{17}{4})$', '$[2;4)\\cup\\{\\tfrac{17}{4}\\}$'], hint: 'При $a=2$ точка одна, при $a=4$ три, а $\\tfrac{17}{4}$ — отдельное касание' },
    }),
], 'Ромб раздулся до двух точек. А ты?', ['Раздуваюсь от гордости', 'Верхняя половина — моя', 'Корень не отрицательный, я тоже', 'Два решения и ровно ноль слёз'])
