// Тип задачи №12: «Найдите точку максимума/минимума функции y = x³ …». Разбираем условие на числа —
// по ним режим «по шагам» (components/geometry/cubic-guided.tsx) сам строит решение для каждой задачи.
//   line:   y = x³ − p·x + q   (p = 3a²) → корни ±a
//   square: y = x³ + b·x² + c            → корни 0 и −2b/3
// Максимум у x³ всегда в меньшем корне, минимум в большем.

export type CubicTask = {
    kind: 'max' | 'min'
    family: 'line' | 'square'
    coef: number          // line: p (> 0); square: b (со знаком)
    free: number
    roots: [number, number]   // по возрастанию
    answer: number
}

const RE = /^Найдите точку (максимума|минимума) функции\s*\$y\s*=\s*x\^\{?3\}?\s*([+-])\s*(\d+)\s*x(\^\{?2\}?)?\s*([+-])\s*(\d+)\$\.?$/

export function parseCubic(question: string): CubicTask | null {
    const m = question.trim().match(RE)
    if (!m) return null
    const [, word, sign, num, square, freeSign, freeNum] = m
    const kind = word === 'максимума' ? 'max' : 'min'
    const coef = (sign === '-' ? -1 : 1) * Number(num)
    const free = (freeSign === '-' ? -1 : 1) * Number(freeNum)
    let roots: [number, number]
    if (square) {
        const r = (-2 * coef) / 3
        if (!Number.isInteger(r) || r === 0) return null
        roots = r < 0 ? [r, 0] : [0, r]
    } else {
        const a = Math.sqrt(-coef / 3)
        if (coef >= 0 || !Number.isInteger(a)) return null
        roots = [-a, a]
    }
    return { kind, family: square ? 'square' : 'line', coef: square ? coef : -coef, free, roots, answer: roots[kind === 'max' ? 0 : 1] }
}

export const num = (n: number) => (n < 0 ? `−${-n}` : String(n))
