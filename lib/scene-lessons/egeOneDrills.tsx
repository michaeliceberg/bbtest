'use client'

// Мини-чертежи для тренировок раздела «ЕГЭ №1». По тексту вопроса подбираем маленький чертёж:
// известное число стоит на своём месте, искомое — «?» фиолетовым. Так ученик решает по картинке, а не читает условие.

import { C, EDGE, foot, polar, mid, type FAng, type FSeg, type FSpec, type P2 } from './planKit'

const clean = (s: string) => s.replace(/\{,\}/g, ',')
const nums = (p: string) => [...p.matchAll(/\$([^$]+)\$/g)].map((m) => clean(m[1]).replace(/\\sqrt\{(\d+)\}/g, '√$1')).filter((x) => /^[\d√]/.test(x))
const deg = (s: string) => (s.endsWith('°') ? s : s + '°')
const val = (s: string) => parseFloat(s.replace(',', '.'))
const Q = '?'
const VB: [number, number] = [300, 190]

const names = (pts: Record<string, P2>, show: Record<string, P2> = {}) => Object.fromEntries(Object.keys(pts).map((k) => [k, show[k] ?? null]))
const ang = (at: string, a: string, b: string, label: string, id: string, o: Partial<FAng> = {}): FAng => ({ at, a, b, c: label === Q ? C.purple : C.blue, label, id, r: 24, lr: 42, ...o })
const T = (x: number, y: number, t: string, id: string, c?: string, size = 24) => ({ x, y, t, id, c: c ?? (t === Q ? C.purple : C.blue), size })
const sg = (a: string, b: string, id: string, o: Partial<FSeg> = {}): FSeg => ({ a, b, id, ...o })
const mk = (pts: Record<string, P2>, o: Omit<FSpec, 'vb' | 'pts' | 'names'> & { names?: Record<string, P2> }): FSpec => ({ vb: VB, pts, ...o, names: names(pts, o.names) })

// Треугольник или параллелограмм с высотой
const heightFig = (p: string, n: string[]): FSpec => {
    const para = /параллелограмм/.test(p)
    const findH = /Чему равна высота/.test(p)
    const S = findH ? n[0] : Q, base = findH ? n[1] : n[0], h = findH ? Q : n[1]
    const pts: Record<string, P2> = para
        ? { A: [40, 150], B: [210, 150], C: [270, 40], D: [100, 40], H: [100, 150] }
        : { A: [40, 150], B: [250, 150], C: [120, 35], H: [120, 150] }
    const segs: FSeg[] = para
        ? [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da'), sg('D', 'H', 'h', { c: C.teal, dash: true, w: 4 })]
        : [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('C', 'H', 'h', { c: C.teal, dash: true, w: 4 })]
    const hx = para ? 100 : 120
    return mk(pts, {
        segs, angs: [{ at: 'H', a: 'B', b: para ? 'D' : 'C', c: EDGE, right: true, r: 11, id: 'rh' }],
        texts: [T(para ? 125 : 145, 174, base, 'b', C.orange), T(hx - 20, 96, h, 'h', C.teal), T(para ? 190 : 178, para ? 100 : 118, S, 's')],
    })
}

const diagFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [210, 150], C: [270, 40], D: [100, 40] }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da'), sg('A', 'C', 'ac', { c: C.teal, dash: true, w: 4 })], texts: [T(150, 18, n[0], 's'), T(190, 128, Q, 'q')] })
}

const medianFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [250, 150], C: [120, 35], M: [145, 150] }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('C', 'M', 'm', { c: C.teal, dash: true, w: 4 })], texts: [T(150, 14, n[0], 's'), T(100, 118, Q, 'q1'), T(172, 118, Q, 'q2')] })
}

// Окружность: центральный угол AOB, при необходимости вписанный угол ACB
const OC: P2 = [150, 98], RC = 72
const circleFig = (p: string, n: string[]): FSpec => {
    const askCentral = /Чему равен центральный/.test(p)
    const insGivenArc = /Дуга вписанный/.test(p)
    const askInscribed = /вписанный угол на неё/.test(p)
    const askArc = /Чему равна дуга/.test(p)
    const given = n[0]
    const th = Math.min(Math.max(val(given), 40), 140)
    const A = polar(OC, RC, 90 + th / 2), B = polar(OC, RC, 90 - th / 2), Cc = polar(OC, RC, 270)
    const pts: Record<string, P2> = { O: OC, A, B, C: Cc }
    const arcTxt = polar(OC, RC + 20, 90)
    const arcT = (t: string) => [T(arcTxt[0], arcTxt[1], t, 'arc', t === Q ? C.purple : C.orange, 22)]
    if (askInscribed || insGivenArc) {
        return mk(pts, { circs: [{ c: 'O', r: RC, id: 'circ' }], segs: [sg('C', 'A', 'ca'), sg('C', 'B', 'cb')], angs: [ang('C', 'A', 'B', insGivenArc ? deg(given) : Q, 'c', { r: 22, lr: 34 })], texts: arcT(insGivenArc ? Q : deg(given)) })
    }
    return mk(pts, {
        circs: [{ c: 'O', r: RC, id: 'circ' }], segs: [sg('O', 'A', 'oa'), sg('O', 'B', 'ob')],
        angs: [ang('O', 'A', 'B', askCentral ? Q : deg(given), 'o', { r: 26, lr: 40 })], texts: arcT(askCentral ? deg(given) : Q), dots: [{ p: 'O' }], names: { O: [-4, 16] },
    })
}

// Равнобедренный треугольник
const isoFig = (p: string, n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [150, 28], B: [55, 160], C: [245, 160] }
    const apexGiven = /при вершине/.test(p) && /Чему равен угол при основании/.test(p)
    const apexAsk = /Чему равен угол при вершине/.test(p)
    const x = n[0]
    const angs: FAng[] = apexAsk
        ? [ang('B', 'C', 'A', deg(x), 'b', { r: 26, lr: 46 }), ang('C', 'A', 'B', deg(x), 'c', { r: 26, lr: 46 }), ang('A', 'B', 'C', Q, 'a', { r: 28, lr: 50 })]
        : apexGiven ? [ang('A', 'B', 'C', deg(x), 'a', { r: 28, lr: 50 }), ang('B', 'C', 'A', Q, 'b', { r: 26, lr: 46 })]
            : [ang('B', 'C', 'A', deg(x), 'b', { r: 26, lr: 46 }), ang('C', 'A', 'B', Q, 'c', { r: 26, lr: 46 })]
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca')], ticks: [{ a: 'A', b: 'B', n: 1 }, { a: 'A', b: 'C', n: 1 }], angs })
}

// Прямоугольный треугольник: второй острый угол
const rightAcuteFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [250, 150], C: [250, 40] }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca')], angs: [{ at: 'B', a: 'A', b: 'C', c: EDGE, right: true, r: 12, id: 'rb' }, ang('A', 'B', 'C', deg(n[0]), 'a', { r: 34, lr: 56 }), ang('C', 'B', 'A', Q, 'c', { r: 26, lr: 44 })] })
}

// Вертикальные углы
const crossFig = (n: string[]): FSpec => {
    const O: P2 = [150, 95]
    const pts: Record<string, P2> = { O, A: polar(O, 110, 20), B: polar(O, 110, 200), C: polar(O, 110, 105), D: polar(O, 110, 285) }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('C', 'D', 'cd')], angs: [ang('O', 'A', 'C', deg(n[0]), 'x', { r: 30, lr: 52 }), ang('O', 'B', 'D', Q, 'y', { r: 30, lr: 52 })] })
}

// Вписанный четырёхугольник: противоположный угол
const quadFig = (n: string[]): FSpec => {
    const O: P2 = [150, 95], R = 78
    const pts: Record<string, P2> = { O, A: polar(O, R, 215), B: polar(O, R, 105), C: polar(O, R, 20), D: polar(O, R, 290) }
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da')], angs: [ang('A', 'D', 'B', deg(n[0]), 'a', { r: 24, lr: 42 }), ang('C', 'B', 'D', Q, 'c', { r: 24, lr: 42 })] })
}

// Угол, разбитый лучом на части
const splitFig = (p: string, n: string[]): FSpec => {
    const V: P2 = [50, 150]
    const pts: Record<string, P2> = { V, P: polar(V, 220, 5), Q: polar(V, 200, 75), R: polar(V, 215, 38) }
    const bis = /Биссектриса/.test(p)
    const wholeAsk = /Чему равен весь угол/.test(p)
    let whole: string, p1: string, p2: string
    if (bis) { whole = deg(n[0]); p1 = Q; p2 = Q } else if (wholeAsk) { whole = Q; p1 = deg(n[0]); p2 = deg(n[1]) } else { whole = deg(n[0]); p1 = deg(n[1]); p2 = Q }
    return mk(pts, { segs: [sg('V', 'P', 'vp'), sg('V', 'Q', 'vq'), sg('V', 'R', 'vr', { c: C.teal, dash: true, w: 4 })], angs: [ang('V', 'P', 'R', p1, 'p1', { r: 40, lr: 80 }), ang('V', 'R', 'Q', p2, 'p2', { r: 40, lr: 80, lo: [0, -6] }), ang('V', 'P', 'Q', whole, 'w', { r: 62, lr: 116, lo: [8, -30] })] })
}

// Прямоугольный треугольник с медианой к гипотенузе
const hypMedianFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [250, 150], C: [250, 40], M: [145, 95] }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('B', 'M', 'm', { c: C.teal, dash: true, w: 4 })], angs: [{ at: 'B', a: 'A', b: 'C', c: EDGE, right: true, r: 12, id: 'rb' }], texts: [T(125, 74, n[0], 'h', C.orange), T(178, 108, Q, 'q')] })
}

// Средняя линия
const midlineFig = (p: string, n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [250, 150], C: [145, 30], M: polar([0, 0], 0, 0) }
    const m1 = mid(pts.A, pts.C), m2 = mid(pts.B, pts.C)
    pts.M = m1; pts.N = m2
    const askBase = /Средняя линия/.test(p)
    const bigGiven = /большого треугольника/.test(p)
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('M', 'N', 'mn', { c: C.teal, w: 4 })], texts: askBase ? [T(145, 128, n[0], 'm', C.teal), T(145, 176, Q, 'b')] : [T(145, 176, bigGiven ? n[0] : Q, 'b', C.orange), T(145, 128, bigGiven ? n[1] : Q, 'm', C.teal)] })
}

// Касательная и радиус
const tangentFig = (p: string, n: string[]): FSpec => {
    const th = !n[0] ? 60 : /Дуга/.test(p) ? val(n[0]) : 90 - val(n[0])
    // радиус подбираем так, чтобы касательная целиком вошла в рамку
    const R = Math.min(70, Math.max(30, 96 / Math.tan((th * Math.PI) / 180)))
    const O: P2 = [85, 122]
    const A = polar(O, R, 0)
    const Bp = polar(O, R, th)
    const Cc: P2 = [A[0] + (R * Math.tan((th * Math.PI) / 180)) * (th < 90 ? 1 : 1), A[1]]
    const cc: P2 = [A[0], A[1] - R * Math.tan((th * Math.PI) / 180)]
    void Cc
    const pts: Record<string, P2> = { O, A, B: Bp, C: cc }
    const arcQ = /Чему равна дуга|Найдите дугу/.test(p)
    const radiusQ = /Какой угол он образует/.test(p)
    const angs: FAng[] = radiusQ
        ? [ang('A', 'O', 'C', Q, 'r', { r: 20, lr: 34 })]
        : [{ at: 'A', a: 'O', b: 'C', c: EDGE, right: true, r: 12, id: 'rA' }, ang('O', 'A', 'B', arcQ ? Q : deg(n[0]), 'o', { r: 24, lr: 34, lo: [-6, 6] }), ang('C', 'A', 'O', arcQ ? deg(n[0]) : Q, 'c', { r: 26, lr: 40, lo: [30, 6] })]
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('O', 'A', 'oa'), sg('A', 'C', 'ac', { c: C.teal }), sg('O', 'C', 'oc'), sg('O', 'B', 'ob')], angs, dots: [{ p: 'O' }], names: { O: [-6, 16] } })
}

// Два вписанных угла на одну дугу
const sameArcFig = (n: string[]): FSpec => {
    const O: P2 = [150, 98], R = 72
    const pts: Record<string, P2> = { O, C: polar(O, R, 235), D: polar(O, R, 305), A: polar(O, R, 165), B: polar(O, R, 15) }
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'C', 'ac'), sg('A', 'D', 'ad'), sg('B', 'C', 'bc'), sg('B', 'D', 'bd')], angs: [ang('A', 'C', 'D', deg(n[0]), 'a', { r: 26, lr: 46 }), ang('B', 'D', 'C', Q, 'b', { r: 26, lr: 46 })] })
}

// Центральный и вписанный на одну дугу
const cenInsFig = (p: string, n: string[]): FSpec => {
    const O: P2 = [150, 98], R = 72
    const pts: Record<string, P2> = { O, A: polar(O, R, 130), B: polar(O, R, 50), C: polar(O, R, 270) }
    const insGiven = /Вписанный угол \$/.test(p)
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('O', 'A', 'oa'), sg('O', 'B', 'ob'), sg('C', 'A', 'ca'), sg('C', 'B', 'cb')], angs: [ang('O', 'A', 'B', insGiven ? Q : /больше/.test(p) ? Q : Q, 'o', { r: 24, lr: 40 }), ang('C', 'A', 'B', insGiven ? deg(n[0]) : Q, 'c', { r: 20, lr: 32 })], texts: /больше/.test(p) ? [T(150, 14, deg(n[0]), 'd', C.orange, 20)] : [] })
}

// Окружность вписана в четырёхугольник
const incircleFig = (p: string): FSpec => {
    const get = (s: string) => p.match(new RegExp(s + ' = (\\d+)'))?.[1] ?? Q
    const pts: Record<string, P2> = { A: [45, 150], B: [70, 38], C: [255, 45], D: [265, 150] }
    const side = (a: string, b: string, t: string, id: string, d = 20) => {
        const m = mid(pts[a], pts[b]); const cen: P2 = [155, 95]
        const dx = m[0] - cen[0], dy = m[1] - cen[1], L = Math.hypot(dx, dy) || 1
        return T(m[0] + (dx / L) * d, m[1] + (dy / L) * d, t, id, t === Q ? C.purple : C.orange, 22)
    }
    return mk(pts, {
        segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da')],
        texts: [side('A', 'B', get('AB'), 'tab'), side('B', 'C', get('BC'), 'tbc'), side('C', 'D', get('CD'), 'tcd'), side('A', 'D', get('AD'), 'tad', 16)],
        names: { A: [-12, 8], B: [-10, -8], C: [10, -8], D: [12, 8] },
    })
}


// Два диаметра и углы между ними
const diaFig = (p: string, n: string[]): FSpec => {
    const O: P2 = [150, 98], R = 72
    const pts: Record<string, P2> = { O, A: polar(O, R, 150), C: polar(O, R, 330), B: polar(O, R, 70), D: polar(O, R, 250) }
    const givenIns = /Угол ACB равен/.test(p)
    return mk(pts, {
        circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'C', 'ac'), sg('B', 'D', 'bd'), sg('C', 'B', 'cb')], dots: [{ p: 'O' }],
        angs: [ang('C', 'A', 'B', givenIns ? deg(n[0]) : Q, 'i', { r: 24, lr: 40 }), ang('O', 'A', 'D', givenIns ? Q : deg(n[0]), 'c', { r: 22, lr: 36 })],
        names: { A: [-14, -6], B: [10, -12], C: [14, 10], D: [-6, 16], O: [12, 14] },
    })
}

// Треугольник в окружности: сторона, противолежащий угол, радиус
const circumFig = (n: string[]): FSpec => {
    const O: P2 = [150, 98], R = 70
    const pts: Record<string, P2> = { O, A: polar(O, R, 215), B: polar(O, R, 325), C: polar(O, R, 80) }
    return mk(pts, {
        circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'B', 'ab', { c: C.orange, w: 5 }), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('O', 'A', 'oa', { c: C.purple, dash: true, w: 4 })], dots: [{ p: 'O' }],
        angs: [ang('C', 'A', 'B', deg(n[1] ?? ''), 'c', { r: 24, lr: 40 })], texts: [T(150, 178, n[0], 'ab', C.orange), T(100, 82, Q, 'r', C.purple, 22)], names: { C: [0, -14] },
    })
}

// Параллелограмм с серединой стороны
const parEFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [210, 150], C: [270, 40], D: [100, 40], E: [70, 95] }
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da'), sg('B', 'E', 'be', { c: C.teal, dash: true, w: 4 })], ticks: [{ a: 'A', b: 'E', n: 1 }, { a: 'E', b: 'D', n: 1 }], texts: [T(150, 14, n[0], 's'), T(185, 90, Q, 'q')], names: { A: [-12, 8], B: [10, 12], C: [12, -8], D: [-4, -14], E: [-16, 0] } })
}

// Треугольник со средней линией и площадью
const midAreaFig = (p: string, n: string[]): FSpec => {
    const pts: Record<string, P2> = { A: [40, 150], B: [250, 150], C: [145, 30] }
    pts.D = mid(pts.A, pts.C); pts.E = mid(pts.B, pts.C)
    const trap = /трапеци/.test(p)
    return mk(pts, { segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('D', 'E', 'de', { c: C.teal, w: 4 })], texts: [T(145, 14, n[0], 's'), trap ? T(145, 122, Q, 'q') : T(145, 74, Q, 'q')], names: { A: [-12, 8], B: [12, 8], C: [0, -14], D: [-14, 0], E: [14, 0] } })
}

// Прямоугольный треугольник: биссектриса и медиана из вершины прямого угла
const bisMedFig = (n: string[]): FSpec => {
    const pts: Record<string, P2> = { C: [60, 150], A: [60, 40], B: [250, 150] }
    pts.M = mid(pts.A, pts.B)
    const t = Math.abs(pts.A[1] - pts.B[1]) / Math.abs(pts.B[0] - pts.A[0])
    void t
    pts.D = [60 + (190 * 110) / (110 + 190), 150 - (110 * 110 * 1) / (110 + 190) * (190 / 110)]
    return mk(pts, { segs: [sg('C', 'A', 'ca'), sg('C', 'B', 'cb'), sg('A', 'B', 'ab'), sg('C', 'D', 'cd', { c: C.teal, dash: true, w: 4 }), sg('C', 'M', 'cm', { c: C.orange, dash: true, w: 4 })], angs: [{ at: 'C', a: 'B', b: 'A', c: EDGE, right: true, r: 11, id: 'rc' }, ang('B', 'C', 'A', deg(n[0]), 'b', { r: 30, lr: 52 }), ang('C', 'D', 'M', Q, 'q', { r: 52, lr: 80 })], names: { A: [-10, -10], B: [12, 8], C: [-12, 10], M: [14, -10], D: [14, 6] } })
}

// Две высоты треугольника
const twoHeightsFig = (n: string[]): FSpec => {
    const A: P2 = [40, 150], B: [number, number] = [260, 150], Cc: P2 = [110, 35]
    const Ha = foot(A, B, Cc), Hb = foot(B, A, Cc)
    const pts: Record<string, P2> = { A, B, C: Cc, H: Ha, K: Hb }
    return mk(pts, {
        segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'A', 'ca'), sg('A', 'H', 'ah', { c: C.teal, dash: true, w: 4 }), sg('B', 'K', 'bk', { c: C.purple, dash: true, w: 4 })],
        texts: [T(72, 80, n[0], 'a', C.orange, 22), T(205, 78, n[1], 'b', C.orange, 22), T(150, 118, n[2], 'h', C.teal, 22), T(100, 138, Q, 'q', C.purple, 22)],
        names: { A: [-12, 8], B: [12, 8], C: [0, -14], H: [14, -4], K: [-14, -2] },
    })
}
const twoHeightsParFig = (n: string[]): FSpec => {
    const A: P2 = [60, 150], B: P2 = [240, 150], Cc: P2 = [290, 50], D: P2 = [110, 50]
    const Hd: P2 = [110, 150], Hb = foot(B, A, D)
    const pts: Record<string, P2> = { A, B, C: Cc, D, H: Hd, K: Hb }
    return mk(pts, {
        segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da'), sg('D', 'H', 'dh', { c: C.purple, dash: true, w: 4 }), sg('B', 'K', 'bk', { c: C.teal, dash: true, w: 4 })],
        texts: [T(150, 174, n[1], 'a', C.orange, 22), T(70, 92, n[0], 'b', C.orange, 22), T(95, 108, Q, 'q', C.purple, 22), T(175, 120, n[2], 'h', C.teal, 22)],
        names: { A: [-12, 8], B: [12, 8], C: [12, -8], D: [-8, -12] },
    })
}

// Вписанный четырёхугольник: два угла известны, два нужно найти
const quad2Fig = (n: string[]): FSpec => {
    const O: P2 = [150, 95], R = 78
    const pts: Record<string, P2> = { O, A: polar(O, R, 215), B: polar(O, R, 105), C: polar(O, R, 20), D: polar(O, R, 290) }
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'B', 'ab'), sg('B', 'C', 'bc'), sg('C', 'D', 'cd'), sg('D', 'A', 'da')], angs: [ang('A', 'D', 'B', deg(n[0]), 'a', { r: 22, lr: 40 }), ang('B', 'A', 'C', deg(n[1]), 'b', { r: 22, lr: 40 }), ang('C', 'B', 'D', Q, 'c', { r: 22, lr: 40 }), ang('D', 'C', 'A', Q, 'd', { r: 22, lr: 40 })], names: { A: [-12, 0], B: [0, -14], C: [12, 0], D: [0, 14] } })
}

// Угол составлен из двух частей (разбор по вписанным углам)
const abdFig = (p: string, n: string[]): FSpec => {
    const findPart = /Найдите угол ABD/.test(p)
    return splitFig(findPart ? 'Весь угол, одна часть. Чему равна вторая часть' : 'Чему равен весь угол', findPart ? n : n)
}

// Треугольник из двух радиусов и хорды
const radTriFig = (): FSpec => {
    const O: P2 = [150, 98], R = 72
    const pts: Record<string, P2> = { O, A: polar(O, R, 150), C: polar(O, R, 60), B: polar(O, R, 300), D: polar(O, R, 240) }
    return mk(pts, { circs: [{ c: 'O', r: R, id: 'circ' }], segs: [sg('A', 'C', 'ac', { c: EDGE }), sg('B', 'D', 'bd', { c: EDGE }), sg('O', 'C', 'oc', { c: C.orange, w: 5 }), sg('O', 'B', 'ob', { c: C.orange, w: 5 }), sg('C', 'B', 'cb', { c: C.purple, w: 5 })], dots: [{ p: 'O' }], names: { A: [-14, -4], B: [12, 12], C: [12, -10], D: [-8, 16], O: [-14, 6] } })
}

// Подбор чертежа по тексту вопроса (null — вопрос чисто арифметический, рисунок не нужен)
export const miniFor = (prompt: string): FSpec | null => {
    const p = prompt.replace(/\$([A-Z]{1,4})\$/g, '$1')   // имена точек без долларов: так проще искать по тексту
    const n = nums(prompt)
    try {
        if (/Почему треугольник COB равнобедренный/.test(p)) return radTriFig()
        if (/диаметры/.test(p) && n[0]) return diaFig(p, n)
        if (/(радиус|диаметр) описанной/.test(p) && n.length >= 2) return circumFig(n)
        if (/середина \$?AD/.test(p) && n[0]) return parEFig(n)
        if (/средняя линия/.test(p) && /Площадь треугольника/.test(p) && n[0]) return midAreaFig(p, n)
        if (/биссектрисой и медианой/.test(p) && n[0]) return bisMedFig(n)
        if (/Две стороны треугольника/.test(p) && n.length >= 3) return twoHeightsFig(n)
        if (/Стороны параллелограмма/.test(p) && n.length >= 3) return twoHeightsParFig(n)
        if (/Два угла вписанного четырёхугольника/.test(p) && n.length >= 2) return quad2Fig(n)
        if (/вписана окружность, \$AB/.test(p)) return incircleFig(p)
        if (/Два вписанных угла опираются|опираются на дугу/.test(p) && n[0]) return sameArcFig(n)
        if (/Вписанный угол \$[\d]+°\$\. Чему равна дуга/.test(p) && n[0]) return circleFig('Дуга вписанный', n)
        if ((/вертикальный/.test(p) || /Угол AOD равен/.test(p)) && n[0]) return crossFig(n)
        if (/медиана к гипотенузе, если/.test(p) && n[0]) return hypMedianFig(n)
        if (/(основанием|стороной) \$.+высот/.test(p) && n.length >= 2) return heightFig(p, n)
        if (/в вписанном четырёхугольнике/.test(p) && n[0]) return quadFig(n)
        if (/Угол ABD равен|Угол ABC равен \$/.test(p) && n.length >= 2) return abdFig(p, n)
        if (/отсечённого диагональю/.test(p) && n[0]) return diagFig(n)
        if (/Медиана делит/.test(p) && n[0]) return medianFig(n)
        if (/(Основание|Сторона) \$.+высот/.test(p) && n.length >= 2) return heightFig(p, n)
        if (/Площадь (треугольника|параллелограмма) \$.+высот/.test(p) && n.length >= 2) return heightFig(p, n)
        if (/Окружность вписана в четырёхугольник/.test(p)) return incircleFig(p)
        if (/Радиус проведён в точку касания/.test(p) || /[Уу]гол ACO/.test(p)) return tangentFig(p, n)
        if (/ту же дугу/.test(p) && n[0]) return sameArcFig(n)
        if (/Центральный угол на \$.+больше вписанного|Вписанный угол \$.+центральный/.test(p)) return cenInsFig(p, n)
        if (/Дуга \$.+(центральный|вписанный)/.test(p) || /Центральный угол равен \$.+дуга/.test(p) || /Дуга равна \$.+центральный/.test(p)) return circleFig(p, n)
        if (/Гипотенуза \$.+медиана/.test(p)) return hypMedianFig(n)
        if (/Биссектриса делит угол|Угол разделён на части|Весь угол/.test(p) && n.length >= 1) return splitFig(p, n)
        if (/равнобедренн|Углы при основании|Угол при вершине/.test(p) && n[0]) return isoFig(p, n)
        if (/прямоугольном треугольнике.*острый угол/.test(p) && n[0]) return rightAcuteFig(n)
        if (/вертикальных углов/.test(p) && n[0]) return crossFig(n)
        if (/Четырёхугольник вписан|Угол BAD равен/.test(p) && n[0]) return quadFig(n)
        if (/Средняя линия|Сторона большого треугольника/.test(p) && n.length >= 1) return midlineFig(p, n)
    } catch {
        return null
    }
    return null
}
