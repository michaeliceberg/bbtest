'use client'

// ЕГЭ 17 планиметрия, часть 6: четырёхугольник и три точки, окружность через B и C, параллелограмм и вписанный круг.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, calc, pause, squint, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, hid, ix, look } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

const lerpP = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]

// ===== Задача 16. Четырёхугольник ABCD, P, Q, W на сторонах; R = 10, PQ = 16, QW = 12 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 четырёхугольник; 1.5 точки P, Q, W; 2 стороны PQ и QW; 2.5 окружность; 3 числа 16 и 12; 3.5 цель а);
// 4 бледное, числа в шпаргалке; 5 PW = 20 (пунктир); 5.4 угол при Q; 5.5 он прямой; пункт б: 7 диагонали; 7.5 угол между ними; 8 числа 28; 9 ответ.
const P16_R = '$R=10$', P16_PQ = '$PQ=16$', P16_QW = '$QW=12$'
const T16 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [-10, 0], Cc: P2 = [18, 0], B: P2 = [0, -9], D: P2 = [0, 19]
    const P = lerpP(B, A, 4 / 7), Q = lerpP(B, Cc, 4 / 7), W = lerpP(Cc, D, 3 / 7)
    const Oc = lerpP(P, W, 0.5), O: P2 = [0, 0]
    const VB: [number, number] = [330, 300]
    const { pts, s } = fit({ A, B, C: Cc, D, P, Q, W, Oc, O }, VB, 26, { c: Oc, r: 10 })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['q']
    if (st >= 2) cf = ['c']
    if (st >= 3.5) cf = ['a']
    if (st >= 6.5) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.5) { dots.push({ p: 'P' }, { p: 'Q' }, { p: 'W' }); shown.push('P', 'Q', 'W'); reg(1.5, 'P', 'Q', 'W') }
    if (st >= 2) { segs.push({ a: 'P', b: 'Q', c: C.purple, w: 4, id: 'pq', d: 0 }, { a: 'Q', b: 'W', c: C.orange, w: 4, id: 'qw', d: 0 }); reg(2, 'pq', 'qw') }
    if (st >= 2.5) { circs.push({ c: 'Oc', r: 10 * s, id: 'circ', dash: true }); reg(2.5, 'circ') }
    if (st >= 3 && st < 6) texts.push({ x: (pts.P[0] + pts.Q[0]) / 2 - 8, y: pts.P[1] + 18, t: '16', c: C.purple, size: 15 }, { x: (pts.Q[0] + pts.W[0]) / 2 + 8, y: (pts.Q[1] + pts.W[1]) / 2, t: '12', c: C.orange, size: 15 })
    if (st >= 5) { segs.push({ a: 'P', b: 'W', c: C.green, w: 3, id: 'pw', dash: true, d: 0 }); reg(5, 'pw') }
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'Q', a: 'P', b: 'W', c: GOLD, right: true, r: 14, id: 'rq' })
    if (st >= 5.5) { angs.push({ at: 'Q', a: 'P', b: 'W', c: C.green, right: true, r: 14, id: 'rq' }); reg(5.5, 'rq') }
    if (st >= 7) { segs.push({ a: 'A', b: 'C', c: C.blue, w: 3, id: 'ac', d: 0 }, { a: 'B', b: 'D', c: C.blue, w: 3, id: 'bd', d: 0 }); reg(7, 'ac', 'bd') }
    if (st >= 7.5) angs.push({ at: 'O', a: 'C', b: 'D', c: C.green, right: true, r: 12, id: 'rO' })
    if (st >= 8) texts.push({ x: pts.O[0] - 14, y: pts.O[1] - 26, t: 'BD = 28', c: C.blue, size: 14 }, { x: pts.C[0] - 56, y: pts.O[1] + 16, t: 'AC = 28', c: C.blue, size: 14 })
    if (st >= 9) texts.push({ x: 8, y: 20, t: 'S = 392', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 4 && st < 6.5) pale = ['ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D']
    if (st >= 6.5) pale = ['circ', 'pw', 'rq', 'pq', 'qw', 'P', 'Q', 'W']
    const pad: string[] = []
    if (st >= 4) pad.push(P16_R, P16_PQ, P16_QW)
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 4 && st < 4.2 ? [P16_R, P16_PQ, P16_QW] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND16 = {
    text: '{{q|Точки $P$, $Q$, $W$ делят стороны выпуклого четырёхугольника $ABCD$ в отношении $AP : PB = CQ : QB = CW : WD = 3 : 4$,}} {{c|радиус окружности, описанной около треугольника $PQW$, равен $10$, $PQ = 16$, $QW = 12$, угол $PWQ$ — острый.}}\n{{a|а) Докажите, что треугольник $PQW$ — прямоугольный.}}\n{{b|б) Найдите площадь четырёхугольника $ABCD$.}}',
    colors: { q: C.orange, c: C.blue, a: GOLD, b: C.green } as Record<string, string>,
}
const COND16D = { ...COND16, only: true }
const S16: Scene[] = [
    condDrawScene({
        text: COND16.text, colors: COND16.colors, init: T16(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            q: [
                { patch: T16(1), wait: 3200 },
                { patch: T16(1.5), wait: 1300 },
                { ask: { round: askRound('AP : PB = 3 : 4. Какую часть AB занимает PB?', ['4/7', '3/7', '3/4', '1/2'], 'Четыре части из семи'), onCorrect: T16(1.6) } },
            ],
            c: [
                { patch: T16(2), wait: 1200 },
                { patch: T16(2.5), wait: 1600 },
                { tapAsk: { prompt: 'Нажми на сторону PQ: хорда длиной 16', ids: ['pq'], patch: (f) => T16(f.length ? 3 : 2.5) } },
            ],
            a: [
                { patch: T16(3.5), wait: 1200 },
                { loop: [['pq', C.purple], ['qw', C.orange]].map(([id, c], i) => ({ patch: T16(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Угол W', next: 'Вижу PW = 20', parts: [
            deck(T16(3.5, 3.5), [
                pause(500), upd(T16(4, 3.5)), pause(900),
                line(<TrickCard>Хорда 16, диаметр 20: синус вписанного угла напротив — <Gold>16 : 20</Gold></TrickCard>, 5200), pause(1000),
                look('sin ∠PWQ = 16 : 20 =', ['4/5', '3/5', '5/4', '8/5'], 'Хорду делим на диаметр'),
                look('Угол PWQ острый. cos ∠PWQ =', ['3/5', '4/5', '−3/5', '1/5'], '√(1 − 16/25), знак плюс'),
                look('Теорема косинусов для PQ: 256 = PW² + 144 − 2 · PW · 12 · 3/5.\nКакое уравнение?', ['5PW² − 72PW − 560 = 0', 'PW² = 400', '5PW = 72', 'PW² + 12 = 16'], 'Умножаем на 5'),
                look('Дискриминант 72² + 4 · 5 · 560 = 16384, корень 128.\nPW =', ['20', '5,6', '12', '16'], '(72 + 128) : 10', T16(5, 4)),
            ], 420, COND16D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T16(5, 5), [
                pause(500),
                line(<>Давай заметим: чему равны <Gold>квадраты</Gold> сторон?</>, 2200),
                calc([
                    { label: 'PQ^2', expr: '16\\cdot 16', value: '256', options: ['256', '32', '196', '226'], hint: 'Шестнадцать на шестнадцать', c: C.purple },
                    { label: 'QW^2', expr: '12\\cdot 12', value: '144', options: ['144', '24', '124', '164'], hint: 'Двенадцать на двенадцать', c: C.orange },
                    { label: 'PW^2', expr: '20\\cdot 20', value: '400', options: ['400', '40', '200', '800'], hint: 'Двадцать на двадцать', c: C.green },
                ]),
                squint(<>Сложи два меньших квадрата</>),
                look('144 + 256 = 400.\nЗначит, QW² + PQ² =', ['PW²', 'PQ · QW', '2 · PW', 'QW'], 'Четыреста — это квадрат PW'),
                look('Сумма квадратов двух сторон равна квадрату третьей.\nЧто значит?', ['Обратная теорема Пифагора: угол Q = 90°', 'Угол W = 90°', 'Треугольник равнобедренный', 'Ничего'], 'Против самой длинной стороны'),
                pause(400), upd(T16(5.4, 5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> треугольника PQW</>, answers: ['rq'], ok: 'Угол при Q прямой', why: () => 'Угол напротив стороны 20', patch: (f) => (f.length ? T16(5.5, 5.4) : T16(5.4, 5.4)) }),
                pause(700), line(<><Mk c={C.green}>PQW — прямоугольный</Mk></>, 2600),
            ], 420, COND16D),
        ],
    },
    {
        title: 'Площадь', next: 'Площадь 392', parts: [
            deck(T16(5.5, 5.5), [
                pause(500), upd(T16(6.5, 5.5)), pause(900),
                line(<TrickCard>Площадь четырёхугольника: <Gold>половина произведения диагоналей на синус угла между ними</Gold></TrickCard>, 5600), pause(1000),
                upd(T16(7, 6.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>две диагонали</Mk></>, answers: ['ac', 'bd'], ok: 'AC и BD', why: () => 'Диагонали идут из вершин через четырёхугольник' }),
                look('CQ : CB = CW : CD =\n= 3 : 7, угол C общий.\nТреугольник CQW подобен CBD, значит QW …', ['∥ BD, коэффициент 3/7', '⟂ BD', '= BD', 'делит BD пополам'], 'Две пропорциональные стороны и угол'),
                look('QW = 12 = 3/7 · BD.\nBD =', ['28', '16', '36', '14'], '12 · 7 : 3'),
                look('BP : BA = BQ : BC =\n= 4 : 7.\nТогда PQ ∥ AC с коэффициентом 4/7.\nAC =', ['28', '16', '36', '14'], '16 · 7 : 4', T16(8, 7)),
                look('PQ ∥ AC и QW ∥ BD, угол PQW = 90°.\nУгол между диагоналями?', ['90°', '45°', '60°', '180°'], 'Параллельные углы равны', T16(8, 7.5)),
                look('S = ½ · AC · BD · sin 90° = ½ · 28 · 28 =\n= \n= ', ['392', '784', '196', '28'], '28 · 14', T16(9, 8)),
            ], 420, COND16D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Хорда 16, диаметр 20: синус 16 : 20 = 4/5', '12² + 16² = 20²: прямоугольный', 'Диагонали 28 и 28, угол 90°: площадь 28 · 28 : 2'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Площадь 392', parts: [
            deck(T16(3.5, 3.5), [
                upd(T16(5, 3.5)), line(<MathText>sin W = 16 : 20 = 4/5, PW = 20</MathText>), ack('Понял, PW = 20'),
                upd(T16(5.5, 5)), line(<MathText>12² + 16² = 20²: угол Q = 90°</MathText>), ack('Понял, пункт а) доказан'),
                upd(T16(8, 5.5)), line(<MathText>QW ∥ BD, PQ ∥ AC: диагонали по 28</MathText>), ack('Понял, 28 и 28'),
                upd(T16(9, 8)), line(<MathText>S = ½ · 28 · 28 = 392</MathText>, 1500),
            ], 420, COND16D),
        ],
    },
]
export const P17_QUAD_POINTS: SceneLesson = {
    question: 'ЕГЭ 17: три точки на сторонах четырёхугольника',
    mascot: 'Три точки',
    last: 'Задача решена',
    scenes: S16,
    trials: [ dessert('Три точки', ['Дискриминант 16384 не испугал', 'Все диагонали пересеклись под прямым углом', 'Площадь 392, настроение тоже', 'Хорда и диаметр дружат, как мы']) ],
}

// ===== Задача 17. Окружность через B и C; ∠A = 45°, B1C1 = 6, S(AB1C1) = 1/8 S(BCB1C1) =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 1.5 окружность через B и C; 2 точки C1, B1; 2.5 хорда B1C1; 3 цель а);
// 4.4 углы при B и B1 (золотые); 4.5 они равны β; пункт б: 6 цель; 6.5 угол A = 45° и числа; 7 B1C1 = 6, BC = 18; 8 ответ.
const P17_B1C1 = '$B_1C_1=6$', P17_A = '$\\angle A=45^\\circ$', P17_S = '$S(AB_1C_1)=\\tfrac18S(BCB_1C_1)$'
const circum = (a: P2, b: P2, c: P2): { o: P2; r: number } => {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
    const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d
    const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d
    return { o: [ux, uy], r: Math.hypot(a[0] - ux, a[1] - uy) }
}
const T17 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [0, 0], c45 = Math.SQRT1_2
    const B: P2 = [12, 0], Cc: P2 = [15 * c45, 15 * c45], C1: P2 = [5, 0], B1: P2 = [4 * c45, 4 * c45]
    const { o, r } = circum(B, Cc, C1)
    const VB: [number, number] = [350, 280]
    const { pts, s } = fit({ A, B, C: Cc, C1, B1, O: o }, VB, 28, { c: o, r })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2) cf = ['c']
    if (st >= 3) cf = ['a']
    if (st >= 6) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'A', b: 'C', id: 'ac', d: 0.5 }, { a: 'B', b: 'C', id: 'bc', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'ac', 'bc', 'A', 'B', 'C')
    }
    if (st >= 1.5) { circs.push({ c: 'O', r: r * s, id: 'circ' }); reg(1.5, 'circ') }
    if (st >= 2) { dots.push({ p: 'C1' }, { p: 'B1' }); shown.push('C1', 'B1'); reg(2, 'C1', 'B1') }
    if (st >= 2.4) { const g = st >= 2.5; segs.push({ a: 'C1', b: 'B1', id: 'b1c1', d: 0, c: g ? C.purple : undefined, w: g ? 4 : undefined }); reg(2.5, 'b1c1') }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'B', a: 'A', b: 'C', c: GOLD, r: 24, id: 'aB' }, { at: 'B1', a: 'A', b: 'C1', c: GOLD, r: 22, id: 'aB1' })
    if (st >= 4.5 && st < 6) angs.push({ at: 'B', a: 'A', b: 'C', c: C.blue, r: 24, label: 'β', id: 'aB' }, { at: 'B1', a: 'A', b: 'C1', c: C.blue, r: 22, label: 'β', id: 'aB1' })
    if (st >= 6.5) angs.push({ at: 'A', a: 'B', b: 'C', c: C.green, r: 26, label: '45°', id: 'aA' })
    if (st >= 7) texts.push({ x: pts.C1[0] - 34, y: pts.C1[1] + 30, t: '6', c: C.purple, size: 15 })
    if (st >= 7.5) texts.push({ x: (pts.B[0] + pts.C[0]) / 2 + 10, y: (pts.B[1] + pts.C[1]) / 2, t: '18', c: C.green, size: 15 })
    if (st >= 8) texts.push({ x: 8, y: 20, t: 'BC = 18, R = 3√(20 − 6√2)', c: C.green, size: 14 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 6) pale = []
    if (st >= 6) pale = ['ab', 'ac']
    const pad: string[] = []
    if (st >= 6.5) pad.push(P17_A, P17_B1C1, P17_S)
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale: pale && pale.length ? pale : undefined, pad: pad.length ? pad : undefined, padHot: st >= 6.5 && st < 6.7 ? [P17_A, P17_B1C1, P17_S] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND17 = {
    text: '{{t|Окружность проходит через вершины $B$ и $C$ треугольника $ABC$}} {{c|и пересекает $AB$ и $AC$ в точках $C_1$ и $B_1$ соответственно.}}\n{{a|а) Докажите, что треугольник $ABC$ подобен треугольнику $AB_1C_1$.}}\n{{b|б) Вычислите длину стороны $BC$ и радиус данной окружности, если $\\angle A = 45°$, $B_1C_1 = 6$ и площадь треугольника $AB_1C_1$ в восемь раз меньше площади четырёхугольника $BCB_1C_1$.}}',
    colors: { t: C.blue, c: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND17D = { ...COND17, only: true }
const S17: Scene[] = [
    condDrawScene({
        text: COND17.text, colors: COND17.colors, init: T17(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T17(1), wait: 3000 },
                { patch: T17(1.5), wait: 1600 },
            ],
            c: [
                { patch: T17(2), wait: 1500 },
                { patch: T17(2.2), wait: 200 },
                { ask: { round: askRound('Вершины B, C, C₁, B₁ лежат на круге. Какой это четырёхугольник?', ['Вписанный BCB₁C₁', 'Параллелограмм', 'Трапеция', 'Ромб'], 'Все четыре вершины на окружности'), onCorrect: T17(2.4) } },
                { tapAsk: { prompt: 'Нажми на хорду B₁C₁', ids: ['b1c1'], patch: (f) => T17(f.length ? 2.5 : 2.4) } },
            ],
            a: [
                { patch: T17(3), wait: 1200 },
                { loop: [['bc', C.green], ['b1c1', C.purple]].map(([id, c], i) => ({ patch: T17(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные углы', next: 'Вижу углы β', parts: [
            deck(T17(3, 3), [
                pause(500), upd(T17(3.5, 3)), pause(900),
                look('Угол A общий.\nЧто ещё найти для подобия?', ['Ещё один равный угол', 'Равные стороны', 'Параллельные стороны', 'Площадь'], 'Два угла'),
                line(<TrickCard>Четырёхугольник в круге: противоположные углы в сумме <Gold>180°</Gold></TrickCard>, 5200), pause(1000),
                look('В вписанном четырёхугольнике сумма противоположных углов', ['180°', '90°', '360°', '270°'], 'Свойство вписанного'),
                look('∠C₁BC + ∠C₁B₁C = 180°.\nА ∠AB₁C₁ + ∠C₁B₁C =', ['180° (смежные)', '90°', '360°', '45°'], 'B₁ лежит на AC'),
                pause(400), upd(T17(4.4, 3.5)), pause(500),
                tap({ prompt: <>Нажми на два <Mk c={C.blue}>равных угла</Mk> β: при B и при B₁</>, answers: ['aB', 'aB1'], ok: '∠ABC = ∠AB₁C₁ = β', why: () => 'Оба дополняют угол C₁B₁C до 180°', patch: (f) => (f.length === 2 ? T17(4.5, 4.4) : T17(4.4, 4.4)) }),
            ], 420, COND17D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T17(4.5, 4.5), [
                pause(500),
                look('Угол A общий и угол β равен.\nПодобие по…', ['Двум углам', 'Трём сторонам', 'Двум сторонам', 'Высоте'], 'Первый признак'),
                pause(700), line(<><Mk c={C.green}>△ABC ∼ △AB₁C₁</Mk></>, 2600),
            ], 420, COND17D),
        ],
    },
    {
        title: 'BC и радиус', next: 'BC = 18', parts: [
            deck(T17(4.5, 4.5), [
                pause(500), upd(T17(6.5, 4.5)), pause(900),
                look('S(AB₁C₁) = x, четырёхугольник 8x.\nТогда S(ABC) =', ['9x', '8x', '7x', '16x'], 'x + 8x'),
                look('Площади подобных как квадрат коэффициента. k² = x : 9x = 1/9. k =\n= \n= ', ['1/3', '1/9', '1/81', '3'], 'Корень', T17(7, 6.5)),
                look('B₁C₁ : BC = 1/3.\nBC =', ['18', '2', '6', '54'], '6 · 3', T17(7.5, 7)),
                look('Радиус найдём по теореме синусов.\nНужен…', ['Синус угла, на который опирается хорда B₁C₁', 'Площадь круга', 'Угол A', 'Периметр'], 'B₁C₁ = 2R sin(угол)'),
                look('Пусть AB₁ = y, тогда AB =\n= \n= 3y.\nЧто находим теоремой косинусов в AB₁B?', ['BB₁² = y² + 9y² − 6y² · √2/2 = y²(10 − 3√2)', 'BC', 'Радиус сразу', 'Угол A'], 'Сторона y, сторона 3y, угол 45°'),
                look('sin ∠ABB₁ = AB₁ · sin 45° : BB₁ =\n= \n= ', ['√2 : (2√(10 − 3√2))', '1/2', '√2/2', '3/5'], 'Теорема синусов в AB₁B'),
                look('Угол C₁BB₁ = ∠ABB₁ опирается на хорду B₁C₁ = 6. 2R =\n= \n= 6 : sin.\nR =', ['3√(20 − 6√2)', '3', '6√2', '9'], 'Подставляем и убираем иррациональность', T17(8, 7.5)),
            ], 420, COND17D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Вписанный четырёхугольник: 180° у противоположных, смежные дают равные углы', 'Площади 1 и 9: коэффициент подобия 1/3', 'Хорда 6 и синус: диаметр 6 делим на синус'] },
        ],
    },
    {
        title: 'Весь путь', next: 'BC = 18', parts: [
            deck(T17(3, 3), [
                upd(T17(4.5, 3)), line(<MathText>Вписанный четырёхугольник: ∠ABC = ∠AB₁C₁</MathText>), ack('Понял, углы β и β'),
                upd(T17(4.5, 4.5)), line(<MathText>Два угла равны: △ABC ∼ △AB₁C₁</MathText>), ack('Понял, пункт а) доказан'),
                upd(T17(7.5, 4.5)), line(<MathText>S = 1 : 9, k = 1/3, BC = 6 · 3 = 18</MathText>), ack('Понял, BC = 18'),
                upd(T17(8, 7.5)), line(<MathText>2R = 6 : sin, R = 3√(20 − 6√2)</MathText>, 1500),
            ], 420, COND17D),
        ],
    },
]
export const P17_CIRC_BC: SceneLesson = {
    question: 'ЕГЭ 17: окружность через B и C',
    mascot: 'Круг через B и C',
    last: 'Задача решена',
    scenes: S17,
    trials: [dessert('Круг через B и C', ['Круг прошёл, и я прошёл', 'Корень из 20 минус 6√2 — звучит гордо', 'Подобие найдено, друзья тоже', 'Вписался в четырёхугольник, как в тусу'])],
}

// ===== Задача 18. Параллелограмм, AM = MC, AB = 5, BC = 10, ∠BAD = 60° =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 параллелограмм; 1.5 точка M; 2 AM = MC; 2.4 треугольник AMD; 3 цель а); 4 диагональ AC;
// 4.5 углы MAC и MCA = α; 4.8 угол CAD (золотой); 5 он тоже α; пункт б: 7 цель, числа; 8 AM = 7, BM = 3; 9 ответ.
const P18_AB = '$AB=5$', P18_BC = '$BC=10$', P18_A = '$\\angle BAD=60^\\circ$'
const T18 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [0, 0], D: P2 = [10, 0], B: P2 = [2.5, 5 * Math.sin(Math.PI / 3)], Cc: P2 = [12.5, B[1]], M: P2 = [5.5, B[1]]
    const VB: [number, number] = [360, 170]
    const { pts } = fit({ A, B, C: Cc, D, M }, VB, 24)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['g']
    if (st >= 2) cf = ['e']
    if (st >= 3) cf = ['a']
    if (st >= 7) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'A', b: 'D', id: 'ad', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.5) { dots.push({ p: 'M' }); shown.push('M'); reg(1.5, 'M') }
    if (st >= 2) { ticks.push({ a: 'A', b: 'M', n: 2, c: C.green }, { a: 'M', b: 'C', n: 2, c: C.green }); reg(2, 'tAM', 'tMC') }
    if (st >= 2.4) { const g = st >= 2.8; segs.push({ a: 'A', b: 'M', id: 'am', d: 0, c: g ? C.purple : undefined, w: g ? 3 : undefined }, { a: 'M', b: 'D', id: 'md', d: 0, c: g ? C.purple : undefined, w: g ? 3 : undefined }); reg(2.8, 'am', 'md') }
    if (st >= 4) { segs.push({ a: 'A', b: 'C', c: C.orange, w: 3, id: 'ac', d: 0 }); reg(4, 'ac') }
    if (st >= 4.5 && st < 6) angs.push({ at: 'A', a: 'M', b: 'C', c: C.blue, r: 24, label: 'α', id: 'amc' }, { at: 'C', a: 'M', b: 'A', c: C.blue, r: 22, label: 'α', id: 'acm' })
    if (st >= 4.8 && st < 5) angs.push({ at: 'A', a: 'C', b: 'D', c: GOLD, r: 34, id: 'acd' })
    if (st >= 5 && st < 6) angs.push({ at: 'A', a: 'C', b: 'D', c: C.blue, r: 34, label: 'α', id: 'acd' })
    if (st >= 8) texts.push({ x: (pts.A[0] + pts.M[0]) / 2 - 4, y: (pts.A[1] + pts.M[1]) / 2 + 4, t: '7', c: C.green, size: 15 }, { x: (pts.B[0] + pts.M[0]) / 2 - 4, y: pts.B[1] - 8, t: '3', c: C.green, size: 15 })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'r = (17√3 − 3√13) : 10', c: C.green, size: 14 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 7) pale = ['ab', 'cd', 'bc', 'B', 'C']
    if (st >= 7) pale = ['ab', 'cd', 'bc', 'ac', 'tAM', 'tMC', 'B', 'C']
    const pad: string[] = []
    if (st >= 7) pad.push(P18_AB, P18_BC, P18_A)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P18_AB, P18_BC, P18_A] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND18 = {
    text: '{{g|На стороне $BC$ параллелограмма $ABCD$ выбрана точка $M$}} {{e|такая, что $AM = MC$.}}\n{{a|а) Докажите, что центр вписанной в треугольник $AMD$ окружности лежит на диагонали $AC$.}}\n{{b|б) Найдите радиус вписанной в треугольник $AMD$ окружности, если $AB = 5$, $BC = 10$, $\\angle BAD = 60°$.}}',
    colors: { g: C.blue, e: C.green, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND18D = { ...COND18, only: true }
const S18: Scene[] = [
    condDrawScene({
        text: COND18.text, colors: COND18.colors, init: T18(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            g: [
                { patch: T18(1), wait: 3200 },
                { patch: T18(1.5), wait: 1200 },
            ],
            e: [
                { patch: T18(2), wait: 1300 },
                { ask: { round: askRound('AM = MC. Какой это треугольник — AMC?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупоугольный'], 'Две равные стороны'), onCorrect: T18(2.2) } },
            ],
            a: [
                { patch: T18(2.4), wait: 600 },
                { tapAsk: { prompt: 'Нажми на AM и MD: это стороны треугольника AMD', ids: ['am', 'md'], patch: (f) => T18(f.length === 2 ? 3 : 2.4) } },
                { loop: [['am', C.purple], ['md', C.purple]].map(([id, c], i) => ({ patch: T18(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Биссектриса', next: 'Вижу углы α', parts: [
            deck(T18(3, 3), [
                pause(500), upd(T18(3.5, 3)), pause(900),
                line(<TrickCard>Центр вписанного круга лежит на <Gold>биссектрисе</Gold> каждого угла треугольника</TrickCard>, 5200), pause(1000),
                look('Значит достаточно доказать про AC…', ['AC — биссектриса угла MAD', 'AC — медиана', 'AC — высота', 'AC = AD'], 'Центр на биссектрисе'),
                pause(400), upd(T18(4, 3.5)), pause(700),
                look('AM = MC.\nТреугольник AMC —', ['Равнобедренный: ∠MAC = ∠MCA = α', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Углы при основании AC', T18(4.5, 4)),
                pause(500), upd(T18(4.8, 4.5)), pause(500),
                tap({ prompt: <>Нажми на угол, равный <Mk c={C.blue}>∠MCA</Mk> как накрест лежащий</>, answers: ['acd'], ok: '∠CAD = ∠MCA = α (BC ∥ AD)', why: () => 'Нужен угол CAD при AD', patch: (f) => (f.length ? T18(5, 4.8) : T18(4.8, 4.8)) }),
            ], 420, COND18D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T18(5, 5), [
                pause(500),
                look('∠MAC = ∠CAD = α.\nТогда AC делит угол MAD…', ['Пополам', '1 : 2', 'Не делит', 'Под прямым углом'], 'Оба по α'),
                pause(700), line(<><Mk c={C.green}>AC — биссектриса, центр на AC</Mk></>, 2600),
            ], 420, COND18D),
        ],
    },
    {
        title: 'Радиус', next: 'Радиус найден', parts: [
            deck(T18(5, 5), [
                pause(500), upd(T18(7, 5)), pause(900),
                look('Радиус вписанного круга:', ['Площадь : полупериметр', 'Площадь · полупериметр', 'Сторона : 2', 'Периметр : 6'], 'r = S : p'),
                look('Высота параллелограмма h = 5 · sin 60° =\n= \n= ', ['5√3/2', '5/2', '5√3', '10'], 'Катет против 60°'),
                look('S(AMD) = ½ · AD · h = ½ · 10 · 5√3/2 =\n= \n= ', ['25√3/2', '25√3', '25/2', '50'], 'Основание AD = 10'),
                look('Пусть AM = MC = x, BM =\n= \n= 10 − x.\nУгол B = 120°.\nТеорема косинусов в ABM для стороны AM:', ['x² = 25 + (10 − x)² + 5(10 − x)', 'x² = 25 + x²', 'x = 5', 'x² = 100 − 25'], 'cos 120° = −1/2', T18(8, 7)),
                look('Решаем: x = 7.\nЗначит AM = 7, BM = 3.\nMD найдём из треугольника MCD (MC = 7, CD = 5, угол C = 60°): MD² = 49 + 25 − 35 =\n= \n= ', ['39', '74', '109', '84'], '2 · 7 · 5 · 1/2 = 35'),
                look('Полупериметр AMD: (7 + 10 + √39) : 2. r = S : p =\n= \n= ', ['25√3 : (17 + √39)', '25√3 : 17', '17 : 25√3', '10'], 'Двойки сокращаются'),
                look('Избавляемся от иррациональности: умножаем на (17 − √39).\nЗнаменатель 289 − 39 =', ['250', '328', '17', '50'], 'Разность квадратов'),
                look('r = 25√3 (17 − √39) : 250 =\n= \n= ', ['(17√3 − 3√13) : 10', '(17√3 + 3√13) : 10', '25√3 : 17', '√3 : 2'], '√3 · √39 = 3√13', T18(9, 8)),
            ], 420, COND18D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Центр вписанного круга на биссектрисе: проверяем равные углы по α', 'Радиус: площадь 25√3 : 2, полупериметр (17 + √39) : 2', 'Разность квадратов: 17² − 39 = 250'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Радиус найден', parts: [
            deck(T18(3, 3), [
                upd(T18(5, 3)), line(<MathText>Накрест лежащие: ∠CAD = ∠MCA = α</MathText>), ack('Понял, углы α и α'),
                upd(T18(5, 5)), line(<MathText>AC делит угол пополам: центр на AC</MathText>), ack('Понял, пункт а) доказан'),
                upd(T18(8, 5)), line(<MathText>AM = 7, BM = 3, S = 25√3 : 2</MathText>), ack('Понял, AM = 7'),
                upd(T18(9, 8)), line(<MathText>r = S : p = (17√3 − 3√13) : 10</MathText>, 1500),
            ], 420, COND18D),
        ],
    },
]
export const P17_PAR_INCENTRE: SceneLesson = {
    question: 'ЕГЭ 17: параллелограмм и вписанный круг',
    mascot: 'Параллелограмм и круг',
    last: 'Задача решена',
    scenes: S18,
    trials: [dessert('Параллелограмм и круг', ['Биссектриса нашлась, настроение тоже', 'Радиус с корнями, а я без паники', 'AM = MC, как мы с тобой', 'Иррациональность убрана из знаменателя и из жизни'])],
}
