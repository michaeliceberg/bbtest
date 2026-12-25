'use client'

// ЕГЭ №14, задача 6 из видео (~1:58): прямоугольный параллелепипед, угол между прямой BC₁ и плоскостью A₁BC.
// Угол прямой и плоскости = угол между наклонной и её проекцией; перпендикуляр C₁H и признак перпендикулярности.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, box, deck, fig, figOf, line, makeStory, mid, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type V3,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'
import { FlatTri, type FlatProps } from './ege14Tasks5'

// Параллелепипед: AB = 6 (вглубь), BC = 15 (вправо), AA₁ = 8 (вверх). Масштаб: 15 → 1.
const BOX = { ...box(1, 0.62, 8 / 15, 230) } // глубина условная: так грань DCC₁D₁ читается
BOX.off = { ...BOX.off, H: [18, 6], D1: [-14, -8] }
const Vb = BOX.V
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const EX: Record<string, V3> = { H: lerp3(Vb.C, Vb.D1, 0.64) }
const ALL = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const PLANE = { pts: ['A1', 'B', 'C', 'D1'], color: C_PLANE, op: 0.25 }
const SEG_BC1 = { a: 'B', b: 'C1', color: C_FIRST, w: 6 }
const SEG_CD1 = { a: 'C', b: 'D1', color: C_SECOND, w: 5 }
const SEG_C1H = { a: 'C1', b: 'H', color: C_FIND, w: 5 }
const SEG_BH = { a: 'B', b: 'H', color: C_GREEN, w: 5 }
const SEG_BC = { a: 'B', b: 'C', color: C_GREEN, w: 5 }
const TXT = [
    { at: mid(Vb.A, Vb.B), text: '6', dx: -14, dy: 8, small: true },
    { at: mid(Vb.B, Vb.C), text: '15', dx: 0, dy: -14, small: true },
    { at: mid(Vb.A, Vb.A1), text: '8', dx: -14, dy: 0, small: true },
]

const COND6 = '{{c|Дан прямоугольный параллелепипед $ABCDA_1B_1C_1D_1$, у которого $AA_1 = 8$, $AB = 6$, $BC = 15$.}}\n{{a|Найдите угол между плоскостью $A_1BC$ и прямой $BC_1$.}}'
const COL6 = { c: C_SECOND, a: C_FIND }

// Плоские треугольники: C₁D₁C с высотой C₁H, и C₁HB
const D1C_PTS: Record<string, [number, number]> = { C1: [0, 0], D1: [6, 0], C: [0, 8], H: [3.84, 2.88] }
const D1C0: FlatProps = { pts: D1C_PTS, order: ['C', 'C1', 'D1'], extra: ['H'], sides: [], right: 'C1' }
const BH = Math.sqrt(17 * 17 - 4.8 * 4.8)
const HB_PTS: Record<string, [number, number]> = { H: [0, 0], B: [BH, 0], C1: [0, 4.8] }
const HB0: FlatProps = { pts: HB_PTS, order: ['C1', 'H', 'B'], sides: [], right: 'H', arc: { at: 'B', text: '?', color: C_FIND } }
const RT_PTS: Record<string, [number, number]> = { P: [0, 0], Q: [4, 0], R: [0, 3] }

const t0 = makeStory(), t1s = makeStory(), t2 = makeStory(), t3 = makeStory()
const fa = makeStory<FlatProps>(), fb = makeStory<FlatProps>()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['Нужно: угол BC₁ и плоскости A₁BC', 'B лежит в плоскости']

const task6Scenes: Scene[] = [
    condDraw3({
        text: COND6, colors: COL6, st: t0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: BOX, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: ALL }, wait: 1800 },
                { patch: { texts: TXT }, wait: 1600 },
                { step: ch(rd('Чему равно ребро CC₁?', ['8', '6', '15'], 'Боковые рёбра параллелепипеда равны: CC₁ = AA₁', 'CC₁ = 8')), wait: 400 },
            ],
            a: [
                { patch: { polys: [PLANE], segs: [SEG_BC1] }, wait: 2400 },
            ],
        },
    }),
    {
        title: 'Что нужно найти', next: 'Опускаю перпендикуляр', parts: [
            { t: 'say', text: 'Угол между прямой и плоскостью', keep: true },
            padPart(pa, PA.slice(0, 1)),
            fig(t1s, { solid: BOX, extra: EX, letters: ALL, polys: [PLANE], segs: [SEG_BC1] }, 800),
            deck(
                ch(rd('Точка B лежит в плоскости A₁BC?', ['Да', 'Нет'], 'B — одна из трёх точек, которые задают плоскость', 'B в плоскости')),
                pf(pa, PA, [1]),
                ch(rd('Какую точку прямой BC₁ нужно спроецировать на плоскость?', ['C₁', 'B', 'C'], 'B уже в плоскости, а C₁ — нет', 'Проецируем C₁')),
                pf(pa, [...PA, 'Угол = угол BC₁ с проекцией'], [2]),
            ),
        ],
    },
    {
        title: 'Перпендикуляр C₁H', next: 'Проекция найдена', parts: [
            { t: 'say', text: 'Проведём C₁H перпендикулярно CD₁', keep: true },
            padPart(pb, ['Нужно: C₁H ⊥ плоскости', 'C₁H ⊥ CD₁ по построению']),
            fig(t2, { solid: BOX, extra: EX, letters: [...ALL, 'H'], polys: [PLANE], segs: [SEG_BC1, SEG_CD1, SEG_C1H], rights: [{ at: 'H', u: 'C1', v: 'D1' }] }, 800),
            deck(
                line(<>Нужно показать: <Mk c={C_FIND}>C₁H</Mk> перпендикулярна двум прямым плоскости</>, 2600),
                askTap({
                    st: t2, solid: BOX, extra: EX, prompt: <>Нажми на прямую плоскости, к которой C₁H <HandUnderline c={C_FIND}>перпендикулярна по построению</HandUnderline></>,
                    targets: [T('C', 'D1'), T('A1', 'B'), T('B', 'C')], answers: [0],
                    patch: () => ({ segs: [SEG_BC1, SEG_CD1, SEG_C1H] }),
                    ok: () => 'C₁H перпендикулярна CD₁: мы так провели',
                    why: () => 'Ищем ту, к которой мы провели перпендикуляр',
                }),
                pf(pb, ['Нужно: C₁H ⊥ плоскости', 'C₁H ⊥ CD₁ по построению'], [1]),
                ch(rd('BC перпендикулярна грани DCC₁D₁. А C₁H лежит в этой грани. Значит, C₁H и BC…', ['Перпендикулярны', 'Параллельны', 'Равны'], 'Прямая, перпендикулярная грани, перпендикулярна любой прямой в ней', 'C₁H перпендикулярна BC')),
                upd(t2, { segs: [SEG_BC1, SEG_CD1, SEG_C1H, SEG_BC] }),
                pf(pb, ['Нужно: C₁H ⊥ плоскости', 'C₁H ⊥ CD₁', 'C₁H ⊥ BC'], [2]),
                ch(rd('CD₁ и BC пересекаются и лежат в плоскости A₁BC. Тогда C₁H…', ['Перпендикулярна плоскости', 'Лежит в плоскости', 'Параллельна плоскости'], 'Признак перпендикулярности прямой и плоскости', 'C₁H перпендикулярна плоскости')),
            ),
        ],
    },
    {
        title: 'Проекция и угол', next: 'Считаю стороны', parts: [
            { t: 'say', text: 'C₁H — перпендикуляр к плоскости', keep: true },
            padPart(pb, ['C₁H ⊥ плоскости']),
            fig(t3, { solid: BOX, extra: EX, letters: [...ALL, 'H'], polys: [PLANE], segs: [SEG_BC1, SEG_C1H, SEG_BH], rights: [{ at: 'H', u: 'C1', v: 'D1' }] }, 800),
            deck(
                ch(rd('Проекция точки C₁ на плоскость — это точка…', ['H', 'C', 'D₁'], 'Основание перпендикуляра из C₁', 'Проекция C₁ — это H')),
                pf(pb, ['C₁H ⊥ плоскости', 'Проекция BC₁ — это BH'], [1]),
                ch(rd('Угол между BC₁ и плоскостью — это угол между BC₁ и её проекцией. Какой это угол?', ['C₁BH', 'BC₁H', 'C₁HB'], 'Наклонная BC₁ и проекция BH сходятся в точке B', 'Нужен угол C₁BH')),
                upd(t3, { arcs: [{ at: 'B', u: 'C1', v: 'H', color: C_FIND, text: '?' }] }),
                ch(rd('Угол C₁HB — какой?', ['Прямой', 'Острый', 'Тупой'], 'C₁H перпендикулярна плоскости, значит и прямой BH в ней', 'Треугольник C₁HB прямоугольный')),
            ),
        ],
    },
    {
        title: 'Высота C₁H', next: 'Находим синус', parts: [
            { t: 'say', text: 'Найдём C₁H в треугольнике D₁C₁C', keep: true },
            padPart(pb, ['$D_1C_1 = 6$', '$CC_1 = 8$']),
            figOf(fa, D1C0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('Чему равна гипотенуза CD₁?', ['10', '14', '2'], 'Теорема Пифагора: 36 + 64 = 100', 'CD₁ = 10')),
                upd(fa, { sides: [{ a: 'C1', b: 'D1', color: C_SECOND, label: '6' }, { a: 'C1', b: 'C', color: C_FIRST, label: '8' }, { a: 'C', b: 'D1', color: C_GREEN, label: '10' }] }),
                pf(pb, ['$D_1C_1 = 6$', '$CC_1 = 8$', '$CD_1 = 10$'], [2]),
                ch(rd('C₁H — высота к гипотенузе. Чему она равна?', ['$\\frac{24}{5}$', '$\\frac{10}{24}$', '$\\frac{14}{5}$'], 'Произведение катетов делим на гипотенузу: $\\frac{6 \\cdot 8}{10}$', 'C₁H = 24/5')),
                pf(pb, ['$D_1C_1 = 6$', '$CC_1 = 8$', '$CD_1 = 10$', '$C_1H = \\frac{24}{5}$'], [3]),
            ),
        ],
    },
    {
        title: 'Синус угла', next: 'Пункт готов', parts: [
            { t: 'say', text: 'Найдём синус угла C₁BH', keep: true },
            padPart(pb, ['$C_1H = \\frac{24}{5}$', '$BC = 15$', '$CC_1 = 8$']),
            figOf(fb, HB0, (p) => <FlatTri {...p} />, 800),
            deck(
                ch(rd('В треугольнике BCC₁ катеты 15 и 8. Чему равна BC₁?', ['17', '23', '$\\sqrt{161}$'], '225 + 64 = 289, корень равен 17', 'BC₁ = 17')),
                upd(fb, { sides: [{ a: 'C1', b: 'B', color: C_FIRST, label: '17' }, { a: 'C1', b: 'H', color: C_FIND, label: '24/5' }] }),
                pf(pb, ['$C_1H = \\frac{24}{5}$', '$BC_1 = 17$'], [1]),
                ch(rd('Чему равен синус угла C₁BH?', ['$\\frac{24}{85}$', '$\\frac{17}{24}$', '$\\frac{85}{24}$'], 'Противолежащий катет делим на гипотенузу: $\\frac{24}{5}$ делим на 17', 'sin = 24/85')),
                pf(pb, ['$C_1H = \\frac{24}{5}$', '$BC_1 = 17$', '$\\sin = \\frac{24}{85}$'], [2]),
                ch(rd('Значит, угол равен…', ['$\\arcsin\\frac{24}{85}$', '$\\arccos\\frac{24}{85}$', '$\\operatorname{arctg}\\frac{24}{85}$'], 'Угол по синусу — это арксинус', 'Ответ: arcsin 24/85')),
            ),
            { t: 'remember', title: 'УГОЛ ПРЯМОЙ И ПЛОСКОСТИ', lines: ['Опускаем перпендикуляр из точки прямой на плоскость —', 'получаем проекцию.', 'Угол между прямой и проекцией — искомый'] },
        ],
    },
]

export const E14_TASK6: SceneLesson = {
    question: 'ЕГЭ 14: задача, параллелепипед, угол прямой BC₁ и плоскости',
    mascot: 'Угол прямой и плоскости',
    last: 'Задача 6 решена',
    scenes: task6Scenes,
    trials: [
        t1('C₁H перпендикулярна двум пересекающимся прямым плоскости. Что это значит?', ['C₁H перпендикулярна плоскости', 'C₁H лежит в плоскости', 'C₁H параллельна плоскости'], 'C₁H перпендикулярна плоскости', 'Признак перпендикулярности прямой и плоскости', wrap(<SolidFig solid={BOX} extra={EX} letters={[...ALL, 'H']} polys={[PLANE]} segs={[SEG_CD1, SEG_BC, SEG_C1H]} />)),
        t1('Катеты треугольника 3 и 4, гипотенуза 5. Чему равен синус угла Q?', ['$\\frac{3}{5}$', '$\\frac{5}{3}$', '$\\frac{4}{5}$'], '$\\frac{3}{5}$', 'Противолежащий катет делим на гипотенузу: 3 на 5', wrap(<FlatTri pts={RT_PTS} order={['R', 'P', 'Q']} right="P" arc={{ at: 'Q', text: '?', color: C_FIND }} sides={[{ a: 'P', b: 'R', color: C_FIRST, label: '3' }, { a: 'P', b: 'Q', color: C_SECOND, label: '4' }, { a: 'R', b: 'Q', color: C_GREEN, label: '5' }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты после этой наклонной?', options: ['Угол найден, проекция в кармане', 'Перпендикуляр к успеху построен', 'Из C₁ прямо в вуз', 'Я теперь острый угол, но в хорошем смысле'], answer: 'Угол найден, проекция в кармане', hint: '', allCorrect: true, noHint: true },
    ],
}
void HandUnderline
