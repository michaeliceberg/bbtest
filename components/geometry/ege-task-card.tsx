'use client'

// Шаблон «Задача из ЕГЭ» для пошаговых разборов («Стекло с номером», выбран 2026-12-12, пример — /test-ege-card):
// тёмная карточка с градиентом и фиолетовой кромкой, крупный номер задания плашкой на кромке, без картинок.
// Любую задачу из ЕГЭ в разборах показываем ТОЛЬКО так (Part { t: 'ege' } в scene-engine).
//
// Текст интерактивный: куски условия размечаются {{ключ|текст}}, а проп focus подсвечивает нужный кусок —
// так ученик учится видеть в условии главное. Два вида подсветки (focusMode):
//   'marker' — жёлтый текстовыделитель под куском, остальной текст как был;
//   'dim'    — весь остальной текст бледнеет, кусок остаётся ярким.

import { motion } from 'framer-motion'
import { useState } from 'react'
import { ChevronsRight } from 'lucide-react'
import { MathText } from '@/components/geometry/plain-math'
import { Typewriter } from '@/components/geometry/Typewriter'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const INK = '#F2F7FB'
const MARK_INK = '#10181C' // тёмные буквы на сплошном маркере (текстовыделение 2.0)
const BADGE = '#C385F7'
const MARKER = '#F2C35B'

// Буквы-стикеры величин: [[A|b]] — буква A на синем маркере, o — оранжевый, p — фиолетовый, t — бирюзовый.
// Величина с первой строки условия выглядит одинаково во всём разборе, чтобы ученик узнавал её в каждой сцене.
const STK: Record<string, string> = { b: GGEGE_PALETTE.blue.button, o: GGEGE_PALETTE.orange.button, p: GGEGE_PALETTE.purple.button, t: GGEGE_PALETTE.teal.button }
const STK_RE = /(\[\[[^\]|]+\|[a-z]\]\])/
export const withStickers = (t: string): React.ReactNode => t.split(STK_RE).map((part, i) => {
    const m = part.match(/^\[\[([^\]|]+)\|([a-z])\]\]$/)
    if (m) return <span key={i} className="rounded-[3px] px-[5px] font-black" style={{ background: STK[m[2]] ?? STK.b, color: MARK_INK }}>{m[1]}</span>
    return part ? <MathText key={i}>{part}</MathText> : null
})

// Кнопка «Пропустить чтение» под условием: читать длинное условие по буквам или словам не всем хочется.
export function SkipReadButton({ onSkip }: { onSkip: () => void }) {
    return (
        <button type="button" onClick={onSkip}
            className="mx-auto mt-3 flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#1B262C] px-4 py-2 text-base font-black text-[#C9D3D9] active:border-b-2 active:translate-y-[2px]">
            Пропустить чтение<ChevronsRight className="h-5 w-5" />
        </button>
    )
}

export type EgeFocusMode = 'marker' | 'dim'

type Seg = { key: string | null; text: string }
const parseSegs = (text: string): Seg[] => {
    const out: Seg[] = []
    const re = /\{\{([^|}]+)\|((?:[^{}]|\{[^{}]*\})+?)\}\}/g // внутри куска допустимы одноуровневые {…} формул
    let last = 0, m: RegExpExecArray | null
    while ((m = re.exec(text))) {
        if (m.index > last) out.push({ key: null, text: text.slice(last, m.index) })
        out.push({ key: m[1], text: m[2] })
        last = m.index + m[0].length
    }
    if (last < text.length) out.push({ key: null, text: text.slice(last) })
    // стикер-буква не лежит на маркере: кусок с ключом режем вокруг [[A|b]], маркер только на словах
    return out.flatMap((sg) => sg.key === null ? [sg] : sg.text.split(STK_RE).filter(Boolean).map((part) => ({ key: STK_RE.test(part) ? null : sg.key, text: part })))
}

// Режим «читаем глазами» (проп lit): всё условие сразу на месте, но бледное, и загорается по словам.
// Формулу $…$ вместе с прилипшей пунктуацией считаем одним словом.
const WORD_RE = /\$[^$]+\$[^\s$]*|[^\s$]+|\s+/g
const tokens = (t: string): string[] => t.match(WORD_RE) ?? []

// Слова условия по порядку: ключ куска {{ключ|…}} и признак «последнее слово куска» — по ним зажигается маркер.
export const readWords = (text: string) => parseSegs(text).flatMap((s) => {
    const words = tokens(s.text).filter((w) => w.trim())
    return words.map((word, i) => ({ word, key: s.key, last: i === words.length - 1 }))
})

// typed — условие печатается по буквам (onTyped — когда допечаталось), потом рисуется с разметкой для подсветки.
// focus — один ключ или несколько сразу; markColors — свой цвет маркера у ключа (иначе жёлтый).
export function EgeTaskCard({ num, title, compact, text, focus, focusMode = 'marker', typed, onTyped, markColors, badge = true, lit, bounce }: { num?: number; title?: string; compact?: boolean; lit?: number; bounce?: boolean; badge?: boolean; text: string; focus?: string | string[] | null; focusMode?: EgeFocusMode; typed?: boolean; onTyped?: () => void; markColors?: Record<string, string> }) {
    const segs = parseSegs(text)
    const [typing, setTyping] = useState(!!typed)
    let wordNo = 0 // сквозной номер слова для режима чтения
    const body = (t: string, key: string | null) => lit === undefined ? withStickers(t) : tokens(t).map((w, k) => !w.trim() ? w : (
        <span key={k} data-key={key ?? ''} data-word={w} className="transition-opacity duration-300" style={{ opacity: wordNo++ < lit ? 1 : 0.3 }}>{withStickers(w)}</span>
    ))
    return (
        <motion.div className={`relative w-full ${badge ? 'mt-6' : 'mt-1'}`}
            initial={bounce ? { opacity: 0, y: -26, scale: 0.8 } : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={bounce ? { type: 'spring', stiffness: 300, damping: 9 } : { type: 'spring', stiffness: 260, damping: 18 }}>
            <div className={`relative rounded-3xl border border-[#4B3A6B] ${compact ? 'px-3 pb-3' : 'p-4'} ${badge ? (compact ? 'pt-6' : 'pt-7') : 'py-3'}`} style={{ background: 'linear-gradient(135deg, #25303A 0%, #171F25 100%)' }}>
                {badge && <motion.div className="absolute -top-4 left-4 flex items-baseline gap-1 rounded-xl px-3 py-1" style={{ background: BADGE, color: MARK_INK }}
                    initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 420, damping: 14 }}>
                    <span className="text-xs font-black uppercase tracking-widest">ЕГЭ</span>
                    {num !== undefined && <span className="text-2xl font-black leading-none">{num}</span>}
                    {title && <span className="ml-1 text-sm font-black leading-none">{title}</span>}
                </motion.div>}
                <div className={`relative text-left font-medium whitespace-pre-line ${compact ? 'text-[14.5px] leading-[1.38]' : 'text-[17px] leading-[1.55]'}`} style={{ color: INK }}>
                    {typing ? (
                        <Typewriter text={segs.map((x) => x.text).join('').replace(/\$/g, '')} startDelay={700}
                            format={(t) => withStickers(t.replace(/(\[\[[^\]]*\]?|\[)$/, ''))}
                            onDone={() => { setTyping(false); onTyped?.() }} />
                    ) : (() => {
                    const renderSeg = (s: Seg, i: number) => {
                        const on = !!focus && s.key !== null && (Array.isArray(focus) ? focus.includes(s.key) : s.key === focus)
                        const dim = focusMode === 'dim' && !!focus && !on
                        // цветные маркеры (несколько сразу): фон самого текста, переносится по строкам вместе с ним
                        if (markColors && s.key && markColors[s.key]) {
                            return (
                                // «дыхание» маркера (вариант I, выбор пользователя 2026-12-19): одна сплошная плашка на всю фразу
                                // (фон самого куска, на каждой строке прямоугольник одной высоты), цвет плавно светлеет и возвращается; буквы стоят на месте
                                <span key={i} className={`rounded-[3px] px-[3px] font-bold transition-colors duration-500 ${on ? 'mark-breath' : ''}`}
                                    style={{ ['--mk' as string]: markColors[s.key], backgroundColor: on ? markColors[s.key] : 'transparent', color: on ? MARK_INK : INK, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
                                    {body(s.text, s.key)}
                                </span>
                            )
                        }
                        return (
                            <span key={i} className="relative transition-[opacity,background-color] duration-500 rounded-[3px]"
                                style={{ opacity: dim ? 0.22 : 1, color: on && focusMode === 'marker' ? MARK_INK : undefined, fontWeight: on ? 700 : undefined,
                                    // маркер — фон самого куска: на двух строках это два ровных прямоугольника, а не полоска у первой буквы
                                    backgroundColor: on && focusMode === 'marker' ? MARKER : 'transparent', padding: on && focusMode === 'marker' ? '0 3px' : undefined,
                                    boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
                                {on && focusMode === 'dim' ? (
                                    <motion.span key={String(s.key)} className="relative inline-block"
                                        initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>
                                        {withStickers(s.text)}
                                    </motion.span>
                                ) : <span className="relative">{body(s.text, s.key)}</span>}
                            </span>
                        )
                    }
                    // вопрос текущего пункта (№19) — в рамке-плашке; пройденные буквы зачёркнуты, текущая выделена (выбор пользователя 2026-12-30, вариант 9 страницы /test-question-underline)
                    const flat = segs.map((x) => x.text).join('')
                    const m = num === 19 ? /(^|\n)([а-д])\) /.exec(flat) : null
                    if (!m) return segs.map(renderSeg)
                    const cut = m.index + m[1].length, headEnd = m.index // перевод строки перед «а)» уходит: плашка и так с новой строки
                    const head: React.ReactNode[] = [], tail: React.ReactNode[] = []
                    let pos = 0
                    segs.forEach((sg, i) => {
                        const end = pos + sg.text.length
                        const h = sg.text.slice(0, Math.max(0, headEnd - pos)), t = sg.text.slice(Math.max(0, cut - pos))
                        if (h) head.push(renderSeg({ ...sg, text: h }, i))
                        if (t && end > cut) tail.push(renderSeg({ ...sg, text: t }, i))
                        pos = end
                    })
                    const k = 'абвгд'.indexOf(m[2])
                    const blue = GGEGE_PALETTE.blue.button
                    return (<>{head}
                        {k > 0 && <div className="mt-2 flex items-center gap-2">{'абвгд'.slice(0, k + 1).split('').map((l, j) => j < k
                            ? <span key={l} className="text-lg font-extrabold line-through decoration-2 opacity-40">{l})</span>
                            : <motion.span key={l} className="rounded-lg px-2 py-0.5 text-lg font-extrabold" style={{ background: blue, color: MARK_INK }} initial={{ scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }}>{l})</motion.span>)}</div>}
                        <div className="mt-2 rounded-xl border-2 px-[10px] py-[6px]" style={{ borderColor: `${blue}66`, background: `${blue}2E` }}>{tail}</div></>)
                    })()}
                </div>
            </div>
            {typing && <SkipReadButton onSkip={() => { setTyping(false); onTyped?.() }} />}
        </motion.div>
    )
}
