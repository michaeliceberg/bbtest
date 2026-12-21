'use client'

// ЕГЭ 18, задача 35: x⁴ + y² = a², x² + y = |2a − 4|, ровно четыре решения. Ответ: (4 − 2√2; 4/3) ∪ (4; 4 + 2√2).
// Подстановка y = b − x², t = x²: 2t² − 2bt + b² − a² = 0; нужны два разных положительных t (каждое даёт ±x).

import { ParamChip } from './paramKit'
import { lesson, tailScenes } from './paramTaskFactory'
import { clipPts, sampleF } from './paramTaskGeo'
import { hits35 as hits, pts35 } from './paramTaskMath'
import { ack, askRound, condScene, line, look, PC, pdeck, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-3, 3], y: [-6, 8] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$x^4+y^2=a^2,$}}\n{{e2|$x^2+y=|2a-4|$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const BASE: PSpec = { win: WIN }
const r2 = Math.SQRT2

// кривая x⁴ + y² = a²: y = ±√(a² − x⁴)
const quartic = (a: number): NonNullable<PSpec['mv']> => {
    const m = Math.sqrt(Math.abs(a))
    const top = Array.from({ length: 161 }, (_, i) => { const x = -m + (2 * m * i) / 160; return [x, Math.sqrt(Math.max(a * a - x ** 4, 0))] as PP })
    return { pts: [...top, null, ...top.map(([x, y]) => [x, -y] as PP).reverse()] }
}
const bOf = (a: number) => Math.abs(2 * a - 4)
const parab = (a: number) => ({ id: 'par', pts: clipPts(sampleF((x) => bOf(a) - x * x, -3, 3), WIN), c: PC.sky })
const at = (a: number, mark = false): Partial<PSpec> => ({
    mv: quartic(a), curves: [parab(a)],
    dots: pts35(a).map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })),
})
const eq = (a: number) => <>x⁴ + y² = <ParamChip v={a} />²</>

export const P18_35 = lesson('ЕГЭ 18: замена t = x² и две кривые', 'Парабола и «квадратный» овал', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали подставлять',
        beats: {
            e1: [{ patch: { mv: quartic(3) }, wait: 1300 },
                { ask: { round: askRound('Если заменить $x$ на $-x$, уравнение $x^4+y^2=a^2$', ['не изменится', 'изменится', 'станет неверным', 'потеряет корни'], 'Четвёртая степень не чувствует знака') } }],
            e2: [{ patch: { curves: [parab(1)] }, wait: 1200 },
                { ask: { round: askRound('$x^2+y=b$ — парабола ветвями', ['вниз', 'вверх', 'вправо', 'влево'], '$y=b-x^2$, перед $x^2$ минус') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка кривых', 'вершина параболы', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Замена t = x²', next: 'Вижу три условия', parts: [
            pdeck({ ...BASE, cf: ['e1', 'e2'] }, [
                line('Обозначим $b=|2a-4|$, тогда $y=b-x^2$', 1800),
                look('Подставим в первое. Пусть $t=x^2$, тогда $x^4=$', ['$t^2$', '$t$', '$2t$', '$t^4$'], '$x^4=(x^2)^2$'),
                look('$t^2+(b-t)^2=a^2$.\nПриведём: $2t^2-2bt+b^2-a^2=0$.\nКаждому положительному $t$ соответствует', ['два значения $x$', 'одно значение $x$', 'три значения $x$', 'ни одного'], '$x=\\sqrt t$ и $x=-\\sqrt t$'),
                look('Четыре решения — это два разных', ['положительных $t$', 'отрицательных $t$', 'нулевых $t$', 'целых $t$'], 'Два $t$, каждое даёт пару $x$'),
                look('Дискриминант положителен: $8a^2-4b^2>0$ даёт', ['$b^2<2a^2$', '$b^2>2a^2$', '$b<a$', '$b=2a$'], 'Раздели на 4'),
                look('Сумма корней $b$ положительна, а произведение $\\dfrac{b^2-a^2}{2}$ положительно:\n$b^2$ ... $a^2$', ['$b^2>a^2$', '$b^2<a^2$', '$b=a$', '$b<0$'], 'Оба корня одного знака, а сумма $b$ положительна'),
                ack('Понял, нужно a² < b² < 2a²'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: BASE, at, hits, target: 4, cond: COND,
        keyIntro: 'Число точек меняется на границах $b^2=a^2$ и $b^2=2a^2$',
        slide: { range: [0.5, 7.5], step: 0.25, init: 0.5, eq, counts: [4, 2, 3] },
        keys: [
            { a: 4 - 2 * r2, prompt: '$b^2=2a^2$: $(2a-4)^2=2a^2$ даёт $a^2-8a+8=0$.\nМеньший корень $a=$', options: ['$4-2\\sqrt2$', '$4+2\\sqrt2$', '$2$', '$8$'], hint: '$a=4\\pm2\\sqrt2$' },
            { a: 4 / 3, prompt: '$b^2=a^2$: $2a-4=-a$ даёт $a=$', options: ['$\\tfrac43$', '$4$', '$2$', '$\\tfrac34$'], hint: '$3a=4$' },
            { a: 4, prompt: 'А $2a-4=a$ даёт $a=$', options: ['$4$', '$\\tfrac43$', '$2$', '$8$'], hint: 'Перенеси $a$ влево' },
            { a: 4 + 2 * r2, prompt: 'Больший корень уравнения $a^2-8a+8=0$: $a=$', options: ['$4+2\\sqrt2$', '$4-2\\sqrt2$', '$8$', '$6$'], hint: 'Плюс перед $2\\sqrt2$' },
        ],
        checks: [1, { a: 4 - 2 * r2, tex: '4-2\\sqrt2' }, 1.25, { a: 4 / 3, tex: '\\tfrac43' }, 2, 4, 4.5, { a: 4 + 2 * r2, tex: '4+2\\sqrt2' }, 7],
        answer: { options: ['$(4-2\\sqrt2;\\,\\tfrac43)\\cup(4;\\,4+2\\sqrt2)$', '$(4-2\\sqrt2;\\,4+2\\sqrt2)$', '$(4-2\\sqrt2;\\,\\tfrac43]\\cup[4;\\,4+2\\sqrt2)$', '$(\\tfrac43;\\,4)$'], hint: 'На самих границах решений не четыре' },
    }),
], 'Квадрат заменён на t. А ты?', ['Заменил тревогу на уверенность', 'Два корня t — четыре решения счастья', 'Параболу поймал за ветви', 'Овал сошёлся, как надо'])
