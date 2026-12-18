'use client'

// Базовая планиметрия, часть 3 (видео 15:00–25:00): параллельные прямые и углы при секущей, признаки параллельности,
// сумма углов треугольника, внешний угол. Углы 1–8 нумеруем как в учебнике: у верхней прямой 1 (слева сверху), 2 (справа сверху), 3 (справа снизу), 4 (слева снизу);
// у нижней так же 5, 6, 7, 8.

import type { Scene } from '@/components/geometry/scene-engine'
import { ack, C, choice, deck, dessert, EDGE, figTrial, type FAng, type FSeg, type FSpec, HandUnderline, line, Mk, pause, polar, slider, taps, trial, type P2, upd } from './planKit'
import type { SceneLesson } from './types'

const GRAY = '#6B7B85'

// ===== 8. Параллельные прямые и секущая =====
const Q: P2 = [130, 150]
const secant = (deg: number) => {
    const P: P2 = [Q[0] + 80 / Math.tan(deg * Math.PI / 180), 70]
    const u: P2 = [Math.cos(deg * Math.PI / 180), -Math.sin(deg * Math.PI / 180)]
    return { P, T: [P[0] + u[0] * 45, P[1] + u[1] * 45] as P2, U: [Q[0] - u[0] * 45, Q[1] - u[1] * 45] as P2 }
}
// значения восьми углов при наклоне deg
const angVal = (n: number, deg: number) => ([2, 4, 6, 8].includes(n) ? deg : 180 - deg)
const eightSpec = (deg: number, hl: Record<number, string>, o: { label?: number[]; ids?: boolean; degrees?: boolean; parallel?: boolean } = {}): FSpec => {
    const { P, T, U } = secant(deg)
    const pts: Record<string, P2> = { P, Q, T, U, PL: [20, 70], PR: [310, 70], QL: [20, 150], QR: [310, 150] }
    const def: [number, string, string, string][] = [
        [1, 'P', 'PL', 'T'], [2, 'P', 'T', 'PR'], [3, 'P', 'PR', 'Q'], [4, 'P', 'Q', 'PL'],
        [5, 'Q', 'QL', 'P'], [6, 'Q', 'P', 'QR'], [7, 'Q', 'QR', 'U'], [8, 'Q', 'U', 'QL'],
    ]
    const angs: FAng[] = def.map(([n, at, a, b]) => ({
        at, a, b, c: hl[n] ?? GRAY, r: 24, fill: hl[n] !== undefined, id: o.ids ? String(n) : undefined,
        label: o.degrees && hl[n] ? `${angVal(n, deg)}°` : (o.label ?? [1, 2, 3, 4, 5, 6, 7, 8]).includes(n) && !(o.degrees && hl[n]) ? String(n) : undefined,
        lc: hl[n] ?? '#DCE5EA', lr: 40,
    }))
    const col = o.parallel ? C.green : undefined
    return {
        vb: [330, 220], pts,
        segs: [{ a: 'PL', b: 'PR', c: col }, { a: 'QL', b: 'QR', c: col }, { a: 'U', b: 'T' }],
        angs, names: Object.fromEntries(Object.keys(pts).map((k) => [k, null])),
        texts: [{ x: 318, y: 55, t: 'a' }, { x: 318, y: 135, t: 'b' }, { x: T[0] + 12, y: T[1] - 6, t: 'c' }],
    }
}
const PAIR_HL = { cross: [4, 6], corr: [2, 6], side: [4, 5] }
const nameOf = (n: number) => String(n)
const askAngle = (ref: number, kind: string, answer: number, why: Record<number, string>) => ({
    prompt: <>Нажми угол <HandUnderline c={C.purple}>{kind}</HandUnderline> углу {ref}</>,
    spec: eightSpec(55, { [ref]: C.blue }, { ids: true }), answers: [nameOf(answer)],
    ok: `Верно, это угол ${answer}`, why: (id: string) => (id === String(ref) ? 'Это сам угол. Ищем пару' : why[+id] ?? 'Не тот угол: смотри на положение'),
})
const L8: Scene[] = [
    {
        title: 'Параллельные', next: 'Параллельные понял', parts: [
            { t: 'say', text: 'Параллельные прямые никогда не пересекаются', keep: true },
            deck({
                vb: [320, 120], pts: { a1: [30, 35], a2: [290, 35], b1: [30, 85], b2: [290, 85] },
                segs: [{ a: 'a1', b: 'a2', arrow: 'ab', ea: 10, eb: 10 }, { a: 'b1', b: 'b2', arrow: 'ab', ea: 10, eb: 10 }],
                names: { a1: null, a2: null, b1: null, b2: null }, texts: [{ x: 10, y: 35, t: 'a' }, { x: 10, y: 85, t: 'b' }],
            }, [
                upd({ segs: [{ a: 'a1', b: 'a2', arrow: 'ab', ea: 10, eb: 10, c: C.blue }, { a: 'b1', b: 'b2', arrow: 'ab', ea: 10, eb: 10, c: C.blue }] }),
                line(<>Сколько ни продолжай, не встретятся</>),
                ack('Понял, параллельные не пересекаются'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Параллельные прямые не пересекаются', 'Значок: a ∥ b'] },
            { t: 'ack', label: 'Понял, значок параллельности ∥' },
        ],
    },
    {
        title: 'Секущая и восемь углов', next: 'Восемь углов вижу', parts: [
            { t: 'say', text: 'Секущая c пересекает a и b. Получилось 8 углов', keep: true },
            deck(eightSpec(55, {}, { label: [] }), [
                upd(eightSpec(55, {})),
                line(<>Нумерация такая: <Mk c={C.blue}>1 2 / 4 3</Mk> сверху, <Mk c={C.orange}>5 6 / 8 7</Mk> снизу</>),
                ack('Понял, восемь углов пронумерованы'),
            ]),
        ],
    },
    {
        title: 'Пары углов', next: 'Пары знаю', parts: [
            { t: 'say', text: 'Подвигай секущую и смотри на пары', keep: true },
            slider({
                build: (v, g) => eightSpec(v, g === 0 ? { 4: C.blue, 6: C.blue } : g === 1 ? { 2: C.orange, 6: C.orange } : { 4: C.teal, 5: C.teal }, { degrees: true, label: [], parallel: true }),
                range: [35, 80], step: 5, init: 45,
                caption: (v, g) => g === 0 ? <><span style={{ color: C.blue }}>{v}°</span> = <span style={{ color: C.blue }}>{v}°</span></> : g === 1 ? <><span style={{ color: C.orange }}>{v}°</span> = <span style={{ color: C.orange }}>{v}°</span></> : <><span style={{ color: C.teal }}>{v}°</span> + <span style={{ color: C.teal }}>{180 - v}°</span> = 180°</>,
                goals: [
                    { text: <>Накрест лежащие 4 и 6. Сделай угол 4 равным 70°</>, ok: (v) => v === 70, note: '70° и 70°: накрест лежащие равны' },
                    { text: <>Соответственные 2 и 6. Сделай угол 2 равным 50°</>, ok: (v) => v === 50, note: '50° и 50°: соответственные равны' },
                    { text: <>Односторонние 4 и 5. Сделай угол 4 равным 60°</>, ok: (v) => v === 60, note: '60° + 120° = 180°' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Накрест лежащие равны: 70° и 70°', 'Соответственные равны: 50° и 50°', 'Односторонние в сумме 180°: 60° и 120°'] },
            { t: 'ack', label: 'Понял, три вида пар' },
            taps('Найди пару', [
                askAngle(4, 'накрест лежащий', 6, { 3: 'Это не пара: 3 лежит с другой стороны', 5: 'Это односторонний, не накрест', 8: 'Это соответственный углу 4' }),
                askAngle(2, 'соответственный', 6, { 4: 'Это вертикальный углу 2', 8: 'Это накрест лежащий внешний', 5: 'Это не пара' }),
                askAngle(4, 'односторонний', 5, { 6: 'Это накрест лежащий, он равен', 8: 'Это соответственный, он равен', 3: 'Этот на другой стороне' }),
            ]),
            { t: 'choice', rounds: [{ prompt: 'Прямые параллельны, угол 4 равен 70°. Накрест лежащий 6?', options: ['70°', '110°', '20°', '180°'], correct: '70°', hint: 'Накрест лежащие равны', compact: true }] },
        ],
    },
]
const T8 = (text: string, opts: string[], ans: string, hint: string, hl: Record<number, string>, deg = 60) => figTrial('Углы', text, opts, ans, hint, eightSpec(deg, hl, { label: Object.keys(hl).map(Number).concat([1, 2, 3, 4, 5, 6, 7, 8]) }), 300)
export const PLAN_PARALLEL: SceneLesson = {
    question: 'Параллельные прямые',
    mascot: 'Параллельные прямые',
    last: 'Секущая покорена',
    scenes: L8,
    trials: [
        trial('Значок', 'Что значит $a \\parallel b$?', ['Прямые параллельны', 'Прямые перпендикулярны', 'Прямые равны', 'Прямые пересеклись'], 'Прямые параллельны', 'Значок ∥ — параллельность'),
        T8('Углы 4 и 6 — какая это пара?', ['Накрест лежащие', 'Соответственные', 'Односторонние', 'Вертикальные'], 'Накрест лежащие', 'Лежат крест-накрест внутри полосы', { 4: C.blue, 6: C.blue }),
        T8('Углы 2 и 6 — какая это пара?', ['Соответственные', 'Накрест лежащие', 'Односторонние', 'Смежные'], 'Соответственные', 'Одинаковое место у разных прямых', { 2: C.orange, 6: C.orange }),
        T8('Углы 4 и 5 — какая это пара?', ['Односторонние', 'Накрест лежащие', 'Соответственные', 'Вертикальные'], 'Односторонние', 'Лежат по одну сторону от секущей', { 4: C.teal, 5: C.teal }),
        trial('Равны', 'Параллельные прямые. Накрест лежащий угол $65°$. Второй?', ['$65°$', '$115°$', '$25°$', '$90°$'], '$65°$', 'Накрест лежащие равны'),
        trial('Равны', 'Параллельные прямые. Соответственный угол $80°$. Второй?', ['$80°$', '$100°$', '$10°$', '$180°$'], '$80°$', 'Соответственные равны'),
        trial('Сумма', 'Параллельные прямые. Внутренний односторонний угол $110°$. Второй?', ['$70°$', '$110°$', '$20°$', '$250°$'], '$70°$', '180° − 110°'),
        dessert('Как вы с одноклассником?', ['Параллельны, но на одной волне', 'Накрест лежащие, всё равно равны', 'Односторонние в сумме 180° дружбы', 'Секущая — это переменка']),
    ],
}

// ===== 9. Признаки параллельности =====
const proveSpec = (x: number, th: number, g: number): FSpec => {
    const Qp: P2 = [150, 150]
    const P: P2 = [Qp[0] + 80 / Math.tan(th * Math.PI / 180), 70]
    const u: P2 = [Math.cos(th * Math.PI / 180), -Math.sin(th * Math.PI / 180)]
    const tr = th - x
    const R2 = polar(Qp, 125, tr), L2 = polar(Qp, 125, tr + 180)
    const par = x === th
    const pts: Record<string, P2> = { P, Q: Qp, T: [P[0] + u[0] * 45, P[1] + u[1] * 45], U: [Qp[0] - u[0] * 45, Qp[1] - u[1] * 45], PL: [20, 70], PR: [310, 70], QL: L2, QR: R2 }
    const col = par ? C.green : undefined
    const angs: FAng[] = [
        g === 2
            ? { at: 'P', a: 'Q', b: 'PL', c: C.teal, r: 26, label: `${th}°` }
            : { at: 'P', a: 'T', b: 'PR', c: C.orange, r: 26, label: `${th}°` },
        g === 0
            ? { at: 'P', a: 'Q', b: 'PL', c: C.blue, r: 26, label: `${th}°` }
            : null,
        g === 2
            ? { at: 'Q', a: 'QL', b: 'P', c: C.teal, r: 26, label: `${180 - x}°` }
            : { at: 'Q', a: 'P', b: 'QR', c: g === 0 ? C.blue : C.orange, r: 26, label: `${x}°` },
    ].filter(Boolean) as FAng[]
    const useAngs = g === 0 ? angs.filter((a) => a.c !== C.orange) : angs
    return {
        vb: [330, 260], pts, segs: [{ a: 'PL', b: 'PR', c: col }, { a: 'QL', b: 'QR', c: col }, { a: 'U', b: 'T' }] as FSeg[],
        angs: useAngs, names: Object.fromEntries(Object.keys(pts).map((k) => [k, null])), texts: [{ x: 318, y: 55, t: 'a' }],
    }
}
const L9: Scene[] = [
    {
        title: 'Когда прямые параллельны', next: 'Признаки понял', parts: [
            { t: 'say', text: 'Как узнать, что прямые параллельны?', keep: true },
            { t: 'say', text: 'На глаз нельзя. Смотрим на углы с секущей' },
            slider({
                build: (v, g) => proveSpec(v, [60, 50, 70][g], g), range: [30, 110], step: 5, init: 90,
                caption: (v, g) => {
                    const t = [60, 50, 70][g]
                    return g === 2
                        ? <><span style={{ color: C.teal }}>{t}°</span> + <span style={{ color: C.teal }}>{180 - v}°</span> {v === t ? '= 180° ' : '≠ 180°'}</>
                        : <><span style={{ color: g === 0 ? C.blue : C.orange }}>{t}°</span> {v === t ? '=' : '≠'} <span style={{ color: g === 0 ? C.blue : C.orange }}>{v}°</span></>
                },
                goals: [
                    { text: <>Сделай накрест лежащие углы <HandUnderline c={C.purple}>равными</HandUnderline></>, ok: (v) => v === 60, note: 'Накрест лежащие равны, значит прямые параллельны' },
                    { text: <>Сделай соответственные углы равными</>, ok: (v) => v === 50, note: 'Соответственные равны, значит прямые параллельны' },
                    { text: <>Сделай односторонние углы в сумме 180°</>, ok: (v) => v === 70, note: 'Сумма 180°, значит прямые параллельны' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Накрест лежащие равны: 60° и 60° — прямые параллельны', 'Соответственные равны: 50° и 50° — параллельны', 'Односторонние в сумме 180°: 70° и 110° — параллельны'] },
            { t: 'ack', label: 'Понял, равные углы дают параллельность' },
            { t: 'choice', rounds: [
                { prompt: 'Накрест лежащие углы 50° и 50°. Прямые?', options: ['Параллельны', 'Пересекаются', 'Перпендикулярны', 'Совпали'], correct: 'Параллельны', hint: 'Равные накрест лежащие — признак', compact: true },
                { prompt: 'Односторонние углы 70° и 100°. Прямые параллельны?', options: ['Нет, сумма не 180°', 'Да', 'Да, сумма 170°', 'Только по понедельникам'], correct: 'Нет, сумма не 180°', hint: '70 + 100 = 170', compact: true },
            ] },
        ],
    },
]
export const PLAN_PARALLEL_SIGNS: SceneLesson = {
    question: 'Признаки параллельности прямых',
    mascot: 'Признаки параллельности',
    last: 'Признаки освоены',
    scenes: L9,
    trials: [
        trial('Признак', 'Накрест лежащие углы $40°$ и $40°$. Прямые…', ['Параллельны', 'Пересекаются', 'Перпендикулярны', 'Неизвестно'], 'Параллельны', 'Равные накрест лежащие — признак'),
        trial('Признак', 'Соответственные углы $75°$ и $75°$. Прямые…', ['Параллельны', 'Пересекаются', 'Перпендикулярны', 'Неизвестно'], 'Параллельны', 'Равные соответственные — признак'),
        trial('Признак', 'Односторонние углы $60°$ и $120°$. Прямые…', ['Параллельны', 'Пересекаются', 'Перпендикулярны', 'Неизвестно'], 'Параллельны', '60 + 120 = 180'),
        trial('Признак', 'Накрест лежащие углы $50°$ и $60°$. Прямые параллельны?', ['Нет', 'Да', 'Да, почти', 'Не знаю'], 'Нет', 'Для параллельности нужно равенство'),
        trial('Признак', 'Односторонние углы $80°$ и $90°$. Прямые параллельны?', ['Нет', 'Да', 'Да, почти', 'Не знаю'], 'Нет', '80 + 90 = 170, не 180'),
        trial('Вывод', 'Прямые параллельны. Что можно сказать про накрест лежащие?', ['Они равны', 'В сумме 180°', 'Они 90°', 'Ничего'], 'Они равны', 'Свойство параллельных прямых'),
        dessert('Что ты проверяешь по углам?', ['Параллельность и настроение', 'Равны ли мои шансы на сотку', 'Сумма усилий — 180°', 'Всё, лишь бы не математику']),
    ],
}

// ===== 10. Сумма углов треугольника =====
const triV = (v: number, ext = false, labels = true): FSpec => {
    const Bp: P2 = [90, 220], Cp: P2 = [210, 220]
    const sinr = (d: number) => Math.sin(d * Math.PI / 180)
    const AB = 120 * sinr(50) / sinr(130 - v)
    const A = polar(Bp, AB, v)
    const pts: Record<string, P2> = { A, B: Bp, C: Cp }
    if (ext) pts._E = [300, 220]
    const segs: FSeg[] = [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }, ...(ext ? [{ a: 'C', b: '_E', arrow: 'b' as const }] : [])]
    const angs: FAng[] = [
        { at: 'B', a: 'C', b: 'A', c: C.blue, r: 26, label: labels ? `${v}°` : undefined },
        { at: 'C', a: 'A', b: 'B', c: C.teal, r: 26, label: labels ? '50°' : undefined },
        { at: 'A', a: 'B', b: 'C', c: C.green, r: 26, label: labels ? `${130 - v}°` : undefined },
    ]
    if (ext) { angs.splice(1, 1); angs.push({ at: 'C', a: '_E', b: 'A', c: C.orange, r: 30, label: '130°' }) }
    return { vb: [320, 250], pts, segs, angs, names: { A: [0, -16], B: [-10, 14], C: [10, 14], _E: null } }
}
const noLabel = (sp: FSpec, pred: (a: FAng) => boolean): FSpec => ({ ...sp, angs: (sp.angs ?? []).map((a) => (pred(a) ? { ...a, label: undefined } : a)) })
const proof = (stage: number): FSpec => {
    const A: P2 = [110, 70], B: P2 = [40, 200], Cc: P2 = [240, 200]
    const pts: Record<string, P2> = { A, B, C: Cc, L: [10, 70], R: [290, 70] }
    const segs: FSeg[] = [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }]
    if (stage >= 1) segs.push({ a: 'L', b: 'R', c: C.teal, w: 4 })
    const angs: FAng[] = [
        { at: 'B', a: 'C', b: 'A', c: C.blue, r: 26 }, { at: 'C', a: 'A', b: 'B', c: C.orange, r: 26 }, { at: 'A', a: 'B', b: 'C', c: C.green, r: 26 },
    ]
    if (stage >= 2) angs.push({ at: 'A', a: 'L', b: 'B', c: C.blue, r: 26 })
    if (stage >= 3) angs.push({ at: 'A', a: 'C', b: 'R', c: C.orange, r: 26 })
    return { vb: [320, 230], pts, segs, angs, names: { A: [0, -16], B: [-10, 14], C: [10, 14], L: null, R: null } }
}
const L10: Scene[] = [
    {
        title: 'Сумма углов', next: 'Сумма знаю', parts: [
            { t: 'say', text: 'Тяни угол B и смотри на сумму', keep: true },
            slider({
                build: (v) => triV(v), range: [30, 100], step: 5, init: 60,
                caption: (v) => <><span style={{ color: C.green }}>{130 - v}°</span> + <span style={{ color: C.blue }}>{v}°</span> + <span style={{ color: C.teal }}>50°</span> = 180°</>,
                goals: [
                    { text: <>Сделай угол A <HandUnderline c={C.purple}>прямым</HandUnderline></>, ok: (v) => v === 40, note: '90° + 40° + 50° = 180°' },
                    { text: <>Сделай угол A равным 60°</>, ok: (v) => v === 70, note: '60° + 70° + 50° = 180°' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Сумма углов треугольника всегда 180°', '50° + 60° + 70° = 180°', 'Знаешь два угла — третий найдёшь'] },
            { t: 'ack', label: 'Понял, три угла дают 180°' },
        ],
    },
    {
        title: 'Почему 180°', next: 'Почему понял', parts: [
            { t: 'say', text: 'Проведи через вершину прямую, параллельную основанию', keep: true },
            deck(proof(0), [
                upd(proof(1)),
                line(<>Прямая параллельна <Mk c={C.teal}>BC</Mk></>),
                upd(proof(2)),
                line(<>Левый угол равен <Mk c={C.blue}>углу B</Mk>: накрест лежащие</>),
                upd(proof(3)),
                line(<>Правый угол равен <Mk c={C.orange}>углу C</Mk>: тоже накрест</>),
                choice({ prompt: 'Три угла сверху вместе — какая это линия?', options: ['Прямая: 180°', 'Угол 90°', 'Круг: 360°', 'Ничего особенного'], correct: 'Прямая: 180°', hint: 'Три угла выстроились вдоль одной прямой', compact: true }),
                ack('Понял, три угла лежат на прямой — это 180°'),
            ]),
            { t: 'choice', rounds: [
                { prompt: 'Два угла 50° и 60°. Третий?', options: ['70°', '110°', '80°', '60°'], correct: '70°', hint: '180 − 50 − 60', compact: true },
                { prompt: 'Один угол 90°, другой 30°. Третий?', options: ['60°', '120°', '30°', '45°'], correct: '60°', hint: '180 − 90 − 30', compact: true },
            ] },
        ],
    },
]
export const PLAN_ANGLE_SUM: SceneLesson = {
    question: 'Теорема о сумме углов треугольника',
    mascot: 'Сумма углов треугольника',
    last: 'Сумма освоена',
    scenes: L10,
    trials: [
        trial('Сумма', 'Сумма углов треугольника равна', ['$180°$', '$90°$', '$360°$', '$270°$'], '$180°$', 'Три угла выстраиваются в прямую'),
        trial('Третий угол', 'Углы треугольника $40°$ и $60°$. Третий?', ['$80°$', '$100°$', '$20°$', '$140°$'], '$80°$', '180 − 40 − 60'),
        trial('Третий угол', 'Углы треугольника $90°$ и $25°$. Третий?', ['$65°$', '$115°$', '$75°$', '$90°$'], '$65°$', '180 − 90 − 25'),
        figTrial('Третий угол', 'Чему равен угол A?', ['$70°$', '$50°$', '$80°$', '$110°$'], '$70°$', '180 − 60 − 50', noLabel(triV(60, false, true), (a) => a.at === 'A'), 280),
        trial('Равнобедренный', 'Угол при вершине равнобедренного треугольника $40°$. Угол при основании?', ['$70°$', '$140°$', '$40°$', '$80°$'], '$70°$', '(180 − 40) ÷ 2'),
        trial('Равносторонний', 'Какой угол у равностороннего треугольника?', ['$60°$', '$90°$', '$45°$', '$30°$'], '$60°$', '180 ÷ 3'),
        trial('Тупой', 'Может ли в треугольнике быть два тупых угла?', ['Нет, сумма больше 180°', 'Да', 'Да, если большой', 'Только в тетради'], 'Нет, сумма больше 180°', 'Два угла больше 90° уже дают больше 180°'),
        dessert('Сколько градусов твоего счастья?', ['Все 180°, вместе с тремя углами', 'Ровно на сотку', 'Минус один урок', 'Считаю, но улыбаюсь']),
    ],
}

// ===== 11. Внешний угол треугольника =====
const L11: Scene[] = [
    {
        title: 'Внешний угол', next: 'Внешний угол вижу', parts: [
            { t: 'say', text: 'Продлили сторону — получился внешний угол', keep: true },
            deck(triV(60, false, false), [
                upd(triV(60, true, false)),
                line(<>Угол <Mk c={C.orange}>рядом с углом C</Mk> — внешний</>),
                ack('Понял, внешний угол смежный с углом треугольника'),
            ]),
            { t: 'choice', rounds: [{ prompt: 'Угол C треугольника 50°. Внешний угол рядом с ним?', options: ['130°', '50°', '40°', '90°'], correct: '130°', hint: 'Они смежные: 180° − 50°', compact: true }] },
        ],
    },
    {
        title: 'Два других угла', next: 'Сумма двух углов', parts: [
            { t: 'say', text: 'Сравни внешний угол с двумя другими', keep: true },
            slider({
                build: (v) => triV(v, true),
                range: [30, 100], step: 5, init: 45,
                caption: (v) => <><span style={{ color: C.green }}>{130 - v}°</span> + <span style={{ color: C.blue }}>{v}°</span> = <span style={{ color: C.orange }}>130°</span></>,
                goals: [
                    { text: <>Сделай угол B равным 60°</>, ok: (v) => v === 60, note: '70° + 60° = 130°: внешний угол' },
                    { text: <>Теперь угол B равным 80°</>, ok: (v) => v === 80, note: '50° + 80° = 130°: внешний угол' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Внешний угол равен сумме двух углов, не смежных с ним', '70° + 60° = 130°', 'Это быстрее, чем вычитать из 180°'] },
            { t: 'ack', label: 'Понял, внешний угол — сумма двух других' },
            { t: 'choice', rounds: [{ prompt: 'Два угла треугольника 40° и 70°. Внешний угол при третьей вершине?', options: ['110°', '70°', '180°', '40°'], correct: '110°', hint: '40° + 70°', compact: true }] },
        ],
    },
]
export const PLAN_EXTERNAL: SceneLesson = {
    question: 'Внешний угол треугольника',
    mascot: 'Внешний угол',
    last: 'Внешний угол освоен',
    scenes: L11,
    trials: [
        trial('Внешний', 'Внешний угол треугольника смежен с', ['Углом треугольника', 'Стороной', 'Высотой', 'Вершиной'], 'Углом треугольника', 'Он получается продолжением стороны'),
        trial('Внешний', 'Угол треугольника $70°$. Смежный внешний?', ['$110°$', '$70°$', '$20°$', '$290°$'], '$110°$', '180 − 70'),
        trial('Сумма', 'Углы треугольника $50°$ и $60°$. Внешний при третьей вершине?', ['$110°$', '$70°$', '$10°$', '$180°$'], '$110°$', '50 + 60'),
        trial('Сумма', 'Внешний угол $120°$, один из несмежных $80°$. Другой?', ['$40°$', '$60°$', '$200°$', '$80°$'], '$40°$', '120 − 80'),
        figTrial('Рисунок', 'Чему равен внешний угол?', ['$130°$', '$50°$', '$80°$', '$180°$'], '$130°$', 'Сумма двух несмежных: 70° + 60°', noLabel(triV(60, true, true), (a) => a.a === '_E'), 280),
        trial('Равнобедренный', 'В равнобедренном треугольнике углы при основании по $50°$. Внешний угол при основании?', ['$130°$', '$50°$', '$80°$', '$100°$'], '$130°$', '180 − 50'),
        dessert('Что у тебя снаружи?', ['Улыбка, а не внешний угол', 'Сумма двух несмежных радостей', 'Прямая к ЕГЭ', 'Продолжение стороны успеха']),
    ],
}

void EDGE; void pause; void PAIR_HL
