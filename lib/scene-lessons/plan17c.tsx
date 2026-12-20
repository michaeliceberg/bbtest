'use client'

// ЕГЭ 17 планиметрия, часть 3: вписанная окружность в равнобедренную трапецию, две касающиеся окружности, прямоугольник и перпендикуляр к диагонали.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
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
                look('Из A секущая AM = 16 и касательная AH. Что применим?', ['Касательная в квадрате = вся секущая · внешняя часть', 'Теорему Фалеса', 'Среднюю линию', 'Пифагора'], 'Касательная и секущая из одной точки'),
                look('AH² = AM · AN = 16 · 4 = 64. AH =', ['8', '64', '16', '4'], 'Корень из 64', T7(5.5, 5)),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Треугольник AMD', next: 'Вижу равнобедренный AMD', parts: [
            deck(T7(5.5, 5.5), [
                pause(500), upd(T7(6, 5.5)), pause(800),
                look('Трапеция равнобедренная, H — середина AD. Чему равна AD?', ['16', '8', '32', '12'], '2 · AH'),
                tap({ prompt: <>Нажми две равные <Mk c={C.green}>касательные</Mk> из D</>, answers: ['dh', 'dm'], ok: 'DH = DM = 8', why: () => 'Нужны два отрезка из D до точек касания', patch: (f) => (f.length === 2 ? T7(6.5, 6) : T7(6, 6)) }),
                pause(700), upd(T7(7, 6.5)), pause(800),
                look('AM = AD = 16. Какой треугольник AMD?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Две стороны по 16'),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T7(7, 7), [
                pause(500), upd(T7(7.5, 7)), pause(600),
                tap({ prompt: <>Нажми <Mk c={C.blue}>два равных угла</Mk> при основании AMD</>, answers: ['aD', 'aM'], ok: '∠AMD = ∠ADM = α', why: () => 'Нужны углы против равных сторон AM и AD', patch: (f) => (f.length === 2 ? T7(8, 7.5) : T7(7.5, 7.5)) }),
                pause(700), upd(T7(8.5, 8)), pause(300),
                look('Угол MCK и угол D: BC ∥ AD, секущая CD. Они…', ['Соответственные, равны', 'Односторонние', 'Вертикальные', 'Смежные'], 'K справа, D справа', T7(9, 8.5)),
                pause(900), line(<><Mk c={C.green}>∠MCK = ∠ADM = ∠AMD</Mk></>, 3000),
            ], 420, COND7D),
        ],
    },
    {
        title: 'Основания', next: 'Основания 16 и 9,6', parts: [
            deck(T7(9, 9), [
                pause(500), upd(T7(10, 9)), pause(900),
                look('Одно основание нашли: AD = 16. Что даёт теорема косинусов в AMD?', ['cos α = (16² + 8² − 16²) : (2 · 16 · 8) = 1/4', 'cos α = 1/2', 'sin α = 1/4', 'tg α = 4'], 'Три стороны: 16, 8, 16'),
                look('Пусть CM = x. Касательные из C и B. Чему равна BC?', ['2x', 'x', 'x + 8', '16 − x'], 'Круг касается BC в её середине'),
                look('Высота из C: основание E. DE = (AD − BC) : 2 = (16 − 2x) : 2 =', ['8 − x', '8 + x', '16 − x', 'x'], 'Равнобедренная трапеция'),
                look('CD = x + 8. cos α = DE : CD. Уравнение?', ['(8 − x) : (8 + x) = 1/4', '(8 + x) : (8 − x) = 1/4', '8 · x = 1/4', 'x = 1/4'], 'Прилежащий катет на гипотенузу'),
                look('Решаем: 32 − 4x = 8 + x. x =', ['4,8', '8', '2,4', '6'], '24 = 5x'),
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
const T8 = (st: number): FSpec => {
    const Cc: P2 = [0, 0], O1: P2 = [3, 0], O2: P2 = [4, 0]
    const A: P2 = [3.84, 2.88], B: P2 = [2.88, -3.84], E: P2 = [5.12, 3.84], Dd: P2 = [2.16, -2.88]
    const { pts, s } = fit({ C: Cc, A, B, E, D: Dd, O1, O2, _t1: [0, 4.6], _t2: [0, -4.6], _r1: [-0.5, 4], _r2: [8.2, 0] }, [360, 300], 26, { c: O2, r: 4 })
    const segs: NS = [{ a: 'C', b: 'E', id: 'ce' }, { a: 'C', b: 'B', id: 'cb' }, { a: 'A', b: 'B', id: 'ab' }]
    const angs: NA = [], ticks: NT = [], texts: NX = []
    if (st >= 1) { segs.push({ a: 'A', b: 'D', c: C.purple, w: 4, id: 'ad' }); angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 14, id: 'rc' }) }
    if (st >= 2) segs.push({ a: 'E', b: 'B', c: C.orange, w: 4, id: 'eb' })
    if (st >= 3) segs.push({ a: '_t1', b: '_t2', c: C.blue, w: 3, id: 'tg' })
    if (st >= 5) texts.push({ x: pts.A[0] - 78, y: pts.A[1] + 4, t: 'AD = 6', c: C.purple, size: 15 }, { x: pts.E[0] + 14, y: pts.E[1] + 4, t: 'EB = 8', c: C.orange, size: 15 })
    return { vb: [360, 300], pts, circs: [{ c: 'O1', r: 3 * s, id: 'c1' }, { c: 'O2', r: 4 * s, id: 'c2' }], segs, angs, ticks, texts, dots: [{ p: 'C' }], names: { ...hid(pts, ['C', 'A', 'B', 'D', 'E']) } }
}
const S8 = [
    condScene(8),
    buildScene(T8(0), [
        { say: "Две окружности касаются внутренним образом в точке C", pts: ["C"], circs: ["c1", "c2"] },
        { say: "Треугольник ABC равнобедренный прямоугольный, угол C прямой: A на меньшей, B на большей окружности", segs: ["ce", "cb", "ab"], pts: ["A", "B"], q: look("Угол C прямой, треугольник равнобедренный. Какие углы при A и B?", ["Оба по 45°", "Оба по 60°", "90° и 30°", "Оба по 30°"], "Сумма углов 180°, два равны") },
        { say: "Прямая AC вторично пересекает большую окружность в E", pts: ["E"] },
        { say: "Прямая BC вторично пересекает меньшую окружность в D", pts: ["D"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say' as const, text: 'Две окружности касаются в точке C', keep: true },
            deck(T8(0), [
                tap({ prompt: <>Нажми <Mk c={C.purple}>малую</Mk> окружность</>, answers: ['c1'], ok: 'Радиус 3: на ней A и D', why: () => 'Малая — внутри большой' }),
                tap({ prompt: <>Нажми <Mk c={C.orange}>большую</Mk> окружность</>, answers: ['c2'], ok: 'Радиус 4: на ней B и E', why: () => 'Большая — внешняя' }),
                ack('Понял, A, D на малой, B, E на большой'),
            ]),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            { t: 'say' as const, text: 'Пункт а: AD ∥ BE', keep: true },
            deck(T8(0), [
                look('Угол ACB = 90° (равнобедренный прямоугольный). Что про AD?', ['Угол ACD вписан и равен 90°: AD — диаметр малой', 'AD = AB', 'AD ⊥ BE', 'Ничего'], 'Вписанный угол 90° опирается на диаметр'),
                upd(T8(1)),
                tap({ prompt: <>Нажми <Mk c={C.purple}>диаметр малой</Mk> окружности</>, answers: ['ad'], ok: 'AD — диаметр малой', why: () => 'Диаметр соединяет A и D' }),
                upd(T8(2)),
                tap({ prompt: <>Нажми <Mk c={C.orange}>диаметр большой</Mk> окружности</>, answers: ['eb'], ok: 'EB — диаметр большой: угол ECB тоже 90°', why: () => 'Угол ECB = 90°, значит EB — диаметр' }),
                look('Окружности касаются в C. Что проведём?', ['Общую касательную в точке C', 'Хорду AB', 'Высоту из C', 'Среднюю линию'], 'Она одна на обе окружности'),
                upd(T8(3)),
                look('Угол между касательной и хордой CD равен вписанному на CD в малой. Это…', ['∠CAD', '∠ACD', '∠ADC', '∠AOD'], 'Вписанный на ту же дугу'),
                look('Тот же угол между касательной и CB в большой равен…', ['∠CEB', '∠EBC', '∠ECB', '∠EAB'], 'Вписанный на хорду CB'),
                look('∠CAD = ∠CEB. Прямые AD и EB, секущая AE. Что получаем?', ['Соответственные углы равны: AD ∥ EB', 'AD = EB', 'AD ⊥ EB', 'Ничего'], 'Признак параллельности'),
                ack('Понял, AD ∥ EB'),
            ]),
        ],
    },
    {
        title: 'Длина AC', next: 'Пункт б) готов', parts: [
            { t: 'say' as const, text: 'Пункт б: радиусы 3 и 4, найти AC', keep: true },
            deck(T8(5), [
                look('Диаметры: AD = 2 · 3, EB = 2 · 4. Что в отношении AD : EB?', ['6 : 8 = 3 : 4', '3 : 4 = 6 : 8 неверно', '2 : 1', '1 : 1'], 'Диаметры'),
                look('Треугольники ACD и ECB подобны (углы по α и прямой). Пусть AC = 3x. EC =', ['4x', '3x', '5x', 'x'], 'Тот же коэффициент 3 : 4'),
                look('Треугольник ABC равнобедренный и прямоугольный. BC =', ['3x', '4x', '5x', '6x'], 'BC = AC'),
                look('Прямоугольный треугольник ECB: катеты 4x и 3x, гипотенуза EB = 8. Уравнение?', ['16x² + 9x² = 64', '4x + 3x = 8', 'x² = 8', '16x² = 64'], 'Пифагор'),
                look('25x² = 64. x =', ['8/5', '8/25', '64/25', '4/5'], 'Корень'),
                look('AC = 3x = 3 · 8/5 =', ['4,8', '2,4', '5', '1,6'], '24 : 5'),
                ack('Понял, AC = 4,8'),
            ]),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Угол 90° в окружности: хорда — диаметр', 'Касательная в точке касания помогает найти равные углы', 'Стороны 3x, 4x и гипотенуза 8: 5x = 8'] },
        ],
    },
]
export const P17_TOUCH_CIRC: SceneLesson = {
    question: 'ЕГЭ 17: две касающиеся окружности',
    mascot: 'Две окружности касаются',
    last: 'Задача решена',
    scenes: S8,
    trials: [
        trial('Диаметр', 'Вписанный угол $90°$. На что он опирается?', ['На диаметр', 'На радиус', 'На касательную', 'На дугу 90°'], 'На диаметр', 'Дуга 180°'),
        trial('Диаметр', 'Радиус $4$. Диаметр?', ['$8$', '$4$', '$2$', '$16$'], '$8$', 'Вдвое'),
        trial('Подобие', 'Подобные треугольники, стороны $6$ и $8$. Коэффициент?', ['$\\tfrac{3}{4}$', '$\\tfrac{4}{3}$', '$2$', '$\\tfrac{1}{2}$'], '$\\tfrac{3}{4}$', '6 : 8'),
        trial('Пифагор', 'Катеты $3x$ и $4x$, гипотенуза $10$. $x =$', ['$2$', '$10$', '$5$', '$\\tfrac{10}{7}$'], '$2$', '5x = 10'),
        trial('Параллельность', 'Соответственные углы при двух прямых равны. Прямые…', ['Параллельны', 'Перпендикулярны', 'Равны', 'Пересекаются'], 'Параллельны', 'Признак'),
        trial('Касание', 'Окружности касаются, общая касательная в точке касания. Она ⟂ …', ['Линии центров', 'Радиусу малой только', 'Хорде AB', 'Ничему'], 'Линии центров', 'Радиус в точку касания'),
        dessert('Две окружности', ['Одна во внутреннем мире, другая вокруг', 'Касаются, а я за них', 'Диаметры параллельны, как мои планы', 'Радиусы 3 и 4, пятёрка в итоге']),
    ],
}

// ===== Задача 9. Прямоугольник, BM ⟂ AC, MB = MD, BC = 9 =====
const T9 = (st: number): FSpec => {
    const w = 3 * Math.sqrt(3)
    const A: P2 = [0, 0], D: P2 = [9, 0], B: P2 = [0, w], Cc: P2 = [9, w], M: P2 = [3, 0], O: P2 = [4.5, w / 2]
    const K = fpoint(B, A, Cc)
    const Hh = fpoint(O, M, Cc)
    const { pts } = fit({ A, B, C: Cc, D, M, O, K, H: Hh }, [360, 190], 26)
    const segs: NS = [{ a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'C', b: 'D', id: 'cd' }, { a: 'A', b: 'D', id: 'ad' }, { a: 'A', b: 'C', id: 'ac' }, { a: 'B', b: 'D', id: 'bd' }, { a: 'B', b: 'M', c: C.purple, w: 4, id: 'bm' }]
    const angs: NA = [], ticks: NT = [], texts: NX = []
    if (st >= 1) angs.push({ at: 'K', a: 'B', b: 'C', c: C.green, right: true, r: 11, id: 'rk' })
    if (st >= 2) ticks.push({ a: 'M', b: 'B', n: 2, c: C.green }, { a: 'M', b: 'D', n: 2, c: C.green })
    if (st >= 3) angs.push({ at: 'B', a: 'A', b: 'M', c: C.blue, r: 24, label: '30°', id: 'abm' }, { at: 'B', a: 'D', b: 'C', c: C.blue, r: 24, label: '30°', id: 'dbc' })
    if (st >= 4) { segs.push({ a: 'M', b: 'C', c: C.orange, w: 4, id: 'mc' }, { a: 'O', b: 'H', c: C.green, w: 4, id: 'oh' }); texts.push({ x: (pts.A[0] + pts.M[0]) / 2 - 4, y: pts.A[1] + 18, t: '3', c: C.green, size: 15 }, { x: (pts.M[0] + pts.D[0]) / 2, y: pts.A[1] + 18, t: '6', c: C.green, size: 15 }) }
    return { vb: [360, 190], pts, segs, angs, ticks, texts, dots: [{ p: 'M' }, { p: 'O' }], names: { ...hid(pts, ['A', 'B', 'C', 'D', 'M', 'O']), O: [0, 14] } }
}
const S9 = [
    condScene(9),
    buildScene(T9(0), [
        { say: "Рисуем прямоугольник ABCD", segs: ["ab", "bc", "cd", "ad"], pts: ["A", "B", "C", "D"] },
        { say: "Проводим диагональ AC", segs: ["ac"] },
        { say: "Прямая через B перпендикулярно AC пересекает AD в точке M", segs: ["bm"], pts: ["M"], q: look("Прямая из B перпендикулярна AC. Что это за отрезок в треугольнике?", ["Высота из вершины B", "Медиана", "Биссектриса", "Средняя линия"], "Перпендикуляр к стороне") },
        { say: "Центр прямоугольника O — пересечение диагоналей", segs: ["bd"], pts: ["O"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say' as const, text: 'Прямоугольник, прямая через B ⟂ AC', keep: true },
            deck(T9(0), [
                tap({ prompt: <>Нажми <Mk c={C.purple}>прямую</Mk> через B</>, answers: ['bm'], ok: 'BM пересекает AD в M', why: () => 'Прямая из B, перпендикулярная AC' }),
                look('M равноудалена от B и D. Что это значит?', ['MB = MD', 'M — середина AD', 'M — центр', 'MB ⟂ MD'], 'Равные расстояния'),
                ack('Понял, MB = MD'),
            ]),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            { t: 'say' as const, text: 'Пункт а: ∠ABM = ∠DBC = 30°', keep: true },
            deck(T9(0), [
                upd(T9(1)),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> между BM и AC</>, answers: ['rk'], ok: 'BM ⟂ AC', why: () => 'Прямой угол в точке пересечения' }),
                look('В треугольнике ABK угол K = 90°. ∠ABM = 90° − ∠BAC. Он равен…', ['∠ACB: тоже 90° − ∠BAC в треугольнике ABC', '∠BAC', '∠ADB', '90°'], 'В треугольнике ABC угол B = 90°'),
                look('Диагонали прямоугольника равны и делятся пополам. Треугольник OBC?', ['Равнобедренный: ∠ACB = ∠DBC', 'Равносторонний', 'Прямоугольный', 'Тупой'], 'OB = OC'),
                upd(T9(2)),
                tap({ prompt: <>Нажми <Mk c={C.green}>две равные стороны</Mk> треугольника MBD</>, answers: ['bm', 'ad'], ok: 'MB = MD: ∠MBD = ∠MDB', why: () => 'Это MB и MD (MD лежит на AD)' }),
                look('∠MDB = ∠ADB = ∠DBC (накрест при BC ∥ AD). Обозначим β. Что с ∠MBD?', ['Тоже β', '2β', '90° − β', '30°'], 'Равнобедренный MBD'),
                look('∠ABM = ∠ACB = ∠DBC = β. Углы при B: β + β + β =', ['90°', '180°', '60°', '45°'], 'Прямой угол B'),
                upd(T9(3)),
                look('3β = 90°. β =', ['30°', '45°', '60°', '90°'], '90 : 3'),
                ack('Понял, оба угла по 30°'),
            ]),
        ],
    },
    {
        title: 'Расстояние', next: 'Пункт б) готов', parts: [
            { t: 'say' as const, text: 'Пункт б: BC = 9, расстояние от центра до CM', keep: true },
            deck(T9(3), [
                look('В треугольнике BCD угол DBC = 30°, BC = 9. CD =', ['3√3', '9√3', '9', '4,5'], 'CD = BC · tg 30°'),
                look('Треугольник ABM: AB = 3√3, угол 30°. AM = AB · tg 30° =', ['3', '9', '3√3', '6'], '3√3 : √3'),
                upd(T9(4)),
                look('MD = 9 − 3 = 6. CM² = CD² + MD² = 27 + 36. CM =', ['3√7', '9', '3√5', '6√3'], 'Корень из 63'),
                look('AC = 2 · 3√3 = 6√3. В треугольнике ACM, по теореме косинусов, cos ∠ACM =', ['9 : (2√21)', '1/2', '3/7', '√3/2'], '(108 + 63 − 9) : (2 · 6√3 · 3√7)'),
                look('sin ∠ACM = √(1 − 81/84) =', ['1 : (2√7)', '9 : (2√21)', '1/2', '√3/2'], '3/84 = 1/28'),
                tap({ prompt: <>Нажми <Mk c={C.green}>расстояние</Mk> от центра O до прямой CM</>, answers: ['oh'], ok: 'OH ⟂ CM', why: () => 'Расстояние — это перпендикуляр из O на CM' }),
                look('В треугольнике OHC: OH = OC · sin ∠ACM, OC = 3√3. OH =', ['3√21 : 14', '3√3 : 2', '9 : 2', '3 : 14'], '3√3 · 1/(2√7)'),
                ack('Понял, расстояние 3√21/14'),
            ]),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равные расстояния до B и D: треугольник равнобедренный', 'Углы 30° + 30° + 30° = 90°', 'Расстояние до прямой: перпендикуляр, катет против угла'] },
        ],
    },
]
export const P17_RECT_PERP: SceneLesson = {
    question: 'ЕГЭ 17: прямоугольник и перпендикуляр к диагонали',
    mascot: 'Прямоугольник',
    last: 'Задача решена',
    scenes: S9,
    trials: [
        trial('Равные', 'Точка $M$ одинаково далека от $B$ и $D$. Треугольник $MBD$?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Равнобедренный', 'MB = MD'),
        trial('Углы', 'Три равных угла в сумме дают $90°$. Каждый?', ['$30°$', '$45°$', '$60°$', '$90°$'], '$30°$', '90 : 3'),
        trial('Тангенс', 'Катет $3\\sqrt{3}$ прилежит углу $30°$. Противолежащий катет?', ['$3$', '$9$', '$3\\sqrt{3}$', '$6$'], '$3$', '3√3 : √3'),
        trial('Расстояние', 'Расстояние от точки до прямой — это…', ['Перпендикуляр', 'Любой отрезок', 'Медиана', 'Диагональ'], 'Перпендикуляр', 'Кратчайший отрезок'),
        trial('Диагонали', 'Диагональ прямоугольника $10$. Расстояние от центра до вершины?', ['$5$', '$10$', '$20$', '$2{,}5$'], '$5$', 'Диагонали делятся пополам'),
        trial('Синус', 'Косинус угла $\\tfrac{3}{5}$. Синус?', ['$\\tfrac{4}{5}$', '$\\tfrac{2}{5}$', '$\\tfrac{3}{4}$', '$\\tfrac{1}{5}$'], '$\\tfrac{4}{5}$', '√(1 − 9/25)'),
        dessert('Прямоугольник и тридцатка', ['Три по 30 — и всё сошлось', 'Перпендикуляр есть, лишнего нет', 'Диагональ пополам, нервы тоже', 'Расстояние до пятёрки — ноль']),
    ],
}
