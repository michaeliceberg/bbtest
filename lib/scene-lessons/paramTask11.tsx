'use client'

// ЕГЭ 18, задача 11: (x² + y² + 4x)·√(2x + y + 6) = 0, y = x + a, ровно два решения. Ответ: {2 − 2√2} ∪ [0; 4,8] ∪ {2 + 2√2}.
// Множество решений первого уравнения: прямая y = −2x − 6 целиком и большая дуга окружности (x + 2)² + y² = 4 над этой прямой.
// Эти же построения нужны в задаче 14 (прямая y = a(x − 2)), поэтому экспортируются.

import { ParamChip } from './paramKit'
import { distinct, EPS, lesson, qr, tailScenes } from './paramTaskFactory'
import { ack, askRound, circC, condScene, fillC, line, lineC, look, mvLine, PC, pdeck, tapP, upd, type DStep, type PDot, type PSpec } from './paramTaskKit'

export const WIN_C: PSpec['win'] = { x: [-6, 3], y: [-6, 6] }
const QA = (Math.atan2(1.2, -1.6) * 180) / Math.PI   // угол точки Q на окружности, ≈ 143,13°
export const CB = circC('cb', -2, 0, 2, { c: PC.sky }, -90, QA), CS = circC('cs', -2, 0, 2, { c: PC.sky }, QA, 270)
export const LN = lineC('ln', -2, -6, -6, 0, { c: PC.teal })
export const REG_C = fillC('reg', () => 6, (x) => -2 * x - 6, -6, 3, PC.teal, 0.16)
export const P_PT: PDot = { id: 'P', x: -2, y: -2, name: 'P', dx: 12, dy: 20 }
export const Q_PT: PDot = { id: 'Q', x: -3.6, y: 1.2, name: 'Q', dx: -26, dy: -8 }
export const BASE_C: PSpec = { win: WIN_C }
export const FULL_C: PSpec = { ...BASE_C, curves: [CB, { ...CS, c: '#4a5a64' }, LN], dots: [P_PT, Q_PT] }

// Точки множества решений, лежащие на прямой y = kx + b (общие для задач 11 и 14)
export const setHits = (k: number, b: number): [number, number][] => {
    const P: [number, number][] = []
    // прямая y = −2x − 6
    if (Math.abs(k + 2) > 1e-12) { const x = (-6 - b) / (k + 2); P.push([x, k * x + b]) }
    // окружность (x + 2)² + (kx + b)² = 4, с условием 2x + y + 6 ≥ 0
    for (const x of qr(1 + k * k, 4 + 2 * k * b, b * b)) { const y = k * x + b; if (2 * x + y + 6 >= -EPS) P.push([x, y]) }
    return distinct(P.map(([x, y]) => [Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7]))
}
export const dotsOf = (pts: [number, number][], mark: boolean): PDot[] => pts.map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark }))

// Общий вывод «что за множество решений» — шаги для уроков 11 и 14
export const setSteps = (): DStep[] => [
    line('Произведение равно нулю: два случая', 1500),
    look('Первая скобка: $x^2+y^2+4x=0$. Выделим квадрат: $(x+2)^2+y^2=$', ['4', '2', '0', '16'], 'Раскрой $(x+2)^2=x^2+4x+4$: значит, четвёрку надо вычесть', { curves: [CB, CS] }),
    look('Это окружность. Центр', ['$(-2;\\,0)$', '$(2;\\,0)$', '$(0;\\,-2)$', '$(-2;\\,2)$'], 'Скобка $(x+2)$ — центр по $x$ равен $-2$'),
    look('Корень равен нулю: $2x+y+6=0$. Тогда $y=$', ['$-2x-6$', '$2x+6$', '$-2x+6$', '$x-6$'], 'Перенеси $2x+6$ вправо', { curves: [CB, CS, LN] }),
    look('Под корнем число не меньше нуля: $2x+y+6\\ge0$. Тогда', ['$y\\ge-2x-6$', '$y\\le-2x-6$', '$y\\ge2x+6$', '$y\\le2x-6$'], 'Перенеси $2x+6$ вправо', { fills: [REG_C] }),
    tapP({ prompt: <>Нажми на дугу окружности, которая <b style={{ color: PC.teal }}>внутри</b> закрашенной области</>, answers: ['cb'], ok: 'Подходит большая дуга, малая внизу слева лишняя', why: 'Эта дуга снаружи области, под корнем там минус', patch: (f) => (f.length ? { pale: ['cs'] } : {}) }),
    upd({ pale: ['cs'] }),
    look('Прямая и окружность встречаются: $5x^2+28x+36=0$, $D=64$. Корни', ['−2 и −3,6', '2 и 3,6', '−2 и 3,6', '−1 и −4'], '$x=\\dfrac{-28\\pm8}{10}$', { dots: [P_PT, Q_PT] }),
    ack('Понял, множество — прямая и большая дуга'),
]

const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$(x^2+y^2+4x)\\cdot\\sqrt{2x+y+6}=0,$}}\n{{e2|$y=x+a$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }

export const hits = (a: number) => setHits(1, a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(1, a, WIN_C), dots: [P_PT, Q_PT, ...dotsOf(setHits(1, a), mark)] })
const eq = (a: number) => (a < 0 ? <>y = x − <ParamChip v={-a} /></> : <>y = x + <ParamChip v={a} /></>)
const R2 = Math.sqrt(2)

export const P18_11 = lesson('ЕГЭ 18: окружность, корень и прямая', 'Прямая катится по окружности', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE_C, next: 'Погнали раскладывать',
        beats: {
            e1: [{ ask: { round: askRound('Произведение равно нулю.\nЗначит,', ['один из множителей равен 0', 'оба множителя равны 1', 'надо раскрыть скобки', '$x$ равен 0'], 'Если $a\\cdot b=0$, то $a=0$ или $b=0$') } },
                { ask: { round: askRound('Под корнем число не может быть', ['отрицательным', 'положительным', 'нулевым', 'дробным'], 'Корень из минус единицы не существует') } }],
            e2: [{ patch: { mv: mvLine(1, 0, WIN_C) }, wait: 1200 },
                { ask: { round: askRound('Параметр $a$ в $y=x+a$ двигает прямую', ['вверх и вниз', 'меняет наклон', 'вращает вокруг точки', 'ничего не делает'], 'Число $a$ — высота пересечения с осью $y$') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'центр окружности', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    { title: 'Раскладываем уравнение', next: 'Вижу прямую и дугу', parts: [pdeck({ ...BASE_C, cf: ['e1'] }, setSteps(), 400, COND)] },
    ...tailScenes({
        cf: ['e2', 'cnt'], base: FULL_C, at, hits, target: 2, cond: COND,
        slide: { range: [-2, 7], step: 0.2, init: -2, eq, counts: [2, 1] },
        keys: [
            { a: 2 - 2 * R2, prompt: 'Прямая касается окружности: расстояние от центра $(-2;0)$ до $x-y+a=0$ равно 2.\n$\\dfrac{|a-2|}{\\sqrt2}=2$. Тогда $|a-2|=$', options: ['$2\\sqrt2$', '$2$', '$4$', '$\\sqrt2$'], hint: 'Умножь обе части на $\\sqrt2$. Ключевые: $a=2-2\\sqrt2$ и $a=2+2\\sqrt2$' },
            { a: 0, prompt: 'Через точку $P(-2;-2)$.\n$-2=-2+a$, значит $a=$', options: ['0', '−2', '4', '2'], hint: 'Подставь $x=-2$, $y=-2$' },
            { a: 4.8, prompt: 'Через точку $Q(-3{,}6;\\,1{,}2)$.\n$1{,}2=-3{,}6+a$, значит $a=$', options: ['4,8', '−4,8', '2,4', '−2,4'], hint: '$1{,}2+3{,}6$' },
            { a: 2 + 2 * R2, prompt: 'Второе касание — с другой стороны окружности.\n$a=2+2\\sqrt2\\approx$', options: ['4,83', '−0,83', '2,83', '6'], hint: '$2\\sqrt2\\approx2{,}83$' },
        ],
        checks: [-2, { a: 2 - 2 * R2, tex: '2-2\\sqrt2' }, -0.5, 0, 2, 4.8, 4.82, { a: 2 + 2 * R2, tex: '2+2\\sqrt2' }, 6],
        answer: { options: ['$\\{2-2\\sqrt2\\}\\cup[0;\\,4{,}8]\\cup\\{2+2\\sqrt2\\}$', '$[0;\\,4{,}8]$', '$(2-2\\sqrt2;\\,2+2\\sqrt2)$', '$\\{2-2\\sqrt2\\}\\cup(0;\\,4{,}8)\\cup\\{2+2\\sqrt2\\}$'], hint: 'Концы 0 и 4,8 входят (там две точки), а касания — отдельные значения' },
    }),
], 'Прямая обкатала окружность. А ты?', ['Кручусь, но по плану', 'Касаюсь баллов по касательной', 'Круг пройден, пятёрка рядом', 'Окружность в кармане, ответ в голове'])
