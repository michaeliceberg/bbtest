'use client'

// ЕГЭ 18, задача 7: 2a ≤ x, 6x > x² + a², x + a ≤ 6 — хотя бы одно решение на [4; 5]. Ответ: (−2√2; 2].
// Плоскость (x; a): ниже прямой a = x/2, ниже a = 6 − x, внутри окружности (x − 3)² + a² = 9, на полосе 4 ≤ x ≤ 5.

import type { Scene } from '@/components/geometry/scene-engine'
import { ParamChip } from './paramKit'
import { ineqLesson, ineqTail } from './paramTaskIneq'
import { ack, askRound, circC, condScene, line, lineC, look, PC, pdeck, polyFill, sample, vertC, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [0, 7], y: [-4, 4] }
const TEXT = "Найдите все значения $a$, при каждом из которых система неравенств\n{{i1|$2a\\le x,$}}\n{{i2|$6x>x^2+a^2,$}}\n{{i3|$x+a\\le6$}}\nимеет хотя бы одно решение {{seg|на отрезке $[4;\\,5]$.}}"
const COLORS = { i1: PC.blue, i2: PC.sky, i3: PC.orange, seg: PC.gold }
const base: PSpec = { win: WIN, xlab: 'x', ylab: 'a' }
const R8 = 2 * Math.SQRT2
const lo = (x: number) => -Math.sqrt(Math.max(0, 6 * x - x * x)), hiC = (x: number) => Math.sqrt(Math.max(0, 6 * x - x * x))
const up = (x: number) => Math.min(x / 2, 6 - x, hiC(x))
const L1 = lineC('l1', 0.5, 0, 0, 7, { c: PC.blue }), L2 = lineC('l2', -1, 6, 2, 7, { c: PC.orange }), CIR = circC('cir', 3, 0, 3, { c: PC.sky, dash: true })
const V4 = vertC('v4', 4, -4, 4, { c: PC.gold, w: 4 }), V5 = vertC('v5', 5, -4, 4, { c: PC.gold, w: 4 })
const REG = polyFill('reg', [...sample(up, 4, 5, 40), ...sample(lo, 4, 5, 40).reverse()], PC.green, 0.25)
const inReg = (x: number, a: number) => x >= 4 && x <= 5 && a <= x / 2 + 1e-9 && a <= 6 - x + 1e-9 && (x - 3) ** 2 + a * a < 9 - 1e-9
const has = (a: number) => a > -R8 + 1e-9 && a <= 2 + 1e-9
const at = (a: number): Partial<PSpec> => ({
    mv: { pts: [[0, a], [7, a]] },
    hl: Array.from({ length: 201 }, (_, i) => { const x = 4 + i / 200; return inReg(x, a) ? ([x, a] as PP) : null }),
})
const P: PDot = { id: 'P', x: 4, y: 2, name: 'P(4; 2)', dx: -88, dy: -10 }, Q: PDot = { id: 'Q', x: 4, y: -R8, name: '(4; −2√2)', open: true, dx: -108, dy: 24 }

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: base, next: 'Погнали выражать a',
        beats: {
            i1: [{ ask: { round: askRound('$2a\\le x$ даёт', ['$a\\le\\dfrac x2$', '$a\\ge\\dfrac x2$', '$a\\le2x$', '$a\\ge2x$'], 'Делим обе части на 2') } }],
            i2: [{ ask: { round: askRound('$x^2$ и $a^2$ с одинаковым знаком — это снова', ['окружность', 'парабола', 'прямая', 'гипербола'], 'Сумма квадратов: окружность или круг') } }],
            seg: [{ patch: { curves: [V4, V5] }, wait: 1200 }],
        },
    }),
    {
        title: 'Рисуем область', next: 'Вижу область на полосе', parts: [
            pdeck({ ...base, curves: [V4, V5], cf: ['i1'] }, [
                line('Роли сменим: $x$ — вправо, $a$ — вверх', 1700),
                look('$2a\\le x$. Выразим $a$:', ['$a\\le\\dfrac x2$', '$a\\ge\\dfrac x2$', '$a\\le2x$', '$a\\ge2x$'], 'Знак при делении на 2 сохраняется', { curves: [V4, V5, L1] }),
                { k: 'upd', patch: { cf: ['i3'] } },
                look('$x+a\\le6$. Выразим $a$:', ['$a\\le6-x$', '$a\\ge6-x$', '$a\\le x-6$', '$a\\le6+x$'], 'Перенеси $x$ вправо', { curves: [V4, V5, L1, L2] }),
                { k: 'upd', patch: { cf: ['i2'] } },
                look('$6x>x^2+a^2$. Перенесём: $x^2-6x+a^2<0$.\nДобавим 9: $(x-3)^2+a^2<$', ['9', '3', '6', '0'], 'Добавили 9 слева, значит и справа'),
                look('Центр окружности', ['$(3;\\,0)$', '$(-3;\\,0)$', '$(0;\\,3)$', '$(6;\\,0)$'], 'Числа в скобках с обратным знаком', { dots: [{ id: 'C', x: 3, y: 0, name: '(3; 0)', dx: 8, dy: -10 }] }),
                look('Радиус: $\\sqrt9=$', ['3', '9', '$\\sqrt3$', '6'], 'Корень из девяти', { curves: [V4, V5, L1, L2, CIR] }),
                line('Знак «меньше»: внутри круга, окружность пунктиром', 1800),
                look('Подходит то, что ниже обеих прямых и внутри круга. На полосе это', ['зелёная фигура', 'пусто', 'вся полоса', 'точка'], 'Смотри, что закрашено', { fills: [REG] }),
                ack('Понял, решение — зелёная фигура на полосе'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    ...ineqTail({
        cf: ['seg'], cond: { text: TEXT, colors: COLORS },
        base: { ...base, curves: [V4, V5, L1, L2, CIR], fills: [REG] }, at, has,
        slide: { range: [-4, 4], step: 0.5, init: -4, eq: (a) => <>a = <ParamChip v={a} /></> },
        goals: [
            { text: 'Найди $a$, при котором на полосе есть зелёное', ok: has, note: 'Линия прошла через фигуру' },
            { text: 'Подними линию так, чтобы решений не стало', ok: (a) => a > 2, note: 'Выше точки P зелёного нет' },
            { text: 'Опусти линию так, чтобы решений не стало', ok: (a) => a <= -R8, note: 'Ниже окружности зелёного нет' },
        ],
        keys: [
            { prompt: 'Верх фигуры — где сходятся две прямые: $\\dfrac x2=6-x$. Тогда $x=$', options: ['4', '3', '6', '2'], hint: '$1{,}5x=6$', patch: { dots: [P] } },
            { prompt: 'Тогда $a=\\dfrac42=$', options: ['2', '4', '3', '6'], hint: 'Половина от 4' },
            { prompt: 'Низ фигуры — окружность. При $x=4$: $a>-\\sqrt{6\\cdot4-16}=$', options: ['$-2\\sqrt2$', '$-\\sqrt2$', '$-2$', '$-8$'], hint: '$\\sqrt8=2\\sqrt2$', patch: { dots: [P, Q] } },
        ],
        checks: [{ a: 2, tex: '2' }, { a: -R8, tex: '-2\\sqrt2' }, { a: 0, tex: '0' }, { a: 3, tex: '3' }],
        answer: { options: ['$(-2\\sqrt2;\\,2]$', '$[-2\\sqrt2;\\,2]$', '$(-2\\sqrt2;\\,2)$', '$(-3;\\,2]$'], hint: '2 входит (знак нестрогий), $-2\\sqrt2$ не входит (окружность пунктиром)' },
    }),
]
export const P18_07 = ineqLesson('ЕГЭ 18: две прямые и круг на отрезке', 'Фигура на полосе', S, 'Фигура найдена. А ты?', ['Нашёл вершину, она моя', 'Круг, две прямые, одна победа', 'Внутри круга, но не в стрессе', 'Решение на отрезке, радость без границ'])
