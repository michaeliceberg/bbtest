'use client'

// Параметр, часть 7 (ЕГЭ №18): отражённые графики.
// y = |1/x − a| — часть гиперболы ниже оси x отражается вверх, график касается оси в точке x = 1/a.
// (x + 2)² + (|y| − h)² = 16 — окружность с центром (−2; h) и её зеркальная копия под осью x.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import type { Cv } from './line'
import { dessert } from './logHelpers'
import { ParamChip, ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })
const sgn = (a: number, text: (c: React.ReactNode) => React.ReactNode, neg: (c: React.ReactNode) => React.ReactNode) =>
    a >= 0 ? text(<ParamChip v={a} />) : neg(<ParamChip v={-a} />)

// |1/x − a|: две ветки, в нуле разрыв
const hyperAbs = (a: number): Cv[] => [
    { f: (x) => Math.abs(1 / x - a), from: -6, to: -0.02 },
    { f: (x) => Math.abs(1 / x - a), from: 0.02, to: 6 },
]
const WIN_H: ParamGameProps['win'] = { x: [-6, 6], y: [-1, 6] }

// Окружность (x + 2)² + (|y| − h)² = 16, радиус 4: верхняя часть (y ≥ 0) и зеркальная под осью
const R = 4
const twinCircles = (h: number): Cv[] => {
    const s = (x: number) => Math.sqrt(Math.max(0, R * R - (x + 2) ** 2))
    const out: Cv[] = []
    const add = (f: (x: number) => number, from: number, to: number) => {
        if (to - from < 0.01) return
        out.push({ f, from, to }, { f: (x) => -f(x), from, to })
    }
    add((x) => h + s(x), -2 - R, -2 + R)
    if (h >= R) add((x) => h - s(x), -2 - R, -2 + R)
    else {
        const w = Math.sqrt(R * R - h * h)             // там, где h − s ≥ 0 — внешние части
        add((x) => h - s(x), -2 - R, -2 - w)
        add((x) => h - s(x), -2 + w, -2 + R)
    }
    return out
}
const WIN_C: ParamGameProps['win'] = { x: [-8, 4], y: [-9, 9] }

const SCENES: Scene[] = [
    {
        title: 'Отражённая гипербола', next: 'Модуль зеркалит всё, что ниже оси', parts: [
            { t: 'say', text: 'Модуль зеркалит всё, что ниже оси x', keep: true },
            { t: 'card', title: 'ГИПЕРБОЛА ПОД МОДУЛЕМ', tex: 'y = \\left|\\dfrac{1}{x} - 1\\right|' },
            { t: 'say', text: 'Где дробь меньше нуля, ветка переворачивается вверх' },
            game('Гипербола под модулем', {
                win: WIN_H, range: [-3, 3], step: 1, init: 2, eq: (c, a) => sgn(a, (v) => <>y = |1/x − {v}|</>, (v) => <>y = |1/x + {v}|</>),
                curves: hyperAbs, dots: (a) => (a === 0 ? [] : [{ x: 1 / a, y: 0 }]), info: (a) => (a === 0 ? 'Оси не касается' : `Касается оси в точке x = ${(1 / a).toFixed(2).replace(/\.?0+$/, '').replace('-', '−').replace('.', ',')}`),
                goals: [
                    { text: 'Коснись оси x в точке 1', ok: (a) => a === 1, note: '1/1 − 1 = 0: график «стоит» на оси в x = 1' },
                    { text: 'Коснись оси x в точке −1', ok: (a) => a === -1, note: 'Минус: касание слева от нуля' },
                    { text: 'Убери касание совсем', ok: (a) => a === 0, note: 'Остался |1/x|: обе ветки сидят над осью' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$\\left|\\dfrac{1}{x} - 1\\right| = 0$ при $x = 1$', 'Дальше график уходит вверх с обеих сторон', 'Ниже оси график не бывает'] },
            { t: 'ack', label: 'Понял, нули — это касания' },
            choice([
                { prompt: 'Где график $\\left|\\dfrac{1}{x} - 2\\right|$ касается оси x?', options: ['$x = \\dfrac12$', '$x = 2$', '$x = -2$', '$x = 0$'], correct: '$x = \\dfrac12$', hint: 'Дробь равна нулю, когда 1/x = 2, то есть x = 1/2', compact: true },
            ]),
        ],
    },
    {
        title: 'Отражённая окружность', next: 'Модуль у y — копия под осью', parts: [
            { t: 'say', text: 'Модуль у $y$ — копия окружности под осью x', keep: true },
            { t: 'card', title: 'ДВЕ ОКРУЖНОСТИ', tex: '(x + 2)^2 + (|y| - 5)^2 = 16' },
            { t: 'say', text: 'Центры $(-2;\\,5)$ и $(-2;\\,-5)$, радиус $4$' },
            game('Двигаем центр', {
                win: WIN_C, range: [0, 7], step: 1, init: 6, eq: (c) => <>(x + 2)² + (|y| − {c})² = 16</>,
                curves: twinCircles, info: (h) => (h > 4 ? 'Две окружности врозь' : h === 4 ? 'Касаются оси x' : 'Срослись в одну фигуру'),
                goals: [
                    { text: 'Разведи окружности: центры на ±5', ok: (h) => h === 5, note: 'Две окружности: наверху и внизу' },
                    { text: 'Пусть окружности коснутся оси x', ok: (h) => h === 4, note: 'Высота центра равна радиусу: касание' },
                    { text: 'Сомкни окружности в одну фигуру', ok: (h) => h < 4, note: 'Нижняя дуга уходит под ось и отражается обратно' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Высота центра больше радиуса — окружности врозь', 'Равна радиусу — касаются оси x', 'Меньше — срастаются'] },
            { t: 'ack', label: 'Понял, срастаются при малой высоте' },
            choice([
                { prompt: 'Центры у $x^2 + (|y| - 7)^2 = 9$?', options: ['$(0;\\,7)$ и $(0;\\,-7)$', '$(0;\\,7)$ только', '$(7;\\,0)$ и $(-7;\\,0)$', '$(0;\\,0)$'], correct: '$(0;\\,7)$ и $(0;\\,-7)$', hint: 'Модуль у y даёт зеркальную копию: центры сверху и снизу', compact: true },
            ]),
        ],
    },
]

export const PARAM_REFLECT: SceneLesson = {
    question: 'Отражённые графики',
    mascot: 'Модуль отражает графики',
    last: 'Зеркало покорено',
    scenes: SCENES,
    trials: [
        { tag: 'Модуль', text: 'Что делает модуль с частью графика ниже оси x?', options: ['Переворачивает вверх', 'Удаляет', 'Сдвигает вправо', 'Ничего'], answer: 'Переворачивает вверх', hint: 'Модуль всегда неотрицательный' },
        { tag: 'Нуль', text: 'При каком $x$ у $\\left|\\dfrac{1}{x} - 1\\right|$ график касается оси?', options: ['$1$', '$-1$', '$0$', '$2$'], answer: '$1$', hint: '1/x равно 1 при x = 1' },
        { tag: 'Нуль', text: 'При каком $x$ у $\\left|\\dfrac{1}{x} - 4\\right|$ график касается оси?', options: ['$\\dfrac14$', '$4$', '$-4$', '$-\\dfrac14$'], answer: '$\\dfrac14$', hint: 'Дробь 1/x равна 4, когда x = 1/4' },
        { tag: 'Центры', text: 'Центры у $(x + 2)^2 + (|y| - 5)^2 = 16$?', options: ['$(-2;\\,5)$ и $(-2;\\,-5)$', '$(2;\\,5)$ и $(2;\\,-5)$', '$(-2;\\,5)$ только', '$(5;\\,-2)$ и $(-5;\\,-2)$'], answer: '$(-2;\\,5)$ и $(-2;\\,-5)$', hint: 'Знак в скобке наоборот, а модуль у y добавляет копию под осью' },
        { tag: 'Радиус', text: 'Радиус окружностей в $(x + 2)^2 + (|y| - 5)^2 = 16$?', options: ['$4$', '$16$', '$5$', '$2$'], answer: '$4$', hint: 'Справа радиус в квадрате: 4 · 4 = 16' },
        { tag: 'Касание', text: 'При какой высоте центра окружности $x^2 + (|y| - h)^2 = 9$ касаются оси x?', options: ['$3$', '$9$', '$0$', '$6$'], answer: '$3$', hint: 'Касание, когда высота центра равна радиусу' },
        { tag: 'Количество', text: 'Сколько окружностей у $x^2 + (|y| - 10)^2 = 9$?', options: ['2', '1', '4', '0'], answer: '2', hint: 'Высота 10 больше радиуса 3: окружности врозь, верхняя и нижняя' },
        dessert('Что у тебя сегодня отразилось?', ['Мой ответ в ответах ЕГЭ', 'Хорошее настроение в зеркале', 'Модуль в зачётке', 'Всё сразу и красиво']),
    ],
}
