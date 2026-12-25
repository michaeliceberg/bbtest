'use client'

// ЕГЭ 17 планиметрия, часть 2: параллелограмм и окружность, высота и биссектриса в описанной окружности, параллелограмм с биссектрисой.
// Чертежи посчитаны по настоящей геометрии (числа в условии сходятся с рисунком).

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { bounce } from '@/components/geometry/plot-kit'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, choice, deck, dessert, Gold, GOLD, line, Mk, pause, ratio, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, ix, look, viewOf } from './plan17kit'
import type { Scene } from '@/components/geometry/scene-engine'
import type { SceneLesson } from './types'

const rad = (d: number) => (d * Math.PI) / 180
const onC = (R: number, d: number): P2 => [R * Math.cos(rad(d)), R * Math.sin(rad(d))]

// ===== Задача 4. Окружность через A, B, C параллелограмма: BK = BE, KE : AC =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 параллелограмм; 2 окружность; 2.5 продолжения DE, DK и точки E, K; 3 отрезки BE, BK;
// пункт а: 4 трапеция ABCE (остальное бледное); 4.4 диагонали; 5 BE = AC; 6 трапеция ABCK; 6.5 BK; 7 BK = AC = BE;
// пункт б: 8 угол 30°; 8.5 треугольник KBE; 8.8 угол E; 9 угол 120°; 10 итог.
const P4_ANG = '$\\angle BAD=30°$'
const T4 = (st: number, base = 0, ex: { ext?: string[]; par?: string[]; bounce?: FSpec['bounce'] } = {}): FSpec => {
    const b = 4, d = 7, a = rad(30)
    const A: P2 = [0, 0], B: P2 = [b * Math.cos(a), b * Math.sin(a)], D: P2 = [d, 0], Cc: P2 = [B[0] + d, B[1]]
    const dd = 2 * (A[0] * (B[1] - Cc[1]) + B[0] * (Cc[1] - A[1]) + Cc[0] * (A[1] - B[1]))
    const sq = (p: P2) => p[0] * p[0] + p[1] * p[1]
    const O: P2 = [(sq(A) * (B[1] - Cc[1]) + sq(B) * (Cc[1] - A[1]) + sq(Cc) * (A[1] - B[1])) / dd, (sq(A) * (Cc[0] - B[0]) + sq(B) * (A[0] - Cc[0]) + sq(Cc) * (B[0] - A[0])) / dd]
    const R = Math.hypot(O[0] - A[0], O[1] - A[1])
    const second = (P: P2, u: P2): P2 => { const t = (-2 * ((P[0] - O[0]) * u[0] + (P[1] - O[1]) * u[1])) / (u[0] * u[0] + u[1] * u[1]); return [P[0] + t * u[0], P[1] + t * u[1]] }
    const E = second(A, [1, 0]), K = second(Cc, [D[0] - Cc[0], D[1] - Cc[1]])
    const VB: [number, number] = [350, 300]
    const { pts, s } = fit({ A, B, C: Cc, D, E, K, O }, VB, 26, { c: O, r: R })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NonNullable<FSpec['segs']> = [], angs: NonNullable<FSpec['angs']> = [], ticks: NonNullable<FSpec['ticks']> = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['c1']
    if (st >= 2.5) cf = ['c2']
    if (st >= 4) cf = ['a']
    if (st >= 8) cf = ['b']
    const parOn = (id: string) => st >= 4.4 || !!ex.par?.includes(id)
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5, c: st >= 4 && parOn('bc') && st < 7 ? C.teal : undefined, w: st >= 4 && parOn('bc') && st < 7 ? 5 : undefined }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'A', b: 'D', id: 'ad', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    const circs: NonNullable<FSpec['circs']> = []
    if (st >= 2) { circs.push({ c: 'O', r: R * s, id: 'circ' }); reg(2, 'circ') }
    if (st >= 2.5) {
        const dec = st >= 3 || !!ex.ext?.includes('de'), dkc = st >= 3 || !!ex.ext?.includes('dk')
        segs.push({ a: 'D', b: 'E', id: 'de', d: 0, c: dec ? C.purple : undefined, w: dec ? 4 : undefined }, { a: 'D', b: 'K', id: 'dk', d: 0.5, c: dkc ? C.orange : undefined, w: dkc ? 4 : undefined })
        dots.push({ p: 'E' }, { p: 'K' }); shown.push('E', 'K'); reg(2.5, 'de', 'dk', 'E', 'K')
    }
    if (st >= 3 && st < 4) { segs.push({ a: 'B', b: 'E', c: C.purple, w: 4, id: 'be', d: 0 }, { a: 'B', b: 'K', c: C.orange, w: 4, id: 'bk', d: 0 }); reg(3, 'be', 'bk') }
    if (st >= 4 && st < 7) {
        segs.push({ a: 'A', b: 'E', id: 'ae', c: parOn('ae') ? C.teal : undefined, w: parOn('ae') ? 5 : undefined, d: 0 })
        if (st < 6) segs.push({ a: 'C', b: 'E', id: 'ce', d: 0 })
        reg(4, 'ae', 'ce')
    }
    if (st >= 4.4 && st < 6) {
        segs.push({ a: 'B', b: 'E', id: 'be', c: st >= 5 ? C.purple : undefined, w: st >= 5 ? 4 : undefined, d: 0 }, { a: 'A', b: 'C', id: 'ac', c: st >= 5 ? C.blue : undefined, w: st >= 5 ? 4 : undefined, d: 0 })
        reg(4.4, 'be', 'ac')
    }
    if (st >= 5) { ticks.push({ a: 'B', b: 'E', n: 2, c: C.green }, { a: 'A', b: 'C', n: 2, c: C.green }); reg(5, 'tBE', 'tAC') }
    if (st >= 6) {
        if (!segs.some((x) => x.id === 'ac')) segs.push({ a: 'A', b: 'C', id: 'ac', c: C.blue, w: 4, d: 0 })
        if (st >= 6.5) segs.push({ a: 'B', b: 'K', id: 'bk', c: C.orange, w: 4, d: 0 })
        if (st >= 7) segs.push({ a: 'B', b: 'E', id: 'be', c: C.purple, w: 4, d: 0 })
        reg(6, 'ac'); reg(6.5, 'bk'); reg(7, 'be')
    }
    if (st >= 7) { ticks.push({ a: 'B', b: 'K', n: 2, c: C.green }); reg(7, 'tBK') }
    if (st >= 8 && st < 9.5) { angs.push({ at: 'A', a: 'B', b: 'D', c: C.blue, r: 24, label: '30°', id: 'angA' }); reg(8, 'angA') }
    if (st >= 8.5) {
        segs.push({ a: 'K', b: 'E', id: 'ke', c: C.green, w: 4, d: 0 }); angs.push({ at: 'K', a: 'B', b: 'E', c: C.blue, r: 22, label: '30°', id: 'angK' }); reg(8.5, 'ke', 'angK')
    }
    if (st >= 8.8) { angs.push({ at: 'E', a: 'B', b: 'K', c: C.blue, r: 22, label: '30°', id: 'angE' }); reg(8.8, 'angE') }
    if (st >= 9) { angs.push({ at: 'B', a: 'K', b: 'E', c: C.green, r: 26, label: '120°', id: 'angB' }); reg(9, 'angB') }
    let pale: string[] | undefined
    if (st >= 4 && st < 6) pale = ['ad', 'de', 'cd', 'dk', 'D', 'K', 'bk']
    if (st >= 6 && st < 7) pale = ['ae', 'ce', 'be', 'ad', 'de', 'E', 'tBE']
    if (st >= 8) pale = ['ab', 'bc', 'cd', 'ad', 'de', 'dk', 'ac', 'tAC', 'tBE', 'tBK', 'C', 'D']
    const pad: string[] = []
    if (st >= 8) pad.push(P4_ANG)
    const hot: string[] = []
    if (st >= 8 && st < 8.2) hot.push(P4_ANG)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), K: shown.includes('K') ? [-10, 8] : null }
    return { vb: VB, view: viewOf(pts, ['A', 'B', 'C', 'D', 'E', 'K'], 20, 26), pts, circs, segs, angs, ticks, names, dots, cf, still, pale, pad: pad.length ? pad : undefined, padHot: hot.length ? hot : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND4 = {
    text: '{{c1|Окружность проходит через вершины $A$, $B$ и $C$ параллелограмма $ABCD$,}} {{c2|пересекает продолжение стороны $AD$ за точку $D$ в точке $E$ и пересекает продолжение стороны $CD$ за точку $D$ в точке $K$.}}\n{{a|а) Докажите, что $BK = BE$.}}\n{{b|б) Найдите отношение $KE : AC$, если $\\angle BAD = 30°$.}}',
    colors: { c1: C.blue, c2: C.orange, a: GOLD, b: C.green } as Record<string, string>,
}
const COND4D = { ...COND4, only: true }
const S4: Scene[] = [
    condDrawScene({
        text: COND4.text, colors: COND4.colors, init: T4(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            c1: [
                { patch: T4(1), wait: 3800 },
                { ask: { round: askRound('Через три точки проходит ровно одна окружность. Какая?', ['Описанная около ABC', 'Вписанная в ABCD', 'С центром D', 'С диаметром AC'], 'Три точки задают окружность'), onCorrect: T4(2) } },
            ],
            c2: [
                { patch: T4(2.5), wait: 1600 },
                { tapAsk: { prompt: 'Отметь продолжения: нажми на DE и на DK', ids: ['de', 'dk'], patch: (f) => T4(f.length === 2 ? 3 : 2.8, 0, { ext: f }) } },
            ],
            a: [
                { patch: T4(3), wait: 1200 },
                { loop: [['be', C.purple], ['bk', C.orange]].map(([id, c], i) => ({ patch: T4(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Вписанная трапеция', next: 'Вижу трапецию', parts: [
            deck(T4(3, 3), [
                pause(500), upd(T4(4, 3)), pause(900),
                tap({ prompt: <>Нажми на <Mk c={C.teal}>параллельные</Mk> стороны трапеции ABCE</>, answers: ['bc', 'ae'], ok: 'BC и AE — основания', why: () => 'Параллельны BC и прямая AE', patch: (f) => T4(f.length === 2 ? 4.4 : 4.2, 3, { par: f }) }),
                pause(500),
                line(<TrickCard>Если трапеция вписана в окружность, она <Gold>равнобедренная</Gold>: диагонали равны</TrickCard>, 5200), pause(1200),
            ], 420, COND4D),
        ],
    },
    {
        title: 'BK = BE', next: 'Пункт а) готов', parts: [
            deck(T4(4.4, 4.4), [
                pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.purple}>диагонали</Mk> трапеции ABCE</>, answers: ['be', 'ac'], ok: 'Диагонали: BE = AC', why: () => 'Диагонали соединяют вершины через одну', patch: (f) => (f.length === 2 ? T4(5, 4.4) : T4(4.4, 4.4)) }),
                pause(600),
                ack('Понял, BE = AC'),
                pause(300), upd(T4(6, 5)), pause(800),
                look('Теперь трапеция ABCK: CK ∥ AB.\nЕё диагонали —', ['BK и AC', 'BC и AK', 'AB и CK', 'BK и BC'], 'Параллельны AB и CK, они основания', T4(6.5, 6)),
                pause(900), upd(T4(7, 6.5)), pause(500),
                line(<>BK = AC и BE = AC, значит <Mk c={C.green}>BK = BE</Mk></>, 3200),
            ], 420, COND4D),
        ],
    },
    {
        title: 'Угол при B', next: 'Вижу 120°', parts: [
            deck(T4(7, 7), [
                pause(500), upd(T4(8, 7)), pause(1100),
                look('Угол BAD = 30°.\nКакой угол ему равен?\nОн опирается на ту же дугу BE', ['∠BKE', '∠ABC', '∠BCD', '∠KBE'], 'Вписанные углы на одну дугу равны', T4(8.5, 8)),
                pause(900), upd(T4(8.8, 8.5)), pause(700),
                look('В треугольнике KBE стороны BK и BE равны, углы при K и E по 30°.\nУгол KBE =', ['120°', '60°', '30°', '90°'], '180° − 30° − 30°', T4(9, 8.8)),
            ], 420, COND4D),
        ],
    },
    {
        title: 'Отношение', next: 'Отношение √3', parts: [
            deck(T4(9, 9), [
                pause(500),
                look('KE — сторона против угла 120°.\nЧто применим?', ['Теорему синусов', 'Пифагора', 'Подобие', 'Среднюю линию'], 'Сторона делить на синус противоположного угла'),
                look('KE = 2R · sin 120° =', ['R√3', '2R', 'R', 'R√3 : 2'], 'sin 120° = √3 : 2'),
                look('Угол ABC = 150°.\nAC = 2R · sin 150° =', ['R', 'R√3', '2R', 'R : 2'], 'sin 150° = 1 : 2'),
                look('KE : AC =', ['√3', '√3 : 2', '2', '1'], 'R√3 : R'),
            ], 420, COND4D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Вписанная трапеция всегда равнобедренная', 'У неё равны диагонали: 6 и 6', 'Теорема синусов: сторона 8 против 30° даёт диаметр 16'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Отношение √3', parts: [
            deck(T4(3, 3), [
                upd(T4(5, 3)), line(<MathText>Трапеция ABCE вписана: диагонали BE и AC равны</MathText>), ack('Понял, BE = AC'),
                upd(T4(7, 5)), line(<MathText>Так же в ABCK: BK = AC, значит BK = BE</MathText>), ack('Понял, BK = BE'),
                upd(T4(9, 7)), line(<MathText>Угол 30° даёт в KBE углы 30°, 30°, 120°</MathText>), ack('Понял, угол 120°'),
                line(<MathText>Теорема синусов: KE : AC = √3</MathText>, 1500),
            ], 420, COND4D),
        ],
    },
]
export const P17_PAR_CIRC: SceneLesson = {
    question: 'ЕГЭ 17: окружность и параллелограмм',
    mascot: 'Окружность и параллелограмм',
    last: 'Задача решена',
    scenes: S4,
    trials: [dessert('Пять точек на окружности', ['Все на месте, и я тоже', 'Лишних точек не вижу', 'Окружность замкнулась, баллы пошли', 'Параллелограмм одобрил'])],
}

// ===== Задача 5. Высота CC1 и биссектриса BB1 пересекают описанную окружность: BM = CN, площадь BDN =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 2 окружность; 3 биссектриса BB1 и высота CC1; 3.5 продолжения до M и N;
// 4 углы 40° и 85°; 4.5 угол A = 55°; 5 отрезки BM и CN; пункт а: 6 биссектриса делит угол B на 20° и 20°; 6.5 дуги по 40°;
// 7 высота: угол BCN 50°; 7.5 дуга BN 100°; 8 дуга AN 70°; 8.5 дуги BM = CN = 150°; пункт б: 9 D и угол 30°; 10 углы 75°; 11 высота BH.
const P5_BH = '$BH=6$'
const T5 = (st: number, base = 0, ex: { ext?: string[]; bounce?: FSpec['bounce'] } = {}): FSpec => {
    const R = 1
    const B = onC(R, 0), Cc = onC(R, 110), A = onC(R, 190), M = onC(R, 150), N = onC(R, 260)
    const C1 = fpoint(Cc, A, B), B1 = ix(B, M, A, Cc), D = ix(B, Cc, M, N), H = fpoint(B, M, N)
    const world: Record<string, P2> = { B, C: Cc, A, M, N, C1, B1, D, H, _t1: onC(1.16, 130), _t2: onC(1.16, 170), _t3: onC(1.16, 310), _t4: onC(1.16, 225), O: [0, 0] }
    const VB: [number, number] = [350, 320]
    const { pts, s } = fit(world, VB, 30, { c: [0, 0], r: R })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NonNullable<FSpec['segs']> = [], angs: NonNullable<FSpec['angs']> = [], ticks: NonNullable<FSpec['ticks']> = [], texts: NonNullable<FSpec['texts']> = [], dots: NonNullable<FSpec['dots']> = []
    const circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 3) cf = ['h']
    if (st >= 4) cf = ['ang']
    if (st >= 5) cf = ['a']
    if (st >= 9) cf = ['b']
    if (st >= 1) { segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'A', id: 'ca', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ca', 'A', 'B', 'C') }
    if (st >= 2) { circs.push({ c: 'O', r: R * s, id: 'circ' }); reg(2, 'circ') }
    if (st >= 3) {
        segs.push({ a: 'B', b: 'B1', id: 'bb1', c: C.purple, w: 4, d: 0 }, { a: 'C', b: 'C1', id: 'cc1', c: C.orange, w: 4, d: 0.5 })
        angs.push({ at: 'C1', a: 'B', b: 'C', c: C.green, right: true, r: 11, id: 'rc1' })
        shown.push('B1', 'C1'); reg(3, 'bb1', 'cc1', 'rc1', 'B1', 'C1')
    }
    if (st >= 3.5) {
        const bm = st >= 3.8 || !!ex.ext?.includes('b1m'), cn = st >= 3.8 || !!ex.ext?.includes('c1n')
        segs.push({ a: 'B1', b: 'M', id: 'b1m', d: 0, c: bm ? C.purple : undefined, w: bm ? 4 : undefined }, { a: 'C1', b: 'N', id: 'c1n', d: 0.5, c: cn ? C.orange : undefined, w: cn ? 4 : undefined })
        dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N'); reg(3.5, 'b1m', 'c1n', 'M', 'N')
    }
    if (st >= 4) {
        const f = (p: P2, q: P2, t: number) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
        void f
        angs.push({ at: 'B', a: 'C', b: 'A', c: C.blue, r: 26, label: '40°', id: 'angBt' }, { at: 'C', a: 'A', b: 'B', c: C.blue, r: 24, label: '85°', id: 'angCt' }); reg(4, 'angBt', 'angCt')
    }
    if (st >= 4.5) { angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 24, label: '55°', id: 'angAt' }); reg(4.5, 'angAt') }
    // разбор: старые углы 40/85/55 при B, C, A остаются только в условии
    const solving = st >= 6
    const aOn = st >= 6 && st < 7, cOn = st >= 7 && st < 9
    if (solving) {
        // углы условия уходят: оставляем только нужные для текущего этапа
        const drop = ['angBt', 'angCt', 'angAt']
        for (let i = angs.length - 1; i >= 0; i--) if (drop.includes(angs[i].id ?? '')) angs.splice(i, 1)
    }
    if (aOn || (st >= 7 && st < 9)) {
        angs.push({ at: 'B', a: 'C', b: 'M', c: C.purple, r: 28, label: st >= 6.2 ? '20°' : undefined, id: 'a1' }, { at: 'B', a: 'M', b: 'A', c: C.purple, r: 36, label: st >= 6.2 ? '20°' : undefined, id: 'a2' }); reg(6.2, 'a1', 'a2')
    }
    if (st >= 6.5 && st < 9) {
        texts.push({ x: pts._t1[0], y: pts._t1[1], t: '40°', c: C.purple, size: 15 }, { x: pts._t2[0], y: pts._t2[1], t: '40°', c: C.purple, size: 15 })
    }
    if (cOn || st >= 9) { /* сохранить a3 ниже */ }
    if (st >= 7 && st < 9) angs.push({ at: 'C', a: 'B', b: 'N', c: C.orange, r: 24, label: st >= 7.2 ? '50°' : undefined, id: 'a3' })
    if (st >= 7.5 && st < 9) texts.push({ x: pts._t3[0], y: pts._t3[1], t: '100°', c: C.orange, size: 15 })
    if (st >= 8 && st < 9) texts.push({ x: pts._t4[0], y: pts._t4[1], t: '70°', c: C.orange, size: 15 })
    if (st >= 8.5 && st < 9) ticks.push({ a: 'B', b: 'M', n: 2, c: C.green }, { a: 'C', b: 'N', n: 2, c: C.green })
    if (st >= 5 && st < 6) { /* в условии: BM и CN целиком */ segs.push({ a: 'B', b: 'M', id: 'bm', c: C.purple, w: 5, d: 0 }, { a: 'C', b: 'N', id: 'cn', c: C.orange, w: 5, d: 0 }); reg(5, 'bm', 'cn') }
    if (st >= 9) {
        segs.push({ a: 'D', b: 'C', c: C.blue, w: 3, id: 'dc', d: 0 }, { a: 'D', b: 'M', c: C.blue, w: 3, id: 'dm', d: 0 }, { a: 'M', b: 'N', c: C.blue, w: 3, id: 'mn', d: 0 }); shown.push('D'); reg(9, 'dc', 'dm', 'mn', 'D')
        if (st >= 9.5) { angs.push({ at: 'D', a: 'B', b: 'N', c: C.green, r: 30, label: '30°', id: 'angD' }); reg(9.5, 'angD') }
    }
    if (st >= 10) { angs.push({ at: 'N', a: 'D', b: 'B', c: C.blue, r: 24, label: '75°', id: 'angN' }); reg(10, 'angN') }
    if (st >= 10.5) { angs.push({ at: 'B', a: 'N', b: 'D', c: C.blue, r: 22, label: '75°', id: 'angB' }); reg(10.5, 'angB') }
    if (st >= 11) {
        segs.push({ a: 'B', b: 'H', c: C.green, w: 4, id: 'bh', d: 0 }, { a: 'B', b: 'N', c: C.blue, w: 3, id: 'bn', d: 0 }); shown.push('H')
        angs.push({ at: 'H', a: 'B', b: 'M', c: C.green, right: true, r: 10, id: 'rh' }); reg(11, 'bh', 'bn', 'H', 'rh')
    }
    let pale: string[] | undefined
    if (st >= 6 && st < 7) pale = ['cc1', 'c1n', 'rc1', 'C1', 'N', 'ca', 'bc', 'bm', 'cn']
    if (st >= 7 && st < 8.5) pale = ['bb1', 'b1m', 'M', 'B1', 'ca']
    if (st >= 9) pale = ['ab', 'ca', 'bb1', 'b1m', 'cc1', 'c1n', 'rc1', 'B1', 'C1', 'A']
    const pad: string[] = []
    if (st >= 9) pad.push(P5_BH)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), M: shown.includes('M') ? [-10, -8] : null, B1: shown.includes('B1') ? [0, 14] : null, N: shown.includes('N') ? [8, 10] : null, C1: shown.includes('C1') ? [10, 12] : null, D: shown.includes('D') ? [-10, 0] : null, H: shown.includes('H') ? [12, 0] : null }
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 9 && st < 9.2 ? [P5_BH] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND5 = {
    text: '{{t|В треугольнике $ABC$}} {{h|продолжения высоты $CC_1$ и биссектрисы $BB_1$ пересекают описанную окружность в точках $N$ и $M$ соответственно,}} {{ang|$\\angle ABC = 40°$, $\\angle ACB = 85°$.}}\n{{a|а) Докажите, что $BM = CN$.}}\n{{b|б) Прямые $BC$ и $MN$ пересекаются в точке $D$. Найдите площадь треугольника $BDN$, если его высота $BH$ равна $6$.}}',
    colors: { t: C.blue, h: C.orange, ang: C.green, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND5D = { ...COND5, only: true }
const S5: Scene[] = [
    condDrawScene({
        text: COND5.text, colors: COND5.colors, init: T5(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T5(1), wait: 3300 },
                { ask: { round: askRound('Описанная окружность —', ['Проходит через A, B и C', 'Касается сторон', 'С центром A', 'Лежит внутри'], 'Описанная проходит через вершины'), onCorrect: T5(2) } },
            ],
            h: [
                { patch: T5(3), wait: 2200 },
                { patch: T5(3.5), wait: 1200 },
                { tapAsk: { prompt: 'Отметь продолжения: нажми на B₁M и на C₁N', ids: ['b1m', 'c1n'], patch: (f) => T5(f.length === 2 ? 3.8 : 3.6, 0, { ext: f }) } },
            ],
            ang: [
                { patch: T5(4), wait: 1500 },
                { ask: { round: askRound('Угол A в этом треугольнике?', ['55°', '45°', '125°', '65°'], '180° − 40° − 85°'), onCorrect: T5(4.5) } },
            ],
            a: [
                { patch: T5(5), wait: 1200 },
                { loop: [['bm', C.purple], ['cn', C.orange]].map(([id, c], i) => ({ patch: T5(5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Хорда BM', next: 'Вижу дугу BM', parts: [
            deck(T5(5, 5), [
                pause(500), upd(T5(6, 5)), pause(900),
                look('Равные хорды в окружности.\nЧто равно у них?', ['Дуги, которые они стягивают', 'Расстояния до других хорд', 'Только углы', 'Ничего'], 'Хорда и дуга — пара'),
                tap({ prompt: <>Нажми на <Mk c={C.purple}>два угла</Mk>, на которые биссектриса делит угол B</>, answers: ['a1', 'a2'], ok: 'По 20°: это вписанные углы', why: () => 'Нужны углы при B, на которые делит биссектриса', patch: (f) => (f.length === 2 ? T5(6.2, 6) : T5(6, 6)) }),
                look('Вписанный угол 20°.\nДуга под ним?', ['40°', '20°', '10°', '80°'], 'Дуга вдвое больше', T5(6.5, 6.2)),
            ], 420, COND5D),
        ],
    },
    {
        title: 'Хорда CN', next: 'Вижу, что BM = CN', parts: [
            deck(T5(6.5, 6.5), [
                pause(500), upd(T5(7, 6.5)), pause(900),
                look('В прямоугольном треугольнике BCC₁ угол B = 40°.\nУгол BCN =', ['50°', '40°', '90°', '130°'], '90° − 40°', T5(7.2, 7)),
                look('Дуга BN под углом 50° =', ['100°', '50°', '25°', '130°'], 'Вдвое больше', T5(7.5, 7.2)),
                look('Дуга AB под углом C = 85° равна 170°.\nДуга AN =', ['70°', '100°', '85°', '170°'], '170° − 100°', T5(8, 7.5)),
                look('Дуга BM = 110° + 40° =\n= 150°.\nДуга CN = 80° + 70° =', ['150°', '110°', '100°', '170°'], 'Складываем дуги', T5(8.5, 8)),
                pause(700), line(<>Дуги по 150° равны, значит и хорды <Mk c={C.green}>BM = CN</Mk></>, 3200),
            ], 420, COND5D),
        ],
    },
    {
        title: 'Угол D', next: 'Угол D = 30°', parts: [
            deck(T5(8.5, 8.5), [
                pause(500), upd(T5(9, 8.5)), pause(1100),
                look('Площадь = ½ · основание · высота.\nЧто ещё нужно?', ['Основание DN', 'Радиус', 'Угол B', 'Сторона AC'], 'Высота BH уже дана'),
                look('D лежит вне окружности, секущие DB и DN.\nУгол D равен…', ['Полуразности дуг', 'Полусумме дуг', 'Дуге', 'Двум дугам'], 'Угол вне круга'),
                look('Какие дуги вычитаем?', ['BN = 100° и CM = 40°', 'BM и CN', 'AB и AC', 'BC и MN'], 'Большая и меньшая, что «зажаты» между секущими'),
                look('Угол D = (100° − 40°) : 2 =\n= \n= ', ['30°', '70°', '140°', '60°'], '60° : 2', T5(9.5, 9)),
            ], 420, COND5D),
        ],
    },
    {
        title: 'Площадь BDN', next: 'Площадь 36', parts: [
            deck(T5(9.5, 9.5), [
                pause(500), upd(T5(10, 9.5)), pause(700),
                look('Угол N — вписанный на дугу MB = 150°.\nОн равен', ['75°', '150°', '30°', '50°'], 'Вдвое меньше дуги', T5(10.5, 10)),
                look('В треугольнике BDN углы D = 30°, N =\n= \n= 75°.\nУгол B =', ['75°', '60°', '30°', '90°'], '180° − 105°'),
                line(<>Два угла по 75°: <Mk c={C.green}>DB = DN</Mk></>, 3000), pause(500),
                upd(T5(11, 10.5)), pause(900),
                look('В прямоугольном BDH угол D = 30°, BH =\n= \n= 6.\nDB =', ['12', '6', '6√3', '3'], 'Катет против 30° вдвое меньше гипотенузы'),
                look('Площадь = ½ · DN · BH = ½ · 12 · 6 =\n= \n= ', ['36', '72', '18', '48'], '12 · 6 : 2'),
            ], 420, COND5D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равные дуги: равные хорды', 'Угол вне круга: полуразность дуг (100° и 40° дают 30°)', 'Катет против 30° вдвое меньше гипотенузы: 6 и 12'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Площадь 36', parts: [
            deck(T5(5, 5), [
                upd(T5(6.5, 5)), line(<MathText>Биссектриса: углы по 20°, дуга BM = 150°</MathText>), ack('Понял, дуга BM = 150°'),
                upd(T5(8.5, 6.5)), line(<MathText>Высота: угол 50°, дуга CN = 150°. Хорды равны</MathText>), ack('Понял, BM = CN'),
                upd(T5(9.5, 8.5)), line(<MathText>Угол вне круга: (100° − 40°) : 2 = 30°</MathText>), ack('Понял, угол D = 30°'),
                upd(T5(11, 9.5)), line(<MathText>DB = DN = 12, площадь ½ · 12 · 6 = 36</MathText>, 1500),
            ], 420, COND5D),
        ],
    },
]
export const P17_HEIGHT_BIS: SceneLesson = {
    question: 'ЕГЭ 17: высота и биссектриса в описанной окружности',
    mascot: 'Высота и биссектриса',
    last: 'Задача решена',
    scenes: S5,
    trials: [dessert('Хорды и дуги', ['Угол вне круга, а мне хорошо', 'Дуги равны, я спокоен', 'Биссектриса пополам, и я тоже', 'Высота взята, баллы тоже'])],
}

// ===== Задача 6. Параллелограмм, ∠BAC = 2∠CAD, биссектриса AL, AE = CE; tg BCA = 1/2, AC = 8 =====
// Чертёж рисуется прямо при чтении условия. Стадии (st): 1 стороны и вершины; 2 диагональ AC и дуги; 2.5 подписи α, 2α;
// 3 биссектриса AL и точка L; 3.5 подписи α, α; 4 продолжение DE и точка E; 4.5 отрезки AE = CE; 5 подсветка AL, BC, AB, AC;
// (2 AC; 2.2 дуга CAD = α; 2.4 дуга BAC с «?»; 2.5 «?» → 2α; 3 биссектриса AL; 3.2 две дуги с «?»; 3.5 «?» → α)
// 5.8 то же без подсветки и без E (пункт а); 6 стороны BC, AD параллельны; 7 углы CAD и BCA; 8 BCA = α;
// 8.5 пункт б (E снова на чертеже); 9 равные AL и LC; 10 высота LK; 11 угол ACE = 2α.
// base — стадия, до которой элементы уже были на чертеже: их рисуем сразу, без анимации.
const P_AC = '$AC=8$', P_TG = '$\\operatorname{tg}\\alpha=\\tfrac12$', P_KC = '$KC=4$', P_LK = '$LK=2$', P_TG2 = '$\\operatorname{tg}2\\alpha=\\tfrac43$', P_EK = '$EK=\\tfrac{16}{3}$'
const T6 = (st: number, base = 0, ex: { ae?: boolean; ce?: boolean; bounce?: FSpec['bounce'] } = {}): FSpec => {
    const t = 0.5, al = Math.atan(t)
    const A: P2 = [0, 0], Cc: P2 = [8, 0]
    const AB = (8 * Math.sin(al)) / Math.sin(Math.PI - 3 * al)
    const B: P2 = [AB * Math.cos(2 * al), AB * Math.sin(2 * al)]
    const D: P2 = [8 - B[0], -B[1]]
    const L: P2 = [4, 2], Kp: P2 = [4, 0]
    const VB: [number, number] = [350, 300]
    const { pts, s } = fit({ A, B, C: Cc, D, L, K: Kp }, VB, 18)
    pts.E = [pts.K[0], pts.K[1] + (16 / 3) * s]
    const segs: NonNullable<FSpec['segs']> = []
    const angs: NonNullable<FSpec['angs']> = []
    const ticks: NonNullable<FSpec['ticks']> = []
    const texts: NonNullable<FSpec['texts']> = []
    const dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    const still: string[] = []
    // reg — запоминаем, что к стадии base уже было на чертеже
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const showE = st >= 4
    // в решении пункта «а» E и равные отрезки остаются на чертеже, но бледные: нужны для целостности, смотреть на них не надо
    let pale: string[] | undefined = st >= 5.8 && st < 8.5 ? ['de', 'ae', 'ce', 'E', 'tAE', 'tCE'] : undefined
    const parC = st >= 6 && st < 8.2 ? C.teal : undefined
    const parC2 = st >= 12 && st < 13 ? C.teal : undefined // AB ∥ CD в решении пункта «б»
    let cf: string[] = [], focus: string[] | undefined
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0, c: parC2 }, { a: 'B', b: 'C', id: 'bc', d: 0.55, c: parC }, { a: 'C', b: 'D', id: 'cd', d: 1.1 }, { a: 'A', b: 'D', id: 'ad', d: 1.65, c: parC })
        shown.push('A', 'B', 'C', 'D'); cf = ['par']; reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 2) { segs.push({ a: 'A', b: 'C', id: 'ac', d: 0 }); cf = ['ang']; reg(2, 'ac') }
    if (st >= 2.2) { angs.push({ at: 'A', a: 'C', b: 'D', c: C.blue, r: 34, label: 'α', id: 'cad' }); reg(2.2, 'cad') }
    if (st >= 2.4 && st < 3.5) { angs.push({ at: 'A', a: 'B', b: 'C', c: C.orange, r: 46, lr: st >= 3.2 ? 104 : undefined, noArc: st >= 3.2, label: st >= 2.5 ? '2α' : '?', id: 'bac' }); reg(2.4, 'bac') }
    if (st >= 3) { segs.push({ a: 'A', b: 'L', c: C.purple, w: 4, id: 'al', d: 0 }); cf = ['bis']; reg(3, 'al') }
    if (st >= 3.1) { shown.push('L'); dots.push({ p: 'L' }); reg(3.1, 'L') }
    if (st >= 3.2) {
        angs.push({ at: 'A', a: 'B', b: 'L', c: C.blue, r: 40, label: st >= 3.5 ? 'α' : '?', id: 'bal' }, { at: 'A', a: 'L', b: 'C', c: C.blue, r: 40, label: st >= 3.5 ? 'α' : '?', id: 'lac' })
        reg(3.2, 'bal', 'lac')
    }
    if (showE) {
        shown.push('E'); dots.push({ p: 'E' }); cf = st < 5 ? ['ext'] : cf; reg(4, 'de', 'E')
        segs.push({ a: 'D', b: 'E', id: 'de', d: 0 })
        if (st >= 4.2) {
            const aeOn = st >= 4.5 || st >= 8.5 || !!ex.ae, ceOn = st >= 4.5 || st >= 8.5 || !!ex.ce
            segs.push({ a: 'A', b: 'E', c: aeOn ? C.orange : undefined, w: 4, id: 'ae', d: 0 }, { a: 'C', b: 'E', c: ceOn ? C.orange : undefined, w: 4, id: 'ce', d: 0.1 })
            if (aeOn) ticks.push({ a: 'A', b: 'E', n: 1, c: C.orange })
            if (ceOn) ticks.push({ a: 'C', b: 'E', n: 1, c: C.orange })
            reg(4.2, 'ae', 'ce')
            if (4.5 <= base) still.push('tAE', 'tCE')
        }
    }
    if (st >= 5 && st < 5.8) { cf = ['a']; focus = ['ab', 'bc', 'cd', 'ad', 'ac', 'al', 'de', 'ae', 'ce', 'ticks'] }
    if (st >= 5.8 && st < 8.5) cf = ['a']
    if (st >= 6 && st < 8.2) { cf = ['par']; focus = ['bc', 'ad'] }
    if (st >= 7) {
        angs.push({ at: 'C', a: 'B', b: 'A', c: '#8FA3AF', r: 34, label: '?', id: 'bca' }); focus = ['bc', 'ad', 'ac', 'bca', 'cad']; reg(7, 'bca')
    }
    if (st >= 8) { const k = angs.findIndex((x) => x.id === 'bca'); angs[k] = { ...angs[k], c: C.blue, label: 'α' } }
    if (st >= 8.2) focus = undefined
    let polys: FSpec['polys']
    if (st >= 8.21 && st < 8.5) polys = [{ id: 'tCBA', pts: ['C', 'B', 'A'], c: C.orange, on: st >= 8.25 }, { id: 'tABL', pts: ['A', 'B', 'L'], c: C.teal, on: st >= 8.23 }]
    if (st >= 8.27 && st < 8.5) angs.push({ at: 'B', a: 'A', b: 'C', c: GOLD, r: 30, arcs: 2, id: 'abc' })
    if (st >= 8.5) cf = ['b']
    // ---- пункт б: посылки по порядку, следствие в конце ----
    // 8.6 треугольник ALC; 9 AL = LC; 9.5 четырёхугольник EALC; 10 линия LE; 10.4 точка K; 10.6 AK = KC; 10.8 AC = 8; 10.9 AK = 4; 11 KC = 4;
    // 11.5 треугольник LKC; 11.7 прямой угол; 11.9 LK = 2; 12 угол ACE (AB ∥ CD); 12.5 ACE = 2α; 13 tg 2α; 13.2 треугольник EKC; 13.5 EK = 16/3; 14 вся LE
    if (st >= 8.6) { segs.push({ a: 'L', b: 'C', id: 'lc', d: 0 }); reg(8.6, 'lc') }
    if (st >= 9) { ticks.push({ a: 'A', b: 'L', n: 2, c: C.green }, { a: 'L', b: 'C', n: 2, c: C.green }); reg(9, 'tAL', 'tLC') }
    if (st >= 10) { segs.push({ a: 'L', b: 'E', c: C.purple, w: 4, id: 'le', d: 0 }); reg(10, 'le') }
    if (st >= 10.4) { shown.push('K'); dots.push({ p: 'K' }); reg(10.4, 'K') }
    if (st >= 10.6) { ticks.push({ a: 'A', b: 'K', n: 3, c: C.blue }, { a: 'K', b: 'C', n: 3, c: C.blue }); reg(10.6, 'tAK', 'tKC') }
    if (st >= 11.5 && st < 14) { segs.push({ a: 'K', b: 'C', id: 'kc', d: 0 }); reg(11.5, 'kc') }
    if (st >= 11.5) { segs.push({ a: 'L', b: 'K', c: st >= 14 ? C.green : C.purple, w: 4, id: 'lk', d: 0 }); reg(11.5, 'lk') }
    if (st >= 13) { segs.push({ a: 'K', b: 'E', c: st >= 14 ? C.orange : C.purple, w: 4, id: 'ke', d: 0 }); reg(13, 'ke') }
    if (st >= 12 && st < 13) segs.push({ a: 'C', b: 'D', c: C.teal, w: 4, id: 'cd2', d: 0 })
    const kx = pts.K[0], ky = pts.K[1]
    if (st >= 10.8 && st < 10.9) texts.push({ x: pts.A[0] + (pts.C[0] - pts.A[0]) * 0.3, y: ky + 22, t: 'AC = 8', c: GOLD, size: 17 })
    if (st >= 10.9 && st < 11.5) texts.push({ x: pts.A[0] + (kx - pts.A[0]) * 0.5, y: ky + 22, t: '4', c: C.blue, size: 18 })
    if ((st >= 11 && st < 12) || (st >= 13 && st < 14)) texts.push({ x: kx + (pts.C[0] - kx) * 0.5, y: ky + 22, t: '4', c: C.blue, size: 18 })
    if ((st >= 11.9 && st < 12) || st >= 14) texts.push({ x: kx + 14, y: (ky + pts.L[1]) / 2, t: '2', c: C.green, size: 18 })
    if (st >= 13.5) texts.push({ x: kx + 20, y: (ky + pts.E[1]) / 2, t: '16/3', c: C.orange, size: 16 })
    if (st >= 11.7) { angs.push({ at: 'K', a: 'L', b: 'C', c: GOLD, right: true, id: 'lkc' }); reg(11.7, 'lkc') }
    if (st >= 13.2) { angs.push({ at: 'K', a: 'E', b: 'C', c: C.orange, right: true, id: 'ekc' }); reg(13.2, 'ekc') }
    if (st >= 12 && st < 13) angs.push({ at: 'A', a: 'B', b: 'C', c: C.orange, r: 52, lr: 104, label: '2α', id: 'bac' })
    if (st >= 12) angs.push({ at: 'C', a: 'A', b: 'E', c: C.orange, r: 34, label: st >= 12.5 ? '2α' : '?', id: 'ace' })
    const padC: string[] = []
    if (st >= 8.6) padC.push(P_AC, P_TG)
    if (st >= 11) padC.push(P_KC)
    if (st >= 11.9) padC.push(P_LK)
    if (st >= 13) padC.push(P_TG2)
    if (st >= 13.5) padC.push(P_EK)
    const hot: string[] = []
    if (st >= 10.8 && st < 10.9) hot.push(P_AC)
    if (st >= 11.7 && st < 11.9) hot.push(P_TG, P_KC)
    if (st >= 12.6 && st < 12.7) hot.push(P_TG)
    if (st >= 13.2 && st < 13.5) hot.push(P_KC, P_TG2)
    if (st >= 14 && st < 14.2) hot.push(P_LK, P_EK)
    if (st >= 14.5) texts.push({ x: kx - 34, y: (pts.L[1] + pts.E[1]) / 2, t: '22/3', c: GOLD, size: 18 })
    if (st >= 8.6 && st < 9.5) pale = ['ab', 'bc', 'ad', 'cd', 'de', 'ae', 'ce', 'B', 'D', 'E', 'tAE', 'tCE', 'bal', 'cad']
    else if (st >= 9.5 && st < 10.4) pale = ['ab', 'bc', 'ad', 'cd', 'ac', 'B', 'D', 'bal', 'cad', 'lac', 'bca']
    else if (st >= 10.4 && st < 11.5) pale = ['ab', 'bc', 'ad', 'cd', 'B', 'D', 'bal', 'cad', 'lac', 'bca']
    else if (st >= 11.5 && st < 12) pale = ['ab', 'bc', 'ad', 'cd', 'de', 'ae', 'ce', 'le', 'ac', 'al', 'A', 'B', 'D', 'E', 'tAE', 'tCE', 'tAL', 'tAK', 'bal', 'cad', 'lac']
    else if (st >= 12 && st < 13) pale = ['bc', 'ad', 'ae', 'tAE', 'al', 'lc', 'le', 'lk', 'L', 'K', 'tAL', 'tLC', 'tAK', 'tKC', 'bal', 'cad', 'lac', 'bca', 'lkc']
    else if (st >= 13 && st < 14) pale = ['ab', 'bc', 'ad', 'cd', 'ac', 'ae', 'al', 'lc', 'le', 'lk', 'A', 'B', 'D', 'L', 'tAE', 'tAL', 'tLC', 'tAK', 'bal', 'cad', 'lac', 'bca', 'lkc']
    else if (st >= 14) pale = ['al', 'ab', 'bc', 'ad', 'cd', 'de', 'ae', 'ce', 'ac', 'B', 'D', 'tAE', 'tCE', 'tAL', 'tLC', 'tAK', 'tKC', 'bal', 'cad', 'lac', 'bca', 'lkc', 'ace', 'ekc']
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), K: shown.includes('K') ? [10, 12] : null }
    const view = viewOf(pts, showE ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D'], 17, 26)
    return { vb: VB, view, pts, segs, angs, ticks, texts, dots, names, focus, cf, still, polys, pale, pad: padC.length ? padC : undefined, padHot: hot.length ? hot : undefined, lbl: st < 2 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND6 = {
    text: '{{par|В параллелограмме $ABCD$}} {{ang|угол $BAC$ вдвое больше угла $CAD$}}. {{bis|Биссектриса угла $BAC$ пересекает отрезок $BC$ в точке $L$}}. {{ext|На продолжении стороны $CD$ за точку $D$ выбрана такая точка $E$, что $AE = CE$}}.\n{{a|а) Докажите, что $AL \\cdot BC = AB \\cdot AC$.}}\n{{b|б) Найдите $EL$, если $AC = 8$, $\\operatorname{tg}\\angle BCA = \\tfrac{1}{2}$.}}',
    colors: { par: C.teal, ang: C.blue, bis: C.purple, ext: C.orange, a: GOLD, b: C.green } as Record<string, string>,
}
// Знак параллельности: две наклонные чёрточки (шрифтовой «∥» мелкий и сливается в одну)
export const Par = () => (
    <span className="inline-flex items-center gap-[4px] mx-2 align-middle">
        {[0, 1].map((i) => <span key={i} className="inline-block h-[0.95em] w-[3px] rounded-sm bg-[#F2F7FB] -skew-x-[16deg]" />)}
    </span>
)
export const lookRow = (prompt: string, options: string[], hint: string, onCorrect?: Partial<FSpec>) => choice({ prompt, options, correct: options[0], hint, row: true, small: true }, onCorrect)
// Подстановка в формулу: сначала буквы, потом на месте tg α баунсом появляются 1/2
const TG_LET = '$$\\operatorname{tg}2\\alpha=\\dfrac{2\\cdot\\operatorname{tg}\\alpha}{1-\\operatorname{tg}\\alpha\\cdot\\operatorname{tg}\\alpha}$$'
const H = `\\textcolor{${GOLD}}{\\frac12}`
const TG_NUM = `$$\\operatorname{tg}2\\alpha=\\dfrac{2\\cdot ${H}}{1-${H}\\cdot ${H}}$$`
const SubFormula = () => {
    const [on, setOn] = useState(false)
    useEffect(() => { const t = setTimeout(() => setOn(true), 1100); return () => clearTimeout(t) }, [])
    return on
        ? <motion.div key="n" initial={{ scale: 0.8, opacity: 0.2 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}><MathText>{TG_NUM}</MathText></motion.div>
        : <MathText>{TG_LET}</MathText>
}
const COND6D = { ...COND6, only: true }
const S6 = [
    condDrawScene({
        text: COND6.text, colors: COND6.colors, init: T6(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            par: [{ patch: T6(1), wait: 4800 }],
            ang: [
                { patch: T6(2), wait: 1100 },
                { patch: T6(2.2), wait: 1300 },
                { patch: T6(2.4), wait: 600 },
                { ask: { round: askRound('Пусть ∠CAD = α. Тогда ∠BAC =', ['2α', 'α', 'α : 2', '90°'], '«Вдвое больше»'), onCorrect: T6(2.5) } },
            ],
            bis: [
                { patch: T6(3), wait: 1000 },
                { patch: T6(3.1), wait: 1100 },
                { ask: { round: askRound('Биссектриса делит угол', ['пополам', 'на три части', 'как 1 : 2', 'под 90°'], 'Делит на две равные части'), onCorrect: T6(3.2) } },
                { ask: { round: askRound('Угол 2α пополам. Каждая часть =', ['α', '2α', '4α', '90°'], '2α : 2'), onCorrect: T6(3.5) } },
            ],
            ext: [
                { patch: T6(4), wait: 1500 },
                { patch: T6(4.2), wait: 900 },
                { tapAsk: { prompt: 'Отметь равные отрезки: нажми на AE и на CE', ids: ['ae', 'ce'], patch: (f) => T6(f.length === 2 ? 4.5 : 4.2, 0, { ae: f.includes('ae'), ce: f.includes('ce') }) } },
            ],
            a: [
                { patch: T6(5), wait: 900 },
                { loop: [['al', C.purple, 800], ['bc', C.green, 1700], ['ab', C.orange, 800], ['ac', GOLD, 2200]].map(([id, c, w], i) => ({ patch: T6(5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: w as number })) },
            ],
        },
    }),
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T6(5.8, 5.8), [
                upd(T6(6, 5.8)), pause(700),
                look('Стороны BC и AD', ['параллельны', 'перпендикулярны', 'пересекаются', 'совпадают'], 'Это параллелограмм'),
                upd(T6(7, 5.8)), pause(700),
                look('Углы CAD и BCA — это', ['накрест лежащие', 'вертикальные', 'смежные', 'односторонние'], 'Они по разные стороны от AC'),
                look('Накрест лежащие равны.\n∠BCA =', ['α', '2α', '90°', 'α : 2'], 'Как ∠CAD', T6(8, 5.8)),
                pause(500), upd(T6(8.2, 5.8)),
                upd(T6(8.21, 5.8)), pause(600),
                tap({ prompt: <>Посмотрим на треугольник. Нажми на <Mk c={C.teal}>треугольник ABL</Mk></>, answers: ['tABL'], ok: 'Треугольник ABL: стороны AB и AL', why: () => 'Нужен треугольник с вершинами A, B и L' }),
                upd(T6(8.23, 5.8)), pause(500),
                tap({ prompt: <>А теперь на <Mk c={C.orange}>треугольник CBA</Mk>: в нём стороны BC и AC</>, answers: ['tCBA'], ok: 'Треугольник CBA — большой', why: () => 'Нужен большой треугольник с вершинами C, B и A' }),
                upd(T6(8.25, 5.8)), pause(500),
                tap({ prompt: <>Что у них <Mk c={C.blue}>равно</Mk>? Нажми на равные углы</>, answers: ['bal', 'bca'], ok: 'Оба угла по α', why: () => 'Ищем два угла по α' }),
                look('Есть ещё общий угол.\nОн при вершине', ['B', 'A', 'C', 'L'], 'Он входит в оба треугольника', T6(8.27, 5.8)),
                look('Два угла равны двум углам.\nТреугольники', ['подобны', 'равны', 'прямоугольные', 'равнобедренные'], 'Признак подобия'),
                look('ABL подобен', ['CBA', 'ABC', 'BCA', 'CAB'], 'A ↔ C, B ↔ B, L ↔ A'),
                ratio({
                    tri: ['ABL', 'CBA'], tiles: ['CB', 'BL', 'CA', 'AB', 'BA', 'AL'], keep: [0, 2],
                    hints: ['Первые две буквы', 'Вторые две буквы', 'Первая и третья буквы'],
                    fracs: [{ n: 'AB', d: 'CB', idx: [0, 1] }, { n: 'BL', d: 'BA', idx: [1, 2] }, { n: 'AL', d: 'CA', idx: [0, 2] }],
                    after: askRound('Из этого следует', ['AL · BC = AB · AC', 'AL · AB = BC · AC', 'AL = AB', 'BC = AC'], 'Перемножаем накрест'),
                }),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Треугольник ALC', next: 'Вижу AL = LC', parts: [
            deck(T6(8.5, 8.5), [
                pause(900), upd(T6(8.6, 8.5)), pause(700),
                tap({ prompt: <>Посмотрим на треугольник ALC. Нажми на <Mk c={C.blue}>равные</Mk> углы</>, answers: ['lac', 'bca'], ok: 'Оба угла по α', why: () => 'Ищем два угла по α' }),
                look('Два угла равны.\nТреугольник ALC', ['равнобедренный', 'прямоугольный', 'равносторонний', 'тупоугольный'], 'Есть два равных угла'),
                tap({ prompt: <>Какие стороны <Mk c={C.green}>равны</Mk>? Нажми на них</>, answers: ['al', 'lc'], ok: 'AL = LC', why: () => 'Равны стороны против равных углов',
                    patch: (f) => f.length === 2 ? T6(9, 8.6) : T6(8.6, 8.6) }),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Четырёхугольник EALC', next: 'K — середина AC', parts: [
            deck(T6(9, 9), [
                upd(T6(9.5, 9)), pause(700),
                look('Четырёхугольник EALC: верхние стороны равны, нижние тоже.\nСоединим вершины, проведём', ['LE', 'BE', 'AB', 'LD'], 'Ещё не соединены L и E', T6(10, 9.5)),
                pause(600),
                look('Треугольники ALE и CLE: AL = CL, AE =\n= \n= CE и общая сторона', ['LE', 'AC', 'AB', 'CD'], 'Сторона, которая у обоих'),
                look('Три стороны равны.\nТреугольники', ['равны', 'подобны', 'прямоугольные', 'равнобедренные'], 'Три стороны равны трём сторонам'),
                pause(400), upd(T6(10.4, 10)), pause(600),
                look('LE делит AC в точке K.\nРавные треугольники делят её пополам: K —', ['середина AC', 'конец AC', 'треть AC', 'продолжение AC'], 'Пополам — это середина', T6(10.6, 10.4)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Длина KC', next: 'KC = 4', parts: [
            deck(T6(10.6, 10.6), [
                upd(T6(10.8, 10.6)), pause(900),
                look('AC = 8, K — середина.\nAK =', ['4', '8', '2', '16'], '8 : 2', T6(10.9, 10.8)),
                look('И вторая половинка.\nKC =', ['4', '8', '2', '16'], 'Те же 8 : 2', T6(11, 10.9)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Угол LKC', next: 'Вижу прямой угол', parts: [
            deck(T6(11, 11), [
                upd(T6(11.5, 11)), pause(800),
                look('K — середина AC.\nЗначит, LK в треугольнике ALC —', ['медиана', 'диагональ', 'радиус', 'хорда'], 'Отрезок в середину стороны'),
                look('В равнобедренном треугольнике медиана — ещё и', ['высота', 'радиус', 'диагональ', 'хорда'], 'Она падает под прямым углом'),
                look('Высота даёт угол LKC.\nОн', ['прямой', 'острый', 'тупой', 'развёрнутый'], 'Высота перпендикулярна основанию', T6(11.7, 11.5)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Длина LK', next: 'LK = 2', parts: [
            deck(T6(11.7, 11.7), [
                look('В прямоугольном треугольнике LKC $\\operatorname{tg}\\alpha$ —', ['$\\dfrac{LK}{KC}$', '$\\dfrac{KC}{LK}$', '$LK \\cdot KC$', '$LK + KC$'], 'Противолежащий катет делим на прилежащий'),
                look('$$\\dfrac{LK}{4}=\\dfrac{1}{2}$$ Умножим обе части на', ['4', '2', 'LK', '8'], 'Чтобы убрать 4 из знаменателя'),
                look('$$LK=\\dfrac{1}{2}\\cdot 4=$$', ['2', '4', '8', '1'], 'Половина от 4', T6(11.9, 11.7)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Угол ACE', next: 'Вижу ∠ACE = 2α', parts: [
            deck(T6(11.9, 11.9), [
                pause(300), upd(T6(12, 11.9)), pause(800),
                tap({ prompt: <><i>AB</i><Par /><i>CD</i>. Нажми на угол, <Mk c={C.orange}>накрест лежащий</Mk> с BAC (он 2α)</>, answers: ['ace'], ok: '∠ACE = 2α', why: () => 'Нужен угол при C между AC и CE',
                    patch: (f) => f.length ? T6(12.5, 12) : T6(12, 12) }),
            ], 420, COND6D),
        ],
    },
    {
        title: 'tg 2α', next: 'tg 2α = 4/3', parts: [
            deck(T6(12.5, 12.5), [
                upd(T6(12.6, 12.5)), pause(500),
                lookRow(TG_LET + ' Чему равен $\\operatorname{tg}\\alpha$? Смотри в шпаргалку', ['$\\tfrac12$', '2', '1', '$\\tfrac43$'], 'Он записан в шпаргалке', T6(12.7, 12.6)),
                line(<SubFormula />, 2600),
                lookRow(TG_NUM + ' Числитель: $2\\cdot\\frac12=$', ['1', '2', '$\\tfrac14$', '$\\tfrac12$'], 'Два раза по половинке'),
                lookRow('$$\\operatorname{tg}2\\alpha=\\dfrac{1}{1-\\frac12\\cdot\\frac12}$$ Знаменатель: $1-\\tfrac14=$', ['$\\tfrac34$', '$\\tfrac14$', '$\\tfrac12$', '0'], 'Целое минус четверть'),
                lookRow('$$\\operatorname{tg}2\\alpha=\\dfrac{1}{\\frac34}=$$', ['$\\tfrac43$', '$\\tfrac34$', '1', '3'], 'Единицу делим на три четверти', T6(13, 12.7)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Длина EK', next: 'EK = 16/3', parts: [
            deck(T6(13, 13), [
                upd(T6(13.2, 13)), pause(800),
                lookRow('В прямоугольном треугольнике EKC $\\operatorname{tg}2\\alpha$ —', ['$\\dfrac{EK}{KC}$', '$\\dfrac{KC}{EK}$', '$EK \\cdot KC$', '$EK + KC$'], 'Противолежащий катет делим на прилежащий'),
                lookRow('$$\\operatorname{tg}2\\alpha=\\dfrac{EK}{KC}=\\dfrac{EK}{4}=\\dfrac{4}{3}$$ Умножим обе части на', ['4', '3', 'EK', '8'], 'Чтобы убрать 4 из знаменателя'),
                lookRow('$$EK=\\dfrac{4}{3}\\cdot 4=$$', ['$\\tfrac{16}{3}$', '8', '4', '12'], 'Четыре умножить на 4 и разделить на 3', T6(13.5, 13.2)),
            ], 420, COND6D),
        ],
    },
    {
        title: 'Длина EL', next: 'Пункт б) готов', parts: [
            deck(T6(13.5, 13.5), [
                upd(T6(14, 13.5)), pause(900),
                lookRow('EL состоит из двух отрезков.\nEL =', ['EK + KL', 'EK · KL', 'EK − KL', 'EK : KL'], 'Целое — это сумма кусочков', T6(14.2, 14)),
                lookRow('$$EL=\\dfrac{16}{3}+2=$$', ['$\\tfrac{22}{3}$', '$\\tfrac{16}{3}$', '6', '8'], 'Двойка — это шесть третей', T6(14.5, 14.2)),
            ], 420, COND6D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Накрест лежащие углы равны', 'Два равных угла: треугольник равнобедренный', 'В равнобедренном треугольнике медиана — ещё и высота', 'tg 2α при tg α = 1/2: 4/3'] },
        ],
    },
    {
        title: 'Весь путь', next: 'EL = 22/3', parts: [
            deck(T6(8.6, 8.6), [
                upd(T6(9, 9)), line(<MathText>Два угла по α: AL = LC</MathText>), ack('Понял, AL = LC'),
                upd(T6(10.6, 10.6)), line(<MathText>LE делит AC пополам</MathText>), ack('Понял, K — середина'),
                upd(T6(11.7, 11.7)), line(<MathText>Медиана — ещё и высота: угол прямой</MathText>), ack('Понял, угол прямой'),
                upd(T6(11.9, 11.9)), line(<MathText>tg α = 1/2 и KC = 4, значит LK = 2</MathText>), ack('Понял, LK = 2'),
                upd(T6(13, 13)), line(<MathText>Углы 2α, tg 2α = 4/3</MathText>), ack('Понял, tg 2α = 4/3'),
                upd(T6(13.5, 13.5)), line(<MathText>Из EKC: EK = 16/3</MathText>), ack('Понял, EK = 16/3'),
                upd(T6(14.5, 14.5)), line(<MathText>{'$EL=\\tfrac{16}{3}+2=\\tfrac{22}{3}$'}</MathText>, 1500),
            ], 420, COND6D),
        ],
    },
]
export const P17_PAR_BIS: SceneLesson = {
    question: 'ЕГЭ 17: параллелограмм и биссектриса',
    mascot: 'Параллелограмм и биссектриса',
    last: 'Задача решена',
    scenes: S6,
    // упражнения убраны (решение пользователя 2026-12-19): урок заканчивается быстрым повтором пути и одним десертом
    trials: [dessert('Двойной угол взят. Что дальше?', ['Двадцать две трети баллов', 'Удваиваю тангенс и уверенность', 'Делю диагональ и стресс пополам', 'Параллелограмм сошёлся, я тоже'])],
}
void pause
