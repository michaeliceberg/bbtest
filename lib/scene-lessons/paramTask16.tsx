'use client'

// ЕГЭ 18, задача 16: x + ay + a − 2 = 0, x|y| + x − 2 = 0, ровно одно решение. Ответ: (−∞; 0] ∪ (1/2; +∞).
// Второе уравнение: x = 2/(|y| + 1) — «колокол» вдоль оси x. Первое: x = 2 − a(y + 1) — прямая через точку (2; −1), а вертикаль при a = 0.

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, line, look, PC, pdeck, type PCurve, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-2, 4], y: [-6, 6] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$x+ay+a-2=0,$}}\n{{e2|$x|y|+x-2=0$}}\nимеет {{cnt|ровно одно решение.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

const bell = (id: string, y0: number, y1: number, c: string = PC.sky): PCurve => ({ id, c, pts: Array.from({ length: 81 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / 80; return [2 / (Math.abs(y) + 1), y] as PP }) })
const BELL = [bell('bu', 0, 6), bell('bd', -6, 0)]
const T0: PDot = { id: 'T', x: 2, y: 0, name: '(2; 0)', dx: 10, dy: -10, c: PC.sky }
const D0: PDot = { id: 'D', x: 2, y: -1, name: 'D', dx: 10, dy: 22, c: PC.param, pulse: true }
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: BELL, dots: [D0] }
const mvA = (a: number): NonNullable<PSpec['mv']> => ({ pts: [[2 - a * (WIN.y[0] + 1), WIN.y[0]], [2 - a * (WIN.y[1] + 1), WIN.y[1]]] as PP[] })

const pts = (a: number): [number, number][] => {
    const Y: number[] = []
    for (const y of qr(a, 2 * a - 2, a)) if (y >= -EPS) Y.push(y)
    for (const y of qr(a, -2, -a)) if (y <= EPS) Y.push(y)
    return distinct(Y.map((y) => [Math.round((2 - a * (y + 1)) * 1e7) / 1e7, Math.round(y * 1e7) / 1e7] as [number, number]))
}
export const hits = (a: number) => pts(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvA(a), dots: [D0, ...pts(a).map((p, i): PDot => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark }))] })
const eq = (a: number) => <>x = 2 − <ParamChip v={a} />(y + 1)</>

export const P18_16 = lesson('ЕГЭ 18: «колокол» и пучок прямых', 'Прямая крутится вокруг точки', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали строить',
        beats: {
            e1: [{ ask: { round: askRound('Выразим $x$ из $x+ay+a-2=0$:', ['$x=2-a(y+1)$', '$x=2+a(y+1)$', '$x=a(y+1)-2$', '$x=2-ay$'], 'Перенеси $ay+a$ вправо и вынеси $a$') } }],
            e2: [{ ask: { round: askRound('Во втором уравнении общий множитель', ['$x$', '$y$', '$a$', 'нет такого'], '$x|y|+x=x(|y|+1)$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'вершина колокола', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Строим колокол и прямую', next: 'Вижу колокол и точку D', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                look('$x(|y|+1)=2$, значит $x=$', ['$\\dfrac{2}{|y|+1}$', '$2(|y|+1)$', '$\\dfrac{2}{|y|-1}$', '$2-|y|$'], 'Раздели обе части на $|y|+1$', { curves: BELL }),
                look('При $y=0$ получаем $x=$', ['2', '1', '0', '−2'], '$\\dfrac{2}{0+1}$', { dots: [T0] }),
                look('Чем больше $|y|$, тем $x$', ['ближе к нулю', 'больше', 'равен 2', 'отрицателен'], 'Знаменатель растёт, дробь уменьшается'),
                look('Значит, $x$ всегда', ['положительный', 'отрицательный', 'равен нулю', 'любого знака'], 'Дробь $\\dfrac{2}{|y|+1}$ больше нуля'),
                ack('Понял, колокол с вершиной (2; 0)'),
            ], 400, COND),
            pdeck({ ...FULL, dots: [T0], cf: ['e1'] }, [
                look('Из первого уравнения $x=2-a(y+1)$. Все такие прямые проходят через точку', ['$(2;\\,-1)$', '$(-2;\\,1)$', '$(0;\\,-1)$', '$(2;\\,1)$'], 'При $y=-1$ скобка равна нулю: $x=2$', { dots: [T0, D0], mv: mvA(1) }),
                look('При $a=0$ прямая $x=2$ — это', ['вертикаль', 'горизонталь', 'наклонная', 'точка'], 'Все точки с $x=2$ стоят на одной вертикали'),
                ack('Понял, прямая крутится вокруг точки D'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 1, cond: COND,
        keyIntro: 'Прямая крутится вокруг $D(2;-1)$. Ключевые наклоны:',
        slide: { range: [-1, 2], step: 0.25, init: -1, eq, counts: [3, 2, 1] },
        keys: [
            { a: 0, prompt: 'Вертикаль $x=2$ получается при $a=$', options: ['0', '2', '1', '−2'], hint: 'Из $x=2-a(y+1)$ при $a=0$ остаётся $x=2$' },
            { a: 0.5, prompt: 'Касание правой ветви ($y\\ge0$).\n$ay^2+(2a-2)y+a=0$, $D=4-8a$. $D=0$ при $a=$', options: ['$\\tfrac12$', '$2$', '$\\tfrac14$', '$1$'], hint: '$4=8a$' },
        ],
        checks: [-1, 0, 0.25, { a: 0.5, tex: '\\tfrac12' }, 1],
        answer: { options: ['$(-\\infty;0]\\cup(\\tfrac12;+\\infty)$', '$(-\\infty;0)\\cup(\\tfrac12;+\\infty)$', '$(-\\infty;0]\\cup[\\tfrac12;+\\infty)$', '$(0;\\tfrac12]$'], hint: 'При $a=0$ решение одно — входит, при $a=\\tfrac12$ два — не входит' },
    }),
], 'Колокол прозвенел. А ты?', ['Звоню в колокол баллов', 'Прямая вращается, я не кручусь', 'Одно решение, одна улыбка', 'Колокол слышит только отличников'])
