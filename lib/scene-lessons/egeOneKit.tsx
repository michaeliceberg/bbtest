'use client'

// Общий конструктор разборов задания №1 ЕГЭ (планиметрия, видеоразбор всех типов первого задания).
// Урок = сцена «условие читается и рисуется» (condDrawScene) + сцены решения (колода под чертежом) + закрепление после каждой сцены + тренировка.
// Правила: не больше трёх вариантов ответа на очевидном шаге, закрепление и «Запомни» — с рисунком, числа на сторонах выпрыгивают от стороны.

import { useEffect } from 'react'
import { type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { withPad } from './egeOnePad'
import { MathText } from '@/components/geometry/plain-math'
import { miniFor } from './egeOneDrills'
import type { SceneLesson } from './types'
import type { SceneTrial } from './types'
import { RememberPlate } from '@/components/geometry/WalkthroughLog'
import { C, choice, deck, Fig, GOLD, mid, type DeckCond, type DStep, type FSpec, type P2 } from './planKit'

export const CN = { t: C.teal, g: C.blue, f: C.purple } as Record<string, string>
export const condOf = (text: string): DeckCond => ({ text, colors: CN, only: true })

// Вопрос закрепления получает мини-чертёж по тексту (если он есть и рисунка у вопроса ещё нет)
const drillView = (r: ChoiceRound): ChoiceRound => {
    if (r.view) return r
    const spec = miniFor(r.prompt)
    if (!spec) return r
    const plain = r.prompt.replace(/\$([^$]*)\$/g, '$1').replace(/\{,\}/g, ',')
    return { ...r, view: <div className="w-full flex flex-col items-center gap-2"><div className="w-full flex justify-center"><Fig spec={{ ...tightView(spec), still: stillOf(spec) }} max={260} /></div><div className="w-full text-center text-2xl font-black text-[#F2F7FB]">{plain}</div></div> }
}

// Всё, что уже есть на чертеже, рисуем сразу, без анимации
export const stillOf = (s: FSpec): string[] => [
    ...(s.segs ?? []).map((x) => x.id ?? x.a + x.b),
    ...(s.angs ?? []).map((a) => a.id ?? ''),
    ...(s.circs ?? []).map((c) => c.id ?? ''),
    ...(s.texts ?? []).map((t) => t.id ?? ''),
    ...Object.keys(s.pts).filter((k) => !k.startsWith('_') && s.names?.[k] !== null),
].filter(Boolean)

export const hide = (pts: Record<string, P2>, keep: string[] = []) =>
    Object.fromEntries(Object.keys(pts).filter((k) => !keep.includes(k)).map((k) => [k, null]))

// Подпись длины стороны: стоит снаружи фигуры, перпендикулярно стороне, и выпрыгивает баунсом от самой стороны
export const sideText = (p: P2, q: P2, cen: P2, d: number, t: string, c: string, id: string, size = 22, along = false): NonNullable<FSpec['texts']>[number] => {
    const m = mid(p, q)
    let nx = -(q[1] - p[1]), ny = q[0] - p[0]
    const L = Math.hypot(nx, ny) || 1
    nx /= L; ny /= L
    if ((m[0] - cen[0]) * nx + (m[1] - cen[1]) * ny < 0) { nx = -nx; ny = -ny }
    const x = m[0] + nx * d, y = m[1] + ny * d + 2
    let rot = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI
    if (rot > 90) rot -= 180
    if (rot < -90) rot += 180
    return { x, y, t, c, size, id, from: [m[0] - x, m[1] - y], rot: along ? rot : undefined }
}

// Поворот чертежа на угол: второй пример тренировки выглядит иначе, и ученик не повторяет первый «по памяти»
export const rotSpec = (spec: FSpec, deg: number): FSpec => {
    const r = (deg * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r)
    const [W, H] = spec.vb
    const cx = W / 2, cy = H / 2
    const rot = (p: P2): P2 => [cx + (p[0] - cx) * co - (p[1] - cy) * si, cy + (p[0] - cx) * si + (p[1] - cy) * co]
    const pts = Object.fromEntries(Object.entries(spec.pts).map(([k, v]) => [k, rot(v)])) as Record<string, P2>
    const texts = (spec.texts ?? []).map((t) => { const q = rot([t.x, t.y]); const f = t.from ? ([t.from[0] * co - t.from[1] * si, t.from[0] * si + t.from[1] * co] as P2) : undefined; return { ...t, x: q[0], y: q[1], from: f } })
    // вписываем в рамку с полями: поворот не должен выносить фигуру за край
    const xs = [...Object.values(pts).map((p) => p[0]), ...texts.map((t) => t.x)], ys = [...Object.values(pts).map((p) => p[1]), ...texts.map((t) => t.y)]
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
    const m = 34
    const k = Math.min(1.15, (W - 2 * m) / (maxX - minX || 1), (H - 2 * m) / (maxY - minY || 1))
    const ox = W / 2 - ((minX + maxX) / 2) * k, oy = H / 2 - ((minY + maxY) / 2) * k
    const fit = (p: P2): P2 => [p[0] * k + ox, p[1] * k + oy]
    const fp = Object.fromEntries(Object.entries(pts).map(([kk, v]) => [kk, fit(v)])) as Record<string, P2>
    const vs = Object.entries(fp).filter(([kk]) => !kk.startsWith('_')).map(([, v]) => v)
    const cen: P2 = [vs.reduce((a, v) => a + v[0], 0) / vs.length, vs.reduce((a, v) => a + v[1], 0) / vs.length]
    // подписи вершин уходят от центра фигуры наружу, чтобы не налезать на стороны
    const nm = Object.fromEntries(Object.entries(fp).filter(([kk]) => !kk.startsWith('_') && spec.names?.[kk] !== null).map(([kk, v]) => {
        const dx = v[0] - cen[0], dy = v[1] - cen[1], L = Math.hypot(dx, dy) || 1
        return [kk, [(dx / L) * 24, (dy / L) * 24 + 2] as P2]
    }))
    return {
        ...spec,
        names: nm,
        pts: fp,
        texts: texts.map((t) => { const q = fit([t.x, t.y]); return { ...t, x: q[0], y: q[1], from: t.from ? ([t.from[0] * k, t.from[1] * k] as P2) : undefined } }),
    }
}

// «Камера» вплотную к чертежу: без пустых полей сверху и снизу (экономим высоту экрана телефона)
export const tightView = (spec: FSpec, pad = 30): FSpec => {
    if (spec.view) return spec
    const xs: number[] = [], ys: number[] = []
    for (const [k, v] of Object.entries(spec.pts)) if (!k.startsWith('_')) { xs.push(v[0]); ys.push(v[1]) }
    for (const c of spec.circs ?? []) { const o = spec.pts[c.c]; if (o) { xs.push(o[0] - c.r, o[0] + c.r); ys.push(o[1] - c.r, o[1] + c.r) } }
    for (const t of spec.texts ?? []) { xs.push(t.x - 18, t.x + 18); ys.push(t.y - 14, t.y + 14) }
    if (!xs.length) return spec
    const [W, H] = spec.vb
    const x0 = Math.max(0, Math.min(...xs) - pad), x1 = Math.min(W, Math.max(...xs) + pad)
    const y0 = Math.max(0, Math.min(...ys) - pad), y1 = Math.min(H, Math.max(...ys) + pad)
    return { ...spec, view: [x0, y0, x1 - x0, y1 - y0] }
}

// Ответы: не больше трёх вариантов (верный первым; движок перемешивает)
export const rd = (prompt: string, options: string[], hint: string): ChoiceRound => {
    const o = options.slice(0, 3)
    // видимая длина без команд LaTeX: $\frac{\sqrt{2}}{2}$ — это три знака, а не двадцать
    const vis = Math.max(...o.map((x) => x.replace(/\$|\\[a-z]+|[{}]/g, '').length))
    const layout = o.length === 3 ? (vis <= 8 ? { big3: true } : vis <= 14 ? { small: true } : { compact: true }) : vis <= 26 ? { pair: true } : { compact: true }
    return { prompt, options: o, correct: o[0], hint, ...layout }
}
export const look = (prompt: string, options: string[], hint: string, onCorrect?: Partial<FSpec>) => choice(rd(prompt, options, hint), onCorrect)

// Вопрос с рисунком над ним (для закрепления на других числах)
export const figRound = (spec: FSpec, prompt: string, options: string[], hint: string, max = 280): ChoiceRound => ({
    ...rd(prompt, options, hint),
    view: <div className="w-full flex flex-col items-center gap-2"><div className="w-full flex justify-center"><Fig spec={{ ...tightView(spec), still: stillOf(spec) }} max={max} /></div><div className="w-full text-center text-2xl font-black text-[#F2F7FB]">{prompt}</div></div>,
})

// «Запомни» с картинкой: чертёж и одна короткая строка с числами
const RemWho = ({ spec, caption, rule, done }: { spec: FSpec | null; caption: string; rule?: string; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, 700); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <RememberPlate>
            <div className="w-full flex flex-col items-center gap-2 py-1">
                {spec && <Fig spec={{ ...tightView(spec), still: stillOf(spec), cf: undefined }} max={300} />}
                {rule && <div className="w-full text-center text-2xl font-extrabold text-[#F2F7FB] leading-snug">{rule.includes('$') ? <MathText>{rule}</MathText> : rule}</div>}
                <div className="w-full text-center text-2xl font-black text-[#F2F7FB] leading-snug">{caption}</div>
            </div>
        </RememberPlate>
    )
}
export const remFig = (spec: FSpec | null, caption: string, rule?: string): Part => ({ t: 'custom', plain: true, hold: true, render: (d) => <RemWho spec={spec} caption={caption} rule={rule} done={d} /> })
export const rem = (lines: string[]): Part => ({ t: 'remember', title: 'ЗАПОМНИ', lines })
export const drill = (rounds: ChoiceRound[]): Part => ({ t: 'choice', label: 'Закрепим', rounds })

// Итоговый чертёж сцены: стартовый spec + все upd по порядку
const finalSpec = (spec: FSpec, steps: DStep[]): FSpec => steps.reduce<FSpec>((s, st) => (st.k === 'upd' ? { ...s, ...st.patch } : s), spec)

// Сцена решения: чертёж стоит, условие сжато до активного куска, в конце закрепление на других числах.
// Плашка «Запомни» из rem(...) автоматически становится картинкой: чертёж сцены и одна короткая строка с числами.
export const solveScene = (title: string, next: string, spec: FSpec, cond: DeckCond, steps0: DStep[], tail: Part[] = [], max = 420): Scene => {
    // Кнопку сцены (`next`) показывает движок; свою последнюю кнопку-подтверждение в колоде убираем: две кнопки подряд не нужны
    let steps = steps0
    while (steps.length > 1 && steps[steps.length - 1].k === 'ack') steps = steps.slice(0, -1)
    const fin = finalSpec(spec, steps)
    // Сначала подсказка (правило с чертежом), потом тренировка, потом возвращаемся к задаче
    // «Запомни» — правило, а не кусок задачи: строки с числами и вычислением («5 делим на 0,5 = 10») не показываем
    const taskLike = (l: string) => /\d.*(=|делим на|·)|=\s*\d/.test(l)
    const hints = tail.filter((p) => p.t === 'remember' && !taskLike(p.lines[0])).map((p) => (p.t === 'remember' ? remFig(null, p.lines[0]) : p))
    // задание закрепления про геометрию без чертежа не оставляем (правило «что можно нарисовать — рисуем»)
    const geo = /треугольник|угол|угл|отрез|дуг|окружн|сторон|диагонал|высот|площад|медиан|биссектр|параллелограмм|четырёхугольник/i
    const withFig = (p: Part): Part => {
        if (!(p.t === 'choice' && p.label === 'Закрепим')) return p
        // копию (те же слова, другие числа) не оставляем: второе задание должно отличаться, иначе его незачем решать
        const seen = new Set<string>()
        const rounds = p.rounds.map(drillView).filter((r) => r.view || !geo.test(r.prompt)).filter((r) => { const k = r.prompt.replace(/\d+/g, '#'); if (seen.has(k)) return false; seen.add(k); return true })
        return { ...p, rounds }
    }
    // Последняя сцена («Ответ …»): сразу к ответу, без повторных «Запомни» и тренировок
    const final = /^Ответ/.test(next)
    const tail2 = final ? [] : [...hints, ...tail.filter((p) => p.t !== 'remember').map(withFig).filter((p) => !(p.t === 'choice' && p.label === 'Закрепим' && !p.rounds.length))]
    // Тренировки откладываем в конец урока (`withPractice`): сначала решаем саму задачу, потом тренируем кусочки отдельно
    return { title, next, parts: [deck({ ...spec, still: stillOf(spec) }, steps, max, cond)], __tail: tail2 } as Scene

}

export { GOLD }

// Задание тренировки только текстом: допустимо лишь для чистой арифметики, где нечего рисовать. Для геометрии — `figTrial` с чертежом.
// Прямой `trial` из planKit в уроках раздела не используем: он выводит только текст.
export const textTrial = (tag: string, text: string, options: string[], answer: string, hint: string): SceneTrial => ({ tag, text, options, answer, hint, textOnly: true } as SceneTrial)

// Блок «Давай ещё потренируемся»: собираем тренировки всех сцен после решения задачи
export const withPractice = (l: SceneLesson): SceneLesson => {
    const tails: Part[] = []
    const scenes = l.scenes.map((sc) => {
        const t = (sc as unknown as { __tail?: Part[] }).__tail
        if (t?.length) tails.push(...t)
        const { __tail, ...rest } = sc as unknown as { __tail?: Part[] } & Scene
        void __tail
        return rest as Scene
    })
    if (!tails.length) return { ...l, scenes }
    const practice: Scene = { title: 'Тренируемся', next: 'Всё понятно, к заданиям', parts: [{ t: 'say', text: 'Давай ещё потренируемся', big: true, keep: true }, ...tails] }
    return { ...l, scenes: [...scenes, practice] }
}

export const finishLesson = (l: SceneLesson): SceneLesson => withFigTrials(withPad(withPractice(l)))

// Итоговые задания: у каждого свой рисунок (если его можно нарисовать), задание, повторяющее пример урока («Рисунок»), убираем
export const withFigTrials = (l: SceneLesson): SceneLesson => {
    const i = l.trials.findIndex((t) => t.tag === 'Рисунок')
    // Задания-копии примера урока (те же углы, другие числа) бессмысленны: убираем все, чей текст без цифр повторяется
    const norm = (t: string) => t.replace(/\d+/g, '#')
    const count = new Map<string, number>()
    l.trials.forEach((t) => count.set(norm(t.text), (count.get(norm(t.text)) ?? 0) + 1))
    const rest = l.trials.filter((t, j) => j !== i && !(t.tag === 'Задача' && (count.get(norm(t.text)) ?? 0) > 1))
    return {
        ...l,
        // Геометрическое задание, которое нечем нарисовать, не оставляем: вопрос без чертежа запрещён правилами
        trials: rest.flatMap((t) => {
            if (t.figure) return [t]
            const spec = miniFor(t.text)
            if (!spec) {
                if (!t.allCorrect && /треугольник|угол|угл|отрез|дуг|окружн|сторон|диагонал|высот|площад|медиан|биссектр|параллелограмм|четырёхугольник/i.test(t.text)) return []
                return [t]
            }
            return [{ ...t, hideTag: true, figure: <div className="w-full flex justify-center"><Fig spec={{ ...tightView(spec, 12), still: stillOf(spec) }} max={280} /></div> }]
        }),
    }
}
