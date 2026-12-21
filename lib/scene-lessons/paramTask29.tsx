'use client'

// ЕГЭ 18, задача 29: x⁴ − y⁴ = 12a − 28, x² + y² = a, ровно четыре решения. Ответ: (2; 6 − 2√2) ∪ (6 + 2√2; +∞).
// x⁴ − y⁴ = (x² − y²)(x² + y²) → x² − y² = 12 − 28/a; окружность радиуса √a и гипербола; четыре точки, когда x² > 0 и y² > 0.

import { ParamChip } from './paramKit'
import { lesson, tailScenes } from './paramTaskFactory'
import { clipPts } from './paramTaskGeo'
import { hits29 as hits, pts29 } from './paramTaskMath'
import { ack, askRound, circC, condScene, line, look, PC, pdeck, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-4.5, 4.5], y: [-4.5, 4.5] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$x^4-y^4=12a-28,$}}\n{{e2|$x^2+y^2=a$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const BASE: PSpec = { win: WIN }
const r2 = Math.SQRT2

const circ = (a: number): NonNullable<PSpec['mv']> => (a > 0 ? { pts: circC('m', 0, 0, Math.sqrt(a)).pts } : { pts: [] })
// гипербола x² − y² = c
const hyp = (c: number): (PP | null)[] => {
    if (Math.abs(c) < 1e-9) return []
    const out: PP[][] = []
    const s0 = Array.from({ length: 141 }, (_, i) => -3.5 + (7 * i) / 140)
    const R = Math.sqrt(Math.abs(c))
    if (c > 0) { out.push(s0.map((s) => [R * Math.cosh(s), R * Math.sinh(s)] as PP)); out.push(s0.map((s) => [-R * Math.cosh(s), R * Math.sinh(s)] as PP)) }
    else { out.push(s0.map((s) => [R * Math.sinh(s), R * Math.cosh(s)] as PP)); out.push(s0.map((s) => [R * Math.sinh(s), -R * Math.cosh(s)] as PP)) }
    return out.flatMap((b, i) => (i ? [null, ...clipPts(b, WIN)] : clipPts(b, WIN)))
}
const cOf = (a: number) => 12 - 28 / a
const at = (a: number, mark = false): Partial<PSpec> => ({
    mv: circ(a),
    curves: a > 0 ? [{ id: 'hyp', pts: hyp(cOf(a)), c: PC.sky }] : [],
    dots: pts29(a).map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })),
})
const eq = (a: number) => <>x² + y² = <ParamChip v={a} /></>

export const P18_29 = lesson('ЕГЭ 18: окружность и гипербола', 'Окружность и гипербола', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали упрощать',
        beats: {
            e2: [{ patch: { mv: circ(4) }, wait: 1200 },
                { ask: { round: askRound('$x^2+y^2=a$ — окружность радиуса', ['$\\sqrt a$', '$a$', '$a^2$', '$2a$'], 'Справа стоит квадрат радиуса') } }],
            e1: [{ ask: { round: askRound('$x^4-y^4$ раскладывается как', ['$(x^2-y^2)(x^2+y^2)$', '$(x-y)^4$', '$(x^2+y^2)^2$', '$x^4+y^4$'], 'Разность квадратов: $x^4=(x^2)^2$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'вершина гиперболы', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Упрощаем первое уравнение', next: 'Вижу гиперболу', parts: [
            pdeck({ ...BASE, mv: circ(4), cf: ['e1', 'e2'] }, [
                look('$x^4-y^4=(x^2-y^2)(x^2+y^2)$.\nВторая скобка по второму уравнению равна', ['$a$', '$1$', '$12a$', '$28$'], 'Из системы: $x^2+y^2=a$'),
                look('$(x^2-y^2)\\cdot a=12a-28$.\nПри $a\\ne0$ разделим на $a$:\n$x^2-y^2=$', ['$12-\\dfrac{28}{a}$', '$12a-28$', '$12-28a$', '$\\dfrac{12a-28}{12}$'], 'Каждое слагаемое делим на $a$'),
                look('$x^2+y^2=a$ имеет решения только при', ['$a>0$', '$a<0$', 'любом $a$', '$a=1$'], 'Сумма квадратов не бывает отрицательной (при $a=0$ — одна точка)'),
                look('$x^2-y^2=c$ — это', ['гипербола', 'окружность', 'парабола', 'прямая'], 'Разность квадратов, ветви уходят в бесконечность', { curves: [{ id: 'hyp', pts: hyp(cOf(4)), c: PC.sky }] }),
                ack('Понял, окружность и гипербола, обе меняются с a'),
            ], 400, COND),
            pdeck({ ...BASE, ...at(4), cf: ['cnt'] }, [
                line('Найдём $x^2$ и $y^2$. Сложим и вычтем уравнения:', 1700),
                look('$x^2+y^2=a$ и $x^2-y^2=c$.\nСложим: $2x^2=$', ['$a+c$', '$a-c$', '$ac$', '$a$'], 'Складываем левые и правые части'),
                look('Вычтем: $2y^2=$', ['$a-c$', '$a+c$', '$c-a$', '$ac$'], 'Из первого вычитаем второе'),
                look('Четыре решения, когда $x^2$ и $y^2$ оба', ['больше нуля', 'равны нулю', 'меньше нуля', 'целые'], 'Каждое положительное число даёт два значения: плюс и минус'),
                look('Если $x^2=0$ или $y^2=0$, решений', ['два', 'четыре', 'одно', 'ни одного'], 'Нуль даёт только одно значение'),
                ack('Понял, нужно a + c > 0 и a − c > 0'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e2', 'cnt'], base: BASE, at, hits, target: 4, cond: COND,
        keyIntro: 'Число решений меняется, когда окружность проходит через вершины гиперболы',
        slide: { range: [1, 12], step: 0.25, init: 1, eq, counts: [4, 2, 0] },
        keys: [
            { a: 2, prompt: 'Окружность проходит через вершины на оси $y$: $x^2=0$, то есть $a+c=0$.\n$a+12-\\dfrac{28}{a}=0$ даёт $a^2+12a-28=0$.\nПодходящий корень $a=$', options: ['$2$', '$-14$', '$14$', '$28$'], hint: 'Корни $2$ и $-14$, а $a>0$' },
            { a: 6 - 2 * r2, prompt: 'Вершины на оси $x$: $y^2=0$, то есть $a=c$.\n$a^2-12a+28=0$.\nМеньший корень $a=$', options: ['$6-2\\sqrt2$', '$6+2\\sqrt2$', '$2$', '$14$'], hint: '$a=6\\pm\\sqrt{36-28}=6\\pm2\\sqrt2$' },
            { a: 6 + 2 * r2, prompt: 'Больший корень того же уравнения $a=$', options: ['$6+2\\sqrt2$', '$6-2\\sqrt2$', '$12$', '$-2$'], hint: 'Плюс перед $2\\sqrt2$' },
        ],
        checks: [1, 2, 3, { a: 6 - 2 * r2, tex: '6-2\\sqrt2' }, 5, { a: 6 + 2 * r2, tex: '6+2\\sqrt2' }, 10],
        answer: { options: ['$(2;\\,6-2\\sqrt2)\\cup(6+2\\sqrt2;\\,+\\infty)$', '$(2;\\,+\\infty)$', '$[2;\\,6-2\\sqrt2]\\cup[6+2\\sqrt2;\\,+\\infty)$', '$(6-2\\sqrt2;\\,6+2\\sqrt2)$'], hint: 'В граничных значениях решений только два' },
    }),
], 'Окружность встретила гиперболу. А ты?', ['Встретил сотку, не отпущу', 'Вершины на оси — я на вершине', 'Квадрат положительный, настроение тоже', 'Четыре решения и ни одной слезы'])
