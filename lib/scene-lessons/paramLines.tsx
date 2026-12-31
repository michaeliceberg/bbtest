'use client'

// Параметр, часть 1 (ЕГЭ №18, графический метод): ползунок a двигает и крутит прямые.
// Урок «Двигаем прямую»: y = x + a, y = ax, «двигает или крутит», число решений, y = a с параболой. Урок «Крутим прямую»: y = ax, y = ax + 2, y = a(x − 2), y = a(x + 2) + 2.
// Ученик сам тянет ползунок и смотрит, как меняется картинка (общий стенд — paramKit.tsx).

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { HIT, num, PARAM, ParamGame, ParamLetter, ParamPlay, type ParamGameProps } from './paramKit'
import { Axes, Label, Point } from './line'
import { HandUnderline } from '@/components/geometry/plot-kit'
import { playJustClick } from '@/lib/sound'
import { MathText } from '@/components/geometry/plain-math'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

// ===== Урок 1: двигаем =====
const parab = (x: number) => x * x - 2 * x - 3                  // вершина (1; −4), корни −1 и 3
const parabHits = (a: number) => {
    const d = 4 + 4 * (3 + a)
    if (d < 0) return []
    if (d === 0) return [{ x: 1, y: a }]
    const s = Math.sqrt(d)
    return [{ x: (2 - s) / 2, y: a }, { x: (2 + s) / 2, y: a }]
}
const WIN1: ParamGameProps['win'] = { x: [-4, 4], y: [-4, 4] }
// У параболы интересна только нижняя часть: окно опущено, верх оси не показываем
const WIN_PAR: ParamGameProps['win'] = { x: [-3, 5], y: [-6, 2] }

// Картинка к вопросу: парабола и (если спрашиваем про неё) прямая на нужной высоте
const Pic = ({ a, max = 250 }: { a?: number; max?: number }) => (
    <Axes big win={WIN_PAR} max={max} curves={[{ f: parab }]} lines={a === undefined ? [] : [{ k: 0, b: a, color: PARAM }]} />
)
const Line = ({ k, b, max = 240 }: { k: number; b: number; max?: number }) => <Axes big win={WIN1} max={max} lines={[{ k, b, color: PARAM }]} />

// Нажми на точки пересечения: над каждой появляется решение x
const Roots = ({ onDone }: { onDone: () => void }) => {
    const [found, setFound] = useState<number[]>([])
    const tap = (x: number) => {
        playJustClick()
        setFound((f) => (f.includes(x) ? f : [...f, x]))
    }
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        if (found.length < 2) return
        const t = setTimeout(() => doneRef.current(), 1400)
        return () => clearTimeout(t)
    }, [found.length])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-2xl font-black text-[#F2F7FB] text-center"><MathText>{'$x^2 - 2x - 3 = 0$'}</MathText></div>
            <div className="text-xl font-black text-[#F2F7FB] text-center">Нажми на <HandUnderline c={PARAM}>точки пересечения</HandUnderline></div>
            <Axes big win={WIN_PAR} max={345} curves={[{ f: parab }]} lines={[{ k: 0, b: 0, color: PARAM }]}>{({ X, Y }) => (
                <>
                    {[-1, 3].map((x) => (
                        <g key={x} onClick={() => tap(x)} style={{ cursor: 'pointer' }}>
                            {!found.includes(x) && <motion.circle cx={X(x)} cy={Y(0)} r={18} fill="none" stroke={HIT} strokeWidth={4}
                                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.3, 1] }} transition={{ duration: 1.3, repeat: Infinity }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
                            <Point x={X(x)} y={Y(0)} color={HIT} />
                            <circle cx={X(x)} cy={Y(0)} r={28} fill="transparent" />
                            {found.includes(x) && <Label x={X(x)} y={Y(0) - 34} text={`x = ${num(x)}`} color={HIT} anchor="middle" />}
                        </g>
                    ))}
                </>
            )}</Axes>
            <div className="min-h-[32px] text-xl font-black text-[#F2F7FB] text-center">{found.length === 2 && 'Два решения: −1 и 3'}</div>
        </div>
    )
}

// Прямая, которая сама качается (вверх-вниз) или крутится: по движению угадываем уравнение
const Wiggle = ({ mode }: { mode: 'move' | 'spin' }) => (
    <Axes big win={WIN1} max={220}>{({ X, Y }) => {
        const unit = X(1) - X(0)
        const r = mode === 'spin' ? 2.5 : 2.2
        return (
            <motion.g
                animate={mode === 'move' ? { y: [0, -1.6 * unit, 0, 1.6 * unit, 0] } : { rotate: [0, -30, 0, 30, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformBox: 'view-box', transformOrigin: `${X(0) + 16}px ${Y(0) + 16}px` }}>
                <line x1={X(-r)} y1={Y(-r)} x2={X(r)} y2={Y(r)} stroke="#131D22" strokeWidth={13} strokeLinecap="round" />
                <line x1={X(-r)} y1={Y(-r)} x2={X(r)} y2={Y(r)} stroke={PARAM} strokeWidth={6} strokeLinecap="round" />
            </motion.g>
        )
    }}</Axes>
)

// ——— Число решений: прямая с параметром и неподвижная кривая ———
// x² + y² = 2 и y = kx + b: подставляем прямую в окружность
const circleHits = (k: number, b: number) => {
    const A = 1 + k * k, B = 2 * k * b, d = B * B - 4 * A * (b * b - 2)
    if (d < -1e-9) return []
    const xs = d < 1e-9 ? [-B / (2 * A)] : [(-B - Math.sqrt(d)) / (2 * A), (-B + Math.sqrt(d)) / (2 * A)]
    return xs.map((x) => ({ x, y: k * x + b }))
}
// y = x² и y = kx + b
const squareHits = (k: number, b: number) => {
    const d = k * k + 4 * b
    if (d < 0) return []
    const xs = d === 0 ? [k / 2] : [(k - Math.sqrt(d)) / 2, (k + Math.sqrt(d)) / 2]
    return xs.map((x) => ({ x, y: k * x + b }))
}
const circle: ParamGameProps['extra'] = (_, { X, Y }) => (
    <>
        <circle cx={X(0)} cy={Y(0)} r={X(Math.SQRT2) - X(0)} fill="none" stroke="#131D22" strokeWidth={13} />
        <circle cx={X(0)} cy={Y(0)} r={X(Math.SQRT2) - X(0)} fill="none" stroke="#F2F7FB" strokeWidth={6} />
    </>
)
const sol = (n: number) => `Решений: ${n}`
const goalOf = (n: number, hits: (a: number) => unknown[], note: string) => ({
    text: `Сделай ${n} ${n === 1 ? 'решение' : n === 0 ? 'решений' : 'решения'}`, ok: (a: number) => hits(a).length === n, note,
})

const freeCircle = (a: number) => circleHits(1, a)
const freeSquare = (a: number) => squareHits(2, a)
const slopeSquare = (a: number) => squareHits(a, -1)
const slopeCircle = (a: number) => circleHits(a, 2)

const SOLUTIONS: Omit<ParamGameProps, 'onDone'>[] = [
    {
        win: { x: [-3, 3], y: [-3, 3] }, range: [-3, 3], step: 1, init: 3, fixed: <MathText>{'$x^2 + y^2 = 2$'}</MathText>,
        eq: (c) => <>y = x + {c}</>, line: (a) => ({ k: 1, b: a }), extra: circle, dots: freeCircle, info: (a) => sol(freeCircle(a).length),
        goals: [goalOf(2, freeCircle, 'Прямая режет окружность дважды')],
    },
    {
        win: { x: [-4, 4], y: [-3, 6] }, range: [-3, 1], step: 1, init: 1, fixed: <MathText>{'$y = x^2$'}</MathText>,
        eq: (c) => <>y = 2x + {c}</>, line: (a) => ({ k: 2, b: a }), curves: [{ f: (x) => x * x }], dots: freeSquare, info: (a) => sol(freeSquare(a).length),
        goals: [goalOf(1, freeSquare, 'Прямая только коснулась параболы')],
    },
    {
        win: { x: [-4, 4], y: [-2, 7] }, range: [-3, 3], step: 1, init: 3, fixed: <MathText>{'$y = x^2$'}</MathText>,
        eq: (c) => <>y = {c}x − 1</>, line: (a) => ({ k: a, b: -1 }), curves: [{ f: (x) => x * x }], pivot: { x: 0, y: -1 }, dots: slopeSquare, info: (a) => sol(slopeSquare(a).length),
        goals: [goalOf(0, slopeSquare, 'Прямая прошла под параболой')],
    },
    {
        win: { x: [-3, 3], y: [-2, 4] }, range: [-3, 3], step: 1, init: 0, fixed: <MathText>{'$x^2 + y^2 = 2$'}</MathText>,
        eq: (c) => <>y = {c}x + 2</>, line: (a) => ({ k: a, b: 2 }), extra: circle, pivot: { x: 0, y: 2 }, dots: slopeCircle, info: (a) => sol(slopeCircle(a).length),
        goals: [goalOf(1, slopeCircle, 'Коснулась: крутили, пока не задели')],
    },
]

// Четыре упражнения подряд, каждое на своём чертеже (на экране одно)
const Solutions = ({ onDone }: { onDone: () => void }) => {
    const [i, setI] = useState(0)
    return <ParamGame key={i} {...SOLUTIONS[i]} scale max={240} count={[i + 1, SOLUTIONS.length]} onDone={() => { if (i + 1 >= SOLUTIONS.length) onDone(); else setI(i + 1) }} />
}

const SLIDE_SCENES: Scene[] = [
    {
        title: 'Что такое параметр', next: 'Я повелитель параметра', parts: [
            {
                t: 'custom', label: 'Шкала a', render: (done) => (
                    <ParamPlay win={WIN1} range={[-3, 3]} step={1} init={1} eq={['y = x + ', '']} line={(a) => ({ k: 1, b: a })} onDone={done}
                        caption={<><ParamLetter /> — это <HandUnderline c={PARAM}>параметр</HandUnderline>: число, которое может меняться:</>} />
                ),
            },
        ],
    },
    {
        title: 'Прямая y = x + a', next: 'Понял, a двигает прямую', parts: [
            game('Шкала a', {
                win: WIN1, range: [-3, 3], step: 1, init: 1, letter: true, scale: true, eq: (c) => <>y = x + {c}</>, line: (a) => ({ k: 1, b: a }),
                goals: [
                    { text: 'Сделай a = 3', ok: (a) => a === 3, note: 'Прямая режет ось y в точке 3' },
                    { text: 'Сделай a = −2', ok: (a) => a === -2, note: 'Прямая опустилась: ось y режет в −2' },
                    { text: 'Проведи прямую через жёлтую точку', ok: (a) => a === 2, note: 'a = 2, и на оси y тоже 2', target: { x: 0, y: 2 } },
                ],
            }),
        ],
    },
    {
        title: 'Прямая y = ax', next: 'Теперь a крутит прямую', parts: [
            {
                t: 'custom', label: 'Наклон a', render: (done) => (
                    <ParamPlay win={WIN1} range={[-3, 3]} step={1} init={1} eq={['y = ', 'x']} line={(a) => ({ k: a, b: 0 })} pivot={{ x: 0, y: 0 }}
                        note="угловой коэффициент" onDone={done}
                        caption={<>Теперь <ParamLetter /> стоит <HandUnderline c={PARAM}>перед x</HandUnderline>:</>} />
                ),
            },
        ],
    },
    {
        title: 'Двигает или крутит', next: 'Различаю: двигает и крутит', parts: [
            { t: 'say', text: 'Что делает $a$ с прямой?', keep: true },
            choice([
                { prompt: 'wig-move', view: <div className="w-full flex flex-col items-center gap-2"><div>Какое это <HandUnderline c={PARAM}>уравнение</HandUnderline>?</div><Wiggle key="move" mode="move" /></div>, options: ['$y = x + a$', '$y = ax$'], correct: '$y = x + a$', hint: 'Прямая едет вверх-вниз: a стоит отдельно' },
                { prompt: 'wig-spin', view: <div className="w-full flex flex-col items-center gap-2"><div>А это <HandUnderline c={PARAM}>какое</HandUnderline>?</div><Wiggle key="spin" mode="spin" /></div>, options: ['$y = x + a$', '$y = ax$'], correct: '$y = ax$', hint: 'Прямая крутится: a стоит перед x' },
                { prompt: 'a-free', view: <div><MathText>{'$y = 3x + a$'}</MathText><br />Что <HandUnderline c={PARAM}>делает</HandUnderline> <ParamLetter />?</div>, options: ['Двигает', 'Крутит'], correct: 'Двигает', hint: 'a не стоит перед x' },
                { prompt: 'a-slope', view: <div><MathText>{'$y = ax + 5$'}</MathText><br />Что <HandUnderline c={PARAM}>делает</HandUnderline> <ParamLetter />?</div>, options: ['Двигает', 'Крутит'], correct: 'Крутит', hint: 'a стоит перед x' },
            ]),
        ],
    },
    {
        title: 'Сколько решений', next: 'Решения под контролем', parts: [
            { t: 'say', text: 'Точка пересечения — это решение', keep: true },
            { t: 'custom', label: 'Решения', render: (done) => <Solutions onDone={done} /> },
        ],
    },
    {
        title: 'Считаем пересечения', next: 'Пересечения — это решения', parts: [
            { t: 'say', text: 'Уберём $x$: прямая $y = a$ лежит ровно', keep: true },
            { t: 'say', text: 'А на пути у неё парабола', keep: true },
            game('Ползунок и парабола', {
                win: WIN_PAR, range: [-6, 1], step: 1, init: -1, letter: true, scale: true, eq: (c) => <>y = {c}</>, line: (a) => ({ k: 0, b: a }),
                curves: [{ f: parab }], dots: parabHits,
                info: (a) => `Точек пересечения: ${parabHits(a).length}`,
                goals: [
                    { text: 'Сделай 0 точек пересечения', ok: (a) => parabHits(a).length === 0, note: 'Прямая под параболой' },
                    { text: 'Сделай 1 точку пересечения', ok: (a) => parabHits(a).length === 1, note: 'Прямая коснулась дна параболы' },
                    { text: 'Сделай 2 точки пересечения', ok: (a) => parabHits(a).length === 2, note: 'Прямая режет параболу дважды' },
                ],
            }),
            { t: 'custom', label: 'Решения', render: (done) => <Roots onDone={done} /> },
            { t: 'ack', label: 'Понял, точки — это решения' },
            choice([
                { prompt: 'sol-5', view: <div className="w-full flex flex-col items-center gap-2"><div>Сколько <HandUnderline c={PARAM}>решений</HandUnderline> при a = −5?</div><Pic a={-5} /></div>, options: ['0', '1', '2'], correct: '0', hint: 'Есть ли хоть одна точка, где прямая и парабола встретились?', row: true },
                { prompt: 'sol-4', view: <div className="w-full flex flex-col items-center gap-2"><div>Сколько <HandUnderline c={PARAM}>решений</HandUnderline> при a = −4?</div><Pic a={-4} /></div>, options: ['0', '1', '2'], correct: '1', hint: 'Прямая касается самого дна', row: true },
            ]),
        ],
    },
]

export const PARAM_SLIDE: SceneLesson = {
    question: 'Двигаем прямую',
    mascot: 'Двигаем параметр по шкале',
    last: 'Прямые подчиняются',
    scenes: SLIDE_SCENES,
    trials: [
        { tag: 'Ось y', text: 'Это $y = x + a$. Чему равно $a$?', figure: <Line k={1} b={2} />, options: ['$2$', '$-2$', '$0$'], answer: '$2$', hint: 'Где прямая режет ось y?' },
        { tag: 'Ось y', text: 'Это $y = x + a$. Чему равно $a$?', figure: <Line k={1} b={-3} />, options: ['$-3$', '$3$', '$0$'], answer: '$-3$', hint: 'Ниже оси x число с минусом' },
        { tag: 'Касание', text: 'При каком $a$ прямая $y = a$ касается параболы?', figure: <Pic />, options: ['$-4$', '$1$', '$-3$'], answer: '$-4$', hint: 'Найди высоту самого дна' },
        { tag: 'Решения', text: 'Сколько решений на этой картинке?', figure: <Pic a={-3} />, options: ['0', '1', '2'], answer: '2', hint: 'Посчитай точки пересечения' },
        { tag: 'Решения', text: 'Сколько решений на этой картинке?', figure: <Pic a={-6} />, options: ['0', '1', '2'], answer: '0', hint: 'Встречаются ли прямая и парабола?' },
        { tag: 'Наклон', text: 'Это $y = 2x + a$. Чему равно $a$?', figure: <Line k={2} b={-2} />, options: ['$-2$', '$2$', '$1$'], answer: '$-2$', hint: 'Где прямая режет ось y?' },
        dessert('Что ты сейчас двигаешь?', ['Ползунок к сотке', 'Параметр в нужную сторону', 'Прямую к успеху', 'Мозг к ЕГЭ']),
    ],
}

// ===== Урок 2: крутим =====
const WIN2: ParamGameProps['win'] = { x: [-4, 4], y: [-4, 6] }

const SPIN_SCENES: Scene[] = [
    {
        title: 'Вокруг нуля', next: 'Все прямые через ноль', parts: [
            { t: 'say', text: 'Теперь параметр стоит перед x: $y = ax$', keep: true },
            { t: 'say', text: 'Прямая не едет, а крутится' },
            game('Крутим вокруг нуля', {
                win: WIN2, range: [-3, 3], step: 0.5, init: 1, eq: (c) => <>y = {c}x</>, line: (a) => ({ k: a, b: 0 }), pivot: { x: 0, y: 0 },
                goals: [
                    { text: 'Проведи прямую через жёлтую точку', ok: (a) => a === 2, note: 'Наклон 2: на 1 вправо — на 2 вверх', target: { x: 2, y: 4 } },
                    { text: 'Теперь вниз, через эту точку', ok: (a) => a === -1.5, note: 'Минус: прямая идёт вниз', target: { x: 2, y: -3 } },
                    { text: 'Сделай прямую совсем плоской', ok: (a) => a === 0, note: 'Ноль: она легла на ось x' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = 5x$ и $y = -3x$ проходят через $(0;\\,0)$', 'Все такие прямые — пучок', 'Крутится вокруг точки $(0;\\,0)$'] },
            { t: 'ack', label: 'Понял, пучок вокруг нуля' },
        ],
    },
    {
        title: 'Вокруг другой точки', next: 'Вокруг точки (0; 2)', parts: [
            { t: 'say', text: 'Добавим 2: $y = ax + 2$', keep: true },
            { t: 'say', text: 'Белая точка — центр, где прямые встречаются' },
            game('Крутим вокруг (0; 2)', {
                win: WIN2, range: [-3, 3], step: 0.5, init: 1, eq: (c) => <>y = {c}x + 2</>, line: (a) => ({ k: a, b: 2 }), pivot: { x: 0, y: 2 },
                goals: [
                    { text: 'Проведи прямую через жёлтую точку', ok: (a) => a === 2, note: '2 · 2 + 2 = 6: попал', target: { x: 2, y: 6 } },
                    { text: 'А теперь через эту', ok: (a) => a === -0.5, note: 'Влево и вверх, наклон минус', target: { x: -2, y: 3 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = 5x + 2$ проходит через $(0;\\,2)$', '$y = 5x - 2$ проходит через $(0;\\,-2)$', 'Число в конце — высота центра'] },
            { t: 'ack', label: 'Понял, центр на оси y' },
            choice([
                { prompt: 'Вокруг какой точки крутится $y = ax - 3$?', options: ['$(0;\\,-3)$', '$(0;\\,3)$', '$(-3;\\,0)$', '$(3;\\,0)$'], correct: '$(0;\\,-3)$', hint: 'Число в конце — высота: минус три значит ниже нуля', compact: true },
            ]),
        ],
    },
    {
        title: 'Скобка сдвигает центр', next: 'Скобка — центр на оси x', parts: [
            { t: 'say', text: 'Теперь скобка: $y = a(x - 2)$', keep: true },
            { t: 'say', text: 'Прямая при $x = 2$ всегда на нуле' },
            game('Крутим вокруг (2; 0)', {
                win: WIN2, range: [-3, 3], step: 0.5, init: 1, eq: (c) => <>y = {c}(x − 2)</>, line: (a) => ({ k: a, b: -2 * a }), pivot: { x: 2, y: 0 },
                goals: [
                    { text: 'Проведи прямую через жёлтую точку', ok: (a) => a === 2, note: '2 · (0 − 2) = −4: попал', target: { x: 0, y: -4 } },
                    { text: 'А теперь через эту', ok: (a) => a === 1.5, note: '1,5 · (4 − 2) = 3', target: { x: 4, y: 3 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Скобку приравняй к нулю: $x - 2 = 0$, значит $x = 2$', 'Для $y = 5(x + 2)$: $x + 2 = 0$, значит $x = -2$', 'Центр лежит на оси x: $(2;\\,0)$ и $(-2;\\,0)$'] },
            { t: 'ack', label: 'Понял, скобку приравниваю к нулю' },
            choice([
                { prompt: 'Центр пучка $y = a(x + 3)$?', options: ['$(-3;\\,0)$', '$(3;\\,0)$', '$(0;\\,3)$', '$(0;\\,-3)$'], correct: '$(-3;\\,0)$', hint: 'Приравняй скобку к нулю: x + 3 = 0, значит x = −3', compact: true },
            ]),
        ],
    },
    {
        title: 'Центр в любой точке', next: 'Скобка и добавка', parts: [
            { t: 'say', text: 'Соберём всё: $y = a(x + 2) + 2$', keep: true },
            { t: 'say', text: 'Скобка — влево на 2, добавка — вверх на 2' },
            game('Крутим вокруг (−2; 2)', {
                win: { x: [-5, 3], y: [-3, 7] }, range: [-3, 3], step: 0.5, init: 1, eq: (c) => <>y = {c}(x + 2) + 2</>, line: (a) => ({ k: a, b: 2 * a + 2 }), pivot: { x: -2, y: 2 },
                goals: [
                    { text: 'Проведи прямую через жёлтую точку', ok: (a) => a === 2, note: '2 · (0 + 2) + 2 = 6', target: { x: 0, y: 6 } },
                    { text: 'А теперь вниз, через эту', ok: (a) => a === -0.5, note: '−0,5 · (2 + 2) + 2 = 0', target: { x: 2, y: 0 } },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$y = 5(x + 2) + 2$', 'В скобке по иксу: $x + 2 = 0$, значит $x = -2$', 'Вне скобки по игреку: высота $2$. Центр $(-2;\\,2)$'] },
            { t: 'ack', label: 'Понял, центр — это (−2; 2)' },
            choice([
                { prompt: 'Центр $y = a(x - 1) + 3$?', options: ['$(1;\\,3)$', '$(-1;\\,3)$', '$(1;\\,-3)$', '$(3;\\,1)$'], correct: '$(1;\\,3)$', hint: 'Скобка x − 1 = 0 даёт x = 1, добавка 3 — высота', compact: true },
                { prompt: 'Центр $y = a(x - 3) - 2$?', options: ['$(3;\\,-2)$', '$(-3;\\,-2)$', '$(3;\\,2)$', '$(-2;\\,3)$'], correct: '$(3;\\,-2)$', hint: 'В скобке x − 3 = 0, значит x = 3; вне скобки −2 — высота', compact: true },
            ]),
        ],
    },
]

export const PARAM_SPIN: SceneLesson = {
    question: 'Крутим прямую',
    mascot: 'Пучок прямых вокруг точки',
    last: 'Пучок покорён',
    scenes: SPIN_SCENES,
    trials: [
        { tag: 'Центр', text: 'Вокруг какой точки крутится $y = ax$?', options: ['$(0;\\,0)$', '$(1;\\,0)$', '$(0;\\,1)$', '$(1;\\,1)$'], answer: '$(0;\\,0)$', hint: 'При $x = 0$ получается $y = 0$ при любом a' },
        { tag: 'Центр', text: 'Вокруг какой точки крутится $y = ax + 7$?', options: ['$(0;\\,7)$', '$(7;\\,0)$', '$(0;\\,-7)$', '$(-7;\\,0)$'], answer: '$(0;\\,7)$', hint: 'При $x = 0$ остаётся 7' },
        { tag: 'Центр', text: 'Вокруг какой точки крутится $y = a(x - 5)$?', options: ['$(5;\\,0)$', '$(-5;\\,0)$', '$(0;\\,5)$', '$(0;\\,-5)$'], answer: '$(5;\\,0)$', hint: 'Скобка равна нулю при x = 5' },
        { tag: 'Центр', text: 'Вокруг какой точки крутится $y = a(x + 1) + 4$?', options: ['$(-1;\\,4)$', '$(1;\\,4)$', '$(-1;\\,-4)$', '$(4;\\,-1)$'], answer: '$(-1;\\,4)$', hint: 'Скобка даёт x = −1, добавка — высота 4' },
        { tag: 'Значение', text: 'Прямая $y = ax$ проходит через $(1;\\,3)$. Чему равно $a$?', options: ['$3$', '$1$', '$\\tfrac13$', '$-3$'], answer: '$3$', hint: 'Подставь x = 1 и y = 3: получится 3 = a' },
        { tag: 'Подвох', text: 'У $y = ax + 3$ параметр стал нулём. Что за прямая?', options: ['Горизонталь $y = 3$', 'Ось x', 'Ось y', 'Вертикаль $x = 3$'], answer: 'Горизонталь $y = 3$', hint: 'Если a равно 0, слагаемое с x исчезает и остаётся $y = 3$' },
        dessert('Вокруг чего ты крутишься сегодня?', ['Вокруг точки (0; 0) и 100 баллов', 'Вокруг чая, но продуктивно', 'Вокруг ЕГЭ с улыбкой', 'Вокруг параметра, как в космосе']),
    ],
}
