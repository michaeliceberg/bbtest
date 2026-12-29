'use client'

// Единое оформление разборов ЕГЭ 19 по эталону урока 713 (CLAUDE.md, «Разбор задачи ЕГЭ с несколькими пунктами»):
//  — буквы из условия (A, S, B…) везде одним цветным стикером;
//  — условие целиком только в первой сцене, в сценах пунктов карточка с одним пунктом;
//  — «Черновик» превращается в шпаргалку наверху: фишки накапливаются, новая подпрыгивает;
//  — слово-упор вопроса («наименьшее», «может ли», «кратно») подчёркнуто от руки.
// Применяется к готовым Scene[] функцией modernize(scenes), сами уроки не переписываются.

import type { ChoiceRound, Part, Scene } from '@/components/geometry/scene-engine'
import { DRAFT_LINES, ack } from './numKit'
import { withStickers } from '@/components/geometry/ege-task-card'
import { pad, uq } from './numDiv'
import { line } from './numEstimate'

const STICKER_COLORS = ['b', 'o', 'p', 't']
const LETTER = /(?<![A-Za-zА-Яа-яЁё0-9\\_^{])([A-Za-z])(?![A-Za-zА-Яа-яЁё0-9_}])/g

// слова-упоры: первое найденное (по порядку списка) подчёркиваем
const KEYS: RegExp[] = [
    /наименьш\p{L}*|наибольш\p{L}*/giu,
    /может ли|можно ли|могло ли|могут ли|существует ли|найдётся ли/giu,
    /различн\p{L}*|попарно/giu,
    /без остатка|остат\p{L}*/giu,
    /нечётн\p{L}*|чётн\p{L}*/giu,
    /кратн\p{L}*|делится|делятся/giu,
    /средн\p{L}* арифметическ\p{L}*|средн\p{L}*/giu,
    /произведен\p{L}*|сумм\p{L}*|разност\p{L}*|частн\p{L}*/giu,
]

// диапазоны вне формул $…$
const plainRanges = (t: string): [number, number][] => {
    const out: [number, number][] = []
    let start = 0, inMath = false
    for (let i = 0; i < t.length; i++) {
        if (t[i] === '$') { if (!inMath) out.push([start, i]); inMath = !inMath; start = i + 1 }
    }
    if (!inMath) out.push([start, t.length])
    return out
}

export const stickerMap = (T: string): Record<string, string> => {
    if (T.includes('[[')) return {}
    const plain = plainRanges(T).map(([a, b]) => T.slice(a, b)).join('\n').replace(/\{\{[^|}]+\|/g, '')
    const map: Record<string, string> = {}
    const re = new RegExp(LETTER.source, 'g')
    let m: RegExpExecArray | null
    while ((m = re.exec(plain))) if (!map[m[1]] && Object.keys(map).length < STICKER_COLORS.length) map[m[1]] = STICKER_COLORS[Object.keys(map).length]
    return map
}

export const stickerize = (text: string, map: Record<string, string>): string => {
    if (!Object.keys(map).length || text.includes('[[')) return text
    let out = '', last = 0
    for (const [a, b] of plainRanges(text)) {
        out += text.slice(last, a)
        out += text.slice(a, b).replace(new RegExp(LETTER.source, 'g'), (m0, ch: string) => (map[ch] ? `[[${ch}|${map[ch]}]]` : m0))
        last = b
    }
    return out + text.slice(last)
}

// вопрос со стикерами и подчёркнутым словом-упором; если менять нечего — undefined
const viewOf = (prompt: string): React.ReactNode | undefined => {
    const hasStk = prompt.includes('[[')
    if (!/=\s*$/.test(prompt) && prompt.length > 14) {
        const ranges = plainRanges(prompt)
        for (const re of KEYS) {
            const g = new RegExp(re.source, re.flags)
            let m: RegExpExecArray | null
            while ((m = g.exec(prompt))) {
                const i = m.index, j = i + m[0].length
                if (!ranges.some(([a, b]) => i >= a && j <= b)) continue
                const before = prompt.slice(0, i)
                if (before.split('[[').length !== before.split(']]').length) continue   // не внутри стикера
                return uq(before, m[0], prompt.slice(j))
            }
        }
    }
    return hasStk ? <>{withStickers(prompt)}</> : undefined
}

const mapRound = <R extends ChoiceRound>(r: R, map: Record<string, string>): R => {
    if (r.view) return r
    const prompt = stickerize(r.prompt, map)
    const view = viewOf(prompt)
    return view ? { ...r, prompt, view } : r
}

// подпись кнопки-тезиса по последнему вопросу тройки: «Понял: 30 + 90 − 99 = 21» или «Понял: нужно взять наименьшее»
const plainText = (s: string) => s.replace(/\[\[([^\]|]+)\|[a-z]\]\]/g, '$1').replace(/\$/g, '').replace(/\\cdot/g, '·').replace(/\\[a-z]+/g, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim()
const thesis = (r: ChoiceRound): string => {
    const prompt = plainText(r.prompt), ans = plainText(r.correct)
    const low = ans.replace(/^[А-ЯЁ](?![А-ЯЁ])/, (c) => c.toLowerCase())
    const body = /=\s*$/.test(prompt) ? `${prompt.split(/\.\s+/).pop()} ${ans}` : low
    const t = `Понял: ${body}`
    return t.length > 46 ? `Понял: ${low}`.slice(0, 46) : t
}

const partLine =(T: string, title: string): string | null => {
    const m = title.match(/^Пункт ([абв])\)/)
    if (!m) return null
    return T.split('\n').find((l) => l.startsWith(`${m[1]})`)) ?? null
}

export const modernize = (scenes: Scene[]): Scene[] => {
    const first = scenes.flatMap((s) => s.parts).find((p) => p.t === 'ege')
    if (!first || first.t !== 'ege') return scenes
    const T = first.text
    if (T.includes('[[')) return scenes   // уже оформлено по эталону
    const map = stickerMap(T)
    const Tm = stickerize(T, map)
    let base: string[] = []
    return scenes.map((sc, si): Scene => {
        const isFirst = si === 0
        let local = [...base]
        const parts: Part[] = []
        const lineOfPart = partLine(Tm, sc.title)
        let ackFact: Part | null = null
        // нет черновика — главный факт первой сцены берём из подписи её последней кнопки («Всего 198 рублей»)
        if (isFirst && !sc.parts.some((x) => DRAFT_LINES.has(x))) {
            const lastAck = [...sc.parts].reverse().find((x) => x.t === 'ack')
            if (lastAck && lastAck.t === 'ack' && !/^(Записал|Понял|Условие|Формул|Идею|Идея|Фишк|Суммы|Читаем|Ищу|Вижу)/.test(lastAck.label)) { base = [stickerize(lastAck.label, map)]; ackFact = lastAck }
        }
        for (const p of sc.parts) {
            if (ackFact && p === ackFact) parts.push(pad(base, [0]))
            const d = DRAFT_LINES.get(p)
            if (d && d.lines.length <= 3) {
                // русский текст в формулу не кладём: в режиме формул пропадают пробелы («1-яоперация»)
                const facts = d.lines.map((l) => (/[а-яё]/i.test(l) && !l.includes('\\') ? l : `$${l}$`))
                local = [...local, ...facts.filter((f) => !local.includes(f))]
                parts.push(pad(local, facts.map((f) => local.indexOf(f))))
                if (isFirst) base = local
                continue
            }
            if (p.t === 'ege') {
                let text = stickerize(p.text, map)
                if (text === Tm && lineOfPart && (p.quiz ?? []).every((qz) => !qz.focus || lineOfPart.includes(`{{${qz.focus}|`))) text = lineOfPart
                if (!isFirst && base.length && !parts.some((x) => x.t === 'fig')) parts.push(pad(base))
                parts.push({ ...p, text, quiz: p.quiz?.map((qz) => mapRound(qz, map)) })
                continue
            }
            if (p.t === 'choice') {
                const rounds = p.rounds.map((r) => mapRound(r, map))
                // длинную цепочку вопросов режем по три: после каждой тройки кнопка-тезис с последним выводом
                if (rounds.length <= 4) { parts.push({ ...p, rounds }); continue }
                const chunks = Math.ceil(rounds.length / 3)
                const size = Math.ceil(rounds.length / chunks)
                for (let k = 0; k < rounds.length; k += size) {
                    const grp = rounds.slice(k, k + size)
                    parts.push({ ...p, rounds: grp })
                    if (k + size < rounds.length) parts.push(ack(thesis(grp[grp.length - 1])))
                }
                continue
            }
            if (p.t === 'say') {
                const text = stickerize(p.text, map)
                parts.push(text !== p.text ? line(text) : p)
                continue
            }
            parts.push(p)
        }
        return { ...sc, parts }
    })
}
