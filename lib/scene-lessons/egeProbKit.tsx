'use client'

// Общий каркас уроков ЕГЭ №4 и №5: что происходит → «Дано» → решение → «Запомни» → тренировка → «Проверим себя».

import type { Scene } from '@/components/geometry/scene-engine'
import type { SceneLesson, SceneTrial } from './types'
import { E, T, ask, build, condScene, deck, dessert, fig, joke, lesson, rem, situation, train, type Cell, type Eq, type Plot, type Step } from './ege9Kit'

export const fact = (tex: string, what?: string): Eq => E(tex, what, tex)
// дробь «подходящие / все» ученик собирает сам
export const frac = (top: string, bottom: string, extra: string[], hint = 'Сверху подходящие, снизу все', hot?: string[]): Step => build({
    prompt: 'Собери вероятность', tpl: [{ frac: [[{ s: 0 }], [{ s: 1 }]] }], chips: [`$${top}$`, `$${bottom}$`, ...extra.map((x) => `$${x}$`)], slots: [`$${top}$`, `$${bottom}$`], hint,
    add: [fact(`P = \\frac{${top}}{${bottom}}`, 'подходящие на все')], hot,
})
export const final = (q: string, options: string[], hint: string, ans: string, hot?: string[]): Step =>
    ask(q, options, hint, [fact(`P = ${ans}`, 'ответ')], { hot })

type Q = [string, string[], string, React.ReactNode?]
export type Spec = {
    num: 4 | 5; q: string; mascot: string; last: string
    what?: { art: React.ReactNode; line: string; q: [string, string[], string]; next: string }
    cond: { text: string; cells: Cell[] }
    solve: { title: string; next: string; art?: React.ReactNode; plot?: Plot; steps: Step[] }[]
    rem: { art: React.ReactNode; lines: string[]; next: string }
    train: Q[]
    trials: Q[]
    joke: [string, string[]]
    dessert: [string, string[]]
}
export const prob = (s: Spec): SceneLesson => {
    const trials: SceneTrial[] = [
        ...s.trials.map(([text, options, hint, figure]) => ({ ...T(text, options, options[0], hint, figure), tag: `№${s.num}` })),
        joke(s.joke[0], s.joke[1]), dessert(s.dessert[0], s.dessert[1]),
    ]
    const scenes: Scene[] = [
        ...(s.what ? [situation(s.what.art, s.what.line, s.what.q, s.what.next)] : []),
        condScene(s.cond.text, s.cond.cells, {}, 'Дано заполнено', s.num),
        ...s.solve.map((d) => deck(d.title, d.next, { cells: s.cond.cells, steps: d.steps, art: d.art, plot: d.plot })),
        rem(s.rem.art, s.rem.lines, s.rem.next),
        train(s.train.map(([prompt, options, hint, art]) => fig(art, prompt, options, hint))),
    ]
    return lesson(s.q, s.mascot, s.last, scenes, trials)
}
