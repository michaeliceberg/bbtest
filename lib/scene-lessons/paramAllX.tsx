'use client'

// Параметр, часть 15 (ЕГЭ №18): неравенство при всех x (видео 4:44).
// x² − 2(a + 1)x + 9a − 5 > 0 при всех x ⇔ парабола ветвями вверх целиком над осью ⇔ D < 0 ⇔ 1 < a < 6.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-4, 12], y: [-10, 30] }
const f = (a: number) => (x: number) => x * x - 2 * (a + 1) * x + 9 * a - 5
const disc = (a: number) => 4 * (a - 1) * (a - 6)
const above = (a: number) => disc(a) < 0
const roots = (a: number) => {
    const d = disc(a)
    if (d < 0) return []
    const m = a + 1, s = Math.sqrt(d) / 2
    return d === 0 ? [m] : [m - s, m + s]
}

const SCENES: Scene[] = [
    {
        title: 'Парабола целиком над осью', next: 'Ищем, когда парабола не касается оси', parts: [
            { t: 'say', text: 'Неравенство должно быть верным при всех $x$', keep: true },
            { t: 'card', title: 'НЕРАВЕНСТВО', tex: 'x^2 - 2(a + 1)x + 9a - 5 > 0' },
            { t: 'say', text: 'Ветви вверх: значит, вся парабола выше оси $x$' },
            game('Парабола над осью', {
                win: WIN, range: [0, 7], step: 1, init: 3, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: f(a) }], dots: (a) => roots(a).map((x) => ({ x, y: 0 })), info: (a) => (above(a) ? 'Выше оси везде: подходит' : roots(a).length === 1 ? 'Касается оси: не подходит' : 'Режет ось: не подходит'),
                goals: [
                    { text: 'Подними параболу целиком над осью', ok: above, note: 'Нет общих точек с осью: неравенство верно всегда' },
                    { text: 'Поймай касание оси', ok: (a) => roots(a).length === 1, note: 'В точке касания значение нуль, а «больше нуля» не выполнено' },
                    { text: 'Пусть парабола пересечёт ось', ok: (a) => roots(a).length === 2, note: 'Между корнями парабола ниже нуля: так не годится' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Над осью везде — корней нет', 'Нет корней — дискриминант меньше нуля', 'Касание не подходит: там нуль, а нужно больше нуля'] },
            { t: 'ack', label: 'Понял, нужен дискриминант меньше нуля' },
            { t: 'card', title: 'ДИСКРИМИНАНТ', tex: 'D = 4a^2 - 28a + 24 = 4(a - 1)(a - 6) < 0' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Минус только между корнями', 'Корни: $1$ и $6$', 'Ответ: $1 < a < 6$'] },
            { t: 'ack', label: 'Понял, ответ от единицы до шести' },
            choice([
                { prompt: 'Неравенство «больше или равно нулю» при всех $x$. Касание подходит?', options: ['Да, нуль разрешён', 'Нет', 'Только при a = 0', 'Плачем и пересчитываем'], correct: 'Да, нуль разрешён', hint: 'Знак с чёрточкой пускает нуль: тогда D ≤ 0, и ответ 1 ≤ a ≤ 6', compact: true },
                { prompt: 'Ветви вниз, а нужно «больше нуля» при всех $x$. Бывает?', options: ['Нет, парабола уйдёт вниз', 'Да, всегда', 'Только если D = 0', 'Только в понедельник'], correct: 'Нет, парабола уйдёт вниз', hint: 'Ветви вниз уходят под ось при больших x', compact: true },
            ]),
        ],
    },
]

export const PARAM_ALL_X: SceneLesson = {
    question: 'Неравенство при всех x',
    mascot: 'Парабола целиком над осью',
    last: 'Парабола над осью',
    scenes: SCENES,
    trials: [
        { tag: 'Идея', text: 'Что значит «$f(x) > 0$ при всех $x$», если ветви вверх?', options: ['Парабола целиком над осью', 'Парабола касается оси', 'Парабола режет ось', 'Парабола под осью'], answer: 'Парабола целиком над осью', hint: 'Значения везде положительные' },
        { tag: 'Дискриминант', text: 'Для этого дискриминант…', options: ['$D < 0$', '$D = 0$', '$D > 0$', 'Любой'], answer: '$D < 0$', hint: 'Нет корней — нет общих точек с осью' },
        { tag: 'Касание', text: 'Подходит ли касание оси для «$> 0$»?', options: ['Нет', 'Да', 'Только слева', 'Всегда'], answer: 'Нет', hint: 'В точке касания нуль' },
        { tag: 'Касание', text: 'Подходит ли касание оси для «$\\geq 0$»?', options: ['Да', 'Нет', 'Никогда', 'Только справа'], answer: 'Да', hint: 'Нуль разрешён' },
        { tag: 'Корни D', text: 'Корни $a^2 - 7a + 6 = 0$?', options: ['$1$ и $6$', '$-1$ и $-6$', '$2$ и $3$', '$0$ и $7$'], answer: '$1$ и $6$', hint: '1 + 6 = 7, 1 · 6 = 6' },
        { tag: 'Ответ', text: 'При каких $a$ неравенство верно при всех $x$?', options: ['$1 < a < 6$', '$a < 1$ или $a > 6$', '$1 \\leq a \\leq 6$', '$a > 6$'], answer: '$1 < a < 6$', hint: 'D < 0 между корнями 1 и 6' },
        { tag: 'С чёрточкой', text: 'А если знак «$\\geq$»?', options: ['$1 \\leq a \\leq 6$', '$1 < a < 6$', '$a \\leq 1$', '$a \\geq 6$'], answer: '$1 \\leq a \\leq 6$', hint: 'Теперь D ≤ 0: края входят' },
        dessert('Что у тебя сегодня при всех x?', ['Хорошее настроение при любых x', 'Лень, но стабильная', 'Бодрость, ну почти', 'Сотка, как у лучших']),
    ],
}
