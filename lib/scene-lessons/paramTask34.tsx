'use client'

// ЕГЭ 18, задача 34: ax² + ay² + 2ax + (a + 2)y + 1 = 0, xy + 1 = x + y, ровно четыре решения. Ответ: (−2√11/11; −3/5) ∪ (−3/5; 0).
// Второе уравнение: (x − 1)(y − 1) = 0 — две прямые x = 1 и y = 1; первое — окружность с центром (−1; −1/2 − 1/a).

import { ParamChip } from './paramKit'
import { lesson, tailScenes } from './paramTaskFactory'
import { circPts, clipPts } from './paramTaskGeo'
import { hits34 as hits, pts34 } from './paramTaskMath'
import { ack, askRound, condScene, line, lineC, look, PC, pdeck, vertC, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-5, 5], y: [-5, 5] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$ax^2+ay^2+2ax+(a+2)y+1=0,$}}\n{{e2|$xy+1=x+y$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const VX = vertC('vx', 1, -5, 5, { c: PC.teal }), HY = lineC('hy', 0, 1, -5, 5, { c: PC.orange })
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [VX, HY] }
const s11 = (2 * Math.sqrt(11)) / 11

const circ = (a: number): NonNullable<PSpec['mv']> => {
    const cy = -0.5 - 1 / a, r = Math.sqrt((5 * a * a + 4) / (4 * a * a))
    return { pts: clipPts(circPts(-1, cy, r), WIN) }
}
const at = (a: number, mark = false): Partial<PSpec> => ({
    mv: circ(a),
    dots: pts34(a).map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })),
})
const eq = (a: number) => <>a = <ParamChip v={a} /></>

export const P18_34 = lesson('ЕГЭ 18: окружность и две прямые', 'Окружность и две прямые', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали раскладывать',
        beats: {
            e2: [{ ask: { round: askRound('Перенесём всё вправо: $xy-x-y+1=0$.\nРаскладывается на', ['$(x-1)(y-1)$', '$(x+1)(y+1)$', '$(x-y)^2$', '$x(y-1)$'], 'Раскрой скобки $(x-1)(y-1)$ и сравни'), onCorrect: { curves: [VX, HY] } } }],
            e1: [{ ask: { round: askRound('Если разделить на $a$ и выделить квадраты, получится', ['окружность', 'парабола', 'гипербола', 'прямая'], 'Коэффициенты при $x^2$ и $y^2$ одинаковы') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'центр окружности', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Прямые и окружность', next: 'Вижу две прямые и окружность', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                look('$(x-1)(y-1)=0$.\nЗначит, $x=1$ или', ['$y=1$', '$y=-1$', '$x=-1$', '$y=0$'], 'Произведение равно нулю', { curves: [VX, HY] }),
                look('Прямые $x=1$ и $y=1$ пересекаются в точке', ['$(1;\\,1)$', '$(1;\\,0)$', '$(0;\\,1)$', '$(-1;\\,1)$'], 'Обе координаты равны 1'),
                ack('Понял, две прямые перпендикулярны'),
            ], 400, COND),
            pdeck({ ...FULL, cf: ['e1'] }, [
                line('При $a=0$ первое уравнение становится $2y+1=0$: прямая $y=-\\tfrac12$', 2200),
                look('С прямыми $x=1$ и $y=1$ она даёт', ['одно решение', 'четыре решения', 'два решения', 'ни одного'], 'Пересекает только $x=1$ — в точке $(1;-\\tfrac12)$'),
                look('Для $a\\ne0$ делим на $a$: $x^2+y^2+2x+(1+\\tfrac2a)y+\\tfrac1a=0$.\nЦентр окружности по $x$', ['$-1$', '$1$', '$-2$', '$0$'], '$x^2+2x=(x+1)^2-1$', { mv: circ(-1) }),
                ack('Понял, при a ≠ 0 это окружность'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 4, cond: COND,
        keyIntro: 'Число точек меняется, когда окружность касается прямой или проходит через их общую точку',
        slide: { range: [-3.5, -0.2], step: 0.1, init: -3.5, eq, counts: [4, 2, 0] },
        keys: [
            { a: -3, prompt: 'Касание с прямой $y=1$: $ax^2+2ax+2a+3=0$ имеет один корень. $\\dfrac D4=a^2-a(2a+3)=0$ при $a=$', options: ['$-3$', '$3$', '$0$', '$-1$'], hint: '$-a^2-3a=0$, $a\\ne0$' },
            { a: -s11, prompt: 'Касание с прямой $x=1$: $ay^2+(a+2)y+3a+1=0$, $D=4-11a^2$.\n$D=0$ при $a=-$', options: ['$\\tfrac{2\\sqrt{11}}{11}$', '$\\tfrac{4}{11}$', '$\\tfrac{11}{4}$', '$\\tfrac{\\sqrt{11}}{2}$'], hint: '$a^2=\\tfrac4{11}$' },
            { a: -0.6, prompt: 'Окружность проходит через $(1;1)$: $a+a+2a+a+2+1=0$.\n$a=$', options: ['$-\\tfrac35$', '$\\tfrac35$', '$-\\tfrac53$', '$-1$'], hint: '$5a+3=0$' },
        ],
        checks: [-3.5, { a: -3, tex: '-3' }, -2, { a: -s11, tex: '-\\tfrac{2\\sqrt{11}}{11}' }, -0.602, { a: -0.6, tex: '-\\tfrac35' }, -0.3, 0.4],
        answer: { options: ['$(-\\tfrac{2\\sqrt{11}}{11};\\,-\\tfrac35)\\cup(-\\tfrac35;\\,0)$', '$(-\\tfrac{2\\sqrt{11}}{11};\\,0)$', '$(-3;\\,0)$', '$[-\\tfrac{2\\sqrt{11}}{11};\\,-\\tfrac35)\\cup(-\\tfrac35;\\,0)$'], hint: 'Из промежутка выкинуто $-\\tfrac35$: там общая точка прямых даёт всего три решения' },
    }),
], 'Окружность обошла прямые. А ты?', ['Обошёл сомнения и сдал на сотку', 'Центр на месте, радиус растёт', 'Касаюсь успеха по касательной', 'Четыре точки и ни одной слезы'])
