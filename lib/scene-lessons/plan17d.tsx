'use client'

// ЕГЭ 17 планиметрия, часть 4: трапеция с серединой стороны и параллельным отрезком, прямоугольный треугольник с биссектрисами, треугольник с равными AB = BD.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, deck, dessert, Gold, GOLD, line, Mk, pause, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, fpoint, hid, ix, look } from './plan17kit'
import type { SceneLesson } from './types'

type NS = NonNullable<FSpec['segs']>
type NA = NonNullable<FSpec['angs']>
type NT = NonNullable<FSpec['ticks']>
type NX = NonNullable<FSpec['texts']>

// ===== Задача 10. Трапеция, E — середина CD, CK ∥ AE; S(BCK) = 9/100 S(ABCD) =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 трапеция; 2 точка E и равные CE, DE; 3 отрезок AE; 3.5 точка K и отрезок CK; 4 BE и точка O;
// 4.5 цель а); 4.9 продолжение AE и BC до N; 5 EN фиолетовый; 6 AE = EN, CE = ED; 7 CO = KO; пункт б: 8 цель; 8.5 коэффициент 3/10; 9 ответ 3 : 7.
const P10_S = '$S_{BCK}=0{,}09\\,S_{ABCD}$'
const T10 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [0, 0], D: P2 = [7, 0], B: P2 = [1.5, 3.5], Cc: P2 = [4.5, 3.5], E: P2 = [5.75, 1.75], K: P2 = [1.05, 2.45], N: P2 = [11.5, 3.5]
    const O = ix(Cc, K, B, E)
    const VB: [number, number] = [360, 200]
    const { pts } = fit({ A, B, C: Cc, D, E, K, O, N }, VB, 24)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['e']
    if (st >= 3) cf = ['k']
    if (st >= 4) cf = ['o']
    if (st >= 4.5) cf = ['a']
    if (st >= 8) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'C', b: 'D', id: 'cd', d: 1 }, { a: 'A', b: 'D', id: 'ad', d: 1.5 })
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 2) { dots.push({ p: 'E' }); shown.push('E'); ticks.push({ a: 'C', b: 'E', n: 2, c: C.green }, { a: 'E', b: 'D', n: 2, c: C.green }); reg(2, 'E', 'tCE', 'tED') }
    const par = st >= 3.5
    if (st >= 3) { segs.push({ a: 'A', b: 'E', id: 'ae', c: C.purple, w: 4, d: 0 }); reg(3, 'ae') }
    if (st >= 3.5 && st < 4) { segs.push({ a: 'C', b: 'K', id: 'ck', c: C.orange, w: 4, d: 0 }); dots.push({ p: 'K' }); shown.push('K'); reg(3.5, 'ck', 'K') }
    if (par && st >= 4) {
        dots.push({ p: 'K' }); shown.push('K')
        segs.push({ a: 'C', b: 'O', id: 'co', c: C.orange, w: 4, d: 0 }, { a: 'O', b: 'K', id: 'ko', c: C.orange, w: 4, d: 0 }, { a: 'B', b: 'E', id: 'be', c: C.blue, w: 4, d: 0 })
        dots.push({ p: 'O' }); shown.push('O'); reg(4, 'co', 'ko', 'be', 'O', 'K')
    }
    if (st >= 4.9) {
        const g = st >= 5
        segs.push({ a: 'E', b: 'N', id: 'en', d: 0, c: g ? C.purple : undefined, w: g ? 4 : undefined }, { a: 'C', b: 'N', id: 'cn', d: 0.5 }); dots.push({ p: 'N' }); shown.push('N'); reg(4.9, 'en', 'cn', 'N')
    }
    if (st >= 6) { ticks.push({ a: 'A', b: 'E', n: 1, c: C.green }, { a: 'E', b: 'N', n: 1, c: C.green }); reg(6, 'tAE', 'tEN') }
    if (st >= 7) { ticks.push({ a: 'C', b: 'O', n: 3, c: C.green }, { a: 'O', b: 'K', n: 3, c: C.green }); reg(7, 'tCO', 'tOK') }
    if (st >= 8.5 && st < 9) texts.push({ x: 70, y: 16, t: 'k = 3/10', c: C.green, size: 16 })
    if (st >= 9) texts.push({ x: 70, y: 16, t: 'BC : AD = 3 : 7', c: C.green, size: 16 })
    let pale: string[] | undefined
    if (st >= 4.9 && st < 8) pale = ['cd', 'ad', 'D']
    if (st >= 8) pale = ['cd', 'ad', 'D', 'ae', 'be', 'E', 'O', 'tAE', 'tEN', 'tCE', 'tED', 'tCO', 'tOK']
    const pad: string[] = []
    if (st >= 8) pad.push(P10_S)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), N: shown.includes('N') ? [8, -4] : null }
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 8 && st < 8.2 ? [P10_S] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND10 = {
    text: '{{e|Точка $E$ — середина боковой стороны $CD$ трапеции $ABCD$.}} {{k|На стороне $AB$ взяли точку $K$ так, что прямые $CK$ и $AE$ параллельны.}} {{o|Отрезки $CK$ и $BE$ пересекаются в точке $O$.}}\n{{a|а) Докажите, что $CO = KO$.}}\n{{b|б) Найдите отношение оснований трапеции $BC$ и $AD$, если площадь треугольника $BCK$ составляет $\\tfrac{9}{100}$ площади трапеции $ABCD$.}}',
    colors: { e: C.green, k: C.orange, o: C.blue, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND10D = { ...COND10, only: true }
const S10: Scene[] = [
    condDrawScene({
        text: COND10.text, colors: COND10.colors, init: T10(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            e: [
                { patch: T10(1), wait: 3800 },
                { ask: { round: askRound('E — середина стороны CD. Отрезки CE и DE —', ['Равны', 'CE вдвое больше', 'DE вдвое больше', 'Перпендикулярны'], 'Середина делит пополам'), onCorrect: T10(2) } },
            ],
            k: [
                { patch: T10(3), wait: 1200 },
                { patch: T10(3.5), wait: 1200 },
                { tapAsk: { prompt: 'Нажми на две параллельные линии: AE и CK', ids: ['ae', 'ck'], patch: (f) => T10(3.5) } },
            ],
            o: [{ patch: T10(4), wait: 1500 }],
            a: [
                { patch: T10(4.5), wait: 1200 },
                { loop: [1, 2].map((n) => ({ patch: T10(4.5, 0, { bounce: { id: n === 1 ? 'co' : 'ko', c: C.green, n } }), wait: 2000 })) },
            ],
        },
    }),
    {
        title: 'Достройка', next: 'Вижу равные треугольники', parts: [
            deck(T10(4.5, 4.5), [
                pause(500), upd(T10(4.9, 4.5)), pause(900),
                line(<TrickCard>E — середина стороны. Продолжим AE до BC: получатся <Gold>два равных треугольника</Gold></TrickCard>, 5200), pause(1000),
                tap({ prompt: <>Нажми на <Mk c={C.purple}>продолжение</Mk> AE до точки N</>, answers: ['en'], ok: 'AE продолжили до N', why: () => 'Нужно продолжение за точку E', patch: (f) => (f.length ? T10(5, 4.9) : T10(4.9, 4.9)) }),
                pause(600),
                look('Треугольники CEN и DEA: CE = DE, углы при E вертикальные, ∠ECN =\n= \n= ∠EDA (накрест).\nОни…', ['Равны', 'Только подобны', 'Прямоугольные', 'Равнобедренные'], 'Сторона и два угла', T10(6, 5)),
            ], 420, COND10D),
        ],
    },
    {
        title: 'CO = KO', next: 'Пункт а) готов', parts: [
            deck(T10(6, 6), [
                pause(500),
                look('В треугольнике ABN отрезок BE соединяет вершину с серединой стороны.\nЭто…', ['Медиана', 'Высота', 'Биссектриса', 'Средняя линия'], 'К середине AN'),
                look('CK ∥ AN.\nКакие треугольники подобны?', ['BKC и BAN', 'BCE и ADE', 'CKO и ENO', 'ABC и ABN'], 'Общий угол B'),
                look('Медиана BE пересекает CK в O.\nВ подобных треугольниках медиана соответствует медиане.\nO —', ['Середина CK', 'Точка 1 : 2 на CK', 'Вершина', 'Конец CK'], 'Середина AN соответствует середине CK', T10(7, 6)),
                pause(900), line(<><Mk c={C.green}>CO = KO</Mk></>, 2600),
            ], 420, COND10D),
        ],
    },
    {
        title: 'Отношение', next: 'BC : AD = 3 : 7', parts: [
            deck(T10(7, 7), [
                pause(500), upd(T10(8, 7)), pause(900),
                look('Треугольники AED и CEN равны.\nПлощадь ABCD и площадь ABN?', ['Равны', 'ABN вдвое больше', 'ABN меньше', 'Не связаны'], 'Отрезали и приклеили то же самое'),
                look('BKC ~ BAN (коэффициент k).\nПлощади относятся как…', ['k²', 'k', 'k³', '2k'], 'Квадрат коэффициента'),
                look('k² = 9/100. k =', ['3/10', '9/10', '3/100', '1/10'], 'Корень', T10(8.5, 8)),
                look('k = BC : BN.\nBN = BC + CN, а CN =\n= AD.\nУравнение?', ['BC : (BC + AD) = 3/10', 'BC : AD = 3/10', 'BC · AD = 3', 'BC + AD = 10'], 'CN = AD из равных треугольников'),
                look('10 · BC = 3 · BC + 3 · AD.\nТогда BC : AD =', ['3 : 7', '7 : 3', '3 : 10', '10 : 3'], '7 BC = 3 AD', T10(9, 8.5)),
            ], 420, COND10D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Середина стороны: достраиваем до равных треугольников', 'Медиана в подобных треугольниках идёт в середину', 'Коэффициент 3 : 10, площади 9 : 100'] },
        ],
    },
    {
        title: 'Весь путь', next: 'BC : AD = 3 : 7', parts: [
            deck(T10(4.5, 4.5), [
                upd(T10(6, 4.5)), line(<MathText>Продолжили AE до N: треугольники равны, AE = EN</MathText>), ack('Понял, E — середина AN'),
                upd(T10(7, 6)), line(<MathText>Подобные BKC и BAN: медиана BE идёт в середину CK</MathText>), ack('Понял, CO = KO'),
                upd(T10(8.5, 7)), line(<MathText>Площади 9 : 100, значит k = 3/10</MathText>), ack('Понял, k = 3/10'),
                upd(T10(9, 8.5)), line(<MathText>BC : (BC + AD) = 3/10, BC : AD = 3 : 7</MathText>, 1500),
            ], 420, COND10D),
        ],
    },
]
export const P17_TRAP_MID: SceneLesson = {
    question: 'ЕГЭ 17: трапеция и середина боковой стороны',
    mascot: 'Середина стороны',
    last: 'Задача решена',
    scenes: S10,
    trials: [dessert('Середина стороны', ['Достроил, и всё сошлось', 'E посередине, я тоже по центру', 'Параллельно живу, подобно мечтаю', 'Медиана в голове, медаль в руках'])],
}

// ===== Задача 11. Прямоугольный треугольник, CM = BC, CN = AC, биссектрисы CP и CQ =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник ACB; 1.5 точки M, N; 2 равные катеты; 2.5 отрезок NM; 3 биссектрисы CP, CQ;
// 3.5 цель а); 5 бледное лишнее; 5.5 углы по 45°; 6 прямой угол PCQ; пункт б: 7 числа; 7.2 CP = CQ; 7.5 PQ; 7.8 точка L; 8 ответ.
const P11_BC = '$BC=3$', P11_AC = '$AC=5$'
const T11 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const Cc: P2 = [0, 0], A: P2 = [0, 5], B: P2 = [3, 0], N: P2 = [-5, 0], M: P2 = [0, 3], P: P2 = [1.875, 1.875], Q: P2 = [-1.875, 1.875], L: P2 = [0, 1.875]
    const VB: [number, number] = [360, 230]
    const { pts } = fit({ C: Cc, A, B, N, M, P, Q, L }, VB, 28)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 2) cf = ['eq']
    if (st >= 3) cf = ['bis']
    if (st >= 3.5) cf = ['a']
    if (st >= 7) cf = ['b']
    if (st >= 1) {
        segs.push({ a: 'A', b: 'C', id: 'ac', d: 0 }, { a: 'C', b: 'B', id: 'cb', d: 0.5 }, { a: 'A', b: 'B', id: 'ab', d: 1 })
        angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 12, id: 'rc' }); shown.push('A', 'B', 'C'); reg(1, 'ac', 'cb', 'ab', 'rc', 'A', 'B', 'C')
    }
    if (st >= 1.5) { segs.push({ a: 'C', b: 'N', id: 'cn', d: 0 }); dots.push({ p: 'M' }, { p: 'N' }); shown.push('M', 'N'); reg(1.5, 'cn', 'M', 'N') }
    if (st >= 2) { ticks.push({ a: 'C', b: 'M', n: 1, c: C.green }, { a: 'C', b: 'B', n: 1, c: C.green }, { a: 'C', b: 'N', n: 2, c: C.green }, { a: 'C', b: 'A', n: 2, c: C.green }); reg(2, 'tCM', 'tCB', 'tCN', 'tCA') }
    if (st >= 2.5) { segs.push({ a: 'N', b: 'M', c: C.blue, w: 3, id: 'nm', d: 0 }); reg(2.5, 'nm') }
    if (st >= 3) { segs.push({ a: 'C', b: 'P', c: C.purple, w: 4, id: 'cp', d: 0 }, { a: 'C', b: 'Q', c: C.orange, w: 4, id: 'cq', d: 0.5 }); dots.push({ p: 'P' }, { p: 'Q' }); shown.push('P', 'Q'); reg(3, 'cp', 'cq', 'P', 'Q') }
    if (st >= 3.5 && st < 5.5) { angs.push({ at: 'C', a: 'P', b: 'Q', c: GOLD, r: 22, id: 'gpq' }); reg(3.5, 'gpq') }
    if (st >= 5.5) angs.push({ at: 'C', a: 'A', b: 'P', c: C.purple, r: 30, label: '45°', id: 'ap' }, { at: 'C', a: 'A', b: 'Q', c: C.orange, r: 38, label: '45°', id: 'aq' })
    if (st >= 6) angs.push({ at: 'C', a: 'P', b: 'Q', c: C.green, right: true, r: 20, id: 'rpq' })
    if (st >= 7.5) { segs.push({ a: 'P', b: 'Q', c: C.green, w: 4, id: 'pq', d: 0 }); reg(7.5, 'pq') }
    if (st >= 7.8) { dots.push({ p: 'L' }); shown.push('L'); segs.push({ a: 'P', b: 'L', c: C.teal, w: 4, id: 'pl', d: 0 }); reg(7.8, 'L', 'pl') }
    if (st >= 8) texts.push({ x: pts.C[0] + 70, y: pts.C[1] + 34, t: 'PQ = 15/4', c: C.green, size: 15 })
    let pale: string[] | undefined
    if (st >= 5 && st < 7) pale = ['ab', 'cb', 'B', 'M', 'nm', 'tCM', 'tCB', 'tCN', 'tCA']
    if (st >= 7) pale = ['nm', 'M', 'N', 'cn', 'tCM', 'tCB', 'tCN', 'tCA']
    const pad: string[] = []
    if (st >= 7) pad.push(P11_BC, P11_AC)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), L: shown.includes('L') ? [4, 14] : null }
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 7 && st < 7.2 ? [P11_BC, P11_AC] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND11 = {
    text: '{{t|В прямоугольном треугольнике $ABC$ точка $M$ лежит на катете $AC$, а точка $N$ лежит на продолжении катета $BC$ за точку $C$,}} {{eq|причём $CM = BC$ и $CN = AC$.}} {{bis|Отрезки $CP$ и $CQ$ — биссектрисы треугольников $ACB$ и $NCM$ соответственно.}}\n{{a|а) Докажите, что $CP$ и $CQ$ перпендикулярны.}}\n{{b|б) Найдите $PQ$, если $BC = 3$, а $AC = 5$.}}',
    colors: { t: C.blue, eq: C.green, bis: C.purple, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND11D = { ...COND11, only: true }
const S11: Scene[] = [
    condDrawScene({
        text: COND11.text, colors: COND11.colors, init: T11(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T11(1), wait: 3200 },
                { patch: T11(1.5), wait: 1000 },
                { tapAsk: { prompt: 'Нажми на продолжение катета BC', ids: ['cn'], patch: (f) => T11(f.length ? 1.6 : 1.5) } },
            ],
            eq: [
                { patch: T11(2), wait: 1800 },
                { ask: { round: askRound('CM = BC и CN = AC. Треугольники ABC и NCM', ['Равны по двум катетам', 'Подобны, но не равны', 'Равнобедренные', 'Ничего общего'], 'Прямые углы и два равных катета'), onCorrect: T11(2.5) } },
            ],
            bis: [{ patch: T11(3), wait: 1800 }],
            a: [
                { patch: T11(3.5), wait: 1200 },
                { loop: [['cp', C.purple], ['cq', C.orange]].map(([id, c], i) => ({ patch: T11(3.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Прямой угол PCQ', next: 'Пункт а) готов', parts: [
            deck(T11(3.5, 3.5), [
                pause(500), upd(T11(5, 3.5)), pause(900),
                look('ACB = NCM по двум катетам.\nИх биссектрисы CP и CQ…', ['Равны', 'Параллельны', 'Перпендикулярны', 'Не связаны'], 'В равных треугольниках всё равно'),
                look('Прямой угол делится биссектрисой на…', ['45° и 45°', '30° и 60°', '90° и 0°', '40° и 50°'], 'Пополам', T11(5.5, 5)),
                look('Угол PCQ = ∠PCA + ∠ACQ =\n= ', ['90°', '45°', '135°', '180°'], '45° + 45°', T11(6, 5.5)),
                pause(700), line(<><Mk c={C.green}>CP ⟂ CQ</Mk></>, 2600),
            ], 420, COND11D),
        ],
    },
    {
        title: 'Длина PQ', next: 'PQ = 15/4', parts: [
            deck(T11(6, 6), [
                pause(500), upd(T11(7, 6)), pause(900),
                look('CP = CQ и угол PCQ =\n= 90°.\nТреугольник PCQ —', ['Равнобедренный прямоугольный', 'Равносторонний', 'Тупой', 'Разносторонний'], 'Две равные стороны, прямой угол', T11(7.5, 7)),
                look('AC — биссектриса угла PCQ и лежит между равными CP и CQ.\nPQ и AC…', ['Перпендикулярны, значит PQ ∥ BC', 'Параллельны', 'Равны', 'Не связаны'], 'Биссектриса в равнобедренном', T11(7.8, 7.5)),
                look('Биссектриса CP делит AB в отношении катетов.\nAP : PB =', ['5 : 3', '3 : 5', '1 : 1', '5 : 8'], 'AC : CB'),
                look('PL ∥ BC.\nТреугольники ALP и ACB подобны.\nPL : BC = AP : AB =', ['5 : 8', '3 : 8', '5 : 3', '1 : 2'], 'AP — 5 частей из 8'),
                look('PL = 3 · 5/8 =', ['15/8', '3/8', '5/8', '3'], '15 : 8'),
                look('PQ = 2 · PL =', ['15/4', '15/8', '3', '5/2'], 'L — середина PQ', T11(8, 7.8)),
            ], 420, COND11D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Прямой угол пополам: 45° и 45°', 'Биссектриса делит сторону как соседние стороны: 5 : 3', 'Параллель к катету: отношение 5 к 8'] },
        ],
    },
    {
        title: 'Весь путь', next: 'PQ = 15/4', parts: [
            deck(T11(3.5, 3.5), [
                upd(T11(5.5, 3.5)), line(<MathText>Биссектрисы делят прямые углы пополам: 45° и 45°</MathText>), ack('Понял, углы по 45°'),
                upd(T11(6, 5.5)), line(<MathText>45° + 45° = 90°: CP ⟂ CQ</MathText>), ack('Понял, пункт а) доказан'),
                upd(T11(7.8, 6)), line(<MathText>PQ ∥ BC, AP : AB = 5 : 8, PL = 15/8</MathText>), ack('Понял, PL = 15/8'),
                upd(T11(8, 7.8)), line(<MathText>PQ = 2 · PL = 15/4</MathText>, 1500),
            ], 420, COND11D),
        ],
    },
]
export const P17_RIGHT_BIS: SceneLesson = {
    question: 'ЕГЭ 17: две биссектрисы прямых углов',
    mascot: 'Две биссектрисы',
    last: 'Задача решена',
    scenes: S11,
    trials: [dessert('Две биссектрисы', ['45 плюс 45 — и я не в стрессе', 'Перпендикулярны, как мои планы на вечер', 'Равные треугольники, равные эмоции', 'PQ найден, пятёрка рядом'])],
}

// ===== Задача 12. AB = BD, биссектриса BF, CK ⟂ AD, BD : DC = 5 : 2 =====
// Оформление как у уроков 632, 627, 628. Стадии (st): 1 треугольник; 1.5 точка D; 2 AB = BD; 3 прямая AD; 3.5 биссектриса BF, точки F и E; 3.9 продолжение до K;
// 4 перпендикуляр CK; 4.5 цель а); 5 бледное; 5.4 угол при E; 5.5 BE ⟂ AD, AE = ED; 6 BE ∥ CK; пункт б: 8 цель, 5x и 2x; 8.5 AE = ED = 5y; 9 EF и KC; 9.5 ответ.
const P12_R = '$BD:DC=5:2$'
const T12 = (st: number, base = 0, ex: { bounce?: FSpec['bounce'] } = {}): FSpec => {
    const th = (70 * Math.PI) / 180
    const B: P2 = [0, 0], D: P2 = [5, 0], Cc: P2 = [7, 0], A: P2 = [5 * Math.cos(th), 5 * Math.sin(th)]
    const E: P2 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], F = ix(B, E, A, Cc), K = fpoint(Cc, A, D)
    const VB: [number, number] = [360, 230]
    const { pts } = fit({ A, B, C: Cc, D, E, F, K }, VB, 28)
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    const segs: NS = [], angs: NA = [], ticks: NT = [], texts: NX = [], dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    let cf: string[] = []
    if (st >= 1) cf = ['t']
    if (st >= 3) cf = ['bis']
    if (st >= 3.9) cf = ['k']
    if (st >= 4.5) cf = ['a']
    if (st >= 8) cf = ['b']
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    if (st >= 1) {
        segs.push({ a: 'A', b: 'B', id: 'ab', d: 0 }, { a: 'B', b: 'C', id: 'bc', d: 0.5 }, { a: 'A', b: 'C', id: 'ac', d: 1 }); shown.push('A', 'B', 'C'); reg(1, 'ab', 'bc', 'ac', 'A', 'B', 'C')
    }
    if (st >= 1.5) { dots.push({ p: 'D' }); shown.push('D'); reg(1.5, 'D') }
    if (st >= 2) { ticks.push({ a: 'A', b: 'B', n: 1, c: C.green }, { a: 'B', b: 'D', n: 1, c: C.green }); reg(2, 'tAB', 'tBD') }
    if (st >= 3) { segs.push({ a: 'A', b: 'D', id: 'ad', c: C.purple, w: 4, d: 0 }); reg(3, 'ad') }
    if (st >= 3.5) { segs.push({ a: 'B', b: 'F', id: 'bf', c: C.blue, w: 4, d: 0 }); dots.push({ p: 'E' }, { p: 'F' }); shown.push('E', 'F'); reg(3.5, 'bf', 'E', 'F') }
    if (st >= 3.9) { segs.push({ a: 'D', b: 'K', id: 'dk', d: 0, c: st >= 4 ? C.purple : undefined, w: st >= 4 ? 4 : undefined }); dots.push({ p: 'K' }); shown.push('K'); reg(3.9, 'dk', 'K') }
    if (st >= 4) { segs.push({ a: 'C', b: 'K', id: 'ck', c: C.orange, w: 4, d: 0 }); angs.push({ at: 'K', a: 'C', b: 'D', c: C.green, right: true, r: 11, id: 'rK' }); reg(4, 'ck', 'rK') }
    if (st >= 5.4 && st < 5.5) angs.push({ at: 'E', a: 'B', b: 'D', c: GOLD, right: true, r: 11, id: 'rE' })
    if (st >= 5.5) { ticks.push({ a: 'A', b: 'E', n: 2, c: C.green }, { a: 'E', b: 'D', n: 2, c: C.green }); angs.push({ at: 'E', a: 'B', b: 'D', c: C.green, right: true, r: 11, id: 'rE' }); reg(5.5, 'tAE', 'tED', 'rE') }
    if (st >= 8) { const [x, y] = lab(pts.B, pts.D, 0.5, -14); texts.push({ x, y, t: '5x', c: C.green, size: 15 }); const [x2, y2] = lab(pts.D, pts.C, 0.5, -14); texts.push({ x: x2, y: y2, t: '2x', c: C.orange, size: 15 }) }
    if (st >= 8.5) { const [x, y] = lab(pts.A, pts.E, 0.5, 14); texts.push({ x, y, t: '5y', c: C.green, size: 14 }); const [x2, y2] = lab(pts.D, pts.K, 0.5, 14); texts.push({ x: x2, y: y2, t: '2y', c: C.orange, size: 14 }) }
    if (st >= 9.5) texts.push({ x: 120, y: 16, t: 'S(ABE) : S(CDEF) = 30 : 19', c: C.green, size: 15 })
    let pale: string[] | undefined
    if (st >= 5 && st < 6) pale = ['ac', 'C', 'F', 'ck', 'dk', 'K', 'rK']
    if (st >= 6 && st < 8) pale = ['ab', 'ac', 'F', 'tAB', 'tBD']
    if (st >= 8) pale = ['ab', 'tAB', 'tBD', 'tAE', 'tED']
    const pad: string[] = []
    if (st >= 8) pad.push(P12_R)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown) }
    return { vb: VB, pts, segs, angs, ticks, texts, dots, names, cf, still, pale, pad: pad.length ? pad : undefined, padHot: st >= 8 && st < 8.2 ? [P12_R] : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND12 = {
    text: '{{t|На стороне $BC$ треугольника $ABC$ отмечена точка $D$ так, что $AB = BD$.}} {{bis|Биссектриса $BF$ треугольника $ABC$ пересекает прямую $AD$ в точке $E$.}} {{k|Из точки $C$ на прямую $AD$ опущен перпендикуляр $CK$.}}\n{{a|а) Докажите, что $AB : BC = AE : EK$.}}\n{{b|б) Найдите отношение площади треугольника $ABE$ к площади четырёхугольника $CDEF$, если $BD : DC = 5 : 2$.}}',
    colors: { t: C.green, bis: C.blue, k: C.orange, a: GOLD, b: C.teal } as Record<string, string>,
}
const COND12D = { ...COND12, only: true }
const S12: Scene[] = [
    condDrawScene({
        text: COND12.text, colors: COND12.colors, init: T12(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            t: [
                { patch: T12(1), wait: 3200 },
                { patch: T12(1.5), wait: 900 },
                { ask: { round: askRound('AB = BD. Какой треугольник ABD?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Две стороны равны'), onCorrect: T12(2) } },
            ],
            bis: [
                { patch: T12(3), wait: 1400 },
                { patch: T12(3.5), wait: 1500 },
            ],
            k: [
                { patch: T12(3.9), wait: 1100 },
                { tapAsk: { prompt: 'Нажми на продолжение AD до точки K', ids: ['dk'], patch: (f) => T12(f.length ? 4 : 3.9) } },
            ],
            a: [
                { patch: T12(4.5), wait: 1200 },
                { loop: [['ad', C.purple], ['ck', C.orange]].map(([id, c], i) => ({ patch: T12(4.5, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: i ? 2200 : 900 })) },
            ],
        },
    }),
    {
        title: 'Высота и параллель', next: 'Вижу BE ∥ CK', parts: [
            deck(T12(4.5, 4.5), [
                pause(500), upd(T12(5, 4.5)), pause(900),
                line(<TrickCard>В равнобедренном треугольнике биссектриса — это ещё и <Gold>высота и медиана</Gold></TrickCard>, 5200), pause(1000),
                upd(T12(5.4, 5)), pause(500),
                tap({ prompt: <>Нажми на <Mk c={C.green}>прямой угол</Mk> при E</>, answers: ['rE'], ok: 'BE ⟂ AD и AE = ED', why: () => 'Угол между BE и AD', patch: (f) => (f.length ? T12(5.5, 5.4) : T12(5.4, 5.4)) }),
                pause(600),
                look('BE ⟂ AD и CK ⟂ AD.\nЗначит BE и CK…', ['Параллельны', 'Перпендикулярны', 'Равны', 'Совпадают'], 'Оба перпендикулярны одной прямой', T12(6, 5.5)),
            ], 420, COND12D),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            deck(T12(6, 6), [
                pause(500),
                look('Подобны ли треугольники BED и CKD?', ['Да: прямые углы и вертикальные при D', 'Нет', 'Только равны', 'Только при AB = BC'], 'Два угла'),
                look('Из подобия BD : DC = ED : DK.\nТогда ED : (ED + DK) =', ['BD : (BD + DC)', 'BD : DC', 'DC : BD', '1 : 2'], 'Прибавляем 1 к обеим частям'),
                look('AB = BD и AE = ED.\nAB : BC = BD : (BD + DC), AE : EK =\n= \n= ', ['ED : (ED + DK) — то же самое', 'другое число', 'DK : ED', '1 : 1'], 'AK = AE + EK, ED = AE'),
                pause(700), line(<><Mk c={C.green}>AB : BC = AE : EK</Mk></>, 2600),
            ], 420, COND12D),
        ],
    },
    {
        title: 'Площади', next: 'Отношение 30 : 19', parts: [
            deck(T12(6, 6), [
                pause(500), upd(T12(8, 6)), pause(900),
                look('Пусть BD = 5x, DC =\n= 2x.\nBED ~ CKD с коэффициентом…', ['5 : 2', '2 : 5', '5 : 7', '1 : 1'], 'BD : DC', T12(8.5, 8)),
                look('AE = ED = 5y, DK = 2y, BE = 5z, KC =\n= \n= 2z.\nAK = AE + ED + DK =', ['12y', '7y', '10y', '5y'], '5y + 5y + 2y'),
                look('EF ∥ KC (оба ⟂ AK).\nТреугольник AEF подобен AKC.\nEF : KC = AE : AK =', ['5 : 12', '5 : 7', '12 : 5', '2 : 5'], '5y : 12y'),
                look('EF = 2z · 5/12 =', ['5z/6', '5z/2', '2z/5', 'z'], '10z : 12'),
                look('S(ABE) = ½ · AE · BE = ½ · 5y · 5z =\n= \n= ', ['25yz/2', '5yz', '25yz', '10yz'], 'Половина произведения'),
                look('S(AKC) = ½ · 12y · 2z =\n= \n= 12yz.\nS(AEF) = 25yz/12, S(CDK) =\n= \n= 2yz.\nЧетырёхугольник CDEF =', ['12yz − 25yz/12 − 2yz = 95yz/12', '12yz − 2yz', '25yz/12 + 2yz', '12yz'], 'Из большого треугольника вычитаем два'),
                look('S(ABE) : S(CDEF) = (25/2) : (95/12) =\n= \n= ', ['30 : 19', '19 : 30', '5 : 3', '2 : 1'], '150 : 95', T12(9.5, 8.5)),
            ], 420, COND12D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равнобедренный треугольник: биссектриса и высота совпадают', 'Две перпендикуляра к одной прямой параллельны', 'Площадь части: из целого вычитаем куски'] },
        ],
    },
    {
        title: 'Весь путь', next: 'Отношение 30 : 19', parts: [
            deck(T12(4.5, 4.5), [
                upd(T12(5.5, 4.5)), line(<MathText>Равнобедренный ABD: BE — высота и медиана</MathText>), ack('Понял, BE ⟂ AD'),
                upd(T12(6, 5.5)), line(<MathText>BE ∥ CK, подобие даёт AB : BC = AE : EK</MathText>), ack('Понял, пункт а) доказан'),
                upd(T12(8.5, 6)), line(<MathText>BD = 5x, DC = 2x, AE = ED = 5y, DK = 2y</MathText>), ack('Понял, 5 и 2'),
                upd(T12(9.5, 8.5)), line(<MathText>Из площадей: 25/2 : 95/12 = 30 : 19</MathText>, 1500),
            ], 420, COND12D),
        ],
    },
]
export const P17_ISOS_AREAS: SceneLesson = {
    question: 'ЕГЭ 17: равнобедренный треугольник и площади',
    mascot: 'Равнобедренный и площади',
    last: 'Задача решена',
    scenes: S12,
    trials: [dessert('Площади и перпендикуляры', ['Всё перпендикулярно, и я тоже', 'Равнобедренный день, ровное настроение', 'Подобие найдено, баллы подобны мечте', 'Вычел лишнее, осталась пятёрка'])],
}
