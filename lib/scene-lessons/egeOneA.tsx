'use client'

// ЕГЭ №1, типы 1, 3, 5, 7: синус и косинус в прямоугольном треугольнике (по видеоразбору всех типов первого задания).
// Один конструктор `rightTrig`, у каждого типа свои числа и положение чертежа.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ack, calc, C, EDGE, figTrial, HandUnderline, line, Mk, mid, polar, tap, trial, dessert, upd, type FAng, type FSeg, type FSpec, type P2 } from './planKit'
import { condDrawScene } from './plan17kit'
import { CN, condOf, drill, hide, rd, rem, solveScene } from './egeOneKit'
import { look } from './plan17kit'
import type { SceneLesson } from './types'

type RT = {
    question: string; fn: 'cos' | 'sin'
    t: number                         // положение вершины C на полукруге (градусы): меньше 90 — справа, больше — слева
    hyp: number; leg: 'BC' | 'AC'; legSq: number; legTxt: string; legTex: string
}
const OPP = C.teal, ADJ = C.green, HYP = C.orange
const fmt = (x: number) => String(+x.toFixed(2)).replace('.', ',')
const other = (k: RT) => (k.leg === 'BC' ? 'AC' : 'BC')
const thirdSq = (k: RT) => k.hyp * k.hyp - k.legSq
const third = (k: RT) => Math.round(Math.sqrt(thirdSq(k)))
const answerNum = (k: RT) => (k.fn === 'cos' ? (k.leg === 'BC' ? third(k) : Math.round(Math.sqrt(k.legSq))) : (k.leg === 'BC' ? Math.round(Math.sqrt(k.legSq)) : third(k)))

// Чертёж: вершина C на окружности с диаметром AB, поэтому угол C всегда прямой
const rtSpec = (k: RT, st: number, ex: { col?: Record<string, string> } = {}): FSpec => {
    const A: P2 = [40, 205], B: P2 = [280, 205], Cc = polar([160, 205], 120, k.t)
    const pts: Record<string, P2> = { A, B, C: Cc }
    const cen: P2 = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3]
    const out = (p: P2, q: P2, d: number): P2 => { const m = mid(p, q), dx = m[0] - cen[0], dy = m[1] - cen[1], L = Math.hypot(dx, dy) || 1; return [m[0] + dx / L * d, m[1] + dy / L * d + 2] }
    const col = ex.col ?? {}
    const segs: FSeg[] = [{ a: 'A', b: 'B', id: 'ab', d: 0, c: col.ab }, { a: 'B', b: 'C', id: 'bc', d: 0.5, c: col.bc }, { a: 'C', b: 'A', id: 'ca', d: 1, c: col.ca }]
    const angs: FAng[] = []
    const texts: NonNullable<FSpec['texts']> = []
    const roleCol = (id: 'BC' | 'AC') => (id === 'BC' ? OPP : ADJ)
    if (st >= 1) angs.push({ at: 'C', a: 'A', b: 'B', c: EDGE, right: true, r: 12, id: 'rc' })
    if (st >= 2) {
        texts.push({ x: out(A, B, 20)[0], y: out(A, B, 20)[1], t: String(k.hyp), c: HYP, size: 22, id: 'hypT' })
        const lp = k.leg === 'BC' ? out(B, Cc, 22) : out(Cc, A, 22)
        texts.push({ x: lp[0], y: lp[1], t: k.legTxt, c: roleCol(k.leg), size: 22, id: 'legT' })
    }
    if (st >= 3) angs.push({ at: 'A', a: 'B', b: 'C', c: C.blue, r: 36, id: 'angA' })
    const o = other(k)
    if (st >= 4) { const p = o === 'BC' ? out(B, Cc, 22) : out(Cc, A, 22); texts.push({ x: p[0], y: p[1], t: st >= 5 ? String(third(k)) : '?', c: C.purple, size: 24, id: 'thirdT' }) }
    const cf = st < 2 ? ['t'] : st < 3 ? ['g'] : ['f']
    return { vb: [320, 240], pts, segs, angs, texts, names: { A: [-12, 14], B: [12, 14], C: [k.t < 90 ? 6 : -6, -16] }, cf, lbl: st < 1 ? 2.2 : 0.1 }
}

const rtLesson = (k: RT, trials: SceneLesson['trials'], mascot: string): SceneLesson => {
    const fnRu = k.fn === 'cos' ? 'косинус' : 'синус'
    const fnTex = k.fn === 'cos' ? '\\cos A' : '\\sin A'
    const need = k.fn === 'cos' ? 'AC' : 'BC'                      // нужный катет
    const needWord = k.fn === 'cos' ? 'прилежащий' : 'противолежащий'
    const needCol = k.fn === 'cos' ? ADJ : OPP
    const needId = k.fn === 'cos' ? 'ca' : 'bc'
    const wrongId = k.fn === 'cos' ? 'bc' : 'ca'
    const h = k.hyp, ls = k.legSq, h2 = h * h, c2 = thirdSq(k), c = third(k)
    const num = answerNum(k)
    const ans = fmt(num / h)
    const text = `{{t|В треугольнике $ABC$ угол $C$ равен $90°$,}} {{g|$AB = ${h}$, $${k.leg} = ${k.legTex}$.}} {{f|Найдите $${fnTex}$.}}`
    const cond = condOf(text)
    const S = (st: number, col?: Record<string, string>) => rtSpec(k, st, { col })

    const sCond: Scene = condDrawScene({
        text, colors: CN, init: { ...S(-1), segs: [], texts: [], angs: [], names: hide(S(0).pts) }, next: 'Погнали решать',
        beats: {
            t: [
                { patch: S(0), wait: 3400 },
                { patch: S(1), wait: 900 },
                { ask: { round: rd('Какая сторона самая длинная?', ['AB: она напротив прямого угла', 'BC', 'AC', 'Все равны'], 'Самая длинная лежит напротив самого большого угла'), onCorrect: S(1, { ab: HYP }) } },
            ],
            g: [
                { patch: S(2), wait: 1500 },
                { ask: { round: rd(`Как называется ${k.leg}?`, ['Катет', 'Гипотенуза', 'Медиана', 'Диагональ'], 'Катеты лежат у прямого угла'), onCorrect: S(2) } },
            ],
            f: [
                { patch: S(3), wait: 1400 },
            ],
        },
    })

    // Что такое косинус / синус
    const sDef: Scene = solveScene(`Что такое ${fnRu}`, `Знаю, что делить`, S(3), cond, [
        line(<>Угол <Mk c={C.blue}>A</Mk> стоит в вершине A</>),
        tap({
            prompt: <>Нажми на <HandUnderline c={C.purple}>гипотенузу</HandUnderline></>, answers: ['ab'], ok: 'Гипотенуза: напротив прямого угла',
            why: (id) => (id === 'ab' ? '' : 'Это катет, он лежит у прямого угла'), patch: (f) => (f.length ? { segs: S(3, { ab: HYP }).segs } : {}),
        }),
        upd(S(3, { ab: HYP })),
        tap({
            prompt: <>Нажми на катет, который {k.fn === 'cos' ? <>лежит <HandUnderline c={C.purple}>рядом</HandUnderline> с углом A</> : <>лежит <HandUnderline c={C.purple}>напротив</HandUnderline> угла A</>}</>,
            answers: [needId], ok: k.fn === 'cos' ? 'Прилежащий: он рядом с углом A' : 'Противолежащий: он напротив угла A',
            why: (id) => (id === wrongId ? (k.fn === 'cos' ? 'Этот катет напротив угла A, а нужен рядом' : 'Этот катет рядом с углом A, а нужен напротив') : 'Нужен катет, а не гипотенуза'),
            patch: (f) => (f.length ? { segs: S(3, { ab: HYP, [needId]: needCol }).segs } : {}),
        }),
        upd(S(3, { ab: HYP, [needId]: needCol })),
        look(`Что делим, чтобы получить ${fnRu} A?`, [k.fn === 'cos' ? 'Прилежащий катет на гипотенузу' : 'Противолежащий катет на гипотенузу', k.fn === 'cos' ? 'Противолежащий катет на гипотенузу' : 'Прилежащий катет на гипотенузу', 'Гипотенузу на катет', 'Катет на катет'], 'Катет делим на гипотенузу'),
        ack(k.fn === 'cos' ? 'Понял, косинус: прилежащий на гипотенузу' : 'Понял, синус: противолежащий на гипотенузу'),
    ], [
        drill(k.fn === 'cos' ? [
            rd('Катет рядом с углом равен 4, гипотенуза 5. Чему равен косинус?', ['0,8', '0,6', '1,25', '0,75'], '4 делим на 5'),
            rd('Катет рядом с углом равен 6, гипотенуза 10. Чему равен косинус?', ['0,6', '0,8', '1,67', '0,4'], '6 делим на 10'),
        ] : [
            rd('Катет напротив угла равен 3, гипотенуза 5. Чему равен синус?', ['0,6', '0,8', '0,75', '1,67'], '3 делим на 5'),
            rd('Катет напротив угла равен 8, гипотенуза 10. Чему равен синус?', ['0,8', '0,6', '1,25', '0,4'], '8 делим на 10'),
        ]),
        rem([k.fn === 'cos' ? 'Косинус: катет рядом с углом делим на гипотенузу' : 'Синус: катет напротив угла делим на гипотенузу', k.fn === 'cos' ? 'Катет 4, гипотенуза 5: косинус 4 : 5 = 0,8' : 'Катет 3, гипотенуза 5: синус 3 : 5 = 0,6']),
    ])

    // Не хватает стороны
    const wrongs2 = Array.from(new Set([h2 + ls, h2, ls].map(String))).filter((x) => x !== String(c2)).slice(0, 3)
    const wrongs3 = Array.from(new Set([c2, c + 1, c * 2].map(String))).filter((x) => x !== String(c)).slice(0, 3)
    const pools: [number, number, number][] = [[5, 3, 4], [13, 5, 12], [10, 6, 8], [17, 8, 15]]
    const pi = (k.hyp + k.t) % 4
    const p1 = pools[pi], p2 = pools[(pi + 1) % 4]
    const sThird: Scene = solveScene('Третья сторона', `Нужен катет ${need}`, S(3), cond, [
        look(`Для ${fnRu}а A нужны катет ${need} и гипотенуза.\nЧего не хватает?`, [`Катета ${need}: в условии он не дан`, 'Гипотенузы', 'Угла A', 'Ничего, всё есть'], `В условии даны AB и ${k.leg}`),
        upd(S(4)), pause400(),
        look('Какая теорема связывает стороны прямоугольного треугольника?', ['Теорема Пифагора', 'Теорема синусов', 'Теорема Фалеса', 'Неравенство треугольника'], 'Квадрат гипотенузы равен сумме квадратов катетов'),
        calc([
            { label: `${other(k)}^2`, expr: `${h}^2-${k.legSq === Math.round(k.legSq) && k.legTex.includes('sqrt') ? '(' + k.legTex + ')' : k.legTex}^2`, value: String(c2), options: [String(c2), ...wrongs2], hint: `${h}·${h} минус квадрат катета ${k.leg}`, c: C.purple },
            { label: other(k), expr: `\\sqrt{${c2}}`, value: String(c), options: [String(c), ...wrongs3], hint: `Какое число в квадрате даёт ${c2}`, c: C.purple },
        ]),
        upd(S(5)),
        ack(`Вижу, ${other(k)} = ${c}`),
    ], [
        drill([
            rd(`Гипотенуза ${p1[0]}, катет ${p1[1]}. Чему равен второй катет?`, [String(p1[2]), String(p1[2] + 1), String(p1[0] - p1[1]), String(p1[2] * 2)], `${p1[0]}·${p1[0]} − ${p1[1]}·${p1[1]} = ${p1[2] * p1[2]}`),
            rd(`Гипотенуза ${p2[0]}, катет ${p2[2]}. Чему равен второй катет?`, [String(p2[1]), String(p2[1] + 1), String(p2[0] - p2[2]), String(p2[1] * 2)], `${p2[0]}·${p2[0]} − ${p2[2]}·${p2[2]} = ${p2[1] * p2[1]}`),
        ]),
        rem(['Нужен второй катет: считаем по теореме Пифагора', `Гипотенуза ${p1[0]}, катет ${p1[1]}: ${p1[0]}·${p1[0]} − ${p1[1]}·${p1[1]} = ${p1[2] * p1[2]}, катет ${p1[2]}`]),
    ])

    // Ответ
    const compl = (k.fn === 'cos' ? (k.leg === 'BC' ? Math.round(Math.sqrt(k.legSq)) : c) : (k.leg === 'BC' ? c : Math.round(Math.sqrt(k.legSq))))
    const sAns: Scene = solveScene('Ответ', `Ответ ${ans}`, S(5, { ab: HYP, [needId]: needCol }), cond, [
        line(<>Теперь известны и <Mk c={needCol}>{need}</Mk>, и <Mk c={HYP}>AB</Mk></>),
        calc([{ label: fnTex, expr: `\\frac{${need}}{AB}=\\frac{${num}}{${h}}`, value: fmt(num / h).replace('.', '{,}'), options: [fmt(num / h), fmt(compl / h), fmt(h / num), fmt((num + 1) / h)].map((x) => x.replace(',', '{,}')), hint: `${num} делим на ${h}`, c: C.blue }]),
        line(<>Ответ: <Mk c={C.purple}>{ans}</Mk></>, 1400),
        ack(`Записал ответ ${ans}`),
    ], [
        drill([
            rd('Получилось число 1,5. Что делаем?', ['Проверяем: делим на гипотенузу', 'Плачем', 'Закрываем тетрадь', 'Пишем 1,5 уверенно'], 'Синус и косинус меньше 1: гипотенуза самая длинная'),
            rd(`Катет ${num}, гипотенуза ${h}. Что получится при делении?`, [ans, fmt(h / num), fmt(compl / h), fmt((num + 1) / h)], `${num} делим на ${h}`),
        ]),
        rem(['Ответ всегда меньше 1: гипотенуза самая длинная', `${num} : ${h} = ${ans}`]),
    ])

    return { question: k.question, mascot, last: 'Тип разобран', scenes: [sCond, sDef, sThird, sAns], trials }
}
const pause400 = () => ({ k: 'pause' as const, ms: 400 })

// Типовые задания для тренировки
const rtTrial = (fn: 'cos' | 'sin', h: number, leg: 'AB' | 'AC' | 'BC', legTxt: string, legTex: string, num: number, comp: number): SceneLesson['trials'][number] => {
    const t = `В треугольнике $ABC$ угол $C$ равен $90°$, $AB = ${h}$, $${leg} = ${legTex}$. Найдите $\\${fn} A$.`
    void legTxt
    return trial('Задача', t, [fmt(num / h), fmt(comp / h), fmt(h / num), fmt((num + 1) / h)], fmt(num / h), `Найди второй катет, потом ${num} : ${h}`)
}
const fig = (k: RT) => rtSpec({ ...k, t: 70 }, 2)
const pythTrials = (): SceneLesson['trials'] => [
    trial('Пифагор', 'Гипотенуза равна $13$, катет $5$. Чему равен второй катет?', ['12', '8', '18', '144'], '12', '13·13 − 5·5 = 144'),
    trial('Определение', 'Катет рядом с углом $6$, гипотенуза $10$. Чему равен косинус угла?', ['0,6', '0,8', '1,67', '0,4'], '0,6', 'Катет рядом делим на гипотенузу'),
    trial('Определение', 'Катет напротив угла $8$, гипотенуза $10$. Чему равен синус угла?', ['0,8', '0,6', '1,25', '0,4'], '0,8', 'Катет напротив делим на гипотенузу'),
]

const K1: RT = { question: 'ЕГЭ 1, тип 1: косинус по гипотенузе и катету с корнем', fn: 'cos', t: 70, hyp: 10, leg: 'BC', legSq: 19, legTxt: '√19', legTex: '\\sqrt{19}' }
const K3: RT = { question: 'ЕГЭ 1, тип 3: синус по гипотенузе и катету с корнем', fn: 'sin', t: 100, hyp: 10, leg: 'AC', legSq: 51, legTxt: '√51', legTex: '\\sqrt{51}' }
const K5: RT = { question: 'ЕГЭ 1, тип 5: синус, катет с корнем из 91', fn: 'sin', t: 62, hyp: 10, leg: 'AC', legSq: 91, legTxt: '√91', legTex: '\\sqrt{91}' }
const K7: RT = { question: 'ЕГЭ 1, тип 7: косинус, пифагорова тройка 3, 4, 5', fn: 'cos', t: 112, hyp: 5, leg: 'BC', legSq: 16, legTxt: '4', legTex: '4' }

export const E1_T1 = rtLesson(K1, [
    figTrial('Рисунок', 'Найдите $\\cos A$, если $AB = 10$, $BC = \\sqrt{19}$', ['0,9', '0,1', '1,11', '0,19'], '0,9', 'AC = 9, делим на 10', fig(K1)),
    ...pythTrials(),
    rtTrial('cos', 5, 'BC', '3', '3', 4, 3),
    rtTrial('cos', 10, 'BC', '√51', '\\sqrt{51}', 7, Math.round(Math.sqrt(51))),
    dessert('Что ты запомнил про гипотенузу?', ['Делю на неё и не ошибаюсь', 'Она самая длинная, ей можно', 'Она всегда на последнем месте дроби', 'Гипотенуза — моя любимая сторона']),
], 'Косинус угла A')

export const E1_T3 = rtLesson(K3, [
    figTrial('Рисунок', 'Найдите $\\sin A$, если $AB = 10$, $AC = \\sqrt{51}$', ['0,7', '0,3', '1,43', '0,51'], '0,7', 'BC = 7, делим на 10', fig(K3)),
    ...pythTrials(),
    rtTrial('sin', 10, 'AC', '6', '6', 8, 6),
    rtTrial('sin', 5, 'AC', '4', '4', 3, 4),
    dessert('Что делает синус дружелюбным?', ['Он всегда меньше единицы', 'Он делит на гипотенузу', 'Он любит противолежащие катеты', 'Он ловит меня на ЕГЭ в первом задании']),
], 'Синус угла A')

export const E1_T5 = rtLesson(K5, [
    figTrial('Рисунок', 'Найдите $\\sin A$, если $AB = 10$, $AC = \\sqrt{91}$', ['0,3', '0,7', '3,33', '0,91'], '0,3', 'BC = 3, делим на 10', fig(K5)),
    ...pythTrials(),
    rtTrial('sin', 10, 'AC', '√84', '\\sqrt{84}', 4, Math.round(Math.sqrt(84))),
    rtTrial('sin', 5, 'AC', '3', '3', 4, 3),
    dessert('Как ощущается корень из 91?', ['Страшно, но дробь получилась простая', 'Корень исчез, я победил', 'Девяносто один — это 100 минус 9', 'Корень был лишним, как и сомнения']),
], 'Синус угла A')

export const E1_T7 = rtLesson(K7, [
    figTrial('Рисунок', 'Найдите $\\cos A$, если $AB = 5$, $BC = 4$', ['0,6', '0,8', '1,25', '0,75'], '0,6', 'AC = 3, делим на 5', fig(K7)),
    ...pythTrials(),
    rtTrial('cos', 5, 'AC', '3', '3', 3, 4),
    rtTrial('cos', 10, 'BC', '8', '8', 6, 8),
    dessert('Что ты увидел в числах 3, 4 и 5?', ['Пифагорову тройку, сразу ответ', 'Корни не нужны', 'Старого друга из школы', 'Самую красивую тройку']),
], 'Тройка 3, 4, 5')

export type { Part }
