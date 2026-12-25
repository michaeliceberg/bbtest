'use client'

// ЕГЭ №14, теория: перпендикулярность и параллельность в пространстве (SCENEWALK).
// Три урока: прямая и плоскость под 90° (+ теорема о трёх перпендикулярах), перпендикулярные плоскости, параллельные плоскости.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import type { SceneLesson, SceneTrial } from './types'
import {
    ack, choice, cube, deck, fig, line, makeStory, mid, pause, pyramid, SolidFig, upd, askTap, T,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type V3,
    C_SHADOW,
} from './stereoKit'

const trial = (text: string, options: string[], answer: string, hint: string, figure: React.ReactNode): SceneTrial =>
    ({ tag: 'Плоскости', hideTag: true, text, options, answer, hint, figure, noHint: true })
const wrap = (n: React.ReactNode) => <div className="w-full pr-5 flex justify-center">{n}</div>
const CUBE = cube(150)
const VERTS = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']
const FLOOR = { pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.35 }
const PYR = pyramid(1.25, 150)
const PYR_EXTRA: Record<string, V3> = { O: [0.5, 0.5, 0], M: mid(PYR.V.B, PYR.V.C) }
const PYR_L = ['A', 'B', 'C', 'D', 'S']

// ===================== Урок 1. Прямая перпендикулярна плоскости =====================
const a1 = makeStory(), a2 = makeStory(), a3 = makeStory()
const perpScenes: Scene[] = [
    {
        title: 'Признак', next: 'Признак понял', parts: [
            { t: 'say', text: 'Ребро AA₁ стоит на полу', keep: true },
            fig(a1, { solid: CUBE, letters: VERTS, polys: [FLOOR], segs: [{ a: 'A', b: 'A1', color: C_FIRST }] }),
            deck(
                line(<>Как проверить, что оно стоит <HandUnderline c={C_FIND}>под 90°</HandUnderline> ко всему полу?</>, 1800),
                askTap({
                    st: a1, solid: CUBE, prompt: <>Нажми на ребро пола <Mk c={C_SECOND}>AB</Mk></>,
                    targets: [T('A', 'B'), T('A', 'D'), T('B', 'C'), T('C', 'D')],
                    answers: [0],
                    patch: () => ({ segs: [{ a: 'A', b: 'A1', color: C_FIRST }, { a: 'A', b: 'B', color: C_SECOND }], rights: [{ at: 'A', u: 'A1', v: 'B' }] }),
                    ok: () => 'AA₁ стоит под 90° к AB',
                    why: () => 'Это другое ребро. Нужно AB',
                }),
                askTap({
                    st: a1, solid: CUBE, prompt: <>А теперь ребро пола <Mk c={C_GREEN}>AD</Mk></>,
                    targets: [T('A', 'B'), T('A', 'D'), T('B', 'C'), T('C', 'D')],
                    answers: [1],
                    patch: () => ({ segs: [{ a: 'A', b: 'A1', color: C_FIRST }, { a: 'A', b: 'B', color: C_SECOND }, { a: 'A', b: 'D', color: C_GREEN }], rights: [{ at: 'A', u: 'A1', v: 'B' }, { at: 'A', u: 'A1', v: 'D' }] }),
                    ok: () => 'Теперь AA₁ ⊥ AB и AA₁ ⊥ AD',
                    why: () => 'Это другое ребро. Нужно AD',
                }),
                choice({ prompt: 'AA₁ перпендикулярна полу?', options: ['Да', 'Нет'], correct: 'Да', hint: 'Две пересекающиеся прямые пола, обе под 90°', ok: 'Да: двух прямых хватает' }),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Прямая под 90° к двум', 'пересекающимся прямым пола', 'стоит под 90° ко всему полу'] },
        ],
    },
    {
        title: 'Ко всему полу', next: 'Ко всем прямым — понял', parts: [
            { t: 'say', text: 'AA₁ ⊥ полу', keep: true },
            fig(a2, { solid: CUBE, letters: VERTS, polys: [FLOOR], segs: [{ a: 'A', b: 'A1', color: C_FIRST }] }),
            deck(
                upd(a2, { segs: [{ a: 'A', b: 'A1', color: C_FIRST }, { a: 'A', b: 'C', color: C_FIND }] }),
                line(<>Проведём в полу <Mk c={C_FIND}>диагональ AC</Mk></>),
                choice({ prompt: 'Угол между AA₁ и AC?', options: ['90°', '45°', '60°'], correct: '90°', hint: 'AA₁ перпендикулярна полу, а AC лежит в нём', ok: 'AA₁ под 90° к любой прямой пола' }),
                upd(a2, { rights: [{ at: 'A', u: 'A1', v: 'C' }] }),
                pause(1200),
                choice({ prompt: 'И к прямой, не из A?', options: ['Тоже 90°', 'Уже нет'], correct: 'Тоже 90°', hint: 'Прямая перпендикулярна всем прямым плоскости', ok: 'Для скрещенных — угол тоже 90°' }),
            ),
            { t: 'remember', title: 'ВСЕМ ПРЯМЫМ', lines: ['AA₁ ⊥ пол', 'Значит, AA₁ ⊥ любой прямой на полу', 'и AB, и AC, и любой другой'] },
        ],
    },
    {
        title: 'Три перпендикуляра', next: 'Теорема о трёх перпендикулярах — есть', parts: [
            { t: 'say', text: 'Пирамида: SO — высота', keep: true },
            fig(a3, { solid: PYR, extra: PYR_EXTRA, letters: [...PYR_L, 'O', 'M'], polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.25 }], segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }] }, 1800),
            deck(
                line(<>SM — <Mk c={C_FIRST}>наклонная</Mk> к основанию</>),
                askTap({
                    st: a3, solid: PYR, extra: PYR_EXTRA, prompt: <>Нажми на её <HandUnderline c={C_SHADOW}>проекцию</HandUnderline> на основание</>,
                    targets: [T('O', 'M'), T('S', 'O'), T('B', 'C'), T('S', 'B')],
                    answers: [0], ghost: [0],
                    patch: () => ({ segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'M', color: C_SHADOW, dash: true }], rights: [{ at: 'O', u: 'S', v: 'M' }] }),
                    ok: () => 'OM — тень SM на основании',
                    why: (i) => i === 1 ? 'Это высота, не тень' : 'Тень лежит в основании и идёт из O в M',
                }),
                line(<>Проведём в основании <Mk c={C_SECOND}>BC ⊥ OM</Mk></>),
                upd(a3, { segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'M', color: C_SHADOW, dash: true }, { a: 'B', b: 'C', color: C_SECOND, w: 7 }], rights: [{ at: 'M', u: 'O', v: 'B' }] }),
                pause(1500),
                choice({ prompt: 'Тогда BC и наклонная SM?', options: ['Под 90°', 'Параллельны', 'Под 45°'], correct: 'Под 90°', hint: 'Прямая под 90° к тени — под 90° и к наклонной', ok: 'Это и есть теорема о трёх перпендикулярах' }),
            ),
            { t: 'remember', title: 'ТРИ ПЕРПЕНДИКУЛЯРА', lines: ['Прямая под 90° к тени наклонной', 'стоит под 90° и к самой наклонной', 'И наоборот'] },
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_PERP: SceneLesson = {
    question: 'ЕГЭ 14: прямая и плоскость под 90°',
    mascot: 'Три перпендикуляра',
    last: 'Перпендикуляры покорены',
    scenes: perpScenes,
    trials: [
        trial('AA₁ под 90° к AB и AD. Что с полом?', ['AA₁ ⊥ пол', 'AA₁ параллельна полу', 'Нельзя сказать'], 'AA₁ ⊥ пол', 'Две пересекающиеся прямые пола', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR]} segs={[{ a: 'A', b: 'A1', color: C_FIRST }, { a: 'A', b: 'B', color: C_SECOND }, { a: 'A', b: 'D', color: C_GREEN }]} rights={[{ at: 'A', u: 'A1', v: 'B' }, { at: 'A', u: 'A1', v: 'D' }]} />)),
        trial('Угол между CC₁ и BD?', ['90°', '45°', '60°'], '90°', 'CC₁ перпендикулярна полу, а BD лежит в нём', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR]} segs={[{ a: 'C', b: 'C1', color: C_FIRST }, { a: 'B', b: 'D', color: C_SECOND }]} />)),
        trial('SO ⊥ основанию. BC ⊥ OM. Что с BC и SM?', ['BC ⊥ SM', 'BC параллельна SM', 'Угол 45°'], 'BC ⊥ SM', 'Теорема о трёх перпендикулярах', wrap(<SolidFig solid={PYR} extra={PYR_EXTRA} letters={[...PYR_L, 'O', 'M']} segs={[{ a: 'S', b: 'O', color: C_FIND, dash: true }, { a: 'S', b: 'M', color: C_FIRST }, { a: 'O', b: 'M', color: C_SHADOW, dash: true }, { a: 'B', b: 'C', color: C_SECOND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как теперь стоишь по жизни?', options: ['Строго под 90° к успеху', 'Перпендикулярно проблемам', 'Наклонно, но проекция верная', 'Лежу, но по правилам'], answer: 'Строго под 90° к успеху', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 2. Перпендикулярные плоскости =====================
const b1 = makeStory(), b2 = makeStory()
const LEFT = { pts: ['A', 'B', 'B1', 'A1'], color: C_FIRST, op: 0.3 }
const perpPlanes: Scene[] = [
    {
        title: 'Признак', next: 'Признак плоскостей понял', parts: [
            { t: 'say', text: 'Пол и левая стенка куба', keep: true },
            fig(b1, { solid: CUBE, letters: VERTS, polys: [FLOOR, LEFT] }),
            deck(
                line(<>Стенка <Mk c={C_FIRST}>проходит через прямую</Mk></>),
                askTap({
                    st: b1, solid: CUBE, prompt: <>Нажми на ребро стенки, которое стоит <HandUnderline c={C_FIND}>под 90° к полу</HandUnderline></>,
                    targets: [T('A', 'A1'), T('B', 'B1'), T('A', 'B'), T('A1', 'B1')],
                    answers: [0, 1],
                    patch: (i) => ({ segs: [{ a: i === 0 ? 'A' : 'B', b: i === 0 ? 'A1' : 'B1', color: C_FIND }], rights: [{ at: i === 0 ? 'A' : 'B', u: i === 0 ? 'A1' : 'B1', v: i === 0 ? 'D' : 'C' }] }),
                    ok: () => 'Это ребро перпендикулярно полу',
                    why: (i) => i === 2 ? 'Это ребро лежит на самом полу' : 'Это ребро потолка: оно параллельно полу',
                }),
                choice({ prompt: 'Стенка и пол?', options: ['Перпендикулярны', 'Параллельны', 'Под 45°'], correct: 'Перпендикулярны', hint: 'В стенке есть прямая под 90° к полу', ok: 'Угол между ними 90°' }),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Плоскость через прямую,', 'стоящую под 90° к другой плоскости,', 'сама стоит под 90° к ней'] },
        ],
    },
    {
        title: 'В пирамиде', next: 'Нашёл перпендикулярные плоскости', parts: [
            { t: 'say', text: 'Пирамида: SO — высота', keep: true },
            fig(b2, { solid: PYR, extra: PYR_EXTRA, letters: [...PYR_L, 'O'], polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }], segs: [{ a: 'S', b: 'O', color: C_FIND, dash: true }], rights: [{ at: 'O', u: 'S', v: 'A' }] }, 1800),
            deck(
                upd(b2, { polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }, { pts: ['S', 'A', 'C'], color: C_FIRST, op: 0.35 }] }),
                line(<>Плоскость <Mk c={C_FIRST}>SAC</Mk> проходит через центр O</>),
                choice({ prompt: 'Что лежит в плоскости SAC?', options: ['Высота SO', 'Апофема SM', 'Ребро SB'], correct: 'Высота SO', hint: 'Высота падает в центр, а центр на диагонали AC', ok: 'SO лежит в SAC' }),
                choice({ prompt: 'Плоскость SAC и основание?', options: ['Перпендикулярны', 'Параллельны', 'Под 45°'], correct: 'Перпендикулярны', hint: 'В SAC есть прямая SO под 90° к основанию', ok: 'Признак сработал' }),
                upd(b2, { polys: [{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }, { pts: ['S', 'B', 'D'], color: C_GREEN, op: 0.35 }] }),
                choice({ prompt: 'А плоскость SBD?', options: ['Тоже перпендикулярна', 'Нет'], correct: 'Тоже перпендикулярна', hint: 'Центр O лежит и на диагонали BD, значит SO внутри SBD', ok: 'Высота SO лежит и в ней' }),
            ),
            { t: 'remember', title: 'В ПРАВИЛЬНОЙ ПИРАМИДЕ', lines: ['Плоскости SAC и SBD', 'проходят через высоту SO,', 'значит, стоят под 90° к основанию'] },
        ],
    },
]
export const E14_PERP_PLANES: SceneLesson = {
    question: 'ЕГЭ 14: перпендикулярные плоскости',
    mascot: 'Плоскости под 90°',
    last: 'Плоскости под 90° покорены',
    scenes: perpPlanes,
    trials: [
        trial('Грань ABB₁A₁ и пол. Перпендикулярны?', ['Да', 'Нет'], 'Да', 'В грани есть AA₁ под 90° к полу', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, LEFT]} segs={[{ a: 'A', b: 'A1', color: C_FIND }]} />)),
        trial('Грань A₁B₁C₁D₁ и пол. Что с ними?', ['Параллельны', 'Перпендикулярны', 'Совпадают'], 'Параллельны', 'Потолок и пол — противоположные грани', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, { pts: ['A1', 'B1', 'C1', 'D1'], color: C_FIRST, op: 0.3 }]} />)),
        trial('Плоскость SAC и основание пирамиды?', ['Перпендикулярны', 'Параллельны', 'Под 30°'], 'Перпендикулярны', 'SAC содержит высоту SO', wrap(<SolidFig solid={PYR} extra={PYR_EXTRA} letters={[...PYR_L, 'O']} polys={[{ pts: ['A', 'B', 'C', 'D'], color: C_PLANE, op: 0.3 }, { pts: ['S', 'A', 'C'], color: C_FIRST, op: 0.35 }]} segs={[{ a: 'S', b: 'O', color: C_FIND, dash: true }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Какие у тебя теперь плоскости?', options: ['Перпендикулярные: строго и красиво', 'Параллельные: никогда не пересекаются с лишним', 'Кривые, но мои', 'Я в третьем измерении'], answer: 'Перпендикулярные: строго и красиво', hint: '', allCorrect: true, noHint: true },
    ],
}

// ===================== Урок 3. Параллельные плоскости =====================
const c1 = makeStory(), c2 = makeStory(), c3 = makeStory()
const CEIL = { pts: ['A1', 'B1', 'C1', 'D1'], color: C_FIRST, op: 0.3 }
const parPlanes: Scene[] = [
    {
        title: 'Признак', next: 'Признак параллельности понял', parts: [
            { t: 'say', text: 'Пол и потолок куба', keep: true },
            fig(c1, { solid: CUBE, letters: VERTS, polys: [FLOOR, CEIL] }),
            deck(
                line(<>Возьмём две пересекающиеся прямые <Mk c={C_FIRST}>потолка</Mk></>),
                upd(c1, { segs: [{ a: 'A1', b: 'B1', color: C_FIRST }, { a: 'A1', b: 'D1', color: C_GREEN }] }),
                pause(1400),
                askTap({
                    st: c1, solid: CUBE, prompt: <>Нажми на ребро пола, <HandUnderline c={C_FIND}>параллельное</HandUnderline> оранжевому A₁B₁</>,
                    targets: [T('A', 'B'), T('A', 'D'), T('C', 'D'), T('B', 'C')],
                    answers: [0, 2],
                    patch: (i) => ({ segs: [{ a: 'A1', b: 'B1', color: C_FIRST }, { a: 'A1', b: 'D1', color: C_GREEN }, i === 0 ? { a: 'A', b: 'B', color: C_FIRST } : { a: 'D', b: 'C', color: C_FIRST }] }),
                    ok: () => 'Параллельно: смотрит в ту же сторону',
                    why: () => 'Это ребро смотрит в другую сторону',
                }),
                askTap({
                    st: c1, solid: CUBE, prompt: <>А параллельное зелёному A₁D₁?</>,
                    targets: [T('A', 'B'), T('A', 'D'), T('C', 'D'), T('B', 'C')],
                    answers: [1, 3],
                    patch: () => ({ segs: [{ a: 'A1', b: 'B1', color: C_FIRST }, { a: 'A1', b: 'D1', color: C_GREEN }, { a: 'A', b: 'B', color: C_FIRST }, { a: 'A', b: 'D', color: C_GREEN }] }),
                    ok: () => 'Обе пары параллельны',
                    why: () => 'Это ребро смотрит в другую сторону',
                }),
                choice({ prompt: 'Потолок и пол?', options: ['Параллельны', 'Пересекаются', 'Перпендикулярны'], correct: 'Параллельны', hint: 'Две пересекающиеся прямые потолка параллельны двум прямым пола', ok: 'Признак выполнен' }),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Две пересекающиеся прямые одной плоскости', 'параллельны двум прямым другой', 'Плоскости параллельны'] },
        ],
    },
    {
        title: 'Две плоскости в кубе', next: 'Нашёл параллельные плоскости', parts: [
            { t: 'say', text: 'Плоскости A₁BD и CB₁D₁', keep: true },
            fig(c2, { solid: CUBE, letters: VERTS, polys: [{ pts: ['A1', 'B', 'D'], color: C_PLANE, op: 0.35 }, { pts: ['C', 'B1', 'D1'], color: C_FIRST, op: 0.35 }] }, 1800),
            deck(
                upd(c2, { segs: [{ a: 'A1', b: 'B', color: C_SECOND }, { a: 'D1', b: 'C', color: C_SECOND }] }),
                line(<>Диагонали <Mk c={C_SECOND}>A₁B и D₁C</Mk> на параллельных гранях</>),
                choice({ prompt: 'A₁B и D₁C?', options: ['Параллельны', 'Пересекаются', 'Скрещиваются'], correct: 'Параллельны', hint: 'Обе идут вниз и вглубь, и обе в одну сторону', ok: 'Одинаковый наклон' }),
                upd(c2, { segs: [{ a: 'A1', b: 'B', color: C_SECOND }, { a: 'D1', b: 'C', color: C_SECOND }, { a: 'B', b: 'D', color: C_GREEN }, { a: 'B1', b: 'D1', color: C_GREEN }] }),
                line(<>И диагонали <Mk c={C_GREEN}>BD и B₁D₁</Mk></>),
                choice({ prompt: 'BD и B₁D₁?', options: ['Параллельны', 'Пересекаются', 'Скрещиваются'], correct: 'Параллельны', hint: 'Это диагонали пола и потолка', ok: 'Пол и потолок параллельны' }),
                choice({ prompt: 'Плоскости A₁BD и CB₁D₁?', options: ['Параллельны', 'Перпендикулярны'], correct: 'Параллельны', hint: 'Две пересекающиеся прямые одной параллельны двум другой', ok: 'Признак выполнен' }),
            ),
        ],
    },
    {
        title: 'Что отсюда следует', next: 'Параллельные линии — понял', parts: [
            { t: 'say', text: 'Плоскость ABC₁D₁ режет пол и потолок', keep: true },
            fig(c3, { solid: CUBE, letters: VERTS, polys: [FLOOR, CEIL, { pts: ['A', 'B', 'C1', 'D1'], color: C_PLANE, op: 0.25 }], segs: [{ a: 'A', b: 'B', color: C_FIND }, { a: 'D1', b: 'C1', color: C_FIND }] }, 1800),
            deck(
                line(<>Линии разреза: <Mk c={C_FIND}>AB</Mk> на полу и <Mk c={C_FIND}>D₁C₁</Mk> на потолке</>),
                choice({ prompt: 'AB и D₁C₁?', options: ['Параллельны', 'Пересекаются', 'Перпендикулярны'], correct: 'Параллельны', hint: 'Пол и потолок параллельны', ok: 'Режем две параллельные плоскости — разрезы параллельны' }),
            ),
            { t: 'remember', title: 'СЛЕДСТВИЕ', lines: ['Третья плоскость режет две параллельные', 'по параллельным линиям'] },
            clipPart('gosling-hand'),
        ],
    },
]
export const E14_PAR_PLANES: SceneLesson = {
    question: 'ЕГЭ 14: параллельные плоскости',
    mascot: 'Параллельные плоскости',
    last: 'Параллельные плоскости покорены',
    scenes: parPlanes,
    trials: [
        trial('A₁B₁ параллельна AB и A₁D₁ параллельна AD. Что с потолком и полом?', ['Параллельны', 'Пересекаются', 'Перпендикулярны'], 'Параллельны', 'Две пары параллельных пересекающихся прямых', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, CEIL]} segs={[{ a: 'A1', b: 'B1', color: C_FIRST }, { a: 'A', b: 'B', color: C_FIRST }, { a: 'A1', b: 'D1', color: C_GREEN }, { a: 'A', b: 'D', color: C_GREEN }]} />)),
        trial('Грань ABB₁A₁ параллельна…', ['Грани DCC₁D₁', 'Грани ABCD', 'Грани ADD₁A₁'], 'Грани DCC₁D₁', 'Левая и правая стенки — противоположные', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[LEFT, { pts: ['D', 'C', 'C1', 'D1'], color: C_FIRST, op: 0.3 }]} />)),
        trial('Плоскость режет пол и потолок. Разрезы?', ['Параллельны', 'Перпендикулярны', 'Скрещиваются'], 'Параллельны', 'Пол параллелен потолку', wrap(<SolidFig solid={CUBE} letters={VERTS} polys={[FLOOR, CEIL, { pts: ['A', 'B', 'C1', 'D1'], color: C_PLANE, op: 0.25 }]} segs={[{ a: 'A', b: 'B', color: C_FIND }, { a: 'D1', b: 'C1', color: C_FIND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Где ты и твои проблемы?', options: ['В параллельных плоскостях и не пересекаемся', 'Я скрещиваюсь с ними, но лишь иногда', 'Они в потолке, я на полу', 'Мы теперь в одной плоскости: решаем'], answer: 'В параллельных плоскостях и не пересекаемся', hint: '', allCorrect: true, noHint: true },
    ],
}
void ack
