'use client'

// Логарифмы → «Логарифмические неравенства» (ЕГЭ №16, вторая часть).
//   1. Знак log_a b: вместе — больше нуля, раздельно — меньше (logSignIntro.tsx).
//   2. Настоящие числа спускаются на ось, затем тащишь буквы сам.
//   3. log_{f(x)} g(x) ∨ 0 ⇔ система: f > 0, g > 0, f ≠ 1, (f − 1)(g − 1) ∨ 0 — собираешь из кнопок.

import { type Part, type Scene, type SysRow } from '@/components/geometry/scene-engine'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { dragGame, num, sideGame, signTease, sticker, wallDemo } from './logSignIntro'
import { clipPart } from '@/components/meme-clip'

// ===== Система из 4 строчек =====
const SIGNS = ['>', '<', '≥', '≤']
const sysRows: SysRow[] = [
    [{ s: 0 }, { s: 1 }, { s: 2 }],
    [{ s: 3 }, { s: 4 }, { s: 5 }],
    [{ s: 6 }, { s: 7 }, { s: 8 }],
    ['(', { s: 9 }, '− 1)(', { s: 10 }, '− 1)', { s: 11 }, '0'],
]
const systemPart = (A: string, B: string, sign: string, prompt: string): Part => ({
    t: 'system', prompt, rows: sysRows,
    chips: [A, B, ...SIGNS, '0', '1', '≠'],
    slots: [A, '>', '0', B, '>', '0', A, '≠', '1', A, B, sign],
    sameRows: [0, 1, 2], any: [[9, 10]],
    hint: 'Основание > 0, аргумент > 0, основание ≠ 1. А в 4-й знак — как в самом неравенстве 🙃',
})
const SYSTEM_TEX = (A: string, B: string, s: string) =>
    `\\begin{cases} ${A} > 0 \\\\ ${B} > 0 \\\\ ${A} \\ne 1 \\\\ (${A} - 1)(${B} - 1) ${s} 0 \\end{cases}`

const scenes: Scene[] = [
    {
        title: 'Какой знак?', next: 'Вместе плюс, врозь минус', parts: [
            { t: 'say', text: 'Логарифмы бывают положительные и отрицательные' },
            signTease,
            { t: 'ack', label: 'Давай разберёмся со знаком' },
            { t: 'say', text: 'a и b — влюблённая парочка' },
            sticker('/diff-catdogs/easy-12.webp'),
            wallDemo,
            { t: 'ack', label: 'Понял, рядом любовь и плюс' },
        ],
    },
    {
        title: 'Попробуй', next: 'Знаки чую', parts: [
            { t: 'say', text: 'Теперь с числами' },
            sideGame('Куда прыгают числа', [
                { a: num('2', 2), b: num('3', 3), place: true },
                { a: num('0,5', 0.5), b: num('0,7', 0.7), place: true },
                { a: num('3', 3), b: num('0,5', 0.5), place: true },
            ]),
            clipPart('gosling-hand'),
        ],
    },
    {
        title: 'Быстрые знаки', next: 'Я знаковый человек', parts: [
            { t: 'say', text: 'А теперь сразу знак' },
            sideGame('Плюс или минус', [
                { a: num('0,2', 0.2), b: num('7', 7) },
                { a: num('7', 7), b: num('3', 3) },
                { a: num('2', 2), b: num('0,9', 0.9) },
                { a: num('⅓', 1 / 3, '\\frac13'), b: num('0,1', 0.1) },
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вместе от 1: плюс', 'Врозь: минус', '$\\log_2 3 > 0$', '$\\log_2 0{,}5 < 0$'] },
        ],
    },
    {
        title: 'Двигай сам', next: 'Я повелитель прямой', parts: [
            { t: 'say', text: 'Тащи буквы пальцем' },
            dragGame('Тащи буквы', [
                { prompt: 'Сделай меньше нуля', a: 1.4, b: 1.8, target: false, ok: 'Развёл раздельно 😈' },
                { prompt: 'Сделай больше нуля', a: 0.5, b: 1.7, target: true, ok: 'Собрал вместе 😇' },
            ]),
        ],
    },
    {
        title: 'Выражения вместо чисел', next: 'Не паникую', parts: [
            { t: 'say', text: 'В ЕГЭ вместо чисел — иксы 😱' },
            { t: 'calc', tex: '\\log_{x-1}{\\color{#5CC99F}{(12x+5)}} \\le 0' },
            { t: 'say', text: 'Не паникуем: тут всего 4 строчки' },
            sticker('/diff-catdogs/hard-12.webp'),
            { t: 'card', title: 'Система', tex: SYSTEM_TEX('x-1', '12x+5', '\\le') },
        ],
    },
    {
        title: 'Откуда 4 строчки', next: 'Логика ясна', parts: [
            {
                t: 'remember', title: '4 СТРОЧКИ', lines: [
                    '1. Основание > 0',
                    '2. Аргумент > 0',
                    '3. Основание ≠ 1',
                    '4. Забор: (низ − 1)(верх − 1)',
                ],
            },
            { t: 'say', text: '4-я строчка — это наш забор 😎' },
            clipPart('dicaprio-glass'),
        ],
    },
    {
        title: 'Собери систему 1', next: 'Систему собрал', parts: [
            { t: 'calc', tex: '\\log_{x-1}{\\color{#5CC99F}{(12x+5)}} \\le 0' },
            systemPart('x − 1', '12x + 5', '≤', 'Собери систему из кнопок 👇'),
        ],
    },
    {
        title: 'Собери систему 2', next: 'Ещё одну!', parts: [
            { t: 'calc', tex: '\\log_{x}{\\color{#5CC99F}{(x+3)}} > 0' },
            systemPart('x', 'x + 3', '>', 'Основание тут просто x 👇'),
        ],
    },
    {
        title: 'Собери систему 3', next: 'Изи', parts: [
            { t: 'calc', tex: '\\log_{2x+1}{\\color{#5CC99F}{(5-x)}} \\ge 0' },
            systemPart('2x + 1', '5 − x', '≥', 'Знак теперь ≥. Не перепутай 👀'),
        ],
    },
    {
        title: 'Собери систему 4', next: 'Я рационализатор 😎', parts: [
            { t: 'calc', tex: '\\log_{x+2} {\\color{#5CC99F}{x^2}} < 0' },
            systemPart('x + 2', 'x²', '<', 'Последний босс этой сцены 👹'),
        ],
    },
]

export const LOG_INEQUALITY: SceneLesson = {
    question: 'Логарифмические неравенства',
    mascot: 'Логарифмические неравенства',
    last: '№16 мне по зубам!',
    scenes,
    trials: [
        { tag: 'Знак', text: '$\\log_{0{,}2} 7$ — какой знак?', options: ['$> 0$', '$< 0$'], answer: '$< 0$', hint: '0,2 и 7 по разные стороны от 1 🙃' },
        { tag: 'Знак', text: '$\\log_{0{,}4} 0{,}1$ — какой знак?', options: ['$> 0$', '$< 0$'], answer: '$> 0$', hint: 'Оба левее единицы 🙃' },
        { tag: 'Лишнее условие', text: 'Какого условия НЕТ в системе для $\\log_{x-2}(x+4) \\le 0$?', options: ['$x-2>0$', '$x+4>0$', '$x-2\\ne 1$', '$x+4\\ne 1$'], answer: '$x+4\\ne 1$', hint: 'Аргумент может быть равен 1, тогда логарифм просто 0 🙃' },
        { tag: '4-я строчка', text: '$\\log_x(3x-1) \\ge 0$. Четвёртая строчка системы:', options: ['$(x-1)(3x-2)\\ge 0$', '$(x-1)(3x-1)\\ge 0$', '$(x-1)(3x-2)\\le 0$', '$x(3x-1)\\ge 0$'], answer: '$(x-1)(3x-2)\\ge 0$', hint: 'Из основания и аргумента вычитаем по 1, знак тот же 🙃' },
        { tag: '4-я строчка', text: '$\\log_{x+1}(5-x) < 0$. Четвёртая строчка:', options: ['$x(4-x)<0$', '$(x+1)(5-x)<0$', '$x(4-x)>0$', '$x(6-x)<0$'], answer: '$x(4-x)<0$', hint: '$(x+1-1) = x$, $(5-x-1) = 4-x$ 🙃' },
        { tag: 'Жиза', text: 'Основание вышло отрицательным. Что делаем?', options: ['Выкидываем этот x', 'Плачем 😭', 'Закрываем тетрадь', 'Пишем бывшей: «спишь?»'], answer: 'Выкидываем этот x', hint: 'Основание всегда больше нуля 🙃' },
        dessert('Где ты после этого урока?', ['По одну сторону с пятёркой', 'Перепрыгнул забор', 'В плюсе, больше нуля', 'Врозь с двойками']),
    ],
}
