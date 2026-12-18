'use client'

// Общие помощники разборов ЕГЭ 17: «мини-упражнение куда смотреть», подгонка мировых координат чертежа под экран.

import { choice, type FSpec, type P2 } from './planKit'

// Мини-упражнение «что тут видно / что делаем»: верный вариант первым (движок перемешивает)
export const look = (prompt: string, options: string[], hint: string) =>
    choice({ prompt, options, correct: options[0], hint, compact: true })

export const hid = (pts: Record<string, P2>, keep: string[] = []) =>
    Object.fromEntries(Object.keys(pts).filter((k) => !keep.includes(k)).map((k) => [k, null]))

export const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1])

// Пересечение прямых p–q и r–u (мировые координаты)
export const ix = (p: P2, q: P2, r: P2, u: P2): P2 => {
    const d = (q[0] - p[0]) * (u[1] - r[1]) - (q[1] - p[1]) * (u[0] - r[0])
    const t = ((r[0] - p[0]) * (u[1] - r[1]) - (r[1] - p[1]) * (u[0] - r[0])) / d
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
}

// Основание перпендикуляра из p на прямую ab
export const fpoint = (p: P2, a: P2, b: P2): P2 => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    return [a[0] + dx * t, a[1] + dy * t]
}

// Мир (y вверх) -> экран (y вниз): подгоняем все точки (и окружность) в окно vb с полями pad. Масштаб s — пикселей на единицу.
export const fit = (world: Record<string, P2>, vb: [number, number], pad = 24, circ?: { c: P2; r: number }) => {
    const xs = Object.values(world).map((p) => p[0]), ys = Object.values(world).map((p) => p[1])
    if (circ) { xs.push(circ.c[0] - circ.r, circ.c[0] + circ.r); ys.push(circ.c[1] - circ.r, circ.c[1] + circ.r) }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const s = Math.min((vb[0] - 2 * pad) / (x1 - x0 || 1), (vb[1] - 2 * pad) / (y1 - y0 || 1))
    const ox = (vb[0] - s * (x1 - x0)) / 2, oy = (vb[1] - s * (y1 - y0)) / 2
    const pts: Record<string, P2> = {}
    for (const k of Object.keys(world)) pts[k] = [ox + s * (world[k][0] - x0), oy + s * (y1 - world[k][1])]
    return { pts, s }
}

export type Parts = Pick<FSpec, 'segs' | 'angs' | 'ticks' | 'texts' | 'dots'>
