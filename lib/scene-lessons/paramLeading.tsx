'use client'

// Параметр, часть 14 (ЕГЭ №18): параметр в старшем коэффициенте.
// (2a + 3)x² − 2ax + a − 2 = 0, «ровно два решения»: при a = −3/2 уравнение линейное (один корень),
// иначе D = −4a² + 4a + 24 > 0, a ∈ (−2; 3). Ответ: (−2; −3/2) ∪ (−3/2; 3).

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const fmt = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−')

const WIN: ParamGameProps['win'] = { x: [-6, 6], y: [-12, 12] }
const f = (a: number) => (x: number) => (2 * a + 3) * x * x - 2 * a * x + a - 2
const roots = (a: number): number[] => {
    const k = 2 * a + 3
    if (k === 0) return [7 / 6]
    const d = 4 * a * a - 4 * k * (a - 2)
    if (d < 0) return []
    if (d === 0) return [a / k]
    return [(2 * a - Math.sqrt(d)) / (2 * k), (2 * a + Math.sqrt(d)) / (2 * k)]
}

const SCENES: Scene[] = [
    {
        title: 'Старший коэффициент может обнулиться', next: 'Сначала смотрим на число при x²', parts: [
            { t: 'say', text: 'Найти $a$, при которых ровно два решения', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: '(2a + 3)x^2 - 2ax + a - 2 = 0' },
            { t: 'say', text: 'При $a = -\\tfrac32$ число при $x^2$ становится нулём' },
            game('Парабола и прямая', {
                win: WIN, range: [-3, 4], step: 0.5, init: 4, eq: (c, a) => <>a = {fmt(a)}</>,
                curves: (a) => [{ f: f(a) }], dots: (a) => roots(a).map((x) => ({ x, y: 0 })), info: (a) => (a === -1.5 ? 'Парабола стала прямой: один корень' : `Корней: ${roots(a).length}`),
                goals: [
                    { text: 'Сделай ровно два корня', ok: (a) => a !== -1.5 && roots(a).length === 2, note: 'Парабола режет ось дважды' },
                    { text: 'Найди a, где парабола превращается в прямую', ok: (a) => a === -1.5, note: 'a = −1,5: 3x − 3,5 = 0, один корень x = 7/6' },
                    { text: 'Убери корни совсем', ok: (a) => roots(a).length === 0, note: 'Дискриминант отрицательный' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Если при $x^2$ стоит параметр — сначала проверь, не нуль ли он', 'При $a = -\\tfrac32$ уравнение линейное: один корень', 'Нам нужно два — значит $a = -\\tfrac32$ не подходит'] },
            { t: 'ack', label: 'Понял, сначала проверяю старший коэффициент' },
            { t: 'say', text: 'Дальше $a \\neq -\\tfrac32$: уравнение квадратное' },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: 'D = -4a^2 + 4a + 24 > 0 \;\\Rightarrow\; a^2 - a - 6 < 0' },
            { t: 'say', text: 'Корни $a^2 - a - 6$: числа $-2$ и $3$' },
            choice([
                { prompt: 'Парабола ветвями вверх, нужно «меньше нуля». Где?', options: ['Между корнями', 'Левее корней', 'Правее корней', 'Только в нуле'], correct: 'Между корнями', hint: 'Ветви вверх: минус только между корнями', compact: true },
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$-2 < a < 3$', 'Выбросили $a = -\\tfrac32$', 'Ответ: $(-2;\\,-\\tfrac32) \\cup (-\\tfrac32;\\,3)$'] },
            { t: 'ack', label: 'Понял, из отрезка выкинули одну точку' },
        ],
    },
]

export const PARAM_LEADING: SceneLesson = {
    question: 'Параметр при x²',
    mascot: 'Проверь старший коэффициент',
    last: 'Старший коэффициент проверен',
    scenes: SCENES,
    trials: [
        { tag: 'Первый шаг', text: 'Что проверяем первым в $(2a + 3)x^2 - 2ax + a - 2 = 0$?', options: ['Не нуль ли $2a + 3$', 'Дискриминант', 'Чётность', 'Вершину'], answer: 'Не нуль ли $2a + 3$', hint: 'При нуле уравнение перестаёт быть квадратным' },
        { tag: 'Особое a', text: 'При каком $a$ коэффициент при $x^2$ нуль?', options: ['$-\\tfrac32$', '$\\tfrac32$', '$-3$', '$3$'], answer: '$-\\tfrac32$', hint: '2a + 3 = 0' },
        { tag: 'Линейное', text: 'Сколько корней у линейного уравнения $3x - \\tfrac72 = 0$?', options: ['1', '2', '0', '3'], answer: '1', hint: 'Линейное: один корень' },
        { tag: 'Дискриминант', text: 'Для двух корней нужно $D$…', options: ['Больше нуля', 'Равен нулю', 'Меньше нуля', 'Любой'], answer: 'Больше нуля', hint: 'Положительный D — два корня' },
        { tag: 'Неравенство', text: 'Решение $a^2 - a - 6 < 0$?', options: ['$-2 < a < 3$', '$a < -2$ или $a > 3$', '$a < 3$', '$a > -2$'], answer: '$-2 < a < 3$', hint: 'Между корнями −2 и 3' },
        { tag: 'Выкинуть', text: 'Какую точку выкидываем из интервала?', options: ['$a = -\\tfrac32$', '$a = 0$', '$a = 3$', '$a = -2$'], answer: '$a = -\\tfrac32$', hint: 'Там уравнение линейное, корень один' },
        { tag: 'Ответ', text: 'Ровно два решения при…', options: ['$a \\in (-2;\\,-\\tfrac32) \\cup (-\\tfrac32;\\,3)$', '$a \\in (-2;\\,3)$', '$a \\in [-2;\\,3]$', '$a = -\\tfrac32$'], answer: '$a \\in (-2;\\,-\\tfrac32) \\cup (-\\tfrac32;\\,3)$', hint: 'Интервал минус одна точка' },
        dessert('Что у тебя сегодня обнулилось?', ['Дедлайн, и я свободен', 'Лень, как и положено', 'Тревога перед ЕГЭ', 'Мой старший коэффициент, а я в порядке']),
    ],
}
