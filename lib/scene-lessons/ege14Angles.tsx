'use client'

// ЕГЭ №14, теория: углы и расстояния в пространстве (SCENEWALK).
// Четыре урока: угол между скрещивающимися прямыми, угол между прямой и плоскостью, угол между плоскостями, расстояние от точки до плоскости.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import type { SceneLesson, SceneTrial } from './types'
import { padPart, pf, type PadState } from './ege14Tasks'
import {
    choice, cube, deck, fig, line, makeStory, mid, pause, pyramid, SolidFig, upd, askTap, T,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND, C_SHADOW,
    type V3,
} from './stereoKit'

const trial = (text: string, options: string[], answer: string, hint: string, figure: React.ReactNode): SceneTrial =>
    ({ tag: 'Углы', hideTag: true, text, options, answer, hint, figure, noHint: true })
const wrap = (n: React.ReactNode) => <div className="w-full pr-5 flex justify-center">{n}</div>
const CUBE = cube(150)
const VERTS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const FLOOR = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }
const PYR_EXTRA: Record<string, V3> = { O: [0.5, 0.5, 0], M: mid(pyramid().V.B, pyramid().V.C) }
const PYR_L = ['A', 'B', 'C', 'D', 'S']

// ===================== Урок 1. Угол между скрещивающимися прямыми =====================
const k1 = makeStory(), k2 = makeStory(), k3 = makeStory()
const AB1 = { a: 'A', b: 'B1', color: C_FIRST }
const BC1 = { a: 'B', b: 'C1', color: C_SECOND }
const skewScenes: Scene[] = [
    {
        title: 'Две прямые', next: 'Прямые скрещиваются', parts: [
            { t: 'say', text: 'Диагонали двух граней куба', keep: true },
            fig(k1, { solid: CUBE, letters: VERTS, segs: [AB1, BC1] }, 1800),
            deck(
                line(<><Mk c={C_FIRST}>AB₁</Mk> и <Mk c={C_SECOND}>BC₁</Mk>: найдём угол между ними</>),
                choice({ prompt: 'Они пересекаются?', options: ['Нет', 'Да'], correct: 'Нет', hint: 'AB₁ спереди слева, BC₁ сзади: общей точки нет', ok: 'Общей точки нет' }),
                choice({ prompt: 'А параллельны?', options: ['Нет', 'Да'], correct: 'Нет', hint: 'AB₁ идёт вверх-вглубь, а BC₁ вправо-вверх', ok: 'Направления разные: скрещиваются' }),
                line(<>Как мерить угол, если прямые <HandUnderline c={C_FIND}>не встречаются</HandUnderline>?</>),
            ),
        ],
    },
    {
        title: 'Сдвигаем прямую', next: 'Угол нашёл: 60°', parts: [
            { t: 'say', text: 'Сдвинем синюю прямую в точку A', keep: true },
            fig(k2, { solid: CUBE, letters: VERTS, segs: [AB1, BC1] }),
            deck(
                askTap({
                    st: k2, solid: CUBE, prompt: <>Нажми на диагональ грани из A, <HandUnderline c={C_FIND}>параллельную</HandUnderline> синей</>,
                    targets: [T('A', 'D1'), T('A', 'C'), T('A', 'B1'), T('A', 'A1'), T('A', 'D')],
                    answers: [0],
                    patch: () => ({ segs: [AB1, BC1, { a: 'A', b: 'D1', color: C_SECOND }], arcs: [{ at: 'A', u: 'B1', v: 'D1', color: C_FIND, text: '?' }] }),
                    ok: () => 'AD₁ идёт туда же, что BC₁',
                    why: (i) => i === 2 ? 'Это оранжевая' : i === 1 ? 'Это по полу, а синяя идёт вверх' : 'Не туда: синяя — диагональ грани',
                }),
                line('Теперь угол виден: он при вершине A'),
                upd(k2, { polys: [{ pts: ['A', 'B1', 'D1'], color: C_PLANE, op: 0.3 }], segs: [AB1, BC1, { a: 'A', b: 'D1', color: C_SECOND }, { a: 'B1', b: 'D1', color: C_GREEN }] }),
                pause(1500),
                choice({ prompt: 'Что за треугольник AB₁D₁?', options: ['Равносторонний', 'Прямоугольный', 'Тупоугольный'], correct: 'Равносторонний', hint: 'Все три стороны — диагонали граней куба', ok: 'Три диагонали граней, все равны' }),
                choice({ prompt: 'Чему равен угол?', options: ['60°', '45°', '90°'], correct: '60°', hint: 'Углы равностороннего треугольника', ok: '60°' }),
            ),
            { t: 'remember', title: 'УГОЛ МЕЖДУ СКРЕЩИВАЮЩИМИСЯ', lines: ['Одну прямую сдвигаем', 'в точку на другой', 'Мерим угол, который получился'] },
        ],
    },
    {
        title: 'Считаем числами', next: 'Тот же ответ числами', parts: [
            { t: 'say', text: 'Тот же угол числами', keep: true },
            fig(k3, { solid: CUBE, letters: VERTS, segs: [AB1, BC1] }),
            deck(
                line(<>Шагаем: <Mk c={C_FIRST}>AB₁</Mk> — 0 вправо, 1 вглубь, 1 вверх</>, 1800),
                line(<><Mk c={C_SECOND}>BC₁</Mk> — 1 вправо, 0 вглубь, 1 вверх</>, 1800),
                choice({ prompt: 'Умножаем: 0·1 + 1·0 + 1·1 =', options: ['1', '2', '0'], correct: '1', hint: 'Нули дают нули, остаётся 1 · 1', ok: 'Единица' }),
                choice({ prompt: 'Длина каждой диагонали?', options: ['$\\sqrt{2}$', '$2$', '$1$'], correct: '$\\sqrt{2}$', hint: '$1 + 1 = 2$, корень из 2', ok: 'Корень из 2' }),
                choice({ prompt: 'Косинус угла?', options: ['$\\frac{1}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$1$'], correct: '$\\frac{1}{2}$', hint: '1 делим на $\\sqrt{2} \\cdot \\sqrt{2} = 2$', ok: 'Косинус 1/2: угол 60°' }),
            ),
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_ANGLE_SKEW: SceneLesson = {
    question: 'ЕГЭ 14: угол между скрещивающимися прямыми',
    mascot: 'Угол между прямыми',
    last: 'Углы между прямыми покорены',
    scenes: skewScenes,
    trials: [
        trial('Угол между AA₁ и BC₁?', ['45°', '90°', '60°'], '45°', 'Сдвинем BC₁ в точку B: получится угол CBC₁ в квадрате', wrap(<SolidFig solid={CUBE} letters={VERTS} segs={[{ a: 'A', b: 'A1', color: C_FIRST }, BC1]} />)),
        trial('Угол между AB и CC₁?', ['90°', '45°', '0°'], '90°', 'CC₁ параллельна BB₁, а BB₁ под 90° к AB', wrap(<SolidFig solid={CUBE} letters={VERTS} segs={[{ a: 'A', b: 'B', color: C_FIRST }, { a: 'C', b: 'C1', color: C_SECOND }]} />)),
        trial('Угол между AC и A₁D₁?', ['45°', '90°', '60°'], '45°', 'A₁D₁ параллельна AD, а угол CAD — угол квадрата', wrap(<SolidFig solid={CUBE} letters={VERTS} segs={[{ a: 'A', b: 'C', color: C_FIRST }, { a: 'A1', b: 'D1', color: C_SECOND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Скрещивающиеся прямые встретились. И что?', options: ['Сдвинул одну и всё понял', 'Угол есть, а пересечения нет', 'Я бы тоже сдвинулся', 'Расходимся на 60°'], answer: 'Сдвинул одну и всё понял', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 2. Угол между прямой и плоскостью =====================
const PYR34 = pyramid(4 / 6, 150)
const l1 = makeStory(), l2 = makeStory(), l1p = makeStory<PadState>()
const PAD1 = ['Прямая SA', 'Основание ABCD']
const lineAngle: Scene[] = [
    {
        title: 'Тень прямой', next: 'Угол между прямой и тенью — понял', parts: [
            { t: 'say', text: 'Ребро SA пирамиды и её основание', keep: true },
            padPart(l1p, PAD1),
            fig(l1, { solid: PYR34, extra: PYR_EXTRA, letters: [...PYR_L, 'O'], polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }], segs: [{ a: 'S', b: 'A', color: C_FIRST }] }, 1800),
            deck(
                line(<>Угол между прямой и плоскостью — это угол между прямой и <HandUnderline c={C_FIND}>её тенью</HandUnderline></>, 2000),
                askTap({
                    st: l1, solid: PYR34, extra: PYR_EXTRA, prompt: <>Нажми на <Mk c={C_SECOND}>перпендикуляр</Mk> из S к основанию</>,
                    targets: [T('S', 'O'), T('S', 'B'), T('O', 'A'), T('S', 'A')],
                    answers: [0], ghost: [0],
                    patch: () => ({ segs: [{ a: 'S', b: 'A', color: C_FIRST }, { a: 'S', b: 'O', color: C_SECOND, dash: true }], rights: [{ at: 'O', u: 'S', v: 'A' }] }),
                    ok: () => 'SO — высота, она падает под 90°',
                    why: (i) => i === 3 ? 'Это сама прямая SA' : 'Нужен отрезок из S строго вниз',
                }),
                pf(l1p, [...PAD1, 'SO ⊥ основанию'], [2]),
                askTap({
                    st: l1, solid: PYR34, extra: PYR_EXTRA, prompt: <>Нажми на <HandUnderline c={C_SHADOW}>тень</HandUnderline> прямой SA на основании</>,
                    targets: [T('O', 'A'), T('A', 'B'), T('S', 'O'), T('S', 'A')],
                    answers: [0], ghost: [0],
                    patch: () => ({ segs: [{ a: 'S', b: 'A', color: C_FIRST }, { a: 'S', b: 'O', color: C_SECOND, dash: true }, { a: 'O', b: 'A', color: C_SHADOW, dash: true }], arcs: [{ at: 'A', u: 'S', v: 'O', color: C_FIND, text: '?', label: [-44, -10] }] }),
                    ok: () => 'OA — тень: от основания высоты до A',
                    why: (i) => i === 3 ? 'Это сама прямая, а нужна её тень' : i === 2 ? 'Это высота' : 'Тень идёт из O в A',
                }),
                pf(l1p, [...PAD1, 'SO ⊥ основанию', 'OA — тень SA'], [3]),
                line('Угол между SA и основанием — угол SAO'),
                pf(l1p, [...PAD1, 'SO ⊥ основанию', 'OA — тень SA', 'SO = 4', 'OA = 3'], [4, 5]),
                line('SO = 4, OA = 3'),
                choice({ prompt: 'Чему равна SA?', options: ['5', '7', '$\\sqrt{7}$'], correct: '5', hint: 'Прямоугольный треугольник SOA, катеты 3 и 4', ok: '$\\sqrt{9+16} = 5$' }),
                choice({ prompt: 'Синус угла SAO?', options: ['$\\frac{4}{5}$', '$\\frac{3}{5}$', '$\\frac{4}{3}$'], correct: '$\\frac{4}{5}$', hint: 'Синус — противолежащий катет SO на гипотенузу SA', ok: 'Синус 4/5' }),
            ),
            { t: 'remember', title: 'ПРЯМАЯ И ПЛОСКОСТЬ', lines: ['Опускаем перпендикуляр SO', 'Тень — отрезок OA', 'Угол — между SA и тенью OA'] },
        ],
    },
    {
        title: 'В кубе', next: 'В кубе тоже понял', parts: [
            { t: 'say', text: 'Диагональ грани AD₁ и пол куба', keep: true },
            fig(l2, { solid: CUBE, letters: VERTS, polys: [FLOOR], segs: [{ a: 'A', b: 'D1', color: C_FIRST }] }, 1800),
            deck(
                askTap({
                    st: l2, solid: CUBE, prompt: <>Нажми на <HandUnderline c={C_SHADOW}>тень</HandUnderline> диагонали AD₁ на полу</>,
                    targets: [T('A', 'D'), T('D', 'D1'), T('A', 'B'), T('A', 'C')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'D1', color: C_FIRST }, { a: 'D', b: 'D1', color: C_SECOND }, { a: 'A', b: 'D', color: C_SHADOW }], rights: [{ at: 'D', u: 'D1', v: 'A' }], arcs: [{ at: 'A', u: 'D1', v: 'D', color: C_FIND, text: '?' }] }),
                    ok: () => 'Тень — ребро AD: D₁ стоит ровно над D',
                    why: (i) => i === 1 ? 'Это перпендикуляр, не тень' : 'Тень идёт из A под точку D₁',
                }),
                choice({ prompt: 'Чему равен угол D₁AD?', options: ['45°', '30°', '60°'], correct: '45°', hint: 'Катеты DD₁ и AD равны — рёбра куба', ok: 'Равнобедренный прямоугольный: 45°' }),
            ),
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_ANGLE_LINE: SceneLesson = {
    question: 'ЕГЭ 14: угол между прямой и плоскостью',
    mascot: 'Прямая и тень',
    last: 'Углы с плоскостью покорены',
    scenes: lineAngle,
    trials: [
        trial('Угол между CD₁ и полом куба?', ['45°', '60°', '90°'], '45°', 'Тень — CD, перпендикуляр DD₁: катеты равны', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR]} segs={[{ a: 'C', b: 'D1', color: C_FIRST }, { a: 'C', b: 'D', color: C_GREEN }, { a: 'D', b: 'D1', color: C_SECOND }]} />)),
        trial('SO = 3, OA = 4. Чему равен косинус угла SAO?', ['$\\frac{4}{5}$', '$\\frac{3}{5}$', '$\\frac{3}{4}$'], '$\\frac{4}{5}$', 'SA = 5, косинус — прилежащий катет на гипотенузу', wrap(<SolidFig solid={pyramid(3 / 4, 150)} extra={PYR_EXTRA} letters={[...PYR_L, 'O']} segs={[{ a: 'S', b: 'A', color: C_FIRST }, { a: 'S', b: 'O', color: C_SECOND, dash: true }, { a: 'O', b: 'A', color: C_GREEN, dash: true }]} />)),
        trial('Угол между AA₁ и полом?', ['90°', '45°', '0°'], '90°', 'AA₁ стоит на полу под 90°', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR]} segs={[{ a: 'A', b: 'A1', color: C_FIRST }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Где теперь твоя тень?', options: ['Под перпендикуляром, как положено', 'Падает на 100 баллов', 'Рядом, и она нормального угла', 'Тень ушла, остался я'], answer: 'Под перпендикуляром, как положено', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 3. Угол между плоскостями =====================
const m1 = makeStory(), m2 = makeStory()
const SLANT = { pts: ['A', 'B', 'C1', 'D1'], color: C_FIRST, op: 0.3 }
const planesAngle: Scene[] = [
    {
        title: 'Перпендикуляры к линии', next: 'Угол между плоскостями нашёл', parts: [
            { t: 'say', text: 'Пол и наклонное сечение ABC₁D₁', keep: true },
            fig(m1, { solid: CUBE, letters: VERTS, polys: [FLOOR, SLANT] }, 1800),
            deck(
                askTap({
                    st: m1, solid: CUBE, prompt: <>Нажми на линию, где плоскости <HandUnderline c={C_FIND}>встречаются</HandUnderline></>,
                    targets: [T('A', 'B'), T('D1', 'C1'), T('A', 'D1'), T('B', 'C1')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'B', color: C_FIND, w: 7 }] }),
                    ok: () => 'AB — общая линия пола и сечения',
                    why: (i) => i === 1 ? 'Это на потолке, пол её не касается' : 'Это лежит только в сечении',
                }),
                askTap({
                    st: m1, solid: CUBE, prompt: <>Нажми на в полу ребро, <Mk c={C_SECOND}>перпендикулярное</Mk> AB</>,
                    targets: [T('A', 'D'), T('C', 'D'), T('A', 'B')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'B', color: C_FIND, w: 7 }, { a: 'A', b: 'D', color: C_SECOND }], rights: [{ at: 'A', u: 'B', v: 'D' }] }),
                    ok: () => 'AD стоит под 90° к AB',
                    why: (i) => i === 2 ? 'Это сама линия AB' : 'Это ребро не под 90° к AB',
                }),
                askTap({
                    st: m1, solid: CUBE, prompt: <>И в сечении — <Mk c={C_GREEN}>тоже под 90°</Mk> к AB</>,
                    targets: [T('A', 'D1'), T('B', 'C1'), T('D1', 'C1')],
                    answers: [0, 1],
                    patch: () => ({ segs: [{ a: 'A', b: 'B', color: C_FIND, w: 7 }, { a: 'A', b: 'D', color: C_SECOND }, { a: 'A', b: 'D1', color: C_GREEN }], rights: [{ at: 'A', u: 'B', v: 'D' }, { at: 'A', u: 'B', v: 'D1' }], arcs: [{ at: 'A', u: 'D', v: 'D1', color: C_FIND, text: '?' }] }),
                    ok: () => 'AD₁ тоже под 90° к AB',
                    why: () => 'Это параллельно AB',
                }),
                line('Угол между плоскостями — угол между AD и AD₁'),
                choice({ prompt: 'Чему равен угол DAD₁?', options: ['45°', '30°', '60°'], correct: '45°', hint: 'Катеты DD₁ и AD равны', ok: 'Равнобедренный прямоугольный: 45°' }),
            ),
            { t: 'remember', title: 'УГОЛ МЕЖДУ ПЛОСКОСТЯМИ', lines: ['Берём линию, где они встречаются', 'В каждой плоскости — перпендикуляр к ней', 'Угол между перпендикулярами'] },
        ],
    },
    {
        title: 'Через площади', next: 'Угол через площади — есть', parts: [
            { t: 'say', text: 'Тот же угол через площади. Ребро куба 2', keep: true },
            fig(m2, { solid: CUBE, letters: VERTS, polys: [FLOOR, SLANT] }, 1800),
            deck(
                line(<>Сечение ABC₁D₁ — <Mk c={C_FIRST}>прямоугольник</Mk> 2 на 2√2</>),
                choice({ prompt: 'Площадь сечения?', options: ['$4\\sqrt{2}$', '$4$', '$8$'], correct: '$4\\sqrt{2}$', hint: '$2 \\cdot 2\\sqrt{2}$', ok: '$2 \\cdot 2\\sqrt{2} = 4\\sqrt{2}$' }),
                line(<>Его тень на полу — <Mk c={C_PLANE}>квадрат</Mk></>),
                choice({ prompt: 'Площадь тени?', options: ['4', '2', '8'], correct: '4', hint: 'Квадрат 2 на 2', ok: '2 · 2 = 4' }),
                choice({ prompt: 'Косинус угла?', options: ['$\\frac{\\sqrt{2}}{2}$', '$\\frac{1}{2}$', '$\\sqrt{2}$'], correct: '$\\frac{\\sqrt{2}}{2}$', hint: 'Площадь тени делим на площадь сечения: $\\frac{4}{4\\sqrt{2}}$', ok: 'Косинус √2/2: угол 45°' }),
            ),
            { t: 'remember', title: 'ЧЕРЕЗ ПЛОЩАДИ', lines: ['Площадь тени 4,', 'площадь сечения 4√2', 'Косинус: 4 делим на 4√2 → угол 45°'] },
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_ANGLE_PLANES: SceneLesson = {
    question: 'ЕГЭ 14: угол между плоскостями',
    mascot: 'Угол между плоскостями',
    last: 'Углы между плоскостями покорены',
    scenes: planesAngle,
    trials: [
        trial('Площадь тени 3, площадь сечения 6. Косинус угла?', ['$\\frac{1}{2}$', '$2$', '$\\frac{1}{3}$'], '$\\frac{1}{2}$', 'Тень делим на сечение', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, SLANT]} />)),
        trial('Угол между гранью ABB₁A₁ и полом?', ['90°', '45°', '60°'], '90°', 'AA₁ стоит на полу под 90°', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, { pts: ['A', 'B', 'B1', 'A1'], color: C_FIRST, op: 0.3 }]} segs={[{ a: 'A', b: 'A1', color: C_FIND }]} />)),
        trial('Угол между гранью A₁B₁C₁D₁ и полом?', ['0°', '90°', '45°'], '0°', 'Параллельные плоскости', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, { pts: ['A1', 'B1', 'C1', 'D1'], color: C_FIRST, op: 0.3 }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Под каким углом ты к вузу?', options: ['Ровно 90°: прямо к цели', '45°: уверенно и по диагонали', 'Параллельно, но догоню', 'Через площади тоже дойду'], answer: 'Ровно 90°: прямо к цели', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 4. Расстояние от точки до плоскости =====================
const PYR_H = pyramid(4 / 6, 150)
const foot = (): V3 => {
    const O: V3 = [0.5, 0.5, 0], S = PYR_H.V.S, M = PYR_EXTRA.M
    const d: V3 = [S[0] - M[0], S[1] - M[1], S[2] - M[2]]
    const t = ((O[0] - M[0]) * d[0] + (O[1] - M[1]) * d[1] + (O[2] - M[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])
    return [M[0] + t * d[0], M[1] + t * d[1], M[2] + t * d[2]]
}
const DIST_EXTRA: Record<string, V3> = { ...PYR_EXTRA, H: foot() }
const d1 = makeStory(), d2 = makeStory(), d3 = makeStory()
const BACK = { pts: ['B', 'C', 'C1', 'B1'], color: C_FIRST, op: 0.3 }
const distScenes: Scene[] = [
    {
        title: 'Перпендикуляр к плоскости', next: 'Расстояние — по перпендикуляру', parts: [
            { t: 'say', text: 'От точки O до боковой грани SBC', keep: true },
            fig(d1, { solid: PYR_H, extra: DIST_EXTRA, letters: [...PYR_L, 'O', 'M'], polys: [{ pts: ['S', 'B', 'C'], color: C_FIRST, op: 0.3 }], segs: [{ a: 'S', b: 'O', color: C_SECOND, dash: true }, { a: 'O', b: 'M', color: C_GREEN, dash: true }, { a: 'S', b: 'M', color: C_FIRST }] }, 1800),
            deck(
                line(<>Расстояние — это <HandUnderline c={C_FIND}>отрезок под 90°</HandUnderline> к грани</>, 2000),
                askTap({
                    st: d1, solid: PYR_H, extra: DIST_EXTRA, prompt: <>Нажми на отрезок из O, <Mk c={C_FIND}>перпендикулярный</Mk> SM</>,
                    targets: [T('O', 'H'), T('O', 'M'), T('S', 'O'), T('S', 'M')],
                    answers: [0],
                    patch: () => ({ letters: [...PYR_L, 'O', 'M', 'H'], segs: [{ a: 'S', b: 'O', color: C_SECOND, dash: true }, { a: 'O', b: 'M', color: C_GREEN, dash: true }, { a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'H', color: C_FIND, w: 7, dash: true }], rights: [{ at: 'H', u: 'O', v: 'S' }] }),
                    ok: () => 'OH ⊥ SM: это и есть расстояние до грани',
                    why: (i) => i === 3 ? 'Это сама SM' : 'Он не перпендикулярен SM',
                }),
                line('SO = 4, OM = 3, SM = 5'),
                choice({ prompt: 'Площадь треугольника SOM?', options: ['6', '12', '7'], correct: '6', hint: 'Катеты 3 и 4, площадь пополам', ok: '$\\frac{3 \\cdot 4}{2} = 6$' }),
                choice({ prompt: 'Та же площадь через SM и OH. Чему равен OH?', options: ['$\\frac{12}{5}$', '$\\frac{5}{12}$', '$2$'], correct: '$\\frac{12}{5}$', hint: 'Площадь 6 — это SM на OH пополам, значит 5 · OH = 12', ok: '5 · OH = 3 · 4, значит OH = 12/5' }),
            ),
            { t: 'remember', title: 'РАССТОЯНИЕ ДО ГРАНИ', lines: ['Перпендикуляр к грани — высота в треугольнике', 'Катеты 3 и 4, гипотенуза 5', 'Высота 12/5: катеты 3 · 4 = 12, делим на 5'] },
        ],
    },
    {
        title: 'Параллельная прямая', next: 'Параллельную прямую понял', parts: [
            { t: 'say', text: 'Ребро куба 5. Прямая AD параллельна задней грани', keep: true },
            fig(d2, { solid: CUBE, letters: VERTS, polys: [BACK], segs: [{ a: 'A', b: 'D', color: C_SECOND }] }, 1800),
            deck(
                line(<>От любой точки AD расстояние <HandUnderline c={C_FIND}>одинаковое</HandUnderline></>, 1800),
                askTap({
                    st: d2, solid: CUBE, prompt: <>Нажми на отрезок от <Mk c={C_SECOND}>A</Mk> к задней грани под 90°</>,
                    targets: [T('A', 'B'), T('A', 'A1'), T('A', 'D'), T('A', 'C')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'D', color: C_SECOND }, { a: 'A', b: 'B', color: C_FIND, w: 7 }] }),
                    ok: () => 'AB упирается в заднюю грань под 90°',
                    why: (i) => i === 3 ? 'Это диагональ пола, она наклонная' : 'Он не идёт в заднюю грань',
                }),
                askTap({
                    st: d2, solid: CUBE, prompt: <>А от точки <Mk c={C_SECOND}>D</Mk>?</>,
                    targets: [T('D', 'C'), T('D', 'D1'), T('D', 'A'), T('D', 'B')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'D', color: C_SECOND }, { a: 'A', b: 'B', color: C_FIND, w: 7 }, { a: 'D', b: 'C', color: C_FIND, w: 7 }] }),
                    ok: () => 'DC такой же длины',
                    why: (i) => i === 3 ? 'Это диагональ пола' : 'Он не идёт в заднюю грань',
                }),
                choice({ prompt: 'Расстояние от AD до задней грани?', options: ['5', '$5\\sqrt{2}$', '10'], correct: '5', hint: 'Оба отрезка — рёбра куба', ok: 'Ребро куба: 5' }),
            ),
            { t: 'remember', title: 'ПАРАЛЛЕЛЬНАЯ ПРЯМАЯ', lines: ['Любая точка прямой одинаково далеко', 'Берём ту, откуда проще', 'Ребро 5 → расстояние 5'] },
        ],
    },
    {
        title: 'Через объём', next: 'Объёмный способ — мой', parts: [
            { t: 'say', text: 'Ребро куба 6. Расстояние от A до плоскости A₁BD', keep: true },
            fig(d3, { solid: CUBE, letters: VERTS, polys: [{ pts: ['A1', 'B', 'D'], color: C_FIRST, op: 0.35 }], segs: [{ a: 'A', b: 'A1', color: C_SECOND }] }, 1800),
            deck(
                line(<>Объём пирамиды <Mk c={C_FIND}>AA₁BD</Mk> посчитаем двумя способами</>, 2000),
                upd(d3, { polys: [{ pts: ['A', 'B', 'D'], color: C_PLANE, op: 0.4 }] }),
                choice({ prompt: 'Основание ABD, площадь?', options: ['18', '36', '12'], correct: '18', hint: 'Половина квадрата 6 на 6', ok: '$\\frac{6 \\cdot 6}{2} = 18$' }),
                choice({ prompt: 'Объём с высотой AA₁ = 6?', options: ['36', '108', '18'], correct: '36', hint: 'Треть от основания на высоту', ok: '$\\frac{18 \\cdot 6}{3} = 36$' }),
                upd(d3, { polys: [{ pts: ['A1', 'B', 'D'], color: C_FIRST, op: 0.4 }] }),
                line('Теперь основание — A₁BD, равносторонний со стороной 6√2'),
                choice({ prompt: 'Площадь A₁BD?', options: ['$18\\sqrt{3}$', '$36$', '$18$'], correct: '$18\\sqrt{3}$', hint: '$\\frac{\\sqrt{3}}{4} \\cdot 72$', ok: '$\\frac{\\sqrt{3}}{4} \\cdot 72 = 18\\sqrt{3}$' }),
                choice({ prompt: 'Расстояние от A: $\\frac{18\\sqrt{3} \\cdot d}{3} = 36$', options: ['$2\\sqrt{3}$', '$6$', '$3\\sqrt{3}$'], correct: '$2\\sqrt{3}$', hint: '$d = \\frac{108}{18\\sqrt{3}} = \\frac{6}{\\sqrt{3}}$', ok: '$d = 2\\sqrt{3}$' }),
            ),
            { t: 'remember', title: 'ЧЕРЕЗ ОБЪЁМ', lines: ['Объём один, а основания два', '18 · 6 = 108, делим на 3 → 36', 'Площадь 18√3, тот же объём 36 → d = 2√3'] },
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_DIST_PLANE: SceneLesson = {
    question: 'ЕГЭ 14: расстояние от точки до плоскости',
    mascot: 'Расстояние до плоскости',
    last: 'Расстояния до плоскости покорены',
    scenes: distScenes,
    trials: [
        trial('Ребро куба 4. Расстояние от A до грани DCC₁D₁?', ['4', '$4\\sqrt{2}$', '2'], '4', 'AD — ребро под 90° к этой грани', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[{ pts: ['D', 'C', 'C1', 'D1'], color: C_FIRST, op: 0.3 }]} segs={[{ a: 'A', b: 'D', color: C_FIND }]} />)),
        trial('Катеты 6 и 8, гипотенуза 10. Высота к гипотенузе?', ['$4{,}8$', '$7$', '$5$'], '$4{,}8$', 'Катеты 6 · 8 = 48, делим на гипотенузу 10', wrap(<SolidFig solid={PYR_H} extra={DIST_EXTRA} letters={[...PYR_L, 'O', 'M', 'H']} segs={[{ a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'H', color: C_FIND, dash: true }]} />)),
        trial('Расстояние от точки до плоскости — это…', ['Перпендикуляр к ней', 'Любая наклонная', 'Самый длинный отрезок'], 'Перпендикуляр к ней', 'Перпендикуляр короче любой наклонной', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR]} segs={[{ a: 'A1', b: 'A', color: C_FIND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как далеко ты от ста баллов?', options: ['Один перпендикуляр', 'Ровно 12/5, и я там', 'Параллельно моей цели', 'Уже на плоскости победителей'], answer: 'Один перпендикуляр', hint: '', allCorrect: true, noHint: true },
    ],
}
