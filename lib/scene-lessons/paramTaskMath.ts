// Чистая математика разборов ЕГЭ 18 (задачи 27–41): число решений при данном a. Без React — можно проверить в node против ответов из PDF.
import { circleLine, qr, uniq, type PP } from './paramTaskGeo'

export const hits27 = (a: number) => uniq([...circleLine(0, 0, 4, 1, a, 5), ...circleLine(0, 0, 4, 1, a, 5 * a)]).length

const near = (u: number, v: number) => Math.abs(u - v) < 1e-7
const cnt = (xs: number[]) => xs.filter((x, i) => xs.findIndex((z) => near(z, x)) === i).length

// 28: y = (a + 2)x² + 2ax + a − 2 и y² = x² (две прямые y = x и y = −x)
export const pts28 = (a: number): PP[] => uniq([
    ...qr(a + 2, 2 * a - 1, a - 2).map((x): PP => [x, x]),
    ...qr(a + 2, 2 * a + 1, a - 2).map((x): PP => [x, -x]),
])
export const hits28 = (a: number) => pts28(a).length

// 29: x⁴ − y⁴ = 12a − 28, x² + y² = a  →  x² − y² = c = 12 − 28/a
export const pts29 = (a: number): PP[] => {
    if (a <= 1e-9) return []
    const c = 12 - 28 / a, u = (a + c) / 2, v = (a - c) / 2
    if (u < -1e-9 || v < -1e-9) return []
    const xs = u < 1e-9 ? [0] : [-Math.sqrt(u), Math.sqrt(u)], ys = v < 1e-9 ? [0] : [-Math.sqrt(v), Math.sqrt(v)]
    return xs.flatMap((x) => ys.map((y): PP => [x, y]))
}
export const hits29 = (a: number) => pts29(a).length

// 30: √(4x − 1)·ln(x² − 2x + 2 − a²) = 0, корни на [0; 1]
export const roots30 = (a: number): number[] => {
    const r: number[] = []
    if (Math.abs(a) < 1.25 - 1e-9) r.push(0.25)
    for (const x of [1 + a, 1 - a]) if (x >= 0.25 - 1e-9 && x <= 1 + 1e-9) r.push(x)
    return r
}
// 31: √(x + 2a)·ln(x − a) = (x − 1)·ln(x − a), корни на [0; 1]
export const roots31 = (a: number): number[] => {
    const r: number[] = []
    const x = a + 1
    if (x >= -1e-9 && x <= 1 + 1e-9 && x + 2 * a >= -1e-9) r.push(x)
    if (near(a, -0.5)) r.push(1)
    return r
}
// 32: √(2 − 3x)·ln(16x² − a²) = √(2 − 3x)·ln(4x + a), все корни
export const roots32 = (a: number): number[] => {
    const r: number[] = []
    if (Math.abs(a) < 8 / 3 - 1e-9 && a > -8 / 3 + 1e-9) r.push(2 / 3)
    const x = (a + 1) / 4
    if (x <= 2 / 3 + 1e-9 && 4 * x + a > 1e-9) r.push(x)
    return r
}
// 33: ln(4x − 1)·√(x² − 6x + 6a − a²) = 0, корни на [0; 3]
export const roots33 = (a: number): number[] => {
    const r: number[] = []
    if (0.25 - 3 + 6 * a - a * a >= -1e-9) r.push(0.5)
    if (a > 0.25 + 1e-9 && a <= 3 + 1e-9) r.push(a)
    if (6 - a > 0.25 + 1e-9 && 6 - a <= 3 + 1e-9) r.push(6 - a)
    return r
}
export const hits30 = (a: number) => cnt(roots30(a))
export const hits31 = (a: number) => cnt(roots31(a))
export const hits32 = (a: number) => cnt(roots32(a))
export const hits33 = (a: number) => cnt(roots33(a))

// 34: ax² + ay² + 2ax + (a + 2)y + 1 = 0 (окружность), xy + 1 = x + y → (x − 1)(y − 1) = 0
export const pts34 = (a: number): PP[] => uniq([
    ...qr(a, a + 2, 3 * a + 1).map((y): PP => [1, y]),
    ...qr(a, 2 * a, 2 * a + 3).map((x): PP => [x, 1]),
])
export const hits34 = (a: number) => pts34(a).length

// 35: x⁴ + y² = a², x² + y = |2a − 4|; t = x²: 2t² − 2bt + b² − a² = 0
export const pts35 = (a: number): PP[] => {
    const b = Math.abs(2 * a - 4)
    const out: PP[] = []
    for (const t of qr(2, -2 * b, b * b - a * a)) {
        if (t < -1e-9) continue
        if (t < 1e-9) out.push([0, b])
        else out.push([-Math.sqrt(t), b - t], [Math.sqrt(t), b - t])
    }
    return uniq(out)
}
export const hits35 = (a: number) => pts35(a).length

// 36: x² + y² − 4(a + 1)x − 2ay + 5a² + 8a + 3 = 0 — окружность радиуса 1 с центром (2a + 2; a); y² = x²
export const pts36 = (a: number): PP[] => uniq([...circleLine(2 * a + 2, a, 1, 1, -1, 0), ...circleLine(2 * a + 2, a, 1, 1, 1, 0)])
export const hits36 = (a: number) => pts36(a).length

// 37: √(36 − y²) = √(36 − a²x²) → y = ±ax при |y| ≤ 6; окружность (x − 2)² + (y − 3)² = 13
export const pts37 = (a: number): PP[] => uniq([...circleLine(2, 3, Math.sqrt(13), -a, 1, 0), ...circleLine(2, 3, Math.sqrt(13), a, 1, 0)].filter((p) => Math.abs(p[1]) <= 6 + 1e-9))
export const hits37 = (a: number) => pts37(a).length

// 38: a² + ax − 2x² − 6a − 3x + 9|x| = 0 → на плоскости (x; a) четыре луча: a = x и a = 6 − 2x при x ≥ 0, a = −2x и a = x + 6 при x < 0
export const roots38 = (c: number): number[] => {
    const r: number[] = []
    if (c >= -1e-9) r.push(c)
    if (c <= 6 + 1e-9) r.push((6 - c) / 2)
    if (c > 1e-9) r.push(-c / 2)
    if (c < 6 - 1e-9) r.push(c - 6)
    return r
}
export const hits38 = (c: number) => cnt(roots38(c))

// 39: ax² + ay² − (2a − 5)x + 2ay + 1 = 0 (окружность), x² + y = xy + x → (x − 1)(x − y) = 0
export const pts39 = (a: number): PP[] => uniq([
    ...qr(a, 2 * a, 6 - a).map((y): PP => [1, y]),
    ...qr(2 * a, 5, 1).map((x): PP => [x, x]),
])
export const hits39 = (a: number) => pts39(a).length

// 40: log₇(36 − y²) = log₇(36 − a²x²): y = ±ax при |y| < 6; окружность (x − 1)² + (y − 3)² = 10
export const pts40 = (a: number): PP[] => uniq([...circleLine(1, 3, Math.sqrt(10), -a, 1, 0), ...circleLine(1, 3, Math.sqrt(10), a, 1, 0)].filter((p) => Math.abs(p[1]) < 6 - 1e-9))
export const hits40 = (a: number) => pts40(a).length

// 41: x⁴ + t² = |x − t| + |x + t|, t = a − 3
export const roots41 = (t0: number): number[] => {
    const t = Math.round(t0 * 1e9) / 1e9
    const F = (x: number) => x ** 4 + t * t - Math.abs(x - t) - Math.abs(x + t)
    const r: number[] = []
    const N = 6000, L = 3
    let px = -L, pf = F(px)
    if (Math.abs(pf) < 1e-13) r.push(px)
    for (let i = 1; i <= N; i++) {
        const x = -L + (2 * L * i) / N, f = F(x)
        if (Math.abs(f) < 1e-13) r.push(x)
        else if (pf * f < 0) { let lo = px, hi = x; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (F(lo) * F(m) <= 0) hi = m; else lo = m } r.push((lo + hi) / 2) }
        px = x; pf = f
    }
    return r
}
export const hits41 = (t: number) => cnt(roots41(t))
