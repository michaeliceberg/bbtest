'use client'

// «Хвост» разбора для систем неравенств «хотя бы одно решение на отрезке»: плоскость (x; a), горизонтальная линия a = const ездит по области,
// зелёным подсвечено, где линия внутри области на отрезке. Цели ползунка, ключевые точки, проверка значений, ответ.

import type { Scene } from '@/components/geometry/scene-engine'
import { ack, dessertP, line, look, pause, pdeck, slide, upd, type DStep, type PSpec, type SlideStep } from './paramTaskKit'
import type { SceneLesson } from './types'

export type IneqKey = { prompt: string; options: string[]; hint: string; patch?: Partial<PSpec> }
export type IneqCheck = { a: number; tex: string }
export type IneqCfg = {
    cf: string[]; cond: { text: string; colors: Record<string, string> }
    base: PSpec
    at: (a: number) => Partial<PSpec>            // горизонтальная линия и зелёная часть
    has: (a: number) => boolean                  // есть ли решение на отрезке
    slide: Omit<SlideStep, 'build' | 'info' | 'goals'>
    goals: SlideStep['goals']
    keys: IneqKey[]
    checks: IneqCheck[]
    answer: { options: string[]; hint: string }
}

export const ineqTail = (c: IneqCfg): Scene[] => {
    const cond = { ...c.cond, only: true }
    const start = { ...c.base, ...c.at(c.slide.init) }
    const slideSteps: DStep[] = [
        line('Линия $a=$ число едет по картинке. Зелёное — где решение есть', 1900),
        slide({ ...c.slide, build: c.at, info: (a) => (c.has(a) ? 'На отрезке решение есть' : 'На отрезке решений нет'), goals: c.goals }),
        ack('Понял, смотрим, где линия внутри области'),
    ]
    const keySteps: DStep[] = [line('Границы решения — по краям области на отрезке', 1700)]
    for (const k of c.keys) { if (k.patch) keySteps.push(upd(k.patch)); keySteps.push(look(k.prompt, k.options, k.hint)) }
    keySteps.push(ack('Понял, границы найдены'))
    const checkSteps: DStep[] = []
    for (const ch of c.checks) {
        const yes = c.has(ch.a)
        checkSteps.push(upd(c.at(ch.a)))
        checkSteps.push(look(`При $a=${ch.tex}$ на отрезке решение`, yes ? ['есть', 'нет'] : ['нет', 'есть'], 'Есть ли зелёная часть линии на отрезке?'))
        checkSteps.push(line(yes ? 'Подходит' : 'Не подходит', 1000))
    }
    checkSteps.push(look('Собираем ответ:', c.answer.options, c.answer.hint), pause(600))
    return [
        { title: 'Двигаем линию', next: 'Вижу, где есть решение', parts: [pdeck({ ...start, cf: c.cf }, slideSteps, 400, cond)] },
        { title: 'Границы', next: 'Вижу границы', parts: [pdeck({ ...start, cf: c.cf }, keySteps, 400, cond)] },
        { title: 'Проверяем значения', next: 'Ответ готов', parts: [pdeck({ ...c.base, ...c.at(c.checks[0].a), cf: c.cf.slice(-1) }, checkSteps, 400, cond)] },
    ]
}
export const ineqLesson = (question: string, mascot: string, scenes: Scene[], dessertText: string, opts: string[]): SceneLesson => ({
    question, mascot, last: 'Задача решена', scenes, trials: [dessertP(dessertText, opts)],
})
