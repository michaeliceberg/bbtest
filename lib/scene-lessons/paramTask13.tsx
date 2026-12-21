'use client'

// ЕГЭ 18, задача 13: (xy − 2x + 12)·√(y − 2x + 12) = 0, y = ax − 10, ровно два решения. Ответ: (−∞; 0) ∪ (0; 5/3] ∪ {2; 3}.
// Множество решений: прямая y = 2x − 12 целиком, левая ветвь гиперболы y = 2 − 12/x и её дуга между x = 1 и x = 6. Прямые y = ax − 10 вращаются вокруг (0; −10).

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fillC, fnC, line, lineC, look, mvLine, PC, pdeck, tapP, upd, type PDot, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-7, 9], y: [-14, 8] }
const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$(xy-2x+12)\\cdot\\sqrt{y-2x+12}=0,$}}\n{{e2|$y=ax-10$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

const h = (x: number) => 2 - 12 / x
const HL = fnC('hl', h, -7, -0.4, { c: PC.sky }), H0 = fnC('h0', h, 0.76, 1, { c: PC.sky }), HM = fnC('hm', h, 1, 6, { c: PC.sky }), H2 = fnC('h2', h, 6, 9, { c: PC.sky })
const L0 = lineC('l0', 2, -12, -1, 9, { c: PC.teal })
const REG = fillC('reg', () => 8, (x) => 2 * x - 12, -7, 9, PC.teal, 0.16)
const P1: PDot = { id: 'P1', x: 1, y: -10, name: 'P₁', dx: -34, dy: 24 }
const P2: PDot = { id: 'P2', x: 6, y: 0, name: 'P₂', dx: 12, dy: -10 }
const C0: PDot = { id: 'C', x: 0, y: -10, name: 'C', dx: -26, dy: 20, c: PC.param }
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [HL, { ...H0, c: '#4a5a64' }, HM, { ...H2, c: '#4a5a64' }, L0], dots: [P1, P2, C0] }

const pts = (a: number): [number, number][] => {
    const P: [number, number][] = []
    if (Math.abs(a - 2) > 1e-12) { const x = -2 / (a - 2); P.push([x, a * x - 10]) }
    for (const x of qr(a, -12, 12)) { if (Math.abs(x) < 1e-12) continue; const y = a * x - 10; if (y - 2 * x + 12 >= -EPS) P.push([x, y]) }
    return distinct(P.map(([x, y]) => [Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7]))
}
export const hits = (a: number) => pts(a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(a, -10, WIN), dots: [P1, P2, C0, ...pts(a).map((p, i): PDot => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark }))] })
const eq = (a: number) => (a < 0 ? <>y = −<ParamChip v={-a} />x − 10</> : <>y = <ParamChip v={a} />x − 10</>)

export const P18_13 = lesson('ЕГЭ 18: гипербола, корень и пучок', 'Пучок прямых и гипербола', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали раскладывать',
        beats: {
            e1: [{ ask: { round: askRound('Произведение равно нулю.\nЗначит,', ['один из множителей равен 0', 'оба множителя равны 1', 'надо раскрыть скобки', '$x$ равен 0'], 'Если $a\\cdot b=0$, то $a=0$ или $b=0$') } },
                { ask: { round: askRound('Под корнем число не может быть', ['отрицательным', 'положительным', 'нулевым', 'дробным'], 'Корень из минус единицы не существует') } }],
            e2: [{ patch: { mv: mvLine(1, -10, WIN), dots: [C0] }, wait: 1200 },
                { ask: { round: askRound('Прямая $y=ax-10$ при любом $a$ проходит через точку', ['$(0;\\,-10)$', '$(0;\\,10)$', '$(-10;\\,0)$', '$(1;\\,-10)$'], 'При $x=0$ получаем $y=-10$') } },
                { ask: { round: askRound('Параметр $a$ здесь', ['крутит прямую', 'двигает вверх-вниз', 'двигает вправо-влево', 'ничего не делает'], 'Это наклон прямой, а точка $(0;-10)$ стоит на месте') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'асимптота', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Раскладываем уравнение', next: 'Вижу гиперболу и прямую', parts: [
            pdeck({ ...BASE, cf: ['e1'] }, [
                line('Произведение равно нулю: два случая', 1500),
                look('Первая скобка: $xy-2x+12=0$, $x\\ne0$. Выразим $y$: $y=$', ['$2-\\dfrac{12}{x}$', '$2+\\dfrac{12}{x}$', '$\\dfrac{12}{x}-2$', '$2x-12$'], 'Перенеси $-2x+12$ вправо и раздели на $x$', { curves: [HL, H0, HM, H2] }),
                look('Это гипербола. Горизонтальная асимптота $y=$', ['2', '−2', '0', '12'], 'Дробь $\\dfrac{12}{x}$ уходит в нуль на краях'),
                look('Корень равен нулю: $y-2x+12=0$. Тогда $y=$', ['$2x-12$', '$2x+12$', '$12-2x$', '$x-12$'], 'Перенеси $-2x+12$ вправо', { curves: [HL, H0, HM, H2, L0] }),
                look('Под корнем не меньше нуля: $y-2x+12\\ge0$. Тогда', ['$y\\ge2x-12$', '$y\\le2x-12$', '$y\\ge2x+12$', '$y\\le12-2x$'], 'Перенеси $-2x+12$ вправо', { fills: [REG] }),
                tapP({ prompt: <>Нажми на <b style={{ color: PC.sky }}>два куска гиперболы</b> выше прямой</>, answers: ['hl', 'hm'], ok: 'Подходят левая ветвь и дуга между P₁ и P₂', why: 'Этот кусок ниже прямой, под корнем там минус', patch: (f) => (f.length === 2 ? { pale: ['h0', 'h2'] } : {}) }),
                upd({ pale: ['h0', 'h2'] }),
                look('Гипербола и прямая: $2-\\dfrac{12}{x}=2x-12$, $x^2-7x+6=0$. Корни', ['1 и 6', '2 и 3', '−1 и −6', '7 и 6'], '$(x-1)(x-6)=0$', { dots: [P1, P2] }),
                ack('Понял, множество — прямая, левая ветвь и дуга P₁P₂'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e2', 'cnt'], base: FULL, at, hits, target: 2, cond: COND,
        keyIntro: 'Прямая крутится вокруг $C(0;-10)$. Ключевые наклоны:',
        slide: { range: [-2, 5], step: 0.25, init: -2, eq, counts: [3, 1, 2] },
        keys: [
            { a: 0, prompt: 'Горизонталь $y=-10$ идёт через $P_1(1;-10)$.\nИз $-10=a\\cdot1-10$ получаем $a=$', options: ['0', '10', '−10', '1'], hint: 'Подставь $x=1$, $y=-10$' },
            { a: 5 / 3, prompt: 'Через точку $P_2(6;0)$.\n$0=6a-10$, значит $a=$', options: ['$\\tfrac53$', '$\\tfrac35$', '$10$', '$6$'], hint: '$6a=10$' },
            { a: 2, prompt: 'Параллельно прямой $y=2x-12$: с ней нет общей точки.\n$a=$', options: ['2', '−2', '12', '10'], hint: 'Одинаковые наклоны' },
            { a: 3, prompt: 'Касание гиперболы.\n$ax^2-12x+12=0$, $D=144-48a$. $D=0$ при $a=$', options: ['3', '12', '4', '2'], hint: '$144=48a$' },
        ],
        checks: [-1, 0, 1, { a: 5 / 3, tex: '\\tfrac53' }, 1.8, 2, 2.5, 3, 4],
        answer: { options: ['$(-\\infty;0)\\cup(0;\\tfrac53]\\cup\\{2;\\,3\\}$', '$(-\\infty;\\tfrac53]\\cup\\{2;\\,3\\}$', '$(0;\\tfrac53]\\cup\\{2;\\,3\\}$', '$(-\\infty;0)\\cup(0;\\tfrac53)\\cup\\{2;\\,3\\}$'], hint: 'При $a=0$ решение одно, при $a=\\tfrac53$ ещё два — входит' },
    }),
], 'Пучок крутится. А ты?', ['Кручусь вокруг цели', 'Гипербола уходит, я остаюсь', 'Асимптота далеко, пятёрка близко', 'Два решения и ноль паники'])
