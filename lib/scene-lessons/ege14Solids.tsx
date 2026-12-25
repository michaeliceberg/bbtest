'use client'

// ЕГЭ №14, теория: многогранники и тела вращения (SCENEWALK). Три урока: куб и параллелепипед, призма и пирамида, конус, цилиндр, шар.
// Правила: только числа, без общих формул с буквами; фигура стоит, меняется подсветка; ответы перемешивает движок.

import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk, DARK, FONT, bounce } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import type { SceneLesson, SceneTrial } from './types'
import {
    ack, box, choice, cube, deck, fig, line, makeStory, pause, prism3, pyramid, SolidFig, upd, askTap, T,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND, figOf,
    type FigProps, type Solid, type V3, mid,
} from './stereoKit'

const trial = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ tag: 'Фигуры', hideTag: true, text, options, answer, hint, figure, noHint: !figure && false })
const wrap = (n: React.ReactNode) => <div className="w-full pr-5 flex justify-center">{n}</div>

// ===================== Урок 1. Куб и параллелепипед =====================
const CUBE = cube(150)
const VERTS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const allEdges = (s: Solid, color: string) => s.edges.map(([a, b]) => ({ a, b, color, w: 5 }))
const FACES = CUBE.faces.map((pts) => ({ pts, color: C_PLANE, op: 0.3 }))
const c1 = makeStory(), c2 = makeStory(), c3 = makeStory(), c4 = makeStory(), c5 = makeStory()
const BOX = box(0.5, 0.75, 1.5, 120)   // 2 × 3 × 6 в одном масштабе
const BOX_TXT: FigProps['texts'] = [
    { at: [0.25, 0, 0], text: '2', dy: 24, color: C_SECOND }, { at: [0, 0.375, 0], text: '3', dx: -26, dy: 6, color: C_GREEN }, { at: [0, 0, 0.75], text: '6', dx: -24, color: C_FIRST },
]
const CUBE_DIAG_EXTRA: Record<string, V3> = {}

const cubeScenes: Scene[] = [
    {
        title: 'Из чего куб', next: 'Вершины, рёбра, грани — вижу', parts: [
            { t: 'say', text: 'Это куб', keep: true },
            fig(c1, { solid: CUBE, letters: [] }),
            deck(
                line('Узлы — это вершины'),
                upd(c1, { letters: VERTS }),
                pause(2400),
                choice({ prompt: 'Сколько вершин?', options: ['8', '6', '12'], correct: '8', hint: '4 внизу и 4 вверху', ok: 'Четыре внизу и четыре вверху' }),
                line('Отрезки между узлами — рёбра'),
                upd(c1, { segs: allEdges(CUBE, C_FIRST) }),
                pause(1800),
                choice({ prompt: 'Сколько рёбер?', options: ['12', '8', '6'], correct: '12', hint: '4 на полу, 4 на потолке и 4 стойки', ok: 'Пол, потолок и четыре стойки' }),
                line('Плоские «стенки» — грани'),
                upd(c1, { segs: [], polys: FACES }),
                pause(1800),
                choice({ prompt: 'Сколько граней?', options: ['6', '4', '8'], correct: '6', hint: 'Пол, потолок и четыре стены', ok: 'Пол, потолок и четыре стены' }),
                line(<>Грани куба — одинаковые <Mk c={C_GREEN}>квадраты</Mk></>),
            ),
        ],
    },
    {
        title: 'Объём куба', next: 'Объём считаю', parts: [
            { t: 'say', text: 'Ребро куба равно 2', keep: true },
            fig(c2, { solid: CUBE, letters: VERTS, texts: [{ at: [0.5, 0, 0], text: '2', dy: 24, color: C_SECOND }] }),
            deck(
                line(<>Объём — это <HandUnderline c={C_FIND}>основание</HandUnderline> на высоту</>),
                ack('Понял, основание на высоту'),
                upd(c2, { polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.4 }] }),
                choice({ prompt: 'Площадь пола?', options: ['4', '8', '6'], correct: '4', hint: 'Пол — квадрат 2 на 2', ok: '2 · 2 = 4' }),
                upd(c2, { segs: [{ a: 'A', b: 'A1', color: C_FIRST }] }),
                choice({ prompt: 'Объём куба?', options: ['8', '6', '16'], correct: '8', hint: '4 · 2', ok: '4 · 2 = 8' }),
            ),
            { t: 'remember', title: 'ОБЪЁМ', lines: ['Основание на высоту', 'Куб с ребром 2:', '2 · 2 · 2 = 8'] },
        ],
    },
    {
        title: 'Диагональ квадрата', next: 'Диагональ пола знаю', parts: [
            { t: 'say', text: 'Ребро куба равно 2', keep: true },
            fig(c3, { solid: CUBE, letters: VERTS, texts: [{ at: [0.5, 0, 0], text: '2', dy: 24, color: C_SECOND }] }),
            deck(
                askTap({
                    st: c3, solid: CUBE, prompt: <>Нажми на <HandUnderline c={C_FIND}>диагональ</HandUnderline> пола</>,
                    targets: [T('A', 'C'), T('B', 'D'), T('A', 'B'), T('A', 'D'), T('A', 'A1')],
                    answers: [0, 1],
                    patch: (i) => ({ segs: [{ a: 'A', b: 'C', color: C_FIND }, ...(i === 1 ? [{ a: 'B', b: 'D', color: C_FIND }] : [])] }),
                    ok: () => 'Диагональ пола — из угла в противоположный',
                    why: (i) => i === 4 ? 'Это стойка. Нужна линия по полу' : 'Это сторона квадрата, а не диагональ',
                }),
                upd(c3, { segs: [{ a: 'A', b: 'C', color: C_FIND }, { a: 'A', b: 'D', color: C_SECOND }, { a: 'D', b: 'C', color: C_SECOND }], rights: [{ at: 'D', u: 'A', v: 'C' }] }),
                line('Прямоугольный треугольник'),
                choice({ prompt: 'Диагональ пола?', options: ['$2\\sqrt{2}$', '$4$', '$2$'], correct: '$2\\sqrt{2}$', hint: '$2^2 + 2^2 = 8$, корень из 8', ok: '$\\sqrt{4+4} = 2\\sqrt{2}$' }),
            ),
        ],
    },
    {
        title: 'Диагональ куба', next: 'Диагональ куба посчитал', parts: [
            { t: 'say', text: 'Теперь диагональ самого куба', keep: true },
            fig(c4, { solid: CUBE, letters: VERTS, segs: [{ a: 'A', b: 'C', color: C_SECOND }], texts: [{ at: [0.5, 0, 0], text: '2', dy: 24, color: C_SECOND }] }),
            deck(
                askTap({
                    st: c4, solid: CUBE, prompt: <>Нажми на <HandUnderline c={C_FIND}>диагональ куба</HandUnderline>: из A в C₁</>,
                    targets: [T('A', 'C1'), T('A', 'B1'), T('A', 'A1'), T('C', 'C1'), T('B', 'D1')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'C', color: C_SECOND }, { a: 'A', b: 'C1', color: C_FIND }, { a: 'C', b: 'C1', color: C_GREEN }], rights: [{ at: 'C', u: 'A', v: 'C1' }] }),
                    ok: () => 'AC₁ проходит сквозь весь куб',
                    why: (i) => i === 1 ? 'Это диагональ грани, не куба' : 'Это ребро. Нужна линия сквозь куб',
                }),
                line('Снова прямоугольный треугольник'),
                choice({ prompt: 'Чему равна диагональ куба?', options: ['$2\\sqrt{3}$', '$2\\sqrt{2}$', '$6$'], correct: '$2\\sqrt{3}$', hint: 'Катеты $2\\sqrt{2}$ и 2: $8 + 4 = 12$', ok: '$\\sqrt{8+4} = 2\\sqrt{3}$' }),
                ack('Понял, диагональ куба — корень из 12'),
            ),
            { t: 'remember', title: 'ДИАГОНАЛЬ КУБА', lines: ['Ребро 2:', 'диагональ пола 2√2', 'диагональ куба 2√3'] },
        ],
    },
    {
        title: 'Поверхность куба', next: 'Поверхность знаю', parts: [
            { t: 'say', text: 'Ребро куба равно 2', keep: true },
            fig(c5, { solid: CUBE, letters: VERTS, texts: [{ at: [0.5, 0, 0], text: '2', dy: 24, color: C_SECOND }], polys: FACES }),
            deck(
                choice({ prompt: 'Площадь одной грани?', options: ['4', '2', '8'], correct: '4', hint: 'Квадрат 2 на 2', ok: '2 · 2 = 4' }),
                choice({ prompt: 'Площадь всей поверхности?', options: ['24', '16', '12'], correct: '24', hint: 'Граней шесть', ok: '6 · 4 = 24' }),
                upd(c5, { polys: [{ pts: ['A', 'B', 'B1', 'A1'], color: C_FIRST, op: 0.35 }, { pts: ['D', 'C', 'C1', 'D1'], color: C_FIRST, op: 0.35 }, { pts: ['A', 'D', 'D1', 'A1'], color: C_FIRST, op: 0.35 }, { pts: ['B', 'C', 'C1', 'B1'], color: C_FIRST, op: 0.35 }] }),
                line(<>А <HandUnderline c={C_FIRST}>боковая</HandUnderline> — без пола и потолка</>),
                choice({ prompt: 'Площадь боковой поверхности?', options: ['16', '24', '8'], correct: '16', hint: 'Четыре стены по 4', ok: '4 · 4 = 16' }),
            ),
            { t: 'remember', title: 'ПОВЕРХНОСТЬ', lines: ['Полная — все 6 граней: 24', 'Боковая — только стены: 16'] },
        ],
    },
    {
        title: 'Параллелепипед', next: 'Кирпич покорён', parts: [
            { t: 'say', text: 'Прямоугольный параллелепипед — кирпич', keep: true },
            { t: 'say', text: 'Измерения 2, 3 и 6', keep: true },
            fig(c1, { solid: BOX, letters: VERTS, texts: BOX_TXT }, 1800),
            deck(
                choice({ prompt: 'Объём кирпича?', options: ['36', '11', '18'], correct: '36', hint: 'Три измерения перемножаем: 2 · 3 = 6, потом на 6', ok: '2 · 3 · 6 = 36' }),
                line(<>Диагональ — корень из <HandUnderline c={C_FIND}>суммы квадратов</HandUnderline></>),
                upd(c1, { segs: [{ a: 'A', b: 'C1', color: C_FIND }] }),
                choice({ prompt: 'Диагональ кирпича?', options: ['7', '11', '$\\sqrt{11}$'], correct: '7', hint: '$4 + 9 + 36 = 49$', ok: '$\\sqrt{4+9+36} = 7$' }),
                upd(c1, { segs: [], polys: [] }),
                choice({ prompt: 'Площадь поверхности?', options: ['72', '36', '66'], correct: '72', hint: 'Три пары граней: 6, 12 и 18, и всё это дважды', ok: '2 · (6 + 12 + 18) = 72' }),
            ),
            { t: 'remember', title: 'КИРПИЧ 2 × 3 × 6', lines: ['Объём 2 · 3 · 6 = 36', 'Диагональ √(4 + 9 + 36) = 7', 'Поверхность 2 · (6 + 12 + 18) = 72'] },
            clipPart('gosling-hand'),
        ],
    },
]
const tf = (f: React.ReactNode) => wrap(f)
export const E14_CUBE: SceneLesson = {
    question: 'ЕГЭ 14: куб и параллелепипед',
    mascot: 'Куб и кирпич',
    last: 'Куб и кирпич покорены',
    scenes: cubeScenes,
    trials: [
        trial('Ребро куба 3. Объём?', ['27', '9', '18'], '27', '3 · 3 · 3', tf(<SolidFig solid={CUBE} letters={VERTS} texts={[{ at: [0.5, 0, 0], text: '3', dy: 24, color: C_SECOND }]} />)),
        trial('Ребро куба 1. Диагональ куба?', ['$\\sqrt{3}$', '$\\sqrt{2}$', '$3$'], '$\\sqrt{3}$', '$1 + 1 + 1 = 3$, корень из 3', tf(<SolidFig solid={CUBE} letters={VERTS} segs={[{ a: 'A', b: 'C1', color: C_FIND }]} texts={[{ at: [0.5, 0, 0], text: '1', dy: 24, color: C_SECOND }]} />)),
        trial('Ребро куба 5. Площадь поверхности?', ['150', '100', '125'], '150', '6 граней по 25', tf(<SolidFig solid={CUBE} letters={VERTS} polys={FACES} texts={[{ at: [0.5, 0, 0], text: '5', dy: 24, color: C_SECOND }]} />)),
        trial('Кирпич 1 × 2 × 2. Диагональ?', ['3', '$\\sqrt{5}$', '5'], '3', '$1 + 4 + 4 = 9$', tf(<SolidFig solid={box(0.5, 1, 1, 130)} letters={VERTS} segs={[{ a: 'A', b: 'C1', color: C_FIND }]} />)),
        trial('Кирпич 3 × 4 × 5. Объём?', ['60', '12', '47'], '60', '3 · 4 = 12, потом на 5', tf(<SolidFig solid={box(0.75, 1, 1.25, 120)} letters={VERTS} />)),
        { tag: 'Десерт', hideTag: true, text: 'Какой ты теперь куб?', options: ['В ребро шириной и объёмом 100 баллов', 'Диагональный путь к вузу', 'Шесть граней, и все отличные', 'Я кирпич, но умный'], answer: 'Шесть граней, и все отличные', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 2. Призма и пирамида =====================
const PRISM = prism3(1.3, 140)
const PYR = pyramid(1.25, 150)
const PYR_EXTRA: Record<string, V3> = { O: [0.5, 0.5, 0], M: mid(PYR.V.B, PYR.V.C) }
// Сторона основания 6, высота 4: 4 : 6 в одном масштабе, чтобы на рисунке были катеты 3 и 4
const PYR34 = pyramid(4 / 6, 150)
const PYR38 = pyramid(3 / 8, 150)   // сторона 8, высота 3
const p1 = makeStory(), p2 = makeStory(), p3 = makeStory(), p4 = makeStory()
const PRISM_L = ['A', 'B', 'C', 'A1', 'B1', 'C1']
const PYR_L = ['A', 'B', 'C', 'D', 'S']

const prismScenes: Scene[] = [
    {
        title: 'Призма', next: 'Призма: основание на высоту', parts: [
            { t: 'say', text: 'Призма: два одинаковых основания', keep: true },
            fig(p1, { solid: PRISM, letters: PRISM_L, polys: [{ pts: ['A', 'B', 'C'], color: C_PLANE, op: 0.4 }, { pts: ['A1', 'B1', 'C1'], color: C_PLANE, op: 0.4 }] }),
            deck(
                line(<>А между ними — прямоугольные <Mk c={C_FIRST}>стенки</Mk></>),
                upd(p1, { polys: [{ pts: ['A', 'B', 'B1', 'A1'], color: C_FIRST, op: 0.35 }, { pts: ['B', 'C', 'C1', 'B1'], color: C_FIRST, op: 0.35 }, { pts: ['C', 'A', 'A1', 'C1'], color: C_FIRST, op: 0.35 }] }),
                pause(1500),
                choice({ prompt: 'Сколько боковых стенок?', options: ['3', '2', '5'], correct: '3', hint: 'Сколько сторон у основания, столько и стенок', ok: 'Три стороны — три стенки' }),
                upd(p1, { polys: [{ pts: ['A', 'B', 'C'], color: C_PLANE, op: 0.4 }], texts: [{ at: [0.5, 0.2, 0], text: '12', dy: 30, color: C_FIND }, { at: [0, 0, 0.65], text: '5', dx: -24, color: C_SECOND }] }),
                line('Площадь основания 12, высота 5'),
                choice({ prompt: 'Объём призмы?', options: ['60', '17', '30'], correct: '60', hint: 'Основание на высоту', ok: '12 · 5 = 60' }),
            ),
            { t: 'remember', title: 'ОБЪЁМ ПРИЗМЫ', lines: ['Площадь основания 12, высота 5:', '12 · 5 = 60'] },
        ],
    },
    {
        title: 'Боковая поверхность призмы', next: 'Боковую поверхность считаю', parts: [
            { t: 'say', text: 'Основание — треугольник со сторонами 3, 3 и 3', keep: true },
            { t: 'say', text: 'Высота призмы 4', keep: true },
            fig(p2, { solid: PRISM, letters: PRISM_L, polys: [{ pts: ['A', 'B', 'B1', 'A1'], color: C_FIRST, op: 0.35 }, { pts: ['B', 'C', 'C1', 'B1'], color: C_FIRST, op: 0.35 }, { pts: ['C', 'A', 'A1', 'C1'], color: C_FIRST, op: 0.35 }] }),
            deck(
                choice({ prompt: 'Площадь одной стенки?', options: ['12', '7', '9'], correct: '12', hint: 'Прямоугольник 3 на 4', ok: '3 · 4 = 12' }),
                choice({ prompt: 'Площадь боковой поверхности?', options: ['36', '12', '24'], correct: '36', hint: 'Три такие стенки', ok: '3 · 12 = 36' }),
                line(<>Это <Mk c={C_FIND}>периметр</Mk> основания на высоту</>),
                choice({ prompt: 'Периметр умножить на высоту?', options: ['9 · 4 = 36', '9 + 4 = 13', '3 · 4 = 12'], correct: '9 · 4 = 36', hint: 'Все три стороны складываем', ok: 'Тот же ответ, считать быстрее' }),
            ),
            { t: 'remember', title: 'БОКОВАЯ ПОВЕРХНОСТЬ', lines: ['Периметр основания 9, высота 4:', '9 · 4 = 36', 'Полная = боковая + 2 основания'] },
        ],
    },
    {
        title: 'Пирамида', next: 'Одна треть — запомнил', parts: [
            { t: 'say', text: 'Пирамида: одно основание и вершина', keep: true },
            fig(p3, { solid: PYR, extra: PYR_EXTRA, letters: PYR_L, polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.4 }], texts: [{ at: [0.5, 0, 0], text: '2', dy: 26, color: C_SECOND }] }),
            deck(
                line(<>Объём — <HandUnderline c={C_FIND}>одна треть</HandUnderline> от основания на высоту</>),
                ack('Понял, пирамида втрое меньше'),
                line('В основании квадрат 2 на 2, высота 6'),
                choice({ prompt: 'Площадь основания?', options: ['4', '8', '2'], correct: '4', hint: '2 · 2', ok: '2 · 2 = 4' }),
                choice({ prompt: 'Объём пирамиды?', options: ['8', '24', '12'], correct: '8', hint: 'Основание на высоту — 24, и ещё делим на 3', ok: '$\\frac{4 \\cdot 6}{3} = 8$' }),
            ),
            { t: 'remember', title: 'ОБЪЁМ ПИРАМИДЫ', lines: ['Основание 4, высота 6', '4 · 6 = 24, делим на 3', 'Объём 8, у призмы было бы 24'] },
        ],
    },
    {
        title: 'Правильная пирамида', next: 'Высота и апофема — на месте', parts: [
            { t: 'say', text: 'Правильная: в основании квадрат, вершина над центром', keep: true },
            fig(p4, { solid: PYR34, extra: PYR_EXTRA, letters: PYR_L, polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }] }),
            deck(
                askTap({
                    st: p4, solid: PYR34, extra: PYR_EXTRA, prompt: <>Нажми на <HandUnderline c={C_FIND}>высоту</HandUnderline> пирамиды</>,
                    targets: [T('S', 'O'), T('S', 'A'), T('S', 'M'), T('A', 'B')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }], rights: [{ at: 'O', u: 'S', v: 'M' }], letters: [...PYR_L, 'O'] }),
                    ok: () => 'SO падает в центр основания под 90°',
                    why: (i) => i === 1 ? 'Это боковое ребро, оно наклонное' : i === 2 ? 'Это апофема, она наклонная' : 'Это сторона основания',
                }),
                line(<>Высота боковой грани — <Mk c={C_FIRST}>апофема</Mk></>),
                askTap({
                    st: p4, solid: PYR34, extra: PYR_EXTRA, prompt: <>Нажми на <HandUnderline c={C_FIRST}>апофему</HandUnderline>: из S в середину BC</>,
                    targets: [T('S', 'M'), T('S', 'B'), T('S', 'O'), T('O', 'M')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'M', color: C_GREEN, dash: true }], letters: [...PYR_L, 'O', 'M'], rights: [{ at: 'O', u: 'S', v: 'M' }] }),
                    ok: () => 'SM — апофема, в середину стороны BC',
                    why: (i) => i === 1 ? 'Это ребро в угол основания' : i === 2 ? 'Это высота пирамиды' : 'Это в основании. Нужна боковая грань',
                }),
                line('Сторона основания 6, высота 4'),
                choice({ prompt: 'Чему равен OM?', options: ['3', '6', '4'], correct: '3', hint: 'OM — половина стороны квадрата', ok: 'Половина от 6' }),
                choice({ prompt: 'Чему равна апофема SM?', options: ['5', '7', '$\\sqrt{7}$'], correct: '5', hint: 'Прямоугольный треугольник SOM: катеты 3 и 4', ok: '$\\sqrt{9+16} = 5$' }),
            ),
            { t: 'remember', title: 'ПРАВИЛЬНАЯ ПИРАМИДА', lines: ['Высота — в центр основания', 'Апофема — в середину стороны', 'Катеты 3 и 4 → апофема 5'] },
        ],
    },
]
export const E14_PRISM: SceneLesson = {
    question: 'ЕГЭ 14: призма и пирамида',
    mascot: 'Призма и пирамида',
    last: 'Призма и пирамида покорены',
    scenes: prismScenes,
    trials: [
        trial('Основание 10, высота призмы 3. Объём?', ['30', '13', '10'], '30', 'Основание на высоту', wrap(<SolidFig solid={PRISM} letters={PRISM_L} texts={[{ at: [0.5, 0.2, 0], text: '10', dy: 30, color: C_FIND }, { at: [0, 0, 0.65], text: '3', dx: -24, color: C_SECOND }]} />)),
        trial('Основание 10, высота пирамиды 3. Объём?', ['10', '30', '13'], '10', 'Основание на высоту и ещё делим на 3', wrap(<SolidFig solid={PYR} letters={PYR_L} extra={PYR_EXTRA} texts={[{ at: [0.5, 0, 0], text: '10', dy: 26, color: C_FIND }, { at: [0.5, 0.5, 0.6], text: '3', dx: 18, color: C_SECOND }]} segs={[{ a: 'S', b: 'O', color: C_SECOND, dash: true }]} />)),
        trial('В правильной пирамиде сторона основания 8, высота 3. Апофема?', ['5', '4', '$\\sqrt{7}$'], '5', 'OM = 4, катеты 4 и 3', wrap(<SolidFig solid={PYR38} letters={[...PYR_L, 'O', 'M']} extra={PYR_EXTRA} segs={[{ a: 'S', b: 'O', color: C_SECOND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }]} />)),
        trial('Периметр основания призмы 8, высота 5. Боковая поверхность?', ['40', '13', '20'], '40', 'Периметр на высоту', wrap(<SolidFig solid={PRISM} letters={PRISM_L} />)),
        { tag: 'Десерт', hideTag: true, text: 'Куда делась остальная пирамида?', options: ['Две трети ушли в вуз', 'Осталась треть, зато моя', 'Я построил фараону гробницу', 'Всё на месте, это я пересчитал'], answer: 'Осталась треть, зато моя', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 3. Цилиндр, конус, шар =====================
type RoundKind = 'cyl' | 'cone' | 'sphere'
type RoundProps = { kind: RoundKind; hot?: string[]; vals?: Partial<Record<'r' | 'h' | 'l', string>> }
const Val = ({ x, y, text, color }: { x: number; y: number; text: string; color: string }) => (
    <motion.g initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...bounce, delay: 0.2 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={x - 6 - text.length * 6} y={y - 14} width={12 + text.length * 12} height={28} rx={6} fill={color} />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill={DARK} style={FONT}>{text}</text>
    </motion.g>
)
const RoundFig = ({ kind, hot = [], vals = {} }: RoundProps) => {
    const col = (k: string, base: string) => hot.includes(k) ? C_FIND : base
    const W = '#C9D3D9'
    return (
        <svg viewBox="0 0 240 240" className="w-full max-w-[280px] select-none overflow-visible" data-solid>
            {kind === 'cyl' && <>
                <path d="M 50 50 L 50 190 A 70 22 0 0 0 190 190 L 190 50" fill="none" stroke={W} strokeWidth={3} />
                <ellipse cx={120} cy={50} rx={70} ry={22} fill={hot.includes('base') ? C_PLANE : 'none'} fillOpacity={0.35} stroke={W} strokeWidth={3} />
                <path d="M 50 190 A 70 22 0 0 1 190 190" fill="none" stroke={W} strokeWidth={2} strokeDasharray="6 6" opacity={0.7} />
                <line x1={120} y1={50} x2={120} y2={190} stroke={col('h', W)} strokeWidth={hot.includes('h') ? 6 : 2} strokeDasharray={hot.includes('h') ? undefined : '6 6'} />
                <line x1={120} y1={190} x2={190} y2={190} stroke={col('r', W)} strokeWidth={hot.includes('r') ? 6 : 2} strokeDasharray={hot.includes('r') ? undefined : '6 6'} />
                {vals.h && <Val x={104} y={120} text={vals.h} color={C_SECOND} />}
                {vals.r && <Val x={158} y={208} text={vals.r} color={C_FIRST} />}
            </>}
            {kind === 'cone' && <>
                <path d="M 120 30 L 50 190 A 70 22 0 0 0 190 190 Z" fill="none" stroke={W} strokeWidth={3} strokeLinejoin="round" />
                <path d="M 50 190 A 70 22 0 0 1 190 190" fill="none" stroke={W} strokeWidth={2} strokeDasharray="6 6" opacity={0.7} />
                <line x1={120} y1={30} x2={190} y2={190} stroke={col('l', W)} strokeWidth={hot.includes('l') ? 6 : 2} />
                <line x1={120} y1={30} x2={120} y2={190} stroke={col('h', W)} strokeWidth={hot.includes('h') ? 6 : 2} strokeDasharray={hot.includes('h') ? undefined : '6 6'} />
                <line x1={120} y1={190} x2={190} y2={190} stroke={col('r', W)} strokeWidth={hot.includes('r') ? 6 : 2} strokeDasharray={hot.includes('r') ? undefined : '6 6'} />
                {vals.h && <Val x={104} y={110} text={vals.h} color={C_SECOND} />}
                {vals.r && <Val x={158} y={210} text={vals.r} color={C_FIRST} />}
                {vals.l && <Val x={176} y={100} text={vals.l} color={C_GREEN} />}
            </>}
            {kind === 'sphere' && <>
                <circle cx={120} cy={120} r={90} fill="none" stroke={W} strokeWidth={3} />
                <path d="M 30 120 A 90 26 0 0 0 210 120" fill="none" stroke={W} strokeWidth={2} />
                <path d="M 30 120 A 90 26 0 0 1 210 120" fill="none" stroke={W} strokeWidth={2} strokeDasharray="6 6" opacity={0.7} />
                <line x1={120} y1={120} x2={210} y2={120} stroke={col('r', W)} strokeWidth={hot.includes('r') ? 6 : 2} />
                <circle cx={120} cy={120} r={5} fill={W} />
                {vals.r && <Val x={166} y={104} text={vals.r} color={C_FIRST} />}
            </>}
        </svg>
    )
}
const roundComp = (p: RoundProps) => <RoundFig {...p} />
const r1 = makeStory<RoundProps>(), r2 = makeStory<RoundProps>(), r3 = makeStory<RoundProps>()

const roundScenes: Scene[] = [
    {
        title: 'Цилиндр', next: 'Цилиндр — вижу', parts: [
            { t: 'say', text: 'Цилиндр: радиус 3, высота 5', keep: true },
            figOf(r1, { kind: 'cyl', vals: { r: '3', h: '5' } }, roundComp),
            deck(
                line(<>В основании — <Mk c={C_PLANE}>круг</Mk></>),
                upd(r1, { hot: ['base'] }),
                choice({ prompt: 'Площадь основания?', options: ['$9\\pi$', '$6\\pi$', '$3\\pi$'], correct: '$9\\pi$', hint: 'Радиус в квадрате, на $\\pi$', ok: '$3 \\cdot 3 \\cdot \\pi = 9\\pi$' }),
                upd(r1, { hot: [] }),
                choice({ prompt: 'Объём цилиндра?', options: ['$45\\pi$', '$15\\pi$', '$30\\pi$'], correct: '$45\\pi$', hint: 'Основание на высоту', ok: '$9\\pi \\cdot 5 = 45\\pi$' }),
                line('Боковая — развёрнутый прямоугольник'),
                choice({ prompt: 'Боковая поверхность?', options: ['$30\\pi$', '$15\\pi$', '$45\\pi$'], correct: '$30\\pi$', hint: 'Длина окружности $6\\pi$ на высоту 5', ok: '$6\\pi \\cdot 5 = 30\\pi$' }),
            ),
            { t: 'remember', title: 'ЦИЛИНДР 3 и 5', lines: ['Основание 9π', 'Объём 9π · 5 = 45π', 'Боковая 6π · 5 = 30π'] },
        ],
    },
    {
        title: 'Конус', next: 'Конус — вижу', parts: [
            { t: 'say', text: 'Конус: радиус 3, высота 4', keep: true },
            figOf(r2, { kind: 'cone', vals: { r: '3', h: '4' } }, roundComp),
            deck(
                line(<>Наклонная сторона — <Mk c={C_GREEN}>образующая</Mk></>),
                upd(r2, { hot: ['l'], vals: { r: '3', h: '4' } }),
                pause(1500),
                choice({ prompt: 'Чему равна образующая?', options: ['5', '7', '$\\sqrt{7}$'], correct: '5', hint: 'Прямоугольный треугольник с катетами 3 и 4', ok: '$\\sqrt{9+16} = 5$' }),
                upd(r2, { hot: [], vals: { r: '3', h: '4', l: '5' } }),
                choice({ prompt: 'Объём конуса?', options: ['$12\\pi$', '$36\\pi$', '$9\\pi$'], correct: '$12\\pi$', hint: 'Как у пирамиды: треть от основания на высоту', ok: '$\\frac{9\\pi \\cdot 4}{3} = 12\\pi$' }),
                choice({ prompt: 'Боковая поверхность?', options: ['$15\\pi$', '$12\\pi$', '$20\\pi$'], correct: '$15\\pi$', hint: 'Радиус 3, образующая 5, на $\\pi$', ok: '$\\pi \\cdot 3 \\cdot 5 = 15\\pi$' }),
            ),
            { t: 'remember', title: 'КОНУС 3 и 4', lines: ['Образующая 5', 'Объём: 9π · 4 = 36π, делим на 3 → 12π', 'Боковая π · 3 · 5 = 15π'] },
        ],
    },
    {
        title: 'Шар', next: 'Шар покорён', parts: [
            { t: 'say', text: 'Шар радиуса 3', keep: true },
            figOf(r3, { kind: 'sphere', hot: ['r'], vals: { r: '3' } }, roundComp),
            deck(
                choice({ prompt: 'Объём шара?', options: ['$36\\pi$', '$12\\pi$', '$27\\pi$'], correct: '$36\\pi$', hint: 'Четыре трети на $\\pi$ и на куб радиуса 27', ok: '$\\frac{4}{3}\\pi \\cdot 27 = 36\\pi$' }),
                choice({ prompt: 'Площадь поверхности шара?', options: ['$36\\pi$', '$18\\pi$', '$9\\pi$'], correct: '$36\\pi$', hint: 'Четыре на $\\pi$ и на квадрат радиуса 9', ok: '$4\\pi \\cdot 9 = 36\\pi$' }),
                line('Совпало: у шара радиуса 3 оба числа равны'),
            ),
            { t: 'remember', title: 'ШАР 3', lines: ['Объём 4/3 · π · 27 = 36π', 'Поверхность 4 · π · 9 = 36π'] },
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_ROUND: SceneLesson = {
    question: 'ЕГЭ 14: цилиндр, конус, шар',
    mascot: 'Цилиндр, конус, шар',
    last: 'Круглые тела покорены',
    scenes: roundScenes,
    trials: [
        trial('Цилиндр: радиус 2, высота 7. Объём?', ['$28\\pi$', '$14\\pi$', '$56\\pi$'], '$28\\pi$', 'Основание $4\\pi$ на высоту', wrap(<RoundFig kind="cyl" vals={{ r: '2', h: '7' }} />)),
        trial('Конус: радиус 6, высота 8. Образующая?', ['10', '14', '$\\sqrt{28}$'], '10', 'Катеты 6 и 8', wrap(<RoundFig kind="cone" vals={{ r: '6', h: '8' }} hot={['l']} />)),
        trial('Конус: радиус 3, высота 6. Объём?', ['$18\\pi$', '$54\\pi$', '$6\\pi$'], '$18\\pi$', 'Основание $9\\pi$, на высоту 6 и делим на 3', wrap(<RoundFig kind="cone" vals={{ r: '3', h: '6' }} />)),
        trial('Шар радиуса 1. Площадь поверхности?', ['$4\\pi$', '$\\pi$', '$2\\pi$'], '$4\\pi$', '$4\\pi \\cdot 1$', wrap(<RoundFig kind="sphere" vals={{ r: '1' }} hot={['r']} />)),
        { tag: 'Десерт', hideTag: true, text: 'Кто ты среди круглых тел?', options: ['Шар: меня не остановить', 'Цилиндр: стою и не качаюсь', 'Конус: острый ум', 'Бублик, но это уже тор'], answer: 'Шар: меня не остановить', hint: '', allCorrect: true, noHint: true },
    ],
}

void CUBE_DIAG_EXTRA
void C_PLANE
