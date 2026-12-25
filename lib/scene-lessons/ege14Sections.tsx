'use client'

// ЕГЭ №14: четыре построения сечений из видео (4:00:00–4:20:00).
// 1) параллелепипед, плоскость через BD₁ параллельно AC; 2) призма, плоскость параллельна AC через K и L;
// 3) правильная пирамида, плоскость через MN перпендикулярно основанию; 4) тетраэдр, плоскость через T параллельно AC и BD.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, box, deck, fig, line, lerp, makeStory, mid, pause as pause0, prism3, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type Seg, type Solid, type V3,
  STD_VIEW,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'

const sg = (a: string, b: string, color: string, w = 5, dash = false): Seg => ({ a, b, color, w, dash })
const dts = (...ids: string[]) => ids.map((at, i) => ({ at, color: [C_GREEN, C_FIND, C_FIRST, C_SECOND][i % 4] }))
const RULE_FACE = 'Две точки одной грани — соединяем'
const RULE_PAR = 'Параллельные грани — параллельные линии'
const RULE_LINE = 'Плоскость параллельна прямой — идём параллельно ей'
const RULE_PERP = 'Плоскость перпендикулярна полу, если содержит перпендикуляр к полу'

// ===================== 1. Параллелепипед: плоскость через BD₁, параллельная AC =====================
const BX: Solid = { ...box(1, 0.7, 0.8, 170), off: { ...box(1, 0.7, 0.8, 170).off, E: [-14, 12], K: [14, 10], P: [-14, -2], Q: [14, 0] } }
const BV = BX.V
const BEX: Record<string, V3> = { E: [-1, 0, 0], K: [1, 1.4, 0], P: [0, 0, 0.4], Q: [1, 0.7, 0.4] }
const BALL = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const bBD = sg('B', 'D1', C_FIRST, 6), bBE = sg('B', 'E', C_SECOND, 4, true), bBK = sg('B', 'K', C_SECOND, 4, true)
const bAC = sg('A', 'C', C_SECOND, 5)
const bED = sg('E', 'D1', C_PLANE, 4, true), bKD = sg('K', 'D1', C_PLANE, 4, true)
const bEA = sg('E', 'A', C_SECOND, 4, true), bCK = sg('C', 'K', C_SECOND, 4, true)
const bBP = sg('B', 'P', C_GREEN, 6), bBQ = sg('B', 'Q', C_GREEN, 6), bPD = sg('P', 'D1', C_GREEN, 6), bQD = sg('Q', 'D1', C_GREEN, 6)
const bSec = { pts: ['B', 'P', 'D1', 'Q'], color: C_PLANE, op: 0.3 }

const sa1 = makeStory(), sa2 = makeStory(), sa3 = makeStory()
const spa = makeStory<PadState>()
const secA: Scene[] = [
    condDraw3({
        text: '{{c|Дан прямоугольный параллелепипед $ABCDA_1B_1C_1D_1$.}}\n{{m|Плоскость $\\alpha$ содержит прямую $BD_1$ и параллельна прямой $AC$.}}\n{{a|Постройте сечение параллелепипеда плоскостью $\\alpha$.}}',
        colors: { c: C_SECOND, m: C_GREEN, a: C_FIND }, st: sa1, next: 'Погнали строить',
        beats: {
            c: [
                { patch: { solid: BX, extra: BEX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: BALL }, wait: 1500 },
            ],
            m: [{ patch: { letters: BALL, segs: [bBD, bAC] }, wait: 2300 }],
            a: [{ patch: { segs: [bBD, bAC] }, wait: 1200 }],
        },
    }),
    {
        title: 'Прямая через B', next: 'Строю дальше', parts: [
            { t: 'say', text: 'Что известно про α', keep: true },
            padPart(spa, ['BD₁ лежит в α', 'α параллельна AC']),
            fig(sa2, { solid: BX, extra: BEX, letters: BALL, segs: [bBD, bAC] }, 800),
            deck(
                ch(rd('Плоскость параллельна AC. Значит, в ней есть прямая…', ['Параллельная AC', 'Перпендикулярная AC', 'Равная AC'], 'Признак параллельности прямой и плоскости', 'В α есть прямая, параллельная AC')),
                line(<>Проведём через <Mk c={C_SECOND}>B</Mk> прямую параллельно AC</>, 2200),
                upd(sa2, { letters: [...BALL, 'E', 'K'], dots: dts('E', 'K'), segs: [bBD, bAC, bBE, bBK] }),
                pause0(900),
                pf(spa, ['BD₁ лежит в α', 'α параллельна AC', 'BE и BK параллельны AC, лежат в α'], [2]),
                ch(rd('E лежит на продолжении AD. E и D₁ — в одной грани. Какой?', ['AA₁D₁D', 'ABCD', 'BB₁C₁C'], RULE_FACE, 'Соединяем E и D₁ в грани AA₁D₁D')),
                upd(sa2, { segs: [bBD, bAC, bBE, bBK, bED] }),
                pf(spa, ['BD₁ лежит в α', RULE_FACE], [1]),
                askTap({
                    st: sa2, solid: BX, extra: BEX, prompt: <>Нажми на ребро, которое <HandUnderline c={C_FIND}>пересечёт</HandUnderline> прямая ED₁</>,
                    targets: [T('A', 'A1'), T('B', 'B1'), T('D', 'D1')], answers: [0],
                    patch: () => ({ letters: [...BALL, 'E', 'K', 'P'], dots: dts('E', 'K', 'P'), segs: [bBD, bAC, bBE, bBK, bED] }),
                    ok: () => 'ED₁ пересекает AA₁ в точке P', why: () => 'Прямая ED₁ идёт в грани AA₁D₁D. Ищем ребро AA₁',
                }),
            ),
        ],
    },
    {
        title: 'Сечение BPD₁Q', next: 'Сечение готово', parts: [
            { t: 'say', text: 'Так же справа', keep: true },
            padPart(spa, ['BD₁ лежит в α', RULE_FACE]),
            fig(sa3, { solid: BX, extra: BEX, letters: [...BALL, 'E', 'K', 'P'], dots: dts('E', 'K', 'P'), segs: [bBD, bBE, bBK, bED] }, 800),
            deck(
                line(<>K и D₁ — в грани CC₁D₁D. Соединяем</>, 1800),
                upd(sa3, { segs: [bBD, bBE, bBK, bED, bKD] }),
                askTap({
                    st: sa3, solid: BX, extra: BEX, prompt: <>Нажми на ребро, которое <HandUnderline c={C_FIND}>пересечёт</HandUnderline> прямая KD₁</>,
                    targets: [T('C', 'C1'), T('B', 'B1'), T('A', 'A1')], answers: [0],
                    patch: () => ({ letters: [...BALL, 'E', 'K', 'P', 'Q'], dots: dts('E', 'K', 'P', 'Q'), segs: [bBD, bBE, bBK, bED, bKD] }),
                    ok: () => 'KD₁ пересекает CC₁ в точке Q', why: () => 'Прямая KD₁ идёт в грани CC₁D₁D. Ищем CC₁',
                }),
                line(<>P, B и Q, D₁ лежат в одних гранях. Соединяем</>, 1800),
                upd(sa3, { letters: [...BALL, 'P', 'Q'], dots: dts('P', 'Q'), segs: [bBP, bBQ, bPD, bQD], polys: [bSec] }),
                pause0(900),
                ch(rd('Какая фигура получилась?', ['Четырёхугольник BPD₁Q', 'Треугольник', 'Пятиугольник'], 'Четыре стороны: BP, PD₁, D₁Q, QB', 'Сечение — BPD₁Q')),
            ),
            { t: 'remember', title: 'ПЛОСКОСТЬ ПАРАЛЛЕЛЬНА ПРЯМОЙ', lines: ['Проводим прямую, параллельную ей, через точку плоскости', 'Две точки одной грани — соединяем', 'Ищем, где линия пересечёт ребро'] },
        ],
    },
]
const trA = [
    t1('Через B проведена прямая, параллельная AC. Какой плоскости она принадлежит?', ['Плоскости основания ABCD', 'Плоскости AA₁D₁D', 'Плоскости BB₁C₁C'], 'Плоскости основания ABCD', 'AC лежит в основании, параллельная ей прямая через B — тоже', wrap(<SolidFig solid={BX} extra={BEX} letters={[...BALL, 'E', 'K']} dots={dts('E', 'K')} segs={[bAC, bBE, bBK]} />)),
]

// ===================== 2. Призма: плоскость γ параллельна AC, через K и L =====================
const PR0 = prism3(0.55, 240)
const PR: Solid = { ...PR0, off: { ...PR0.off, K: [0, 14], E: [14, 6], L: [14, -6], T: [-14, -6] } }
const PV = PR.V
const PEX: Record<string, V3> = { K: lerp(PV.A, PV.B, 1 / 3), E: lerp(PV.B, PV.C, 2 / 3), L: mid(PV.B1, PV.C1), T: mid(PV.A1, PV.B1) }
const PALL = ['A', 'B', 'C', 'A1', 'B1', 'C1']
const pAC = sg('A', 'C', C_SECOND, 5), pKE = sg('K', 'E', C_FIRST, 5, true), pEL = sg('E', 'L', C_GREEN, 6), pLT = sg('L', 'T', C_FIRST, 5, true), pTK = sg('T', 'K', C_GREEN, 6)
const pKEs = sg('K', 'E', C_GREEN, 6), pLTs = sg('L', 'T', C_GREEN, 6)
const pSec = { pts: ['K', 'E', 'L', 'T'], color: C_PLANE, op: 0.3 }
const sb1 = makeStory(), sb2 = makeStory(), sb3 = makeStory()
const spb = makeStory<PadState>()
const secB: Scene[] = [
    condDraw3({
        text: '{{c|Дана правильная треугольная призма $ABCA_1B_1C_1$: сторона основания $6$, боковое ребро $3$. На ребре $AB$ отмечена точка $K$.}}\n{{m|Точка $L$ — середина ребра $B_1C_1$. Плоскость $\\gamma$ параллельна прямой $AC$ и содержит точки $K$ и $L$.}}\n{{a|Постройте сечение призмы плоскостью $\\gamma$.}}',
        colors: { c: C_SECOND, m: C_GREEN, a: C_FIND }, st: sb1, next: 'Погнали строить',
        beats: {
            c: [
                { patch: { solid: PR, extra: PEX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C'] }, wait: 2000 },
                { patch: { letters: PALL }, wait: 1500 },
                { patch: { letters: [...PALL, 'K'], dots: dts('K') }, wait: 1500 },
            ],
            m: [{ patch: { letters: [...PALL, 'K', 'L'], dots: dts('K', 'L'), segs: [pAC] }, wait: 2300 }],
            a: [{ patch: { segs: [pAC] }, wait: 1200 }],
        },
    }),
    {
        title: 'Прямая через K', next: 'Строю дальше', parts: [
            { t: 'say', text: 'Что известно про γ', keep: true },
            padPart(spb, ['K и L лежат в γ', 'γ параллельна AC']),
            fig(sb2, { solid: PR, extra: PEX, letters: [...PALL, 'K', 'L'], dots: dts('K', 'L'), segs: [pAC] }, 800),
            deck(
                line(<>Через <Mk c={C_FIRST}>K</Mk> проведём прямую, параллельную AC</>, 2200),
                askTap({
                    st: sb2, solid: PR, extra: PEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> эта прямая</>,
                    targets: [T('B', 'C'), T('A', 'C'), T('B', 'B1')], answers: [0],
                    patch: () => ({ letters: [...PALL, 'K', 'L', 'E'], dots: dts('K', 'L', 'E'), segs: [pAC, pKE] }),
                    ok: () => 'Прямая из K параллельна AC и упрётся в BC: точка E', why: () => 'Прямая идёт параллельно AC, ребро AC она не заденет. Ищем BC',
                }),
                pf(spb, ['K и L лежат в γ', 'KE параллельна AC, лежит в γ'], [1]),
                line(<>E и L лежат в одной грани. Соединяем</>, 1800),
                upd(sb2, { segs: [pAC, pKE, pEL] }),
                pause0(900),
                pf(spb, ['KE параллельна AC', RULE_FACE], [1]),
            ),
        ],
    },
    {
        title: 'Верхняя грань', next: 'Сечение готово', parts: [
            { t: 'say', text: 'Теперь верхнее основание', keep: true },
            padPart(spb, ['KE параллельна AC', RULE_PAR]),
            fig(sb3, { solid: PR, extra: PEX, letters: [...PALL, 'K', 'L', 'E'], dots: dts('K', 'L', 'E'), segs: [pAC, pKEs, pEL] }, 800),
            deck(
                ch(rd('Верхнее основание параллельно нижнему. Линия γ в нём…', ['Параллельна KE', 'Перпендикулярна KE', 'Совпадает с KE'], 'Плоскость пересекает параллельные грани по параллельным прямым', 'След на верхней грани параллелен KE')),
                askTap({
                    st: sb3, solid: PR, extra: PEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> прямая из L параллельно KE</>,
                    targets: [T('A1', 'B1'), T('A1', 'C1'), T('B1', 'C1')], answers: [0],
                    patch: () => ({ letters: [...PALL, 'K', 'L', 'E', 'T'], dots: dts('K', 'L', 'E', 'T'), segs: [pAC, pKEs, pEL, pLT] }),
                    ok: () => 'Прямая из L параллельна A₁C₁ и упрётся в A₁B₁: точка T', why: () => 'Прямая параллельна A₁C₁, это ребро она не заденет. Ищем A₁B₁',
                }),
                line(<>T и K лежат в одной грани. Соединяем</>, 1800),
                upd(sb3, { letters: [...PALL, 'K', 'L', 'E', 'T'], segs: [pAC, pKEs, pEL, pLTs, pTK], polys: [pSec] }),
                pause0(900),
                ch(rd('Какая фигура получилась?', ['Трапеция KELT', 'Параллелограмм', 'Треугольник'], 'KE параллельна TL, а KT и EL не параллельны', 'Сечение — трапеция')),
            ),
            { t: 'remember', title: 'ПАРАЛЛЕЛЬНЫЕ ГРАНИ', lines: ['Плоскость режет параллельные грани по параллельным прямым', 'Нашли линию на нижней грани — проводим такую же на верхней', 'Остальные точки соединяем по граням'] },
        ],
    },
]
const trB = [
    t1('Линия сечения на нижней грани — KE. Какой будет линия на верхней грани, параллельной нижней?', ['Параллельной KE', 'Перпендикулярной KE', 'Пересекающей KE'], 'Параллельной KE', 'Параллельные грани — параллельные линии', wrap(<SolidFig solid={PR} extra={PEX} letters={[...PALL, 'K', 'E', 'L']} dots={dts('K', 'E', 'L')} segs={[pKEs, pEL]} />)),
]

// ===================== 3. Пирамида: плоскость через MN, перпендикулярная основанию =====================
const H3 = 0.7
const OC: V3 = [0.5, 0.4, 0]
const PY0: Solid = {
    V: { A: [0, 0, 0], B: [1, 0, 0], C: [0.5, 1.2, 0], S: [OC[0], OC[1], H3] },
    size: 240, view: STD_VIEW.pyr3,
    faces: [['A', 'B', 'C'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'A']],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C']],
    off: { A: [-12, 13], B: [14, 13], C: [14, -2], S: [0, -14], M: [-14, -4], N: [14, -4], E: [0, 15], K: [14, -2], P: [10, 12], F: [-14, 4], G: [16, 8], O: [10, 12] },
}
const YV = PY0.V
const Ee = mid(YV.A, YV.B)
const Pp = mid(Ee, OC)
const YEX: Record<string, V3> = {
    O: OC, M: mid(YV.S, YV.A), N: mid(YV.S, YV.B), E: Ee, K: mid(YV.S, Ee), P: Pp,
    F: [(0.5 * Pp[1]) / 1.2, Pp[1], 0], G: [1 - (0.5 * Pp[1]) / 1.2, Pp[1], 0],
}
const YALL = ['A', 'B', 'C', 'S']
const yMN = sg('M', 'N', C_FIRST, 6), ySO = sg('S', 'O', C_SECOND, 5), ySE = sg('S', 'E', C_PLANE, 4, true), yCE = sg('C', 'E', C_PLANE, 4, true)
const yKP = sg('K', 'P', C_GREEN, 6), yFG = sg('F', 'G', C_GREEN, 6), yMF = sg('M', 'F', C_GREEN, 6), yNG = sg('N', 'G', C_GREEN, 6)
const ySec = { pts: ['M', 'N', 'G', 'F'], color: C_PLANE, op: 0.3 }
const sc1 = makeStory(), sc2 = makeStory(), sc3 = makeStory(), sc4 = makeStory()
const spc = makeStory<PadState>()
const secC: Scene[] = [
    condDraw3({
        text: '{{c|Дана правильная треугольная пирамида $SABC$: сторона основания $6$, боковое ребро $4$. Точки $M$ и $N$ — середины рёбер $SA$ и $SB$.}}\n{{m|Плоскость $\\alpha$ содержит прямую $MN$ и перпендикулярна плоскости основания.}}\n{{a|Постройте сечение пирамиды плоскостью $\\alpha$.}}',
        colors: { c: C_SECOND, m: C_GREEN, a: C_FIND }, st: sc1, next: 'Погнали строить',
        beats: {
            c: [
                { patch: { solid: PY0, extra: YEX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C'] }, wait: 2000 },
                { patch: { letters: YALL }, wait: 1500 },
                { patch: { letters: [...YALL, 'M', 'N'], dots: dts('M', 'N') }, wait: 1500 },
            ],
            m: [{ patch: { letters: [...YALL, 'M', 'N'], dots: dts('M', 'N'), segs: [yMN] }, wait: 2300 }],
            a: [{ patch: { segs: [yMN] }, wait: 1200 }],
        },
    }),
    {
        title: 'Перпендикуляр к полу', next: 'Строю дальше', parts: [
            { t: 'say', text: 'Что значит «α перпендикулярна полу»', keep: true },
            padPart(spc, ['MN лежит в α', 'α ⊥ основанию']),
            fig(sc2, { solid: PY0, extra: YEX, letters: [...YALL, 'M', 'N', 'O'], dots: dts('M', 'N', 'O'), segs: [yMN, ySO] }, 800),
            deck(
                ch(rd('Плоскость перпендикулярна полу, если в ней есть прямая…', ['Перпендикулярная полу', 'Параллельная полу', 'Лежащая на полу'], RULE_PERP, 'Нужна прямая в α, перпендикулярная основанию')),
                pf(spc, ['MN лежит в α', RULE_PERP], [1]),
                ch(rd('Какая прямая пирамиды перпендикулярна основанию?', ['Высота SO', 'Ребро SA', 'Отрезок MN'], 'В правильной пирамиде высота падает в центр основания', 'SO — высота')),
                line(<>Проведём <Mk c={C_PLANE}>SE</Mk>, где E — середина AB</>, 2000),
                upd(sc2, { letters: [...YALL, 'M', 'N', 'O', 'E'], dots: dts('M', 'N', 'O', 'E'), segs: [yMN, ySO, ySE, yCE] }),
                pause0(900),
                ch(rd('MN — средняя линия △SAB. Она пересекает SE в точке K, которая…', ['Делит SE пополам', 'Совпадает с E', 'Совпадает с S'], 'Средняя линия делит пополам любой отрезок из вершины к основанию', 'K — середина SE')),
            ),
        ],
    },
    {
        title: 'Прямая KP', next: 'Дострою сечение', parts: [
            { t: 'say', text: 'Прямая в α, перпендикулярная основанию', keep: true },
            padPart(spc, ['K — середина SE', RULE_PERP]),
            fig(sc3, { solid: PY0, extra: YEX, letters: [...YALL, 'M', 'N', 'O', 'E', 'K'], dots: dts('M', 'N', 'O', 'E', 'K'), segs: [yMN, ySO, ySE, yCE] }, 800),
            deck(
                line(<>Через <Mk c={C_GREEN}>K</Mk> проведём прямую, параллельную SO</>, 2200),
                askTap({
                    st: sc3, solid: PY0, extra: YEX, prompt: <>Нажми на прямую в основании, на которую <HandUnderline c={C_FIND}>упадёт</HandUnderline> эта прямая</>,
                    targets: [T('C', 'E'), T('A', 'B'), T('A', 'C')], answers: [0],
                    patch: () => ({ letters: [...YALL, 'M', 'N', 'O', 'E', 'K', 'P'], dots: dts('M', 'N', 'O', 'E', 'K', 'P'), segs: [yMN, ySO, ySE, yCE, yKP] }),
                    ok: () => 'KP параллельна SO и лежит в плоскости SEO: упрётся в EO, точка P', why: () => 'KP лежит в плоскости SEO, где есть CE. Ищем CE',
                }),
                ch(rd('KP параллельна SO, значит KP…', ['Перпендикулярна основанию', 'Лежит в основании', 'Параллельна основанию'], 'Прямая, параллельная перпендикуляру к плоскости, тоже перпендикулярна ей', 'KP ⊥ основанию')),
                pf(spc, ['MN и KP лежат в α', 'KP ⊥ основанию, значит α ⊥ основанию'], [1]),
            ),
        ],
    },
    {
        title: 'Сечение MNGF', next: 'Сечение готово', parts: [
            { t: 'say', text: 'Осталось основание', keep: true },
            padPart(spc, ['MN и KP лежат в α', RULE_LINE]),
            fig(sc4, { solid: PY0, extra: YEX, letters: [...YALL, 'M', 'N', 'K', 'P'], dots: dts('M', 'N', 'K', 'P'), segs: [yMN, yKP] }, 800),
            deck(
                ch(rd('MN параллельна AB. Значит, AB и плоскость α…', ['Параллельны', 'Перпендикулярны', 'Пересекаются'], RULE_LINE, 'AB параллельна α')),
                line(<>Основание α пересечёт по прямой через P, параллельной <Mk c={C_SECOND}>AB</Mk></>, 2400),
                askTap({
                    st: sc4, solid: PY0, extra: YEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>выйдет</HandUnderline> эта прямая слева</>,
                    targets: [T('A', 'C'), T('A', 'B'), T('B', 'C')], answers: [0],
                    patch: () => ({ letters: [...YALL, 'M', 'N', 'K', 'P', 'F'], dots: dts('M', 'N', 'K', 'P', 'F'), segs: [yMN, yKP, sg('P', 'F', C_GREEN, 5, true)] }),
                    ok: () => 'Слева прямая выходит на AC: точка F', why: () => 'Слева основание ограничивает AC. Нажми на его',
                }),
                askTap({
                    st: sc4, solid: PY0, extra: YEX, prompt: <>А справа — на какое ребро?</>,
                    targets: [T('B', 'C'), T('A', 'B'), T('A', 'C')], answers: [0],
                    patch: () => ({ letters: [...YALL, 'M', 'N', 'K', 'P', 'F', 'G'], dots: dts('M', 'N', 'K', 'P', 'F', 'G'), segs: [yMN, yKP, yFG] }),
                    ok: () => 'Справа прямая выходит на BC: точка G', why: () => 'Справа основание ограничивает BC. Нажми на его',
                }),
                line(<>M, F и N, G — в одних гранях. Соединяем</>, 1800),
                upd(sc4, { letters: [...YALL, 'M', 'N', 'F', 'G'], dots: dts('M', 'N', 'F', 'G'), segs: [yMN, yFG, yMF, yNG], polys: [ySec] }),
                pause0(900),
                ch(rd('Какая фигура получилась?', ['Трапеция MNGF', 'Прямоугольник', 'Треугольник'], 'MN параллельна FG, а MF и NG не параллельны', 'Сечение — трапеция')),
            ),
            { t: 'remember', title: 'ПЛОСКОСТЬ ПЕРПЕНДИКУЛЯРНА ОСНОВАНИЮ', lines: ['В ней должна лежать прямая, перпендикулярная основанию', 'Ищем её: параллельно высоте пирамиды', 'Потом идём параллельно прямой, которую MN повторяет'] },
        ],
    },
]
const trC = [
    t1('В плоскости α лежит прямая, параллельная высоте SO. Как α расположена относительно основания?', ['Перпендикулярна', 'Параллельна', 'Совпадает'], 'Перпендикулярна', 'Прямая в α перпендикулярна основанию — значит и α перпендикулярна', wrap(<SolidFig solid={PY0} extra={YEX} letters={[...YALL, 'O', 'K', 'P']} dots={dts('O', 'K', 'P')} segs={[ySO, yKP]} />)),
]

// ===================== 4. Тетраэдр: плоскость через T параллельно AC и BD =====================
const H4 = 0.9
const TC: V3 = [0.5, 0.4, 0]
const TE0: Solid = {
    V: { A: [0, 0, 0], B: [1, 0, 0], C: [0.5, 1.2, 0], D: [TC[0], TC[1], H4] },
    size: 240, view: STD_VIEW.pyr3,
    faces: [['A', 'B', 'C'], ['D', 'A', 'B'], ['D', 'B', 'C'], ['D', 'C', 'A']],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'A'], ['D', 'B'], ['D', 'C']],
    off: { A: [-12, 13], B: [14, 13], C: [14, -2], D: [0, -14], T: [-14, 0], E: [14, -4], K: [0, 15], P: [14, 8] },
}
const TV = TE0.V
const Tt = lerp(TV.A, TV.D, 2 / 3)
const Ee4 = lerp(TV.D, TV.C, 1 / 3)
const Kk = lerp(TV.A, TV.B, 2 / 3)
const Pp4 = lerp(TV.B, TV.C, 1 / 3)
const TEX: Record<string, V3> = { T: Tt, E: Ee4, K: Kk, P: Pp4 }
const TALL = ['A', 'B', 'C', 'D']
const tAC = sg('A', 'C', C_SECOND, 5), tBD = sg('B', 'D', C_FIRST, 5)
const tTE = sg('T', 'E', C_GREEN, 6), tTK = sg('T', 'K', C_GREEN, 6), tKP = sg('K', 'P', C_GREEN, 6), tEP = sg('E', 'P', C_GREEN, 6)
const tSec = { pts: ['T', 'E', 'P', 'K'], color: C_PLANE, op: 0.3 }
const sd1 = makeStory(), sd2 = makeStory(), sd3 = makeStory()
const spd = makeStory<PadState>()
const secD: Scene[] = [
    condDraw3({
        text: '{{c|В основании правильной треугольной пирамиды $DABC$ лежит треугольник $ABC$, боковое ребро равно $5$. На ребре $AD$ отмечена точка $T$ так, что $AT : TD = 2 : 1$.}}\n{{m|Через точку $T$ параллельно прямым $AC$ и $BD$ проведена плоскость.}}\n{{a|Постройте сечение пирамиды этой плоскостью.}}',
        colors: { c: C_SECOND, m: C_GREEN, a: C_FIND }, st: sd1, next: 'Погнали строить',
        beats: {
            c: [
                { patch: { solid: TE0, extra: TEX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C'] }, wait: 2000 },
                { patch: { letters: TALL }, wait: 1500 },
                { patch: { letters: [...TALL, 'T'], dots: dts('T') }, wait: 1500 },
            ],
            m: [{ patch: { letters: [...TALL, 'T'], dots: dts('T'), segs: [tAC, tBD] }, wait: 2300 }],
            a: [{ patch: { segs: [tAC, tBD] }, wait: 1200 }],
        },
    }),
    {
        title: 'Две параллели', next: 'Строю дальше', parts: [
            { t: 'say', text: 'Плоскость параллельна и AC, и BD', keep: true },
            padPart(spd, ['T лежит в плоскости', 'Плоскость параллельна AC и BD']),
            fig(sd2, { solid: TE0, extra: TEX, letters: [...TALL, 'T'], dots: dts('T'), segs: [tAC, tBD] }, 800),
            deck(
                ch(rd('Плоскость параллельна AC. В грани ADC, где лежит AC, она идёт…', ['Параллельно AC', 'Перпендикулярно AC', 'Вдоль AC'], RULE_LINE, 'В грани ADC линия сечения параллельна AC')),
                askTap({
                    st: sd2, solid: TE0, extra: TEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> прямая из T параллельно AC</>,
                    targets: [T('D', 'C'), T('A', 'C'), T('D', 'B')], answers: [0],
                    patch: () => ({ letters: [...TALL, 'T', 'E'], dots: dts('T', 'E'), segs: [tAC, tBD, tTE] }),
                    ok: () => 'Грань ADC, прямая параллельна AC: упрётся в DC, точка E', why: () => 'Прямая в грани ADC параллельна AC и упрётся в ребро DC',
                }),
                pf(spd, ['TE параллельна AC', 'Плоскость параллельна BD'], [1]),
                ch(rd('В грани ADB, где лежит BD, линия сечения идёт…', ['Параллельно BD', 'Перпендикулярно BD', 'Вдоль BD'], RULE_LINE, 'Параллельно BD')),
                askTap({
                    st: sd2, solid: TE0, extra: TEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> прямая из T параллельно BD</>,
                    targets: [T('A', 'B'), T('D', 'B'), T('D', 'C')], answers: [0],
                    patch: () => ({ letters: [...TALL, 'T', 'E', 'K'], dots: dts('T', 'E', 'K'), segs: [tAC, tBD, tTE, tTK] }),
                    ok: () => 'Грань ADB, прямая параллельна BD: упрётся в AB, точка K', why: () => 'Прямая в грани ADB параллельна BD и упрётся в ребро AB',
                }),
            ),
        ],
    },
    {
        title: 'Сечение TEPK', next: 'Сечение готово', parts: [
            { t: 'say', text: 'Дорисуем сечение', keep: true },
            padPart(spd, ['TE параллельна AC', 'TK параллельна BD']),
            fig(sd3, { solid: TE0, extra: TEX, letters: [...TALL, 'T', 'E', 'K'], dots: dts('T', 'E', 'K'), segs: [tTE, tTK] }, 800),
            deck(
                line(<>В основании через <Mk c={C_GREEN}>K</Mk> идём параллельно AC</>, 2200),
                askTap({
                    st: sd3, solid: TE0, extra: TEX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> прямая из K</>,
                    targets: [T('B', 'C'), T('A', 'C'), T('A', 'B')], answers: [0],
                    patch: () => ({ letters: [...TALL, 'T', 'E', 'K', 'P'], dots: dts('T', 'E', 'K', 'P'), segs: [tTE, tTK, tKP] }),
                    ok: () => 'KP параллельна AC и упрётся в BC: точка P', why: () => 'KP параллельна AC, значит выйдет на BC',
                }),
                line(<>E и P — в одной грани DBC. Соединяем</>, 1800),
                upd(sd3, { letters: [...TALL, 'T', 'E', 'K', 'P'], segs: [tTE, tTK, tKP, tEP], polys: [tSec] }),
                pause0(900),
                ch(rd('Какая фигура получилась?', ['Параллелограмм TEPK', 'Трапеция', 'Треугольник'], 'TE параллельна KP (обе параллельны AC), TK параллельна EP (обе параллельны BD)', 'Сечение — параллелограмм')),
            ),
            { t: 'remember', title: 'ПЛОСКОСТЬ ПАРАЛЛЕЛЬНА ДВУМ ПРЯМЫМ', lines: ['В каждой грани идём параллельно прямой этой грани', 'Из точки на ребре — до следующего ребра', 'Последние две точки соединяем по грани'] },
        ],
    },
]
const trD = [
    t1('Плоскость параллельна AC. Как идёт её линия в грани ADC?', ['Параллельно AC', 'Перпендикулярно AC', 'Пересекает AC'], 'Параллельно AC', 'Плоскость, параллельная прямой, пересекает грань с этой прямой по параллельной ей линии', wrap(<SolidFig solid={TE0} extra={TEX} letters={[...TALL, 'T', 'E']} dots={dts('T', 'E')} segs={[tAC, tTE]} />)),
]

const dessert = (text: string, options: string[]) => ({ tag: 'Десерт', hideTag: true, text, options, answer: options[0], hint: '', allCorrect: true, noHint: true })

export const E14_SEC1: SceneLesson = {
    question: 'ЕГЭ 14: сечение параллелепипеда, плоскость через BD₁ параллельно AC', mascot: 'Сечение параллелепипеда', last: 'Сечение построено', scenes: secA,
    trials: [...trA, dessert('Как у тебя с сечениями?', ['Режу параллелепипеды как торт', 'Сечение удалось, торт тоже', 'Параллельно иду к цели', 'Линия по линейке, мечта по плану'])],
}
export const E14_SEC2: SceneLesson = {
    question: 'ЕГЭ 14: сечение призмы, плоскость параллельна AC через K и L', mascot: 'Сечение призмы', last: 'Сечение построено', scenes: secB,
    trials: [...trB, dessert('Что с призмой?', ['Призма раскрыта как книга', 'Режу призмы, не плачу', 'Параллельные грани, параллельные дела', 'Трапеция вышла, я тоже выйду на сто'])],
}
export const E14_SEC3: SceneLesson = {
    question: 'ЕГЭ 14: сечение пирамиды, плоскость через MN перпендикулярно основанию', mascot: 'Сечение пирамиды', last: 'Сечение построено', scenes: secC,
    trials: [...trC, dessert('Как ощущения после пирамиды?', ['Стою перпендикулярно, как высота', 'Поднялся на вершину пирамиды', 'Сечение построено, уверенность выросла', 'Пирамида пала, я остался'])],
}
export const E14_SEC4: SceneLesson = {
    question: 'ЕГЭ 14: сечение пирамиды, плоскость через T параллельно AC и BD', mascot: 'Сечение пирамиды', last: 'Сечение построено', scenes: secD,
    trials: [...trD, dessert('Параллелограмм вышел?', ['Вышел, как по линейке', 'Две пары параллельных, одна довольная я', 'Параллельно и перпендикулярно к успеху', 'Сечение моё, баллы тоже'])],
}
void sa1
