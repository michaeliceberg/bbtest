'use client'

// ЕГЭ 18, задача 39: ax² + ay² − (2a − 5)x + 2ay + 1 = 0, x² + y = xy + x, ровно четыре решения. Ответ: (−∞; −3) ∪ (−3; 0) ∪ (3; 25/8).
// Второе уравнение: (x − 1)(x − y) = 0, то есть прямые x = 1 и y = x; первое — окружность (при a ≠ 0), общая точка (1; 1) при a = −3.

import { ParamChip } from './paramKit'
import { lesson, tailScenes } from './paramTaskFactory'
import { circPts, clipPts } from './paramTaskGeo'
import { hits39 as hits, pts39 } from './paramTaskMath'
import { ack, askRound, condScene, look, PC, pdeck, vertC, lineC, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-5, 6], y: [-5, 5] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$ax^2+ay^2-(2a-5)x+2ay+1=0,$}}\n{{e2|$x^2+y=xy+x$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const VX = vertC('vx', 1, -5, 5, { c: PC.teal }), DIAG = lineC('dg', 1, 0, -5, 5, { c: PC.orange })
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [VX, DIAG] }

const circ = (a: number): NonNullable<PSpec['mv']> => {
    if (Math.abs(a) < 1e-6) return { pts: [] }
    const cx = (2 - 5 / a) / 2, r = Math.sqrt(Math.max((cx * cx) + 1 - 1 / a, 0))
    return { pts: clipPts(circPts(cx, -1, r), WIN) }
}
const at = (a: number, mark = false): Partial<PSpec> => ({
    mv: circ(a),
    dots: pts39(a).map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })),
})
const eq = (a: number) => <>a = <ParamChip v={a} /></>

export const P18_39 = lesson('ЕГЭ 18: окружность, прямая и общая точка (1; 1)', 'Общая точка прямых', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали раскладывать',
        beats: {
            e2: [{ ask: { round: askRound('Перенесём всё влево: $x^2-xy+y-x=0$.\nГруппируем и раскладываем:', ['$(x-1)(x-y)$', '$(x+1)(x+y)$', '$(x-y)^2$', '$x(y-1)$'], 'Раскрой скобки $(x-1)(x-y)$ и сравни'), onCorrect: { curves: [VX, DIAG] } } }],
            e1: [{ ask: { round: askRound('Разделим на $a$: перед $x^2$ и $y^2$ одинаковые коэффициенты.\nЭто', ['окружность', 'парабола', 'гипербола', 'прямая'], 'Одинаковые коэффициенты при $x^2$ и $y^2$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'центр окружности', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Две прямые и окружность', next: 'Вижу две прямые', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                look('$(x-1)(x-y)=0$.\nЗначит, $x=1$ или', ['$y=x$', '$y=1$', '$y=-x$', '$x=0$'], 'Вторая скобка равна нулю', { curves: [VX, DIAG] }),
                look('Прямые $x=1$ и $y=x$ пересекаются в точке', ['$(1;\\,1)$', '$(1;\\,0)$', '$(0;\\,1)$', '$(0;\\,0)$'], 'У точки $x=1$ и $y=x$'),
                ack('Понял, две пересекающиеся прямые'),
            ], 400, COND),
            pdeck({ ...FULL, cf: ['e1'] }, [
                look('При $a=0$ первое уравнение превращается в $5x+1=0$.\nЭто', ['прямая $x=-\\tfrac15$', 'окружность', 'парабола', 'точка'], 'Только $x$ в первой степени', { mv: { pts: [[-0.2, -5], [-0.2, 5]] } }),
                look('Для $a\\ne0$: $x^2+y^2-(2-\\tfrac5a)x+2y+\\tfrac1a=0$.\nЦентр по $y$', ['$-1$', '$1$', '$-2$', '$0$'], '$y^2+2y=(y+1)^2-1$', { mv: circ(-1) }),
                ack('Понял, при a ≠ 0 это окружность'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 4, cond: COND,
        keyIntro: 'Число точек меняется, когда окружность касается прямой или проходит через их общую точку',
        slide: { range: [-5, 4], step: 0.25, init: -5, eq, counts: [4, 3, 2] },
        keys: [
            { a: -3, prompt: 'Окружность проходит через $(1;1)$: $a+a-2a+5+2a+1=0$, то есть $2a+6=0$.\n$a=$', options: ['$-3$', '$3$', '$-6$', '$0$'], hint: 'Подставь $x=1$, $y=1$' },
            { a: 0, prompt: 'При $a=0$ окружность превращается в прямую, а решений становится', options: ['$1$', '$4$', '$2$', '$0$'], hint: 'Прямая $x=-\\tfrac15$ пересекает только $y=x$' },
            { a: 3, prompt: 'Касание с $x=1$: $ay^2+2ay-a+6=0$, $\\dfrac D4=a^2-a(6-a)=2a(a-3)$.\n$D=0$ при $a=$', options: ['$3$', '$-3$', '$6$', '$\\tfrac12$'], hint: '$a\\ne0$, значит $a-3=0$' },
            { a: 25 / 8, prompt: 'Касание с $y=x$: $2ax^2+5x+1=0$, $D=25-8a$.\n$D=0$ при $a=$', options: ['$\\tfrac{25}{8}$', '$\\tfrac{8}{25}$', '$-\\tfrac{25}{8}$', '$25$'], hint: '$8a=25$' },
        ],
        checks: [-5, { a: -3, tex: '-3' }, -1, 0, 1, { a: 3, tex: '3' }, 3.1, { a: 25 / 8, tex: '\\tfrac{25}{8}' }, 4],
        answer: { options: ['$(-\\infty;\\,-3)\\cup(-3;\\,0)\\cup(3;\\,\\tfrac{25}{8})$', '$(-\\infty;\\,0)\\cup(3;\\,\\tfrac{25}{8})$', '$(-\\infty;\\,-3)\\cup(-3;\\,0)$', '$(-\\infty;\\,0]\\cup[3;\\,\\tfrac{25}{8}]$'], hint: 'Из отрицательной части выкинуто $-3$: там общая точка даёт всего три решения' },
    }),
], 'Общая точка найдена. А ты?', ['Нашёл общую точку с сотней', 'Окружность обошла все прямые', 'Касаюсь успеха по касательной', 'Четыре точки и ноль слёз'])
