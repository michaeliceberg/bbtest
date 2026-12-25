'use client'

// ЕГЭ 17 планиметрия, часть 3: вписанная окружность в равнобедренную трапецию, две касающиеся окружности, прямоугольник и перпендикуляр к диагонали.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, squint, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, look, viewOf } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

// ===== Задача 7. Вписанная окружность в равнобедренную трапецию: AN = 4, MN = 12 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 трапеция; 2 вписанная окружность; 2.5 точка M; 3 луч AM, точки N и K; 3.5 числа 4 и 12;
// 4 углы AMD и MCK (пункт а); 5 касательная AH; 5.5 AH = 8; 6 касательные из D; 6.5 DH = DM = 8; 7 AM = AD = 16; 7.5 углы при основании AMD; 8 они α;
// 9 угол MCK = α; пункт б: 10 CM = x; 11 основания.
const P7_AN = '$AN=4$', P7_MN = '$MN=12$'
const T7 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const h = Math.sqrt(12.8 ** 2 - 3.2 ** 2), r = h / 2
    const A: P2 = [0, 0], D: P2 = [16, 0], B: P2 = [3.2, h], Cc: P2 = [12.8, h], O: P2 = [8, r], H: P2 = [8, 0]
    const M: P2 = [14, 7.745966692414834], K: P2 = [22.4, h]
    const N: P2 = [M[0] * 0.25, M[1] * 0.25]
    const VB: [number, number] = [360, 210]
    const { pts, s } = fit({ A, B, C: Cc, D, K, M, N, H, O }, VB, 24)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2.5) cf = ['m']
    if (st >= 3) cf = ['ray']
    if (st >= 4) cf = ['a']
    if (st >= 10) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    const ad16 = st >= 7 && st < 10
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'A', b: 'D', id: 'ad', d: 1.5, c: ad16 ? C.orange : undefined, w: ad16 ? 4 : undefined })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 2) { circs.push({ c: 'O', r: r * s, id: 'circ' }); reg(2, 'circ') }
    if (st >= 2.5) { dots.push({ p: 'M' }); shown.push('M'); reg(2.5, 'M') }
    if (st >= 3) {
        segs.push({ a: 'A', b: 'K', id: 'ak', c: C.purple, w: 3, d: 0 }, { a: 'C', b: 'K', id: 'ck', d: 0.6 })
        dots.push({ p: 'N' }); shown.push('N', 'K'); reg(3, 'ak', 'ck', 'N', 'K')
    }
    if (st >= 3.5) {
        let [x, y] = lab(pts.A, pts.N, 0.5, -13); texts.push({ x, y, t: '4', c: C.green, size: 15 })
        ;[x, y] = lab(pts.N, pts.M, 0.5, -13); texts.push({ x, y, t: '12', c: C.green, size: 15 })
    }
    if (st >= 4 && st < 7.5) {
        angs.push({ at: 'M', a: 'A', b: 'D', c: GOLD, r: 20, id: 'aM0' }, { at: 'C', a: 'M', b: 'K', c: GOLD, r: 20, id: 'aC0' }); reg(4, 'aM0', 'aC0')
    }
    if (st >= 5) { dots.push({ p: 'H' }); shown.push('H'); segs.push({ a: 'A', b: 'H', id: 'ah', c: C.teal, w: 4, d: 0 }); reg(5, 'ah', 'H') }
    if (st >= 5.5) texts.push({ x: pts.H[0] - 16, y: pts.H[1] - 11, t: '8', c: C.green, size: 15 })
    if (st >= 6) {
        const g = st >= 6.5
        segs.push({ a: 'D', b: 'H', id: 'dh', d: 0, c: g ? C.green : undefined, w: g ? 4 : undefined }, { a: 'D', b: 'M', id: 'dm', d: 0, c: g ? C.green : undefined, w: g ? 4 : undefined }); reg(6, 'dh', 'dm')
    }
    if (st >= 6.5) { texts.push({ x: pts.H[0] + 16, y: pts.H[1] - 11, t: '8', c: C.green, size: 15 }); const [x, y] = lab(pts.D, pts.M, 0.5, 13); texts.push({ x, y, t: '8', c: C.green, size: 15 }) }
    if (ad16) {
        segs.push({ a: 'A', b: 'M', id: 'am', c: C.orange, w: 4, d: 0 }); ticks.push({ a: 'A', b: 'M', n: 2, c: C.orange }, { a: 'A', b: 'D', n: 2, c: C.orange }); reg(7, 'am', 'tAM', 'tAD')
    }
    if (st >= 7.5 && st < 10) angs.push({ at: 'D', a: 'A', b: 'M', c: C.blue, r: 24, label: st >= 8 ? 'α' : undefined, id: 'aD' }, { at: 'M', a: 'A', b: 'D', c: C.blue, r: 22, label: st >= 8 ? 'α' : undefined, id: 'aM' })
    if (st >= 9 && st < 10) angs.push({ at: 'C', a: 'M', b: 'K', c: C.blue, r: 22, label: 'α', id: 'aC' })
    if (st >= 10) {
        let [x, y] = lab(pts.C, pts.M, 0.5, 13); texts.push({ x, y, t: 'x', c: C.purple, size: 16 })
        ;[x, y] = lab(pts.D, pts.M, 0.5, 13); texts.push({ x, y, t: '8', c: C.green, size: 15 })
        texts.push({ x: pts.H[0] + 40, y: pts.H[1] + 17, t: '16', c: C.orange, size: 15 })
    }
    if (st >= 11) texts.push({ x: (pts.B[0] + pts.C[0]) / 2, y: pts.B[1] - 12, t: '9,6', c: C.green, size: 15 })
    let pale: string[] | undefined
    if (st >= 5 && st < 6) pale = ['ab', 'bc', 'ck', 'B', 'C', 'K', 'ak']
    if (st >= 6 && st < 7) pale = ['ab', 'bc', 'ck', 'B', 'C', 'K']
    if (st >= 7 && st < 9) pale = ['ab', 'bc', 'ck', 'B', 'C', 'K', 'dh', 'dm', 'ah', 'H']
    if (st >= 9 && st < 10) pale = ['ab', 'dh', 'dm', 'ah', 'H']
    if (st >= 10) pale = ['ab', 'ak', 'ck', 'ah', 'dh', 'am', 'K', 'N', 'H', 'tAM']
    const pad: string[] = []
    if (st >= 3.5) pad.push(P7_AN, P7_MN)
    const hot: string[] = []
    if (st >= 5 && st < 5.2) hot.push(P7_AN, P7_MN)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), N: shown.includes('N') ? [0, -14] : null, H: shown.includes('H') ? [0, 19] : null }
    return { vb: VB, view: viewOf(pts, ['A', 'B', 'C', 'D', 'K'], 18, 24), pts, circs, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: hot.length ? hot : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND7 = {
    text: '{{t|Окружность, вписанная в равнобедренную трапецию $ABCD$,}} {{m|касается её боковой стороны $CD$ в точке $M$.}} {{ray|Луч $AM$ вторично пересекает окружность в точке $N$, а прямую $BC$ в точке $K$, причём $AN = 4$, $MN = 12$.}}\n{{a|а) Докажите, что $\\angle AMD = \\angle MCK$.}}\n{{b|б) Найдите основания трапеции.}}',
    colors: { t: C.blue, m: C.orange, ray: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND7D = { ...COND7, only: true }
const S7: Scene[] = [
    condDrawScene({
        text: COND7.text, colors: COND7.colors, init: T7(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T7(1), wait: 3800 },
                { ask: { round: askRound('Окружность вписана в трапецию. С чем она граничит?', ['Касается всех четырёх сторон', 'Проходит через вершины', 'Касается только оснований', 'Пересекает стороны'], 'Вписанная касается каждой стороны'), onCorrect: T7(2) } },
            ],
            m: [
                { patch: T7(2.5), wait: 900 },
                { tapAsk: { prompt: 'Нажми на сторону, которой касается круг в M', ids: ['cd'], patch: (f) => T7(f.length ? 2.6 : 2.5) } },
            ],
            ray: [
                { patch: T7(3), wait: 1800 },
                { patch: T7(3.5), wait: 1400 },
            ],
            a: [
                { patch: T7(4), wait: 1200 },
                { loop: [1, 2].map((n) => ({ patch: T7(4, 0, { bounce: { id: 'cd', c: GOLD, n } }), wait: 2200 })) },
            ],
        },
    }),
    {
        title: 'Касательная и секущая', next: 'Вижу AH = 8', parts: [
            deck(T7(4, 4), [
                pause(500), upd(T7(5, 4)), pause(900),
                line(<TrickCard>Из одной точки: касательная и секущая.<br /><Gold>8 · 8 = 16 · 4</Gold></TrickCard>, 5200), pause(1000),
                look('Из A секущая AM = 16 и касательная AH.\nЧто применим?', ['Касательная в квадрате = вся секущая · внешняя часть', 'Теорему Фалеса', 'Среднюю линию', 'Пифагора'], 'Касательная и секущая из одной точки'),
                look('AH² = AM · AN = 16 · 4 =\n= \n= 64.\nAH =', ['8', '64', '16', '4'], 'Корень из 64', T7(5.5, 5)),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Треугольник AMD', next: 'Вижу равнобедренный AMD', parts: [
            deck(T7(5.5, 5.5), [
                pause(500), upd(T7(6, 5.5)), pause(800),
                look('Трапеция равнобедренная, H — середина AD.\nЧему равна AD?', ['16', '8', '32', '12'], '2 · AH'),
                tap({ prompt: <>Нажми на две равные <Mk c={C.green}>касательные</Mk> из D</>, answers: ['dh', 'dm'], ok: 'DH = DM = 8', why: () => 'Нужны два отрезка из D до точек касания', patch: (f) => (f.length === 2 ? T7(6.5, 6) : T7(6, 6)) }),
                pause(700), upd(T7(7, 6.5)), pause(800),
                look('AM = AD = 16.\nКакой треугольник AMD?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Две стороны по 16'),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T7(7, 7), [
                pause(500), upd(T7(7.5, 7)), pause(600),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>два равных угла</Mk> при основании AMD</>, answers: ['aD', 'aM'], ok: '∠AMD = ∠ADM = α', why: () => 'Нужны углы против равных сторон AM и AD', patch: (f) => (f.length === 2 ? T7(8, 7.5) : T7(7.5, 7.5)) }),
                pause(700), upd(T7(8.5, 8)), pause(300),
                look('Угол MCK и угол D: BC ∥ AD, секущая CD.\nОни…', ['Соответственные, равны', 'Односторонние', 'Вертикальные', 'Смежные'], 'K справа, D справа', T7(9, 8.5)),
                pause(900), line(<><Mk c={C.green}>∠MCK = ∠ADM = ∠AMD</Mk></>, 3000),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Основания', next: 'Основания 16 и 9,6', parts: [
            deck(T7(9, 9), [
                pause(500), upd(T7(10, 9)), pause(900),
                look('Одно основание нашли: AD = 16.\nЧто даёт теорема косинусов в AMD?', ['cos α = (16² + 8² − 16²) : (2 · 16 · 8) = 1/4', 'cos α = 1/2', 'sin α = 1/4', 'tg α = 4'], 'Три стороны: 16, 8, 16'),
                look('Пусть CM = x.\nКасательные из C и B.\nЧему равна BC?', ['2x', 'x', 'x + 8', '16 − x'], 'Круг касается BC в её середине'),
                look('Высота из C: основание E.\nDE = (AD − BC) : 2 = (16 − 2x) : 2 =\n= \n= ', ['8 − x', '8 + x', '16 − x', 'x'], 'Равнобедренная трапеция'),
                look('CD = x + 8. cos α =\n= DE : CD.\nУравнение?', ['(8 − x) : (8 + x) = 1/4', '(8 + x) : (8 − x) = 1/4', '8 · x = 1/4', 'x = 1/4'], 'Прилежащий катет на гипотенузу'),
                look('Решаем: 32 − 4x = 8 + x. x =\n= \n= ', ['4,8', '8', '2,4', '6'], '24 = 5x'),
                look('BC = 2x =', ['9,6', '4,8', '16', '12,8'], '2 · 4,8', T7(11, 10)),
            ], 420, COND7D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Касательная 8, вся секущая 16, внешняя часть 4: 8 · 8 = 16 · 4', 'Касательные из одной точки равны: 8 и 8', 'Косинус угла из трёх сторон: 16, 8, 16'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Основания 16 и 9,6', parts: [
            deck(T7(4, 4), [
                upd(T7(5.5, 4)), line(<MathText>Касательная и секущая: AH · AH = 16 · 4, AH = 8</MathText>), ack('Понял, AH = 8'),
                upd(T7(7, 5.5)), line(<MathText>Касательные из D по 8, AM = AD = 16</MathText>), ack('Понял, AMD равнобедренный'),
                upd(T7(9, 7)), line(<MathText>Углы при основании равны: ∠AMD = ∠MCK</MathText>), ack('Понял, пункт а) доказан'),
                upd(T7(11, 9)), line(<MathText>cos α = 1/4, x = 4,8: основания 16 и 9,6</MathText>, 1500),
            ], 420, COND7D),
        ],
    },
]
export const P17_INCIRCLE_TRAP: SceneLesson = {
    question: 'ЕГЭ 17: окружность, вписанная в трапецию',
    mascot: 'Круг в трапеции',
    last: 'Задача решена',
    scenes: S7,
    trials: [dessert('Круг в трапеции', ['Касаюсь всех сторон, как мечта', 'Вписался в трапецию, и в вуз тоже', 'Касательные равны, а нервы нет', 'Секущая быстрая, как утро'])],
}

// ===== Задача 8. Две окружности касаются внутренним образом; радиусы 3 и 4; AC = 4,8 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 две окружности и C; 1.5 малая синяя, большая оранжевая; 2 треугольник ABC; 2.5 прямой угол C; 3 углы по 45°;
// 3.5 продолжение AE, точки E и D; 4 отрезки AD и BE; пункт а: 5 угол ACD, AD (остальное бледное); 5.5 центр O₁; 6 треугольник ECB; 6.5 центр O₂;
// 7 касательная; 7.2 она видна; 7.5 углы α при C и A; 8 угол α при E; 9 AD ∥ BE; пункт б: 10 числа 6 и 8; 10.5 AC = 3x, EC = 4x; 11 BC = 3x; 12 AC = 4,8.
const P8_AD = '$AD=6$', P8_EB = '$EB=8$'
const T8 = (st: number, base = 0, ex: { ext?: string[]; bounce?: FSpec['bounce'] } = {}): FSpec => {
    const Cc: P2 = [0, 0], O1: P2 = [3, 0], O2: P2 = [4, 0]
    const A: P2 = [3.84, 2.88], B: P2 = [2.88, -3.84], E: P2 = [5.12, 3.84], Dd: P2 = [2.16, -2.88]
    const VB: [number, number] = [360, 300]
    const { pts, s } = fit({ C: Cc, A, B, E, D: Dd, O1, O2, _t1: [0, 4.6], _t2: [0, -4.6] }, VB, 26, { c: O2, r: 4 })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['c']
    if (st >= 2) cf = ['tri']
    if (st >= 3.5) cf = ['ray']
    if (st >= 4) cf = ['a']
    if (st >= 10) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    if (st >= 1) {
        circs.push({ c: 'O2', r: 4 * s, id: 'c2', col: st >= 1.5 ? C.orange : undefined }, { c: 'O1', r: 3 * s, id: 'c1', col: st >= 1.5 ? C.blue : undefined })
        dots.push({ p: 'C' }); shown.push('C'); reg(1, 'c1', 'c2', 'C')
    }
    if (st >= 2) {
        segs.push({ a: 'C', b: 'A', id: 'ca', d: 0 }, { a: 'C', b: 'B', id: 'cb', d: 0.5 }, { a: 'A', b: 'B', id: 'ab', d: 1 }); shown.push('A', 'B'); reg(2, 'ca', 'cb', 'ab', 'A', 'B')
    }
    if (st >= 2.5) { angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 14, id: 'rc' }); reg(2.5, 'rc') }
    if (st >= 3) { angs.push({ at: 'A', a: 'C', b: 'B', c: C.blue, r: 22, label: '45°', id: 'a45' }, { at: 'B', a: 'C', b: 'A', c: C.blue, r: 22, label: '45°', id: 'b45' }); reg(3, 'a45', 'b45') }
    if (st >= 3.5) {
        segs.push({ a: 'A', b: 'E', id: 'ae', d: 0 }); dots.push({ p: 'E' }, { p: 'D' }); shown.push('E', 'D'); reg(3.5, 'ae', 'E', 'D')
    }
    const adC = st >= 4 && st < 10 ? C.purple : undefined
    if (st >= 4) {
        segs.push({ a: 'A', b: 'D', id: 'ad', c: C.purple, w: 4, d: 0 }, { a: 'E', b: 'B', id: 'eb', c: C.orange, w: 4, d: 0.5 }); reg(4, 'ad', 'eb')
    }
    void adC
    if (st >= 5.5) { dots.push({ p: 'O1' }); texts.push({ x: pts.O1[0] - 4, y: pts.O1[1] + 17, t: 'O₁', c: C.blue, size: 14 }); reg(5.5, 'O1') }
    if (st >= 6.5) { dots.push({ p: 'O2' }); texts.push({ x: pts.O2[0] + 17, y: pts.O2[1] + 17, t: 'O₂', c: C.orange, size: 14 }); reg(6.5, 'O2') }
    if (st >= 7 && st < 10) { segs.push({ a: '_t1', b: '_t2', c: C.blue, w: 3, id: 'tg', d: 0 }); reg(7, 'tg') }
    if (st >= 7.5 && st < 10) angs.push({ at: 'C', a: '_t2', b: 'D', c: C.green, r: 20, label: 'α', id: 'aC' }, { at: 'A', a: 'C', b: 'D', c: C.green, r: 20, label: 'α', id: 'aA' })
    if (st >= 8 && st < 10) angs.push({ at: 'E', a: 'C', b: 'B', c: C.green, r: 20, label: 'α', id: 'aE' })
    if (st >= 9 && st < 10) ticks.push({ a: 'A', b: 'D', n: 1, c: C.green }, { a: 'E', b: 'B', n: 1, c: C.green })
    if (st >= 10) {
        let [x, y] = lab(pts.A, pts.D, 0.5, 14); texts.push({ x, y, t: '6', c: C.purple, size: 15 })
        ;[x, y] = lab(pts.E, pts.B, 0.5, -14); texts.push({ x, y, t: '8', c: C.orange, size: 15 })
    }
    if (st >= 10.5) {
        let [x, y] = lab(pts.C, pts.A, 0.5, 15); if (st < 12) texts.push({ x, y, t: '3x', c: C.purple, size: 15 })
        ;[x, y] = lab(pts.C, pts.E, 0.5, -15); texts.push({ x, y, t: '4x', c: C.orange, size: 15 })
    }
    if (st >= 11) { const [x, y] = lab(pts.C, pts.B, 0.5, 15); texts.push({ x, y, t: '3x', c: C.purple, size: 15 }) }
    if (st >= 12) { const [x, y] = lab(pts.C, pts.A, 0.5, 15); texts.push({ x, y, t: '4,8', c: C.green, size: 17 }) }
    let pale: string[] | undefined
    if (st >= 5 && st < 6) pale = ['ab', 'ae', 'eb', 'E', 'B', 'c2', 'tAD']
    if (st >= 6 && st < 7) pale = ['ab', 'ad', 'A', 'D', 'c1', 'O1']
    if (st >= 7 && st < 10) pale = ['ab', 'eb', 'O2', 'B', 'c2'].filter((x) => st >= 8 || x !== 'c2')
    if (st >= 8 && st < 10) pale = ['ab']
    if (st >= 10) pale = ['ab', 'O1', 'O2']
    const pad: string[] = []
    if (st >= 10) pad.push(P8_AD, P8_EB)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown) }
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 10 && st < 10.2 ? [P8_AD, P8_EB] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND8 = {
    text: '{{c|Две окружности касаются внутренним образом в точке $C$.}} {{tri|Вершины $A$ и $B$ равнобедренного прямоугольного треугольника $ABC$ с прямым углом $C$ лежат на меньшей и большей окружностях соответственно.}} {{ray|Прямая $AC$ вторично пересекает большую окружность в точке $E$, а прямая $BC$ вторично пересекает меньшую окружность в точке $D$.}}\n{{a|а) Докажите, что прямые $AD$ и $BE$ параллельны.}}\n{{b|б) Найдите $AC$, если радиусы окружностей равны $3$ и $4$.}}',
    colors: { c: C.blue, tri: C.green, ray: C.orange, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND8D = { ...COND8, only: true }
const S8: Scene[] = [
    condDrawScene({
        text: COND8.text, colors: COND8.colors, init: T8(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            c: [
                { patch: T8(1), wait: 1800 },
                { ask: { round: askRound('Внутреннее касание означает…', ['Одна окружность внутри другой', 'Они лежат рядом', 'Пересекаются в двух точках', 'Общих точек нет'], 'Малая внутри большой, общая точка одна'), onCorrect: T8(1.5) } },
            ],
            tri: [
                { patch: T8(2), wait: 3200 },
                { patch: T8(2.5), wait: 900 },
                { ask: { round: askRound('Угол C прямой, треугольник равнобедренный. Углы при A и B —', ['Оба по 45°', 'Оба по 60°', '90° и 30°', 'Оба по 30°'], 'Сумма углов 180°, два равны'), onCorrect: T8(3) } },
            ],
            ray: [
                { patch: T8(3.5), wait: 1500 },
                { tapAsk: { prompt: 'Нажми на продолжение до E', ids: ['ae'], patch: (f) => T8(3.5, 0, { ext: f }) } },
            ],
            a: [
                { patch: T8(4), wait: 1200 },
                { loop: [['ad', C.purple], ['eb', C.orange]].map(([id, c], i) => ({ patch: T8(4, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Диаметры', next: 'Вижу два диаметра', parts: [
            deck(T8(4, 4), [
                pause(500), upd(T8(5, 4)), pause(900),
                look('Угол ACD = 90°.\nВписанный угол 90° опирается на', ['Диаметр', 'Радиус', 'Касательную', 'Дугу 90°'], 'Дуга 180°', T8(5.5, 5)),
                pause(900), upd(T8(6, 5.5)), pause(900),
                tap({ prompt: <>Нажми на <Mk c={C.orange}>диаметр</Mk> большой окружности</>, answers: ['eb'], ok: 'EB — диаметр: угол ECB тоже 90°', why: () => 'Угол ECB = 90°, значит EB — диаметр', patch: (f) => (f.length ? T8(6.5, 6) : T8(6, 6)) }),
            ], 420, COND8D),
        ],
    },
    {
        title: 'Касательная', next: 'Пункт а) готов', parts: [
            deck(T8(6.5, 6.5), [
                pause(500), upd(T8(7, 6.5)), pause(800),
                look('Окружности касаются в C.\nЧто проведём?', ['Общую касательную в точке C', 'Хорду AB', 'Высоту из C', 'Среднюю линию'], 'Она одна на обе окружности'),
                look('Угол между касательной и хордой CD равен вписанному на CD в малой.\nЭто…', ['∠CAD', '∠ACD', '∠ADC', '∠AOD'], 'Вписанный на ту же дугу', T8(7.5, 7)),
                look('Тот же угол между касательной и CB в большой равен…', ['∠CEB', '∠EBC', '∠ECB', '∠EAB'], 'Вписанный на хорду CB', T8(8, 7.5)),
                look('∠CAD = ∠CEB.\nПрямые AD и EB, секущая AE.\nЧто получаем?', ['Соответственные углы равны: AD ∥ EB', 'AD = EB', 'AD ⊥ EB', 'Ничего'], 'Признак параллельности', T8(9, 8)),
            ], 420, COND8D),
        ],
    },
    {
        title: 'Длина AC', next: 'AC = 4,8', parts: [
            deck(T8(9, 9), [
                pause(500), upd(T8(10, 9)), pause(900),
                look('Диаметры: AD = 2 · 3, EB =\n= \n= 2 · 4.\nЧто в отношении AD : EB?', ['6 : 8 = 3 : 4', '3 : 4 = 6 : 8 неверно', '2 : 1', '1 : 1'], 'Диаметры'),
                look('Треугольники ACD и ECB подобны (углы по α и прямой).\nПусть AC = 3x.\nEC =', ['4x', '3x', '5x', 'x'], 'Тот же коэффициент 3 : 4', T8(10.5, 10)),
                look('Треугольник ABC равнобедренный и прямоугольный.\nBC =', ['3x', '4x', '5x', '6x'], 'BC = AC', T8(11, 10.5)),
                squint(<>Что за тройка: 3, 4 и 5?</>),
                look('Прямоугольный треугольник ECB: катеты 4x и 3x, гипотенуза EB = 8.\nУравнение?', ['16x² + 9x² = 64', '4x + 3x = 8', 'x² = 8', '16x² = 64'], 'Пифагор'),
                look('25x² = 64. x =', ['8/5', '8/25', '64/25', '4/5'], 'Корень'),
                look('AC = 3x = 3 · 8/5 =', ['4,8', '2,4', '5', '1,6'], '24 : 5', T8(12, 11)),
            ], 420, COND8D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Угол 90° в окружности: хорда — диаметр', 'Касательная в точке касания помогает найти равные углы', 'Стороны 3x, 4x и гипотенуза 8: 5x = 8'] },
        ],
    },
    {
        title: 'Весь путь', next: 'AC = 4,8', parts: [
            deck(T8(4, 4), [
                upd(T8(6.5, 4)), line(<MathText>Угол 90° опирается на диаметр: AD и EB — диаметры</MathText>), ack('Понял, AD и EB — диаметры'),
                upd(T8(9, 6.5)), line(<MathText>Касательная даёт равные углы α, значит AD ∥ EB</MathText>), ack('Понял, пункт а) доказан'),
                upd(T8(11, 9)), line(<MathText>Подобие: AC = 3x, EC = 4x, BC = 3x</MathText>), ack('Понял, 3x и 4x'),
                upd(T8(12, 11)), line(<MathText>25x² = 64, x = 8/5, AC = 4,8</MathText>, 1500),
            ], 420, COND8D),
        ],
    },
]
export const P17_TOUCH_CIRC: SceneLesson = {
    question: 'ЕГЭ 17: две касающиеся окружности',
    mascot: 'Две окружности касаются',
    last: 'Задача решена',
    scenes: S8,
    trials: [dessert('Две окружности', ['Одна во внутреннем мире, другая вокруг', 'Касаются, а я за них', 'Диаметры параллельны, как мои планы', 'Радиусы 3 и 4, пятёрка в итоге'])],
}

// ===== Задача 9. Прямоугольник, BM ⟂ AC, MB = MD, BC = 9 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 прямоугольник; 1.5 диагональ AC; 2 прямая BM и прямой угол K; 3 точка M; 3.5 MB = MD;
// 4.5 углы ABM и DBC (пункт а); 5 диагональ BD, углы β; 6 равные MB, MD; 7 все углы по 30°; пункт б: 8 CD; 8.5 AM = 3, MD = 6; 9 CM; 9.5 OH; 10 ответ.
const P9_BC = '$BC=9$', P9_EQ = '$MB=MD$'
const T9 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const w = 3 * Math.sqrt(3)
    const A: P2 = [0, 0], D: P2 = [9, 0], B: P2 = [0, w], Cc: P2 = [9, w], M: P2 = [3, 0], O: P2 = [4.5, w / 2]
    const K = fpoint(B, A, Cc)
    const Hh = fpoint(O, M, Cc)
    const VB: [number, number] = [360, 190]
    const { pts } = fit({ A, B, C: Cc, D, M, O, K, H: Hh }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['r']
    if (st >= 1.5) cf = ['p']
    if (st >= 3) cf = ['m']
    if (st >= 3.5) cf = ['e']
    if (st >= 4.5) cf = ['a']
    if (st >= 8) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'A', b: 'D', id: 'ad', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.5) { segs.push({ a: 'A', b: 'C', id: 'ac', d: 0, c: st >= 2 ? C.blue : undefined, w: st >= 2 ? 4 : undefined }); reg(1.5, 'ac') }
    if (st >= 2) { segs.push({ a: 'B', b: 'M', id: 'bm', c: C.purple, w: 4, d: 0 }); angs.push({ at: 'K', a: 'B', b: 'C', c: C.green, right: true, r: 11, id: 'rk' }); reg(2, 'bm', 'rk') }
    if (st >= 3) { dots.push({ p: 'M' }); shown.push('M'); reg(3, 'M') }
    if (st >= 3.5 && st < 8) { ticks.push({ a: 'M', b: 'B', n: 2, c: C.green }, { a: 'M', b: 'D', n: 2, c: C.green }); reg(3.5, 'tMB', 'tMD') }
    if (st >= 4.5 && st < 5.2) angs.push({ at: 'B', a: 'A', b: 'M', c: GOLD, r: 24, id: 'abm' }, { at: 'B', a: 'D', b: 'C', c: GOLD, r: 24, id: 'dbc' })
    if (st >= 5.2 && st < 8) angs.push({ at: 'B', a: 'A', b: 'M', c: C.blue, r: 24, label: st >= 7 ? '30°' : 'β', id: 'abm' }, { at: 'C', a: 'A', b: 'B', c: C.blue, r: 22, label: st >= 7 ? '30°' : 'β', id: 'acb' })
    if (st >= 5.4) { segs.push({ a: 'B', b: 'D', id: 'bd', d: 0 }); dots.push({ p: 'O' }); shown.push('O'); reg(5.4, 'bd', 'O') }
    if (st >= 5.6 && st < 8) angs.push({ at: 'B', a: 'D', b: 'C', c: C.blue, r: 24, label: st >= 7 ? '30°' : 'β', id: 'dbc' })
    if (st >= 6.2 && st < 8) angs.push({ at: 'D', a: 'M', b: 'B', c: C.blue, r: 22, label: st >= 7 ? '30°' : 'β', id: 'adb' })
    if (st >= 6.5 && st < 8) angs.push({ at: 'B', a: 'M', b: 'D', c: C.blue, r: 24, label: st >= 7 ? '30°' : 'β', id: 'mbd' })
    if (st >= 8) {
        const [x, y] = lab(pts.C, pts.D, 0.5, -14); texts.push({ x, y, t: '3√3', c: C.green, size: 15 })
    }
    if (st >= 8.5) { texts.push({ x: (pts.A[0] + pts.M[0]) / 2, y: pts.A[1] + 18, t: '3', c: C.green, size: 15 }, { x: (pts.M[0] + pts.D[0]) / 2, y: pts.A[1] + 18, t: '6', c: C.green, size: 15 }) }
    if (st >= 9) { segs.push({ a: 'M', b: 'C', c: C.orange, w: 4, id: 'mc', d: 0 }); reg(9, 'mc') }
    if (st >= 9.5) {
        const g = st >= 10
        segs.push({ a: 'O', b: 'H', id: 'oh', d: 0, c: g ? C.green : undefined, w: g ? 4 : undefined }); dots.push({ p: 'H' }); shown.push('H'); reg(9.5, 'oh', 'H')
    }
    if (st >= 10.5) texts.push({ x: pts.O[0] + 40, y: pts.O[1] - 14, t: '3√21 : 14', c: C.green, size: 15 })
    let pale: string[] | undefined
    if (st >= 5 && st < 6) pale = ['cd', 'ad', 'D', 'M', 'tMB', 'tMD', 'bm']
    if (st >= 6 && st < 8) pale = ['cd', 'ac', 'rk']
    if (st >= 8) pale = ['ab', 'bc', 'bd', 'bm', 'B', 'rk', 'abm', 'dbc', 'acb', 'adb', 'mbd']
    const pad: string[] = []
    if (st >= 4) pad.push(P9_EQ)
    if (st >= 8) pad.push(P9_BC)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), O: shown.includes('O') ? [0, 14] : null }
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 8 && st < 8.2 ? [P9_BC] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND9 = {
    text: '{{r|Прямая, проходящая через вершину $B$ прямоугольника $ABCD$}} {{p|перпендикулярно диагонали $AC$,}} {{m|пересекает сторону $AD$ в точке $M$,}} {{e|равноудалённой от вершин $B$ и $D$.}}\n{{a|а) Докажите, что $\\angle ABM = \\angle DBC = 30°$.}}\n{{b|б) Найдите расстояние от центра прямоугольника до прямой $CM$, если $BC = 9$.}}',
    colors: { r: C.blue, p: C.purple, m: C.orange, e: C.green, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND9D = { ...COND9, only: true }
const S9: Scene[] = [
    condDrawScene({
        text: COND9.text, colors: COND9.colors, init: T9(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            r: [{ patch: T9(1), wait: 3300 }],
            p: [
                { patch: T9(1.5), wait: 1000 },
                { tapAsk: { prompt: 'Нажми на диагональ AC', ids: ['ac'], patch: (f) => T9(f.length ? 1.6 : 1.5) } },
                { ask: { round: askRound('Прямая из B перпендикулярна AC. В треугольнике ABC это', ['Высота из вершины B', 'Медиана', 'Биссектриса', 'Средняя линия'], 'Перпендикуляр к стороне'), onCorrect: T9(2) } },
            ],
            m: [{ patch: T9(3), wait: 1400 }],
            e: [
                { patch: T9(3), wait: 600 },
                { ask: { round: askRound('M одинаково далека от B и D. Значит', ['MB = MD', 'M — середина AD', 'M — центр', 'MB ⟂ MD'], 'Равные расстояния'), onCorrect: T9(3.5) } },
            ],
            a: [
                { patch: T9(4.5), wait: 1200 },
                { loop: [['bm', C.purple], ['ac', C.blue]].map(([id, c], i) => ({ patch: T9(4.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные углы', next: 'Вижу углы β', parts: [
            deck(T9(4.5, 4.5), [
                pause(500), upd(T9(5, 4.5)), pause(900),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> между BM и AC</>, answers: ['rk'], ok: 'BM ⟂ AC', why: () => 'Прямой угол в точке пересечения', patch: (f) => (f.length ? T9(5, 4.5) : T9(5, 4.5)) }),
                look('В треугольнике ABK угол K = 90°.\n∠ABM = 90° − ∠BAC.\nОн равен…', ['∠ACB: тоже 90° − ∠BAC в треугольнике ABC', '∠BAC', '∠ADB', '90°'], 'В треугольнике ABC угол B = 90°', T9(5.2, 5)),
                pause(700), upd(T9(5.4, 5.2)), pause(500),
                squint(<>Что заметим про отрезки OB и OC?</>),
                look('Диагонали прямоугольника равны и делятся пополам.\nТреугольник OBC?', ['Равнобедренный: ∠ACB = ∠DBC', 'Равносторонний', 'Прямоугольный', 'Тупой'], 'OB = OC', T9(5.6, 5.4)),
            ], 420, COND9D),
        ],
    },
    {
        title: 'Три угла по β', next: 'Вижу три угла', parts: [
            deck(T9(5.6, 5.6), [
                pause(500), upd(T9(6, 5.6)), pause(700),
                tap({ prompt: <>Нажми на <Mk c={C.green}>две равные стороны</Mk> треугольника MBD</>, answers: ['bm', 'ad'], ok: 'MB = MD: ∠MBD = ∠MDB', why: () => 'Это MB и MD (MD лежит на AD)', patch: (f) => T9(6, 5.6) }),
                pause(500), upd(T9(6.2, 6)), pause(700),
                look('∠MDB = ∠ADB =\n= ∠DBC (накрест при BC ∥ AD).\nОбозначим β.\nЧто с ∠MBD?', ['Тоже β', '2β', '90° − β', '30°'], 'Равнобедренный MBD', T9(6.5, 6.2)),
                pause(700),
                line(<TrickCard>Прямой угол B разбит на три равных угла:<br /><Gold>90° : 3 = 30°</Gold></TrickCard>, 5200), pause(1000),
                look('∠ABM = ∠ACB = ∠DBC =\n= β.\nУглы при B: β + β + β =', ['90°', '180°', '60°', '45°'], 'Прямой угол B'),
                look('3β = 90°. β =', ['30°', '45°', '60°', '90°'], '90 : 3', T9(7, 6.5)),
            ], 420, COND9D),
        ],
    },
    {
        title: 'Расстояние', next: 'Расстояние 3√21/14', parts: [
            deck(T9(7, 7), [
                pause(500), upd(T9(8, 7)), pause(900),
                look('В треугольнике BCD угол DBC = 30°, BC =\n= \n= 9.\nCD =', ['3√3', '9√3', '9', '4,5'], 'CD = BC · tg 30°', T9(8.2, 8)),
                look('Треугольник ABM: AB = 3√3, угол 30°.\nAM = AB · tg 30° =', ['3', '9', '3√3', '6'], '3√3 : √3', T9(8.5, 8.2)),
                look('MD = 9 − 3 = 6.\nCM² = CD² + MD² =\n= 27 + 36.\nCM =', ['3√7', '9', '3√5', '6√3'], 'Корень из 63', T9(9, 8.5)),
                look('AC = 2 · 3√3 = 6√3.\nВ треугольнике ACM, по теореме косинусов, cos ∠ACM =', ['9 : (2√21)', '1/2', '3/7', '√3/2'], '(108 + 63 − 9) : (2 · 6√3 · 3√7)'),
                look('sin ∠ACM = √(1 − 81/84) =\n= ', ['1 : (2√7)', '9 : (2√21)', '1/2', '√3/2'], '3/84 = 1/28', T9(9.5, 9)),
                tap({ prompt: <>Нажми на <Mk c={C.green}>расстояние</Mk> от центра O до прямой CM</>, answers: ['oh'], ok: 'OH ⟂ CM', why: () => 'Расстояние — это перпендикуляр из O на CM', patch: (f) => (f.length ? T9(10, 9.5) : T9(9.5, 9.5)) }),
                look('В треугольнике OHC: OH = OC · sin ∠ACM, OC =\n= \n= 3√3.\nOH =', ['3√21 : 14', '3√3 : 2', '9 : 2', '3 : 14'], '3√3 · 1/(2√7)', T9(10.5, 10)),
            ], 420, COND9D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равные расстояния до B и D: треугольник равнобедренный', 'Углы 30° + 30° + 30° = 90°', 'Расстояние до прямой: перпендикуляр, катет против угла'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Расстояние 3√21/14', parts: [
            deck(T9(4.5, 4.5), [
                upd(T9(5.6, 4.5)), line(<MathText>BM ⟂ AC: углы ABM, ACB, DBC равны</MathText>), ack('Понял, три угла равны'),
                upd(T9(7, 5.6)), line(<MathText>Три угла в прямом: каждый по 30°</MathText>), ack('Понял, углы по 30°'),
                upd(T9(9, 7)), line(<MathText>CD = 3√3, AM = 3, MD = 6, CM = 3√7</MathText>), ack('Понял, CM = 3√7'),
                upd(T9(10.5, 9)), line(<MathText>OH = OC · sin ∠ACM = 3√21 : 14</MathText>, 1500),
            ], 420, COND9D),
        ],
    },
]
export const P17_RECT_PERP: SceneLesson = {
    question: 'ЕГЭ 17: прямоугольник и перпендикуляр к диагонали',
    mascot: 'Прямоугольник',
    last: 'Задача решена',
    scenes: S9,
    trials: [dessert('Прямоугольник и тридцатка', ['Три по 30 — и всё сошлось', 'Перпендикуляр есть, лишнего нет', 'Диагональ пополам, нервы тоже', 'Расстояние до пятёрки — ноль'])],
}
