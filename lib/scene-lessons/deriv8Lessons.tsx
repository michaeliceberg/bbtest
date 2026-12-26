'use client'

// 16 разборов ЕГЭ №8 (производная по графику): по одному на каждый тип задачи из банка ФИПИ.
// Семьи: знак по графику f (1, 3), по графику f′ (6, 8), касательная (2, 4), точки экстремума (5, 12, 13, 14),
// где круче (7, 11), наибольшее/наименьшее на отрезке (9, 16), корни f′ = 0 по графику f (10, 15).

import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import type { SceneLesson, SceneTrial } from './types'
import { CURVES, type Knots } from './deriv8Data'
import { curve, extrema, flip, fmt, zeros } from './deriv8Math'
import { Graph8, FIND, INK, MINUS, OK8, PLUS, type GraphDef, type GState, type Mark, type Target } from './deriv8Graph'
import { ack, ask, CC, M, pad, read, remember, say, scene, set, tapStep, type Cond, type Step } from './deriv8Kit'

const TEAL = GGEGE_PALETTE.teal.button
const ORANGE = GGEGE_PALETTE.orange.button
const colors = { g: CC.g, m: CC.m, q: CC.q, s: CC.s }
const cond = (text: string): Cond => ({ text, colors })
const Up = () => <M c={PLUS}>вверх</M>
const Down = () => <M c={MINUS}>вниз</M>

type View = [number, number, number, number]
const graph = (k: Knots, kind: 'f' | 'df', view: View, o: Partial<GraphDef> = {}): GraphDef => ({ c: curve(k), kind, grid: true, view, ...o })
const viewFor = (k: Knots): View => {
    const xs = k.k.map((p) => p[0]), ys = k.k.map((p) => p[1])
    return [Math.min(...xs) - 0.7, Math.max(...xs) + 0.9, Math.min(...ys, 0) - 1, Math.max(...ys, 0) + 1]
}
const Fig8 = ({ g, st }: { g: GraphDef; st: GState }) => (
    <div className="w-full flex justify-center"><Graph8 g={{ ...g, maxW: 343, maxH: 220 }} st={st} /></div>
)

// --- задания тренировки ---
const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ tag: '№8', hideTag: true, text, options, answer, hint, figure, wide: !!figure, noHint: false })
const joke = (text: string, options: string[], answer: string): SceneTrial => ({ tag: 'Шутка', hideTag: true, text, options, answer, hint: 'Выбирай то, что решает задачу', noHint: true })
const dessert = (text: string, options: string[]): SceneTrial => ({ tag: 'Десерт', hideTag: true, text, options, answer: options[0], hint: '', allCorrect: true, noHint: true })
const countOpts = (n: number) => [String(n), String(n + 1), String(Math.max(0, n - 1) === n ? n + 2 : Math.max(0, n - 1)), String(n + 2)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4)
const numOpts = (answer: number, others: number[]) => [answer, ...others.filter((v, i) => v !== answer && others.indexOf(v) === i)].slice(0, 4).map((v) => `$${fmt(v).replace('−', '-').replace(',', '{,}')}$`)

type Extra = { mascot: string; last: string; joke: SceneTrial; dessert: SceneTrial }
const lesson = (question: string, scenes: SceneLesson['scenes'], trials: SceneTrial[], x: Extra): SceneLesson =>
    ({ question, mascot: x.mascot, last: x.last, scenes, trials: [...trials, x.joke, x.dessert] })

// ═════════════ A. Знак производной по графику функции (типы 1 и 3) ═════════════
const marksOf = (xs: number[]): Mark[] => xs.map((x, i) => ({ id: `x${i + 1}`, x }))
const paint = (marks: Mark[] | undefined, ids: string[], c: (id: string) => string) => marks?.map((m) => (ids.includes(m.id) ? { ...m, c: c(m.id) } : m))
const tg = (marks: Mark[], f: (x: number) => number): Target[] => marks.map((m) => ({ id: m.id, x: m.x, y: f(m.x) }))

const demoK: Knots = { k: [[0, 0.3], [2.5, 3], [5, -0.6], [7.5, 2.4]] }
const demo = graph(demoK, 'f', [-0.4, 7.9, -1.6, 3.8], { grid: false, maxH: 190 })

const signF = (o: { n: number; view: View; xs: number[]; want: 'neg' | 'pos'; text: string; title: string; extra: Extra }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'f', o.view, { grid: false, label: undefined, maxH: 250 })
    const neg = o.want === 'neg'
    const marks = marksOf(o.xs)
    const right = marks.filter((m) => (g.c.df(m.x) < 0) === neg)
    const answer = right.length
    const col = neg ? MINUS : PLUS
    const word = neg ? 'минус' : 'плюс'
    const move = neg ? 'вниз' : 'вверх'
    const three = marks.slice(0, 3)
    const byOne: Step[] = three.flatMap((m, i) => {
        const up = g.c.df(m.x) > 0
        return [
            set((s) => ({ ...s, tangents: [{ x: m.x, c: ORANGE }], pts: [{ id: 'p', x: m.x, c: ORANGE, pulse: true }] }), 700),
            ask(i === 0 ? `Идём вправо. В точке x${i + 1} график идёт` : `А в точке x${i + 1}?`, up ? ['вверх', 'вниз'] : ['вниз', 'вверх'], 'Смотри на штрих: он поднимается вправо или опускается?', (s) => ({
                ...s, pts: [], tangents: [{ x: m.x, c: up ? PLUS : MINUS }], marks: paint(s.marks, [m.id], () => (up ? PLUS : MINUS)),
            })),
            ...(i === 0 ? [say(<>Идёт <b>{up ? <Up /> : <Down />}</b> — производная {up ? <M c={PLUS}>плюс</M> : <M c={MINUS}>минус</M>}</>, 1800), ack(up ? 'Вверх это плюс' : 'Вниз это минус')] : []),
        ]
    })
    const rest = marks.slice(3)
    const restRight = rest.filter((m) => right.includes(m))
    const init: GState = { marks }
    const solve: Step[] = [
        ...byOne,
        set({ tangents: [] }),
        tapStep({
            q: <>Нажми на все остальные точки, где <M c={col}>{move}</M></>,
            answers: restRight.map((m) => m.id), targets: tg(rest, g.c.f),
            mark: (s, f) => ({ ...s, marks: paint(s.marks, f, () => col), tangents: f.map((id) => ({ x: marks.find((m) => m.id === id)!.x, c: col })) }),
            why: () => `Там график идёт ${neg ? 'вверх' : 'вниз'}`,
        }),
        ask(`Сколько всего точек с «${word}»?`, countOpts(answer).slice(0, 3), 'Посчитай все цветные, включая первые три'),
    ]
    // тренировка: та же кривая вверх ногами и зеркально
    const k2 = flip(k, false, true)
    const g2 = graph(k2, 'f', viewFor(k2), { grid: false })
    // два подходящих и два неподходящих x — чтобы на тренировке всегда было что искать
    const pick2 = [...right.slice(0, 2), ...marks.filter((m) => !right.includes(m)).slice(0, 2)].map((m) => m.x).sort((a, b) => a - b)
    const t2 = marksOf(pick2)
    const need2 = t2.filter((m) => (g2.c.df(m.x) < 0) !== neg)
    const g3 = graph(flip(k, true, false), 'f', viewFor(flip(k, true, false)), { grid: false })
    const t3x = o.xs.slice(2, 7).map((x) => g.c.x0 + g.c.x1 - x).sort((a, b) => a - b)
    const t3 = marksOf(t3x)
    const need3 = t3.filter((m) => (g3.c.df(m.x) < 0) === neg).length
    return lesson(o.title, [
        scene('Условие', 'Условие понял, погнали', {
            g, init: { curve: false }, cond: cond(o.text), steps: [
                read('g'), set({ curve: true }, 1600),
                ask('Это график чего?', ['самой функции', 'производной'], 'Под графиком и в условии написано y = f(x)'),
                read('m'), set({ marks }, 1000),
                read('q'),
                ask('Значит, ищем на графике, где он идёт', neg ? ['вниз', 'вверх', 'под осью'] : ['вверх', 'вниз', 'над осью'], `Производная ${neg ? 'отрицательна' : 'положительна'} — функция идёт ${move}`),
                read(),
            ],
        }),
        scene('Правило', neg ? 'Вниз значит минус' : 'Вверх значит плюс', {
            g: demo, steps: [
                say(<>Производная это <M c={FIND}>наклон</M></>),
                set({ tangents: [{ x: 1.2, c: ORANGE }], pts: [{ id: 'a', x: 1.2, c: ORANGE, pulse: true }] }, 900),
                ask('Идём слева направо. Тут график', ['вверх', 'вниз'], 'Штрих поднимается', { tangents: [{ x: 1.2, c: PLUS }], pts: [{ id: 'a', x: 1.2, c: PLUS, label: '+' }] }),
                set((s) => ({ ...s, tangents: [...(s.tangents ?? []), { x: 3.8, c: ORANGE }], pts: [...(s.pts ?? []), { id: 'b', x: 3.8, c: ORANGE, pulse: true }] }), 900),
                ask('А тут?', ['вниз', 'вверх'], 'Штрих опускается', (s) => ({ ...s, tangents: [{ x: 1.2, c: PLUS }, { x: 3.8, c: MINUS }], pts: [s.pts![0], { id: 'b', x: 3.8, c: MINUS, label: '−' }] })),
                pad([neg ? 'вниз → f′ < 0' : 'вверх → f′ > 0']),
                say(<>Выше оси или ниже — <M c={TEAL}>неважно</M></>, 1600),
                ask('Точка под осью, график идёт вверх. Производная', ['плюс', 'минус', 'ноль'], 'Важно только, куда идёт график', (s) => ({ ...s, tangents: [...(s.tangents ?? []), { x: 6.2, c: PLUS }], pts: [...(s.pts ?? []), { id: 'c', x: 6.2, c: PLUS, label: '+' }] })),
            ],
        }),
        scene('Решение', `Ответ ${answer}`, {
            still: true, g, init, cond: undefined, pad: [neg ? 'вниз → f′ < 0' : 'вверх → f′ > 0'], steps: solve,
        }),
        { title: 'Запомни', next: 'Запомнил, тренируемся', parts: [remember(demo, { tangents: [{ x: 1.2, c: PLUS }, { x: 3.8, c: MINUS }] }, [<><M c={PLUS}>вверх</M> плюс, <M c={MINUS}>вниз</M> минус</>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, init: { marks: t2 }, pad: ['вверх → f′ > 0', 'вниз → f′ < 0'], steps: [
                say('Давай потренируемся'),
                tapStep({
                    q: <>Нажми на точки, где производная <M c={neg ? PLUS : MINUS}>{neg ? 'плюс' : 'минус'}</M></>,
                    answers: need2.map((m) => m.id), targets: tg(t2, g2.c.f),
                    mark: (s, f) => ({ ...s, marks: paint(s.marks, f, () => (neg ? PLUS : MINUS)) }),
                    why: () => `Там график идёт ${neg ? 'вниз' : 'вверх'}`,
                }),
            ],
        }),
    ], [
        T(`Сколько точек, где производная ${neg ? 'отрицательна' : 'положительна'}?`, countOpts(need3), String(need3), `Считай точки, где график идёт ${move}`, <Fig8 g={g3} st={{ marks: t3 }} />),
        T('График в точке идёт вверх. Производная…', ['$> 0$', '$< 0$', '$= 0$'], '$> 0$', 'Вверх — плюс'),
        T('Точка на самой вершине горки. Производная…', ['$= 0$', '$> 0$', '$< 0$'], '$= 0$', 'На вершине штрих лежит ровно'),
    ], o.extra)
}

// ═════════════ B. Возрастание и убывание по графику производной (типы 6 и 8) ═════════════
const demoD: Knots = { k: [[0, -1.4], [1.5, -0.4], [3, -1.8], [5, 2.2], [6.5, 0.8], [8, 2]] }
const demoDf = graph(demoD, 'df', [-0.4, 8.6, -2.6, 3.2], { grid: false, maxH: 190 })

const signDf = (o: { n: number; view: View; xs: number[]; want: 'neg' | 'pos'; text: string; title: string; extra: Extra; labelAt: [number, number] }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'df', o.view, { grid: false, label: o.labelAt, maxH: 260 })
    const neg = o.want === 'neg'
    const marks = marksOf(o.xs)
    const right = marks.filter((m) => (g.c.f(m.x) < 0) === neg)
    const answer = right.length
    const col = neg ? MINUS : PLUS
    const where = neg ? 'ниже оси' : 'выше оси'
    const noun = neg ? 'убывает' : 'возрастает'
    // ловушка: кривая идёт «не туда», а знак другой
    const trap = marks.find((m) => (g.c.f(m.x) > 0) === neg && (g.c.df(m.x) < 0) === neg)
    const init: GState = { marks }
    const k2 = flip(k, true, false)
    const g2 = graph(k2, 'df', viewFor(k2), { grid: false })
    const t2 = marksOf(o.xs.map((x) => g.c.x0 + g.c.x1 - x).sort((a, b) => a - b).filter((_, i) => i % 2 === 0))
    const need2 = t2.filter((m) => (g2.c.f(m.x) < 0) !== neg)
    const k3 = flip(k, false, true)
    const g3 = graph(k3, 'df', viewFor(k3), { grid: false })
    const t3 = marksOf(o.xs.slice(1, 7))
    const need3 = t3.filter((m) => (g3.c.f(m.x) < 0) === neg).length
    const rule = `f ${noun} → f′ ${neg ? 'под' : 'над'} осью`
    return lesson(o.title, [
        scene('Условие', 'Стоп, это график производной', {
            g, init: { curve: false }, cond: cond(o.text), steps: [
                read('g'), set({ curve: true }, 1600),
                ask('Это график чего?', ['производной', 'самой функции'], 'Смотри на подпись: f со штрихом'),
                read('m'), set({ marks }, 1000),
                read('q'),
                ask(`Функция ${noun}. Значит, производная`, neg ? ['минус', 'плюс', 'ноль'] : ['плюс', 'минус', 'ноль'], `${neg ? 'Убывает — идёт вниз' : 'Возрастает — идёт вверх'}`),
            ],
        }),
        scene('Правило', neg ? 'Ниже оси значит минус' : 'Выше оси значит плюс', {
            g: demoDf, steps: [
                say(<>Это график самой <M c={FIND}>производной</M></>),
                say(<>Её знак виден <M c={TEAL}>по высоте</M></>),
                set({ zone: 'both' }, 900),
                ask('Выше оси производная', ['плюс', 'минус'], 'Выше нуля — положительные числа', { signs: [{ x: 5.6, s: '+' }] }),
                ask('А ниже оси?', ['минус', 'плюс'], 'Ниже нуля — отрицательные числа', { signs: [{ x: 1.8, s: '−' }, { x: 5.6, s: '+' }] }),
                pad([rule]),
                set({ zone: undefined, pts: [{ id: 'a', x: neg ? 4 : 2.2, c: ORANGE, pulse: true }] }, 900),
                ask(`Линия тут идёт ${neg ? 'вверх' : 'вниз'}. А производная`, neg ? ['плюс', 'минус'] : ['минус', 'плюс'], 'Куда идёт линия — неважно. Выше или ниже оси?', { pts: [{ id: 'a', x: neg ? 4 : 2.2, c: neg ? PLUS : MINUS, label: neg ? '+' : '−' }] }),
            ],
        }),
        scene('Решение', `Ответ ${answer}`, {
            still: true, g, init, pad: [rule], steps: [
                set({ zone: neg ? 'minus' : 'plus' }, 1100),
                say(<>Нужна только часть <M c={col}>{where}</M></>),
                ...(trap ? [
                    set({ pts: [{ id: 't', x: trap.x, c: ORANGE, pulse: true }] }, 800),
                    ask(`Точка ${trap.id}: берём?`, ['нет', 'да'], `${trap.id} ${neg ? 'выше' : 'ниже'} оси. Наклон линии не важен`, { pts: [] }),
                ] : []),
                tapStep({
                    q: <>Нажми на все точки <M c={col}>{where}</M></>,
                    answers: right.map((m) => m.id), targets: tg(marks, g.c.f),
                    mark: (s, f) => ({ ...s, marks: paint(s.marks, f, () => col) }),
                    why: (id) => `${id} ${neg ? 'выше' : 'ниже'} оси`,
                }),
                ask('Сколько точек набрали?', countOpts(answer).slice(0, 3), 'Посчитай цветные'),
            ],
        }),
        { title: 'Запомни', next: 'Высота решает', parts: [remember(demoDf, { zone: 'both', signs: [{ x: 1.8, s: '−' }, { x: 5.6, s: '+' }] }, [<>График f′: смотрим <M c={TEAL}>выше или ниже</M></>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, init: { marks: t2 }, pad: ['растёт → f′ над осью', 'убывает → f′ под осью'], steps: [
                say('Давай потренируемся'),
                tapStep({
                    q: <>Нажми на точки, где функция <M c={neg ? PLUS : MINUS}>{neg ? 'возрастает' : 'убывает'}</M></>,
                    answers: need2.map((m) => m.id), targets: tg(t2, g2.c.f),
                    mark: (s, f) => ({ ...s, marks: paint(s.marks, f, () => (neg ? PLUS : MINUS)) }),
                    why: (id) => `${id} ${neg ? 'ниже' : 'выше'} оси`,
                }),
            ],
        }),
    ], [
        T(`График производной. Сколько точек, где функция ${noun}?`, countOpts(need3), String(need3), `Считай точки ${where}`, <Fig8 g={g3} st={{ marks: t3 }} />),
        T('График производной ниже оси. Функция…', ['убывает', 'возрастает', 'равна нулю'], 'убывает', 'Ниже оси — производная минус'),
        T('График производной выше оси и идёт вниз. Функция…', ['возрастает', 'убывает', 'стоит'], 'возрастает', 'Важна высота: выше оси — плюс'),
    ], o.extra)
}

// ═════════════ C. Значение производной по касательной (типы 2 и 4) ═════════════
type P = [number, number]
const lineK = (a: P, b: P) => (b[1] - a[1]) / (b[0] - a[0])
const lineFig = (a: P, b: P): { g: GraphDef; st: GState } => {
    // чертёж с одной прямой: кривая — сама прямая
    const k = lineK(a, b)
    const at = (x: number) => a[1] + k * (x - a[0])
    const x0 = a[0] - 1, x1 = b[0] + 1
    const g = graph({ k: [[x0, at(x0)], [x1, at(x1)]] }, 'f', [x0 - 0.5, x1 + 0.5, Math.min(a[1], b[1]) - 1.5, Math.max(a[1], b[1]) + 1.5])
    return { g, st: { pts: [{ id: 'a', x: a[0], y: a[1] }, { id: 'b', x: b[0], y: b[1] }] } }
}
const kTex = (v: number) => `$${fmt(v).replace('−', '-').replace(',', '{,}')}$`
const tangentTrial = (a: P, b: P): SceneTrial => {
    const k = lineK(a, b), fig = lineFig(a, b)
    return T('Это касательная. Чему равна производная в точке касания?', numOpts(k, [-k, Math.round((1 / k) * 100) / 100, -Math.round((1 / k) * 100) / 100]), kTex(k),
        'Вверх (или вниз) делим на вправо', <Fig8 g={fig.g} st={fig.st} />)
}

const tangent = (o: { n: number; x0: number; a: P; b: P; view: View; xl: number[]; yl: number[]; title: string; extra: Extra; labelAt: P; train: [P, P]; t1: [P, P]; t2: [P, P] }) => {
    const g = graph(CURVES[o.n], 'f', o.view, { xl: o.xl, yl: o.yl, label: o.labelAt, maxH: 300 })
    const [a, b] = [o.a, o.b]
    const run = b[0] - a[0], rise = Math.abs(b[1] - a[1])
    const up = b[1] > a[1]
    const k = lineK(a, b)
    const col = up ? PLUS : MINUS
    // жирные точки касательной нарисованы сразу (как на оригинале), после нажатия зеленеют
    const ptA = { id: 'A', x: a[0], y: a[1], c: OK8 }, ptB = { id: 'B', x: b[0], y: b[1], c: OK8 }
    const base: GState = { line: { a, b }, marks: [], pts: [{ id: 'x0', x: o.x0, c: ORANGE, label: 'x₀' }, { ...ptA, c: INK }, { ...ptB, c: INK }] }
    // ложные точки на касательной, не в узле сетки
    const at = (x: number) => a[1] + k * (x - a[0])
    const decoys: P[] = [[a[0] + run * 0.5 + 0.5 * (run % 2 === 0 ? 1 : 0), 0], [a[0] + run * 0.2 + 0.1, 0]].map(([x]) => [x, at(x)] as P)
    const targets: Target[] = [{ id: 'A', x: a[0], y: a[1] }, { id: 'B', x: b[0], y: b[1] }, { id: 'o', x: o.x0, y: g.c.f(o.x0) }, ...decoys.map((d, i) => ({ id: `d${i}`, x: d[0], y: d[1] }))]
    const text = 'На рисунке изображены {{g|график функции y = f(x)}} и {{m|касательная}} к нему в точке с абсциссой x₀. {{q|Найдите значение производной}} функции f(x) в точке x₀.'
    const kk = fmt(k)
    const [ta, tb] = o.train
    const train = lineFig(ta, tb)
    const tr = lineK(ta, tb)
    const trRun = tb[0] - ta[0], trRise = Math.abs(tb[1] - ta[1])
    const riseWord = up ? 'вверх' : 'вниз'
    const buildSteps = (frac: { run: number; rise: number; up: boolean }): Step => ({
        k: 'build', build: {
            prompt: 'Собери наклон: вверх или вниз делим на вправо', tpl: [frac.up ? 'k =' : 'k = −', { frac: [[{ s: 0 }], [{ s: 1 }]] }],
            chips: Array.from(new Set([String(frac.run), String(frac.rise + frac.run), String(frac.rise), String(frac.rise + 1)])),
            slots: [String(frac.rise), String(frac.run)], hint: 'Сверху — сколько вверх или вниз, снизу — сколько вправо',
        },
    })
    return lesson(o.title, [
        scene('Условие', 'Есть касательная, это подарок', {
            g, init: { curve: false }, cond: cond(text), steps: [
                read('g'), set({ curve: true }, 1600),
                read('m'), set(base, 1200),
                read('q'),
                ask('Значение производной в точке это', ['наклон касательной', 'высота точки', 'число под точкой'], 'Производная — это наклон касательной'),
                read(),
                pad(['f′(x₀) = наклон касательной']),
            ],
        }),
        scene('Две точки', 'Нашёл два узла клетки', {
            still: true, g, init: base, pad: ['f′(x₀) = наклон касательной'], steps: [
                say(<>Берём точки точно <M c={OK8}>в углах клеток</M></>),
                tapStep({
                    q: <>Нажми на две жирные точки на касательной</>,
                    answers: ['A', 'B'], targets,
                    mark: (s, f) => ({ ...s, pts: [s.pts![0], { ...ptA, c: f.includes('A') ? OK8 : INK }, { ...ptB, c: f.includes('B') ? OK8 : INK }] }),
                    why: (id) => (id === 'o' ? 'Точка касания не в углу клетки' : 'Тут не угол клетки — не посчитать'),
                }),
                say(<>Дальше нужны <M c={OK8}>только они</M></>, 1600),
            ],
        }),
        scene('Треугольник', `Наклон ${kk}`, {
            still: true, g, init: { ...base, pts: [base.pts![0], ptA, ptB] }, pad: ['f′(x₀) = наклон касательной'], steps: [
                set({ tri: { a, b, stage: 1 } }, 900),
                ask('Идём от левой точки. Сколько клеток вправо?', [String(run), String(rise), String(run + 1)], 'Считай клетки вдоль жёлтого пунктира', (s) => ({ ...s, tri: { a, b, run: String(run), stage: 1 } })),
                pad([`вправо ${run}`]),
                set({ tri: { a, b, run: String(run), stage: 2 } }, 900),
                ask(`А ${riseWord}?`, [String(rise), String(run), String(rise + 1)], 'Считай клетки вдоль второго пунктира', (s) => ({ ...s, tri: { a, b, run: String(run), rise: String(rise), stage: 2 } })),
                pad([`${up ? 'вверх' : 'вниз'} ${rise}`]),
                ask('Касательная идёт', up ? ['вверх: плюс', 'вниз: минус'] : ['вниз: минус', 'вверх: плюс'], 'Смотри слева направо'),
                pad([up ? 'вверх → k > 0' : 'вниз → k < 0']),
                buildSteps({ run, rise, up }),
                ask(`${up ? '' : '−'}${rise} : ${run} это`, [kk, fmt(-k), fmt(Math.round((1 / k) * 100) / 100)], up ? 'Раздели и оставь плюс' : 'Раздели и поставь минус'),
                say(<>Производная в x₀ равна <M c={col}>{kk}</M></>),
            ],
        }),
        { title: 'Запомни', next: 'Вверх на вправо', parts: [remember(g, { curve: false, line: { a, b }, pts: [ptA, ptB], tri: { a, b, run: String(run), rise: String(rise), stage: 2 } }, [<>{up ? '' : '−'}{rise} : {run} = <M c={col}>{kk}</M></>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: train.g, init: train.st, pad: ['$k = \\frac{\\text{вверх}}{\\text{вправо}}$', 'вниз → k < 0'], steps: [
                say('Давай потренируемся'),
                set({ tri: { a: ta, b: tb, stage: 1 } }, 700),
                set({ tri: { a: ta, b: tb, stage: 2 } }, 900),
                buildSteps({ run: trRun, rise: trRise, up: tr > 0 }),
            ],
        }),
    ], [
        tangentTrial(o.t1[0], o.t1[1]),
        tangentTrial(o.t2[0], o.t2[1]),
        T('Касательная горизонтальная. Производная в этой точке…', ['$0$', '$1$', '$-1$'], '$0$', 'Ровно — ни вверх, ни вниз'),
    ], o.extra)
}

// ═════════════ D. Экстремумы по графику производной (типы 5, 12, 13, 14) ═════════════
const demoE: Knots = { k: [[0, 1.6], [2, -1.6], [5, 2.2], [7.5, -1.4]] }
const demoEx = graph(demoE, 'df', [-0.4, 8, -2.4, 3], { grid: false, maxH: 190 })
const demoZ = zeros(demoEx.c)

const extr = (o: { n: number; view: View; xl: number[]; yl: number[]; seg: [number, number]; kind: 'all' | 'min' | 'max' | 'one'; interval: string; title: string; extra: Extra; labelAt: [number, number] }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'df', o.view, { xl: o.xl, yl: o.yl, label: o.labelAt, open: true, maxW: 355, maxH: 270 })
    const all = zeros(g.c)
    const inside = all.filter((z) => z.x >= o.seg[0] && z.x <= o.seg[1])
    const want = (z: { up: boolean }) => (o.kind === 'min' ? z.up : o.kind === 'max' ? !z.up : true)
    const good = inside.filter(want)
    const answer = o.kind === 'one' ? Math.round(good[0].x) : good.length
    const name = o.kind === 'min' ? 'минимума' : o.kind === 'max' ? 'максимума' : 'экстремума'
    const ask1 = o.kind === 'one' ? 'Найдите точку экстремума функции f(x), принадлежащую' : `Найдите количество точек ${name} функции f(x), принадлежащих`
    const segTxt = `[${fmt(o.seg[0])}; ${fmt(o.seg[1])}]`
    const text = `На рисунке изображён {{g|график y = f′(x) — производной}} функции f(x), определённой на интервале ${o.interval}. {{q|${ask1}}} {{s|отрезку ${segTxt}}}.`
    const hills = extrema(g.c, o.seg[0], o.seg[1]).filter((h) => Math.abs(h.y) > 0.4)
    const hill = hills.length ? hills[Math.floor(hills.length / 2)] : undefined
    const out = all.filter((z) => z.x < o.seg[0] || z.x > o.seg[1]).slice(0, 2)
    const targets: Target[] = [
        ...all.map((z, i) => ({ id: `z${i}`, x: z.x, y: 0 })),
        ...(hill ? [{ id: 'hill', x: hill.x, y: hill.y }] : []),
    ]
    const ids = good.map((z) => `z${all.indexOf(z)}`)
    const dot = (z: { x: number; up: boolean }, i: number) => ({ id: `d${i}`, x: z.x, y: 0, c: o.kind === 'min' || o.kind === 'max' ? (z.up ? PLUS : MINUS) : OK8 })
    const signRule = o.kind === 'min' ? 'минимум: − → +' : o.kind === 'max' ? 'максимум: + → −' : 'экстремум: знак меняется'
    const trapNote = (id: string) => {
        if (id === 'hill') return 'Это вершина графика f′, а не точка экстремума'
        const z = all[Number(id.slice(1))]
        if (z.x < o.seg[0] || z.x > o.seg[1]) return 'Она вне отрезка'
        return o.kind === 'min' ? 'Тут с плюса на минус — это максимум' : 'Тут с минуса на плюс — это минимум'
    }
    // тренировка: вся картинка отражена зеркально
    const k2 = flip(k, true, false)
    const g2 = graph(k2, 'df', viewFor(k2), { grid: true, maxW: 350 })
    const mirror = (x: number) => g.c.x0 + g.c.x1 - x
    const seg2: [number, number] = [Math.round(mirror(o.seg[1])), Math.round(mirror(o.seg[0]))]
    const in2 = zeros(g2.c, seg2[0], seg2[1])
    const want2 = o.kind === 'max' ? in2.filter((z) => z.up) : o.kind === 'min' ? in2.filter((z) => !z.up) : in2
    const word2 = o.kind === 'max' ? 'минимума' : o.kind === 'min' ? 'максимума' : 'экстремума'
    const k3 = flip(k, false, true)
    const g3 = graph(k3, 'df', viewFor(k3), { grid: true, maxW: 350 })
    const in3 = zeros(g3.c, o.seg[0], o.seg[1])
    const good3 = in3.filter(want)
    const answer3 = good3.length
    const count = o.kind !== 'one'
    const ruleDemo: Step[] = o.kind === 'min' || o.kind === 'max'
        ? [
            ask(o.kind === 'min' ? 'Функция шла вниз, потом вверх. Это' : 'Функция шла вверх, потом вниз. Это', o.kind === 'min' ? ['яма: минимум', 'горка: максимум'] : ['горка: максимум', 'яма: минимум'], 'Представь саму дорогу'),
            tapStep({
                q: o.kind === 'min' ? <>Нажми на переход с <M c={MINUS}>минуса</M> на <M c={PLUS}>плюс</M></> : <>Нажми на переход с <M c={PLUS}>плюса</M> на <M c={MINUS}>минус</M></>,
                answers: demoZ.flatMap((z, i) => (want(z) ? [`z${i}`] : [])), targets: demoZ.map((z, i) => ({ id: `z${i}`, x: z.x, y: 0 })),
                mark: (s, f) => ({ ...s, pts: f.map((id) => ({ id, x: demoZ[Number(id.slice(1))].x, y: 0, c: o.kind === 'min' ? PLUS : MINUS, label: o.kind === 'min' ? 'min' : 'max', dx: o.kind === 'min' ? -22 : 22 })) }),
                why: () => (o.kind === 'min' ? 'Тут наоборот: плюс, потом минус' : 'Тут наоборот: минус, потом плюс'),
            }),
        ]
        : [
            tapStep({
                q: <>Нажми на точки, где знак <M c={ORANGE}>меняется</M></>,
                answers: demoZ.map((_, i) => `z${i}`), targets: demoZ.map((z, i) => ({ id: `z${i}`, x: z.x, y: 0 })),
                mark: (s, f) => ({ ...s, pts: f.map((id) => ({ id, x: demoZ[Number(id.slice(1))].x, y: 0, c: OK8 })) }),
                why: () => 'Тут знак не меняется',
            }),
        ]
    return lesson(o.title, [
        scene('Условие', 'Опять производная, вижу штрих', {
            g, init: { curve: false }, cond: cond(text), steps: [
                read('g'), set({ curve: true }, 1600),
                ask('Это график чего?', ['производной', 'самой функции'], 'f со штрихом — это производная'),
                read('q'),
                ask('Экстремум на графике производной это', ['переход через ось', 'вершина графика', 'самая высокая точка'], 'Производная меняет знак — пересекает ось'),
                read('s'), set({ seg: o.seg }, 1300),
            ],
        }),
        scene('Правило', o.kind === 'min' ? 'Минус потом плюс это яма' : o.kind === 'max' ? 'Плюс потом минус это горка' : 'Пересёк ось — экстремум', {
            g: demoEx, steps: [
                set({ zone: 'both' }, 900),
                set({ signs: [{ x: 0.5, s: '+' }, { x: 2.4, s: '−' }, { x: 5, s: '+' }, { x: 7.2, s: '−' }] }, 900),
                say(<>Знак f′ меняется <M c={ORANGE}>на оси</M></>),
                ...ruleDemo,
                pad([signRule]),
                say(<>Горбы самого графика <M c={TEAL}>не считаем</M></>, 1600),
            ],
        }),
        scene('Решение', `Ответ ${fmt(answer)}`, {
            still: true, g, init: { seg: o.seg }, pad: [signRule, `отрезок ${segTxt}`], steps: [
                set({ zone: 'both' }, 1100),
                say(<>Смотрим только <M c={ORANGE}>между жёлтыми</M> чертами</>),
                ...(out.length ? [ask(`Пересечение в точке ${fmt(Math.round(out[0].x))} берём?`, ['нет, вне отрезка', 'да, берём'], 'Посмотри, где жёлтые черты')] : []),
                tapStep({
                    q: o.kind === 'min' ? <>Нажми на все переходы <M c={MINUS}>−</M> → <M c={PLUS}>+</M></>
                        : o.kind === 'max' ? <>Нажми на все переходы <M c={PLUS}>+</M> → <M c={MINUS}>−</M></>
                            : o.kind === 'one' ? <>Нажми, где график <M c={ORANGE}>пересекает ось</M></> : <>Нажми на все пересечения <M c={ORANGE}>с осью</M></>,
                    answers: ids, targets,
                    mark: (s, f) => ({ ...s, pts: f.map((id, i) => dot(all[Number(id.slice(1))], i)) }),
                    why: trapNote,
                }),
                ...(count
                    ? [ask('Сколько точек набрали?', countOpts(answer).slice(0, 3), 'Посчитай отмеченные на отрезке')]
                    : [
                        set({ pts: [{ id: 'ans', x: good[0].x, y: 0, c: OK8, label: fmt(answer) }] }, 700),
                        ask('Что пишем в ответ?', [fmt(answer), '1', '0'], 'Просят саму точку, а не сколько их'),
                    ]),
            ],
        }),
        { title: 'Запомни', next: 'Знак меняется на оси', parts: [remember(demoEx, { zone: 'both', signs: [{ x: 0.5, s: '+' }, { x: 2.4, s: '−' }, { x: 5, s: '+' }, { x: 7.2, s: '−' }] },
            [o.kind === 'min' ? <><M c={MINUS}>−</M> → <M c={PLUS}>+</M> минимум</> : o.kind === 'max' ? <><M c={PLUS}>+</M> → <M c={MINUS}>−</M> максимум</> : <>Экстремум: f′ <M c={ORANGE}>пересекает ось</M></>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, init: { seg: seg2 }, pad: ['минимум: − → +', 'максимум: + → −'], steps: [
                say('Давай потренируемся'),
                tapStep({
                    q: <>Нажми на точки <M c={FIND}>{word2}</M> на отрезке</>,
                    answers: want2.map((z) => `z${zeros(g2.c).findIndex((q) => Math.abs(q.x - z.x) < 0.01)}`), targets: zeros(g2.c).map((z, i) => ({ id: `z${i}`, x: z.x, y: 0 })),
                    mark: (s, f) => ({ ...s, pts: f.map((id) => ({ id, x: zeros(g2.c)[Number(id.slice(1))].x, y: 0, c: OK8 })) }),
                    why: () => 'Проверь отрезок и порядок знаков',
                }),
            ],
        }),
    ], [
        o.kind === 'one'
            ? T('График производной. Сколько точек экстремума на отрезке?', countOpts(in3.length), String(in3.length), 'Считай пересечения с осью между чертами', <Fig8 g={g3} st={{ seg: o.seg }} />)
            : T(`График производной. Сколько точек ${name} на отрезке?`, countOpts(answer3), String(answer3), signRule, <Fig8 g={g3} st={{ seg: o.seg }} />),
        T('Производная: был плюс, стал минус. Это точка…', ['максимума', 'минимума', 'перегиба'], 'максимума', 'Шли вверх, потом вниз — горка'),
        T('График производной коснулся оси и не пересёк. Экстремум?', ['нет', 'да', 'два сразу'], 'нет', 'Знак не поменялся — экстремума нет'),
    ], o.extra)
}

// ═════════════ E. Где производная больше всего / меньше всего (типы 7 и 11) ═════════════
const demoS: Knots = { k: [[0, -1], [1, 1.8], [3, 2.6], [5, 1.8], [7, -1], [8, -1.2]], m: { 0: 3.2 } }
const demoSl = graph(demoS, 'f', [-0.5, 8.5, -2, 3.6], { grid: false, maxH: 190 })

const steep = (o: { n: number; view: View; xl: number[]; yl: number[]; pts: number[]; want: 'max' | 'min'; title: string; extra: Extra; labelAt: [number, number] }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'f', o.view, { xl: o.xl, yl: o.yl, label: o.labelAt, maxH: 310 })
    const big = o.want === 'max'
    const df = o.pts.map((x) => g.c.df(x))
    const best = big ? Math.max(...df) : Math.min(...df)
    const answer = o.pts[df.indexOf(best)]
    const cand = o.pts.filter((_, i) => (big ? df[i] > 0 : df[i] < 0))
    const marks: Mark[] = o.pts.map((x) => ({ id: `p${x}`, x, name: ' ' }))
    const xt = o.pts.map((x) => fmt(x)).join(', ')
    const text = `На рисунке изображён {{g|график функции y = f(x)}}. На оси абсцисс отмечены {{m|точки ${xt}}}. {{q|В какой из этих точек значение производной ${big ? 'наибольшее' : 'наименьшее'}?}} {{s|В ответе укажите эту точку.}}`
    const col = big ? PLUS : MINUS
    const word = big ? 'вверх' : 'вниз'
    const sign = big ? 'плюс' : 'минус'
    const targets = o.pts.map((x) => ({ id: `p${x}`, x, y: g.c.f(x) }))
    const tangents = (xs: number[], c: string) => xs.map((x) => ({ x, c }))
    const k2 = flip(k, false, true)
    const g2 = graph(k2, 'f', viewFor(k2))
    const df2 = o.pts.map((x) => g2.c.df(x))
    const ans2 = o.pts[df2.indexOf(big ? Math.max(...df2) : Math.min(...df2))]
    const k3 = flip(k, true, false)
    const g3 = graph(k3, 'f', viewFor(k3))
    const pts3 = o.pts.map((x) => Math.round((g.c.x0 + g.c.x1 - x) * 10) / 10).sort((a, b) => a - b)
    const names3 = ['A', 'B', 'C', 'D']
    const marks3: Mark[] = pts3.map((x, i) => ({ id: names3[i], x }))
    const df3 = pts3.map((x) => g3.c.df(x))
    const ans3 = names3[df3.indexOf(big ? Math.max(...df3) : Math.min(...df3))]
    const rule = big ? 'наибольшая: вверх и круче' : 'наименьшая: вниз и круче'
    return lesson(o.title, [
        scene('Условие', big ? 'Ищем самый крутой подъём' : 'Ищем самый крутой спуск', {
            g, init: { curve: false }, cond: cond(text), steps: [
                read('g'), set({ curve: true }, 1600),
                read('m'), set({ marks }, 900),
                read('q'),
                ask(`Производная ${big ? 'наибольшая' : 'наименьшая'} там, где график`, big ? ['круче всего вверх', 'выше всего', 'круче всего вниз'] : ['круче всего вниз', 'ниже всего', 'круче всего вверх'], 'Производная — это наклон, а не высота'),
                read(),
            ],
        }),
        scene('Правило', big ? 'Круче вверх — больше' : 'Круче вниз — меньше', {
            g: demoSl, steps: [
                set({ tangents: [{ x: 0.4, c: PLUS }, { x: 2.4, c: PLUS }] }, 1100),
                ask('Обе идут вверх. Где наклон больше?', ['слева, круче', 'справа, выше'], 'Высота не важна, важна крутизна', { pts: [{ id: 'a', x: 0.4, c: OK8, label: 'круче' }] }),
                set({ pts: [], tangents: [{ x: 6, c: MINUS }, { x: 4.4, c: MINUS }] }, 1100),
                ask('Обе идут вниз. Где число меньше?', ['где круче вниз', 'где положе'], 'Минус 3 меньше, чем минус 1', { pts: [{ id: 'b', x: 6, c: OK8, label: 'меньше' }] }),
                pad([rule]),
            ],
        }),
        scene('Решение', `Ответ ${fmt(answer)}`, {
            still: true, g, init: { marks }, pad: [rule], steps: [
                set({ tangents: tangents(o.pts, ORANGE) }, 1300),
                say(<>Сначала отсеем по <M c={col}>знаку</M></>),
                tapStep({
                    q: <>Нажми на точки, где график идёт <M c={col}>{word}</M></>,
                    answers: cand.map((x) => `p${x}`), targets,
                    mark: (s, f) => ({ ...s, tangents: o.pts.map((x) => ({ x, c: f.includes(`p${x}`) ? col : ORANGE })) }),
                    why: () => `Тут идёт ${big ? 'вниз' : 'вверх'} — там ${big ? 'минус' : 'плюс'}`,
                }),
                set({ tangents: tangents(cand, col) }, 900),
                say(<>Остальные — {big ? 'минус' : 'плюс'}. <M c={TEAL}>Вычеркнули</M></>, 1600),
                tapStep({
                    q: <>Из {sign}ов нажми, где <M c={FIND}>круче</M></>,
                    answers: [`p${answer}`], targets: cand.map((x) => ({ id: `p${x}`, x, y: g.c.f(x) })),
                    mark: (s) => ({ ...s, tangents: [{ x: answer, c: OK8 }], pts: [{ id: 'ans', x: answer, c: OK8, label: fmt(answer) }] }),
                    why: () => 'Тут штрих положе',
                }),
                ask('Что пишем в ответ?', [fmt(answer), ...o.pts.filter((x) => x !== answer).map(fmt)].slice(0, 3), 'Просят саму точку'),
            ],
        }),
        { title: 'Запомни', next: 'Смотрю на крутизну', parts: [remember(demoSl, { tangents: big ? [{ x: 0.4, c: OK8 }, { x: 2.4, c: PLUS }] : [{ x: 6, c: OK8 }, { x: 4.4, c: MINUS }] }, [<>{big ? 'Наибольшая' : 'Наименьшая'}: <M c={col}>круче {word}</M></>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, init: { marks, tangents: tangents(o.pts, ORANGE) }, pad: ['наибольшая: вверх и круче', 'наименьшая: вниз и круче'], steps: [
                say('Давай потренируемся'),
                tapStep({
                    q: <>Где производная <M c={FIND}>{big ? 'наибольшая' : 'наименьшая'}</M>?</>,
                    answers: [`p${ans2}`], targets: o.pts.map((x) => ({ id: `p${x}`, x, y: g2.c.f(x) })),
                    mark: (s) => ({ ...s, tangents: [{ x: ans2, c: OK8 }] }),
                    why: () => `Сначала ${sign}, потом самый крутой`,
                }),
            ],
        }),
    ], [
        T(`В какой точке производная ${big ? 'наибольшая' : 'наименьшая'}?`, names3, ans3, `Ищи самый крутой ${big ? 'подъём' : 'спуск'}`, <Fig8 g={g3} st={{ marks: marks3 }} />),
        T('Производные в точках: 3, 1, −2, −5. Какая наименьшая?', ['$-5$', '$1$', '$-2$'], '$-5$', 'Минус 5 — самое маленькое число'),
        T('Где производная больше: круто вверх или полого вверх?', ['круто вверх', 'полого вверх', 'одинаково'], 'круто вверх', 'Круче — значит число больше'),
    ], o.extra)
}

// ═════════════ F. Наибольшее и наименьшее значение на отрезке по графику производной (типы 9 и 16) ═════════════
const best = (o: { n: number; view: View; xl: number[]; yl: number[]; seg: [number, number]; want: 'max' | 'min'; interval: string; title: string; extra: Extra; labelAt: [number, number] }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'df', o.view, { xl: o.xl, yl: o.yl, label: o.labelAt, open: true, maxH: 290 })
    const [a, b] = o.seg
    const plus = g.c.f((a + b) / 2) > 0
    const big = o.want === 'max'
    const answer = big === plus ? b : a
    const col = plus ? PLUS : MINUS
    const segTxt = `[${fmt(a)}; ${fmt(b)}]`
    const text = `На рисунке изображён {{g|график y = f′(x) — производной}} функции f(x), определённой на интервале ${o.interval}. {{q|В какой точке отрезка}} {{s|${segTxt}}} {{m|функция f(x) принимает ${big ? 'наибольшее' : 'наименьшее'} значение?}}`
    // набросок самой функции на отрезке
    const y1 = g.view[3] - 0.8, y0 = y1 - 1.8
    const arrow = { a: [a, plus ? y0 : y1] as [number, number], b: [b, plus ? y1 : y0] as [number, number], c: col }
    const ends: Target[] = [{ id: 'a', x: a, y: 0 }, { id: 'b', x: b, y: 0 }]
    const trapX = extrema(g.c, g.c.x0, g.c.x1).reduce((best_, e) => (big ? (e.y > best_.y ? e : best_) : (e.y < best_.y ? e : best_)), { x: 0, y: 0, max: true })
    const endId = answer === a ? 'a' : 'b'
    // тренировка: тот же график вверх ногами
    const k2 = flip(k, false, true)
    const g2 = graph(k2, 'df', viewFor(k2))
    const end2 = answer === a ? 'b' : 'a'
    const miniK = (up: boolean): Knots => ({ k: [[-4, up ? 1 : -1], [-2, up ? 2.6 : -2.6], [1, up ? 1.2 : -1.2], [3, up ? 2 : -2]] })
    const miniSeg: [number, number] = [-3, 2]
    const mg = (up: boolean) => graph(miniK(up), 'df', [-5, 4, -3.6, 3.6])
    const rule = 'плюс: f растёт, минус: f падает'
    return lesson(o.title, [
        scene('Условие', 'График производной, не путаю', {
            g, init: { curve: false }, cond: cond(text), steps: [
                read('g'), set({ curve: true }, 1600),
                ask('Это график чего?', ['производной', 'самой функции'], 'f со штрихом — производная'),
                read('s'), set({ seg: o.seg }, 1300),
                read('m'),
                ask(`Самое ${big ? 'большое' : 'маленькое'} значение нужно у`, ['функции f', 'производной f′'], 'В вопросе f(x), без штриха'),
            ],
        }),
        scene('Ловушка', 'Горб графика тут не ответ', {
            still: true, g, init: { seg: o.seg }, pad: [rule], steps: [
                set({ pts: [{ id: 'h', x: trapX.x, c: ORANGE, pulse: true }] }, 900),
                ask(`Самая ${big ? 'высокая' : 'низкая'} точка этого графика — ответ?`, ['нет, это график f′', 'да, конечно'], 'Это график производной, а спрашивают про функцию', { pts: [] }),
                say(<>Нам нужен только <M c={TEAL}>знак</M> на отрезке</>),
            ],
        }),
        scene('Решение', `Ответ ${fmt(answer)}`, {
            still: true, g, init: { seg: o.seg }, pad: [rule], steps: [
                set({ zone: plus ? 'plus' : 'minus' }, 1100),
                ask('На отрезке производная', plus ? ['вся плюс', 'вся минус', 'меняет знак'] : ['вся минус', 'вся плюс', 'меняет знак'], `График ${plus ? 'выше' : 'ниже'} оси`, { signs: [{ x: (a + b) / 2, s: plus ? '+' : '−' }] }),
                ask('Значит, сама функция на отрезке', plus ? ['растёт', 'убывает', 'стоит'] : ['убывает', 'растёт', 'стоит'], plus ? 'Плюс — идём вверх' : 'Минус — идём вниз', { arrows: [arrow] }),
                pad([`на ${segTxt}: f ${plus ? '↗' : '↘'}`]),
                tapStep({
                    q: <>Нажми на конец, где функция <M c={FIND}>{big ? 'выше' : 'ниже'}</M></>,
                    answers: [endId], targets: ends,
                    mark: (s) => ({ ...s, pts: [{ id: 'ans', x: answer, y: 0, c: OK8, label: fmt(answer) }] }),
                    why: () => 'Посмотри на стрелку: тут наоборот',
                }),
                ask('Что пишем в ответ?', [fmt(answer), fmt(answer === a ? b : a), fmt(Math.round(trapX.x))], 'Пишем x — конец отрезка'),
            ],
        }),
        { title: 'Запомни', next: 'Набросаю стрелку', parts: [remember(g, { seg: o.seg, zone: plus ? 'plus' : 'minus', arrows: [arrow] }, [<>f′ {plus ? 'плюс' : 'минус'} — <M c={col}>{plus ? 'растёт' : 'убывает'}</M> — берём {fmt(answer)}</>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, init: { seg: o.seg }, pad: [rule], steps: [
                say('Давай потренируемся'),
                set({ zone: plus ? 'minus' : 'plus' }, 900),
                tapStep({
                    q: <>Где функция <M c={FIND}>{big ? 'наибольшая' : 'наименьшая'}</M>?</>,
                    answers: [end2], targets: ends,
                    mark: (s) => ({ ...s, pts: [{ id: 'ans', x: end2 === 'a' ? a : b, y: 0, c: OK8 }] }),
                    why: () => `Производная тут ${plus ? 'минус — функция падает' : 'плюс — функция растёт'}`,
                }),
            ],
        }),
    ], [
        T('График производной. Где на отрезке функция наибольшая?', ['$2$', '$-3$', '$0$'], '$2$', 'Выше оси — растёт, берём правый конец', <Fig8 g={mg(true)} st={{ seg: miniSeg }} />),
        T('График производной. Где на отрезке функция наибольшая?', ['$-3$', '$2$', '$0$'], '$-3$', 'Ниже оси — падает, берём левый конец', <Fig8 g={mg(false)} st={{ seg: miniSeg }} />),
        T('Функция на отрезке только убывает. Где она наименьшая?', ['на правом конце', 'на левом конце', 'в середине'], 'на правом конце', 'Катимся вниз — ниже всего в конце'),
    ], o.extra)
}

// ═════════════ G. Корни уравнения f′(x) = 0 по графику функции (типы 10 и 15) ═════════════
const demoR: Knots = { k: [[0, -1.2], [2, 2.2], [4.5, -0.6], [6.5, 1.6], [8, 0.4]] }
const demoRt = graph(demoR, 'f', [-0.4, 8.6, -2.2, 3.2], { grid: false, maxH: 190 })
const demoTops = extrema(demoRt.c)

const roots = (o: { n: number; view: View; xl: number[]; yl: number[]; seg?: [number, number]; interval: string; title: string; extra: Extra; labelAt: [number, number] }) => {
    const k = CURVES[o.n]
    const g = graph(k, 'f', o.view, { xl: o.xl, yl: o.yl, label: o.labelAt, open: true, maxH: 300 })
    const all = extrema(g.c)
    const [a, b] = o.seg ?? [g.c.x0, g.c.x1]
    const inside = all.filter((e) => e.x >= a && e.x <= b)
    const count = !!o.seg
    const answer = count ? inside.length : Math.round(inside[0].x)
    const nulls = zeros(g.c, a, b)
    const trap = nulls.length ? nulls[Math.floor(nulls.length / 2)] : undefined
    const targets: Target[] = [
        ...all.map((e, i) => ({ id: `e${i}`, x: e.x, y: e.y })),
        ...(trap ? [{ id: 'null', x: trap.x, y: 0 }] : []),
    ]
    const ids = inside.map((e) => `e${all.indexOf(e)}`)
    const segTxt = count ? `[${fmt(a)}; ${fmt(b)}]` : ''
    const text = count
        ? `На рисунке изображён {{g|график функции y = f(x)}}, определённой на интервале ${o.interval}. {{q|Найдите количество корней уравнения f′(x) = 0,}} {{s|принадлежащих отрезку ${segTxt}}}.`
        : `На рисунке изображён {{g|график функции y = f(x)}}, определённой на интервале ${o.interval}. {{q|Найдите корень уравнения f′(x) = 0.}}`
    const flats = (es: { x: number }[], c: string) => es.map((e) => ({ x: e.x, c, flat: true }))
    const why = (id: string) => (id === 'null' ? 'Тут f = 0, а не f′ = 0' : 'Она вне отрезка')
    const k2 = flip(k, true, false)
    const g2 = graph(k2, 'f', viewFor(k2))
    const all2 = extrema(g2.c)
    const wave = (ys: number[]): Knots => ({ k: ys.map((y, i) => [-4 + i * 2, y] as [number, number]) })
    const w1 = graph(wave([-2, 2, -1, 1.5, -2]), 'f', [-5, 5, -3, 3], { xl: [-2, 2] })
    const w2 = graph(wave([-2.5, -1, 1, 2, 2.6]), 'f', [-5, 5, -3.5, 3.5], { xl: [1] })
    const w3 = graph(wave([2.4, -2, -0.5, 0.8, 1.6]), 'f', [-5, 5, -3, 3], { xl: [-2] })
    const rule = 'f′ = 0 — вершины и ямы'
    const scenes = [
        scene('Условие', 'f со штрихом равно нулю, понял', {
            g, init: { curve: false }, cond: cond(text), steps: [
                read('g'), set({ curve: true }, 1600),
                ask('Это график чего?', ['самой функции', 'производной'], 'Подпись y = f(x), штриха нет'),
                read('q'),
                ask('f′(x) = 0 значит', ['наклон ноль', 'график на оси x', 'x равен нулю'], 'Производная — это наклон'),
                ...(count ? [read('s'), set({ seg: o.seg }, 1300)] : []),
            ],
        }),
        scene('Правило', 'Вершины и ямы, вот они', {
            g: demoRt, steps: [
                tapStep({
                    q: <>Нажми, где касательная будет <M c={ORANGE}>ровной</M></>,
                    answers: demoTops.map((_, i) => `e${i}`),
                    targets: [...demoTops.map((e, i) => ({ id: `e${i}`, x: e.x, y: e.y })), ...zeros(demoRt.c).slice(0, 1).map((z) => ({ id: 'null', x: z.x, y: 0 }))],
                    mark: (s, f) => ({ ...s, tangents: f.map((id) => ({ x: demoTops[Number(id.slice(1))].x, c: OK8, flat: true })) }),
                    why: () => 'Тут график круто идёт, это не ноль',
                }),
                pad([rule]),
                say(<>Пересечения с осью x <M c={MINUS}>не считаем</M></>, 1600),
            ],
        }),
        scene('Решение', `Ответ ${fmt(answer)}`, {
            still: true, g, init: count ? { seg: o.seg } : {}, pad: count ? [rule, `отрезок ${segTxt}`] : [rule], steps: [
                ...(trap ? [
                    set({ pts: [{ id: 't', x: trap.x, y: 0, c: ORANGE, pulse: true }] }, 900),
                    ask('Тут график пересёк ось. Это корень f′ = 0?', ['нет', 'да'], 'Тут сама функция равна нулю', { pts: [] }),
                ] : []),
                tapStep({
                    q: <>Нажми на все <M c={OK8}>вершины и ямы</M>{count ? ' на отрезке' : ''}</>,
                    answers: ids, targets,
                    mark: (s, f) => ({ ...s, tangents: f.map((id) => ({ x: all[Number(id.slice(1))].x, c: OK8, flat: true })) }),
                    why,
                }),
                ...(count
                    ? [ask('Сколько корней?', countOpts(answer).slice(0, 3), 'Сколько ровных штрихов — столько корней')]
                    : [
                        set({ pts: [{ id: 'ans', x: inside[0].x, c: OK8 }], marks: [{ id: 'm', x: inside[0].x, name: fmt(answer), c: OK8 }] }, 900),
                        ask('Корень — это какой x?', [fmt(answer), fmt(Math.round(inside[0].y)), '0'], 'Корень — по горизонтали'),
                    ]),
            ],
        }),
        { title: 'Запомни', next: 'Ровный штрих это корень', parts: [remember(demoRt, { tangents: flats(demoTops, OK8) }, [<>f′ = 0 на <M c={OK8}>вершинах и ямах</M></>])] },
        scene('Тренировка', 'Готов к заданиям', {
            g: g2, pad: [rule], steps: [
                say('Давай потренируемся'),
                tapStep({
                    q: <>Нажми на все точки, где <M c={FIND}>f′ = 0</M></>,
                    answers: all2.map((_, i) => `e${i}`), targets: all2.map((e, i) => ({ id: `e${i}`, x: e.x, y: e.y })),
                    mark: (s, f) => ({ ...s, tangents: f.map((id) => ({ x: all2[Number(id.slice(1))].x, c: OK8, flat: true })) }),
                    why: () => 'Тут наклон не ноль',
                }),
            ],
        }),
    ]
    return lesson(o.title, scenes, [
        T('Сколько корней у уравнения f′(x) = 0?', ['$3$', '$4$', '$2$'], '$3$', 'Считай горки и ямы, а не пересечения с осью', <Fig8 g={w1} st={{}} />),
        T('Сколько корней у уравнения f′(x) = 0?', ['$0$', '$1$', '$2$'], '$0$', 'Всё время вверх — ровного места нет', <Fig8 g={w2} st={{}} />),
        T('Найди корень уравнения f′(x) = 0', ['$-2$', '$-4$', '$0$'], '$-2$', 'Ищи яму и смотри вниз на ось x', <Fig8 g={w3} st={{}} />),
    ], o.extra)
}

// ═════════════ уроки по порядку типов ═════════════
export const DERIV8_LESSONS: SceneLesson[] = [
    signF({
        n: 1, view: [-10.6, 5.6, -2.5, 4.3], want: 'neg', title: 'ЕГЭ 8: где производная минус',
        xs: [-9.39, -7.64, -6.84, -5.74, -5.02, -4.01, -2.49, 0.57, 2.46],
        text: 'На рисунке изображён {{g|график функции y = f(x)}}. На оси абсцисс {{m|отмечено девять точек}}: x₁, x₂, …, x₉. {{q|Найдите количество отмеченных точек, в которых производная}} функции f(x) {{s|отрицательна}}.',
        extra: {
            mascot: 'Ищем точки, где график катится вниз', last: 'Минус вижу',
            joke: joke('График идёт вниз, а ты хочешь плюс. Что делать?', ['Ставить минус', 'Обидеться', 'Перевернуть телефон', 'Спросить у кота'], 'Ставить минус'),
            dessert: dessert('Куда идёт твой настрой после задачи?', ['Вверх, производная плюс', 'Вниз, но на диван', 'На вершине, ноль забот', 'Скачет, как этот график']),
        },
    }),
    tangent({
        n: 2, x0: -3.629, a: [-3, 3], b: [2, 1], view: [-6.2, 4.4, -1.2, 4.6], xl: [-3, 1, 2], yl: [1, 3], labelAt: [-5.6, 0.7],
        title: 'ЕГЭ 8: касательная идёт вниз', train: [[-2, 4], [2, 1]], t1: [[-3, 1], [2, 3]], t2: [[-1, 3], [1, -1]],
        extra: {
            mascot: 'Касательная вниз — готовь минус', last: 'Наклон в кармане',
            joke: joke('Посчитал 0,4, а прямая идёт вниз. Что делать?', ['Дописать минус', 'Сделать вид, что вверх', 'Развернуть монитор', 'Написать 0,4 с грустью'], 'Дописать минус'),
            dessert: dessert('Твой наклон к дивану сейчас…', ['Крутой, как у лыжника', 'Ноль, я бодрый', 'Отрицательный, встаю', 'Считаю клетки']),
        },
    }),
    signF({
        n: 3, view: [-6, 10.4, -3.2, 4.6], want: 'pos', title: 'ЕГЭ 8: где производная плюс',
        xs: [-4.62, -3.93, -2.37, 1.48, 3.27, 4.55, 5.57, 7.95],
        text: 'На рисунке изображён {{g|график функции y = f(x)}}. На оси абсцисс {{m|отмечено восемь точек}}: x₁, x₂, …, x₈. {{q|Найдите количество отмеченных точек, в которых производная}} функции f(x) {{s|положительна}}.',
        extra: {
            mascot: 'Ищем, где график лезет в гору', last: 'Плюс пойман',
            joke: joke('Точка под осью, а график идёт вверх. Что ставим?', ['Плюс', 'Минус, там темно', 'Две точки', 'Спасательный круг'], 'Плюс'),
            dessert: dessert('Как растёт твой балл?', ['Производная плюс', 'Скачками, но вверх', 'Круто в гору', 'Медленно и гордо']),
        },
    }),
    tangent({
        n: 4, x0: -2.395, a: [-3, -3], b: [2, 5], view: [-6.2, 4.4, -4.6, 5.8], xl: [-3, 1, 2], yl: [-3, 1, 5], labelAt: [-5.2, 3.2],
        title: 'ЕГЭ 8: касательная идёт вверх', train: [[-2, -1], [2, 5]], t1: [[-3, -2], [2, 2]], t2: [[-1, -3], [1, 3]],
        extra: {
            mascot: 'Две точки в клетках — и готово', last: 'Делю вверх на вправо',
            joke: joke('Точка касания стоит между клеток. Что делать?', ['Брать другие две точки', 'Мерить линейкой экран', 'Гадать по клеткам', 'Обнять монитор'], 'Брать другие две точки'),
            dessert: dessert('Куда идёт твоя касательная сегодня?', ['Вверх на 1,6', 'Прямо к сотне', 'Мимо дивана вверх', 'Считаю клетки до сна']),
        },
    }),
    extr({
        n: 5, view: [-20.2, 4.2, -4.2, 5.2], xl: [-19, 1, 3], yl: [1, 4], seg: [-17, -4], kind: 'all', interval: '(−19; 3)', labelAt: [-8.6, 4.4],
        title: 'ЕГЭ 8: сколько точек экстремума',
        extra: {
            mascot: 'Считаем пересечения с осью', last: 'Экстремумы посчитаны',
            joke: joke('Нашёл высокий горб графика производной. Что с ним?', ['Пройти мимо', 'Записать в ответ', 'Поставить флажок', 'Залезть на него'], 'Пройти мимо'),
            dessert: dessert('Сколько раз за вечер ты менял знак?', ['Ни разу, я в плюсе', 'Четыре, как в задаче', 'Минус, плюс, чай', 'Я сам экстремум']),
        },
    }),
    signDf({
        n: 6, view: [-11.2, 4.9, -3.2, 4.3], want: 'neg', title: 'ЕГЭ 8: где функция убывает', labelAt: [-5.6, 3.4],
        xs: [-9.48, -8.39, -7.01, -6.45, -4.32, -3.42, -2.51, -1.53, -0.93, 0.6, 3.15],
        text: 'На рисунке изображён {{g|график y = f′(x) — производной}} функции f(x). На оси абсцисс {{m|отмечено одиннадцать точек}}: x₁, x₂, …, x₁₁. {{q|Сколько из этих точек принадлежит промежуткам}} {{s|убывания}} функции f(x)?',
        extra: {
            mascot: 'Штрих в условии — смотрим на высоту', last: 'Убывание найдено',
            joke: joke('Линия идёт вверх, но вся под осью. Функция…', ['Убывает', 'Растёт из вредности', 'Ушла в отпуск', 'Просит помощи'], 'Убывает'),
            dessert: dessert('Что у тебя сейчас убывает?', ['Страх перед №8', 'Заряд телефона', 'Количество ошибок', 'Печеньки на столе']),
        },
    }),
    steep({
        n: 7, view: [-2.1, 5.1, -2.8, 3.8], xl: [-1, 2, 3, 4], yl: [-2, 1, 3], pts: [-1, 2, 3, 4], want: 'max', labelAt: [2.6, 3.1],
        title: 'ЕГЭ 8: наибольшая производная',
        extra: {
            mascot: 'Ищем самый крутой подъём', last: 'Крутизну вижу',
            joke: joke('Точка выше всех, но график идёт вниз. Что она?', ['Не подходит', 'Чемпион по высоте', 'Ответ за красоту', 'Пусть отдохнёт наверху'], 'Не подходит'),
            dessert: dessert('Где у тебя наибольшая производная?', ['На пути к холодильнику', 'Перед дедлайном', 'Сейчас, после задачи', 'Когда звенит звонок']),
        },
    }),
    signDf({
        n: 8, view: [-10.3, 5.1, -4.1, 4.4], want: 'pos', title: 'ЕГЭ 8: где функция возрастает', labelAt: [-6.4, 3.4],
        xs: [-8.73, -7.45, -5.55, -4.81, -2.88, -1.78, 0.87, 3.8],
        text: 'На рисунке изображён {{g|график y = f′(x) — производной}} функции f(x). На оси абсцисс {{m|отмечено восемь точек}}: x₁, x₂, …, x₈. {{q|Сколько из этих точек принадлежит промежуткам}} {{s|возрастания}} функции f(x)?',
        extra: {
            mascot: 'Смотрим, что выше оси', last: 'Возрастание найдено',
            joke: joke('График производной пошёл вниз, но выше оси. Функция…', ['Растёт', 'Паникует', 'Падает за компанию', 'Ложится спать'], 'Растёт'),
            dessert: dessert('Что в тебе возрастает после урока?', ['Уверенность', 'Аппетит', 'Баллы', 'Желание похвастаться']),
        },
    }),
    best({
        n: 9, view: [-10.2, 4.2, -4.2, 5.4], xl: [-9, 1, 3], yl: [-3, 1, 4], seg: [-7, -5], want: 'max', interval: '(−9; 3)', labelAt: [0.3, -2.6],
        title: 'ЕГЭ 8: наибольшее значение на отрезке',
        extra: {
            mascot: 'Сначала знак, потом конец отрезка', last: 'Конец отрезка взят',
            joke: joke('Всё время спускаемся с горы. Где мы были выше?', ['В начале', 'В конце', 'В столовой', 'Мы и не вставали'], 'В начале'),
            dessert: dessert('Наибольшее значение сегодняшнего дня?', ['Решённая №8', 'Обед', 'Сон после уроков', 'Мой кот']),
        },
    }),
    roots({
        n: 10, view: [-11.2, 4.2, -5, 5.2], xl: [-10, 1, 3], yl: [-4, 1, 4], seg: [-7, 2], interval: '(−10; 3)', labelAt: [-7.6, 3.6],
        title: 'ЕГЭ 8: сколько корней у производной',
        extra: {
            mascot: 'Считаем вершины и ямы', last: 'Корни пересчитаны',
            joke: joke('График пересёк ось x. Что это для f′ = 0?', ['Ничего', 'Корень, ура', 'Двойной корень', 'Повод поплакать в клетку'], 'Ничего'),
            dessert: dessert('Где у тебя производная равна нулю?', ['На диване', 'На вершине успеха', 'В яме перед будильником', 'Нигде, я в движении']),
        },
    }),
    steep({
        n: 11, view: [-3, 5.1, -3.8, 3.4], xl: [-2, -1, 3, 4], yl: [1, 2], pts: [-2, -1, 3, 4], want: 'min', labelAt: [3, 2.7],
        title: 'ЕГЭ 8: наименьшая производная',
        extra: {
            mascot: 'Ищем самый крутой спуск', last: 'Спуск найден',
            joke: joke('Минус 5 и минус 1. Кто меньше?', ['Минус 5', 'Минус 1, он скромнее', 'Ничья', 'Кто первый встал'], 'Минус 5'),
            dessert: dessert('Что у тебя сейчас падает круче всего?', ['Волнение', 'Глаза ко сну', 'Заряд', 'Ничего, держусь']),
        },
    }),
    extr({
        n: 12, view: [-5.4, 9.4, -4.2, 5.2], xl: [-4, 1, 8], yl: [-3, 1, 4], seg: [1, 6], kind: 'one', interval: '(−4; 8)', labelAt: [3.4, 3.4],
        title: 'ЕГЭ 8: найди точку экстремума',
        extra: {
            mascot: 'Тут просят саму точку', last: 'Точка найдена',
            joke: joke('Просят точку, а ты посчитал сколько их. Что делать?', ['Написать саму точку', 'Оставить единицу', 'Посчитать ещё раз', 'Сдать как сюрприз'], 'Написать саму точку'),
            dessert: dessert('Твоя точка экстремума сегодня?', ['Пятница', 'Вкусный ужин', 'Эта решённая задача', 'Момент, когда понял']),
        },
    }),
    extr({
        n: 13, view: [-6.2, 15.2, -5.2, 4.2], xl: [-5, 1, 14], yl: [-4, 1, 3], seg: [-4, 9], kind: 'min', interval: '(−5; 14)', labelAt: [2.4, 3.4],
        title: 'ЕГЭ 8: точки минимума',
        extra: {
            mascot: 'Минус, потом плюс — это яма', last: 'Все ямы мои',
            joke: joke('Знак был минус, стал плюс. Это кто?', ['Минимум', 'Максимум под прикрытием', 'Ремонт дороги', 'Просто совпадение'], 'Минимум'),
            dessert: dessert('Ты прошёл минимум. Что дальше?', ['Только вверх', 'Плюс в кармане', 'Чай и победа', 'Лечу из ямы']),
        },
    }),
    extr({
        n: 14, view: [-16.2, 6.2, -4.2, 4.2], xl: [-15, 1, 5], yl: [-3, 1, 3], seg: [-11, 4], kind: 'max', interval: '(−15; 5)', labelAt: [-10.6, 3.2],
        title: 'ЕГЭ 8: точки максимума',
        extra: {
            mascot: 'Плюс, потом минус — это горка', last: 'Все горки мои',
            joke: joke('Забрался на вершину и пошёл вниз. Это кто?', ['Максимум', 'Минимум в шляпе', 'Уставший турист', 'Обратный лифт'], 'Максимум'),
            dessert: dessert('Твой максимум на ЕГЭ?', ['Сто баллов', 'Вся первая часть', 'Выше прошлого раза', 'Пока только разгон']),
        },
    }),
    roots({
        n: 15, view: [-6.2, 5.4, -5.2, 5.2], xl: [-5, 1, 4], yl: [-4, 1, 4], interval: '(−5; 4)', labelAt: [-4.4, 3],
        title: 'ЕГЭ 8: корень производной',
        extra: {
            mascot: 'Один корень — одна яма', last: 'Корень на месте',
            joke: joke('Корень ищем по горизонтали или по высоте?', ['По горизонтали', 'По высоте, там вид', 'По диагонали', 'В огороде'], 'По горизонтали'),
            dessert: dessert('Корень твоих успехов?', ['Упорство', 'Этот урок', 'Вовремя поел', 'Всё сразу']),
        },
    }),
    best({
        n: 16, view: [-7.2, 6.2, -4.2, 6.2], xl: [-6, 1, 5], yl: [-3, 1, 5], seg: [-5, -2], want: 'min', interval: '(−6; 5)', labelAt: [0.8, 3.2],
        title: 'ЕГЭ 8: наименьшее значение на отрезке',
        extra: {
            mascot: 'Стрелка вверх или вниз — и готово', last: 'Низшая точка найдена',
            joke: joke('Всё время поднимаемся. Где было ниже всего?', ['В начале', 'На самом верху', 'В лифте', 'Зависит от настроения'], 'В начале'),
            dessert: dessert('Ты прошёл все типы №8. Ты кто?', ['Повелитель графиков', 'Укротитель штрихов', 'Мастер касательных', 'Всё вместе']),
        },
    }),
]
