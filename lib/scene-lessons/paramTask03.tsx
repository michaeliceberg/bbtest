'use client'

// ЕГЭ 18, задача 3: (xy² − 3xy − 3y + 9)·√(3 − x) = 0, y = ax, ровно три решения. Ответ: (1/3; 1] ∪ {3}.
// Скобка раскладывается: (y − 3)(xy − 3) → луч y = 3, гипербола y = 3/x (обе левее x = 3) и вертикаль x = 3. Крутим прямую через (0; 0).

import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { bounce, DARK } from '@/components/geometry/plot-kit'
import { distinct, lesson, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, fnC, hitDots, line, lineC, look, mvLine, PC, pdeck, vertC, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-6, 6], y: [-6, 13] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$(xy^2-3xy-3y+9)\\sqrt{3-x}=0,$}}\n{{e2|$y=ax$}}\nимеет {{cnt|ровно три различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS, only: true }
const RAY = lineC('ray', 0, 3, -6, 3, { c: PC.teal }), HL = fnC('hl', (x) => 3 / x, -6, -0.5, { c: PC.sky }), HR = fnC('hr', (x) => 3 / x, 0.5, 3, { c: PC.sky })
const VL = vertC('vl', 3, -6, 13, { c: PC.orange })
const P: PDot = { id: 'P', x: 1, y: 3, name: 'P', dx: -8, dy: -14 }, Q: PDot = { id: 'Q', x: 3, y: 3, name: 'Q', dx: 12, dy: -10 }, R: PDot = { id: 'R', x: 3, y: 1, name: 'R', dx: 12, dy: 8 }
const E = 1e-9

const pts = (a: number): PP[] => {
    const r: PP[] = [[3, 3 * a]]
    if (Math.abs(a) > E && 3 / a <= 3 + E) r.push([3 / a, 3])
    if (a > E) { const s = Math.sqrt(3 / a); for (const x of [-s, s]) if (x <= 3 + E) r.push([x, 3 / x]) }
    return distinct(r)
}
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(a, 0, WIN), dots: [P, Q, R, ...hitDots(pts(a), mark)] })

// Число-фиолетовый маркер с дробями вида n/3
const label = (a: number) => {
    const t = Math.round(a * 3)
    if (Math.abs(a * 3 - t) < 1e-6 && t % 3 !== 0) return `${t < 0 ? '−' : ''}${Math.abs(t)}/3`
    return String(Math.round(a * 1000) / 1000).replace('-', '−').replace('.', ',')
}
const Chip = ({ a }: { a: number }) => (
    <motion.span key={label(a)} className="inline-block rounded-[3px] px-[8px]" style={{ background: PC.param, color: DARK }} initial={{ scale: 1.5 }} animate={{ scale: 1 }} transition={bounce}>{label(a)}</motion.span>
)

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: { win: WIN }, next: 'Погнали раскладывать',
        beats: {
            e1: [{ ask: { round: askRound('Произведение равно нулю.\nЗначит,', ['один из множителей равен 0', 'оба множителя равны 1', 'надо раскрыть скобки', 'x равен 0'], 'Если a · b = 0, то a = 0 или b = 0') }, wait: 300 },
                { ask: { round: askRound('Под корнем $3-x$ не меньше нуля. Значит,', ['$x\\le 3$', '$x\\ge 3$', '$x<3$', '$x=3$'], 'Перенеси x вправо: 3 ≥ x') } }],
            e2: [{ patch: { mv: mvLine(1, 0, WIN) }, wait: 1200 },
                { ask: { round: askRound('Прямая $y=ax$ при любом $a$ проходит через точку', ['(0; 0)', '(1; 0)', '(0; 1)', '(1; 1)'], 'При $x=0$ получаем $y=0$') } }],
            cnt: [{ ask: { round: askRound('Три решения системы — это', ['три общие точки графиков', 'три значения параметра', 'три оси координат', 'три параболы'], 'Решение — пара (x; y), общая для обоих уравнений') } }],
        },
    }),
    {
        title: 'Раскладываем скобку', next: 'Вижу три линии', parts: [
            pdeck({ win: WIN, cf: ['e1'] }, [
                line('Скобку разложим группировкой', 1300),
                look('$xy^2-3xy-3y+9=$', ['$(y-3)(xy-3)$', '$(y-3)(xy+3)$', '$(y+3)(xy-3)$', '$(y-3)(x-3)$'], 'Первые два слагаемых: $xy(y-3)$, остальные: $-3(y-3)$'),
                look('Первая скобка: $y-3=0$.\nЭто', ['горизонтальная прямая $y=3$', 'вертикальная прямая', 'парабола', 'окружность'], 'Все точки с одной высотой 3', { curves: [RAY] }),
                look('Вторая скобка: $xy-3=0$. Выразим $y$:', ['$y=\\dfrac3x$', '$y=3x$', '$y=\\dfrac x3$', '$y=x-3$'], 'Раздели обе части на $x$', { curves: [RAY, HL, HR] }),
                look('График $y=\\dfrac3x$ — гипербола. Её ветви в четвертях', ['I и III', 'II и IV', 'I и II', 'III и IV'], 'Знаменатель и числитель одного знака: $x$ и $y$ плюс или оба минус'),
                look('Корень равен нулю при $x=$', ['3', '0', '−3', '9'], '$\\sqrt{3-x}=0$ при $3-x=0$', { curves: [RAY, HL, HR, VL] }),
                line('При $x=3$ уравнение верно для любого $y$: вся вертикаль подходит', 2000),
                line('Правее $x=3$ корня нет: там ничего не рисуем', 1800),
                ack('Понял, подходят луч, гипербола и вертикаль'),
            ], 400, COND),
        ],
    },
    {
        title: 'Важные точки', next: 'Вижу точки P, Q, R', parts: [
            pdeck({ win: WIN, cf: ['e1'], curves: [RAY, HL, HR, VL] }, [
                line('Линии пересекаются друг с другом в трёх точках', 1500),
                look('Луч $y=3$ и гипербола $y=\\dfrac3x$ при $3=\\dfrac3x$ встречаются в $x=$', ['1', '3', '9', '0'], 'Из $3x=3$', { dots: [P] }),
                look('Луч $y=3$ и вертикаль $x=3$ встречаются в точке', ['$(3;\\,3)$', '$(3;\\,0)$', '$(0;\\,3)$', '$(1;\\,3)$'], 'Высота 3 и $x=3$', { dots: [P, Q] }),
                look('Гипербола $y=\\dfrac3x$ при $x=3$: $y=$', ['1', '3', '9', '0'], '$3:3$', { dots: [P, Q, R] }),
                ack('Понял, P(1; 3), Q(3; 3), R(3; 1)'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e2', 'cnt'], cond: { text: TEXT, colors: COLORS },
        base: { win: WIN, curves: [RAY, HL, HR, VL], dots: [P, Q, R] }, at, hits: (a) => pts(a).length, target: 3,
        slide: { range: [-3, 4], step: 1 / 3, init: -3, eq: (a) => <>y = <Chip a={a} />·x</>, counts: [3, 4, 2] },
        keyIntro: 'Число точек меняется, когда прямая проходит через P, Q или R',
        keys: [
            { a: 1 / 3, prompt: 'Через $R(3;\\,1)$: $1=a\\cdot3$, значит $a=$', options: ['$\\tfrac13$', '3', '$\\tfrac19$', '1'], hint: 'Раздели 1 на 3' },
            { a: 1, prompt: 'Через $Q(3;\\,3)$: $3=a\\cdot3$, значит $a=$', options: ['1', '3', '$\\tfrac13$', '9'], hint: 'Раздели 3 на 3' },
            { a: 3, prompt: 'Через $P(1;\\,3)$: $3=a\\cdot1$, значит $a=$', options: ['3', '1', '$\\tfrac13$', '9'], hint: 'Подставь $x=1$, $y=3$' },
        ],
        checks: [{ a: 1 / 3, tex: '\\tfrac13' }, { a: 2 / 3, tex: '\\tfrac23' }, 1, 2, 3, 4],
        answer: { options: ['$(\\tfrac13;\\,1]\\cup\\{3\\}$', '$(\\tfrac13;\\,1)\\cup\\{3\\}$', '$[\\tfrac13;\\,1]\\cup\\{3\\}$', '$(\\tfrac13;\\,3]$'], hint: 'Три точки при $\\frac13<a\\le1$ и ещё при $a=3$ (там две точки сливаются)' },
    }),
]
export const P18_03 = lesson('ЕГЭ 18: система с корнем и гиперболой', 'Крутим прямую вокруг начала координат', S, 'Прямая крутится. А ты?', ['Нашёл ровно три точки', 'Верчусь вокруг нуля, но к баллам', 'Три решения, четыре причины радоваться', 'Гипербола осталась, паника ушла'])
