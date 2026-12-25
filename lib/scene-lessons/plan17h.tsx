'use client'

// ЕГЭ 17 планиметрия, часть 8: квадрат и середины сторон, трапеция с перпендикулярными диагоналями, медианы двух прямоугольных треугольников.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, ix, look } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

const lerpP = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
const midP = (p: P2, q: P2): P2 => lerpP(p, q, 0.5)

// ===== Задача 22. Квадрат ABCD, M и N — середины AB и BC, K = CM ∩ DN, AB = 2√10 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 квадрат; 1.5 M и N, равные половины; 2 отрезки CM и DN, точка K; 3 цель а); 4.4 прямые углы (золотые); 4.5 они зелёные;
// 5 диаметр MN; 5.5 отрезок BK; 6 угол BKM = 45°; пункт б: 7 цель, число; 7.4 отрезки MD, AK, круг; 7.5 углы α; 9 ответ.
const P22_AB = '$AB=2\\sqrt{10}$'
const T22 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const a = 2 * Math.sqrt(10)
    const A: P2 = [0, 0], B: P2 = [a, 0], Cc: P2 = [a, a], D: P2 = [0, a], M: P2 = [a / 2, 0], N: P2 = [a, a / 2]
    const K = ix(Cc, M, D, N)
    const Q = midP(M, D)
    const VB: [number, number] = [300, 300]
    const { pts, s } = fit({ A, B, C: Cc, D, M, N, K, Q }, VB, 28, st >= 7.4 ? { c: Q, r: Math.hypot(D[0] - M[0], D[1] - M[1]) / 2 } : undefined)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['s']
    if (st >= 2) cf = ['k']
    if (st >= 3) cf = ['a']
    if (st >= 7) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.5) {
        dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N')
        ticks.push({ a: 'B', b: 'M', n: 1, c: C.green }, { a: 'B', b: 'N', n: 1, c: C.green }, { a: 'M', b: 'A', n: 1, c: C.green }, { a: 'N', b: 'C', n: 1, c: C.green }); reg(1.5, 'M', 'N', 'tBM', 'tBN', 'tMA', 'tNC')
    }
    if (st >= 2) {
        const g = st >= 2.8
        segs.push({ a: 'C', b: 'M', id: 'cm', d: 0, c: g ? C.purple : undefined, w: g ? 3 : undefined }, { a: 'D', b: 'N', id: 'dn', d: 0.5, c: g ? C.orange : undefined, w: g ? 3 : undefined })
        dots.push({ p: 'K' }); shown.push('K'); reg(2.8, 'cm', 'dn', 'K')
    }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'K', a: 'M', b: 'D', c: GOLD, right: true, r: 12, id: 'rK' }, { at: 'B', a: 'A', b: 'C', c: GOLD, right: true, r: 12, id: 'rB' })
    if (st >= 4.5 && st < 7) angs.push({ at: 'K', a: 'M', b: 'D', c: C.green, right: true, r: 12, id: 'rK' }, { at: 'B', a: 'A', b: 'C', c: C.green, right: true, r: 12, id: 'rB' })
    if (st >= 5) { segs.push({ a: 'M', b: 'N', c: C.blue, w: 3, id: 'mn', dash: true, d: 0 }); reg(5, 'mn') }
    if (st >= 5.5) { segs.push({ a: 'B', b: 'K', c: C.green, w: 3, id: 'bk', d: 0 }); reg(5.5, 'bk') }
    if (st >= 6 && st < 7) angs.push({ at: 'K', a: 'B', b: 'M', c: C.green, r: 30, label: '45°', id: 'a45' })
    if (st >= 7.4) { segs.push({ a: 'M', b: 'D', c: C.blue, w: 3, id: 'md', d: 0 }, { a: 'A', b: 'K', c: C.blue, w: 3, id: 'ak', d: 0.4 }); reg(7.4, 'md', 'ak') }
    if (st >= 7.45 && st < 7.5) angs.push({ at: 'D', a: 'M', b: 'A', c: GOLD, r: 22, id: 'aD' }, { at: 'K', a: 'M', b: 'A', c: GOLD, r: 22, id: 'aKA' })
    if (st >= 7.5) angs.push({ at: 'D', a: 'M', b: 'A', c: C.blue, r: 22, label: 'α', id: 'aD' }, { at: 'K', a: 'M', b: 'A', c: C.blue, r: 22, label: 'α', id: 'aKA' })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'R = 10/3', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 7) pale = ['mn', 'bk', 'tBM', 'tBN', 'tMA', 'tNC', 'N', 'bc']
    const pad: string[] = []
    if (st >= 7) pad.push(P22_AB)
    return { vb: VB, pts, circs: st >= 7.4 ? [{ c: 'Q', r: (Math.hypot(D[0] - M[0], D[1] - M[1]) / 2) * s, id: 'circ', dash: true }] : [], segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P22_AB] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND22 = {
    text: '{{s|В квадрате $ABCD$ точки $M$ и $N$ — середины сторон $AB$ и $BC$ соответственно.}} {{k|Отрезки $CM$ и $DN$ пересекаются в точке $K$.}}\n{{a|а) Докажите, что $\\angle BKM = 45°$.}}\n{{b|б) Найдите радиус окружности, описанной около треугольника $ABK$, если сторона $AB = 2\\sqrt{10}$.}}',
    colors: { s: C.blue, k: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND22D = { ...COND22, only: true }
const S22: Scene[] = [
    condDrawScene({
        text: COND22.text, colors: COND22.colors, init: T22(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            s: [
                { patch: T22(1), wait: 3200 },
                { patch: T22(1.5), wait: 1500 },
            ],
            k: [
                { patch: T22(2), wait: 800 },
                { tapAsk: { prompt: 'Нажми на CM и на DN', ids: ['cm', 'dn'], patch: (f) => T22(f.length === 2 ? 2.8 : 2) } },
                { ask: { round: askRound('Какие треугольники на чертеже равны?', ['BCM и CDN', 'ABD и BCD', 'AMD и BNC', 'Никакие'], 'Катеты равны и прямые углы'), onCorrect: T22(2.9) } },
            ],
            a: [
                { patch: T22(3), wait: 1200 },
                { loop: [['cm', C.purple], ['dn', C.orange]].map(([id, c], i) => ({ patch: T22(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Прямые углы', next: 'Вижу два прямых угла', parts: [
            deck(T22(3, 3), [
                pause(500),
                look('Прямоугольные треугольники BCM и CDN.\nЧто равно?', ['Катеты: BC = CD и BM = CN', 'Гипотенузы и углы B', 'Только углы', 'Ничего'], 'Сторона квадрата и её половина'),
                look('Значит ∠NDC = ∠MCB.\nСумма острых в CDN равна 90°.\nУгол NKC =', ['90°', '45°', '60°', '30°'], '∠DNC + ∠KCN = 90°'),
                pause(400), upd(T22(4.4, 3)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>два прямых угла</Mk>: при K и при B</>, answers: ['rK', 'rB'], ok: '∠MKN = 90° и ∠MBN = 90°', why: () => 'Нужны оба прямых угла', patch: (f) => (f.length === 2 ? T22(4.5, 4.4) : T22(4.4, 4.4)) }),
            ], 420, COND22D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T22(4.5, 4.5), [
                pause(500),
                line(<TrickCard>Два угла по 90° напротив друг друга — <Gold>вокруг можно описать круг</Gold>, а MN — его диаметр</TrickCard>, 5400), pause(1000),
                look('Четырёхугольник BMKN: два угла по 90°.\nЧто можно сделать?', ['Описать окружность с диаметром MN', 'Вписать окружность', 'Провести диагональ', 'Ничего'], 'Вписанный четырёхугольник', T22(5, 4.5)),
                look('BM = BN.\nРавные хорды стягивают…', ['Равные дуги', 'Дуги 90°', 'Дуги вдвое больше', 'Параллельные дуги'], 'Хорда и дуга', T22(5.5, 5)),
                look('Значит ∠BKM = ∠BKN.\nВместе они дают 90°.\n∠BKM =', ['45°', '30°', '60°', '90°'], 'Пополам', T22(6, 5.5)),
                pause(700), line(<><Mk c={C.green}>∠BKM = 45°</Mk></>, 2600),
            ], 420, COND22D),
        ],
    },
    {
        title: 'Радиус', next: 'R = 10/3', parts: [
            deck(T22(6, 6), [
                pause(500), upd(T22(7, 6)), pause(900),
                look('Радиус описанного круга по теореме синусов: AB : sin ∠AKB = 2R.\nУгол AKB =', ['45° + α', '90°', '45°', '135°'], '∠BKA = ∠BKM + ∠MKA'),
                look('A, M, K, D: углы MAD и MKD оба прямые.\nЧто на круге?', ['MD — диаметр, все четыре точки на круге', 'AK — диаметр', 'Ничего', 'Только A и D'], '∠MAD = 90°, ∠MKD = 90°', T22(7.45, 7)),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>два равных угла</Mk> α: MDA и MKA</>, answers: ['aD', 'aKA'], ok: '∠MKA = ∠MDA = α (одна дуга MA)', why: () => 'Они опираются на одну дугу MA', patch: (f) => (f.length === 2 ? T22(7.5, 7.45) : T22(7.45, 7.45)) }),
                look('В треугольнике MAD: AM = √10, AD = 2√10. sin α =\n= \n= ', ['1/√5', '2/√5', '1/2', '1/5'], 'AM : MD = √10 : √50'),
                look('cos α =', ['2/√5', '1/√5', '1/2', '4/5'], 'AD : MD'),
                look('sin(45° + α) = sin 45° · cos α + cos 45° · sin α =\n= \n= ', ['3/√10', '1/√10', '3/10', '2/√5'], '√2/2 · 3/√5'),
                look('2R = 2√10 : (3/√10) =\n= 20/3.\nR =', ['10/3', '20/3', '3', '5'], 'Половина', T22(9, 7.5)),
            ], 420, COND22D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Два угла по 90° напротив друг друга: круг с диаметром MN', 'Равные хорды 5 и 5: равные углы по 45°', 'Синус суммы: sin(45° + α) = 3 : √10'] },
        ],
    },
    {
        title: 'Весь путь', next: 'R = 10/3', parts: [
            deck(T22(3, 3), [
                upd(T22(4.5, 3)), line(<MathText>Равные треугольники: ∠MKN = 90° и ∠MBN = 90°</MathText>), ack('Понял, два прямых угла'),
                upd(T22(6, 4.5)), line(<MathText>MN — диаметр, BM = BN: ∠BKM = 45°</MathText>), ack('Понял, пункт а) доказан'),
                upd(T22(7.5, 6)), line(<MathText>MD — диаметр: ∠MKA = ∠MDA = α</MathText>), ack('Понял, углы α и α'),
                upd(T22(9, 7.5)), line(<MathText>sin(45° + α) = 3 : √10, 2R = 20/3, R = 10/3</MathText>, 1500),
            ], 420, COND22D),
        ],
    },
]
export const P17_SQUARE_MID: SceneLesson = {
    question: 'ЕГЭ 17: квадрат и середины сторон',
    mascot: 'Квадрат и середины',
    last: 'Задача решена',
    scenes: S22,
    trials: [dessert('Квадрат', ['Квадрат ровный, настроение тоже', 'K нашли, 45° в кармане', 'Середины на месте, нервы тоже', 'Радиус десять третьих — звучит гордо'])],
}

// ===== Задача 23. Равнобедренная трапеция с перпендикулярными диагоналями; BC = 7, AD = 17 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 трапеция; 1.4 диагонали; 1.8 точка O; 2 круг на AD; 2.4 точка M, AM, прямой угол; 2.6 круг на CD; 2.8 точка N, CN, прямой угол;
// 3 точка P; 3.5 цель а); 4.4 прямой угол между диагоналями (золотой); 4.5 он зелёный; 4.8 угол 45° и BC = CP; 5.5 AB = AP; пункт б: 7 цель, числа; 8 BP = 7√2, AP = 13; 9 ответ.
const P23_BC = '$BC=7$', P23_AD = '$AD=17$'
const T23 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [-8.5, 0], D: P2 = [8.5, 0], B: P2 = [-3.5, 12], Cc: P2 = [3.5, 12], O: P2 = [0, 8.5]
    const M = fpoint(A, Cc, D), N: P2 = [3.5, 0], P: P2 = [3.5, 5], Qd = midP(Cc, D)
    const VB: [number, number] = [340, 260]
    const { pts, s } = fit({ A, B, C: Cc, D, O, M, N, P, Qd, Q0: [0, 0] }, VB, 22, { c: [0, 0], r: 8.5 })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2) cf = ['c']
    if (st >= 3) cf = ['p']
    if (st >= 3.5) cf = ['a']
    if (st >= 7) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.4) { const g = st >= 1.8; segs.push({ a: 'A', b: 'C', id: 'ac', d: 0, c: g ? C.blue : undefined, w: g ? 3 : undefined }, { a: 'B', b: 'D', id: 'bd', d: 0.5, c: g ? C.blue : undefined, w: g ? 3 : undefined }); reg(1.8, 'ac', 'bd') }
    if (st >= 1.8) { dots.push({ p: 'O' }); shown.push('O'); reg(1.8, 'O') }
    if (st >= 2) { circs.push({ c: 'Q0', r: 8.5 * s, id: 'c1', dash: true }); reg(2, 'c1') }
    if (st >= 2.4) { segs.push({ a: 'A', b: 'M', c: C.purple, w: 3, id: 'am', d: 0 }); dots.push({ p: 'M' }); shown.push('M'); angs.push({ at: 'M', a: 'A', b: 'D', c: C.green, right: true, r: 11, id: 'rM' }); reg(2.4, 'am', 'M', 'rM') }
    if (st >= 2.6) { circs.push({ c: 'Qd', r: 6.5 * s, id: 'c2', dash: true }); reg(2.6, 'c2') }
    if (st >= 2.8) { segs.push({ a: 'C', b: 'N', c: C.orange, w: 3, id: 'cn', d: 0 }); dots.push({ p: 'N' }); shown.push('N'); angs.push({ at: 'N', a: 'C', b: 'D', c: C.green, right: true, r: 11, id: 'rN' }); reg(2.8, 'cn', 'N', 'rN') }
    if (st >= 3) { dots.push({ p: 'P' }); shown.push('P'); reg(3, 'P') }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'O', a: 'B', b: 'C', c: GOLD, right: true, r: 12, id: 'rO' })
    if (st >= 4.5) angs.push({ at: 'O', a: 'B', b: 'C', c: C.green, right: true, r: 12, id: 'rO' })
    if (st >= 4.8) { angs.push({ at: 'B', a: 'C', b: 'D', c: C.orange, r: 22, label: '45°', id: 'a45' }); ticks.push({ a: 'B', b: 'C', n: 1, c: C.green }, { a: 'C', b: 'P', n: 1, c: C.green }) }
    if (st >= 5.5) ticks.push({ a: 'A', b: 'B', n: 2, c: C.orange }, { a: 'A', b: 'P', n: 2, c: C.orange })
    if (st >= 8 && st < 9) texts.push({ x: 8, y: 16, t: 'BP = 7√2, AP = 13', c: C.green, size: 14 })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'r = 21/5', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5) pale = ['am', 'cn', 'M', 'N']
    const pad: string[] = []
    if (st >= 7) pad.push(P23_BC, P23_AD)
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P23_BC, P23_AD] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND23 = {
    text: '{{t|Диагонали равнобедренной трапеции $ABCD$ с основаниями $BC$ и $AD$ перпендикулярны.}} {{c|Окружность с диаметром $AD$ пересекает боковую сторону $CD$ в точке $M$, а окружность с диаметром $CD$ пересекает основание $AD$ в точке $N$.}} {{p|Отрезки $AM$ и $CN$ пересекаются в точке $P$.}}\n{{a|а) Докажите, что в четырёхугольник $ABCP$ можно вписать окружность.}}\n{{b|б) Найдите радиус этой окружности, если $BC = 7$, $AD = 17$.}}',
    colors: { t: C.blue, c: C.purple, p: C.orange, a: GOLD, b: C.green } as Record<string, string>,
}
const COND23D = { ...COND23, only: true }
const S23: Scene[] = [
    condDrawScene({
        text: COND23.text, colors: COND23.colors, init: T23(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T23(1), wait: 3200 },
                { patch: T23(1.4), wait: 500 },
                { tapAsk: { prompt: 'Нажми на две диагонали', ids: ['ac', 'bd'], patch: (f) => T23(f.length === 2 ? 1.8 : 1.4) } },
            ],
            c: [
                { patch: T23(2), wait: 1700 },
                { ask: { round: askRound('Точка M на круге с диаметром AD. Угол AMD равен…', ['90°', '45°', '180°', '60°'], 'Вписанный угол на диаметр'), onCorrect: T23(2.4) } },
                { patch: T23(2.6), wait: 1700 },
                { ask: { round: askRound('Точка N на круге с диаметром CD. Угол CND равен…', ['90°', '45°', '180°', '60°'], 'Тоже на диаметр'), onCorrect: T23(2.8) } },
            ],
            p: [
                { patch: T23(3), wait: 1200 },
                { ask: { round: askRound('AM и CN — высоты треугольника ACD. Третья высота — DO. Где лежит P?', ['На BD: три высоты в одной точке', 'Вне трапеции', 'На AC', 'На CD'], 'Три высоты пересекаются в одной точке'), onCorrect: T23(3.2) } },
            ],
            a: [
                { patch: T23(3.5), wait: 1200 },
                { loop: [['ab', C.orange], ['bc', C.green]].map(([id, c], i) => ({ patch: T23(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные стороны', next: 'Вижу BC = CP', parts: [
            deck(T23(3.5, 3.5), [
                pause(500),
                line(<TrickCard>В четырёхугольник можно вписать круг, если <Gold>суммы противоположных сторон равны</Gold></TrickCard>, 5200), pause(1000),
                look('Круг вписывается в четырёхугольник, если…', ['Суммы противоположных сторон равны', 'Суммы противоположных углов равны', 'Диагонали равны', 'Стороны параллельны'], 'AB + CP = BC + AP'),
                look('Диагонали равнобедренной трапеции равны.\nТреугольники ABC и DCB?', ['Равны по трём сторонам', 'Подобны', 'Прямоугольные', 'Тупые'], 'AC = BD, AB = CD, BC общая'),
                pause(400), upd(T23(4.4, 3.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> между диагоналями</>, answers: ['rO'], ok: '∠BOC = 90°', why: () => 'Нужен прямой угол в точке O', patch: (f) => (f.length ? T23(4.5, 4.4) : T23(4.4, 4.4)) }),
                look('Значит ∠ACB = ∠DBC.\nДиагонали перпендикулярны.\nТреугольник BOC —', ['Равнобедренный прямоугольный, углы по 45°', 'Равносторонний', 'Тупой', 'Подобный ABC'], 'Два угла равны, один 90°'),
                look('P на BD, ∠CBP = 45°, ∠BCP =\n= \n= 90° (CN ⟂ AD ∥ BC).\nТогда BC и CP…', ['Равны: треугольник BCP равнобедренный', 'Перпендикулярны', 'Параллельны', 'Не связаны'], 'Катеты прямоугольного с углом 45°', T23(4.8, 4.5)),
            ], 420, COND23D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T23(4.8, 4.8), [
                pause(500),
                look('CO — высота равнобедренного треугольника BCP.\nЗначит CO — ещё и…', ['Медиана: BO = OP', 'Биссектриса другого угла', 'Радиус', 'Ничего'], 'Высота к основанию'),
                look('AO ⟂ BP и BO = OP.\nТреугольник ABP —', ['Равнобедренный: AB = AP', 'Прямоугольный', 'Равносторонний', 'Подобный ACD'], 'Высота и медиана', T23(5.5, 4.8)),
                look('AB = AP и BC = CP.\nТогда AB + CP =', ['AP + BC', 'AB + BC', 'AP · BC', '2AB'], 'Подставили'),
                pause(700), line(<><Mk c={C.green}>AB + CP = BC + AP: круг вписывается</Mk></>, 2800),
            ], 420, COND23D),
        ],
    },
    {
        title: 'Радиус', next: 'Радиус 21/5', parts: [
            deck(T23(5.5, 5.5), [
                pause(500), upd(T23(7, 5.5)), pause(900),
                look('Радиус вписанного круга равен…', ['Площадь : полупериметр', 'Площадь · полупериметр', 'Периметр : 4', 'Диагональ : 2'], 'r = S : p'),
                look('BCP равнобедренный прямоугольный, катет 7.\nBP =', ['7√2', '14', '7', '49'], 'Гипотенуза'),
                look('O — середина BP.\nBO = OP =', ['7√2 : 2', '7', '14', '7√2'], 'Половина'),
                look('В треугольнике AOD: AO = OD = x, гипотенуза 17. 2x² = 289. x =\n= \n= ', ['17 : √2', '17', '8,5', '17√2'], 'x² = 289 : 2'),
                look('В треугольнике AOP: AO = 17 : √2, OP =\n= \n= 7 : √2.\nAP² = (289 + 49) : 2 =', ['169, AP = 13', '338', '144', '300'], '338 : 2', T23(8, 7)),
                look('Полупериметр ABCP: (13 + 13 + 7 + 7) : 2 =', ['20', '40', '15', '26'], 'Сумма сторон пополам'),
                look('Площадь ABCP = ½ · AC · BP.\nAC = 24 : √2, BP =\n= 7√2.\nS =', ['84', '168', '42', '24'], '½ · 12√2 · 7√2'),
                look('r = 84 : 20 =', ['21/5', '4', '5', '84/13'], 'Сокращаем на 4', T23(9, 8)),
            ], 420, COND23D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Угол 90° на диаметр: AM и CN становятся высотами', 'Три высоты пересекаются в одной точке: P лежит на BD', 'Катеты 7 и 7: гипотенуза 7√2, площадь 84, полупериметр 20'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Радиус 21/5', parts: [
            deck(T23(3.5, 3.5), [
                upd(T23(4.8, 3.5)), line(<MathText>BOC — равнобедренный прямоугольный, BC = CP</MathText>), ack('Понял, BC = CP'),
                upd(T23(5.5, 4.8)), line(<MathText>AB = AP, BC = CP: суммы сторон равны</MathText>), ack('Понял, пункт а) доказан'),
                upd(T23(8, 5.5)), line(<MathText>BP = 7√2, AP = 13, полупериметр 20</MathText>), ack('Понял, полупериметр 20'),
                upd(T23(9, 8)), line(<MathText>S = 84, r = 84 : 20 = 21/5</MathText>, 1500),
            ], 420, COND23D),
        ],
    },
]
export const P17_TRAP_PERP_DIAG: SceneLesson = {
    question: 'ЕГЭ 17: трапеция с перпендикулярными диагоналями',
    mascot: 'Перпендикулярные диагонали',
    last: 'Задача решена',
    scenes: S23,
    trials: [dessert('Перпендикулярные диагонали', ['Диагонали под прямым углом, я под 100 баллов', 'Три высоты пересеклись, друзья тоже', '21/5 — звучит как пятёрка', 'Круг вписался, и я вписался'])],
}

// ===== Задача 24. Катеты BC = 1, AC = 5; CM = BC, CN = AC; медианы CP и CQ; KL =? =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник и прямой угол; 1.5 точки M, N; 2 равные катеты; 2.4 отрезок MN; 2.8 цель а); 3 медианы CP и CQ;
// 3.6 углы α; 4.4 угол PCQ (золотой); 4.5 он прямой; пункт б: 6 цель, числа; 6.2 прямые BM и AN; 6.4 точки K, L; 7 отрезок KL; 9 ответ.
const P24_BC = '$BC=1$', P24_AC = '$AC=5$'
const T24 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const Cc: P2 = [0, 0], A: P2 = [0, 5], B: P2 = [1, 0], N: P2 = [-5, 0], M: P2 = [0, 1]
    const P = midP(A, B), Q = midP(M, N)
    const K = ix(M, N, A, B), L = ix(B, M, A, N)
    const VB: [number, number] = [360, 250]
    const { pts } = fit({ C: Cc, A, B, N, M, P, Q, K, L }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2.8) cf = ['a']
    if (st >= 6) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'C', id: 'ac', d: 0 }, { a: 'C', b: 'B', id: 'bc', d: 0.5 }, { a: 'A', b: 'B', id: 'ab', d: 1 }); shown.push('A', 'B', 'C')
        angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 12, id: 'rC' }); reg(1, 'ac', 'bc', 'ab', 'A', 'B', 'C', 'rC')
    }
    if (st >= 1.5) { segs.push({ a: 'C', b: 'N', id: 'cn', d: 0 }); dots.push({ p: 'M' }); shown.push('M', 'N'); reg(1.5, 'cn', 'M', 'N') }
    if (st >= 2) { ticks.push({ a: 'C', b: 'M', n: 1, c: C.green }, { a: 'C', b: 'B', n: 1, c: C.green }, { a: 'C', b: 'N', n: 2, c: C.green }, { a: 'C', b: 'A', n: 2, c: C.green }); reg(2, 'tCM', 'tCB', 'tCN', 'tCA') }
    if (st >= 2.4) { const g = st >= 2.8; segs.push({ a: 'N', b: 'M', id: 'nm', d: 0, c: g ? C.blue : undefined, w: g ? 3 : undefined }); reg(2.8, 'nm') }
    if (st >= 3) { segs.push({ a: 'C', b: 'P', c: C.purple, w: 4, id: 'cp', d: 0 }, { a: 'C', b: 'Q', c: C.orange, w: 4, id: 'cq', d: 0.5 }); dots.push({ p: 'P' }, { p: 'Q' }); reg(3, 'cp', 'cq', 'P', 'Q') }
    if (st >= 3.6 && st < 6) angs.push({ at: 'N', a: 'C', b: 'M', c: C.blue, r: 24, label: 'α', id: 'aN' }, { at: 'C', a: 'A', b: 'P', c: C.blue, r: 22, label: 'α', id: 'aACP' })
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'C', a: 'P', b: 'Q', c: GOLD, right: true, r: 20, id: 'rpq' })
    if (st >= 4.5 && st < 6) angs.push({ at: 'C', a: 'P', b: 'Q', c: C.green, right: true, r: 20, id: 'rpq' })
    if (st >= 6.2) { segs.push({ a: 'B', b: 'M', c: C.teal, w: 3, id: 'bm', d: 0 }, { a: 'A', b: 'N', c: C.teal, w: 3, id: 'an', d: 0.5 }); reg(6.2, 'bm', 'an') }
    if (st >= 6.4) { dots.push({ p: 'K' }, { p: 'L' }); shown.push('K', 'L'); reg(6.4, 'K', 'L') }
    if (st >= 7) { segs.push({ a: 'K', b: 'L', c: C.green, w: 4, id: 'kl', d: 0 }); reg(7, 'kl') }
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'KL = 12/√13', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 6) pale = ['tCM', 'tCB', 'tCN', 'tCA']
    if (st >= 6) pale = ['tCM', 'tCB', 'tCN', 'tCA', 'cp', 'cq', 'P', 'Q']
    const pad: string[] = []
    if (st >= 6) pad.push(P24_BC, P24_AC)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 6 && st < 6.2 ? [P24_BC, P24_AC] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND24 = {
    text: '{{t|В прямоугольном треугольнике $ABC$ точка $M$ лежит на катете $AC$, а точка $N$ лежит на продолжении катета $BC$ за точку $C$, причём $CM = BC$ и $CN = AC$.}}\n{{a|а) Отрезки $CP$ и $CQ$ — медианы треугольников $ABC$ и $NCM$ соответственно. Докажите, что прямые $CP$ и $CQ$ перпендикулярны.}}\n{{b|б) Прямые $MN$ и $AB$ пересекаются в точке $K$, а прямые $BM$ и $AN$ — в точке $L$. Найдите $KL$, если $BC = 1$, а $AC = 5$.}}',
    colors: { t: C.blue, a: GOLD, b: C.green } as Record<string, string>,
}
const COND24D = { ...COND24, only: true }
const S24: Scene[] = [
    condDrawScene({
        text: COND24.text, colors: COND24.colors, init: T24(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T24(1), wait: 3200 },
                { patch: T24(1.5), wait: 1500 },
                { patch: T24(2), wait: 1500 },
                { ask: { round: askRound('CM = BC = 1, CN = AC = 5. Какие треугольники равны?', ['ACB и NCM', 'ACB и ACN', 'ABN и MBC', 'Никакие'], 'Катеты поменялись местами'), onCorrect: T24(2.2) } },
                { patch: T24(2.4), wait: 500 },
                { tapAsk: { prompt: 'Нажми на MN: гипотенузу нового треугольника', ids: ['nm'], patch: (f) => T24(f.length ? 2.8 : 2.4) } },
            ],
            a: [
                { patch: T24(3), wait: 1500 },
                { loop: [['cp', C.purple], ['cq', C.orange]].map(([id, c], i) => ({ patch: T24(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Углы α', next: 'Вижу углы α', parts: [
            deck(T24(3, 3), [
                pause(500), upd(T24(3.5, 3)), pause(900),
                line(<TrickCard>Медиана к гипотенузе равна <Gold>половине гипотенузы</Gold></TrickCard>, 4800), pause(1000),
                look('Медиана к гипотенузе прямоугольного треугольника равна…', ['Половине гипотенузы', 'Гипотенузе', 'Катету', 'Трети гипотенузы'], 'Центр описанного круга на гипотенузе'),
                look('Пусть ∠CNM = α.\nNQ = QC.\nТогда ∠QCN =', ['α', '90° − α', '2α', '45°'], 'Равнобедренный NQC'),
                look('∠QCM = 90° − ∠QCN =', ['90° − α', 'α', '45°', '2α'], 'Угол NCM прямой'),
                look('Треугольники ACB и NCM равны.\n∠CNM соответствует углу…', ['∠CAB', '∠CBA', '∠ACB', '∠APC'], 'Против катета 1'),
                look('CP = AP, значит ACP равнобедренный: ∠ACP = ∠CAB =\n= \n= ', ['α', '90° − α', '2α', '45°'], 'Углы при основании AC', T24(3.6, 3.5)),
            ], 420, COND24D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T24(3.6, 3.6), [
                pause(500), upd(T24(4.4, 3.6)), pause(500),
                look('∠QCP = ∠QCM + ∠MCP = (90° − α) + α =\n= \n= ', ['90°', '45°', '180°', '60°'], 'Сумма'),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> PCQ</>, answers: ['rpq'], ok: 'CP ⟂ CQ', why: () => 'Угол между медианами', patch: (f) => (f.length ? T24(4.5, 4.4) : T24(4.4, 4.4)) }),
                pause(700), line(<><Mk c={C.green}>CP ⟂ CQ</Mk></>, 2600),
            ], 420, COND24D),
        ],
    },
    {
        title: 'Отрезок KL', next: 'KL = 12/√13', parts: [
            deck(T24(4.5, 4.5), [
                pause(500), upd(T24(6, 4.5)), pause(900), upd(T24(6.2, 6)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.teal}>BM</Mk> и <Mk c={C.teal}>AN</Mk>: они пересекаются в L</>, answers: ['bm', 'an'], ok: 'L = BM ∩ AN, K = MN ∩ AB', why: () => 'Нужны две бирюзовые линии', patch: (f) => (f.length === 2 ? T24(6.4, 6.2) : T24(6.2, 6.2)) }),
                look('В треугольнике ABN высота AC (⟂ NB).\nГде пересекаются все три высоты?', ['В точке M', 'В точке P', 'В точке Q', 'В точке K'], 'M лежит на AC, надо проверить'),
                look('∠AMK = ∠QMC =\n= 90° − α (вертикальные).\nВ треугольнике AKM: ∠KAM = α.\n∠AKM =', ['90°', '45°', '60°', '2α'], 'α + (90° − α) = 90°'),
                look('NK ⟂ AB.\nТогда NK и AC — высоты ABN, пересекаются в M.\nЗначит BM —', ['Тоже высота: BL ⟂ AN', 'Медиана', 'Биссектриса', 'Средняя линия'], 'Все три высоты в одной точке'),
                line(<TrickCard>Основания двух высот соединили — получили <Gold>малый треугольник, подобный большому</Gold></TrickCard>, 5400), pause(1000),
                look('K и L — основания высот.\nТреугольник ALK подобен ABN.\nЧто даёт cos угла A?', ['AK : AN = AL : AB, значит LK : NB = AK : AN', 'LK = NB', 'LK = AN', 'Ничего'], 'Две пропорциональные стороны и общий угол', T24(7, 6.4)),
                look('NB = 1 + 5 = 6.\nAN = √(25 + 25) =', ['5√2', '10', '5', '25'], 'Катеты по 5'),
                look('tg α = BC : AC = 1/5. cos α =\n= \n= 5 : √26.\nAK = AM · cos α = 4 · 5/√26 =\n= \n= ', ['20/√26', '4/√26', '5', '20/26'], 'AM = 4'),
                look('LK = NB · AK : AN = 6 · (20/√26) : (5√2) =\n= \n= ', ['12/√13', '6/√13', '12/13', '24/√13'], '120 : (5√52) = 24/√52', T24(9, 7)),
            ], 420, COND24D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Медиана к гипотенузе: половина гипотенузы, три отрезка равны', 'Три высоты в одной точке: M — ортоцентр ABN', 'Соединили основания высот: малый треугольник подобен большому, 20/√26 : 5√2'] },
        ],
    },
    {
        title: 'Весь путь', next: 'KL = 12/√13', parts: [
            deck(T24(3, 3), [
                upd(T24(3.6, 3)), line(<MathText>Медианы к гипотенузе: ∠QCN = ∠ACP = α</MathText>), ack('Понял, углы α'),
                upd(T24(4.5, 3.6)), line(<MathText>(90° − α) + α = 90°: CP ⟂ CQ</MathText>), ack('Понял, пункт а) доказан'),
                upd(T24(7, 4.5)), line(<MathText>M — ортоцентр ABN: K и L — основания высот</MathText>), ack('Понял, K и L'),
                upd(T24(9, 7)), line(<MathText>LK = 6 · (20/√26) : (5√2) = 12/√13</MathText>, 1500),
            ], 420, COND24D),
        ],
    },
]
export const P17_TWO_MEDIANS: SceneLesson = {
    question: 'ЕГЭ 17: две медианы и основания высот',
    mascot: 'Две медианы',
    last: 'Задача решена',
    scenes: S24,
    trials: [dessert('Две медианы', ['Медианы перпендикулярны, нервы тоже по линейке', 'Равные катеты, равные шансы на 100', 'Высоты сошлись в M, и я сошёлся с геометрией', 'Корень из 13 — число дня'])],
}
