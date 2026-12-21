'use client'

// ЕГЭ 18, задача 5: x + y = a, |y| = |x² − 2x|, ровно два решения. Ответ: (−∞; −1/4) ∪ (9/4; +∞).
// |y| = |g| — это y = g или y = −g: две параболы y = x² − 2x и y = −x² + 2x. Прямая y = a − x ездит параллельно себе.

import type { Scene } from '@/components/geometry/scene-engine'
import { ParamChip } from './paramKit'
import { distinct, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fnC, hitDots, line, look, mvLine, PC, pdeck, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-3, 5], y: [-8, 8] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$x+y=a,$}}\n{{e2|$|y|=|x^2-2x|$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const P1 = fnC('p1', (x) => x * x - 2 * x, -2.4, 4.4, { c: PC.sky }), P2 = fnC('p2', (x) => -x * x + 2 * x, -2.4, 4.4, { c: PC.orange })
const V1: PDot = { id: 'V1', x: 1, y: -1, name: '(1; −1)', dx: 8, dy: 22 }, V2: PDot = { id: 'V2', x: 1, y: 1, name: '(1; 1)', dx: 8, dy: -10 }

const pts = (a: number): PP[] => distinct([...qr(1, -1, -a), ...qr(1, -3, a)].map((x): PP => [x, a - x]))
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(-1, a, WIN), dots: hitDots(pts(a), mark) })

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: { win: WIN }, next: 'Погнали разбирать модули',
        beats: {
            e1: [{ patch: { mv: mvLine(-1, 0, WIN) }, wait: 1200 },
                { ask: { round: askRound('Выразим $y$ из $x+y=a$:', ['$y=a-x$', '$y=a+x$', '$y=x-a$', '$y=-a-x$'], 'Перенеси $x$ вправо') } },
                { ask: { round: askRound('Прямая $y=a-x$ при росте $a$ едет', ['вверх параллельно себе', 'вниз', 'вращается', 'не двигается'], 'Число $a$ — это высота, наклон $-1$ не меняется') } }],
            e2: [{ ask: { round: askRound('$|y|=|g|$ значит $y=g$ или', ['$y=-g$', '$y=|g|$', '$y=g^2$', '$y=0$'], 'Модули равны: числа равны или противоположны') } }],
            cnt: [{ ask: { round: askRound('Решения системы — это', ['общие точки прямой и графика', 'корни параметра', 'точки на оси $x$', 'вершины парабол'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Две параболы', next: 'Вижу две параболы', parts: [
            pdeck({ win: WIN, cf: ['e2'] }, [
                look('$|y|=|x^2-2x|$. Два случая: $y=x^2-2x$ или', ['$y=-(x^2-2x)$', '$y=x^2+2x$', '$y=2x-x$', '$y=0$'], 'Второй случай — противоположные числа', { curves: [P1, P2] }),
                look('У $y=x^2-2x$ ветви смотрят', ['вверх', 'вниз', 'вправо', 'влево'], 'Перед $x^2$ плюс'),
                look('Вершина $y=x^2-2x$: $x=\\dfrac22=1$, $y=1-2=$', ['−1', '1', '0', '2'], 'Подставь $x=1$', { dots: [V1] }),
                look('Вторая парабола зеркальная.\nЕё вершина', ['$(1;\\,1)$', '$(1;\\,-1)$', '$(-1;\\,1)$', '$(2;\\,0)$'], 'Отразили вверх: $y$ меняет знак', { dots: [V1, V2] }),
                ack('Понял, обе параболы пересекают ось $x$ в 0 и 2'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], cond: { text: TEXT, colors: COLORS },
        base: { win: WIN, curves: [P1, P2], dots: [] }, at, hits: (a) => pts(a).length, target: 2,
        slide: { range: [-2, 5], step: 0.25, init: 5, eq: (a) => <>y = a − x, a = <ParamChip v={a} /></>, counts: [4, 3, 2] },
        keyIntro: 'Число точек меняется, когда прямая касается парабол или проходит через их общие точки',
        keys: [
            { a: -0.25, prompt: 'Касание нижней параболы: $x^2-2x=a-x$, то есть $x^2-x-a=0$. $D=1+4a=0$ при $a=$', options: ['$-\\tfrac14$', '$\\tfrac14$', '$-1$', '1'], hint: '$4a=-1$' },
            { a: 2.25, prompt: 'Касание верхней: $-x^2+2x=a-x$, то есть $x^2-3x+a=0$. $D=9-4a=0$ при $a=$', options: ['$\\tfrac94$', '$-\\tfrac94$', '$\\tfrac49$', '3'], hint: '$4a=9$' },
            { a: 0, prompt: 'Прямая через общую точку парабол $(0;\\,0)$: $0=a-0$, значит $a=$', options: ['0', '1', '−1', '2'], hint: 'Подставь $x=0$, $y=0$' },
            { a: 2, prompt: 'Через общую точку $(2;\\,0)$: $0=a-2$, значит $a=$', options: ['2', '0', '4', '−2'], hint: 'Подставь $x=2$, $y=0$' },
        ],
        checks: [-1, { a: -0.25, tex: '-\\tfrac14' }, 0.5, 0, 2, { a: 2.25, tex: '\\tfrac94' }, 3],
        answer: { options: ['$(-\\infty;\\,-\\tfrac14)\\cup(\\tfrac94;\\,+\\infty)$', '$(-\\tfrac14;\\,\\tfrac94)$', '$[-\\tfrac14;\\,\\tfrac94]$', '$(-\\infty;\\,-\\tfrac14]\\cup[\\tfrac94;\\,+\\infty)$'], hint: 'При касаниях точек три, а нужно две: концы не входят' },
    }),
]
export const P18_05 = lesson('ЕГЭ 18: прямая и две параболы', 'Прямая едет вдоль двух парабол', S, 'Две параболы, одна прямая. А ты?', ['Нашёл ровно две точки', 'Касаюсь вершины, а не земли', 'Прямая параллельна, я перпендикулярен проблемам', 'Параболы зеркальные, а радость настоящая'])
