'use client'

// Общие части аналитических разборов ЕГЭ 18 «корни на отрезке»: вопросы про уравнение с корнями и сцена «Считаем корни» на числовой оси параметра.

import type { Scene } from '@/components/geometry/scene-engine'
import { nlBuild } from './paramNumLine'
import { ack, askRound, dessertP, look, PC, pdeck, type DStep, type PBeat, type PSpec } from './paramTaskKit'
import type { SceneLesson } from './types'

export const NL_WIN: PSpec['win'] = { x: [0, 1], y: [0, 1] }
export const NL_BASE: PSpec = { win: NL_WIN, nl: { pts: [], gaps: [{}] } }

// Вопросы при чтении «ровно один корень» и «на отрезке …»
export const oneBeat = (): PBeat[] => [{ ask: { round: askRound('Один корень, найденный дважды, считается', ['одним', 'двумя', 'тремя', 'ни одним'], 'Одинаковые корни — одно число') } }]
export const segBeat = (ends: [string, string, string, string]): PBeat[] => [{ ask: { round: askRound('Корень должен лежать между', ends, 'Концы отрезка из условия') } }]

// Сцена «Считаем корни»: ts — ключевые значения, cnt — число корней по порядку «промежуток, точка, промежуток, …»,
// labels — как назвать каждое из 2n+1 состояний, hints — подсказки
export const countScene = (o: { ts: string[]; cnt: string[]; labels: string[]; hints: string[]; answer: { options: string[]; hint: string }; cond: { text: string; colors: Record<string, string>; only?: boolean }; cf: string[]; ok?: string }): Scene => {
    const ok = o.ok ?? '1'
    const steps: DStep[] = []
    const shown: number[] = []
    o.cnt.forEach((c, i) => {
        shown.push(i)
        const opts = [c, ...['0', '1', '2', '3'].filter((x) => x !== c)]
        steps.push(look(`При ${o.labels[i]} корней`, opts, o.hints[i], { nl: nlBuild(o.ts, o.cnt, [...shown], ok) }))
    })
    steps.push(look('Подходят значения, где корней', ['ровно один', 'два', 'ни одного', 'три'], 'В условии «ровно один корень»'))
    steps.push(look('Ответ:', o.answer.options, o.answer.hint))
    return { title: 'Считаем корни', next: 'Ответ готов', parts: [pdeck({ ...NL_BASE, nl: nlBuild(o.ts, o.cnt, [], ok), cf: o.cf }, steps, 400, { ...o.cond, only: true })] }
}

export const ackScene = (title: string, next: string, cond: { text: string; colors: Record<string, string> }, cf: string[], steps: DStep[], label: string): Scene => ({
    title, next, parts: [pdeck({ ...NL_BASE, cf }, [...steps, ack(label)], 400, { ...cond, only: true })],
})

export const nlLesson = (question: string, mascot: string, scenes: Scene[], dessert: [string, string[]]): SceneLesson => ({
    question, mascot, last: 'Задача решена', scenes, trials: [dessertP(dessert[0], dessert[1])],
})
export { PC }
