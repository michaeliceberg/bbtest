'use client'

// Параметр, часть 16: модуль как база (видео 5:43 и 5:59).
// Урок «Уравнения с модулем»: |x| = c и |x − 3| = x/2 + c — считаем корни ползунком.
// Урок «Неравенства с модулем»: |x| < 3 — отрезок, |x| > 3 — два луча; |x| < −3 пусто, |x| > −2 любой x.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { PARAM, ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)
const fmt = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−')

// ===== Уравнения =====
const WIN1: ParamGameProps['win'] = { x: [-7, 7], y: [-3, 7] }
const WIN2: ParamGameProps['win'] = { x: [-4, 10], y: [-4, 10] }
const eqRoots2 = (c: number) => (c > -1.5 ? [2 * (3 - c) / 3, 6 + 2 * c] : c === -1.5 ? [3] : [])

const EQ_SCENES: Scene[] = [
    {
        title: 'Модуль: расстояние от нуля', next: 'Сколько точек на расстоянии c', parts: [
            { t: 'say', text: '$|x|$ — расстояние от нуля до $x$', keep: true },
            game('Модуль равен числу', {
                win: WIN1, range: [-2, 5], step: 1, init: 5, eq: (c, a) => sgn(a, (v) => <>|x| = {v}</>, (v) => <>|x| = −{v}</>),
                line: (a) => ({ k: 0, b: a }), curves: [{ f: Math.abs }], dots: (a) => (a > 0 ? [{ x: -a, y: a }, { x: a, y: a }] : a === 0 ? [{ x: 0, y: 0 }] : []),
                info: (a) => (a > 0 ? 'Два корня: плюс и минус' : a === 0 ? 'Один корень: нуль' : 'Корней нет'),
                goals: [
                    { text: 'Поймай два корня', ok: (a) => a > 0, note: '|x| = 5: x = 5 или x = −5' },
                    { text: 'Поймай ровно один корень', ok: (a) => a === 0, note: '|x| = 0: только нуль' },
                    { text: 'Поймай «корней нет»', ok: (a) => a < 0, note: '|x| = −5: расстояние не бывает отрицательным' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$|x| = 5$ даёт $x = 5$ и $x = -5$', '$|x| = 0$ даёт один корень', '$|x| = -5$ — корней нет'] },
            { t: 'ack', label: 'Понял, модуль не бывает отрицательным' },
            choice([
                { prompt: 'Сколько корней у $|2x + 1| = 3$?', options: ['2', '1', '0', '3'], correct: '2', hint: '2x + 1 = 3 или 2x + 1 = −3', compact: true },
            ]),
        ],
    },
    {
        title: 'Модуль и прямая', next: 'Уголок режет прямую дважды, раз или ни разу', parts: [
            { t: 'say', text: 'У $|x - 3| = \\tfrac{x}{2} + c$: прямая и уголок', keep: true },
            game('Уголок и прямая', {
                win: WIN2, range: [-4, 4], step: 0.5, init: 4, eq: (c, a) => <>|x − 3| = x/2 {a >= 0 ? '+' : '−'} {fmt(Math.abs(a))}</>,
                line: (a) => ({ k: 0.5, b: a }), curves: [{ f: (x) => Math.abs(x - 3) }], dots: (a) => eqRoots2(a).map((x) => ({ x, y: Math.abs(x - 3) })),
                info: (a) => `Корней: ${eqRoots2(a).length}`,
                goals: [
                    { text: 'Поймай два корня', ok: (a) => eqRoots2(a).length === 2, note: 'Прямая режет обе стороны уголка' },
                    { text: 'Поймай прямую на вершине уголка', ok: (a) => a === -1.5, note: 'Один корень x = 3: вершина уголка' },
                    { text: 'Убери корни совсем', ok: (a) => eqRoots2(a).length === 0, note: 'Прямая ниже вершины' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Модуль раскрываем двумя способами', 'Каждый даёт свой корень, если он подходит', 'Подходит — значит попадает на свою сторону уголка'] },
            { t: 'ack', label: 'Понял, два раскрытия — до двух корней' },
        ],
    },
]

export const MOD_EQUATIONS: SceneLesson = {
    question: 'Уравнения с модулем',
    mascot: 'Модуль — расстояние от нуля',
    last: 'Модуль укрощён',
    scenes: EQ_SCENES,
    trials: [
        { tag: 'Модуль', text: 'Что такое $|x|$?', options: ['Расстояние от нуля', 'Квадрат x', 'Минус x', 'Половина x'], answer: 'Расстояние от нуля', hint: 'Расстояние не бывает отрицательным' },
        { tag: 'Корни', text: 'Корни $|x| = 5$?', options: ['$5$ и $-5$', 'Только $5$', 'Только $-5$', 'Нет корней'], answer: '$5$ и $-5$', hint: 'Два числа на расстоянии 5 от нуля' },
        { tag: 'Корни', text: 'Сколько корней у $|x| = -5$?', options: ['0', '1', '2', '5'], answer: '0', hint: 'Расстояние не отрицательное' },
        { tag: 'Корни', text: 'Корни $|2x + 1| = 3$?', options: ['$1$ и $-2$', '$1$ и $2$', '$-1$ и $2$', '$3$ и $-3$'], answer: '$1$ и $-2$', hint: '2x + 1 = 3 или 2x + 1 = −3' },
        { tag: 'Раскрытие', text: 'Как раскрыть $|x - 3|$ при $x \\geq 3$?', options: ['$x - 3$', '$3 - x$', '$x + 3$', '$-x - 3$'], answer: '$x - 3$', hint: 'Внутри не меньше нуля: модуль ничего не меняет' },
        { tag: 'Раскрытие', text: 'Как раскрыть $|x - 3|$ при $x < 3$?', options: ['$3 - x$', '$x - 3$', '$x + 3$', '$-x - 3$'], answer: '$3 - x$', hint: 'Внутри отрицательное: меняем знак' },
        { tag: 'Проверка', text: 'Корень $|x - 3| = 2x + 1$ при $x < 3$ равен $\\tfrac23$. Подходит?', options: ['Да, $\\tfrac23 < 3$', 'Нет', 'Только при x = 3', 'Не знаю, плачу'], answer: 'Да, $\\tfrac23 < 3$', hint: 'Корень надо проверить: попал ли он в свою часть' },
        dessert('Сколько у тебя сегодня модулей?', ['Один, зато мощный', 'Два, и оба в плюсе', 'Ни одного, мне всё равно', 'Модуль хорошего настроения']),
    ],
}

// ===== Неравенства =====
const WIN3: ParamGameProps['win'] = { x: [-7, 7], y: [-2, 7] }
const segments = (p: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => {
    const y = Y(0)
    const w = { stroke: PARAM, strokeWidth: 7, strokeLinecap: 'round' as const }
    return p < 0
        ? <line x1={X(-3)} x2={X(3)} y1={y} y2={y} {...w} />
        : <g><line x1={X(-7)} x2={X(-3)} y1={y} y2={y} {...w} /><line x1={X(3)} x2={X(7)} y1={y} y2={y} {...w} /></g>
}

const INEQ_SCENES: Scene[] = [
    {
        title: 'Отрезок или два луча', next: 'Меньше — между, больше — снаружи', parts: [
            { t: 'say', text: '$|x| < 3$ — ближе трёх к нулю', keep: true },
            game('Знак у модуля', {
                win: WIN3, range: [-1, 1], step: 2, init: 1, eq: (c, a) => <>|x| <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: '#10181C' }}>{a < 0 ? '<' : '>'}</span> 3</>,
                line: () => ({ k: 0, b: 3 }), curves: [{ f: Math.abs }], extra: segments,
                goals: [
                    { text: 'Закрась точки, которые ближе трёх к нулю', ok: (a) => a < 0, note: '|x| < 3: отрезок от −3 до 3' },
                    { text: 'Закрась точки, которые дальше трёх', ok: (a) => a > 0, note: '|x| > 3: два луча наружу' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$|x| < 3$: $-3 < x < 3$', '$|x| > 3$: $x < -3$ или $x > 3$', 'Меньше — отрезок, больше — снаружи'] },
            { t: 'ack', label: 'Понял, меньше — между, больше — снаружи' },
            choice([
                { prompt: 'Сколько решений у $|x| < -3$?', options: ['Нет решений', 'Любой x', 'Один', 'Два'], correct: 'Нет решений', hint: 'Расстояние меньше отрицательного не бывает', compact: true },
                { prompt: 'Что значит $|x| > -2$?', options: ['Любой x подходит', 'Нет решений', 'x больше 2', 'Только нуль'], correct: 'Любой x подходит', hint: 'Модуль всегда не меньше нуля, а нуль больше −2', compact: true },
                { prompt: 'Решение $|x| < 5$?', options: ['$-5 < x < 5$', '$x < -5$ или $x > 5$', '$x < 5$', '$x > -5$'], correct: '$-5 < x < 5$', hint: 'Меньше — между', compact: true },
            ]),
        ],
    },
]

export const MOD_INEQUALITIES: SceneLesson = {
    question: 'Неравенства с модулем',
    mascot: 'Отрезок или два луча',
    last: 'Неравенства с модулем решены',
    scenes: INEQ_SCENES,
    trials: [
        { tag: 'Меньше', text: 'Решение $|x| < 3$?', options: ['$-3 < x < 3$', '$x < -3$ или $x > 3$', '$x < 3$', '$x > -3$'], answer: '$-3 < x < 3$', hint: 'Меньше — между' },
        { tag: 'Больше', text: 'Решение $|x| > 2$?', options: ['$x < -2$ или $x > 2$', '$-2 < x < 2$', '$x > 2$', '$x < 2$'], answer: '$x < -2$ или $x > 2$', hint: 'Больше — снаружи' },
        { tag: 'Пусто', text: 'Решения $|x| < -3$?', options: ['Нет', 'Любой x', '$x < 3$', '$x > -3$'], answer: 'Нет', hint: 'Модуль не бывает меньше отрицательного' },
        { tag: 'Любой', text: 'Решения $|x| > -2$?', options: ['Любой x', 'Нет', 'Только нуль', '$x > 2$'], answer: 'Любой x', hint: 'Модуль не меньше нуля' },
        { tag: 'Нуль', text: 'Подходит ли $x = 0$ для $|x| < 3$?', options: ['Да', 'Нет', 'Только при x = 3', 'Только справа'], answer: 'Да', hint: '0 < 3 верно' },
        { tag: 'Края', text: 'Входят ли $\\pm 3$ в $|x| < 3$?', options: ['Нет, строгий знак', 'Да', 'Только 3', 'Только −3'], answer: 'Нет, строгий знак', hint: 'Строгое неравенство края не берёт' },
        { tag: 'Края', text: 'Решение $|x| \\leq 3$?', options: ['$-3 \\leq x \\leq 3$', '$-3 < x < 3$', '$x \\leq 3$', '$x \\geq -3$'], answer: '$-3 \\leq x \\leq 3$', hint: 'Нестрогий знак берёт края' },
        dessert('Где у тебя сегодня граница?', ['Между сном и дедлайном', 'Между мемами и ЕГЭ', 'Между кофе и вторым кофе', 'Снаружи отрезка, и мне хорошо']),
    ],
}
