'use client'

// Фабрика разборов ЕГЭ №18 «двигаем линию по графику»: условие и построение графика пишет урок, а «хвост» одинаковый:
// ползунок параметра с целями по числу точек → ключевые положения (вопросы) → проверка промежутков → ответ.
// Числа точек в проверках считаются функцией hits урока, а не вписываются руками: подсказки не могут разойтись с графиком.

import type { Scene } from '@/components/geometry/scene-engine'
import { ack, dessertP, line, look, nrm, pause, pdeck, slide, upd, type DStep, type PSpec, type SlideStep } from './paramTaskKit'
import type { SceneLesson } from './types'

export const qr = (A: number, B: number, C: number): number[] => {
    if (Math.abs(A) < 1e-12) return Math.abs(B) < 1e-12 ? [] : [-C / B]
    const d = B * B - 4 * A * C
    if (d < -1e-9) return []
    const s = Math.sqrt(Math.max(d, 0))
    return [(-B - s) / (2 * A), (-B + s) / (2 * A)]
}
export const EPS = 1e-9
// Различные точки (по паре координат, с допуском)
export const distinct = (pts: [number, number][]) => {
    const out: [number, number][] = []
    for (const p of pts) if (!out.some((q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6)) out.push(p)
    return out
}

export type KeyLine = { a: number; prompt: string; options: string[]; hint: string }
export type CheckA = number | { a: number; tex: string }
export type TailCfg = {
    cf: string[]                                  // активные куски условия в «хвосте»
    base: PSpec                                   // готовый график (всё нарисовано), подвижной линии ещё нет
    at: (a: number, mark?: boolean) => Partial<PSpec>   // подвижная линия и точки при данном a
    hits: (a: number) => number                   // число решений
    target: number                                // сколько решений нужно
    good?: (n: number) => boolean                 // свой критерий «подходит» (например «меньше четырёх»)
    slide: Omit<SlideStep, 'build' | 'info' | 'goals'> & { counts: number[] }   // counts — какие числа точек ловим по очереди
    keys: KeyLine[]
    checks: CheckA[]
    answer: { options: string[]; hint: string }
    cond: { text: string; colors: Record<string, string>; only?: boolean }
    keyIntro?: string
}

const near = (n: number): string[] => {
    const c = [n + 1, n - 1, n + 2, n + 3, n - 2].filter((v) => v >= 0 && v !== n)
    return [String(n), ...c.slice(0, 3).map(String)]
}

export const tailScenes = (c: TailCfg): Scene[] => {
    const cond = { ...c.cond, only: true }
    const slideSteps: DStep[] = [
        line('Решений столько же, сколько общих точек', 1500),
        slide({
            range: c.slide.range, step: c.slide.step, init: c.slide.init, eq: c.slide.eq, build: (a) => c.at(a), info: (a) => `Общих точек: ${c.hits(a)}`,
            goals: c.slide.counts.map((k) => ({ text: `Сделай ${k} ${k === 1 ? 'точку пересечения' : k > 1 && k < 5 ? 'точки пересечения' : 'точек пересечения'}`, ok: (a: number) => c.hits(a) === k, note: (c.good ? c.good(k) : k === c.target) ? 'Именно столько нам и нужно' : 'Запомни, где число точек меняется' })),
        }),
        ack('Понял, число точек меняется скачками'),
    ]
    const keySteps: DStep[] = [line(c.keyIntro ?? 'Число точек меняется на ключевых положениях', 1600)]
    for (const k of c.keys) {
        keySteps.push(upd(c.at(k.a, true)))
        keySteps.push(look(k.prompt, k.options, k.hint))
    }
    keySteps.push(ack('Понял, ключевые положения найдены'))
    const checkSteps: DStep[] = []
    c.checks.forEach((ch) => {
        const a = typeof ch === 'number' ? ch : ch.a
        const tex = typeof ch === 'number' ? nrm(a).replace('−', '-').replace(',', '{,}') : ch.tex
        const n = c.hits(a)
        checkSteps.push(upd(c.at(a)))
        checkSteps.push(look(`При $a=${tex}$ общих точек`, near(n), 'Посчитай точки пересечения линии с графиком'))
        checkSteps.push(line((c.good ? c.good(n) : n === c.target) ? 'Подходит: ровно столько, сколько нужно' : 'Не подходит', 1100))
    })
    checkSteps.push(look('Собираем ответ:', c.answer.options, c.answer.hint), pause(600))
    return [
        { title: 'Двигаем линию', next: 'Считаем точки', parts: [pdeck({ ...c.base, ...c.at(c.slide.init), cf: c.cf }, slideSteps, 400, cond)] },
        { title: 'Ключевые положения', next: 'Вижу ключевые положения', parts: [pdeck({ ...c.base, ...c.at(c.slide.init), cf: c.cf }, keySteps, 400, cond)] },
        { title: 'Проверяем промежутки', next: 'Ответ готов', parts: [pdeck({ ...c.base, ...c.at(c.keys[0].a - 1), cf: c.cf.slice(-1) }, checkSteps, 400, cond)] },
    ]
}

export const lesson = (question: string, mascot: string, scenes: Scene[], dessertText: string, dessertOpts: string[]): SceneLesson => ({
    question, mascot, last: 'Задача решена', scenes, trials: [dessertP(dessertText, dessertOpts)],
})
