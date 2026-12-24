'use client'

// Мини-чертежи для тренировок раздела «ЕГЭ №1». По тексту вопроса подбираем маленький чертёж:
// известное число стоит на своём месте, искомое — «?» фиолетовым. Так ученик решает по картинке, а не читает условие.

import { C, EDGE, polar, mid, type FAng, type FSeg, type FSpec, type P2 } from './planKit'

const clean = (s: string) => s.replace(/\{,\}/g, ',')
const nums = (p: string) => [...p.matchAll(/\$([\d{},.]+)(°)?\$/g)].map((m) => clean(m[1]) + (m[2] ?? ''))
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
    const askInscribed = /вписанный угол на неё/.test(p)
    const askArc = /Чему равна дуга/.test(p)
    const given = n[0]
    const th = Math.min(Math.max(val(given), 40), 140)
    const A = polar(OC, RC, 90 + th / 2), B = polar(OC, RC, 90 - th / 2), Cc = polar(OC, RC, 270)
    const pts: Record<string, P2> = { O: OC, A, B, C: Cc }
    const arcTxt = polar(OC, RC + 20, 90)
    const arcT = (t: string) => [T(arcTxt[0], arcTxt[1], t, 'arc', t === Q ? C.purple : C.orange, 22)]
    if (askInscribed) {
        return mk(pts, { circs: [{ c: 'O', r: RC, id: 'circ' }], segs: [sg('C', 'A', 'ca'), sg('C', 'B', 'cb')], angs: [ang('C', 'A', 'B', Q, 'c', { r: 22, lr: 34 })], texts: arcT(deg(given)) })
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
    const O: P2 = [85, 100], R = 70
    const th = !n[0] ? 60 : /Дуга/.test(p) ? val(n[0]) : 90 - val(n[0])
    const A = polar(O, R, 0)
    const Bp = polar(O, R, th)
    const Cc: P2 = [A[0] + (R * Math.tan((th * Math.PI) / 180)) * (th < 90 ? 1 : 1), A[1]]
    const cc: P2 = [A[0], A[1] - R * Math.tan((th * Math.PI) / 180)]
    void Cc
    const pts: Record<string, P2> = { O, A, B: Bp, C: cc }
    const arcQ = /Чему равна дуга/.test(p)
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

// Подбор чертежа по тексту вопроса (null — вопрос чисто арифметический, рисунок не нужен)
export const miniFor = (prompt: string): FSpec | null => {
    const p = prompt
    const n = nums(p)
    try {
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
