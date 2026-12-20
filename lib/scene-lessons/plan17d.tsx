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
                { tapAsk: { prompt: 'Нажми две параллельные линии: AE и CK', ids: ['ae', 'ck'], patch: (f) => T10(3.5) } },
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
                look('Треугольники CEN и DEA: CE = DE, углы при E вертикальные, ∠ECN = ∠EDA (накрест). Они…', ['Равны', 'Только подобны', 'Прямоугольные', 'Равнобедренные'], 'Сторона и два угла', T10(6, 5)),
            ], 420, COND10D),
        ],
    },
    {
        title: 'CO = KO', next: 'Пункт а) готов', parts: [
            deck(T10(6, 6), [
                pause(500),
                look('В треугольнике ABN отрезок BE соединяет вершину с серединой стороны. Это…', ['Медиана', 'Высота', 'Биссектриса', 'Средняя линия'], 'К середине AN'),
                look('CK ∥ AN. Какие треугольники подобны?', ['BKC и BAN', 'BCE и ADE', 'CKO и ENO', 'ABC и ABN'], 'Общий угол B'),
                look('Медиана BE пересекает CK в O. В подобных треугольниках медиана соответствует медиане. O —', ['Середина CK', 'Точка 1 : 2 на CK', 'Вершина', 'Конец CK'], 'Середина AN соответствует середине CK', T10(7, 6)),
                pause(900), line(<><Mk c={C.green}>CO = KO</Mk></>, 2600),
            ], 420, COND10D),
        ],
    },
    {
        title: 'Отношение', next: 'BC : AD = 3 : 7', parts: [
            deck(T10(7, 7), [
                pause(500), upd(T10(8, 7)), pause(900),
                look('Треугольники AED и CEN равны. Площадь ABCD и площадь ABN?', ['Равны', 'ABN вдвое больше', 'ABN меньше', 'Не связаны'], 'Отрезали и приклеили то же самое'),
                look('BKC ~ BAN (коэффициент k). Площади относятся как…', ['k²', 'k', 'k³', '2k'], 'Квадрат коэффициента'),
                look('k² = 9/100. k =', ['3/10', '9/10', '3/100', '1/10'], 'Корень', T10(8.5, 8)),
                look('k = BC : BN. BN = BC + CN, а CN = AD. Уравнение?', ['BC : (BC + AD) = 3/10', 'BC : AD = 3/10', 'BC · AD = 3', 'BC + AD = 10'], 'CN = AD из равных треугольников'),
                look('10 · BC = 3 · BC + 3 · AD. Тогда BC : AD =', ['3 : 7', '7 : 3', '3 : 10', '10 : 3'], '7 BC = 3 AD', T10(9, 8.5)),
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
const T11 = (st: number): FSpec => {
    const Cc: P2 = [0, 0], A: P2 = [0, 5], B: P2 = [3, 0], N: P2 = [-5, 0], M: P2 = [0, 3], P: P2 = [1.875, 1.875], Q: P2 = [-1.875, 1.875], L: P2 = [0, 1.875]
    const { pts } = fit({ C: Cc, A, B, N, M, P, Q, L }, [360, 230], 28)
    const segs: NS = [{ a: 'A', b: 'C', id: 'ac' }, { a: 'N', b: 'B', id: 'nb' }, { a: 'A', b: 'B', id: 'ab' }]
    const angs: NA = [], ticks: NT = [], texts: NX = []
    const names: NonNullable<FSpec['names']> = { ...hid(pts, ['A', 'B', 'C', 'N', 'M', 'P', 'Q']) }
    if (st >= 1) { segs.push({ a: 'N', b: 'M', c: C.blue, w: 3, id: 'nm' }); ticks.push({ a: 'C', b: 'M', n: 1, c: C.green }, { a: 'C', b: 'B', n: 1, c: C.green }, { a: 'C', b: 'N', n: 2, c: C.green }, { a: 'C', b: 'A', n: 2, c: C.green }); angs.push({ at: 'C', a: 'A', b: 'B', c: C.green, right: true, r: 12 }) }
    if (st >= 2) segs.push({ a: 'C', b: 'P', c: C.purple, w: 4, id: 'cp' }, { a: 'C', b: 'Q', c: C.orange, w: 4, id: 'cq' })
    if (st >= 3) angs.push({ at: 'C', a: 'A', b: 'P', c: C.purple, r: 30, label: '45°', id: 'ap' }, { at: 'C', a: 'A', b: 'Q', c: C.orange, r: 38, label: '45°', id: 'aq' })
    if (st >= 4) angs.push({ at: 'C', a: 'P', b: 'Q', c: C.green, right: true, r: 20, id: 'rpq' })
    if (st >= 5) { segs.push({ a: 'P', b: 'Q', c: C.green, w: 4, id: 'pq' }); names.L = [4, 14]; texts.push({ x: pts.C[0] + 60, y: pts.C[1] + 34, t: 'PQ = 15/4', c: C.green, size: 14 }) }
    return { vb: [360, 230], pts, segs, angs, ticks, texts, dots: [{ p: 'P' }, { p: 'Q' }, { p: 'M' }], names }
}
const S11 = [
    condScene(11),
    buildScene(T11(0), [
        { say: "Рисуем прямоугольный треугольник ABC с прямым углом C", segs: ["ac", "ab", "nb"], pts: ["A", "B", "C"] },
        { say: "M лежит на катете AC, N на продолжении BC за точку C", pts: ["M", "N"], q: look("CM = BC и CN = AC. Что можно сказать про треугольники ABC и NCM?", ["Равны по двум катетам", "Подобны, но не равны", "Равнобедренные", "Ничего"], "Прямые углы и два равных катета") },
        { say: "CP и CQ — биссектрисы углов ACB и NCM", pts: ["P", "Q"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say' as const, text: 'Катеты 3 и 5: откладываем равные отрезки', keep: true },
            deck(T11(0), [
                look('N на продолжении BC за C, CN = AC = 5. M на AC, CM = BC = 3. Что видим?', ['Два равных треугольника ACB и NCM', 'Подобные', 'Равносторонние', 'Ничего'], 'Катеты поменялись местами'),
                upd(T11(1)),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> при C</>, answers: ['ac'], ok: 'Угол ACB = 90° и угол NCM = 90°', why: () => 'Нужна сторона, образующая угол с BC' }),
                ack('Понял, треугольники ACB и NCM равны'),
            ]),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            { t: 'say' as const, text: 'Пункт а: CP ⟂ CQ', keep: true },
            deck(T11(1), [
                look('ACB = NCM по двум катетам. Их биссектрисы CP и CQ…', ['Равны', 'Параллельны', 'Перпендикулярны', 'Не связаны'], 'В равных треугольниках всё равно'),
                upd(T11(2)),
                tap({ prompt: <>Нажми обе <Mk c={C.purple}>биссектрисы</Mk> CP и CQ</>, answers: ['cp', 'cq'], ok: 'CP делит угол ACB, CQ — угол NCM', why: () => 'Это биссектрисы из вершины C' }),
                look('Угол 90° делится биссектрисой на…', ['45° и 45°', '30° и 60°', '90° и 0°', '40° и 50°'], 'Пополам'),
                upd(T11(3)),
                look('Угол PCQ = ∠PCA + ∠ACQ =', ['90°', '45°', '135°', '180°'], '45° + 45°'),
                upd(T11(4)),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> PCQ</>, answers: ['rpq'], ok: 'CP ⟂ CQ', why: () => 'Нужен угол между биссектрисами' }),
                ack('Понял, биссектрисы перпендикулярны'),
            ]),
        ],
    },
    {
        title: 'Длина PQ', next: 'Пункт б) готов', parts: [
            { t: 'say' as const, text: 'Пункт б: BC = 3, AC = 5, найти PQ', keep: true },
            deck(T11(4), [
                look('CP = CQ и угол PCQ = 90°. Треугольник PCQ —', ['Равнобедренный прямоугольный', 'Равносторонний', 'Тупой', 'Разносторонний'], 'Две равные стороны, прямой угол'),
                look('AC — биссектриса угла PCQ и лежит между равными CP и CQ. PQ и AC…', ['Перпендикулярны, значит PQ ∥ BC', 'Параллельны', 'Равны', 'Не связаны'], 'Биссектриса в равнобедренном'),
                upd(T11(5)),
                look('Биссектриса CP делит AB в отношении катетов. AP : PB =', ['5 : 3', '3 : 5', '1 : 1', '5 : 8'], 'AC : CB'),
                look('PL ∥ BC. Треугольники ALP и ACB подобны. PL : BC = AP : AB =', ['5 : 8', '3 : 8', '5 : 3', '1 : 2'], 'AP — 5 частей из 8'),
                look('PL = 3 · 5/8 =', ['15/8', '3/8', '5/8', '3'], '15 : 8'),
                look('PQ = 2 · PL =', ['15/4', '15/8', '3', '5/2'], 'L — середина PQ'),
                ack('Понял, PQ = 15/4'),
            ]),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Прямой угол пополам: 45° и 45°', 'Биссектриса делит сторону как соседние стороны: 5 : 3', 'Параллель к катету: отношение 5 к 8'] },
        ],
    },
]
export const P17_RIGHT_BIS: SceneLesson = {
    question: 'ЕГЭ 17: две биссектрисы прямых углов',
    mascot: 'Две биссектрисы',
    last: 'Задача решена',
    scenes: S11,
    trials: [
        trial('Равенство', 'Два катета одного треугольника равны двум катетам другого. Они…', ['Равны', 'Подобны только', 'Тупоугольные', 'Равнобедренные'], 'Равны', 'Признак по двум сторонам и углу'),
        trial('Биссектриса', 'Биссектриса делит угол $90°$ на…', ['$45°$ и $45°$', '$30°$ и $60°$', '$40°$ и $50°$', '$90°$'], '$45°$ и $45°$', 'Пополам'),
        trial('Отношение', 'Катеты $6$ и $4$. Биссектриса прямого угла делит гипотенузу как…', ['$3 : 2$', '$2 : 3$', '$1 : 1$', '$6 : 10$'], '$3 : 2$', 'Как катеты'),
        trial('Подобие', 'Отрезок параллелен основанию и делит сторону $3 : 5$ от вершины. Он составляет от основания…', ['$\\tfrac{3}{8}$', '$\\tfrac{3}{5}$', '$\\tfrac{5}{8}$', '$\\tfrac{1}{2}$'], '$\\tfrac{3}{8}$', '3 из 8 частей'),
        trial('Высота', 'В равнобедренном треугольнике биссектриса к основанию…', ['Перпендикулярна основанию', 'Параллельна основанию', 'Равна основанию', 'Короче высоты'], 'Перпендикулярна основанию', 'И высота, и медиана'),
        trial('Итог', 'Половина хорды $\\tfrac{15}{8}$. Вся?', ['$\\tfrac{15}{4}$', '$\\tfrac{15}{16}$', '$\\tfrac{15}{2}$', '$\\tfrac{5}{4}$'], '$\\tfrac{15}{4}$', 'Вдвое'),
        dessert('Две биссектрисы', ['45 плюс 45 — и я не в стрессе', 'Перпендикулярны, как мои планы на вечер', 'Равные треугольники, равные эмоции', 'PQ найден, пятёрка рядом']),
    ],
}

// ===== Задача 12. AB = BD, биссектриса BF, CK ⟂ AD, BD : DC = 5 : 2 =====
const T12 = (st: number): FSpec => {
    const th = (70 * Math.PI) / 180
    const B: P2 = [0, 0], D: P2 = [5, 0], Cc: P2 = [7, 0], A: P2 = [5 * Math.cos(th), 5 * Math.sin(th)]
    const E: P2 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], F = ix(B, E, A, Cc), K = fpoint(Cc, A, D)
    const { pts } = fit({ A, B, C: Cc, D, E, F, K }, [360, 230], 28)
    const segs: NS = [{ a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'A', b: 'C', id: 'ac' }, { a: 'A', b: 'K', c: C.purple, w: 3, id: 'ak' }, { a: 'B', b: 'F', c: C.blue, w: 3, id: 'bf' }]
    const angs: NA = [], ticks: NT = [], texts: NX = []
    const names: NonNullable<FSpec['names']> = { ...hid(pts, ['A', 'B', 'C', 'D', 'E', 'F', 'K']) }
    if (st >= 1) { ticks.push({ a: 'A', b: 'B', n: 1, c: C.green }, { a: 'B', b: 'D', n: 1, c: C.green }, { a: 'A', b: 'E', n: 2, c: C.green }, { a: 'E', b: 'D', n: 2, c: C.green }); angs.push({ at: 'E', a: 'B', b: 'D', c: C.green, right: true, r: 11, id: 'rE' }) }
    if (st >= 2) { segs.push({ a: 'C', b: 'K', c: C.orange, w: 4, id: 'ck' }); angs.push({ at: 'K', a: 'C', b: 'D', c: C.green, right: true, r: 11, id: 'rK' }) }
    if (st >= 3) texts.push({ x: pts.B[0] + 70, y: pts.B[1] + 22, t: '5x', c: C.green, size: 14 }, { x: pts.D[0] + 28, y: pts.B[1] + 22, t: '2x', c: C.orange, size: 14 })
    if (st >= 4) texts.push({ x: 120, y: 16, t: 'BD : DC = 5 : 2', c: C.green, size: 15 })
    return { vb: [360, 230], pts, segs, angs, ticks, texts, dots: [{ p: 'E' }, { p: 'F' }, { p: 'K' }], names }
}
const S12 = [
    condScene(12),
    buildScene(T12(0), [
        { say: "Рисуем треугольник ABC", segs: ["ab", "bc", "ac"], pts: ["A", "B", "C"] },
        { say: "D на стороне BC так, что AB = BD", pts: ["D"] },
        { say: "Прямая AD", segs: ["ak"] },
        { say: "Биссектриса BF пересекает AD в точке E", segs: ["bf"], pts: ["F", "E"] },
        { say: "Из C опущен перпендикуляр CK на прямую AD", pts: ["K"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say' as const, text: 'AB = BD, биссектриса BF, CK ⟂ AD', keep: true },
            deck(T12(0), [
                tap({ prompt: <>Нажми <Mk c={C.purple}>прямую AD</Mk>: на ней E и K</>, answers: ['ak'], ok: 'Прямая AD проходит через E, D и K', why: () => 'Нужна прямая через A, D и K' }),
                tap({ prompt: <>Нажми <Mk c={C.blue}>биссектрису BF</Mk></>, answers: ['bf'], ok: 'BF пересекает AD в E', why: () => 'Нужна биссектриса' }),
                ack('Понял, AD, BF и CK'),
            ]),
        ],
    },
    {
        title: 'Пункт а', next: 'Пункт а) готов', parts: [
            { t: 'say' as const, text: 'Пункт а: AB : BC = AE : EK', keep: true },
            deck(T12(0), [
                look('AB = BD. Какой треугольник ABD?', ['Равнобедренный', 'Прямоугольный', 'Равносторонний', 'Тупой'], 'Две стороны равны'),
                look('BE — биссектриса угла при вершине. Она также…', ['Медиана и высота', 'Только медиана', 'Только высота', 'Ничего'], 'В равнобедренном треугольнике к основанию'),
                upd(T12(1)),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> при E</>, answers: ['rE'], ok: 'BE ⟂ AD и AE = ED', why: () => 'Угол между BE и AD' }),
                upd(T12(2)),
                look('BE ⟂ AD и CK ⟂ AD. Значит BE и CK…', ['Параллельны', 'Перпендикулярны', 'Равны', 'Совпадают'], 'Оба перпендикулярны одной прямой'),
                look('Подобны ли треугольники BED и CKD?', ['Да: прямые углы и вертикальные при D', 'Нет', 'Только равны', 'Только при AB = BC'], 'Два угла'),
                look('Из подобия BD : DC = ED : DK. Тогда ED : (ED + DK) =', ['BD : (BD + DC)', 'BD : DC', 'DC : BD', '1 : 2'], 'Прибавляем 1 к обеим частям'),
                look('AB = BD и AE = ED. Подставим. AB : BC = BD : (BD + DC), AE : EK =', ['ED : (ED + DK) — то же самое', 'другое число', 'DK : ED', '1 : 1'], 'AK = AE + EK, ED = AE'),
                ack('Понял, AB : BC = AE : EK'),
            ]),
        ],
    },
    {
        title: 'Площади', next: 'Пункт б) готов', parts: [
            { t: 'say' as const, text: 'Пункт б: S(ABE) : S(CDEF), BD : DC = 5 : 2', keep: true },
            deck(T12(3), [
                look('Пусть BD = 5x, DC = 2x. BED ~ CKD с коэффициентом…', ['5 : 2', '2 : 5', '5 : 7', '1 : 1'], 'BD : DC'),
                look('AE = ED = 5y, DK = 2y, BE = 5z, KC = 2z. AK = AE + ED + DK =', ['12y', '7y', '10y', '5y'], '5y + 5y + 2y'),
                upd(T12(4)),
                look('EF ∥ KC (оба ⟂ AK). Треугольник AEF подобен AKC. EF : KC = AE : AK =', ['5 : 12', '5 : 7', '12 : 5', '2 : 5'], '5y : 12y'),
                look('EF = 2z · 5/12 =', ['5z/6', '5z/2', '2z/5', 'z'], '10z : 12'),
                look('S(ABE) = ½ · AE · BE = ½ · 5y · 5z =', ['25yz/2', '5yz', '25yz', '10yz'], 'Половина произведения'),
                look('S(AKC) = ½ · 12y · 2z = 12yz. S(AEF) = ½ · 5y · 5z/6 = 25yz/12. S(CDK) = ½ · 2y · 2z = 2yz. Четырёхугольник CDEF =', ['12yz − 25yz/12 − 2yz = 95yz/12', '12yz − 2yz', '25yz/12 + 2yz', '12yz'], 'Из большого треугольника вычитаем два'),
                look('S(ABE) : S(CDEF) = (25/2) : (95/12) =', ['30 : 19', '19 : 30', '5 : 3', '2 : 1'], '150 : 95'),
                ack('Понял, отношение 30 : 19'),
            ]),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Равнобедренный треугольник: биссектриса и высота совпадают', 'Две перпендикуляра к одной прямой параллельны', 'Площадь части: из целого вычитаем куски'] },
        ],
    },
]
export const P17_ISOS_AREAS: SceneLesson = {
    question: 'ЕГЭ 17: равнобедренный треугольник и площади',
    mascot: 'Равнобедренный и площади',
    last: 'Задача решена',
    scenes: S12,
    trials: [
        trial('Равнобедренный', 'В равнобедренном треугольнике биссектриса угла при вершине — это ещё и…', ['Высота и медиана', 'Только высота', 'Основание', 'Радиус'], 'Высота и медиана', 'К основанию'),
        trial('Параллель', 'Две прямые перпендикулярны третьей. Они…', ['Параллельны', 'Перпендикулярны', 'Равны', 'Совпадают'], 'Параллельны', 'Признак'),
        trial('Подобие', 'Подобные треугольники, стороны $5$ и $2$. Что относится как $5 : 2$?', ['Любые сходственные стороны', 'Только высоты', 'Только площади', 'Только углы'], 'Любые сходственные стороны', 'Коэффициент подобия'),
        trial('Площадь', 'Катеты $4$ и $6$. Площадь прямоугольного треугольника?', ['$12$', '$24$', '$10$', '$5$'], '$12$', '4 · 6 : 2'),
        trial('Вычитание', 'Треугольник площадью $12$, от него отрезаны $2$ и $3$. Остаток?', ['$7$', '$17$', '$5$', '$6$'], '$7$', '12 − 2 − 3'),
        trial('Отношение', 'Площади $25$ и $19$ (в условных частях). Отношение?', ['$25 : 19$', '$19 : 25$', '$44 : 25$', '$1 : 1$'], '$25 : 19$', 'Как записано'),
        dessert('Площади и перпендикуляры', ['Всё перпендикулярно, и я тоже', 'Равнобедренный день, ровное настроение', 'Подобие найдено, баллы подобны мечте', 'Вычел лишнее, осталась пятёрка']),
    ],
}
