'use client'

// ЕГЭ 18, задача 6: (x² − 5x − y + 3)·√(x − y + 3) = 0, y = ax + a, ровно два решения. Ответ: {−1; 1} ∪ [9/7; 3).
// Те же линии, что в задаче 1: прямая y = x + 3 и дуга параболы между A(0; 3) и B(6; 9); теперь прямая y = a(x + 1) вращается вокруг (−1; 0).

import type { Scene } from '@/components/geometry/scene-engine'
import { ParamChip } from './paramKit'
import { distinct, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fillC, fnC, hitDots, line, lineC, look, mvLine, PC, pdeck, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-4, 9], y: [-7, 12] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$(x^2-5x-y+3)\\cdot\\sqrt{x-y+3}=0,$}}\n{{e2|$y=ax+a$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const par = (x: number) => x * x - 5 * x + 3
const PL = fnC('pl', par, -1.4, 0, { c: PC.sky }), PM = fnC('pm', par, 0, 6, { c: PC.sky }), PR = fnC('pr', par, 6, 6.4, { c: PC.sky })
const L0 = lineC('l0', 1, 3, -4, 9, { c: PC.teal })
const REG = fillC('reg', (x) => x + 3, () => -7, -4, 9, PC.teal, 0.16)
const A: PDot = { id: 'A', x: 0, y: 3, name: 'A', dx: -26, dy: -8 }, B: PDot = { id: 'B', x: 6, y: 9, name: 'B', dx: 12, dy: 20 }
const M: PDot = { id: 'M', x: -1, y: 0, name: '(−1; 0)', dx: -70, dy: -12 }

const pts = (a: number): PP[] => {
    const r: PP[] = []
    if (Math.abs(a - 1) > 1e-9) { const x = (3 - a) / (a - 1); r.push([x, x + 3]) }
    for (const x of qr(1, -(5 + a), 3 - a)) if (x > -1e-9 && x < 6 + 1e-9) r.push([x, a * x + a])
    return distinct(r)
}
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(a, a, WIN), dots: [A, B, M, ...hitDots(pts(a), mark)] })

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: { win: WIN }, next: 'Погнали раскладывать',
        beats: {
            e1: [{ ask: { round: askRound('Произведение равно нулю.\nЗначит,', ['один из множителей равен 0', 'оба множителя равны 1', 'надо раскрыть скобки', 'y равен 0'], 'Если a · b = 0, то a = 0 или b = 0') }, wait: 300 }],
            e2: [{ patch: { mv: mvLine(1, 1, WIN), dots: [M] }, wait: 1200 },
                { ask: { round: askRound('Вынесем $a$: $y=a(x+1)$. При $x=-1$ получим $y=$', ['0', '1', '$a$', '$-1$'], 'Скобка $x+1$ обращается в нуль') } },
                { ask: { round: askRound('Значит, прямая при любом $a$ проходит через', ['(−1; 0)', '(0; −1)', '(1; 0)', '(0; 0)'], 'Точка $(-1;\\,0)$ не зависит от $a$') } }],
            cnt: [{ ask: { round: askRound('Параметр $a$ здесь — это', ['наклон прямой', 'высота прямой', 'радиус', 'сдвиг вправо'], 'Прямая вращается вокруг точки') } }],
        },
    }),
    {
        title: 'Те же линии, что в первой задаче', next: 'Вижу прямую и дугу параболы', parts: [
            pdeck({ win: WIN, cf: ['e1'] }, [
                look('Первая скобка нулевая: $y=$', ['$x^2-5x+3$', '$x^2+5x-3$', '$5x-x^2-3$', '$x^2-5x-3$'], 'Перенеси $y$ вправо', { curves: [PL, PM, PR] }),
                look('Корень нулевой: $x-y+3=0$, то есть $y=$', ['$x+3$', '$x-3$', '$-x+3$', '$3-x$'], 'Перенеси $y$ вправо', { curves: [PL, PM, PR, L0] }),
                look('Корень существует при $x-y+3\\ge0$, то есть', ['$y\\le x+3$', '$y\\ge x+3$', '$y\\le x-3$', '$y\\ge x-3$'], 'Перенеси $y$ вправо', { fills: [REG] }),
                look('Парабола и прямая встречаются при $x=0$ и $x=6$.\nПодходит дуга параболы', ['между $A$ и $B$', 'левее $A$', 'правее $B$', 'вся'], 'Только там парабола лежит под прямой', { dots: [A, B], pale: ['pl', 'pr'] }),
                ack('Понял, снова прямая и дуга AB'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    ...tailScenes({
        cf: ['e2', 'cnt'], cond: { text: TEXT, colors: COLORS },
        base: { win: WIN, curves: [{ ...PM }, L0, { ...PL, c: '#4a5a64' }, { ...PR, c: '#4a5a64' }], dots: [A, B, M] }, at, hits: (a) => pts(a).length, target: 2,
        slide: { range: [-3, 5], step: 0.5, init: -3, eq: (a) => <>y = <ParamChip v={a} />(x + 1)</>, counts: [3, 2, 1] },
        keyIntro: 'Число точек меняется на ключевых прямых',
        keys: [
            { a: -1, prompt: 'Касание дуги: $x^2-(5+a)x+3-a=0$, $D=a^2+14a+13=(a+1)(a+13)$.\nКасание на дуге при $a=$', options: ['−1', '−13', '1', '13'], hint: 'При $a=-13$ точка касания $x=-4$ вне дуги, а при $a=-1$ это $x=2$' },
            { a: 1, prompt: 'Прямая $y=a(x+1)$ параллельна $y=x+3$, когда наклон равен 1: $a=$', options: ['1', '3', '−1', '0'], hint: 'Наклон $y=x+3$ равен 1' },
            { a: 9 / 7, prompt: 'Через $B(6;\\,9)$: $9=a\\cdot7$, значит $a=$', options: ['$\\tfrac97$', '$\\tfrac79$', '9', '$\\tfrac96$'], hint: 'Подставь $x=6$, $y=9$: $6+1=7$' },
            { a: 3, prompt: 'Через $A(0;\\,3)$: $3=a\\cdot1$, значит $a=$', options: ['3', '1', '0', '9'], hint: 'Подставь $x=0$, $y=3$' },
        ],
        checks: [-2, -1, 0, 1, { a: 1.1, tex: '1{,}1' }, { a: 9 / 7, tex: '\\tfrac97' }, 2, 3, 4],
        answer: { options: ['$\\{-1;\\,1\\}\\cup[\\tfrac97;\\,3)$', '$\\{-1\\}\\cup[\\tfrac97;\\,3)$', '$\\{-1;\\,1\\}\\cup(\\tfrac97;\\,3]$', '$[-1;\\,1]\\cup[\\tfrac97;\\,3)$'], hint: '$-1$ и $1$ — отдельные значения, $\\tfrac97$ входит (через B две точки), 3 не входит (через A одна)' },
    }),
]
export const P18_06 = lesson('ЕГЭ 18: корень, парабола и вращение прямой', 'Прямая вращается вокруг точки', S, 'Прямая вертится. А ты?', ['Нашёл два решения и точку вращения', 'Вращаюсь вокруг пятёрки', 'Ключевых прямых четыре, а нервов хватает', 'Через B прошёл, через A не споткнулся'])
