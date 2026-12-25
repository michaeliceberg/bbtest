'use client'

// ЕГЭ 17 планиметрия, часть 7: высоты и параллельная прямая, серединный перпендикуляр в правильном треугольнике, тупой угол и ортоцентр.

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

// ===== Задача 19. Высоты AA₁, BB₁, CC₁; C₁K ∥ BB₁; AB = 6, BC = 4, AC = 5 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 1.5 высоты и основания; 2 точка H; 2.4 прямая C₁K; 2.8 она фиолетовая; 3 цель а);
// 4.4 углы K и C (золотые); 4.5 они γ; 5 углы C₁ и A (золотые); 5.5 они α; пункт б: 6.5 цель и числа; 8 ответ.
const P19_AB = '$AB=6$', P19_BC = '$BC=4$', P19_AC = '$AC=5$'
const T19 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const B: P2 = [0, 0], A: P2 = [6, 0], Cp: P2 = [2.25, Math.sqrt(16 - 2.25 * 2.25)]
    const A1 = fpoint(A, B, Cp), B1 = fpoint(B, A, Cp), C1 = fpoint(Cp, A, B)
    const H = ix(A, A1, B, B1)
    const K = ix(C1, [C1[0] + B1[0] - B[0], C1[1] + B1[1] - B[1]], A, A1)
    const VB: [number, number] = [340, 280]
    const { pts } = fit({ A, B, C: Cp, A1, B1, C1, H, K }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2.4) cf = ['k']
    if (st >= 3) cf = ['a']
    if (st >= 6.5) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'A', id: 'ca', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ca', 'A', 'B', 'C')
    }
    if (st >= 1.5) {
        segs.push({ a: 'A', b: 'A1', c: C.blue, w: 3, id: 'aa1', d: 0 }, { a: 'B', b: 'B1', c: C.blue, w: 3, id: 'bb1', d: 0.6 }, { a: 'C', b: 'C1', c: C.blue, w: 3, id: 'cc1', d: 1.2 })
        shown.push('A1', 'B1', 'C1'); reg(1.5, 'aa1', 'bb1', 'cc1', 'A1', 'B1', 'C1')
    }
    if (st >= 2) { dots.push({ p: 'H' }); shown.push('H'); reg(2, 'H') }
    if (st >= 2.4) { const g = st >= 2.8; segs.push({ a: 'C1', b: 'K', id: 'c1k', d: 0, c: g ? C.purple : undefined, w: g ? 4 : undefined }); dots.push({ p: 'K' }); shown.push('K'); reg(2.8, 'c1k', 'K') }
    if (st >= 4.4 && st < 4.5) angs.push({ at: 'K', a: 'C1', b: 'H', c: GOLD, r: 20, id: 'aK' }, { at: 'C', a: 'A', b: 'B', c: GOLD, r: 22, id: 'aC' })
    if (st >= 4.5 && st < 6) angs.push({ at: 'K', a: 'C1', b: 'H', c: C.green, r: 20, label: 'γ', id: 'aK' }, { at: 'C', a: 'A', b: 'B', c: C.green, r: 22, label: 'γ', id: 'aC' })
    if (st >= 5 && st < 5.5) angs.push({ at: 'C1', a: 'K', b: 'H', c: GOLD, r: 22, id: 'aC1' }, { at: 'A', a: 'B', b: 'C', c: GOLD, r: 24, id: 'aA' })
    if (st >= 5.5 && st < 6) angs.push({ at: 'C1', a: 'K', b: 'H', c: C.orange, r: 22, label: 'α', id: 'aC1' }, { at: 'A', a: 'B', b: 'C', c: C.orange, r: 24, label: 'α', id: 'aA' })
    if (st >= 8) texts.push({ x: 8, y: 16, t: 'S(C₁HK) : S(ABC) = 81 : 448', c: C.green, size: 14 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 6.5) pale = ['ca', 'A1', 'B1']
    if (st >= 6.5) pale = ['aa1', 'bb1', 'cc1', 'A1', 'B1', 'c1k', 'K']
    const pad: string[] = []
    if (st >= 6.5) pad.push(P19_AB, P19_BC, P19_AC)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 6.5 && st < 6.7 ? [P19_AB, P19_BC, P19_AC] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND19 = {
    text: '{{t|В остроугольном треугольнике $ABC$ высоты $AA_1$, $BB_1$ и $CC_1$ пересекаются в точке $H$.}} {{k|Через точку $C_1$ параллельно высоте $BB_1$ проведена прямая, пересекающая высоту $AA_1$ в точке $K$.}}\n{{a|а) Докажите, что $AB \\cdot KH = BC \\cdot C_1H$.}}\n{{b|б) Найдите отношение площадей треугольников $C_1HK$ и $ABC$, если $AB = 6$, $BC = 4$, $AC = 5$.}}',
    colors: { t: C.blue, k: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND19D = { ...COND19, only: true }
const S19: Scene[] = [
    condDrawScene({
        text: COND19.text, colors: COND19.colors, init: T19(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T19(1), wait: 3000 },
                { ask: { round: askRound('Высота — это перпендикуляр. Куда он падает?', ['На сторону или её продолжение', 'В середину стороны', 'В вершину', 'На биссектрису'], 'Высота перпендикулярна стороне'), onCorrect: T19(1.2) } },
                { patch: T19(1.5), wait: 2800 },
                { patch: T19(2), wait: 900 },
            ],
            k: [
                { patch: T19(2.4), wait: 700 },
                { tapAsk: { prompt: 'Нажми на новую прямую C₁K', ids: ['c1k'], patch: (f) => T19(f.length ? 2.8 : 2.4) } },
            ],
            a: [
                { patch: T19(3), wait: 1200 },
                { loop: [['ab', C.green], ['bc', C.orange]].map(([id, c], i) => ({ patch: T19(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные углы', next: 'Вижу углы γ и α', parts: [
            deck(T19(3, 3), [
                pause(500), upd(T19(3.5, 3)), pause(900),
                look('Пропорция «крест-накрест» подсказывает…', ['Подобие треугольников', 'Равные треугольники', 'Площади', 'Окружность'], 'AB : C₁H = BC : KH'),
                line(<TrickCard>Прямая параллельна высоте — значит, она тоже ⟂ стороне, и <Gold>углы с высотой равны</Gold></TrickCard>, 5400), pause(1000),
                look('BB₁ ∥ C₁K.\nУгол C₁KH равен…', ['γ — углу C треугольника ABC', 'α', '90°', '2γ'], 'В прямоугольном AHB₁ угол при H равен γ'),
                pause(400), upd(T19(4.4, 3.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>два равных угла</Mk> γ: при K и при C</>, answers: ['aK', 'aC'], ok: '∠K = ∠C = γ', why: () => 'Нужны оба угла с буквой γ', patch: (f) => (f.length === 2 ? T19(4.5, 4.4) : T19(4.4, 4.4)) }),
                pause(500), upd(T19(5, 4.5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.orange}>два равных угла</Mk> α: при C₁ и при A</>, answers: ['aC1', 'aA'], ok: '∠C₁ = ∠A = α', why: () => 'Нужны оба угла с буквой α', patch: (f) => (f.length === 2 ? T19(5.5, 5) : T19(5, 5)) }),
            ], 420, COND19D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T19(5.5, 5.5), [
                pause(500),
                look('Треугольники C₁HK и ABC подобны.\nСторона AB лежит напротив угла C.\nПротив угла K лежит…', ['C₁H', 'KH', 'C₁K', 'AH'], 'Сходственные стороны'),
                look('AB : C₁H = BC : KH.\nПеремножаем крест-накрест:', ['AB · KH = BC · C₁H', 'AB · BC = KH · C₁H', 'AB = BC', 'KH = C₁H'], 'Основное свойство пропорции'),
                pause(700), line(<><Mk c={C.green}>AB · KH = BC · C₁H</Mk></>, 2600),
            ], 420, COND19D),
        ],
    },
    {
        title: 'Отношение площадей', next: 'Отношение 81 : 448', parts: [
            deck(T19(5.5, 5.5), [
                pause(500), upd(T19(6.5, 5.5)), pause(900),
                look('Площади подобных треугольников относятся как…', ['Квадрат коэффициента', 'Коэффициент', 'Куб коэффициента', 'Сумма сторон'], 'k²'),
                look('Коэффициент подобия k = C₁H : AB.\nЧто найдём?', ['C₁H', 'Угол A', 'Радиус', 'Периметр'], 'Одна сторона малого треугольника'),
                look('Площадь ABC по формуле Герона.\nПолупериметр (6 + 4 + 5) : 2 =', ['7,5', '15', '5', '6'], 'Половина периметра'),
                look('S = √(7,5 · 1,5 · 3,5 · 2,5) =\n= \n= ', ['15√7 : 4', '15 : 4', '5√7', '6'], '1575 : 16 под корнем'),
                look('Высота к стороне 5: BB₁ = 2S : AC =\n= \n= ', ['3√7 : 2', '3 : 2', '6', '5√7 : 4'], '15√7 : 2 : 5'),
                look('Высота CC₁ = 2S : AB =\n= 5√7 : 4.\nBC₁ = √(16 − 175/16) =', ['9/4', '3', '5/4', '7/4'], '81 : 16'),
                look('AB₁ = √(36 − 63/4) =', ['9/2', '3', '6', '5/2'], '81 : 4'),
                look('Треугольник BC₁H ~ BB₁A (углы 90° и общий B).\nC₁H : AB₁ = BC₁ : BB₁.\nC₁H =', ['27√7 : 28', '9 : 4', '27 : 4', '3√7 : 2'], '(9/2 · 9/4) : (3√7/2)'),
                look('k = C₁H : AB = 27√7 : 168 = 9√7 : 56. k² =\n= \n= ', ['81 : 448', '9 : 56', '81 : 56', '63 : 448'], '81 · 7 : 3136', T19(8, 6.5)),
            ], 420, COND19D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Пропорция крест-накрест: ищем подобные треугольники по двум углам', 'Герон: стороны 6, 4, 5 дают площадь 15√7 : 4', 'Коэффициент 3 : 5, площади 9 : 25'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Отношение 81 : 448', parts: [
            deck(T19(3, 3), [
                upd(T19(4.5, 3)), line(<MathText>C₁K ∥ BB₁: ∠K = ∠C = γ</MathText>), ack('Понял, углы γ и γ'),
                upd(T19(5.5, 4.5)), line(<MathText>Два угла равны: подобие, AB · KH = BC · C₁H</MathText>), ack('Понял, пункт а) доказан'),
                upd(T19(6.5, 5.5)), line(<MathText>Герон: S = 15√7 : 4, C₁H = 27√7 : 28</MathText>), ack('Понял, C₁H найден'),
                upd(T19(8, 6.5)), line(<MathText>k = 9√7 : 56, k² = 81 : 448</MathText>, 1500),
            ], 420, COND19D),
        ],
    },
]
export const P17_ALTITUDES: SceneLesson = {
    question: 'ЕГЭ 17: три высоты и параллельная прямая',
    mascot: 'Три высоты',
    last: 'Задача решена',
    scenes: S19,
    trials: [dessert('Три высоты', ['Высоты сошлись, как друзья в пятницу', 'Герон посчитал, мама проверила', 'Пропорция крест-накрест, жизнь тоже', 'Корень из семи в ответе, и ладно'])],
}

// ===== Задача 20. Правильный треугольник, M на AC, серединный перпендикуляр к BM =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 1.5 точка M; 2 отрезок BM; 2.4 прямая EK; 2.8 она фиолетовая; 3 равные отрезки EB = EM, KB = KM;
// 3.5 цель а); 4 углы по 60°; 4.5 угол EMK = 60°; 5 угол AME = α; 5.4 угол CKM (золотой); 5.5 он α; пункт б: 7 цель, числа; 9 ответ.
const P20_S1 = '$S(AEM)=4$', P20_S2 = '$S(CMK)=9$'
const T20 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [0, 0], Cc: P2 = [30, 0], B: P2 = [15, 15 * Math.sqrt(3)], M: P2 = [6, 0]
    const E = lerpP(B, A, 14 / 30), K = lerpP(B, Cc, 21 / 30), Ph = lerpP(B, M, 0.5)
    const VB: [number, number] = [350, 260]
    const { pts } = fit({ A, B, C: Cc, M, E, K, P: Ph }, VB, 26)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2.4) cf = ['p']
    if (st >= 3.5) cf = ['a']
    if (st >= 7) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'A', id: 'ca', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ca', 'A', 'B', 'C')
    }
    if (st >= 1.5) { dots.push({ p: 'M' }); shown.push('M'); reg(1.5, 'M') }
    if (st >= 2) { segs.push({ a: 'B', b: 'M', id: 'bm', dash: true, d: 0 }); reg(2, 'bm') }
    if (st >= 2.4) { const g = st >= 2.8; segs.push({ a: 'E', b: 'K', id: 'ek', d: 0, c: g ? C.purple : undefined, w: g ? 4 : undefined }); dots.push({ p: 'E' }, { p: 'K' }, { p: 'P' }); shown.push('E', 'K'); reg(2.8, 'ek', 'E', 'K', 'P') }
    if (st >= 3) {
        segs.push({ a: 'E', b: 'M', c: C.green, w: 3, id: 'em', d: 0 }, { a: 'K', b: 'M', c: C.green, w: 3, id: 'km', d: 0 })
        ticks.push({ a: 'E', b: 'B', n: 1, c: C.green }, { a: 'E', b: 'M', n: 1, c: C.green }, { a: 'K', b: 'B', n: 2, c: C.green }, { a: 'K', b: 'M', n: 2, c: C.green }); reg(3, 'em', 'km', 'tEB', 'tEM', 'tKB', 'tKM')
    }
    if (st >= 4 && st < 7) angs.push({ at: 'A', a: 'B', b: 'C', c: C.green, r: 20, label: '60°', id: 'aA' }, { at: 'C', a: 'A', b: 'B', c: C.green, r: 20, label: '60°', id: 'aC' })
    if (st >= 4.5 && st < 7) angs.push({ at: 'M', a: 'E', b: 'K', c: C.green, r: 18, label: '60°', id: 'aEMK' })
    if (st >= 5 && st < 7) angs.push({ at: 'M', a: 'A', b: 'E', c: C.blue, r: 24, label: 'α', id: 'aM' })
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'K', a: 'M', b: 'C', c: GOLD, r: 22, id: 'aK' })
    if (st >= 5.5 && st < 7) angs.push({ at: 'K', a: 'M', b: 'C', c: C.blue, r: 22, label: 'α', id: 'aK' })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'AM : MC = 1 : 4', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 3.5 && st < 7) pale = ['bm', 'P', 'bc']
    if (st >= 7) pale = ['bm', 'P', 'em', 'km', 'ek', 'tEB', 'tEM', 'tKB', 'tKM']
    const pad: string[] = []
    if (st >= 7) pad.push(P20_S1, P20_S2)
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P20_S1, P20_S2] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND20 = {
    text: '{{t|На стороне $AC$ равностороннего треугольника $ABC$ отмечена точка $M$.}} {{p|Серединный перпендикуляр к отрезку $BM$ пересекает стороны $AB$ и $BC$ в точках $E$ и $K$ соответственно.}}\n{{a|а) Докажите, что треугольники $AEM$ и $CMK$ подобны.}}\n{{b|б) Найдите отношение $AM : MC$, если площади треугольников $AEM$ и $CMK$ равны $4$ и $9$ соответственно.}}',
    colors: { t: C.blue, p: C.purple, a: GOLD, b: C.green } as Record<string, string>,
}
const COND20D = { ...COND20, only: true }
const S20: Scene[] = [
    condDrawScene({
        text: COND20.text, colors: COND20.colors, init: T20(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T20(1), wait: 3000 },
                { patch: T20(1.5), wait: 1200 },
                { patch: T20(2), wait: 1300 },
            ],
            p: [
                { patch: T20(2.4), wait: 700 },
                { tapAsk: { prompt: 'Нажми на серединный перпендикуляр EK', ids: ['ek'], patch: (f) => T20(f.length ? 2.8 : 2.4) } },
                { ask: { round: askRound('Что верно для любой точки серединного перпендикуляра?', ['Она одинаково далека от концов отрезка', 'Она ближе к B', 'Она лежит на BM', 'Она на биссектрисе'], 'Равноудалена от B и M'), onCorrect: T20(3) } },
            ],
            a: [
                { patch: T20(3.5), wait: 1200 },
                { loop: [['em', C.green], ['km', C.green]].map(([id, c], i) => ({ patch: T20(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Углы', next: 'Вижу углы α', parts: [
            deck(T20(3.5, 3.5), [
                pause(500), upd(T20(4, 3.5)), pause(900),
                look('Углы A и C правильного треугольника', ['Оба 60°', '30° и 90°', '90°', '45°'], 'Все углы равны'),
                line(<TrickCard>Равнобедренный треугольник с углом 60° — <Gold>равносторонний</Gold></TrickCard>, 5000), pause(1000),
                tap({ prompt: <>Нажми на <Mk c={C.green}>отрезок EM</Mk>: он равен EB</>, answers: ['em'], ok: 'EB = EM: треугольник BEM равнобедренный', why: () => 'EM — отрезок с одной чёрточкой' }),
                look('Угол B = 60°, треугольник BEM равнобедренный.\nЧто про угол при M?', ['Тоже 60°: треугольник равносторонний', '30°', '90°', '45°'], 'Два угла по 60°', T20(4.5, 4)),
                look('Пусть ∠AME = α.\nУгол EMK = 60°.\nТогда ∠KMC =', ['120° − α', '60° − α', '180° − α', '90° − α'], 'Развёрнутый угол AC: 180 − 60 − α', T20(5, 4.5)),
                look('В треугольнике MKC: ∠C = 60°, ∠KMC =\n= \n= 120° − α.\n∠MKC =', ['α', '60° − α', '90°', '120°'], '180 − 60 − (120 − α)', T20(5.4, 5)),
                tap({ prompt: <>Нажми на <Mk c={C.blue}>два равных угла</Mk> α: при M и при K</>, answers: ['aM', 'aK'], ok: '∠AME = ∠CKM = α', why: () => 'Нужны два угла α', patch: (f) => (f.length === 2 ? T20(5.5, 5.4) : T20(5.4, 5.4)) }),
            ], 420, COND20D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T20(5.5, 5.5), [
                pause(500),
                look('Два угла равны: 60° и α.\nТреугольники подобны по…', ['Двум углам', 'Двум сторонам', 'Трём сторонам', 'Площади'], 'Первый признак'),
                pause(700), line(<><Mk c={C.green}>△AEM ∼ △CMK</Mk></>, 2600),
            ], 420, COND20D),
        ],
    },
    {
        title: 'Отношение AM : MC', next: 'Отношение 1 : 4', parts: [
            deck(T20(5.5, 5.5), [
                pause(500), upd(T20(7, 5.5)), pause(900),
                look('Площади относятся как 4 : 9.\nКоэффициент подобия?', ['2 : 3', '4 : 9', '16 : 81', '1 : 3'], 'Корень из 4/9'),
                look('Берём стороны AEM: AE = 2x, EM = 2y, AM =\n= \n= 2z.\nУ CMK сходственные: 3x, 3y, 3z.\nКакая сторона сходственна MC?', ['AE', 'EM', 'AM', 'EK'], 'CM ↔ AE'),
                look('AB = AE + EB =\n= 2x + 2y.\nBC = BK + KC =\n= 3y + 3z.\nAC = AM + MC =\n= 2z + 3x.\nСтороны правильного треугольника…', ['Равны', 'Относятся как 2 : 3', 'Все разные', 'Равны x'], 'Все три стороны одинаковые'),
                look('AB = BC: 2x + 2y =\n= 3y + 3z.\nВыражаем y =', ['2x − 3z', 'x + z', '3z − 2x', 'x − z'], 'Переносим 2y'),
                look('BC = AC: 3y + 3z =\n= 2z + 3x.\nВыражаем z =', ['3x − 3y', 'x + y', '3y − 3x', 'y'], 'Переносим 2z'),
                look('Подставляем y: z = 3x − 3(2x − 3z) =\n= \n= −3x + 9z.\nТогда z =', ['3x : 8', 'x : 3', '8x : 3', '3x'], '8z = 3x'),
                look('AM : MC = 2z : 3x = (6x : 8) : 3x =\n= \n= ', ['1 : 4', '2 : 3', '3 : 8', '1 : 2'], '3x/4 : 3x', T20(9, 7)),
            ], 420, COND20D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Серединный перпендикуляр: все его точки равноудалены от концов', 'Площади 4 и 9: коэффициент 2 к 3', 'Три стороны правильного треугольника равны: уравнение 2x + 2y = 3y + 3z'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Отношение 1 : 4', parts: [
            deck(T20(3.5, 3.5), [
                upd(T20(4.5, 3.5)), line(<MathText>EB = EM, угол B = 60°: BEM равносторонний</MathText>), ack('Понял, угол EMK = 60°'),
                upd(T20(5.5, 4.5)), line(<MathText>∠AME = ∠CKM = α и углы по 60°: подобие</MathText>), ack('Понял, пункт а) доказан'),
                upd(T20(7, 5.5)), line(<MathText>Площади 4 и 9: k = 2 : 3</MathText>), ack('Понял, 2 : 3'),
                upd(T20(9, 7)), line(<MathText>Стороны равны: z = 3x : 8, AM : MC = 1 : 4</MathText>, 1500),
            ], 420, COND20D),
        ],
    },
]
export const P17_EQUILATERAL_BISECTOR: SceneLesson = {
    question: 'ЕГЭ 17: серединный перпендикуляр в правильном треугольнике',
    mascot: 'Серединный перпендикуляр',
    last: 'Задача решена',
    scenes: S20,
    trials: [dessert('Серединный перпендикуляр', ['Точка равноудалена, а я равнодушен к стрессу', 'Правильный треугольник, правильные эмоции', 'Один к четырём — мой любимый счёт', 'Альфа нашлась, бета где-то рядом'])],
}

// ===== Задача 21. Тупой угол A = 120°, ортоцентр H, центр O; BC = √15, ∠B = 45° =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник и угол A; 2 высоты BM и CN, точка H; 3 окружность и центр O; 3.4 отрезки AH и AO; 4 цель а);
// 5 малая окружность; 5.4 прямые углы (золотые); 5.5 они зелёные; пункт б: 7 цель, числа; 7.5 AH = AO = √5; 8 угол HAO = 150°; 9 ответ.
const P21_BC = '$BC=\\sqrt{15}$', P21_B = '$\\angle B=45^\\circ$'
const T21 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const rad = Math.PI / 180, bc = Math.sqrt(15)
    const ab = (bc * Math.sin(15 * rad)) / Math.sin(120 * rad)
    const B: P2 = [0, 0], Cc: P2 = [bc, 0], A: P2 = [ab * Math.cos(45 * rad), ab * Math.sin(45 * rad)]
    const O: P2 = [bc / 2, -Math.sqrt(5 - 15 / 4)]
    const H: P2 = [A[0] + B[0] + Cc[0] - 2 * O[0], A[1] + B[1] + Cc[1] - 2 * O[1]]
    const M = fpoint(B, A, Cc), N = fpoint(Cc, A, B), Q = lerpP(A, H, 0.5)
    const VB: [number, number] = [350, 290]
    const { pts, s } = fit({ A, B, C: Cc, O, H, M, N, Q }, VB, 26, { c: O, r: Math.sqrt(5) })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2) cf = ['h']
    if (st >= 3) cf = ['o']
    if (st >= 4) cf = ['a']
    if (st >= 7) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'A', id: 'ca', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ca', 'A', 'B', 'C')
        if (st < 5.4 || st >= 7) angs.push({ at: 'A', a: 'B', b: 'C', c: C.green, r: 20, label: '120°', id: 'aA' })
    }
    if (st >= 2) {
        segs.push({ a: 'A', b: 'M', c: C.blue, w: 3, id: 'am', d: 0 }, { a: 'B', b: 'M', c: C.blue, w: 3, id: 'bm', d: 0.4 }, { a: 'A', b: 'N', c: C.blue, w: 3, id: 'an', d: 0.8 }, { a: 'C', b: 'N', c: C.blue, w: 3, id: 'cn', d: 1.2 })
        dots.push({ p: 'H' }); shown.push('M', 'N', 'H'); reg(2, 'am', 'bm', 'an', 'cn', 'M', 'N', 'H')
    }
    if (st >= 3) { circs.push({ c: 'O', r: Math.sqrt(5) * s, id: 'big' }); dots.push({ p: 'O' }); shown.push('O'); reg(3, 'big', 'O') }
    if (st >= 3.4) { segs.push({ a: 'A', b: 'O', c: C.purple, w: 4, id: 'ao', d: 0 }, { a: 'A', b: 'H', c: C.orange, w: 4, id: 'ah', d: 0 }); reg(3.4, 'ao', 'ah') }
    if (st >= 5) circs.push({ c: 'Q', r: (Math.hypot(H[0] - A[0], H[1] - A[1]) / 2) * s, id: 'small', col: C.green, dash: true })
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'M', a: 'B', b: 'H', c: GOLD, right: true, r: 11, id: 'rM' }, { at: 'N', a: 'C', b: 'H', c: GOLD, right: true, r: 11, id: 'rN' })
    if (st >= 5.5 && st < 7) angs.push({ at: 'M', a: 'B', b: 'H', c: C.green, right: true, r: 11, id: 'rM' }, { at: 'N', a: 'C', b: 'H', c: C.green, right: true, r: 11, id: 'rN' })
    if (st >= 7.5 && st < 9) { const [x, y] = lab(pts.A, pts.H, 0.5, 11); texts.push({ x, y, t: '√5', c: C.orange, size: 14 }); const [x2, y2] = lab(pts.A, pts.O, 0.5, -11); texts.push({ x: x2, y: y2, t: '√5', c: C.purple, size: 14 }) }
    if (st >= 8) angs.push({ at: 'A', a: 'H', b: 'O', c: C.blue, r: 28, label: '150°', id: 'aHAO' })
    if (st >= 9) texts.push({ x: 8, y: 16, t: 'S(AHO) = 5/4', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 4.5 && st < 7) pale = ['ab', 'bc', 'ca', 'ao', 'O']
    if (st >= 7) pale = ['am', 'bm', 'an', 'cn', 'M', 'N']
    const pad: string[] = []
    if (st >= 7) pad.push(P21_BC, P21_B)
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P21_BC, P21_B] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND21 = {
    text: '{{t|В треугольнике $ABC$ угол $A$ равен $120°$.}} {{h|Прямые, содержащие высоты $BM$ и $CN$ треугольника $ABC$, пересекаются в точке $H$.}} {{o|Точка $O$ — центр окружности, описанной около треугольника $ABC$.}}\n{{a|а) Докажите, что $AH = AO$.}}\n{{b|б) Найдите площадь треугольника $AHO$, если $BC = \\sqrt{15}$, $\\angle ABC = 45°$.}}',
    colors: { t: C.green, h: C.blue, o: C.purple, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND21D = { ...COND21, only: true }
const S21: Scene[] = [
    condDrawScene({
        text: COND21.text, colors: COND21.colors, init: T21(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T21(1), wait: 3200 },
                { ask: { round: askRound('Угол A равен 120°. Какой это угол?', ['Тупой', 'Острый', 'Прямой', 'Развёрнутый'], 'Больше 90°'), onCorrect: T21(1.2) } },
            ],
            h: [
                { patch: T21(2), wait: 3000 },
            ],
            o: [
                { patch: T21(3), wait: 1800 },
                { patch: T21(3.2), wait: 200 },
                { patch: T21(3.4), wait: 1200 },
                { tapAsk: { prompt: 'Нажми на AH: от вершины до пересечения высот', ids: ['ah'], patch: (f) => T21(f.length ? 3.6 : 3.4) } },
                { ask: { round: askRound('AO — отрезок от вершины до центра описанной окружности. Это…', ['Радиус', 'Высота', 'Медиана', 'Биссектриса'], 'Центр круга, вершина на круге'), onCorrect: T21(3.8) } },
            ],
            a: [
                { patch: T21(4), wait: 1200 },
                { loop: [['ah', C.orange], ['ao', C.purple]].map(([id, c], i) => ({ patch: T21(4, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Малый круг', next: 'Вижу AH — диаметр', parts: [
            deck(T21(4, 4), [
                pause(500),
                look('Радиус описанной через теорему синусов: BC : sin 120° = 2R.\nR =', ['BC : √3', 'BC · √3', 'BC : 2', 'BC'], 'sin 120° = √3 : 2'),
                pause(400), upd(T21(4.5, 4)), pause(700),
                line(<TrickCard>Два угла по 90° напротив друг друга — <Gold>вокруг можно описать круг</Gold></TrickCard>, 5400), pause(1000),
                look('Четырёхугольник AMHN: углы M и N по 90°.\nСумма 180°.\nЧто можно описать?', ['Окружность вокруг AMHN', 'Вписать окружность', 'Ничего', 'Только квадрат'], 'Противоположные углы', T21(5.4, 4.5)),
                tap({ prompt: <>Нажми на <Mk c={C.green}>два прямых угла</Mk> при M и N</>, answers: ['rM', 'rN'], ok: 'Вписанный угол 90°: AH — диаметр малого круга', why: () => 'Нужны прямые углы', patch: (f) => (f.length === 2 ? T21(5.5, 5.4) : T21(5.4, 5.4)) }),
            ], 420, COND21D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T21(5.5, 5.5), [
                pause(500),
                look('Угол A четырёхугольника AMHN: 180° − 120° = 60°.\nУгол MHN =', ['120°', '60°', '90°', '45°'], 'Сумма углов 360°'),
                look('Теорема синусов в круге с диаметром AH: MN = AH · sin 60°.\nAH =', ['2MN : √3', 'MN · √3', 'MN : 2', 'MN'], 'MN = AH · √3 : 2'),
                look('Треугольники MHN и BHC подобны.\nУгол при H равен 60°, cos 60° = 1/2.\nЗначит BC : MN =', ['2', '1/2', '√3', '1'], 'HN : HB = 1 : 2'),
                look('BC = 2MN, R = BC : √3 = 2MN : √3, AH =\n= \n= 2MN : √3.\nЧто видим?', ['AO = AH', 'AO = 2AH', 'AO = BC', 'AH = BC'], 'Совпали'),
                pause(700), line(<><Mk c={C.green}>AH = AO</Mk></>, 2600),
            ], 420, COND21D),
        ],
    },
    {
        title: 'Площадь', next: 'Площадь 5/4', parts: [
            deck(T21(5.5, 5.5), [
                pause(500), upd(T21(7, 5.5)), pause(900),
                look('AO = AH = BC : √3 = √15 : √3 =\n= \n= ', ['√5', '5', '√3', '3'], 'Сокращаем √3', T21(7.5, 7)),
                look('Площадь AHO = ½ · AH · AO · sin ∠HAO.\nНужен угол HAO.\nУгол C =', ['15°', '30°', '45°', '60°'], '180 − 120 − 45'),
                look('Центральный угол AOB опирается на ту же дугу, что и угол C.\n∠AOB =', ['30°', '15°', '60°', '90°'], 'Вдвое больше вписанного'),
                look('AOB равнобедренный (AO = OB).\n∠OAB =', ['75°', '30°', '45°', '90°'], '(180 − 30) : 2'),
                look('Высота AH ⟂ BC, угол B = 45°.\nПродолжим AH вниз до BC.\nУгол между AB и этим продолжением =', ['45°', '30°', '60°', '90°'], 'Прямоугольный с углом B = 45°'),
                look('Тогда угол между AO и продолжением AH = 75° − 45° =\n= \n= ', ['30°', '45°', '15°', '60°'], 'Разница'),
                look('∠HAO = 180° − 30° =', ['150°', '30°', '120°', '90°'], 'AH — другая сторона развёрнутого угла', T21(8, 7.5)),
                look('S = ½ · √5 · √5 · sin 150° = ½ · 5 · ½ =\n= \n= ', ['5/4', '5/2', '5', '5√3/4'], 'sin 150° = 1/2', T21(9, 8)),
            ], 420, COND21D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Два прямых угла: четырёхугольник вписывается в круг, AH — диаметр', 'sin 150° = sin 30° = 1/2', 'Радиус BC : √3: √15 : √3 = √5'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Площадь 5/4', parts: [
            deck(T21(4, 4), [
                upd(T21(5.5, 4)), line(<MathText>Прямые углы при M и N: AH — диаметр малого круга</MathText>), ack('Понял, AH — диаметр'),
                upd(T21(5.5, 5.5)), line(<MathText>AH = 2MN : √3 = R = AO</MathText>), ack('Понял, пункт а) доказан'),
                upd(T21(7.5, 5.5)), line(<MathText>AH = AO = √15 : √3 = √5</MathText>), ack('Понял, AH = AO = √5'),
                upd(T21(9, 7.5)), line(<MathText>Угол HAO = 150°, S = ½ · 5 · ½ = 5/4</MathText>, 1500),
            ], 420, COND21D),
        ],
    },
]
export const P17_OBTUSE_ORTHO: SceneLesson = {
    question: 'ЕГЭ 17: тупой угол, ортоцентр и центр окружности',
    mascot: 'Ортоцентр и центр',
    last: 'Задача решена',
    scenes: S21,
    trials: [dessert('Ортоцентр', ['Высоты пересеклись, мозг тоже', 'Угол 150°, настроение 100%', 'AH равно AO, как я и мои планы', 'Тупой угол, острый ум'])],
}
