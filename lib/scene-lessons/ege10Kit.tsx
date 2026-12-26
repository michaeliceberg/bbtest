'use client'

// Общее для ЕГЭ №10 (текстовые задачи): та же «доска», что в №9, плюс таблица «путь — скорость — время»,
// которую ученик заполняет сам.

import type { Scene } from '@/components/geometry/scene-engine'
import { T, condScene, r, type Cell, type Step, type TCell, type TRow, type Eq } from './ege9Kit'
import type { SceneTrial } from './types'

export const cond = (text: string, cells: Cell[], marks: Record<string, string> = {}): Scene => condScene(text, cells, marks, 'Дано заполнено', 10)

export const q10 = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ ...T(text, options, answer, hint, figure), tag: '№10' })

// пустая клетка: верный, два неверных, вопрос, подсказка
export const _ = (a: string, w1: string, w2: string, q: string, hint: string): TCell => ({ a, w: [w1, w2], q, hint })
export const row = (name: string, cells: TCell[], color?: string): TRow => ({ name, cells, color })
export const table = (cols: string[], rows: TRow[], extra: { add?: Eq[]; hot?: string[] } = {}): Step => ({ k: 'table', cols, rows, ...extra })
export const MOVE = ['путь, км', 'скорость, км/ч', 'время, ч']
export const WORK = ['работа', 'в единицу времени', 'время']

// дробь в формулах: f(264, 'x') → \frac{264}{x}
export const f = (a: string | number, b: string | number) => r`\frac{${a}}{${b}}`
export const F = (a: string | number, b: string | number) => `$${f(a, b)}$`
