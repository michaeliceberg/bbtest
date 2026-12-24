'use client'

// Общий конструктор разборов задания №1 ЕГЭ (планиметрия, видеоразбор всех типов).
// Урок = сцена «условие читается и рисуется» (condDrawScene) + сцены решения (колода под чертежом) + закрепление после каждой сцены + тренировка.

import type { ChoiceRound, Part, Scene } from '@/components/geometry/scene-engine'
import { C, deck, GOLD, type DeckCond, type DStep, type FSpec, type P2 } from './planKit'
import { askRound } from './plan17kit'

export const CN = { t: C.teal, g: C.blue, f: C.purple } as Record<string, string>
export const condOf = (text: string): DeckCond => ({ text, colors: CN, only: true })

// Всё, что уже есть на чертеже, рисуем сразу, без анимации
export const stillOf = (s: FSpec): string[] => [
    ...(s.segs ?? []).map((x) => x.id ?? x.a + x.b),
    ...(s.angs ?? []).map((a) => a.id ?? ''),
    ...(s.circs ?? []).map((c) => c.id ?? ''),
    ...Object.keys(s.pts).filter((k) => !k.startsWith('_') && s.names?.[k] !== null),
].filter(Boolean)

export const hide = (pts: Record<string, P2>, keep: string[] = []) =>
    Object.fromEntries(Object.keys(pts).filter((k) => !keep.includes(k)).map((k) => [k, null]))

// Сцена решения: чертёж стоит, условие сжато до активного куска, в конце закрепление на других числах
export const solveScene = (title: string, next: string, spec: FSpec, cond: DeckCond, steps: DStep[], tail: Part[] = [], max = 420): Scene => ({
    title, next, parts: [deck({ ...spec, still: stillOf(spec) }, steps, max, cond), ...tail],
})

export const rd = (prompt: string, options: string[], hint: string): ChoiceRound => askRound(prompt, options, hint)
export const drill = (rounds: ChoiceRound[]): Part => ({ t: 'choice', label: 'Закрепим', rounds })
export const rem = (lines: string[]): Part => ({ t: 'remember', title: 'ЗАПОМНИ', lines })

export { GOLD }
