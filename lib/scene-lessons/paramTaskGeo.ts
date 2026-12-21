// Помощники для разборов ЕГЭ 18 (задачи 27–41): пересечения прямых и окружностей, ломаные для подвижных линий.
export type PP = [number, number]
export type Win = { x: [number, number]; y: [number, number] }
export const distinct = (pts: [number, number][]) => {
    const out: [number, number][] = []
    for (const p of pts) if (!out.some((q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6)) out.push(p)
    return out
}
export const qr = (A: number, B: number, C: number): number[] => {
    if (Math.abs(A) < 1e-12) return Math.abs(B) < 1e-12 ? [] : [-C / B]
    const d = B * B - 4 * A * C
    if (d < -1e-9) return []
    const s = Math.sqrt(Math.max(d, 0))
    return d < 1e-9 ? [-B / (2 * A)] : [(-B - s) / (2 * A), (-B + s) / (2 * A)]
}

// Окружность (cx, cy, r) и прямая Ax + By = C: общие точки (касание — одна точка)
export const circleLine = (cx: number, cy: number, r: number, A: number, B: number, C: number): PP[] => {
    const L = Math.hypot(A, B)
    const d = (C - A * cx - B * cy) / L
    const h2 = r * r - d * d
    if (h2 < -1e-9) return []
    const fx = cx + (d * A) / L, fy = cy + (d * B) / L
    if (h2 < 1e-9) return [[fx, fy]]
    const h = Math.sqrt(h2)
    return [[fx - (h * B) / L, fy + (h * A) / L], [fx + (h * B) / L, fy - (h * A) / L]]
}
export const uniq = (pts: PP[]): PP[] => distinct(pts.map(([x, y]) => [Math.round(x * 1e7) / 1e7, Math.round(y * 1e7) / 1e7] as PP))

// Отрезок прямой Ax + By = C внутри окна (для рисования)
export const lineABC = (A: number, B: number, C: number, win: Win): PP[] => {
    const [x0, x1] = win.x, [y0, y1] = win.y
    const out: PP[] = []
    const push = (x: number, y: number) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9) out.push([x, y]) }
    if (Math.abs(B) > 1e-12) { push(x0, (C - A * x0) / B); push(x1, (C - A * x1) / B) }
    if (Math.abs(A) > 1e-12) { push((C - B * y0) / A, y0); push((C - B * y1) / A, y1) }
    const u = distinct(out.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6] as [number, number]))
    return u.length >= 2 ? [u[0] as PP, u[u.length - 1] as PP] : []
}
// Несколько кусков одной ломаной (разрыв — null)
export const joinPts = (...parts: PP[][]): (PP | null)[] => parts.flatMap((p, i) => (i ? [null, ...p] : p))

// Точки вне окна заменяем разрывом (чтобы длинные ветви не рисовали полос по краю)
export const clipPts = (pts: PP[], win: Win, pad = 0.2): (PP | null)[] =>
    pts.map((p) => (p[0] >= win.x[0] - pad && p[0] <= win.x[1] + pad && p[1] >= win.y[0] - pad && p[1] <= win.y[1] + pad ? p : null))
export const sampleF = (f: (x: number) => number, x0: number, x1: number, n = 200): PP[] =>
    Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, f(x)] as PP })
export const circPts = (cx: number, cy: number, r: number): PP[] =>
    Array.from({ length: 181 }, (_, i) => { const t = (i * 2 * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as PP })
