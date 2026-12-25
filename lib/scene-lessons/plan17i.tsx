'use client'

// ЕГЭ 17 планиметрия, часть 9: ромб и перпендикуляр к стороне, прямоугольный треугольник и середина гипотенузы, биссектрисы в трапеции.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, squint, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, look } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

const midP = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]

// ===== Задача 25. Ромб, прямая ⟂ BC: AM : MC = 1 : 2, BN : ND = 1 : 3; MN = 5 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 ромб; 1.4 диагонали; 1.8 точка O; 2 прямая MF и точки M, N; 2.5 она фиолетовая; 3 равные части; 3.5 цель а);
// 4.4 прямые углы (золотые); 4.5 они зелёные; 5.4 углы α при N и C (золотые); 5.5 они α; 6 угол α при A; пункт б: 8 цель, число; 9 ответ.
const P25_MN = '$MN=5$'
const T25 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const x = 2 * Math.sqrt(10), y = Math.sqrt(15)
    const A: P2 = [-1.5 * x, 0], Cc: P2 = [1.5 * x, 0], B: P2 = [0, 2 * y], D: P2 = [0, -2 * y], O: P2 = [0, 0], M: P2 = [-0.5 * x, 0], N: P2 = [0, y]
    const F = fpoint(M, B, Cc)
    const VB: [number, number] = [340, 240]
    const { pts } = fit({ A, B, C: Cc, D, O, M, N, F }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 3.5) cf = ['a']
    if (st >= 8) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.4) { segs.push({ a: 'A', b: 'C', id: 'ac', d: 0 }, { a: 'B', b: 'D', id: 'bd', d: 0.5 }); reg(1.4, 'ac', 'bd') }
    if (st >= 1.8) { dots.push({ p: 'O' }); shown.push('O'); reg(1.8, 'O') }
    if (st >= 2) { const g = st >= 2.5; segs.push({ a: 'M', b: 'F', id: 'mf', d: 0, c: g ? C.purple : undefined, w: g ? 4 : undefined }); dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N'); reg(2.5, 'mf', 'M', 'N') }
    if (st >= 3) { ticks.push({ a: 'A', b: 'M', n: 1, c: C.green }, { a: 'M', b: 'O', n: 2, c: C.orange }, { a: 'B', b: 'N', n: 1, c: C.green }, { a: 'N', b: 'O', n: 2, c: C.orange }); reg(3, 'tAM', 'tMO', 'tBN', 'tNO') }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'F', a: 'M', b: 'C', c: GOLD, right: true, r: 11, id: 'rF' }, { at: 'O', a: 'C', b: 'B', c: GOLD, right: true, r: 11, id: 'rO' })
    if (st >= 4.5 && st < 8) angs.push({ at: 'F', a: 'M', b: 'C', c: C.green, right: true, r: 11, id: 'rF' }, { at: 'O', a: 'C', b: 'B', c: C.green, right: true, r: 11, id: 'rO' })
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'N', a: 'O', b: 'M', c: GOLD, r: 20, id: 'aN' }, { at: 'C', a: 'O', b: 'B', c: GOLD, r: 24, id: 'aC' })
    if (st >= 5.5 && st < 8) angs.push({ at: 'N', a: 'O', b: 'M', c: C.blue, r: 20, label: 'α', id: 'aN' }, { at: 'C', a: 'O', b: 'B', c: C.blue, r: 24, label: 'α', id: 'aC' })
    if (st >= 6 && st < 8) angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 24, label: 'α', id: 'aA' })
    if (st >= 8) texts.push({ x: pts.M[0] + 22, y: pts.M[1] + 20, t: 'MN = 5', c: C.purple, size: 14 })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'S = 60√6', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5) pale = ['ab', 'cd', 'da']
    if (st >= 8) pale = ['ab', 'cd', 'da', 'bc', 'tAM', 'tMO', 'tBN', 'tNO']
    const pad: string[] = []
    if (st >= 8) pad.push(P25_MN)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 8 && st < 8.2 ? [P25_MN] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND25 = {
    text: '{{t|Прямая, перпендикулярная стороне $BC$ ромба $ABCD$, пересекает его диагональ $AC$ в точке $M$, а диагональ $BD$ в точке $N$, причём $AM : MC = 1 : 2$, $BN : ND = 1 : 3$.}}\n{{a|а) Докажите, что $\\cos\\angle BAD = \\tfrac{1}{5}$.}}\n{{b|б) Найдите площадь ромба, если $MN = 5$.}}',
    colors: { t: C.blue, a: GOLD, b: C.green } as Record<string, string>,
}
const COND25D = { ...COND25, only: true }
const S25: Scene[] = [
    condDrawScene({
        text: COND25.text, colors: COND25.colors, init: T25(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T25(1), wait: 3200 },
                { patch: T25(1.4), wait: 1200 },
                { ask: { round: askRound('Диагонали ромба пересекаются…', ['Под прямым углом, пополам', 'Под 60°', 'Не пересекаются', 'Вдвое длиннее сторон'], 'Свойство ромба'), onCorrect: T25(1.8) } },
                { patch: T25(2), wait: 900 },
                { tapAsk: { prompt: 'Нажми на прямую, перпендикулярную BC', ids: ['mf'], patch: (f) => T25(f.length ? 2.5 : 2) } },
                { patch: T25(3), wait: 1500 },
            ],
            a: [
                { patch: T25(3.5), wait: 1200 },
                { loop: [['ac', C.green], ['bd', C.orange]].map(([id, c], i) => ({ patch: T25(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Прямые углы', next: 'Вижу два прямых угла', parts: [
            deck(T25(3.5, 3.5), [
                pause(500),
                look('AM = x, MC = 2x.\nДиагональ AC = 3x.\nAO = OC =', ['1,5x', 'x', '2x', '3x'], 'Пополам'),
                look('Тогда OM = AO − AM =', ['0,5x', 'x', '1,5x', '2x'], '1,5x − x'),
                look('BN = y, ND = 3y.\nДиагональ BD = 4y.\nBO = OD = 2y.\nON =', ['y', '2y', '0,5y', '3y'], '2y − y'),
                pause(400), upd(T25(4.4, 3.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>два прямых угла</Mk>: при F и при O</>, answers: ['rF', 'rO'], ok: '∠MFC = 90° и ∠MON = 90°', why: () => 'Нужны два прямых угла', patch: (f) => (f.length === 2 ? T25(4.5, 4.4) : T25(4.4, 4.4)) }),
            ], 420, COND25D),
        ],
    },
    {
        title: 'Тангенс', next: 'Вижу углы α', parts: [
            deck(T25(4.5, 4.5), [
                pause(500),
                look('В треугольнике MON ∠ONM = α.\nВ треугольнике CMF сумма острых 90°, ∠CMF = ∠OMN.\nТогда ∠MCF =', ['α', '90° − α', '2α', '45°'], '∠OMN = 90° − α'),
                pause(400), upd(T25(5.4, 4.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>два равных угла</Mk> α: при N и при C</>, answers: ['aN', 'aC'], ok: '∠ONM = ∠OCB = α', why: () => 'Нужны оба угла α', patch: (f) => (f.length === 2 ? T25(5.5, 5.4) : T25(5.4, 5.4)) }),
            ], 420, COND25D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T25(5.5, 5.5), [
                pause(500),
                line(<TrickCard>Тангенс угла читается из двух прямоугольных треугольников: <Gold>0,5x : y = 2y : 1,5x</Gold></TrickCard>, 5400), pause(1000),
                look('Тангенс α из треугольника MON и из треугольника BOC:', ['0,5x : y = 2y : 1,5x', 'x : y = y : x', '0,5x · y = 1', 'x = y'], 'Катеты OM, ON и OB, OC'),
                look('Перемножим: 0,75x² = 2y².\nТогда y² =', ['3x²/8', '8x²/3', 'x²/2', '3x²'], '2y² = 0,75x²', T25(6, 5.5)),
                look('cos α = OC : BC = 1,5x : √(2,25x² + 4y²) = 1,5x : √(3,75x²). cos² α =\n= \n= ', ['3/5', '2/5', '1/5', '9/25'], '2,25 : 3,75'),
                look('Диагональ делит угол пополам: ∠BAD = 2α. cos 2α = 2cos²α − 1 = 6/5 − 1 =\n= \n= ', ['1/5', '3/5', '2/5', '4/5'], 'Двойной угол'),
                pause(700), line(<><Mk c={C.green}>cos ∠BAD = 1/5</Mk></>, 2600),
            ], 420, COND25D),
        ],
    },
    {
        title: 'Площадь', next: 'Площадь 60√6', parts: [
            deck(T25(6, 6), [
                pause(500), upd(T25(8, 6)), pause(900),
                look('Площадь ромба через диагонали:', ['Половина произведения диагоналей', 'Сторона в квадрате', 'Полупериметр', 'Диагональ на диагональ'], 'S = ½ · AC · BD'),
                look('MN² = OM² + ON² = 0,25x² + y² = 0,25x² + 0,375x² =\n= \n= ', ['0,625x²', 'x²', '0,5x²', '0,125x²'], 'Складываем'),
                look('0,625x² = 25. x² =', ['40', '25', '16', '50'], '25 : 0,625'),
                look('y² = 3x²/8 =', ['15', '8', '25', '40'], '3 · 40 : 8'),
                look('AC = 3x, BD = 4y.\nS = ½ · 3x · 4y = 6xy. xy = √(40 · 15) = √600 =\n= \n= 10√6.\nS =', ['60√6', '10√6', '120√6', '30√6'], '6 · 10√6', T25(9, 8)),
            ], 420, COND25D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['AM = 1, MC = 2: диагональ 3, половина 1,5, OM = 0,5', 'Два угла α: тангенс из двух треугольников, 0,5 : y = 2y : 1,5', 'Площадь ромба: диагонали 3x и 4y, половина произведения'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Площадь 60√6', parts: [
            deck(T25(3.5, 3.5), [
                upd(T25(4.5, 3.5)), line(<MathText>Два прямых угла: при F и при O</MathText>), ack('Понял, два прямых угла'),
                upd(T25(5.5, 4.5)), line(<MathText>∠ONM = ∠OCB = α, тангенс из двух треугольников</MathText>), ack('Понял, углы α и α'),
                upd(T25(6, 5.5)), line(<MathText>cos² α = 3/5, cos 2α = 1/5: пункт а) доказан</MathText>), ack('Понял, cos = 1/5'),
                upd(T25(9, 6)), line(<MathText>MN = 5: x² = 40, y² = 15, S = 6xy = 60√6</MathText>, 1500),
            ], 420, COND25D),
        ],
    },
]
export const P17_RHOMB_PERP: SceneLesson = {
    question: 'ЕГЭ 17: ромб и перпендикуляр к стороне',
    mascot: 'Ромб',
    last: 'Задача решена',
    scenes: S25,
    trials: [dessert('Ромб', ['Ромб ровный, я тоже', 'Два угла α, один я — молодец', 'Диагонали пересеклись, как мы с пятёркой', 'Корень из 6 — моя любимая шестёрка'])],
}

// ===== Задача 26. Прямоугольный треугольник, M — середина AB, MK ⟂ CM; AK : KC = 1 : 2; BC = √21 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник и прямой угол C; 1.5 точка M; 1.8 медиана CM и равные части; 2 прямая MK; 2.5 прямой угол при M; 2.8 части x и 2x; 3.5 цель а);
// 4.5 углы α; 5.4 угол при A (золотой); 5.5 он 30°; пункт б: 6 цель, число; 6.4 продолжения MP и точка P; 6.8 CB = BP; 7 прямые AP, BK; 7.8 отрезок BE; 9 ответ.
const P26_BC = '$BC=\\sqrt{21}$'
const T26 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const s3 = Math.sqrt(3)
    const Cc: P2 = [0, 0], A: P2 = [3, 0], B: P2 = [0, s3], M = midP(A, B), K: P2 = [2, 0], P: P2 = [0, 2 * s3], E: P2 = [1.5, 0]
    const VB: [number, number] = [360, 280]
    const { pts } = fit({ C: Cc, A, B, M, K, P, E }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2.8) cf = ['r']
    if (st >= 3.5) cf = ['a']
    if (st >= 6) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'C', b: 'A', id: 'ca', d: 0 }, { a: 'C', b: 'B', id: 'cb', d: 0.5 }, { a: 'A', b: 'B', id: 'ab', d: 1 }); shown.push('A', 'B', 'C')
        angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 12, id: 'rC' }); reg(1, 'ca', 'cb', 'ab', 'A', 'B', 'C', 'rC')
    }
    if (st >= 1.5) { dots.push({ p: 'M' }); shown.push('M'); reg(1.5, 'M') }
    if (st >= 1.8) { segs.push({ a: 'C', b: 'M', c: C.purple, w: 3, id: 'cm', d: 0 }); ticks.push({ a: 'A', b: 'M', n: 1, c: C.green }, { a: 'M', b: 'B', n: 1, c: C.green }, { a: 'C', b: 'M', n: 1, c: C.green }); reg(1.8, 'cm', 'tAM', 'tMB', 'tCM') }
    if (st >= 2) { const g = st >= 2.5; segs.push({ a: 'M', b: 'K', id: 'mk', d: 0, c: g ? C.orange : undefined, w: g ? 3 : undefined }); dots.push({ p: 'K' }); shown.push('K'); reg(2.5, 'mk', 'K') }
    if (st >= 2.5 && st < 8) angs.push({ at: 'M', a: 'C', b: 'K', c: C.green, right: true, r: 12, id: 'rM' })
    if (st >= 2.8 && st < 6) { const [x, y] = [(pts.A[0] + pts.K[0]) / 2, pts.A[1] + 14], [x2, y2] = [(pts.C[0] + pts.K[0]) / 2, pts.C[1] + 14]; texts.push({ x, y, t: 'x', c: C.orange, size: 14 }, { x: x2, y: y2, t: '2x', c: C.blue, size: 14 }) }
    if (st >= 4.5 && st < 6) angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 24, label: 'α', id: 'aA' }, { at: 'C', a: 'M', b: 'A', c: C.blue, r: 22, label: 'α', id: 'aMCA' })
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'A', a: 'B', b: 'C', c: GOLD, r: 30, id: 'a30' })
    if (st >= 5.5 && st < 6) angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 30, label: '30°', id: 'a30' })
    if (st >= 6.4) { segs.push({ a: 'B', b: 'P', id: 'bp', d: 0 }, { a: 'M', b: 'P', c: C.orange, w: 3, id: 'mp', d: 0 }); dots.push({ p: 'P' }); shown.push('P'); reg(6.4, 'bp', 'mp', 'P') }
    if (st >= 6.8) { ticks.push({ a: 'C', b: 'B', n: 2, c: C.green }, { a: 'B', b: 'P', n: 2, c: C.green }); reg(6.8, 'tCB', 'tBP') }
    if (st >= 7) { const g = st >= 7.4; segs.push({ a: 'A', b: 'P', id: 'ap', d: 0, c: g ? C.teal : undefined, w: g ? 3 : undefined }, { a: 'B', b: 'K', id: 'bk', d: 0.4, c: g ? C.teal : undefined, w: g ? 3 : undefined }); reg(7.4, 'ap', 'bk') }
    if (st >= 7.8) { segs.push({ a: 'B', b: 'E', c: C.blue, w: 3, id: 'be', d: 0 }); dots.push({ p: 'E' }); shown.push('E'); reg(7.8, 'be', 'E') }
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'KQ = 14', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 6) pale = ['tAM', 'tMB', 'tCM']
    if (st >= 6) pale = ['cm', 'tAM', 'tMB', 'tCM', 'mk']
    const pad: string[] = []
    if (st >= 6) pad.push(P26_BC)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown) }
    if (shown.includes('E')) names.E = [0, 14]
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 6 && st < 6.2 ? [P26_BC] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND26 = {
    text: '{{t|Прямая, проходящая через середину $M$ гипотенузы $AB$ прямоугольного треугольника $ABC$, перпендикулярна $CM$ и пересекает катет $AC$ в точке $K$.}} {{r|При этом $AK : KC = 1 : 2$.}}\n{{a|а) Докажите, что $\\angle BAC = 30°$.}}\n{{b|б) Пусть прямые $MK$ и $BC$ пересекаются в точке $P$, а прямые $AP$ и $BK$ — в точке $Q$. Найдите $KQ$, если $BC = \\sqrt{21}$.}}',
    colors: { t: C.blue, r: C.orange, a: GOLD, b: C.green } as Record<string, string>,
}
const COND26D = { ...COND26, only: true }
const S26: Scene[] = [
    condDrawScene({
        text: COND26.text, colors: COND26.colors, init: T26(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T26(1), wait: 3200 },
                { patch: T26(1.5), wait: 1200 },
                { ask: { round: askRound('M — середина гипотенузы. Чему равна медиана CM?', ['Половине гипотенузы', 'Гипотенузе', 'Катету', 'Высоте'], 'Медиана к гипотенузе'), onCorrect: T26(1.8) } },
                { patch: T26(2), wait: 800 },
                { tapAsk: { prompt: 'Нажми на прямую MK: она ⟂ CM', ids: ['mk'], patch: (f) => T26(f.length ? 2.5 : 2) } },
            ],
            r: [
                { patch: T26(2.8), wait: 1500 },
            ],
            a: [
                { patch: T26(3.5), wait: 1200 },
                { loop: [['ca', C.orange], ['ab', C.green]].map(([id, c], i) => ({ patch: T26(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Подобие', next: 'Вижу углы α', parts: [
            deck(T26(3.5, 3.5), [
                pause(500),
                look('AK : KC = 1 : 2.\nПусть AK = x, CK = 2x.\nAC =', ['3x', 'x', '2x', '4x'], 'Складываем'),
                pause(400), upd(T26(4.5, 3.5)), pause(700),
                look('Треугольник AMC равнобедренный: AM = CM.\n∠MCA = ∠A = α.\n∠MKC =', ['90° − α', 'α', '2α', '45°'], 'Прямоугольный CMK'),
                look('Прямоугольные CKM и ABC: у обоих угол α и угол 90°.\nПодобны по…', ['Двум углам', 'Трём сторонам', 'Двум сторонам', 'Нельзя сказать'], 'Первый признак'),
            ], 420, COND26D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T26(4.5, 4.5), [
                pause(500),
                line(<TrickCard>Медиана к гипотенузе равна ее половине, значит <Gold>AB = 2CM</Gold></TrickCard>, 5000), pause(1000),
                look('Из подобия: CK : AB = CM : AC.\nНо AB = 2CM.\nТогда 2x : 2CM = CM : 3x.\nCM² =', ['3x²', 'x²', '9x²', '6x²'], 'CM² = 3x · x'),
                look('CM = x√3, AB = 2x√3, AC =\n= \n= 3x.\nBC = √(12x² − 9x²) =', ['x√3', '3x', 'x', '2x'], 'Пифагор'),
                squint(<>Как связаны BC и AB?</>),
                look('BC = x√3, а гипотенуза AB =\n= \n= 2x√3.\nКатет вдвое меньше гипотенузы.\n∠A =', ['30°', '45°', '60°', '15°'], 'Катет против 30°'),
                pause(400), upd(T26(5.4, 4.5)), pause(500),
                tap({ prompt: <>Нажми на угол <Mk c={C.blue}>при A</Mk>: он 30°</>, answers: ['a30'], ok: '∠BAC = 30°', why: () => 'Нужен угол при A', patch: (f) => (f.length ? T26(5.5, 5.4) : T26(5.4, 5.4)) }),
                pause(700), line(<><Mk c={C.green}>∠BAC = 30°</Mk></>, 2600),
            ], 420, COND26D),
        ],
    },
    {
        title: 'Длина KQ', next: 'KQ = 14', parts: [
            deck(T26(5.5, 5.5), [
                pause(500), upd(T26(6, 5.5)), pause(900),
                look('BC = x√3 = √21. x =', ['√7', '7', '√3', '3'], 'Делим на √3'),
                pause(400), upd(T26(6.4, 6)), pause(500),
                look('CK = 2x = 2√7, AK = x =\n= \n= √7.\nПрямая MK пересекает BC в P.\nУгол CMP = 90°, ∠MCP =\n= 60°.\nCP =', ['2 · CM = 2√21', 'CM', '√21', '3√7'], 'Катет CM против 30° в CMP', T26(6.8, 6.4)),
                look('CP = 2√21, BC = √21.\nЗначит B…', ['Середина CP', 'Третья часть CP', 'Вне CP', 'На MK'], 'CB = BP'),
                pause(400), upd(T26(7, 6.8)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.teal}>AP</Mk> и <Mk c={C.teal}>BK</Mk>: они встречаются в Q</>, answers: ['ap', 'bk'], ok: 'AP и BK пересекаются в Q, чуть правее рисунка', why: () => 'Нужны две бирюзовые линии', patch: (f) => (f.length === 2 ? T26(7.4, 7) : T26(7, 7)) }),
                line(<TrickCard>Если провести через середину прямую, параллельную другой — получится <Gold>средняя линия</Gold></TrickCard>, 5400), pause(1000),
                look('Дополнительное построение: через B провести BE ∥ AP до AC.\nТогда BE —', ['Средняя линия треугольника CPA', 'Высота', 'Медиана CPA', 'Равна AP'], 'B — середина CP, BE ∥ PA', T26(7.8, 7.4)),
                look('E — середина CA.\nCE = 1,5x.\nEK = CK − CE = 2x − 1,5x =\n= ', ['0,5x = √7/2', 'x', '2x', '3x'], 'Разность'),
                look('KB² = CK² + CB² =\n= 28 + 21.\nKB =', ['7', '49', '√21', '5'], 'Пифагор в CKB'),
                look('Треугольники EKB и AKQ подобны (вертикальные углы, BE ∥ AQ).\nAK : EK = KQ : KB.\nKQ = AK · KB : EK =', ['14', '7', '7/2', '49'], '√7 · 7 : (√7/2)', T26(9, 7.8)),
            ], 420, COND26D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Медиана к гипотенузе 6: половина гипотенузы 12', 'B — середина CP: BE средняя линия, CE = 1,5x', 'Подобие: √7 : (√7 : 2) = KQ : 7, значит 14'] },
        ],
    },
    {
        title: 'Весь путь', next: 'KQ = 14', parts: [
            deck(T26(3.5, 3.5), [
                upd(T26(4.5, 3.5)), line(<MathText>CM = AM, углы α и α: CKM ∼ ABC</MathText>), ack('Понял, подобие'),
                upd(T26(5.5, 4.5)), line(<MathText>CM² = 3x², BC = x√3, AB = 2x√3: угол 30°</MathText>), ack('Понял, пункт а) доказан'),
                upd(T26(7.4, 5.5)), line(<MathText>CP = 2√21, B — середина CP</MathText>), ack('Понял, CB = BP'),
                upd(T26(9, 7.4)), line(<MathText>BE — средняя линия, KQ = √7 · 7 : (√7/2) = 14</MathText>, 1500),
            ], 420, COND26D),
        ],
    },
]
export const P17_RIGHT_MID: SceneLesson = {
    question: 'ЕГЭ 17: середина гипотенузы и перпендикуляр к медиане',
    mascot: 'Середина гипотенузы',
    last: 'Задача решена',
    scenes: S26,
    trials: [dessert('Середина гипотенузы', ['Гипотенуза пополам, я тоже', 'KQ равно 14 — звучит как дедлайн', 'Средняя линия — мой любимый жанр', 'Тридцать градусов — и настроение тоже'])],
}

// ===== Задача 27. Равнобедренная трапеция, биссектрисы ∠A и ∠C, AO = CO, BC : AD = 17 : 31 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 трапеция; 1.4 биссектрисы AO и CO; 1.8 они синие, точка O; 2 точки M и N и равные отрезки; 2.4 отрезки MO и NO; 3 цель а);
// 4.4 углы α (золотые); 4.5 они α; пункт б: 6 цель, числа; 6.4 прямой угол AOC (золотой); 6.5 он зелёный; 7 высоты OH и OE; 8 tg 2α = 24 : 7; 9 ответ.
const P27_R = '$BC:AD=17:31$', P27_AO = '$AO=CO$'
const T27 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [0, 0], D: P2 = [31, 0], B: P2 = [7, 24], Cc: P2 = [24, 24]
    const al = 0.5 * Math.atan2(24, 7), t = 24 / (Math.cos(al) + Math.sin(al))
    const O: P2 = [t * Math.cos(al), t * Math.sin(al)]
    const s = O[1] / 24
    const M: P2 = [7 * s, O[1]], N: P2 = [31 + (24 - 31) * s, O[1]], Hh: P2 = [O[0], 0], Ee: P2 = [O[0], 24]
    const VB: [number, number] = [350, 250]
    const { pts } = fit({ A, B, C: Cc, D, O, M, N, H: Hh, E: Ee }, VB, 24)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2) cf = ['m']
    if (st >= 3) cf = ['a']
    if (st >= 6) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 1.4) { const g = st >= 1.8; segs.push({ a: 'A', b: 'O', id: 'ao', d: 0, c: g ? C.blue : undefined, w: g ? 3 : undefined }, { a: 'C', b: 'O', id: 'co', d: 0.5, c: g ? C.blue : undefined, w: g ? 3 : undefined }); reg(1.8, 'ao', 'co') }
    if (st >= 1.8) { dots.push({ p: 'O' }); shown.push('O'); reg(1.8, 'O') }
    if (st >= 2) {
        dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N')
        ticks.push({ a: 'A', b: 'M', n: 1, c: C.green }, { a: 'M', b: 'O', n: 1, c: C.green }, { a: 'C', b: 'N', n: 2, c: C.orange }, { a: 'N', b: 'O', n: 2, c: C.orange }); reg(2, 'M', 'N', 'tAM', 'tMO', 'tCN', 'tNO')
    }
    if (st >= 2.4) { segs.push({ a: 'M', b: 'O', c: C.purple, w: 4, id: 'mo', d: 0 }, { a: 'N', b: 'O', c: C.purple, w: 4, id: 'no', d: 0.5 }); reg(2.4, 'mo', 'no') }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'A', a: 'D', b: 'O', c: GOLD, r: 22, id: 'aA' }, { at: 'O', a: 'A', b: 'M', c: GOLD, r: 20, id: 'aO' })
    if (st >= 4.5 && st < 6) angs.push({ at: 'A', a: 'D', b: 'O', c: C.blue, r: 22, label: 'α', id: 'aA' }, { at: 'O', a: 'A', b: 'M', c: C.blue, r: 20, label: 'α', id: 'aO' })
    if (st >= 6.4 && st < 6.5) angs.push({ at: 'O', a: 'A', b: 'C', c: GOLD, right: true, r: 12, id: 'rO' })
    if (st >= 6.5) angs.push({ at: 'O', a: 'A', b: 'C', c: C.green, right: true, r: 12, id: 'rO' })
    if (st >= 7) { segs.push({ a: 'O', b: 'H', c: C.green, w: 3, id: 'oh', d: 0 }, { a: 'O', b: 'E', c: C.green, w: 3, id: 'oe', d: 0.4 }); shown.push('H', 'E'); reg(7, 'oh', 'oe', 'H', 'E') }
    if (st >= 8 && st < 9) texts.push({ x: 90, y: 16, t: 'tg 2α = 24 : 7', c: C.green, size: 14 })
    if (st >= 9) texts.push({ x: 90, y: 16, t: 'AM : MB = 3 : 4', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 6) pale = ['bc', 'cd', 'tCN', 'tNO']
    if (st >= 6) pale = ['tAM', 'tMO', 'tCN', 'tNO', 'M', 'N']
    const pad: string[] = []
    if (st >= 6) pad.push(P27_R, P27_AO)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown), H: shown.includes('H') ? [0, 14] : null, E: shown.includes('E') ? [0, -10] : null }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 6 && st < 6.2 ? [P27_R, P27_AO] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND27 = {
    text: '{{t|Биссектрисы углов $BAD$ и $BCD$ равнобедренной трапеции $ABCD$ пересекаются в точке $O$.}} {{m|На боковых сторонах $AB$ и $CD$ отмечены точки $M$ и $N$ соответственно так, что $AM = MO$, $CN = NO$.}}\n{{a|а) Докажите, что точки $M$, $O$ и $N$ лежат на одной прямой.}}\n{{b|б) Найдите отношение $AM : MB$, если $AO = CO$ и $BC : AD = 17 : 31$.}}',
    colors: { t: C.blue, m: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND27D = { ...COND27, only: true }
const S27: Scene[] = [
    condDrawScene({
        text: COND27.text, colors: COND27.colors, init: T27(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T27(1), wait: 3200 },
                { patch: T27(1.4), wait: 600 },
                { tapAsk: { prompt: 'Нажми на две биссектрисы AO и CO', ids: ['ao', 'co'], patch: (f) => T27(f.length === 2 ? 1.8 : 1.4) } },
                { ask: { round: askRound('Биссектриса угла. Что она делает?', ['Делит угол пополам', 'Равна стороне', 'Перпендикулярна стороне', 'Делит сторону пополам'], 'Пополам'), onCorrect: T27(1.9) } },
            ],
            m: [
                { patch: T27(2), wait: 1800 },
                { patch: T27(2.4), wait: 1200 },
            ],
            a: [
                { patch: T27(3), wait: 1200 },
                { loop: [['mo', C.purple], ['no', C.purple]].map(([id, c], i) => ({ patch: T27(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные углы', next: 'Вижу углы α', parts: [
            deck(T27(3, 3), [
                pause(500), upd(T27(3.5, 3)), pause(900),
                look('AM = MO.\nТреугольник AMO —', ['Равнобедренный: ∠MAO = ∠MOA', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Две стороны равны'),
                look('AO — биссектриса: ∠MAO = ∠OAD.\nЗначит ∠MOA = ∠OAD.\nЭто…', ['Накрест лежащие при MO и AD', 'Вертикальные', 'Смежные', 'Односторонние'], 'Секущая AO'),
                pause(400), upd(T27(4.4, 3.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>два равных угла</Mk> α</>, answers: ['aA', 'aO'], ok: '∠OAD = ∠MOA = α, значит MO ∥ AD', why: () => 'Нужны оба угла α', patch: (f) => (f.length === 2 ? T27(4.5, 4.4) : T27(4.4, 4.4)) }),
            ], 420, COND27D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T27(4.5, 4.5), [
                pause(500),
                line(<TrickCard>Через точку проходит <Gold>только одна</Gold> прямая, параллельная данной</TrickCard>, 4800), pause(1000),
                look('Так же CN = NO даёт NO ∥ BC.\nА BC и AD…', ['Параллельны (основания)', 'Перпендикулярны', 'Равны', 'Пересекаются'], 'Основания трапеции'),
                look('MO ∥ AD и NO ∥ AD.\nЧерез O только одна прямая параллельна AD.\nЗначит…', ['M, O, N на одной прямой', 'MO ⟂ NO', 'M = N', 'AM = CN'], 'Единственность параллели'),
                pause(700), line(<><Mk c={C.green}>M, O, N на одной прямой</Mk></>, 2600),
            ], 420, COND27D),
        ],
    },
    {
        title: 'Отношение AM : MB', next: 'Отношение 3 : 4', parts: [
            deck(T27(4.5, 4.5), [
                pause(500), upd(T27(6, 4.5)), pause(900),
                look('MN ∥ AD ∥ BC.\nПо теореме о пропорциональных отрезках AM : MB =', ['OH : OE (высоты по обе стороны от MN)', 'AD : BC', 'AO : OC', 'MO : ON'], 'Параллельные прямые режут секущие в одном отношении'),
                look('Пусть ∠A = 2α, ∠B =\n= 2β.\n∠A + ∠B = 180°.\nЗначит α + β =', ['90°', '180°', '45°', '60°'], 'Делим пополам'),
                look('AO — биссектриса ∠A, CO — биссектриса ∠C = 2β.\nУгол между ними ∠AOC =', ['90°', '60°', '120°', '180°'], 'α + β = 90°'),
                pause(400), upd(T27(6.4, 6)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> AOC</>, answers: ['rO'], ok: 'AO ⟂ CO, AO = CO: прямоугольный равнобедренный', why: () => 'Угол между биссектрисами', patch: (f) => (f.length ? T27(6.5, 6.4) : T27(6.4, 6.4)) }),
                pause(500), upd(T27(7, 6.5)), pause(500),
                look('Треугольники AOH и COE: гипотенузы AO = CO, острые углы по β.\nОни…', ['Равны', 'Подобны только', 'Тупые', 'Нельзя сказать'], 'Гипотенуза и острый угол'),
                look('Значит OE = AH.\nТогда AM : MB = OH : OE = OH : AH =\n= \n= ', ['tg α', 'sin α', 'cos α', 'tg 2α'], 'Катет против α на прилежащий'),
                look('Пусть BC = 17x, AD =\n= 31x.\nВысота из C: KD = (31x − 17x) : 2 =\n= \n= ', ['7x', '14x', '17x', '24x'], 'Равнобедренная трапеция'),
                squint(<>Что заметим про треугольник AOC?</>),
                look('Прямоугольный AOC: проекции AC на горизонталь и вертикаль равны.\nГоризонталь AC = 17x + 7x =\n= \n= 24x.\nВысота h =', ['24x', '17x', '31x', '12x'], 'Равнобедренный прямоугольный треугольник'),
                look('tg 2α = h : 7x =\n= 24 : 7.\nУравнение 2t : (1 − t²) = 24/7, где t =\n= \n= tg α:', ['12t² + 7t − 12 = 0', 't² = 24/7', 't = 24/7', '7t = 24'], 'Перемножаем', T27(8, 7)),
                look('Дискриминант 49 + 576 = 625. t = (−7 + 25) : 24 =\n= \n= ', ['3/4', '4/3', '1/4', '24/25'], 'Положительный корень', T27(9, 8)),
            ], 420, COND27D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равные отрезки и биссектриса дают параллельность: накрест лежащие углы', 'Две биссектрисы углов при боковой стороне: угол между ними 90°', 'Основания 17 и 31: полусумма 24, tg 2α = 24 : 7, tg α = 3 : 4'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Отношение 3 : 4', parts: [
            deck(T27(3.5, 3.5), [
                upd(T27(4.5, 3.5)), line(<MathText>∠MOA = ∠OAD накрест: MO ∥ AD</MathText>), ack('Понял, MO ∥ AD'),
                upd(T27(4.5, 4.5)), line(<MathText>Параллель одна: M, O, N на одной прямой</MathText>), ack('Понял, пункт а) доказан'),
                upd(T27(7, 4.5)), line(<MathText>∠AOC = 90°, AO = CO: треугольники AOH и COE равны</MathText>), ack('Понял, OE = AH'),
                upd(T27(9, 7)), line(<MathText>tg 2α = 24 : 7, tg α = 3 : 4, AM : MB = 3 : 4</MathText>, 1500),
            ], 420, COND27D),
        ],
    },
]
export const P17_TRAP_BISECTORS: SceneLesson = {
    question: 'ЕГЭ 17: биссектрисы углов равнобедренной трапеции',
    mascot: 'Биссектрисы трапеции',
    last: 'Задача решена',
    scenes: S27,
    trials: [dessert('Биссектрисы', ['Две биссектрисы, один я, один вуз', 'Три четвёртых — моя новая оценка', 'M, O, N на одной прямой, как наши планы', 'Тангенс 24/7 — а я спокоен'])],
}
