'use client'

// ЕГЭ №14, задача 7 из видео (2:22:55): куб с ребром 4, K на BB₁ (KB = 3), плоскость α через K и C₁ параллельна BD₁.
// а) A₁P : PB₁ = 2 : 1; б) угол между плоскостью α и гранью BB₁C₁C: линия пересечения, два перпендикуляра, теорема о трёх перпендикулярах.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, cube, deck, fig, figOf, line, makeStory, mid, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type V3,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'
import { FlatTri, type FlatProps } from './ege14Tasks5'

const CUBE0 = cube(230)
const CUBE = { ...CUBE0, off: { ...CUBE0.off, K: [-15, 0] as [number, number], E: [0, -14] as [number, number], P: [-14, -4] as [number, number], N: [0, 14] as [number, number] } }
const Vc = CUBE.V
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const K3 = lerp3(Vc.B, Vc.B1, 0.75)
const E3 = lerp3(Vc.B1, Vc.D1, 0.25)
const P3 = lerp3(Vc.A1, Vc.B1, 2 / 3)
// N — основание перпендикуляра из B₁ на C₁K (в грани BB₁C₁C)
const dd: V3 = [K3[0] - Vc.C1[0], K3[1] - Vc.C1[1], K3[2] - Vc.C1[2]]
const tN = ((Vc.B1[0] - Vc.C1[0]) * dd[0] + (Vc.B1[2] - Vc.C1[2]) * dd[2]) / (dd[0] * dd[0] + dd[2] * dd[2])
const N3: V3 = [Vc.C1[0] + tN * dd[0], Vc.C1[1], Vc.C1[2] + tN * dd[2]]
const EX: Record<string, V3> = { K: K3, E: E3, P: P3, N: N3 }
const ALL = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const DK = { at: 'K', color: C_GREEN }, DE = { at: 'E', color: C_GREEN }, DP = { at: 'P', color: C_GREEN }, DN = { at: 'N', color: C_FIND }
const SEG_BD1 = { a: 'B', b: 'D1', color: C_FIRST, w: 6 }
const SEG_C1K = { a: 'C1', b: 'K', color: C_SECOND, w: 5 }
const SEG_KE = { a: 'K', b: 'E', color: C_FIRST, w: 5 }
const SEG_EC1 = { a: 'E', b: 'C1', color: C_SECOND, w: 5 }
const SEG_C1P = { a: 'C1', b: 'P', color: C_SECOND, w: 5 }
const SEG_PK = { a: 'P', b: 'K', color: C_SECOND, w: 5 }
const SEG_B1N = { a: 'B1', b: 'N', color: C_GREEN, w: 5 }
const SEG_PN = { a: 'P', b: 'N', color: C_FIND, w: 5 }
const SEG_PB1 = { a: 'P', b: 'B1', color: C_FIRST, w: 5 }
const TRI_BB1D1 = { pts: ['B', 'B1', 'D1'], color: C_PLANE, op: 0.2 }
const SECTION = { pts: ['C1', 'P', 'K'], color: C_FIRST, op: 0.3 }
const FACE = { pts: ['B', 'B1', 'C1', 'C'], color: C_PLANE, op: 0.2 }
const T4 = { at: mid(Vc.A, Vc.D), text: '4', dy: 16, small: true }
const TKB = { at: mid(Vc.B, K3), text: '3', dx: -14, dy: 0, small: true }

const COND7 = '{{c|В кубе $ABCDA_1B_1C_1D_1$ все рёбра равны $4$. На ребре $BB_1$ отмечена точка $K$ так, что $KB = 3$.}}\n{{m|Через точки $K$ и $C_1$ проведена плоскость $\\alpha$, параллельная прямой $BD_1$.}}\n{{a|а) Докажите, что $A_1P : PB_1 = 2 : 1$, где $P$ — точка пересечения плоскости $\\alpha$ с ребром $A_1B_1$.}}'
const COL7 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

// Плоские чертежи: верхняя грань (точки E, P) и треугольник PB₁N
const TOP_PTS: Record<string, [number, number]> = { A1: [0, 0], D1: [4, 0], C1: [4, 4], B1: [0, 4], E: [1, 3], P: [0, 8 / 3] }
const TOP0: FlatProps = { pts: TOP_PTS, order: ['B1', 'C1', 'D1', 'A1'], extra: ['E', 'P'], sides: [{ a: 'B1', b: 'D1', color: C_FIRST }, { a: 'C1', b: 'P', color: C_SECOND }] }
const B1N = 4 / Math.sqrt(17)
const PNB_PTS: Record<string, [number, number]> = { B1: [0, 0], P: [4 / 3, 0], N: [0, B1N] }
const PNB0: FlatProps = { pts: PNB_PTS, order: ['N', 'B1', 'P'], right: 'B1', arc: { at: 'N', text: '?', color: C_FIND } }
const KBC_PTS: Record<string, [number, number]> = { B1: [0, 0], C1: [4, 0], K: [0, 1], N: [4 / 17 * 1, 16 / 17] }
const KBC0: FlatProps = { pts: KBC_PTS, order: ['K', 'B1', 'C1'], extra: ['N'], right: 'B1' }

const w0 = makeStory(), w1 = makeStory(), w2 = makeStory(), w4 = makeStory(), w5 = makeStory()
const fa = makeStory<FlatProps>(), fb = makeStory<FlatProps>(), fc = makeStory<FlatProps>()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['Плоскость α через K и C₁', 'α параллельна BD₁']
const PB = [...PA, 'KB = 3, KB₁ = 1']

const task7Scenes: Scene[] = [
    condDraw3({
        text: COND7, colors: COL7, st: w0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: CUBE, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ALL, texts: [T4] }, wait: 1800 },
                { patch: { letters: [...ALL, 'K'], dots: [DK], texts: [T4, TKB] }, wait: 1600 },
                { step: ch(rd('Чему равно KB₁?', ['1', '3', '4'], 'Всё ребро 4, а KB = 3: остаётся 4 − 3', 'KB₁ = 1')), wait: 400 },
            ],
            m: [
                { patch: { segs: [SEG_BD1, SEG_C1K] }, wait: 2200 },
                { step: ch(rd('Плоскость параллельна прямой BD₁. Значит, в плоскости есть…', ['Прямая, параллельная BD₁', 'Прямая, перпендикулярная BD₁', 'Прямая, равная BD₁'], 'Признак параллельности прямой и плоскости', 'В α есть прямая, параллельная BD₁')), wait: 300 },
            ],
            a: [
                { patch: { texts: [T4, TKB] }, wait: 1500 },
            ],
        },
    }),
    {
        title: 'Прямая через K', next: 'Достраиваю сечение', parts: [
            { t: 'say', text: 'Строим сечение плоскостью α', keep: true },
            padPart(pa, PA),
            fig(w1, { solid: CUBE, extra: EX, letters: [...ALL, 'K'], dots: [DK], segs: [SEG_BD1, SEG_C1K] }, 800),
            deck(
                line(<>Через K проведём прямую, параллельную <Mk c={C_FIRST}>BD₁</Mk></>, 2200),
                ch(rd('В какой плоскости лежат K и BD₁?', ['BB₁D₁', 'ABC', 'A₁B₁C₁'], 'Параллельные прямые лежат в одной плоскости: нужна плоскость через K и BD₁', 'Плоскость BB₁D₁')),
                upd(w1, { polys: [TRI_BB1D1] }),
                pf(pa, [...PA, 'KE параллельна BD₁ в △BB₁D₁'], [2]),
                askTap({
                    st: w1, solid: CUBE, extra: EX, prompt: <>Нажми на сторону △BB₁D₁, на которую <HandUnderline c={C_FIND}>упадёт</HandUnderline> эта прямая</>,
                    targets: [T('B1', 'D1'), T('B', 'D1'), T('B', 'B1')], answers: [0],
                    patch: () => ({ letters: [...ALL, 'K', 'E'], dots: [DK, DE], segs: [SEG_BD1, SEG_C1K, SEG_KE] }),
                    ok: () => 'Прямая из K параллельна BD₁ и упрётся в B₁D₁: точка E',
                    why: () => 'Прямая идёт параллельно BD₁, эту сторону она не пересечёт. Ищем B₁D₁',
                }),
            ),
        ],
    },
    {
        title: 'Сечение C₁PK', next: 'Доказываю отношение', parts: [
            { t: 'say', text: 'Дорисуем сечение', keep: true },
            padPart(pa, [...PA, 'KE параллельна BD₁ в △BB₁D₁']),
            fig(w2, { solid: CUBE, extra: EX, letters: [...ALL, 'K', 'E'], dots: [DK, DE], segs: [SEG_BD1, SEG_C1K, SEG_KE] }, 800),
            deck(
                line(<>E и C₁ лежат в верхней грани. Соединяем</>, 1800),
                upd(w2, { segs: [SEG_BD1, SEG_C1K, SEG_KE, SEG_EC1] }),
                pause0(900),
                ch(rd('Прямая C₁E пересечёт ребро A₁B₁ в точке…', ['P', 'A₁', 'B₁'], 'По условию α пересекает A₁B₁ в точке P', 'Это точка P')),
                upd(w2, { letters: [...ALL, 'K', 'E', 'P'], dots: [DK, DE, DP], segs: [SEG_BD1, SEG_C1K, SEG_KE, SEG_C1P] }),
                pause0(900),
                ch(rd('P и K лежат в грани AA₁B₁B. Соединяем. Какая фигура — сечение?', ['Треугольник C₁PK', 'Четырёхугольник', 'Пятиугольник'], 'Три отрезка C₁K, KP и PC₁', 'Сечение — треугольник C₁PK')),
                upd(w2, { segs: [SEG_C1K, SEG_PK, SEG_C1P], polys: [SECTION] }),
                pf(pa, [...PA, 'KE параллельна BD₁ в △BB₁D₁', 'Сечение — △C₁PK'], [2]),
            ),
        ],
    },
    {
        title: 'Пункт а): отношение', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Смотрим на верхнюю грань', keep: true },
            padPart(pb, PB),
            figOf(fa, TOP0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('KE параллельна BD₁. Чему равно B₁E : ED₁?', ['1 : 3', '1 : 4', '3 : 1'], 'Так же, как B₁K : KB — по теореме о пропорциональных отрезках', 'B₁E : ED₁ = 1 : 3')),
                pf(pb, [...PB, 'B₁E : ED₁ = 1 : 3'], [3]),
                ch(rd('Треугольники PB₁E и C₁D₁E подобны. Чему равно PB₁ : C₁D₁?', ['1 : 3', '3 : 1', '1 : 4'], 'Как B₁E : ED₁', 'PB₁ : C₁D₁ = 1 : 3')),
                ch(rd('Чему равно PB₁, если C₁D₁ = 4?', ['$\\frac{4}{3}$', '$\\frac{3}{4}$', '$1$'], 'Четыре делим на три', 'PB₁ = 4/3')),
                pf(pb, [...PB, 'B₁E : ED₁ = 1 : 3', '$PB_1 = \\frac{4}{3}$'], [4]),
                ch(rd('Чему равно A₁P, если ребро A₁B₁ = 4?', ['$\\frac{8}{3}$', '$\\frac{16}{3}$', '$2$'], '$4 - \\frac{4}{3} = \\frac{8}{3}$', 'A₁P = 8/3')),
                ch(rd('Чему равно A₁P : PB₁?', ['2 : 1', '1 : 2', '3 : 1'], '$\\frac{8}{3}$ делим на $\\frac{4}{3}$', 'A₁P : PB₁ = 2 : 1')),
            ),
        ],
    },
    {
        title: 'Линия пересечения', next: 'Строю перпендикуляры', parts: [
            { t: 'say', text: 'б) Угол между α и гранью BB₁C₁C', keep: true },
            padPart(pb, ['Нужно: угол α и грани BB₁C₁C']),
            fig(w4, { solid: CUBE, extra: EX, letters: [...ALL, 'K', 'P'], dots: [DK, DP], polys: [SECTION, FACE], segs: [SEG_C1K, SEG_PK, SEG_C1P] }, 800),
            deck(
                askTap({
                    st: w4, solid: CUBE, extra: EX, prompt: <>Нажми на <HandUnderline c={C_FIND}>линию пересечения</HandUnderline> плоскостей α и BB₁C₁C</>,
                    targets: [T('C1', 'K'), T('P', 'K'), T('P', 'C1')], answers: [0],
                    patch: () => ({ segs: [{ ...SEG_C1K, w: 7 }, SEG_PK, SEG_C1P] }),
                    ok: () => 'C₁K лежит и в α, и в грани BB₁C₁C',
                    why: () => 'Эта прямая не лежит в грани BB₁C₁C. Ищем C₁K',
                }),
                pf(pb, ['Нужно: угол α и грани BB₁C₁C', 'Линия пересечения — C₁K'], [1]),
                ch(rd('Как найти угол между плоскостями?', ['В каждой плоскости перпендикуляр к C₁K', 'Измерить транспортиром', 'Сложить два угла'], 'Угол между перпендикулярами к линии пересечения — это угол между плоскостями', 'Строим два перпендикуляра к C₁K')),
            ),
        ],
    },
    {
        title: 'Два перпендикуляра', next: 'Считаю тангенс', parts: [
            { t: 'say', text: 'Перпендикуляры к C₁K', keep: true },
            padPart(pb, ['Линия пересечения — C₁K']),
            fig(w5, { solid: CUBE, extra: EX, letters: [...ALL, 'K', 'P'], dots: [DK, DP], polys: [SECTION, FACE], segs: [SEG_C1K, SEG_PK, SEG_C1P] }, 800),
            deck(
                line(<>В грани BB₁C₁C проведём <Mk c={C_GREEN}>B₁N</Mk> перпендикулярно C₁K</>, 2200),
                upd(w5, { letters: [...ALL, 'K', 'P', 'N'], dots: [DK, DP, DN], segs: [SEG_C1K, SEG_PK, SEG_C1P, SEG_B1N] }),
                pause0(900),
                pf(pb, ['Линия пересечения — C₁K', 'B₁N ⊥ C₁K'], [1]),
                ch(rd('Соединим P и N. Чтобы PN была перпендикулярна C₁K, что надо знать про PB₁?', ['PB₁ перпендикулярна грани BB₁C₁C', 'PB₁ параллельна грани', 'PB₁ лежит в грани'], 'В кубе ребро A₁B₁ перпендикулярно грани BB₁C₁C', 'PB₁ перпендикулярна грани')),
                upd(w5, { segs: [SEG_C1K, SEG_PK, SEG_C1P, SEG_B1N, SEG_PN, SEG_PB1] }),
                pf(pb, ['Линия пересечения — C₁K', 'B₁N ⊥ C₁K', 'PB₁ ⊥ грани'], [2]),
                ch(rd('Значит, B₁N — это что для PN?', ['Проекция на грань', 'Высота грани', 'Медиана'], 'Из P опустили перпендикуляр PB₁ на грань, из точки B₁ идёт B₁N', 'B₁N — проекция PN')),
                ch(rd('C₁K перпендикулярна проекции B₁N. Тогда C₁K и наклонной PN…', ['Перпендикулярны', 'Параллельны', 'Равны'], 'Теорема о трёх перпендикулярах', 'C₁K перпендикулярна PN')),
                upd(w5, { arcs: [{ at: 'N', u: 'P', v: 'B1', color: C_FIND, text: '?' }] }),
                pf(pb, ['B₁N ⊥ C₁K', 'PN ⊥ C₁K', 'Нужен угол PNB₁'], [2]),
            ),
        ],
    },
    {
        title: 'Тангенс угла', next: 'Пункт б) готов', parts: [
            { t: 'say', text: 'Найдём B₁N в треугольнике KB₁C₁', keep: true },
            padPart(pb, ['$KB_1 = 1$', '$B_1C_1 = 4$', '$PB_1 = \\frac{4}{3}$']),
            figOf(fb, KBC0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Чему равна гипотенуза C₁K?', ['$\\sqrt{17}$', '$5$', '$17$'], '$1 + 16 = 17$, корень из 17', 'C₁K = √17')),
                upd(fb, { sides: [{ a: 'K', b: 'B1', color: C_SECOND, label: '1' }, { a: 'B1', b: 'C1', color: C_FIRST, label: '4' }, { a: 'K', b: 'C1', color: C_GREEN, label: '√17' }] }),
                ch(rd('B₁N — высота к гипотенузе. Чему она равна?', ['$\\frac{4}{\\sqrt{17}}$', '$\\frac{\\sqrt{17}}{4}$', '$\\frac{1}{4}$'], 'Произведение катетов делим на гипотенузу: $\\frac{1 \\cdot 4}{\\sqrt{17}}$', 'B₁N = 4/√17')),
                pf(pb, ['$B_1N = \\frac{4}{\\sqrt{17}}$', '$PB_1 = \\frac{4}{3}$'], [0, 1]),
                line(<>Теперь прямоугольный треугольник <Mk c={C_FIND}>PB₁N</Mk></>, 1800),
                upd(fb, {}),
            ),
            figOf(fc, PNB0, (p) => <FlatTri {...p} />, 800),
            deck(
                upd(fc, { sides: [{ a: 'B1', b: 'P', color: C_FIRST, label: '4/3' }, { a: 'B1', b: 'N', color: C_GREEN, label: '4/√17' }] }),
                ch(rd('Чему равен тангенс угла PNB₁?', ['$\\frac{\\sqrt{17}}{3}$', '$\\frac{3}{\\sqrt{17}}$', '$\\frac{4}{3}$'], 'Противолежащий катет делим на прилежащий: $\\frac{4}{3}$ делим на $\\frac{4}{\\sqrt{17}}$', 'tg = √17 / 3')),
                pf(pb, ['$B_1N = \\frac{4}{\\sqrt{17}}$', '$PB_1 = \\frac{4}{3}$', '$\\mathrm{tg} = \\frac{\\sqrt{17}}{3}$'], [2]),
                ch(rd('Значит, угол равен…', ['$\\operatorname{arctg}\\frac{\\sqrt{17}}{3}$', '$\\operatorname{arctg}\\frac{3}{\\sqrt{17}}$', '$\\arccos\\frac{\\sqrt{17}}{3}$'], 'Угол по тангенсу — арктангенс', 'Ответ: arctg √17 / 3')),
            ),
            { t: 'remember', title: 'УГОЛ МЕЖДУ ПЛОСКОСТЯМИ', lines: ['Находим линию пересечения плоскостей', 'В каждой плоскости — перпендикуляр к ней', 'Угол между перпендикулярами — искомый'] },
        ],
    },
]

import { pause as pause0 } from './stereoKit'

export const E14_TASK7: SceneLesson = {
    question: 'ЕГЭ 14: задача, куб, угол между плоскостью α и гранью',
    mascot: 'Угол между плоскостями',
    last: 'Задача 7 решена',
    scenes: task7Scenes,
    trials: [
        t1('В треугольнике BB₁D₁ прямая KE параллельна BD₁, B₁K : KB = 1 : 3. Чему равно B₁E : ED₁?', ['1 : 3', '1 : 4', '3 : 1'], '1 : 3', 'Прямая, параллельная стороне, делит две другие пропорционально', wrap(<SolidFig solid={CUBE} extra={EX} letters={['B', 'B1', 'D1', 'K', 'E']} dots={[DK, DE]} polys={[TRI_BB1D1]} segs={[SEG_BD1, SEG_KE]} />)),
        t1('Катеты прямоугольного треугольника 1 и 4. Чему равна высота к гипотенузе?', ['$\\frac{4}{\\sqrt{17}}$', '$\\frac{1}{4}$', '$\\frac{\\sqrt{17}}{4}$'], '$\\frac{4}{\\sqrt{17}}$', 'Произведение катетов делим на гипотенузу', wrap(<FlatTri {...KBC0} sides={[{ a: 'K', b: 'B1', color: C_SECOND, label: '1' }, { a: 'B1', b: 'C1', color: C_FIRST, label: '4' }, { a: 'K', b: 'C1', color: C_GREEN, label: '√17' }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Что у тебя с плоскостями после этой задачи?', options: ['Мы пересекаемся по линии успеха', 'Угол между мной и баллами острый', 'Перпендикуляры построены, жизнь тоже', 'Мы с геометрией в одной плоскости'], answer: 'Мы пересекаемся по линии успеха', hint: '', allCorrect: true, noHint: true },
    ],
}
void upd
