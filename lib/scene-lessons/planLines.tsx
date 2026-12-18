'use client'

// Базовая планиметрия, часть 1 (видео 0:00–7:30): прямая/луч/отрезок, виды углов, смежные и вертикальные углы, перпендикуляры.
// Все чертежи — через planKit (Fig, deck, slider, taps). Цифры вместо букв в «ЗАПОМНИ» (правило 1a).

import type { Scene } from '@/components/geometry/scene-engine'
import { ack, C, choice, deck, dessert, EDGE, Fig, figTrial, type FAng, type FSeg, type FSpec, HandUnderline, line, Mk, nm, pause, polar, slider, taps, tap, trial, type P2, upd, shuffle } from './planKit'
import type { SceneLesson } from './types'

// ===== 1. Прямая, луч, отрезок =====
const rowsSpec = (order: ('line' | 'seg' | 'ray')[]): FSpec => {
    const pts: Record<string, P2> = {}
    const segs: FSeg[] = [], dots: { p: string; open?: boolean }[] = []
    order.forEach((kind, i) => {
        const y = 40 + i * 70
        if (kind === 'line') { pts[`_l${i}a`] = [60, y]; pts[`_l${i}b`] = [260, y]; segs.push({ a: `_l${i}a`, b: `_l${i}b`, ea: 40, eb: 40, arrow: 'ab', id: 'line' }) }
        if (kind === 'seg') { pts[`C${i}`] = [70, y]; pts[`D${i}`] = [250, y]; segs.push({ a: `C${i}`, b: `D${i}`, id: 'seg' }); dots.push({ p: `C${i}` }, { p: `D${i}` }) }
        if (kind === 'ray') { pts[`_r${i}a`] = [70, y]; pts[`_r${i}b`] = [250, y]; segs.push({ a: `_r${i}a`, b: `_r${i}b`, eb: 40, arrow: 'b', id: 'ray' }); dots.push({ p: `_r${i}a`, open: true }) }
    })
    return { vb: [320, 210], pts, segs, dots, names: Object.fromEntries(Object.keys(pts).map((k) => [k, null])) }
}
const oneObj = (kind: 'line' | 'seg' | 'ray'): FSpec => {
    const s = rowsSpec([kind]); return { ...s, vb: [320, 90], segs: s.segs?.map((x) => ({ ...x, id: undefined })) }
}
const whyKind: Record<string, string> = { line: 'Это прямая: с обеих сторон стрелки', seg: 'Это отрезок: оба конца на месте', ray: 'Это луч: начало есть, дальше стрелка' }
const askKind = (kind: 'line' | 'seg' | 'ray', word: string, order: ('line' | 'seg' | 'ray')[]) => ({
    prompt: <>Нажми <HandUnderline c={C.purple}>{word}</HandUnderline></>, spec: rowsSpec(order), answers: [kind],
    ok: whyKind[kind], why: (id: string) => whyKind[id],
})

const dotsOnLine = (hit?: string[]): FSpec => {
    // прямая a: A и B лежат на ней, C и D — нет
    const a: P2 = [30, 40], b: P2 = [290, 175]
    const t = (x: number): P2 => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]
    return {
        vb: [320, 210],
        pts: { _p: a, _q: b, A: t(210), B: t(120), C: [120, 150], D: [190, 70] },
        segs: [{ a: '_p', b: '_q', arrow: 'ab' }], dots: [{ p: 'A', c: C.blue }, { p: 'B', c: C.blue }, { p: 'C', c: C.orange }, { p: 'D', c: C.orange }],
        names: { A: [18, 14], B: [-18, -10], C: [-14, 16], D: [16, -12] }, hit,
    }
}

// Точки как нажимаемые элементы: короткие «отрезки-точки» с id
const dotsTap = (): FSpec => {
    const base = dotsOnLine()
    const segs: FSeg[] = [...(base.segs ?? [])]
    for (const k of ['A', 'B', 'C', 'D']) {
        const p = base.pts[k]
        base.pts[`_${k}`] = [p[0] + 0.01, p[1]]
        segs.push({ a: k, b: `_${k}`, id: k, w: 1 })
    }
    return { ...base, segs: segs.map((s) => (s.id ? { ...s, c: undefined } : s)) }
}

const L1: Scene[] = [
    {
        title: 'Прямая, отрезок, луч', next: 'Три фигуры вижу', parts: [
            { t: 'say', text: 'Три самые простые фигуры', keep: true },
            deck(oneObj('line'), [
                line(<>У <Mk c={C.blue}>прямой</Mk> нет начала и нет конца</>),
                ack('Понял, у прямой ни начала, ни конца'),
                upd(oneObj('seg')),
                line(<>У <Mk c={C.green}>отрезка</Mk> есть и начало, и конец</>),
                ack('Понял, у отрезка есть оба конца'),
                upd(oneObj('ray')),
                line(<>У <Mk c={C.orange}>луча</Mk> начало есть, а конца нет</>),
                ack('Понял, у луча только начало'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Прямая: стрелки с двух сторон', 'Отрезок: точки на обоих концах', 'Луч: кружок в начале, стрелка в конце'] },
            taps('Найди фигуру', [
                askKind('ray', 'луч', ['line', 'seg', 'ray']),
                askKind('seg', 'отрезок', ['ray', 'line', 'seg']),
                askKind('line', 'прямую', ['seg', 'ray', 'line']),
            ]),
            { t: 'say', text: 'Прямая бесконечна, как очередь на пересдачу' },
        ],
    },
    {
        title: 'Точки на прямой', next: 'Точки разобрал', parts: [
            { t: 'say', text: 'Точки бывают на прямой и вне её', keep: true },
            taps('Найди точки', [{
                prompt: <>Нажми точки <HandUnderline c={C.purple}>на прямой</HandUnderline></>, spec: dotsTap(), answers: ['A', 'B'],
                ok: 'A и B лежат на прямой', why: (id) => `${id} стоит в стороне от прямой`,
            }]),
            { t: 'say', text: 'Через две точки проходит ровно одна прямая' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Через две точки проходит одна прямая', 'Вторая такая же не поместится'] },
            { t: 'ack', label: 'Понял, через две точки одна прямая' },
            { t: 'choice', rounds: [{ prompt: 'Прямая не пересеклась с планами на выходные. Что делаем?', options: ['Строим новую прямую', 'Плачем в подушку', 'Прячем линейку', 'Объявляем её кривой'], correct: 'Строим новую прямую', hint: 'Через две точки всегда одна прямая', compact: true }] },
        ],
    },
]

export const PLAN_LINE: SceneLesson = {
    question: 'Прямая, отрезок, луч',
    mascot: 'Прямая, луч, отрезок',
    last: 'Фигуры освоены',
    scenes: L1,
    trials: [
        figTrial('Фигура', 'Что это?', ['Луч', 'Прямая', 'Отрезок', 'Точка'], 'Луч', 'Кружок в начале и стрелка в конце', oneObj('ray')),
        figTrial('Фигура', 'Что это?', ['Отрезок', 'Прямая', 'Луч', 'Угол'], 'Отрезок', 'Оба конца на месте', oneObj('seg')),
        figTrial('Фигура', 'Что это?', ['Прямая', 'Отрезок', 'Луч', 'Лента'], 'Прямая', 'Стрелки с двух сторон', oneObj('line')),
        trial('Начало', 'Есть начало, но нет конца', ['Луч', 'Прямая', 'Отрезок', 'Точка'], 'Луч', 'Начало есть только с одной стороны'),
        trial('Конец', 'Можно измерить линейкой', ['Отрезок', 'Прямая', 'Луч', 'Воздух'], 'Отрезок', 'Измерить можно только то, что кончается'),
        figTrial('Точки', 'Сколько точек лежит на прямой?', ['Две', 'Одна', 'Три', 'Четыре'], 'Две', 'A и B стоят на линии', dotsOnLine()),
        dessert('Что у тебя без конца?', ['Энергия перед ЕГЭ', 'Планы на завтра', 'Прямая, как мой путь к сотке', 'Лента в соцсетях']),
    ],
}

// ===== 2. Виды углов =====
const O: P2 = [60, 160]
const angSpec = (deg: number, extra?: Partial<FAng>): FSpec => {
    const col = deg < 90 ? C.teal : deg === 90 ? C.green : deg < 180 ? C.orange : C.purple
    return {
        vb: [320, 200],
        pts: { O, _a: [270, 160], _b: polar(O, 190, deg) },
        segs: [{ a: 'O', b: '_a', arrow: 'b', w: 5 }, { a: 'O', b: '_b', arrow: 'b', w: 5 }],
        dots: [{ p: 'O' }],
        angs: [{ at: 'O', a: '_a', b: '_b', c: col, r: 38, right: deg === 90, label: `${deg}°`, ...extra }],
        names: { O: [-16, 14] },
    }
}
const angName = (d: number) => (d < 90 ? 'острый' : d === 90 ? 'прямой' : d < 180 ? 'тупой' : 'развёрнутый')
const angColor = (d: number) => (d < 90 ? C.teal : d === 90 ? C.green : d < 180 ? C.orange : C.purple)

// четыре угла в клетках: id = название вида
const KIND_DEG: Record<string, number> = { sharp: 40, right: 90, blunt: 130, flat: 180 }
const fourAngles = (perm: string[]): FSpec => {
    const pts: Record<string, P2> = {}, segs: FSeg[] = [], angs: FAng[] = []
    perm.forEach((k, i) => {
        const cx = 20 + (i % 2) * 150, cy = 20 + Math.floor(i / 2) * 105
        const v: P2 = [cx + 30, cy + 75]
        pts[`V${i}`] = v; pts[`R${i}`] = [v[0] + 90, v[1]]
        pts[`T${i}`] = polar(v, 90, KIND_DEG[k])
        segs.push({ a: `V${i}`, b: `R${i}` }, { a: `V${i}`, b: `T${i}` })
        angs.push({ at: `V${i}`, a: `R${i}`, b: `T${i}`, c: C.teal, r: 30, id: k, right: k === 'right', arcs: 1 })
    })
    return { vb: [320, 215], pts, segs, angs, names: Object.fromEntries(Object.keys(pts).map((p) => [p, null])) }
}
const WHY_ANG: Record<string, string> = { sharp: 'Это острый: меньше 90°', right: 'Это прямой: ровно 90°', blunt: 'Это тупой: больше 90°', flat: 'Это развёрнутый: 180°, прямая линия' }
const askAng = (k: string, word: string, perm: string[]) => ({ prompt: <>Нажми <HandUnderline c={C.purple}>{word}</HandUnderline> угол</>, spec: fourAngles(perm), answers: [k], ok: WHY_ANG[k], why: (id: string) => WHY_ANG[id] })

const L2: Scene[] = [
    {
        title: 'Что такое угол', next: 'Угол понял', parts: [
            { t: 'say', text: 'Угол — это два луча из одной точки', keep: true },
            deck(angSpec(50, { label: undefined }), [
                line(<>Точка <Mk c={C.blue}>O</Mk> — вершина угла</>),
                ack('Понял, лучи выходят из вершины'),
            ]),
        ],
    },
    {
        title: 'Виды углов', next: 'Виды знаю', parts: [
            { t: 'say', text: 'Открывай угол и смотри на название', keep: true },
            slider({
                build: (v) => angSpec(v), range: [10, 180], step: 5, init: 30,
                caption: (v) => <span style={{ color: angColor(v) }}>{v}° — {angName(v)}</span>,
                goals: [
                    { text: 'Сделай острый угол', ok: (v) => v < 90 && v >= 60, note: 'Острый: меньше 90°' },
                    { text: 'Сделай прямой угол', ok: (v) => v === 90, note: 'Прямой: ровно 90°, у него квадратик' },
                    { text: 'Сделай тупой угол', ok: (v) => v > 90 && v < 180 && v >= 120, note: 'Тупой: больше 90°, но меньше 180°' },
                    { text: 'Раскрой до развёрнутого', ok: (v) => v === 180, note: 'Развёрнутый: 180°, получилась прямая' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['30° — острый', '90° — прямой, у него квадратик', '120° — тупой', '180° — развёрнутый'] },
            taps('Найди угол', [
                askAng('blunt', 'тупой', ['sharp', 'blunt', 'right', 'flat']),
                askAng('sharp', 'острый', ['flat', 'right', 'sharp', 'blunt']),
                askAng('right', 'прямой', ['blunt', 'flat', 'sharp', 'right']),
                askAng('flat', 'развёрнутый', ['right', 'sharp', 'flat', 'blunt']),
            ]),
            { t: 'choice', rounds: [{ prompt: 'Угол 90°. Что делаем с вершиной?', options: ['Ставим квадратик', 'Рисуем сердечко', 'Закрываем тетрадь', 'Зовём учителя'], correct: 'Ставим квадратик', hint: 'Прямой угол отмечают квадратиком', compact: true }] },
        ],
    },
]
const clock = (hh: number): FSpec => {
    const c: P2 = [110, 90]
    const a = 90 - (hh % 12) * 30
    return {
        vb: [220, 180], pts: { C: c, _h: polar(c, 50, a), _m: polar(c, 70, 90) },
        segs: [{ a: 'C', b: '_h', w: 7, c: C.orange }, { a: 'C', b: '_m', w: 5, c: C.blue }], dots: [{ p: 'C' }], names: {},
        texts: [{ x: 110, y: 12, t: '12' }],
    }
}
export const PLAN_ANGLES: SceneLesson = {
    question: 'Виды углов',
    mascot: 'Острый, тупой, прямой',
    last: 'Углы разобраны',
    scenes: L2,
    trials: [
        trial('Вид', 'Угол $35°$. Какой он?', ['Острый', 'Прямой', 'Тупой', 'Развёрнутый'], 'Острый', 'Меньше 90°'),
        trial('Вид', 'Угол $120°$. Какой он?', ['Тупой', 'Острый', 'Прямой', 'Развёрнутый'], 'Тупой', 'Больше 90°, но меньше 180°'),
        trial('Вид', 'Угол $180°$. Какой он?', ['Развёрнутый', 'Тупой', 'Прямой', 'Острый'], 'Развёрнутый', 'Это прямая линия'),
        figTrial('Вид', 'Какой это угол?', ['Прямой', 'Острый', 'Тупой', 'Развёрнутый'], 'Прямой', 'Квадратик в вершине', angSpec(90, { label: undefined })),
        figTrial('Вид', 'Какой это угол?', ['Тупой', 'Острый', 'Прямой', 'Развёрнутый'], 'Тупой', 'Он раскрыт шире прямого', angSpec(140, { label: undefined })),
        figTrial('Часы', 'Часы показывают 3:00. Какой угол между стрелками?', ['Прямой', 'Острый', 'Тупой', 'Развёрнутый'], 'Прямой', 'Одна стрелка вверх, другая вправо', clock(3)),
        figTrial('Часы', 'Часы показывают 6:00. Какой угол между стрелками?', ['Развёрнутый', 'Прямой', 'Тупой', 'Острый'], 'Развёрнутый', 'Стрелки смотрят в разные стороны по одной линии', clock(6)),
        dessert('Какой у тебя угол наклона к сотке?', ['Острый, но растущий', 'Прямой, как мой путь', 'Тупой, зато весёлый', 'Развёрнутый, лечу вверх']),
    ],
}

// ===== 3. Смежные и вертикальные углы =====
const OO: P2 = [160, 150]
const adjSpec = (deg: number, labels = true): FSpec => ({
    vb: [320, 200],
    pts: { A: [30, 150], O: OO, C: [290, 150], B: polar(OO, 125, deg), _i: [30, 150] },
    segs: [{ a: 'A', b: 'C', w: 5 }, { a: 'O', b: 'B', w: 5 }],
    angs: [
        { at: 'O', a: 'C', b: 'B', c: C.blue, r: 36, label: labels ? `${deg}°` : undefined },
        { at: 'O', a: 'B', b: 'A', c: C.orange, r: 36, label: labels ? `${180 - deg}°` : undefined },
    ],
    names: { A: [-4, 18], O: [0, 20], C: [4, 18], B: [0, -16], _i: null },
})
const crossSpec = (deg: number, labels: string[] | null = null, ids = false): FSpec => {
    const E: P2 = [290, 100], Wp: P2 = [30, 100], c: P2 = [160, 100]
    const N = polar(c, 105, deg), S = polar(c, 105, deg + 180)
    const col = [C.blue, C.orange, C.blue, C.orange]
    const rays: [string, string][] = [['E', 'N'], ['N', 'W'], ['W', 'S'], ['S', 'E']]
    return {
        vb: [320, 200], pts: { E, W: Wp, O: c, N, S, _x: c },
        segs: [{ a: 'W', b: 'E', w: 5 }, { a: 'S', b: 'N', w: 5 }],
        angs: rays.map(([a, b], i) => ({ at: 'O', a, b, c: col[i], r: 30, id: ids ? String(i + 1) : undefined, label: labels ? labels[i] : undefined })),
        names: { E: null, W: null, N: null, S: null, O: null, _x: null },
    }
}
const L3: Scene[] = [
    {
        title: 'Смежные углы', next: 'Смежные понял', parts: [
            { t: 'say', text: 'Смежные углы — соседи по прямой', keep: true },
            deck(adjSpec(60, false), [
                line(<>Одна сторона у них <Mk c={C.purple}>общая</Mk></>),
                line(<>А две другие лежат на одной прямой</>),
                ack('Понял, смежные лежат рядом на прямой'),
            ]),
            slider({
                build: (v) => adjSpec(v), range: [20, 160], step: 10, init: 60,
                caption: (v) => <><span style={{ color: C.blue }}>{v}°</span> + <span style={{ color: C.orange }}>{180 - v}°</span> = 180°</>,
                goals: [
                    { text: 'Сделай один угол 100°', ok: (v) => v === 100, note: '100° + 80° = 180°' },
                    { text: 'Теперь пусть другой будет 50°', ok: (v) => v === 130, note: '130° + 50° = 180°' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Смежные вместе дают развёрнутый угол', '70° + 110° = 180°', 'Знаешь один угол — вычти из 180°'] },
            { t: 'ack', label: 'Понял, смежные дают 180°' },
            { t: 'choice', rounds: [{ prompt: 'Один из смежных углов 70°. Второй?', options: ['110°', '20°', '70°', '290°'], correct: '110°', hint: '180° − 70°', compact: true }] },
        ],
    },
    {
        title: 'Вертикальные углы', next: 'Вертикальные понял', parts: [
            { t: 'say', text: 'Две прямые пересеклись — четыре угла', keep: true },
            slider({
                build: (v) => crossSpec(v, [`${v}°`, `${180 - v}°`, `${v}°`, `${180 - v}°`]), range: [30, 150], step: 10, init: 60,
                caption: (v) => <><span style={{ color: C.blue }}>{v}°</span> и <span style={{ color: C.blue }}>{v}°</span> напротив друг друга</>,
                goals: [
                    { text: 'Сделай голубой угол 40°', ok: (v) => v === 40, note: 'Напротив тоже 40°' },
                    { text: 'А теперь 120°', ok: (v) => v === 120, note: 'Напротив тоже 120°' },
                ],
            }),
            { t: 'say', text: 'Напротив друг друга — вертикальные' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вертикальные углы равны', 'Угол 40° — напротив тоже 40°', 'Соседний с ним — 140° (смежный)'] },
            { t: 'ack', label: 'Понял, вертикальные равны' },
            taps('Найди пару', [{
                prompt: <>Какой угол <HandUnderline c={C.purple}>вертикальный</HandUnderline> углу 1?</>, spec: crossSpec(65, ['1', '2', '3', '4'], true), answers: ['3'],
                ok: 'Угол 3 напротив угла 1: они равны', why: (id) => (id === '1' ? 'Это сам угол 1. Ищем напротив' : `Угол ${id} — сосед, он смежный с углом 1`),
            }]),
            { t: 'choice', rounds: [{ prompt: 'Вертикальные углы почему равны? Каждый смежный с одним и тем же углом', options: ['Оба дополняют его до 180°', 'Потому что так сказали', 'Они дружат', 'Так красивее'], correct: 'Оба дополняют его до 180°', hint: '110° + 70° = 180° и 110° + 70° = 180°', compact: true }] },
        ],
    },
]
void shuffle
export const PLAN_ADJACENT: SceneLesson = {
    question: 'Смежные и вертикальные углы',
    mascot: 'Смежные и вертикальные',
    last: 'Углы покорены',
    scenes: L3,
    trials: [
        trial('Смежные', 'Смежные углы вместе дают', ['$180°$', '$90°$', '$360°$', '$100°$'], '$180°$', 'Они вместе образуют прямую'),
        trial('Смежные', 'Один из смежных углов $40°$. Второй?', ['$140°$', '$50°$', '$40°$', '$320°$'], '$140°$', '180° − 40°'),
        trial('Смежные', 'Один из смежных углов $90°$. Второй?', ['$90°$', '$180°$', '$0°$', '$45°$'], '$90°$', '180° − 90°'),
        figTrial('Вертикальные', 'Угол 1 равен $50°$. Чему равен угол 3?', ['$50°$', '$130°$', '$40°$', '$180°$'], '$50°$', 'Вертикальные углы равны', crossSpec(50, ['1', '2', '3', '4'])),
        figTrial('Вертикальные', 'Угол 1 равен $50°$. Чему равен угол 2?', ['$130°$', '$50°$', '$40°$', '$310°$'], '$130°$', 'Угол 2 смежный с углом 1', crossSpec(50, ['1', '2', '3', '4'])),
        figTrial('Вертикальные', 'Угол 2 равен $120°$. Чему равен угол 4?', ['$120°$', '$60°$', '$30°$', '$180°$'], '$120°$', 'Угол 4 напротив угла 2', crossSpec(60, ['1', '2', '3', '4'])),
        trial('Вертикальные', 'Две прямые пересеклись. Один угол $35°$. Сколько градусов у остальных трёх по порядку?', ['$145°, 35°, 145°$', '$35°, 35°, 35°$', '$55°, 35°, 55°$', '$145°, 145°, 35°$'], '$145°, 35°, 145°$', 'Соседний 180° − 35°, напротив такой же'),
        dessert('Как называются два угла, которые не расстаются?', ['Смежные, и это любовь', 'Вертикальные, стоим стеной', 'Сумма 180°, всё сходится', 'Не знаю, но уже дружу']),
    ],
}

// ===== 4. Перпендикулярные прямые =====
const perpSpec = (deg: number): FSpec => {
    const c: P2 = [160, 100]
    const E: P2 = [290, 100], Wp: P2 = [30, 100], N = polar(c, 90, deg), S = polar(c, 90, deg + 180)
    const ok = deg === 90
    return {
        vb: [320, 200], pts: { A: Wp, C: E, B: N, D: S, O: c },
        segs: [{ a: 'A', b: 'C', w: 5, c: ok ? C.green : undefined }, { a: 'D', b: 'B', w: 5, c: ok ? C.green : undefined }],
        angs: [
            { at: 'O', a: 'E', b: 'B', c: ok ? C.green : C.blue, r: 28, right: ok, label: ok ? undefined : `${deg}°` },
            ...(ok ? [{ at: 'O', a: 'B', b: 'W', c: C.green, r: 28, right: true }, { at: 'O', a: 'W', b: 'D', c: C.green, r: 28, right: true }, { at: 'O', a: 'D', b: 'E', c: C.green, r: 28, right: true }] : []),
        ],
        names: { O: null, A: [-4, 16], C: [4, 16], B: [0, -16], D: [0, 16] },
    }
}
void perpSpec
const perpFix = (deg: number): FSpec => {
    const s = perpSpec(deg)
    return { ...s, pts: { ...s.pts, E: s.pts.C, W: s.pts.A } }
}
const choiceLines = (tilts: number[], answerIdx: number): FSpec => {
    // прямая a наклонена на 30°, три другие через разные точки; перпендикулярна та, что под 120°
    const pts: Record<string, P2> = {}, segs: FSeg[] = []
    const baseC: P2 = [160, 100]
    pts.a1 = polar(baseC, 140, 30); pts.a2 = polar(baseC, 140, 210)
    segs.push({ a: 'a1', b: 'a2', c: C.blue, w: 5 })
    tilts.forEach((t, i) => {
        const cx: P2 = [60 + i * 100, 100]
        pts[`p${i}`] = polar(cx, 80, t); pts[`q${i}`] = polar(cx, 80, t + 180)
        segs.push({ a: `p${i}`, b: `q${i}`, id: String(i), w: 5 })
    })
    void answerIdx
    return { vb: [320, 200], pts, segs, names: Object.fromEntries(Object.keys(pts).map((k) => [k, null])) }
}
const L4: Scene[] = [
    {
        title: 'Перпендикуляр', next: 'Перпендикуляры понял', parts: [
            { t: 'say', text: 'Прямые пересеклись под прямым углом', keep: true },
            slider({
                build: (v) => perpFix(v), range: [30, 150], step: 10, init: 60,
                caption: (v) => (v === 90 ? <span style={{ color: C.green }}>AC ⊥ BD</span> : <span style={{ color: C.blue }}>{v}°: просто пересекаются</span>),
                goals: [{ text: 'Сделай прямые перпендикулярными', ok: (v) => v === 90, note: 'Четыре прямых угла: прямые перпендикулярны' }],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Перпендикулярные прямые образуют четыре угла по 90°', 'Значок: ⊥', 'Один угол 90° — остальные тоже'] },
            { t: 'ack', label: 'Понял, перпендикуляр даёт четыре прямых угла' },
            { t: 'choice', rounds: [{ prompt: 'Один из четырёх углов 90°. Какие остальные?', options: ['Все 90°', '45°', '180°', 'Разные'], correct: 'Все 90°', hint: 'Смежный: 180° − 90°, вертикальный: такой же', compact: true }] },
            taps('Найди перпендикуляр', [
                { prompt: <>Нажми прямую, <HandUnderline c={C.purple}>перпендикулярную</HandUnderline> синей</>, spec: choiceLines([120, 60, 30], 0), answers: ['0'], ok: 'Эта под прямым углом к синей', why: () => 'Угол не прямой, смотри внимательнее' },
                { prompt: <>Ещё раз: <HandUnderline c={C.purple}>перпендикулярную</HandUnderline> синей</>, spec: choiceLines([30, 100, 120], 2), answers: ['2'], ok: 'Эта, под 120° к горизонтали', why: () => 'Не под прямым углом' },
            ]),
        ],
    },
]
export const PLAN_PERP: SceneLesson = {
    question: 'Перпендикулярные прямые',
    mascot: 'Перпендикуляр',
    last: 'Перпендикуляры освоены',
    scenes: L4,
    trials: [
        trial('Значок', 'Что значит $AC \\perp BD$?', ['Прямые перпендикулярны', 'Прямые параллельны', 'Прямые равны', 'Прямые совпали'], 'Прямые перпендикулярны', 'Значок ⊥ — перпендикулярность'),
        trial('Углы', 'Прямые перпендикулярны. Сколько градусов в каждом из четырёх углов?', ['$90°$', '$45°$', '$180°$', '$60°$'], '$90°$', 'Они образуют четыре прямых угла'),
        figTrial('Углы', 'Какой это угол?', ['Прямой', 'Острый', 'Тупой', 'Развёрнутый'], 'Прямой', 'Квадратик в вершине', perpFix(90)),
        figTrial('Углы', 'Прямые пересеклись под $70°$. Они перпендикулярны?', ['Нет', 'Да', 'Только в углу', 'Не знаю'], 'Нет', 'Нужно ровно 90°', perpFix(70)),
        trial('Углы', 'Один угол при пересечении $90°$. Угол напротив него?', ['$90°$', '$0°$', '$180°$', '$45°$'], '$90°$', 'Вертикальные углы равны'),
        trial('Углы', 'Один угол при пересечении $90°$. Угол рядом с ним (смежный)?', ['$90°$', '$180°$', '$45°$', '$270°$'], '$90°$', '180° − 90°'),
        dessert('Как ты держишься на уроке?', ['Перпендикулярно столу', 'Параллельно парте', 'Под острым углом к доске', 'Развёрнуто, но в тетрадь']),
    ],
}

void Fig; void nm; void EDGE; void pause; void choice
