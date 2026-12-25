// Математика кривых разборов ЕГЭ №8: монотонный кубический сплайн по узлам, наклон, экстремумы, нули.
import type { Knots } from './deriv8Data'

export type Curve8 = { x0: number; x1: number; f: (x: number) => number; df: (x: number) => number; k: [number, number][] }

export const curve = ({ k, m: forced = {} }: Knots): Curve8 => {
    const n = k.length
    const h = k.slice(1).map((p, i) => p[0] - k[i][0])
    const d = k.slice(1).map((p, i) => (p[1] - k[i][1]) / h[i])
    const m = k.map((_, i) => {
        if (forced[i] !== undefined) return forced[i]
        if (i === 0) return d[0]
        if (i === n - 1) return d[n - 2]
        if (d[i - 1] * d[i] <= 0) return 0
        const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]
        return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    })
    const seg = (x: number) => { let i = 0; while (i < n - 2 && x > k[i + 1][0]) i++; return i }
    const f = (x: number) => {
        const i = seg(x), t = (x - k[i][0]) / h[i], t2 = t * t, t3 = t2 * t
        return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h[i] * m[i + 1]
    }
    const df = (x: number) => {
        const i = seg(x), t = (x - k[i][0]) / h[i], t2 = t * t
        return ((6 * t2 - 6 * t) * k[i][1] + (-6 * t2 + 6 * t) * k[i + 1][1]) / h[i] + (3 * t2 - 4 * t + 1) * m[i] + (3 * t2 - 2 * t) * m[i + 1]
    }
    return { x0: k[0][0], x1: k[n - 1][0], f, df, k }
}

export type Extremum = { x: number; y: number; max: boolean }
// Вершины и впадины на (a; b)
export const extrema = (c: Curve8, a = c.x0, b = c.x1): Extremum[] => c.k.slice(1, -1).flatMap(([x, y], j) => {
    const prev = c.k[j][1], next = c.k[j + 2][1]
    if (x < a || x > b || (y - prev) * (next - y) >= 0) return []
    return [{ x, y, max: y > prev }]
})

export type Zero = { x: number; up: boolean }   // up — снизу вверх (с минуса на плюс)
export const zeros = (c: Curve8, a = c.x0, b = c.x1): Zero[] => {
    const out: Zero[] = []
    const N = 2000
    let px = c.x0, py = c.f(px)
    for (let i = 1; i <= N; i++) {
        const x = c.x0 + ((c.x1 - c.x0) * i) / N, y = c.f(x)
        if ((py < 0 && y >= 0) || (py > 0 && y <= 0)) {
            const z = px + ((x - px) * -py) / (y - py || 1)
            if (z >= a && z <= b) out.push({ x: z, up: py < 0 })
        }
        px = x; py = y
    }
    return out
}

// Отражение кривой: так из одной кривой получаем другую для тренировки
export const flip = ({ k }: Knots, fx: boolean, fy: boolean): Knots => {
    const w = k[k.length - 1][0] + k[0][0]
    const out = k.map(([x, y]) => [fx ? w - x : x, fy ? -y : y] as [number, number])
    return { k: fx ? out.reverse() : out }
}

export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('-', '−').replace('.', ',')
