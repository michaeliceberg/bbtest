'use client'

// ЕГЭ 18, задача 10: y = |x − a| − 4, 4|y| + x² + 8x = 0, ровно четыре решения. Ответ: (−5; −4) ∪ (−4; −3).
// «Линза» 4|y| = −x² − 8x (две параболы, склеенные в точках (−8;0) и (0;0)) и уголок с вершиной (a; −4), который едет по прямой y = −4.

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fnC, line, look, PC, pdeck, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-10, 4], y: [-8, 6] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$y=|x-a|-4,$}}\n{{e2|$4|y|+x^2+8x=0$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

const g = (x: number) => (-x * x - 8 * x) / 4
const TOP = fnC('top', g, -8, 0, { c: PC.sky }), BOT = fnC('bot', (x) => -g(x), -8, 0, { c: PC.teal })
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [TOP, BOT] }

// Уголок y = |x − a| − 4, обрезанный по окну
const mvV = (a: number): NonNullable<PSpec['mv']> => ({ pts: [[Math.max(WIN.x[0], a - 10), -(Math.max(WIN.x[0], a - 10)) + a - 4], [a, -4], [Math.min(WIN.x[1], a + 10), Math.min(WIN.x[1], a + 10) - a - 4]] as PP[] })

const pts = (a: number): [number, number][] => {
    const P: [number, number][] = []
    for (const s of [1, -1]) for (const side of [1, -1]) {
        const k = side, b = side === 1 ? -a - 4 : a - 4
        for (const x of qr(-s, -8 * s - 4 * k, -4 * b)) {
            if (x < -8 - EPS || x > EPS) continue
            if (side === 1 ? x < a - EPS : x > a + EPS) continue
            const y = k * x + b
            if (Math.abs(y - (s * (-x * x - 8 * x)) / 4) < 1e-6) P.push([Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7])
        }
    }
    return distinct(P)
}
export const hits = (a: number) => pts(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvV(a), dots: pts(a).map((p, i): PDot => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })) })
const eq = (a: number) => <>y = |x {a < 0 ? '+' : '−'} <ParamChip v={Math.abs(a)} />| − 4</>

export const P18_10 = lesson('ЕГЭ 18: уголок и «линза»', 'Уголок катается по линзе', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали строить',
        beats: {
            e1: [{ patch: { mv: mvV(-2) }, wait: 1100 },
                { ask: { round: askRound('Вершина уголка $y=|x-a|-4$', ['$(a;\\,-4)$', '$(-a;\\,-4)$', '$(a;\\,4)$', '$(4;\\,a)$'], 'Модуль равен нулю при $x=a$, тогда $y=-4$') } },
                { ask: { round: askRound('Параметр $a$ двигает уголок', ['вправо и влево', 'вверх и вниз', 'меняет раствор', 'ничего не делает'], 'Вершина $(a;\\,-4)$ едет по прямой $y=-4$') } }],
            e2: [{ ask: { round: askRound('Модуль раскрываем', ['двумя способами', 'одним способом', 'тремя способами', 'не раскрываем'], 'Либо $y\\ge0$, либо $y<0$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'вершина уголка', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Строим линзу', next: 'Вижу замкнутую линзу', parts: [
            pdeck({ ...BASE, cf: ['e2'] }, [
                line('$4|y|=-x^2-8x$', 1300),
                look('Левая часть не бывает отрицательной, значит $-x^2-8x\\ge0$. Это при $x$ от', ['−8 до 0', '0 до 8', '−4 до 4', 'любом $x$'], 'Корни $x(x+8)=0$, ветви параболы вниз'),
                look('При $y\\ge0$ модуль убираем: $4y=-x^2-8x$. Тогда $y=$', ['$\\dfrac{-x^2-8x}{4}$', '$-x^2-8x$', '$\\dfrac{x^2+8x}{4}$', '$\\dfrac{-x^2-8x}{2}$'], 'Раздели обе части на 4', { curves: [TOP] }),
                look('Вершина этой параболы при $x=$', ['−4', '4', '−8', '−2'], 'Середина между корнями −8 и 0', { dots: [{ id: 'v', x: -4, y: 4, name: '(−4; 4)', dx: 10, dy: -8, c: PC.sky }] }),
                look('При $y<0$ модуль меняет знак. Парабола отразится вниз. Её вершина', ['$(-4;\\,-4)$', '$(4;\\,-4)$', '$(-4;\\,4)$', '$(-8;\\,-4)$'], 'Зеркально по оси $x$', { curves: [TOP, BOT], dots: [{ id: 'v', x: -4, y: 4, c: PC.sky }, { id: 'w', x: -4, y: -4, name: '(−4; −4)', dx: 10, dy: 22, c: PC.teal }] }),
                ack('Понял, получилась замкнутая «линза»'),
            ], 400, COND),
        ],
    },
    {
        title: 'Уголок', next: 'Вижу уголок', parts: [
            pdeck({ ...FULL, cf: ['e1'] }, [
                line('Уголок $y=|x-a|-4$ — две стены под 45°', 1500),
                look('Стены уходят', ['вверх', 'вниз', 'вправо', 'влево'], 'Перед модулем плюс', { mv: mvV(-2) }),
                look('Если $a$ растёт, уголок', ['едет вправо', 'едет влево', 'поднимается', 'раздвигается'], 'Вершина $(a;\\,-4)$'),
                ack('Понял, вершина едет по прямой y = −4'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 4, cond: COND,
        slide: { range: [-8, 0], step: 0.5, init: -8, eq, counts: [3, 4, 2] },
        keys: [
            { a: -5, prompt: 'Левая стена касается линзы снизу.\n$x^2+12x-4a+16=0$, $D=80+16a$. $D=0$ при $a=$', options: ['−5', '5', '−80', '−16'], hint: '$80+16a=0$' },
            { a: -4, prompt: 'Уголок проходит через оба конца линзы $(-8;0)$ и $(0;0)$.\nИз $0=0-a-4$ получаем $a=$', options: ['−4', '4', '0', '−8'], hint: 'Подставь $x=0$, $y=0$' },
            { a: -3, prompt: 'Правая стена касается линзы снизу.\n$x^2+4x+4a+16=0$, $D=-48-16a$. $D=0$ при $a=$', options: ['−3', '3', '−48', '−4'], hint: '$-48-16a=0$' },
        ],
        checks: [-7, -5, -4.5, -4, -3.5, -3, -1],
        answer: { options: ['$(-5;-4)\\cup(-4;-3)$', '$(-5;-3)$', '$[-5;-3]$', '$(-5;-4]\\cup[-4;-3)$'], hint: 'В точке −4 решений только три: её выкалываем' },
    }),
], 'Уголок скатился с линзы. А ты?', ['Сижу ровно на четырёх', 'Линза в фокусе, я тоже', 'Вершина едет, баллы растут', 'Четыре решения, ноль паники'])
