'use client'

// ЕГЭ 17 планиметрия, часть 5: вписанная окружность и отрезок MN, вписанный четырёхугольник (Птолемей), чевианы и параллелограмм.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, ix, look } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

const rad = (d: number) => (d * Math.PI) / 180
const onC = (R: number, d: number): P2 => [R * Math.cos(rad(d)), R * Math.sin(rad(d))]

// ===== Задача 13. Вписанный круг касается MN; AM : MB = CN : NB = 2 : 3; ML = 9/5, LN = 3 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 1.5 точки M, N; 2 отношения 2 и 3; 2.5 отрезок MN; 3 вписанная окружность; 3.5 точка L;
// 4 цель а); 5 бледное, MN : AC = 3 : 5; 5.3 отрезки AM и NC; 5.6 они оранжевые; пункт б: 7 числа 9/5 и 3; 7.5 равные касательные; 8 MN = 24/5; 9 прямой угол C, r = 3.
const P13_ML = '$ML=\\tfrac{9}{5}$', P13_LN = '$LN=3$'
const T13 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const Cc: P2 = [0, 0], A: P2 = [8, 0], B: P2 = [0, 15], M: P2 = [4.8, 6], N: P2 = [0, 6], L: P2 = [3, 6], O: P2 = [3, 3]
    const K = fpoint(O, A, B), Ee: P2 = [0, 3]
    const VB: [number, number] = [300, 300]
    const { pts, s } = fit({ A, B, C: Cc, M, N, L, K, E: Ee, O }, VB, 30)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = [], circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 3) cf = ['c']
    if (st >= 4) cf = ['a']
    if (st >= 7) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'A', id: 'ca', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ca', 'A', 'B', 'C')
    }
    if (st >= 1.5) { dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N'); reg(1.5, 'M', 'N') }
    if (st >= 2 && st < 5) {
        let [x, y] = lab(pts.A, pts.M, 0.5, 13); texts.push({ x, y, t: '2', c: C.orange, size: 15 })
        ;[x, y] = lab(pts.M, pts.B, 0.5, 13); texts.push({ x, y, t: '3', c: C.green, size: 15 })
        ;[x, y] = lab(pts.C, pts.N, 0.5, -13); texts.push({ x, y, t: '2', c: C.orange, size: 15 })
        ;[x, y] = lab(pts.N, pts.B, 0.5, -13); texts.push({ x, y, t: '3', c: C.green, size: 15 })
    }
    if (st >= 2.5) { segs.push({ a: 'M', b: 'N', c: C.purple, w: 4, id: 'mn', d: 0 }); reg(2.5, 'mn') }
    if (st >= 3) { circs.push({ c: 'O', r: 3 * s, id: 'circ' }); reg(3, 'circ') }
    if (st >= 3.5) { dots.push({ p: 'L' }); shown.push('L'); reg(3.5, 'L') }
    if (st >= 5 && st < 7) texts.push({ x: pts.M[0] + 2, y: pts.M[1] - 10, t: 'MN = 3/5 AC', c: C.purple, size: 14 })
    if (st >= 5.3) {
        const g = st >= 5.6
        segs.push({ a: 'A', b: 'M', id: 'am', d: 0, c: g ? C.orange : undefined, w: g ? 4 : undefined }, { a: 'N', b: 'C', id: 'nc', d: 0, c: g ? C.orange : undefined, w: g ? 4 : undefined }); reg(5.3, 'am', 'nc')
    }
    if (st >= 7) { dots.push({ p: 'K' }, { p: 'E' }); reg(7, 'K', 'E') }
    if (st >= 7 && st < 8) {
        let [x, y] = lab(pts.M, pts.L, 0.5, -11); texts.push({ x, y, t: '9/5', c: C.green, size: 14 })
        ;[x, y] = lab(pts.N, pts.L, 0.5, -11); texts.push({ x, y, t: '3', c: C.green, size: 14 })
    }
    if (st >= 7.5) ticks.push({ a: 'M', b: 'K', n: 1, c: C.green }, { a: 'M', b: 'L', n: 1, c: C.green }, { a: 'N', b: 'L', n: 2, c: C.green }, { a: 'N', b: 'E', n: 2, c: C.green })
    if (st >= 8) texts.push({ x: pts.M[0] - 10, y: pts.M[1] - 12, t: 'MN = 24/5', c: C.green, size: 14 })
    if (st >= 9) { angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 14, id: 'rc' }); texts.push({ x: pts.O[0] - 12, y: pts.O[1] + 4, t: 'r = 3', c: C.blue, size: 15 }) }
    let pale: string[] | undefined
    if (st >= 5 && st < 7) pale = ['circ', 'L']
    if (st >= 7 && st < 9) pale = ['am', 'nc']
    const pad: string[] = []
    if (st >= 7) pad.push(P13_ML, P13_LN)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), L: shown.includes('L') ? [0, 14] : null }
    return { vb: VB, pts, circs, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P13_ML, P13_LN] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND13 = {
    text: '{{t|В треугольнике $ABC$ точки $M$ и $N$ лежат на сторонах $AB$ и $BC$ соответственно так, что $AM : MB = CN : NB = 2 : 3$.}} {{c|Окружность, вписанная в треугольник $ABC$, касается отрезка $MN$ в точке $L$.}}\n{{a|а) Докажите, что $AB + BC = 4AC$.}}\n{{b|б) Найдите радиус окружности, вписанной в треугольник $ABC$, если $ML = \\tfrac{9}{5}$, $LN = 3$.}}',
    colors: { t: C.orange, c: C.blue, a: GOLD, b: C.green } as Record<string, string>,
}
const COND13D = { ...COND13, only: true }
const S13: Scene[] = [
    condDrawScene({
        text: COND13.text, colors: COND13.colors, init: T13(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T13(1), wait: 3200 },
                { patch: T13(1.5), wait: 1000 },
                { patch: T13(2), wait: 1500 },
                { ask: { round: askRound('Стороны режутся в одном отношении 2 : 3. MN и AC —', ['Параллельны', 'Перпендикулярны', 'Равны', 'Пересекаются'], 'Обратная теорема Фалеса'), onCorrect: T13(2.5) } },
            ],
            c: [
                { patch: T13(3), wait: 1800 },
                { patch: T13(3.5), wait: 900 },
                { tapAsk: { prompt: 'Нажми на отрезок MN: его касается круг', ids: ['mn'], patch: (f) => T13(f.length ? 3.6 : 3.5) } },
            ],
            a: [
                { patch: T13(4), wait: 1200 },
                { loop: [1, 2].map((n) => ({ patch: T13(4, 0, { bounce: { id: n === 1 ? 'ab' : 'bc', c: GOLD, n } }), wait: 2000 })) },
            ],
        },
    }),
    {
        title: 'Четыре касательные стороны', next: 'Вижу AM + NC = MN + AC', parts: [
            deck(T13(4, 4), [
                pause(500), upd(T13(5, 4)), pause(900),
                look('Треугольники MBN и ABC подобны. MN : AC = MB : AB =', ['3 : 5', '2 : 5', '2 : 3', '3 : 2'], 'MB — 3 части из 5'),
                pause(500), upd(T13(5.3, 5)), pause(600),
                line(<TrickCard>Если в четырёхугольник вписан круг, суммы противоположных сторон равны: <Gold>AM + NC = MN + AC</Gold></TrickCard>, 5200), pause(1000),
                tap({ prompt: <>Нажми <Mk c={C.orange}>две противоположные стороны</Mk> AM и NC</>, answers: ['am', 'nc'], ok: 'AM + NC = MN + AC', why: () => 'Противоположные MN и AC; нужны другие две', patch: (f) => (f.length === 2 ? T13(5.6, 5.3) : T13(5.3, 5.3)) }),
            ], 420, COND13D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T13(5.6, 5.6), [
                pause(500),
                look('AM + NC = MN + AC = 3/5 AC + AC =', ['8/5 AC', '2 AC', '3/5 AC', 'AC'], 'Складываем'),
                look('AM + NC = 2/5 (AB + BC). Тогда AB + BC =', ['4 AC', '2 AC', '8 AC', '5 AC'], '(8/5) : (2/5)'),
                pause(700), line(<><Mk c={C.green}>AB + BC = 4 AC</Mk></>, 2600),
            ], 420, COND13D),
        ],
    },
    {
        title: 'Радиус', next: 'Радиус 3', parts: [
            deck(T13(5.6, 5.6), [
                pause(500), upd(T13(7, 5.6)), pause(900),
                look('Касательные из одной точки равны. Из M и N что?', ['MK = ML = 9/5, NL = NE = 3', 'MK = NE', 'ML = NL', 'AM = MN'], 'Из каждой точки две касательные', T13(7.5, 7)),
                look('MN = 9/5 + 3 =', ['24/5', '27/5', '12/5', '6'], 'Складываем', T13(8, 7.5)),
                look('MN = 3/5 AC. AC =', ['8', '24/5', '9', '5'], '24/5 · 5/3'),
                look('AB + BC = 4 AC =', ['32', '12', '16', '24'], '4 · 8'),
                look('Пусть AB = 5x, BC = 5y. Из BK = BE: 3x + 9/5 = 3y + 3. Вместе с 5x + 5y = 32 получаем AB =', ['17', '15', '8', '13'], 'x = 3,4'),
                look('Тогда BC = 15. Стороны 8, 15, 17. Какой треугольник?', ['Прямоугольный: 64 + 225 = 289', 'Остроугольный', 'Тупоугольный', 'Равнобедренный'], '8² + 15² = 17²'),
                look('Площадь = ½ · 8 · 15 = 60, полупериметр = 20. r = S : p =', ['3', '4', '2', '5'], '60 : 20', T13(9, 8)),
            ], 420, COND13D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Круг касается четырёх сторон: суммы противоположных равны', 'Касательные из одной точки равны: 9/5 и 9/5', 'Радиус: площадь, делённая на полупериметр: 60 : 20'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Радиус 3', parts: [
            deck(T13(4, 4), [
                upd(T13(5, 4)), line(<MathText>MN ∥ AC, MN = 3/5 AC</MathText>), ack('Понял, MN = 3/5 AC'),
                upd(T13(5.6, 5)), line(<MathText>Суммы противоположных сторон равны: AB + BC = 4 AC</MathText>), ack('Понял, пункт а) доказан'),
                upd(T13(8, 5.6)), line(<MathText>Касательные из M и N: MN = 9/5 + 3 = 24/5, AC = 8</MathText>), ack('Понял, AC = 8'),
                upd(T13(9, 8)), line(<MathText>Стороны 8, 15, 17, радиус 60 : 20 = 3</MathText>, 1500),
            ], 420, COND13D),
        ],
    },
]
export const P17_INCIRCLE_MN: SceneLesson = {
    question: 'ЕГЭ 17: вписанный круг и отрезок MN',
    mascot: 'Круг и отрезок MN',
    last: 'Задача решена',
    scenes: S13,
    trials: [dessert('Круг и отрезок', ['Круг вписан, и я тоже', 'Касательные равны, а я спокоен', 'Радиус три, настроение отлично', 'Стороны сошлись, баллы тоже'])],
}

// ===== Задача 14. Вписанный четырёхугольник, R = 8, AB = BC = CD = 12 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 окружность; 2 четырёхугольник; 3 равные стороны; 3.5 цель а); 5 диагональ AC; 5.4 углы при A;
// 5.5 они α; 6 угол BCA = α; пункт б: 8 числа; 8.5 sin α; 9 диагонали по 6√7; 10 AD = 9.
const P14_R = '$R=8$', P14_AB = '$AB=BC=CD=12$'
const T14 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const R = 8, th = 2 * (Math.asin(12 / 16) * 180) / Math.PI
    const B = onC(R, 90 + th / 2), Cc = onC(R, 90 - th / 2), A = onC(R, 90 + th * 1.5), D = onC(R, 90 - th * 1.5)
    const VB: [number, number] = [320, 280]
    const { pts, s } = fit({ A, B, C: Cc, D, O: [0, 0] }, VB, 30, { c: [0, 0], r: R })
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = []
    const circs: NonNullable<FSpec['circs']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['c']
    if (st >= 3) cf = ['eq']
    if (st >= 3.5) cf = ['a']
    if (st >= 8) cf = ['b']
    if (st >= 1) { circs.push({ c: 'O', r: R * s, id: 'circ' }); reg(1, 'circ') }
    if (st >= 2) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'D', b: 'A', id: 'da', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(2, 'ab', 'bc', 'cd', 'da', 'A', 'B', 'C', 'D')
    }
    if (st >= 3) { ticks.push({ a: 'A', b: 'B', n: 1, c: C.green }, { a: 'B', b: 'C', n: 1, c: C.green }, { a: 'C', b: 'D', n: 1, c: C.green }); reg(3, 'tAB', 'tBC', 'tCD') }
    if (st >= 5) { segs.push({ a: 'A', b: 'C', c: C.purple, w: 3, id: 'ac', d: 0 }); reg(5, 'ac') }
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'A', a: 'B', b: 'C', c: GOLD, r: 24, id: 'bac' }, { at: 'A', a: 'C', b: 'D', c: GOLD, r: 32, id: 'cad' })
    if (st >= 5.5) angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 24, label: 'α', id: 'bac' }, { at: 'A', a: 'C', b: 'D', c: C.blue, r: 32, label: 'α', id: 'cad' })
    if (st >= 6) angs.push({ at: 'C', a: 'B', b: 'A', c: C.blue, r: 24, label: 'α', id: 'bca' })
    if (st >= 9) { segs.push({ a: 'B', b: 'D', c: C.orange, w: 3, id: 'bd', d: 0 }); texts.push({ x: 8, y: 20, t: 'AC = BD = 6√7', c: C.purple, size: 14 }); reg(9, 'bd') }
    if (st >= 10) texts.push({ x: 8, y: 40, t: 'AD = 9', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 8) pale = ['tAB', 'tBC', 'tCD']
    const pad: string[] = []
    if (st >= 8) pad.push(P14_R, P14_AB)
    return { vb: VB, pts, circs, segs, angs, ticks, texts, names: { ...hid(pts, shown) }, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 8 && st < 8.2 ? [P14_R, P14_AB] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND14 = {
    text: '{{c|Четырёхугольник $ABCD$ вписан в окружность радиуса $R = 8$.}} {{eq|Известно, что $AB = BC = CD = 12$.}}\n{{a|а) Докажите, что прямые $BC$ и $AD$ параллельны.}}\n{{b|б) Найдите $AD$.}}',
    colors: { c: C.blue, eq: C.green, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND14D = { ...COND14, only: true }
const S14: Scene[] = [
    condDrawScene({
        text: COND14.text, colors: COND14.colors, init: T14(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            c: [
                { patch: T14(1), wait: 1800 },
                { patch: T14(2), wait: 3200 },
            ],
            eq: [
                { patch: T14(2), wait: 600 },
                { tapAsk: { prompt: 'Нажми три равные стороны: по 12', ids: ['ab', 'bc', 'cd'], patch: (f) => T14(f.length === 3 ? 3 : 2) } },
            ],
            a: [
                { patch: T14(3.5), wait: 1200 },
                { loop: [['bc', C.green], ['da', C.orange]].map(([id, c], i) => ({ patch: T14(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Равные углы', next: 'Вижу углы α', parts: [
            deck(T14(3.5, 3.5), [
                pause(500), upd(T14(5, 3.5)), pause(900),
                look('Равные хорды стягивают…', ['Равные дуги', 'Дуги вдвое больше', 'Дуги 90°', 'Параллельные дуги'], 'Хорда и дуга — пара'),
                look('Вписанные углы на равные дуги', ['Равны', 'Вдвое больше', 'Дополняют до 180°', 'Не связаны'], 'Половина дуги'),
                pause(400), upd(T14(5.4, 5)), pause(500),
                tap({ prompt: <>Нажми <Mk c={C.blue}>два равных угла</Mk> при A: на дуги BC и CD</>, answers: ['bac', 'cad'], ok: '∠BAC = ∠CAD = α', why: () => 'Нужны углы при A, опирающиеся на хорды BC и CD', patch: (f) => (f.length === 2 ? T14(5.5, 5.4) : T14(5.4, 5.4)) }),
            ], 420, COND14D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T14(5.5, 5.5), [
                pause(500),
                look('AB = BC. Треугольник ABC равнобедренный. ∠BCA =', ['∠BAC = α', '90°', '2α', 'α : 2'], 'Углы при основании AC', T14(6, 5.5)),
                look('∠BCA = ∠CAD. При прямых BC, AD и секущей AC они…', ['Накрест лежащие: BC ∥ AD', 'Соответственные', 'Смежные', 'Вертикальные'], 'AC — секущая'),
                pause(700), line(<><Mk c={C.green}>BC ∥ AD</Mk></>, 2600),
            ], 420, COND14D),
        ],
    },
    {
        title: 'Длина AD', next: 'AD = 9', parts: [
            deck(T14(6, 6), [
                pause(500), upd(T14(8, 6)), pause(900),
                look('Трапеция ABCD вписана в круг. Её диагонали…', ['Равны: AC = BD', 'Перпендикулярны', 'Делят друг друга пополам', 'Вдвое длиннее основания'], 'Вписанная — равнобедренная'),
                look('Хорда BC = 12 вписанного угла α: 12 = 2R sin α = 16 sin α. sin α =', ['3/4', '1/2', '√3/2', '3/8'], '12 : 16', T14(8.5, 8)),
                look('cos α = √(1 − 9/16) =', ['√7/4', '1/4', '3/5', '√3/4'], '7/16'),
                look('∠ABC = 180° − 2α. AC = 2R sin 2α = 16 · 2 · 3/4 · √7/4 =', ['6√7', '12', '8√7', '6'], '24√7 : 4', T14(9, 8.5)),
                line(<TrickCard>Вписанный четырёхугольник: <Gold>диагональ · диагональ = сумма произведений противоположных сторон</Gold></TrickCard>, 5600), pause(1000),
                look('Теорема Птолемея для вписанного четырёхугольника:', ['AC · BD = AB · CD + BC · AD', 'AC + BD = AB + CD', 'AC · BD = AB · BC', 'AC = BD'], 'Произведение диагоналей'),
                look('6√7 · 6√7 = 12 · 12 + 12 · AD. 252 = 144 + 12 · AD. AD =', ['9', '12', '21', '6'], '108 : 12', T14(10, 9)),
            ], 420, COND14D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равные хорды: равные дуги и равные вписанные углы', 'Вписанная трапеция равнобедренная: диагонали равны', 'Птолемей: диагонали 6 и 6 дают 36 = сумма двух произведений'] },
        ],
    },
    {
        title: 'Весь путь', next: 'AD = 9', parts: [
            deck(T14(3.5, 3.5), [
                upd(T14(5.5, 3.5)), line(<MathText>Равные хорды дают равные углы: ∠BAC = ∠CAD</MathText>), ack('Понял, углы α и α'),
                upd(T14(6, 5.5)), line(<MathText>∠BCA = ∠CAD накрест: BC ∥ AD</MathText>), ack('Понял, пункт а) доказан'),
                upd(T14(9, 6)), line(<MathText>sin α = 3/4, диагонали по 6√7</MathText>), ack('Понял, диагонали равны'),
                upd(T14(10, 9)), line(<MathText>Птолемей: 252 = 144 + 12 · AD, AD = 9</MathText>, 1500),
            ], 420, COND14D),
        ],
    },
]
export const P17_CYCLIC_PTOL: SceneLesson = {
    question: 'ЕГЭ 17: вписанный четырёхугольник и Птолемей',
    mascot: 'Вписанный четырёхугольник',
    last: 'Задача решена',
    scenes: S14,
    trials: [dessert('Вписанный четырёхугольник', ['Вписан в круг, как в расписание', 'Птолемей помог, нервы тоже', 'Равные хорды, ровный пульс', 'Диагонали равны, ответ тоже девять'])],
}

// ===== Задача 15. Чевианы AC₁ : C₁B = 8 : 3, BA₁ : A₁C = 1 : 2, AB₁ : B₁C = 1 : 3 =====
const T15 = (st: number): FSpec => {
    const B: P2 = [0, 0], Cc: P2 = [15, 0], A: P2 = [5 / 3, (8 * Math.sqrt(11)) / 3]
    const C1: P2 = [A[0] + (8 / 11) * (B[0] - A[0]), A[1] + (8 / 11) * (B[1] - A[1])]
    const A1: P2 = [5, 0], B1: P2 = [A[0] + (Cc[0] - A[0]) / 4, A[1] + (Cc[1] - A[1]) / 4]
    const D = ix(B, B1, Cc, C1), H: P2 = [5 / 3, 0]
    const { pts } = fit({ A, B, C: Cc, C1, A1, B1, D, H }, [360, 240], 28)
    const segs: NS = [{ a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'C', b: 'A', id: 'ca' }, { a: 'B', b: 'B1', c: C.blue, w: 3, id: 'bb1' }, { a: 'C', b: 'C1', c: C.orange, w: 3, id: 'cc1' }]
    const angs: NA = [], ticks: NT = [], texts: NX = []
    const names: NonNullable<FSpec['names']> = { ...hid(pts, ['A', 'B', 'C', 'C1', 'A1', 'B1', 'D']), C1: [-14, 10], B1: [10, -6] }
    if (st >= 1) segs.push({ a: 'A', b: 'D', c: C.purple, w: 4, id: 'ad' }, { a: 'A1', b: 'B1', c: C.green, w: 4, id: 'a1b1' }, { a: 'D', b: 'A1', c: C.green, w: 3, id: 'da1' })
    if (st >= 2) ticks.push({ a: 'A', b: 'B1', n: 2, c: C.green }, { a: 'D', b: 'A1', n: 2, c: C.green })
    if (st >= 3) { segs.push({ a: 'A', b: 'H', c: C.orange, w: 4, id: 'ah' }); names.H = [0, 14]; angs.push({ at: 'H', a: 'A', b: 'C', c: C.green, right: true, r: 10 }) }
    if (st >= 4) texts.push({ x: 150, y: 18, t: 'AC = 16, BC = 15', c: C.green, size: 14 })
    void pts
    return { vb: [360, 240], pts, segs, angs, ticks, texts, dots: [{ p: 'D' }], names }
}
const S15 = [
    condScene(15),
    buildScene(T15(0), [
        { say: "Рисуем треугольник ABC", segs: ["ab", "bc", "ca"], pts: ["A", "B", "C"] },
        { say: "Точки C1, A1, B1 на сторонах AB, BC и AC", pts: ["C1", "A1", "B1"], q: look("Отношения заданы по сторонам. Какая теорема связывает отрезки на сторонах?", ["Фалеса и подобие", "Пифагора", "Синусов", "Герона"], "Параллельные прямые отсекают пропорциональные отрезки") },
        { say: "Отрезки BB1 и CC1 пересекаются в точке D", segs: ["bb1", "cc1"], pts: ["D"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say' as const, text: 'Три точки на сторонах, две чевианы', keep: true },
            deck(T15(0), [
                tap({ prompt: <>Нажми <Mk c={C.blue}>BB₁</Mk> и <Mk c={C.orange}>CC₁</Mk></>, answers: ['bb1', 'cc1'], ok: 'Пересекаются в D', why: () => 'Нужны BB₁ и CC₁' }),
                ack('Понял, D = BB₁ ∩ CC₁'),
            ]),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            { t: 'say' as const, text: 'Пункт а: ADA₁B₁ — параллелограмм', keep: true },
            deck(T15(1), [
                look('Для параллелограмма хватит: DA₁ ∥ AB₁ и DA₁ = AB₁. Что найти сначала?', ['Отношение BD : DB₁', 'Площадь', 'Радиус', 'Угол A'], 'Из него подобие даст параллельность'),
                look('Менелай в треугольнике ABB₁ и прямой C₁C: (8/3) · (BD : DB₁) · (3/4) = 1. BD : DB₁ =', ['1/2', '2', '1/3', '3'], '1 : 2'),
                look('BD : DB₁ = 1 : 2 и BA₁ : A₁C = 1 : 2. Что с DA₁ и B₁C?', ['Параллельны (Фалес)', 'Равны', 'Перпендикулярны', 'Не связаны'], 'Одинаковое отношение от вершины B'),
                look('DA₁ : B₁C = BD : BB₁ = 1 : 3. При B₁C = 12 получаем DA₁ =', ['4', '12', '3', '6'], '12 : 3'),
                upd(T15(2)),
                tap({ prompt: <>Нажми <Mk c={C.green}>два равных</Mk> отрезка AB₁ и DA₁</>, answers: ['da1'], ok: 'AB₁ = 4 и DA₁ = 4, оба параллельны AC', why: () => 'Нужен отрезок DA₁' }),
                look('DA₁ ∥ AB₁ и DA₁ = AB₁. ADA₁B₁ —', ['Параллелограмм', 'Ромб', 'Трапеция', 'Квадрат'], 'Две стороны равны и параллельны'),
                ack('Понял, пункт а доказан'),
            ]),
        ],
    },
    {
        title: 'Радиус', next: 'Пункт б) готов', parts: [
            { t: 'say' as const, text: 'Пункт б: AD ⟂ BC, AC = 16, BC = 15', keep: true },
            deck(T15(3), [
                look('Продолжим AD до высоты AH. A₁B₁ ∥ AD, значит A₁B₁…', ['Тоже ⟂ BC, треугольник CA₁B₁ ~ CHA', 'Параллельна BC', 'Равна AC', 'Совпадает с AH'], 'Параллельные прямые'),
                look('CA₁ = 10, CB₁ = 12, CA = 16. CH = CA₁ · CA : CB₁ =', ['40/3', '10', '20', '8'], '160 : 12'),
                look('AH² = 256 − 1600/9. AH =', ['8√11/3', '16/3', '4√11', '8'], '704 : 9'),
                look('BH = 15 − 40/3 = 5/3. AB² = AH² + BH² = 704/9 + 25/9 = 81. AB =', ['9', '16', '15', '8'], 'Корень из 81'),
                upd(T15(4)),
                look('Стороны 9, 15, 16. S = ½ · BC · AH = ½ · 15 · 8√11/3 =', ['20√11', '60√11', '40√11', '10√11'], '60√11 : 3'),
                look('R = abc : (4S) = 9 · 15 · 16 : (80√11) =', ['27√11/11', '27/11', '9√11', '16'], '2160 : (80√11)'),
                ack('Понял, R = 27√11/11'),
            ]),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Менелай: произведение трёх отношений равно 1', 'Параллельность и равенство: параллелограмм', 'Радиус описанной: abc : (4S) — 9 · 15 · 16 : (4 · 20√11)'] },
        ],
    },
]
export const P17_CEVIANS: SceneLesson = {
    question: 'ЕГЭ 17: чевианы и параллелограмм',
    mascot: 'Чевианы',
    last: 'Задача решена',
    scenes: S15,
    trials: [
        trial('Параллелограмм', 'Две стороны четырёхугольника равны и параллельны. Он…', ['Параллелограмм', 'Ромб', 'Трапеция', 'Квадрат'], 'Параллелограмм', 'Признак'),
        trial('Фалес', 'На стороне угла отношения $1 : 2$ от вершины на двух линиях. Отрезок между точками…', ['Параллелен третьей стороне', 'Перпендикулярен', 'Равен', 'Вдвое длиннее'], 'Параллелен третьей стороне', 'Обратная теорема Фалеса'),
        trial('Подобие', 'Коэффициент $\\tfrac{1}{3}$, сторона $12$. Сходственная?', ['$4$', '$36$', '$3$', '$6$'], '$4$', '12 : 3'),
        trial('Радиус', 'Стороны $13, 14, 15$, площадь $84$. Радиус описанной?', ['$8{,}125$', '$7$', '$6{,}5$', '$4$'], '$8{,}125$', '13 · 14 · 15 : 336'),
        trial('Пифагор', 'Гипотенуза $16$, катет $\\tfrac{40}{3}$. Второй катет в квадрате?', ['$\\tfrac{704}{9}$', '$\\tfrac{1856}{9}$', '$16$', '$256$'], '$\\tfrac{704}{9}$', '256 − 1600/9'),
        trial('Площадь', 'Сторона $15$, высота к ней $\\tfrac{8\\sqrt{11}}{3}$. Площадь?', ['$20\\sqrt{11}$', '$40\\sqrt{11}$', '$60$', '$15\\sqrt{11}$'], '$20\\sqrt{11}$', '15 · h : 2'),
        dessert('Чевианы', ['Отрезки пересеклись, мысли тоже', 'Менелай помог, мама гордится', 'Параллелограмм сложился сам', 'Радиус найден, пятёрка на подходе']),
    ],
}
