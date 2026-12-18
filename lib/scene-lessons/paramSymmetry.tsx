'use client'

// Параметр, часть 17: инвариантность (симметрия корней), видео 6:40.
// x² + (a + 4)² = |x − 4 − a| + |x + a + 4|, единственный корень.
// Порядок как у лектора: замена x на −x → корни парами → единственный корень только 0 → ищем a при x = 0 → ОБЯЗАТЕЛЬНО проверяем.
// c = a + 4:  x² + c² = |x − c| + |x + c|.  x = 0: c = 0 или |c| = 2, то есть a = −4, −2, −6. Проверка: a = −4 даёт 0 и ±2 (три корня).

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

const WIN: ParamGameProps['win'] = { x: [-5, 5], y: [-6, 12] }
const F = (a: number) => (x: number) => x * x + (a + 4) ** 2 - Math.abs(x - 4 - a) - Math.abs(x + a + 4)
// корни: |x| ≤ |c|: x² = 2|c| − c²;  |x| > |c|: x² − 2|x| + c² = 0
const rootsOf = (a: number): number[] => {
    const c = Math.abs(a + 4)
    const r: number[] = []
    const inner = 2 * c - c * c
    if (inner >= 0 && Math.sqrt(inner) <= c + 1e-9) r.push(Math.sqrt(inner))
    if (c <= 1) for (const s of [1 - Math.sqrt(1 - c * c), 1 + Math.sqrt(1 - c * c)]) if (s > c + 1e-9) r.push(s)
    const u = r.filter((v, i) => r.findIndex((w) => Math.abs(w - v) < 1e-9) === i)
    return u.flatMap((v) => (v === 0 ? [0] : [-v, v]))
}

const SCENES: Scene[] = [
    {
        title: 'Что такое инвариантность', next: 'Заменяем x на −x', parts: [
            { t: 'say', text: 'Заменим $x$ на $-x$ и посмотрим, изменится ли уравнение', keep: true },
            { t: 'card', title: 'УРАВНЕНИЕ', tex: 'x^2 + (a + 4)^2 = |x - 4 - a| + |x + a + 4|' },
            { t: 'say', text: 'Квадрат съедает минус, модуль тоже' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Уравнение не изменилось — это инвариантность', 'Минус съедают квадрат, модуль и косинус', 'Параметр $a$ — просто число, его не трогаем'] },
            { t: 'ack', label: 'Понял, уравнение не меняется' },
            choice([
                { prompt: 'Корень $x = 6$. Какое число точно тоже корень?', options: ['$-6$', '$0$', '$12$', '$\\tfrac16$'], correct: '$-6$', hint: 'Уравнение с x и −x одинаковое', compact: true },
                { prompt: 'Корни идут парами $5$ и $-5$. Бывает единственный корень?', options: ['Только если это 0', 'Только если это 5', 'Никогда', 'Всегда'], correct: 'Только если это 0', hint: 'Нуль — единственное число, у которого пары нет', compact: true },
            ]),
        ],
    },
    {
        title: 'Единственный корень — только нуль', next: 'Подставляем x = 0 и ищем a', parts: [
            { t: 'say', text: 'Единственный корень может быть только $x = 0$', keep: true },
            { t: 'say', text: 'Подставим $x = 0$ и найдём подходящие $a$' },
            { t: 'card', title: 'ПОДСТАВИЛИ 0', tex: '(a + 4)^2 = |{-4} - a| + |a + 4| = 2|a + 4|' },
            { t: 'card', title: 'ВЫНОСИМ МОДУЛЬ', tex: '|a + 4|\\,(|a + 4| - 2) = 0' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$|a + 4| = 0$ даёт $a = -4$', '$|a + 4| = 2$ даёт $a = -2$ и $a = -6$', 'Это только кандидаты, не ответ'] },
            { t: 'ack', label: 'Понял, три кандидата: −4, −2 и −6' },
            { t: 'say', text: 'Корень 0 есть, но единственный ли он? Проверяем', keep: true },
            game('Проверяем каждого', {
                win: WIN, range: [-8, 0], step: 1, init: -1, eq: (c, a) => sgn(a, (v) => <>a = {v}</>, (v) => <>a = −{v}</>),
                curves: (a) => [{ f: F(a) }], dots: (a) => rootsOf(a).map((x) => ({ x, y: 0 })), info: (a) => `Корней: ${rootsOf(a).length}`,
                goals: [
                    { text: 'Найди a, где корень 0 есть, но он не один', ok: (a) => a === -4, note: 'a = −4: корни 0 и ±2, три корня. Не подходит' },
                    { text: 'Найди a, где корень ровно один', ok: (a) => rootsOf(a).length === 1, note: 'Единственный корень 0: подходит' },
                    { text: 'Найди a, где корней нет совсем', ok: (a) => rootsOf(a).length === 0, note: 'Нуль не корень, пары нет' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$a = -4$: корни $0$ и $\\pm 2$ — не подходит', '$a = -2$ и $a = -6$: корень один — нуль', 'Ответ: $a = -6$ и $a = -2$'] },
            { t: 'ack', label: 'Понял, ответ минус шесть и минус два' },
            choice([
                { prompt: 'Нашли $a$, где $x = 0$ — корень. Можно писать в ответ?', options: ['Нет, сначала проверить, один ли корень', 'Да, сразу', 'Только если a положительное', 'Звоним репетитору'], correct: 'Нет, сначала проверить, один ли корень', hint: 'Нуль может быть одним из нескольких корней', compact: true },
            ]),
        ],
    },
]

export const PARAM_SYMMETRY: SceneLesson = {
    question: 'Симметрия корней',
    mascot: 'Корни идут парами',
    last: 'Симметрия найдена',
    scenes: SCENES,
    trials: [
        { tag: 'Идея', text: 'Что значит «уравнение не изменилось при замене $x$ на $-x$»?', options: ['Если $x_0$ корень, то и $-x_0$ корень', 'Корней нет', 'Корень всегда 1', 'Параметр равен 0'], answer: 'Если $x_0$ корень, то и $-x_0$ корень', hint: 'Корни идут парами' },
        { tag: 'Подсказка', text: 'Какая функция «съедает» минус?', options: ['Модуль', 'Корень кубический', 'Синус', 'Дробь $\\tfrac1x$'], answer: 'Модуль', hint: '|−5| = |5|' },
        { tag: 'Подсказка', text: 'Какая функция «съедает» минус?', options: ['Квадрат', 'Косинус нечётный', 'Тангенс', 'Куб'], answer: 'Квадрат', hint: '(−3)² = 3²' },
        { tag: 'Единственный', text: 'Если корни идут парами, единственный корень равен…', options: ['$0$', '$1$', '$-1$', 'Любому'], answer: '$0$', hint: 'У нуля пары нет' },
        { tag: 'Единственный', text: 'Нашли $x = 0$ — корень при некоторых $a$. Это уже единственный корень?', options: ['Не обязательно, надо проверить', 'Да', 'Нет, всегда три корня', 'Только при a = 0'], answer: 'Не обязательно, надо проверить', hint: 'Рядом могут быть ±2, ±5' },
        { tag: 'Кандидаты', text: 'Кандидаты $a$ из $|a + 4|\\,(|a + 4| - 2) = 0$?', options: ['$-4$, $-2$, $-6$', '$-4$ только', '$2$ и $-2$', '$4$ и $-4$'], answer: '$-4$, $-2$, $-6$', hint: '|a + 4| равно 0 или 2' },
        { tag: 'Ответ', text: 'Какие $a$ дают единственный корень?', options: ['$-6$ и $-2$', '$-4$, $-2$ и $-6$', 'Только $-4$', 'Только $-2$'], answer: '$-6$ и $-2$', hint: 'a = −4 даёт три корня' },
        dessert('Что у тебя сегодня идёт парами?', ['Кофе и второй кофе', 'Мемы и лень', 'Носки, но не всегда', 'Корни, и я их знаю']),
    ],
}
