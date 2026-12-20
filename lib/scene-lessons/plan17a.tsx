'use client'

// ЕГЭ 17 планиметрия, часть 1 (видео-разбор): каждая задача — урок. Чертёж посчитан по настоящей геометрии.
// Перед каждым важным решением — мини-упражнение «куда смотреть»: нажми на чертеже или выбери, что здесь видно.

import type { Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { ack, C, choice, deck, dessert, drag, Gold, GOLD, line, Mk, pause, tap, trial, TrickCard, upd, type FSpec, type P2 } from './planKit'
import { askRound, buildScene, condDrawScene, condScene, fit, ix, look as lookK, viewOf } from './plan17kit'
import { lookRow, Par } from './plan17b'
import type { SceneLesson } from './types'

// Мини-упражнение «что тут видно / что делаем»: вопрос короткий, варианты перемешивает движок
const look = (prompt: string, options: string[], hint: string) =>
    choice({ prompt, options, correct: options[0], hint, compact: true })

const hid = (pts: Record<string, P2>, keep: string[] = []) => Object.fromEntries(Object.keys(pts).filter((k) => !keep.includes(k)).map((k) => [k, null]))

// ===== Задача 1. Диагонали трапеции 6 и 8, сумма оснований 10 =====
// Оформление как у урока 632 (эталон): условие читается и сразу рисуется, шпаргалка, чертёж не перерисовывается, быстрый повтор пути.
// Стадии (st): 1 стороны и вершины; 1.2 нажимаем на основания; 1.5 основания оранжевые, BC + AD = 10; 2 диагональ AC; 2.2 «6»; 2.4 диагональ BD;
// 2.6 «8»; 3 точка O и угол «?» между диагоналями.
// Пункт а: 4.2 AC бирюзовая (её сдвигаем); 4.3 DE, точка E, продолжение CE; 4.7 CE = AD (засечки); 4.8 DE = AC = 6; 5 BE; 5.2 BE = 10;
// 6 треугольник BDE; 6.2 он выбран; 6.3 стороны 8, 6, 10 из шпаргалки; 6.5 прямой угол D; 7 AC ∥ DE и угол при O; 7.5 угол BOC = 90°.
// Пункт б: 8 пункт б; 8.2 высота DL; 8.4 прямой угол L; 9 площадь; 9.2 S = 24; 9.4 гипотенуза; 9.6 5 · DL = 24; 10 DL = 4,8.
const P1_SUM = '$BC+AD=10$', P1_AC = '$AC=6$', P1_BD = '$BD=8$', P1_DE = '$DE=6$', P1_BE = '$BE=10$', P1_S = '$S=24$', P1_H = '$DL=4{,}8$'
const GRAY = '#8FA3AF'
const T1 = (st: number, base = 0, ex: { bc?: boolean; ad?: boolean; bounce?: FSpec['bounce'] } = {}): FSpec => {
    const A: P2 = [-0.6, 0], B: P2 = [0, 4.8], Cc: P2 = [3, 4.8], D: P2 = [6.4, 0], E: P2 = [10, 4.8], L: P2 = [6.4, 4.8]
    const VB: [number, number] = [350, 200]
    const { pts } = fit({ A, B, C: Cc, D, E, L }, VB, 20)
    pts.O = ix(pts.A, pts.C, pts.B, pts.D)
    const segs: NonNullable<FSpec['segs']> = []
    const angs: NonNullable<FSpec['angs']> = []
    const ticks: NonNullable<FSpec['ticks']> = []
    const texts: NonNullable<FSpec['texts']> = []
    const dots: NonNullable<FSpec['dots']> = []
    const shown: string[] = []
    const still: string[] = []
    const reg = (at: number, ...ids: string[]) => { if (at <= base) still.push(...ids) }
    // подпись рядом с отрезком: точка на доле t отрезка p–q, сдвинутая на off пикселей по нормали
    const lab = (p: P2, q: P2, t: number, off: number): [number, number] => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1
        return [p[0] + dx * t + (dy / L2) * off, p[1] + dy * t - (dx / L2) * off]
    }
    const showE = st >= 4.3
    // тексты-числа на бледных отрезках тоже прячем: q46 — ищем равные отрезки, q49 — считаем BE
    const q46 = st >= 4.6 && st < 4.9, q49 = st >= 4.9 && st < 5.2
    const baseOn = st >= 1.5 && st < 8
    const bcOn = !!ex.bc || baseOn, adOn = !!ex.ad || baseOn
    const parT = (st >= 4.2 && st < 4.8) || (st >= 7 && st < 7.5)
    const beOn = (st >= 5.2 && st < 8) || (st >= 9.4 && st < 9.7)
    let cf: string[] = []
    if (st >= 1) cf = ['tr']
    if (st >= 2) cf = ['dg']
    if (st >= 3) cf = ['a']
    if (st >= 4 && st < 7) cf = ['tr', 'dg']
    if (st >= 7 && st < 8) cf = ['a']
    if (st >= 8) cf = ['b']
    if (st >= 1) {
        segs.push(
            { a: 'A', b: 'B', id: 'ab', d: 0 },
            { a: 'B', b: 'C', id: 'bc', d: 0.55, c: bcOn ? C.orange : undefined, w: bcOn ? 4 : undefined },
            { a: 'C', b: 'D', id: 'cd', d: 1.1 },
            { a: 'A', b: 'D', id: 'ad', d: 1.65, c: adOn ? C.orange : undefined, w: adOn ? 4 : undefined },
        )
        shown.push('A', 'B', 'C', 'D'); reg(1, 'ab', 'bc', 'cd', 'ad', 'A', 'B', 'C', 'D')
    }
    if (st >= 2) { segs.push({ a: 'A', b: 'C', id: 'ac', c: parT || (st >= 4.2 && st < 4.8) ? C.teal : C.blue, w: 4, d: 0 }); reg(2, 'ac') }
    if (st >= 2.4) { segs.push({ a: 'B', b: 'D', id: 'bd', c: C.green, w: 4, d: 0 }); reg(2.4, 'bd') }
    if (st >= 3) { shown.push('O'); dots.push({ p: 'O' }); reg(3, 'O', 'boc') }
    if (showE) {
        shown.push('E'); dots.push({ p: 'E' }); reg(4.3, 'de', 'E')
        segs.push({ a: 'D', b: 'E', id: 'de', c: parT ? C.teal : C.blue, w: 4, d: 0 })
        segs.push({ a: 'C', b: 'E', id: 'ce', c: st >= 4.7 && st < 8 ? C.orange : undefined, w: st >= 4.7 && st < 8 ? 4 : undefined, d: 0.2 }); reg(4.35, 'ce')
    }
    if (beOn) segs.push({ a: 'B', b: 'E', id: 'be', c: C.orange, w: 4, d: 0 })
    if (st >= 8.2) { segs.push({ a: 'D', b: 'L', id: 'dl', c: C.purple, w: 4, d: 0 }); shown.push('L'); dots.push({ p: 'L' }); reg(8.2, 'dl', 'L') }
    // засечки: AD = CE (две, оранжевые), AC = DE (одна, синие)
    if (st >= 4.7) { ticks.push({ a: 'A', b: 'D', n: 2, c: C.orange }, { a: 'C', b: 'E', n: 2, c: C.orange }); reg(4.7, 'tAD', 'tCE') }
    if (st >= 4.8) { ticks.push({ a: 'A', b: 'C', n: 1, c: C.blue }, { a: 'D', b: 'E', n: 1, c: C.blue }); reg(4.8, 'tAC', 'tDE') }
    // углы
    if (st >= 3) {
        if (st >= 7.5) angs.push({ at: 'O', a: 'B', b: 'C', c: GOLD, right: true, id: 'boc' })
        else angs.push({ at: 'O', a: 'B', b: 'C', c: GRAY, r: 22, lr: 30, label: '?', id: 'boc' })
    }
    if (st >= 7 && st < 7.5) angs.push({ at: 'O', a: 'C', b: 'D', c: GRAY, r: 20, id: 'cod' })
    if (st >= 6.5) { angs.push({ at: 'D', a: 'B', b: 'E', c: GOLD, right: true, id: 'bde' }); reg(6.5, 'bde') }
    if (st >= 8.4) { angs.push({ at: 'L', a: 'D', b: 'E', c: GOLD, right: true, id: 'dll' }); reg(8.4, 'dll') }
    // числа на чертеже: сказанное в условии есть и на чертеже
    if (st >= 1.5 && st < 3.9) { const x = (pts.A[0] + pts.D[0]) / 2; texts.push({ x, y: pts.A[1] + 24, t: 'BC + AD = 10', c: C.orange, size: 17 }) }
    if (st >= 2.2 && st < 8 && !(q49 || (st >= 6 && st < 7))) { const [x, y] = lab(pts.A, pts.C, 0.3, -15); texts.push({ x, y, t: '6', c: C.blue, size: 18 }) }
    if (st >= 2.6 && !((st >= 4.2 && st < 4.3) || (st >= 4.4 && st < 4.5) || q46 || q49)) { const [x, y] = lab(pts.B, pts.D, 0.66, -15); texts.push({ x, y, t: '8', c: C.green, size: 18 }) }
    if (st >= 4.8 && !q49) { const [x, y] = lab(pts.D, pts.E, 0.3, -15); texts.push({ x, y, t: '6', c: C.blue, size: 18 }) }
    if (beOn) texts.push({ x: pts.B[0] + (pts.E[0] - pts.B[0]) * 0.83, y: pts.B[1] - 15, t: '10', c: C.orange, size: 18 })
    if (st >= 8.4 && st < 10) texts.push({ x: pts.D[0] - 24, y: (pts.D[1] + pts.L[1]) / 2, t: 'h = ?', c: C.purple, size: 17 })
    if (st >= 10) texts.push({ x: pts.D[0] - 22, y: (pts.D[1] + pts.L[1]) / 2, t: '4,8', c: C.purple, size: 19 })
    // многоугольник: треугольник BDE (бледный, по нажатию заливается)
    let polys: FSpec['polys']
    if (st >= 6 && st < 7) polys = [{ id: 'tBDE', pts: ['B', 'D', 'E'], c: C.teal, on: st >= 6.2 }]
    // вопрос «Четырёхугольник ACED —»: без заливки, остальные стороны бледные (pale ниже)
    // бледное: нужное, но сейчас не в фокусе
    const OQ = ['boc', 'cod', 'O']
    let pale: string[] | undefined
    if ((st >= 4.2 && st < 4.3) || (st >= 4.4 && st < 4.5)) pale = ['ab', 'bc', 'cd', 'bd', 'B', ...OQ]
    else if (q46) pale = ['ab', 'bd', 'B', ...OQ]
    else if (q49) pale = ['ab', 'cd', 'ac', 'bd', 'de', 'tAC', 'tDE', ...OQ]
    else if (st >= 6 && st < 7) pale = ['ab', 'cd', 'ad', 'ac', 'bc', 'ce', 'A', 'tAD', 'tCE', 'tAC', ...OQ]
    else if (st >= 7 && st < 8) pale = ['ab', 'cd', 'ad', 'bc', 'ce', 'be', 'A', 'tAD', 'tCE']
    else if (st >= 8 && st < 9) pale = ['ab', 'ad', 'ac', 'A', 'tAD', 'tCE', 'tAC', ...OQ]
    else if (st >= 9) pale = ['ab', 'cd', 'ad', 'ac', 'A', 'tAD', 'tCE', 'tAC', ...OQ]
    // шпаргалка
    const padC: string[] = []
    if (st >= 1.5) padC.push(P1_SUM)
    if (st >= 2.2) padC.push(P1_AC)
    if (st >= 2.6) padC.push(P1_BD)
    if (st >= 4.8) padC.push(P1_DE)
    if (st >= 5.2) padC.push(P1_BE)
    if (st >= 9.2) padC.push(P1_S)
    if (st >= 10) padC.push(P1_H)
    const hot: string[] = []
    if (st >= 5 && st < 5.2) hot.push(P1_SUM)
    if (st >= 6.3 && st < 6.5) hot.push(P1_BD, P1_DE, P1_BE)
    if (st >= 9 && st < 9.2) hot.push(P1_BD, P1_DE)
    if (st >= 9.4 && st < 9.6) hot.push(P1_BE)
    if (st >= 9.6 && st < 10) hot.push(P1_S)
    const names: NonNullable<FSpec['names']> = { ...hid(pts, shown), O: shown.includes('O') ? [0, 27] : null }
    const view = viewOf(pts, showE || st >= 4.2 ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D'], 17, 28)
    return { vb: VB, view, pts, segs, angs, ticks, texts, dots, names, cf, still, polys, pale, pad: padC.length ? padC : undefined, padHot: hot.length ? hot : undefined, lbl: st < 1.3 ? 2.4 : 0.15, bounce: ex.bounce }
}
const COND1 = {
    text: '{{tr|Сумма оснований трапеции $ABCD$ равна $10$,}} {{dg|а её диагонали равны $6$ и $8$.}}\n{{a|а) Докажите, что диагонали трапеции перпендикулярны.}}\n{{b|б) Найдите высоту трапеции.}}',
    colors: { tr: C.orange, dg: C.blue, a: GOLD, b: C.green } as Record<string, string>,
}
const COND1D = { ...COND1, only: true }
const S1: Scene[] = [
    condDrawScene({
        text: COND1.text, colors: COND1.colors, init: T1(0), stopAt: 'b', next: 'Давай докажем пункт а)',
        beats: {
            tr: [
                { patch: T1(1), wait: 4800 },
                { tapAsk: { prompt: 'Отметь основания: нажми на BC и на AD', ids: ['bc', 'ad'], patch: (f) => T1(f.length === 2 ? 1.5 : 1.2, 0, { bc: f.includes('bc'), ad: f.includes('ad') }) } },
            ],
            dg: [
                { patch: T1(2), wait: 1100 },
                { patch: T1(2.2), wait: 1100 },
                { patch: T1(2.4), wait: 900 },
                { ask: { round: askRound('Пусть AC = 6. Тогда BD =', ['8', '6', '10', '14'], 'Диагонали 6 и 8'), onCorrect: T1(2.6) } },
            ],
            a: [
                { patch: T1(3), wait: 1200 },
                { loop: [['ac', C.blue, 800], ['bd', C.green, 2000]].map(([id, c, w], i) => ({ patch: T1(3, 0, { bounce: { id: id as string, c: c as string, n: i + 1 } }), wait: w as number })) },
            ],
        },
    }),
    {
        title: 'Сдвигаем диагональ', next: 'Вижу DE = AC = 6', parts: [
            deck(T1(3.9, 3.9), [
                pause(900), upd(T1(4.2, 3.9)),
                drag({
                    card: <TrickCard>Основания надо поставить <Gold>в одну линию</Gold>.<br /><Gold>Сдвинем</Gold> диагональ <i>AC</i></TrickCard>,
                    prompt: <>Потяни <Mk c={C.teal}>AC</Mk> параллельно: пусть <b>A</b> сядет в <b>D</b></>,
                    a: 'A', b: 'C', toA: 'D', c: C.teal, ok: 'Получили DE, параллельную AC',
                }),
                upd(T1(4.3, 4.3)), pause(1300),
                line(<>Теперь <Mk c={C.teal}>DE</Mk><Par />AC, а E лежит на продолжении BC</>, 4200), pause(1500),
                upd(T1(4.4, 4.3)), pause(700),
                lookK('Прямые AC и DE параллельны, AD и CE тоже. Четырёхугольник ACED —', ['параллелограмм', 'трапеция', 'ромб', 'прямоугольник'], 'Две пары параллельных сторон', T1(4.5, 4.4)),
                tap({ prompt: <>Нажми на другой отрезок, равный <Mk c={C.orange}>AD</Mk></>, answers: ['ce'], same: ['ad'], ok: 'CE = AD', why: (id) => (id === 'ad' ? 'AD уже отмечен. Ищем другой отрезок, равный ему' : id === 'de' ? 'DE равен AC, а нужен равный AD' : 'Ищем отрезок, равный основанию AD'), patch: (f) => (f.length ? T1(4.7, 4.3) : T1(4.6, 4.3)) }),
                pause(400),
                tap({ prompt: <>А теперь другой отрезок, равный <Mk c={C.blue}>AC</Mk></>, answers: ['de'], same: ['ac'], ok: 'DE = AC = 6', why: (id) => (id === 'ac' ? 'AC уже отмечен. Ищем другой отрезок, равный ему' : 'Ищем отрезок, равный диагонали AC'), patch: (f) => (f.length ? T1(4.8, 4.7) : T1(4.7, 4.7)) }),
            ], 420, COND1D),
        ],
    },
    {
        title: 'Длина BE', next: 'BE = 10', parts: [
            deck(T1(4.8, 4.8), [
                pause(500), upd(T1(5, 4.8)), pause(900),
                lookK('CE = AD. Тогда BE = BC + CE = BC +', ['AD', 'AC', 'BD', 'DE'], 'CE равен основанию AD'),
                lookRow('$$BE=BC+AD=$$ Смотри в шпаргалку', ['10', '6', '8', '24'], 'Сумма оснований записана в шпаргалке', T1(5.2, 5)),
            ], 420, COND1D),
        ],
    },
    {
        title: 'Треугольник BDE', next: 'Вижу прямой угол D', parts: [
            deck(T1(5.2, 5.2), [
                pause(700), upd(T1(6, 5.2)), pause(800),
                tap({ prompt: <>Посмотрим на треугольник. Нажми на <Mk c={C.teal}>BDE</Mk></>, answers: ['tBDE'], ok: 'Треугольник BDE', why: () => 'Нужен треугольник с вершинами B, D и E', patch: (f) => (f.length ? T1(6.2, 5.2) : T1(6, 5.2)) }),
                upd(T1(6.3, 6.2)), pause(600),
                lookRow('$$6\\cdot 6+8\\cdot 8=$$ Числа — в шпаргалке', ['100', '48', '14', '200'], 'Шестёрка и восьмёрка записаны в шпаргалке'),
                lookRow('$$36+64=100=10\\cdot 10$$ Значит, угол BDE', ['прямой', 'острый', 'тупой', 'нулевой'], 'Против самой длинной стороны', T1(6.5, 6.3)),
            ], 420, COND1D),
        ],
    },
    {
        title: 'Угол между диагоналями', next: 'Пункт а) готов', parts: [
            deck(T1(6.5, 6.5), [
                pause(500), upd(T1(7, 6.5)), pause(700),
                line(<>Прямые <i>AC</i><Par /><i>DE</i> параллельны, BD пересекает обе</>, 1700),
                tap({ prompt: <>Нажми на угол при O, <Mk c={C.orange}>соответственный</Mk> углу BDE</>, answers: ['boc'], ok: '∠BOC и ∠BDE — соответственные', why: (id) => (id === 'cod' ? 'Этот угол смежный с BOC' : 'Нужен угол при O, лежащий так же, как BDE') }),
                lookK('Соответственные углы при параллельных', ['равны', 'в сумме 180°', 'не связаны', 'дополняют до 90°'], 'Параллельные линии, одна секущая'),
                lookK('∠BDE = 90°. Значит, ∠BOC =', ['90°', '45°', '60°', '180°'], 'Как соответственный ему', T1(7.5, 7)),
            ], 420, COND1D),
        ],
    },
    {
        title: 'Высота', next: 'Вижу высоту DL', parts: [
            deck(T1(7.5, 7.5), [
                pause(500), upd(T1(8, 7.5)), pause(900),
                lookK('Высота трапеции — перпендикуляр между основаниями. Проведём из D перпендикуляр к', ['BE', 'AB', 'AC', 'CD'], 'К прямой, на которой лежит основание BC', T1(8.2, 8)),
                pause(1000), upd(T1(8.4, 8.2)), pause(600),
                lookK('В треугольнике BDE отрезок DL — высота к', ['гипотенузе', 'катету BD', 'катету DE', 'вершине B'], 'Она падает из прямого угла'),
            ], 420, COND1D),
        ],
    },
    {
        title: 'Длина DL', next: 'DL = 4,8', parts: [
            deck(T1(8.4, 8.4), [
                pause(500), upd(T1(9, 8.4)), pause(800),
                lookRow('$$\\dfrac12\\cdot 6\\cdot 8=$$ Площадь по катетам', ['24', '48', '14', '12'], 'Половина произведения катетов', T1(9.2, 9)),
                upd(T1(9.4, 9.2)), pause(600),
                lookRow('$$\\dfrac12\\cdot 10\\cdot DL=$$ Та же площадь через BE и DL', ['$5DL$', '$10DL$', '$20DL$', '$\\tfrac{DL}{2}$'], 'Половина от десяти'),
                upd(T1(9.6, 9.4)), pause(500),
                lookRow('$$5DL=24$$ Разделим обе части на', ['5', '24', '10', '2'], 'Чтобы остался один DL'),
                lookRow('$$DL=\\dfrac{24}{5}=$$', ['$4{,}8$', '$4$', '$5{,}2$', '$6$'], 'Двадцать четыре разделить на пять', T1(10, 9.6)),
            ], 420, COND1D),
            { t: 'remember' as const, title: 'ЗАПОМНИ', lines: ['Сдвигаем диагональ', 'Стороны 6, 8, 10: угол 90°', 'Высота: 6 · 8 : 10 = 4,8'] },
        ],
    },
    {
        title: 'Весь путь', next: 'DL = 4,8', parts: [
            deck(T1(3.9, 3.9), [
                upd(T1(4.8, 3.9)), line(<MathText>Сдвинули диагональ: DE = AC = 6</MathText>), ack('Понял, DE = AC = 6'),
                upd(T1(5.2, 4.8)), line(<MathText>BE = BC + AD = 10</MathText>), ack('Понял, BE = 10'),
                upd(T1(6.5, 5.2)), line(<MathText>Стороны 6, 8, 10: угол D прямой</MathText>), ack('Понял, угол D прямой'),
                upd(T1(7.5, 6.5)), line(<><i>AC</i><Par /><i>DE</i>: диагонали под 90°</>), ack('Понял, диагонали под 90°'),
                upd(T1(8.4, 7.5)), line(<MathText>DL — высота трапеции и высота к гипотенузе</MathText>), ack('Понял, DL — высота'),
                upd(T1(10, 8.4)), line(<MathText>{'$DL=\\dfrac{6\\cdot 8}{10}=4{,}8$'}</MathText>, 1500),
            ], 420, COND1D),
        ],
    },
]
export const P17_DIAG: SceneLesson = {
    question: 'ЕГЭ 17: диагонали трапеции',
    mascot: 'Трапеция',
    last: 'Задача решена',
    scenes: S1,
    // упражнения убраны (как в уроке 632): урок заканчивается быстрым повтором пути и одним десертом
    trials: [dessert('Что с лицом после трапеции?', ['Диагонали перпендикулярны, я тоже', 'Сдвигаю проблемы по диагонали', 'Высота 4,8, а настроение выше', 'Параллелограмм в голове сложился'])],
}

// ===== Задача 2. Две окружности в трапеции (AB=10, BC=9, CD=30, AD=39) =====
const T2 = (st: number): FSpec => {
    const s = 8.4, bx = 5 / 3, h = Math.sqrt(875) / 3, r = h / 2
    const X = (x: number): number => 22 + s * x, Y = (y: number): number => 12 + s * (h - y)
    const pts: Record<string, P2> = {
        A: [X(0), Y(0)], D: [X(39), Y(0)], B: [X(bx), Y(h)], C: [X(bx + 9), Y(h)],
        O1: [X(35 / 6), Y(r)], O2: [X(39 - 29.1666667), Y(r)],
        K: [X(bx / 2), Y(h / 2)], N: [X((bx + 9 + 39 + 0) / 2 + 0), Y(h / 2)],
    }
    pts.N = [(pts.C[0] + pts.D[0]) / 2, Y(h / 2)]
    const circs: NonNullable<FSpec['circs']> = [{ c: 'O1', r: r * s, col: undefined, id: 'c1' }, { c: 'O2', r: r * s, id: 'c2' }]
    const segs: NonNullable<FSpec['segs']> = [{ a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'C', b: 'D', id: 'cd' }, { a: 'A', b: 'D', id: 'ad' }]
    const names: NonNullable<FSpec['names']> = { ...hid(pts, ['A', 'B', 'C', 'D']), O1: [0, 16], O2: [0, 16] }
    const dots: NonNullable<FSpec['dots']> = [{ p: 'O1', c: C.blue }, { p: 'O2', c: C.orange }]
    const texts: NonNullable<FSpec['texts']> = [
        { x: 2, y: 78, t: '10', c: C.green, size: 14 }, { x: 175, y: 8, t: '9', c: C.green, size: 14 }, { x: 300, y: 56, t: '30', c: C.green, size: 14 }, { x: 185, y: 118, t: '39', c: C.green, size: 14 },
    ]
    const angs: NonNullable<FSpec['angs']> = []
    if (st >= 1) { segs.push({ a: 'K', b: 'N', id: 'mid', c: C.purple, w: 3, dash: false }); names.K = [-14, 0]; names.N = [14, 0] }
    if (st >= 2) { segs.push({ a: 'O1', b: 'O2', id: 'o1o2', c: C.green, w: 5 }) }
    if (st >= 3) { segs.push({ a: 'A', b: 'O1', c: C.blue, w: 3, id: 'ao' }, { a: 'B', b: 'O1', c: C.blue, w: 3, id: 'bo' }); angs.push({ at: 'O1', a: 'A', b: 'B', c: C.green, right: true, r: 12, id: 'ang' }); names.K = [-14, 0] }
    if (st >= 4) { segs.push({ a: 'C', b: 'O2', c: C.orange, w: 3 }, { a: 'D', b: 'O2', c: C.orange, w: 3 }); angs.push({ at: 'O2', a: 'C', b: 'D', c: C.green, right: true, r: 12 }) }
    if (st >= 5) { texts.push({ x: 60, y: 62, t: '5', c: C.blue, size: 15 }, { x: 255, y: 62, t: '15', c: C.orange, size: 15 }, { x: 155, y: 56, t: '24', c: C.purple, size: 15 }) }
    return { vb: [360, 135], pts, circs, segs, names, dots, texts, angs }
}
const S2: Scene[] = [
    condScene(2),
    buildScene(T2(0), [
        { say: "Рисуем трапецию ABCD: основания BC и AD", segs: ["ab", "bc", "cd", "ad"], pts: ["A", "B", "C", "D"] },
        { say: "Первая окружность касается BC, AD и боковой стороны AB", pts: ["O1"], circs: ["c1"], q: look("Окружность касается обоих оснований. Где её центр?", ["Посередине между основаниями", "Рядом с вершиной A", "На стороне CD", "Над трапецией"], "Одинаково далеко от BC и AD") },
        { say: "Вторая окружность касается BC, CD и AD", pts: ["O2"], circs: ["c2"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say', text: 'Две окружности в трапеции', keep: true },
            deck(T2(0), [
                line(<>Круг O₁ касается <Mk c={C.blue}>BC, AD и AB</Mk></>),
                line(<>Круг O₂ касается <Mk c={C.orange}>BC, AD и CD</Mk></>),
                tap({ prompt: <>Нажми стороны, которых касается <Mk c={C.blue}>O₁</Mk></>, answers: ['bc', 'ad', 'ab'], ok: 'O₁: оба основания и боковая AB', why: () => 'O₁ не касается этой стороны' }),
                ack('Понял, O₁ касается двух оснований'),
            ]),
        ],
    },
    {
        title: 'Параллельность', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Пункт а: O₁O₂ параллельна основаниям', keep: true },
            deck(T2(0), [
                look('Центр O₁ и основания BC, AD. Что заметим?', ['O₁ одинаково далеко от BC и AD (радиус)', 'O₁ лежит на диагонали', 'O₁ лежит на AB', 'O₁ ближе к BC'], 'Круг касается обоих оснований'),
                look('Где лежат точки, одинаково далёкие от двух параллельных прямых?', ['На средней линии между ними', 'На диагонали', 'На высоте', 'На боковой стороне'], 'Ровно посередине'),
                upd(T2(1)),
                tap({ prompt: <>Нажми <Mk c={C.purple}>среднюю линию</Mk></>, answers: ['mid'], ok: 'Средняя линия KN: O₁ лежит на ней', why: () => 'Нужна линия посередине между основаниями' }),
                look('А центр O₂? Он тоже касается обоих оснований', ['Тоже на средней линии', 'На диагонали AC', 'На стороне CD', 'Не знаем'], 'Те же рассуждения'),
                upd(T2(2)),
                line(<>O₁ и O₂ на средней линии, значит <Mk c={C.green}>O₁O₂ ∥ основаниям</Mk></>),
                ack('Понял, оба центра на средней линии'),
            ]),
        ],
    },
    {
        title: 'Длина O₁O₂', next: 'Пункт б) готов', parts: [
            { t: 'say', text: 'Пункт б: найдём O₁O₂', keep: true },
            deck(T2(2), [
                look('Что подсказывает окружность, вписанная в угол?', ['Центр лежит на биссектрисе угла', 'Центр лежит на высоте', 'Центр на медиане', 'Центр в вершине'], 'Касается обеих сторон угла'),
                upd(T2(3)),
                look('Углы A и B при боковой AB в сумме 180°. Чему равен угол AO₁B?', ['90°', '180°', '60°', '45°'], 'Половинки: 90° из 180°'),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> при O₁</>, answers: ['ang'], ok: 'Треугольник AO₁B прямоугольный', why: () => 'Прямой угол при центре O₁' }),
                look('K — середина AB. Что такое O₁K в прямоугольном треугольнике?', ['Медиана к гипотенузе: половина AB', 'Высота к катету', 'Биссектриса', 'Равна AB'], 'Медиана к гипотенузе равна половине гипотенузы'),
                upd(T2(4)), line(<>Так же для O₂: O₂N = CD : 2 = <Mk c={C.orange}>15</Mk></>),
                upd(T2(5)),
                look('KN — средняя линия: (9 + 39) : 2 =', ['24', '48', '30', '12'], 'Полусумма оснований'),
                look('Вся KN = KO₁ + O₁O₂ + O₂N. Чему равно O₁O₂?', ['24 − 5 − 15 = 4', '24 + 5 + 15 = 44', '24 − 15 = 9', '5 + 15 = 20'], 'Из всей линии вычитаем два куска'),
                ack('Понял, O₁O₂ = 4'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Круг касается двух оснований: центр на средней линии', 'Круг в угле: центр на биссектрисе', 'Медиана к гипотенузе 10: равна 5'] },
        ],
    },
]
export const P17_TWOCIRC: SceneLesson = {
    question: 'ЕГЭ 17: две окружности в трапеции',
    mascot: 'Две окружности',
    last: 'Задача решена',
    scenes: S2,
    trials: [
        trial('Где центр', 'Круг касается двух параллельных оснований. Где его центр?', ['На средней линии', 'На диагонали', 'На боковой стороне', 'На высоте'], 'На средней линии', 'Одинаково далеко от обоих оснований'),
        trial('Угол', 'Центр круга в угле лежит на…', ['Биссектрисе угла', 'Медиане', 'Высоте', 'Стороне угла'], 'Биссектрисе угла', 'Одинаково далеко от сторон угла'),
        trial('Средняя линия', 'Основания $9$ и $39$. Средняя линия?', ['$24$', '$48$', '$30$', '$12$'], '$24$', '(9 + 39) : 2'),
        trial('Медиана', 'Гипотенуза прямоугольного треугольника $30$. Медиана к ней?', ['$15$', '$30$', '$60$', '$10$'], '$15$', 'Половина гипотенузы'),
        trial('Итог', 'Средняя линия $24$, куски по бокам $5$ и $15$. Середина?', ['$4$', '$44$', '$9$', '$20$'], '$4$', '24 − 5 − 15'),
        trial('Итог', 'Средняя линия $20$, куски по бокам $3$ и $4$. Середина?', ['$13$', '$27$', '$7$', '$17$'], '$13$', '20 − 3 − 4'),
        dessert('Что с центрами?', ['Нашёл их все на средней линии', 'Центр внимания — это я', 'Мой центр тяжести — шпаргалка', 'Центр вселенной — пятёрка']),
    ],
}

// ===== Задача 3. Равные хорды на сторонах трапеции: AK=15, KL=6, LB=5 =====
const T3 = (st: number): FSpec => {
    const s = 8.5, X = (x: number): number => 14 + s * x, Y = (y: number): number => 10 + s * (24 - y)
    const R = Math.sqrt(153)
    const dirx = 5 / 13, diry = 12 / 13
    const at = (t: number): P2 => [X(t * dirx), Y(t * diry)]
    const pts: Record<string, P2> = {
        A: [X(0), Y(0)], D: [X(33), Y(0)], B: [X(10), Y(24)], C: [X(27.6), Y(24)], O: [X(18), Y(12)],
        K: at(15), L: at(21), E: at(18),
    }
    const circs: NonNullable<FSpec['circs']> = [{ c: 'O', r: R * s, id: 'circ' }]
    const segs: NonNullable<FSpec['segs']> = [{ a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'C', b: 'D', id: 'cd' }, { a: 'A', b: 'D', id: 'ad' }]
    const names: NonNullable<FSpec['names']> = { ...hid(pts, ['A', 'B', 'C', 'D']), O: [10, 14] }
    const dots: NonNullable<FSpec['dots']> = [{ p: 'O', c: C.purple }, { p: 'K' }, { p: 'L' }]
    const texts: NonNullable<FSpec['texts']> = []
    const angs: NonNullable<FSpec['angs']> = []
    const ticks: NonNullable<FSpec['ticks']> = []
    if (st >= 1) {
        // перпендикуляры из O на стороны: равные расстояния
        const f = (a: P2, b: P2): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], t = ((pts.O[0] - a[0]) * dx + (pts.O[1] - a[1]) * dy) / (dx * dx + dy * dy); return [a[0] + dx * t, a[1] + dy * t] }
        pts._f1 = f(pts.A, pts.B); pts._f2 = f(pts.B, pts.C); pts._f3 = f(pts.C, pts.D); pts._f4 = f(pts.A, pts.D)
        segs.push({ a: 'O', b: '_f1', c: C.orange, id: 'p1' }, { a: 'O', b: '_f2', c: C.orange, id: 'p2' }, { a: 'O', b: '_f3', c: C.orange, id: 'p3' }, { a: 'O', b: '_f4', c: C.orange, id: 'p4' })
    }
    if (st >= 2) { segs.push({ a: 'A', b: 'O', c: C.blue, w: 3, id: 'ao' }, { a: 'B', b: 'O', c: C.blue, w: 3, id: 'bo' }, { a: 'C', b: 'O', c: C.blue, w: 3 }, { a: 'D', b: 'O', c: C.blue, w: 3 }) }
    if (st >= 3) angs.push({ at: 'O', a: 'A', b: 'B', c: C.green, right: true, r: 12, id: 'ang' })
    if (st >= 4) { names.E = [-12, -4]; names.K = [-12, 2]; names.L = [-12, -4]; texts.push({ x: 4, y: 150, t: '15', c: C.green, size: 14 }, { x: 36, y: 62, t: '6', c: C.green, size: 14 }, { x: 56, y: 22, t: '5', c: C.green, size: 14 }) }
    if (st >= 5) { segs.push({ a: 'O', b: 'E', c: C.purple, w: 4, id: 'oe' }); texts.push({ x: 112, y: 104, t: 'OE = 12', c: C.purple, size: 16 }) }
    void ticks
    return { vb: [320, 220], pts, circs, segs, names, dots, texts, angs }
}
const S3: Scene[] = [
    condScene(3),
    buildScene(T3(0), [
        { say: "Рисуем трапецию ABCD", segs: ["ab", "bc", "cd", "ad"], pts: ["A", "B", "C", "D"] },
        { say: "Окружность с центром O высекает на сторонах равные хорды", pts: ["O"], circs: ["circ"], q: look("Хорды окружности равны. Что можно сказать про центр?", ["Он одинаково далёк от всех сторон", "Он лежит на вершине", "Он на стороне AB", "Он вне трапеции"], "Равные хорды одинаково далеко от центра") },
        { say: "Сторону AB окружность пересекает в точках K и L", pts: ["K", "L"] },
    ]),
    {
        title: 'Чертёж', next: 'Условие разобрал', parts: [
            { t: 'say', text: 'Окружность режет равные хорды на всех сторонах', keep: true },
            deck(T3(0), [
                look('Что значит «равные хорды»?', ['Каждая сторона отсекает хорду одной длины', 'Стороны трапеции равны', 'Окружность вписана в трапецию', 'Хорды параллельны'], 'Хорды на AB, BC, CD и AD одинаковые'),
                tap({ prompt: <>Нажми <Mk c={C.purple}>окружность</Mk></>, answers: ['circ'], ok: 'Центр O — искомая точка', why: () => 'Нужна окружность с центром O' }),
                ack('Понял, хорды на всех сторонах равны'),
            ]),
        ],
    },
    {
        title: 'Биссектрисы', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'Пункт а: биссектрисы пересекаются в одной точке', keep: true },
            deck(T3(0), [
                look('Равные хорды в одной окружности. Что общего у них?', ['Одинаково далеко от центра', 'Они параллельны', 'Они пересекаются', 'Они диаметры'], 'Чем длиннее хорда, тем ближе к центру'),
                upd(T3(1)),
                tap({ prompt: <>Нажми одно из <Mk c={C.orange}>расстояний</Mk> от O до стороны</>, answers: ['p1', 'p2', 'p3', 'p4'].slice(0, 1), ok: 'Все четыре расстояния равны', why: () => 'Нужен перпендикуляр из O на сторону' }),
                look('O одинаково далеко от сторон угла. Где она лежит?', ['На биссектрисе угла', 'На высоте', 'На медиане', 'На стороне'], 'Точки биссектрисы одинаково далеки от сторон'),
                upd(T3(2)), line(<>O лежит на биссектрисах <Mk c={C.blue}>всех</Mk> четырёх углов</>),
                ack('Понял, все биссектрисы идут через O'),
            ]),
        ],
    },
    {
        title: 'Высота', next: 'Пункт б) готов', parts: [
            { t: 'say', text: 'Пункт б: AK = 15, KL = 6, LB = 5', keep: true },
            deck(T3(2), [
                look('Углы A и B при боковой стороне. Сумма?', ['180°', '90°', '360°', '120°'], 'Односторонние при параллельных'),
                look('Биссектрисы дают половинки: угол AOB =', ['90°', '180°', '45°', '60°'], '180° : 2 = 90°'),
                upd(T3(3)),
                tap({ prompt: <>Нажми <Mk c={C.green}>прямой угол</Mk> при O</>, answers: ['ang'], ok: 'AOB — прямоугольный, AB — гипотенуза', why: () => 'Прямой угол при центре O' }),
                upd(T3(4)),
                look('E — середина хорды KL. Чему равны AE и BE?', ['AE = 18, BE = 8', 'AE = 15, BE = 5', 'AE = 21, BE = 11', 'AE = 13, BE = 13'], 'К 15 прибавляем половину хорды 3; к 5 тоже 3'),
                look('OE — высота к гипотенузе. Чему равен её квадрат?', ['AE · BE', 'AE + BE', 'AE : BE', 'AB · AB'], 'Высота из прямого угла: корень из произведения кусков'),
                upd(T3(5)),
                look('OE = √(18 · 8) =', ['12', '144', '26', '13'], '144 = 12 · 12'),
                look('OE — расстояние до стороны, значит радиус вписанного круга. Высота трапеции?', ['24', '12', '26', '6'], 'Высота — это диаметр вписанного круга'),
                ack('Понял, высота 24'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Равные хорды: одинаково далеко от центра', 'Одинаково далеко от сторон: центр на биссектрисах', 'Высота к гипотенузе из кусков 18 и 8: 12'] },
        ],
    },
]
export const P17_CHORDS: SceneLesson = {
    question: 'ЕГЭ 17: равные хорды в трапеции',
    mascot: 'Равные хорды',
    last: 'Задача решена',
    scenes: S3,
    trials: [
        trial('Хорды', 'Две хорды в одной окружности равны. Расстояния от центра до них?', ['Равны', 'Одно больше', 'Одно вдвое больше', 'Не связаны'], 'Равны', 'Равные хорды одинаково далеко от центра'),
        trial('Биссектриса', 'Точка одинаково далека от сторон угла. Где она?', ['На биссектрисе', 'На высоте', 'На медиане', 'На продолжении стороны'], 'На биссектрисе', 'Свойство биссектрисы'),
        trial('Угол', 'Биссектрисы двух односторонних углов при параллельных пересеклись. Угол между ними?', ['$90°$', '$180°$', '$45°$', '$60°$'], '$90°$', '180° : 2'),
        trial('Куски', 'Хорда на стороне: $AK = 10$, $KL = 4$, $LB = 6$. Чему равен $AE$ до середины хорды $E$?', ['$12$', '$10$', '$14$', '$7$'], '$12$', '10 + 2'),
        trial('Высота', 'Куски $AE = 9$ и $BE = 4$ у прямого угла. Высота к гипотенузе?', ['$6$', '$36$', '$13$', '$5$'], '$6$', '√(9 · 4)'),
        trial('Итог', 'Радиус вписанного круга $6$. Высота трапеции?', ['$12$', '$6$', '$3$', '$36$'], '$12$', 'Диаметр'),
        dessert('Что с хордами?', ['Равны, как мои шансы на сто баллов', 'Биссектрисы сошлись, и я тоже', 'Хорда есть, мелодия будет', 'Центр найден, внутренний мир тоже']),
    ],
}
