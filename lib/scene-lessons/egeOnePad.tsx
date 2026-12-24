import type { SceneLesson } from './types'
import { deck, type DeckCond, type DStep, type FSpec } from './planKit'

// «Шпаргалка» из условия: известные величины, которые держим перед глазами в каждой сцене решения
export const padFromText = (text: string): string[] => {
    const t = text.replace(/\{\{[^|}]+\|/g, '').replace(/\}\}/g, '')
    const out: string[] = []
    const add = (x: string) => { if (!out.includes(x)) out.push(x) }
    for (const m of t.matchAll(/\$([A-Z]{2} = [^$]+)\$/g)) add(`$${m[1]}$`)
    for (const m of t.matchAll(/[Сс]торона \$([A-Z]{2})\$ равна \$([^$]+)\$/g)) add(`$${m[1]} = ${m[2]}$`)
    for (const m of t.matchAll(/[Уу]гол \$([A-Z]{1,3})\$[^.]*?равен \$([^$]+)\$/g)) add(`$\\angle ${m[1]} = ${m[2]}$`)
    for (const m of t.matchAll(/дуга \$([A-Z]{2})\$[^.]*?равна \$([^$]+)\$/g)) add(`$\\smile ${m[1]} = ${m[2]}$`)
    for (const m of t.matchAll(/Площадь [^$]*?(?:\$[A-Z]+\$ )?равна \$([^$]+)\$/g)) add(`$S = ${m[1]}$`)
    for (const m of t.matchAll(/Точка \$([A-Z])\$ — середина стороны \$([A-Z])([A-Z])\$/g)) add(`$${m[2]}${m[1]} = ${m[1]}${m[3]}$`)
    const two = /равны\}?\}? ?(?:\{\{[^|}]+\|)?\$(\d+°)\$ и \$(\d+°)\$/.exec(text.replace(/\{\{[^|}]+\|/g, '').replace(/\}\}/g, ''))
    if (two) { add(`$${two[1]}$`); add(`$${two[2]}$`) }
    for (const m of t.matchAll(/на \$(\d+°)\$ больше/g)) add(`центральный на $${m[1]}$ больше вписанного`)
    for (const m of t.matchAll(/Стороны [^$]*равны \$(\d+)\$ и \$(\d+)\$/g)) { add(`$${m[1]}$ и $${m[2]}$ — стороны`) }
    for (const m of t.matchAll(/Две стороны треугольника равны \$(\d+)\$ и \$(\d+)\$/g)) { add(`$${m[1]}$ и $${m[2]}$ — стороны`) }
    for (const m of t.matchAll(/[Вв]ысота[^$]*? равна \$(\d+)\$/g)) add(`$h = ${m[1]}$ к одной стороне`)
    if (/средняя линия/.test(t)) add('$DE$ — средняя линия')
    if (/касается/.test(t) || /касательн/.test(t)) add('$CA$ — касательная')
    if (/биссектрис/.test(t) && /медиан/.test(t)) { add('$CD$ — биссектриса'); add('$CM$ — медиана') }
    if (/прямоугольного/.test(t) && !out.some((x) => /angle C/.test(x))) add('$\\angle C = 90°$')
    if (/диаметры/.test(t)) add('$AC$ и $BD$ — диаметры')
    return out
}

// Вставляем шпаргалку в колоды сцен урока (там, где свой набор не задан чертежом)
export const withPad = (l: SceneLesson): SceneLesson => {
    type DeckPart = { t: 'custom'; __deck?: { spec: FSpec; steps: DStep[]; max?: number; cond?: DeckCond } }
    let given: string[] = []
    for (const sc of l.scenes) for (const p of sc.parts as unknown as DeckPart[]) if (p.__deck?.cond && !given.length) given = padFromText(p.__deck.cond.text)
    if (!given.length) return l
    return { ...l, scenes: l.scenes.map((sc) => ({ ...sc, parts: sc.parts.map((p) => {
        const d = (p as unknown as DeckPart).__deck
        if (!d || d.spec.pad) return p
        return deck({ ...d.spec, pad: given }, d.steps, d.max, d.cond) as unknown as typeof p
    }) })) }
}
