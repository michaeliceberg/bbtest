'use client'

// ЕГЭ №14, задача 8 из видео (3:12:30): правильная четырёхугольная пирамида SABCD, SA = √5, AB = 2, M — середина SC.
// а) B и S равноудалены от плоскости ADM; б) расстояние от B до ADM: параллельная прямая, перпендикуляр QT, равносторонний треугольник SPQ.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, figOf, line, makeStory, mid, pause as pause0, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type Solid, type V3,
  STD_VIEW,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'
import { FlatTri, type FlatProps } from './ege14Tasks5'

// Пирамида: основание — квадрат (AD спереди, BC сзади), S над центром O.
const PYR: Solid = {
    V: { A: [0, 0, 0], D: [1, 0, 0], C: [1, 0.7, 0], B: [0, 0.7, 0], S: [0.5, 0.35, 0.8] },
    size: 230, view: STD_VIEW.pyr4,
    faces: [['A', 'D', 'C', 'B'], ['S', 'A', 'D'], ['S', 'D', 'C'], ['S', 'C', 'B'], ['S', 'B', 'A']],
    edges: [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D']],
    off: { A: [-12, 13], D: [14, 13], C: [15, -6], B: [-12, -8], S: [0, -14], O: [10, 12], M: [14, -6], E: [-14, -6], P: [0, 15], Q: [10, -12], T: [13, 0] },
}
const Vp = PYR.V
const EX: Record<string, V3> = { O: [0.5, 0.35, 0], M: mid(Vp.S, Vp.C), E: mid(Vp.S, Vp.B), P: mid(Vp.A, Vp.D), Q: mid(Vp.B, Vp.C), T: mid(Vp.S, mid(Vp.B, Vp.C)) }
const BASE = ['A', 'B', 'C', 'D', 'S']
const DM = { at: 'M', color: C_GREEN }, DE = { at: 'E', color: C_GREEN }, DO = { at: 'O', color: C_FIND }
const DP = { at: 'P', color: C_FIRST }, DQ = { at: 'Q', color: C_FIRST }, DT = { at: 'T', color: C_FIND }
const SEG_SA = { a: 'S', b: 'A', color: C_FIRST, w: 6 }
const SEG_SO = { a: 'S', b: 'O', color: C_FIND, w: 5 }
const SEG_AD = { a: 'A', b: 'D', color: C_SECOND, w: 5 }
const SEG_BC = { a: 'B', b: 'C', color: C_SECOND, w: 5 }
const SEG_ME = { a: 'M', b: 'E', color: C_GREEN, w: 5 }
const SEG_AE = { a: 'A', b: 'E', color: C_PLANE, w: 4 }
const SEG_DM = { a: 'D', b: 'M', color: C_PLANE, w: 4 }
const SEG_PQ = { a: 'P', b: 'Q', color: C_FIRST, w: 5 }
const SEG_SP = { a: 'S', b: 'P', color: C_FIRST, w: 5 }
const SEG_SQ = { a: 'S', b: 'Q', color: C_FIRST, w: 5 }
const SEG_PT = { a: 'P', b: 'T', color: C_SECOND, w: 5 }
const SEG_QT = { a: 'Q', b: 'T', color: C_FIND, w: 6 }
const SECTION = { pts: ['A', 'D', 'M', 'E'], color: C_PLANE, op: 0.25 }
const TRI_SPQ = { pts: ['S', 'P', 'Q'], color: C_FIRST, op: 0.12 }
const T2 = { at: mid(Vp.A, Vp.D), text: '2', dy: 17, small: true }
const TSA = { at: mid(Vp.S, Vp.A), text: '√5', dx: -16, dy: -2, small: true }

const COND8 = '{{c|Дана правильная четырёхугольная пирамида $SABCD$: боковое ребро $SA = \\sqrt{5}$, сторона основания равна $2$.}}\n{{m|Точка $M$ — середина ребра $SC$.}}\n{{a|а) Докажите, что точки $B$ и $S$ равноудалены от плоскости $ADM$.}}'
const COL8 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const w0 = makeStory(), w1 = makeStory(), w2 = makeStory(), w3 = makeStory(), w5 = makeStory()
const fa = makeStory<FlatProps>(), fb = makeStory<FlatProps>(), fc = makeStory<FlatProps>()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['SA = √5, AB = 2', 'M — середина SC']

// Плоский треугольник SPQ: равносторонний со стороной 2, T — середина SQ
const S3 = Math.sqrt(3)
const SPQ_PTS: Record<string, [number, number]> = { P: [0, 0], Q: [2, 0], S: [1, S3], T: [1.5, S3 / 2] }
const SPQ0: FlatProps = { pts: SPQ_PTS, order: ['P', 'Q', 'S'], extra: ['T'] }
const PQT0: FlatProps = { pts: SPQ_PTS, order: ['P', 'Q', 'T'], right: 'T' }

const task8Scenes: Scene[] = [
    condDraw3({
        text: COND8, colors: COL8, st: w0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: BASE, texts: [T2, TSA] }, wait: 1800 },
                { patch: { letters: [...BASE, 'O'], dots: [DO], segs: [SEG_SO], texts: [T2, TSA] }, wait: 1500 },
                { step: ch(rd('В правильной пирамиде высота падает в…', ['Центр основания', 'Вершину B', 'Середину стороны'], 'Основание — квадрат, высота SO идёт в точку пересечения диагоналей', 'Высота SO падает в центр O')), wait: 300 },
            ],
            m: [
                { patch: { letters: [...BASE, 'M'], dots: [DM], segs: [], texts: [T2, TSA] }, wait: 1800 },
            ],
            a: [
                { patch: { segs: [SEG_AD], texts: [T2, TSA] }, wait: 1500 },
            ],
        },
    }),
    {
        title: 'Строим сечение', next: 'Достраиваю плоскость', parts: [
            { t: 'say', text: 'Что за плоскость ADM', keep: true },
            padPart(pa, PA),
            fig(w1, { solid: PYR, extra: EX, letters: [...BASE, 'M'], dots: [DM], segs: [SEG_AD, SEG_BC] }, 800),
            deck(
                ch(rd('Прямые BC и AD в основании…', ['Параллельны', 'Перпендикулярны', 'Скрещиваются'], 'Противоположные стороны квадрата', 'BC параллельна AD')),
                pf(pa, [...PA, 'BC параллельна AD'], [2]),
                ch(rd('Тогда BC и плоскость ADM…', ['Параллельны', 'Пересекаются', 'BC лежит в ADM'], 'Прямая параллельна прямой из плоскости — значит, параллельна и плоскости', 'BC параллельна плоскости ADM')),
                pf(pa, [...PA, 'BC параллельна плоскости ADM'], [2]),
                line(<>Плоскость пересечёт грань SBC по прямой, параллельной <Mk c={C_SECOND}>BC</Mk></>, 2200),
                askTap({
                    st: w1, solid: PYR, extra: EX, prompt: <>Нажми на ребро, на которое <HandUnderline c={C_FIND}>упадёт</HandUnderline> прямая из M параллельно BC</>,
                    targets: [T('S', 'B'), T('B', 'C'), T('S', 'C')], answers: [0],
                    patch: () => ({ letters: [...BASE, 'M', 'E'], dots: [DM, DE], segs: [SEG_AD, SEG_BC, SEG_ME] }),
                    ok: () => 'Прямая из M параллельна BC и упрётся в SB: точка E',
                    why: () => 'Прямая идёт параллельно BC, это ребро она не пересечёт. Ищем SB',
                }),
            ),
        ],
    },
    {
        title: 'Пункт а): средняя линия', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Соединим A, D, M, E', keep: true },
            padPart(pa, [...PA, 'BC параллельна плоскости ADM']),
            fig(w2, { solid: PYR, extra: EX, letters: [...BASE, 'M', 'E'], dots: [DM, DE], segs: [SEG_AD, SEG_BC, SEG_ME, SEG_AE, SEG_DM], polys: [SECTION] }, 800),
            deck(
                ch(rd('M — середина SC, ME параллельна BC. Тогда ME — это…', ['Средняя линия △SBC', 'Медиана △SBC', 'Высота △SBC'], 'Отрезок через середину стороны параллельно другой стороне', 'ME — средняя линия')),
                pf(pa, [...PA, 'ME — средняя линия △SBC'], [2]),
                ch(rd('Значит, E — это…', ['Середина SB', 'Середина BC', 'Точка B'], 'Средняя линия делит и вторую сторону пополам', 'E — середина SB')),
                pf(pa, [...PA, 'E — середина SB'], [2]),
                ch(rd('Плоскость ADM делит SB пополам. Расстояния от S и B до неё…', ['Равны', 'Отличаются вдвое', 'Не связаны'], 'S и B лежат по разные стороны от плоскости на равных расстояниях от точки E', 'B и S равноудалены от ADM')),
            ),
        ],
    },
    {
        title: 'Пункт б): удобная точка', next: 'Смотрю на SPQ', parts: [
            { t: 'say', text: 'б) Расстояние от B до плоскости ADM', keep: true },
            padPart(pb, [...PA, 'BC параллельна плоскости ADM']),
            fig(w3, { solid: PYR, extra: EX, letters: [...BASE, 'M', 'E'], dots: [DM, DE], segs: [SEG_AD, SEG_BC, SEG_ME, SEG_AE, SEG_DM], polys: [SECTION] }, 800),
            deck(
                ch(rd('Все точки прямой BC от плоскости ADM находятся…', ['На одинаковом расстоянии', 'На разных расстояниях', 'Ближе к B'], 'BC параллельна плоскости', 'Расстояние везде одинаковое')),
                pf(pb, [...PA, 'BC параллельна ADM — берём любую точку BC'], [2]),
                line(<>Возьмём середины <Mk c={C_FIRST}>Q</Mk> ребра BC и <Mk c={C_FIRST}>P</Mk> ребра AD</>, 2200),
                upd(w3, { letters: [...BASE, 'M', 'E', 'P', 'Q'], dots: [DM, DE, DP, DQ], segs: [SEG_AD, SEG_BC, SEG_ME, SEG_PQ, SEG_SP, SEG_SQ], polys: [SECTION, TRI_SPQ] }),
                pause0(900),
                pf(pb, ['Q — середина BC, P — середина AD', 'Ищем расстояние от Q до ADM'], [1]),
            ),
        ],
    },
    {
        title: 'Треугольник SPQ', next: 'Ищу перпендикуляр', parts: [
            { t: 'say', text: 'Какой треугольник SPQ?', keep: true },
            padPart(pb, ['PQ = 2', 'BQ = 1, SB = SC = √5']),
            figOf(fa, SPQ0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Чему равно SQ? Q — середина BC, △SBC равнобедренный', ['$2$', '$\\sqrt{6}$', '$\\sqrt{5}$'], '$SQ^2 = 5 - 1 = 4$', 'SQ = 2')),
                upd(fa, { sides: [{ a: 'Q', b: 'S', color: C_FIRST, label: '2' }, { a: 'P', b: 'Q', color: C_SECOND, label: '2' }] }),
                pf(pb, ['PQ = 2', 'SQ = 2', 'SP = 2'], [1, 2]),
                ch(rd('Так же SP = 2. Значит, △SPQ…', ['Равносторонний', 'Прямоугольный', 'Тупоугольный'], 'Три стороны по 2', 'SPQ — равносторонний')),
                upd(fa, { sides: [{ a: 'Q', b: 'S', color: C_FIRST, label: '2' }, { a: 'P', b: 'Q', color: C_FIRST, label: '2' }, { a: 'P', b: 'S', color: C_FIRST, label: '2' }] }),
                line(<>T — середина <Mk c={C_FIRST}>SQ</Mk>. Соединим P и T</>, 2000),
                upd(fa, { sides: [{ a: 'Q', b: 'S', color: C_FIRST }, { a: 'P', b: 'T', color: C_SECOND, label: '' }] }),
                ch(rd('PT в равностороннем треугольнике — медиана, а значит и…', ['Высота', 'Диагональ', 'Радиус'], 'В равностороннем медиана, высота и биссектриса — одна прямая', 'PT перпендикулярна SQ')),
            ),
        ],
    },
    {
        title: 'Перпендикуляр QT', next: 'Считаю QT', parts: [
            { t: 'say', text: 'Докажем: QT ⊥ плоскости ADM', keep: true },
            padPart(pb, ['PT ⊥ SQ', 'ME параллельна BC']),
            fig(w5, { solid: PYR, extra: EX, letters: [...BASE, 'M', 'E', 'P', 'Q', 'T'], dots: [DM, DE, DP, DQ, DT], segs: [SEG_ME, SEG_PQ, SEG_SP, SEG_SQ, SEG_PT], polys: [SECTION, TRI_SPQ] }, 800),
            deck(
                askTap({
                    st: w5, solid: PYR, extra: EX, prompt: <>Нажми на прямую в плоскости ADM, которая <HandUnderline c={C_FIND}>перпендикулярна</HandUnderline> QT</>,
                    targets: [T('P', 'T'), T('P', 'Q'), T('S', 'P')], answers: [0],
                    patch: () => ({ segs: [SEG_ME, SEG_PQ, SEG_SP, SEG_SQ, { ...SEG_PT, w: 7 }, SEG_QT] }),
                    ok: () => 'PT ⊥ SQ, а QT лежит на SQ: значит, QT ⊥ PT',
                    why: () => 'Эта прямая не лежит в плоскости ADM. Ищем PT',
                }),
                pf(pb, ['QT ⊥ PT', 'ME параллельна BC'], [0]),
                ch(rd('Почему QT ⊥ ME? Медиана SQ равнобедренного △SBC — это…', ['Высота, SQ ⊥ BC, а ME параллельна BC', 'Биссектриса угла B', 'Равна ME'], 'SQ ⊥ BC и ME параллельна BC, значит SQ ⊥ ME', 'QT ⊥ ME')),
                pf(pb, ['QT ⊥ PT', 'QT ⊥ ME'], [1]),
                ch(rd('PT и ME пересекаются в T и лежат в ADM. Тогда QT перпендикулярна…', ['Всей плоскости ADM', 'Только PT', 'Плоскости ABC'], 'Признак: прямая перпендикулярна двум пересекающимся прямым плоскости', 'QT ⊥ плоскости ADM')),
                pf(pb, ['QT ⊥ плоскости ADM', 'Ищем длину QT'], [0]),
            ),
        ],
    },
    {
        title: 'Длина QT', next: 'Пункт б) готов', parts: [
            { t: 'say', text: 'QT — искомое расстояние', keep: true },
            padPart(pb, ['PQ = 2', 'QT ⊥ PT']),
            figOf(fb, SPQ0, (p) => <FlatTri {...p} />, 800),
            deck(
                upd(fb, { sides: [{ a: 'P', b: 'T', color: C_SECOND }, { a: 'Q', b: 'T', color: C_FIND }] }),
                ch(rd('Чему равна высота PT равностороннего треугольника со стороной 2?', ['$\\sqrt{3}$', '$2$', '$1$'], 'Сторона на корень из трёх, делим на два: $\\frac{2\\sqrt{3}}{2}$', 'PT = √3')),
                pf(pb, ['PQ = 2', 'PT = √3', 'QT ⊥ PT'], [1]),
            ),
            figOf(fc, PQT0, (p) => <FlatTri {...p} />, 800),
            deck(
                upd(fc, { sides: [{ a: 'P', b: 'Q', color: C_FIRST, label: '2' }, { a: 'P', b: 'T', color: C_SECOND, label: '√3' }, { a: 'Q', b: 'T', color: C_FIND, label: '?' }] }),
                ch(rd('По теореме Пифагора найдём катет QT', ['$1$', '$\\sqrt{7}$', '$\\sqrt{3}$'], '$QT^2 = 2^2 - (\\sqrt{3})^2 = 4 - 3 = 1$', 'QT = 1')),
                pf(pb, ['PQ = 2', 'PT = √3', 'QT = 1'], [2]),
                ch(rd('Расстояние от B до плоскости ADM равно…', ['$1$', '$2$', '$\\sqrt{3}$'], 'Так как BC параллельна плоскости, оно равно расстоянию от Q', 'Ответ: 1')),
            ),
            { t: 'remember', title: 'РАССТОЯНИЕ ДО ПЛОСКОСТИ', lines: ['Прямая параллельна плоскости — берём любую удобную точку', 'Ищем перпендикуляр к двум пересекающимся прямым плоскости', 'Длину находим из прямоугольного треугольника'] },
        ],
    },
]

const EQ: FlatProps = { pts: { A: [0, 0], B: [2, 0], C: [1, S3] }, order: ['A', 'B', 'C'], sides: [{ a: 'A', b: 'B', color: C_FIRST, label: '2' }, { a: 'B', b: 'C', color: C_FIRST, label: '2' }, { a: 'A', b: 'C', color: C_FIRST, label: '2' }] }

export const E14_TASK8: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида, расстояние от точки до плоскости',
    mascot: 'Расстояние до плоскости',
    last: 'Задача 8 решена',
    scenes: task8Scenes,
    trials: [
        t1('Чему равна высота равностороннего треугольника со стороной 2?', ['$\\sqrt{3}$', '$1$', '$2$'], '$\\sqrt{3}$', 'Сторона на корень из трёх, делим на два', wrap(<FlatTri {...EQ} />)),
        t1('BC параллельна плоскости ADM. Расстояние от Q до ADM равно 1. Чему равно расстояние от B?', ['$1$', '$2$', '$\\frac{1}{2}$'], '$1$', 'Все точки параллельной прямой одинаково далеки от плоскости', wrap(<SolidFig solid={PYR} extra={EX} letters={[...BASE, 'M', 'E', 'Q']} dots={[DM, DE, DQ]} polys={[SECTION]} segs={[SEG_AD, SEG_BC, SEG_ME]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты теперь относишься к расстояниям?', options: ['Держу дистанцию, но перпендикулярно', 'Ближе всего к ста баллам', 'Параллельно иду к цели', 'Мы с плоскостью на одной волне'], answer: 'Держу дистанцию, но перпендикулярно', hint: '', allCorrect: true, noHint: true },
    ],
}
void upd
