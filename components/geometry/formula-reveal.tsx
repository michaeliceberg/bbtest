'use client'

// Шаблон «появления формулы» (CLAUDE.md, «Появление формулы»): важная формула — это событие.
// Порядок (по очереди, не одновременно): золотая рамка с ассоциативной картинкой → название печатается →
// буквы по одной «штампуются» → под ними подписи. Штамп — выбор пользователя (запасной — 'fly', «из картинки»).
// Варианты и демонстрация — /test-formula-reveal.

import { useEffect, useRef } from 'react'
import { motion, type TargetAndTransition, type Transition } from 'framer-motion'
import { Typewriter } from '@/components/geometry/Typewriter'

// «Ню» своим контуром: шрифтовая ν почти не отличается от V, а здесь видны изгибы и завиток греческой буквы.
export const Nu = ({ size = '0.9em' }: { size?: string }) => (
    <svg viewBox="0 0 100 100" role="img" aria-label="ню" className="inline-block" style={{ width: size, height: size, verticalAlign: '-0.08em' }}>
        <path d="M11 30 C17 15 36 9 39 25 C42 41 33 66 31 89 C57 79 85 56 85 33 C85 20 78 12 69 15" fill="none" stroke="currentColor" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={69} cy={17} r={8.5} fill="currentColor" />
    </svg>
)

export type RevealStyle = 'bounce' | 'fly' | 'stamp'
export type FormulaToken = { id: string; node: React.ReactNode; tag?: string; color?: string }

const NAME_AT = 500          // когда начинает печататься название, мс
const LETTERS_AT = 1.9       // когда падает первая буква, с
const GAP = 0.34             // пауза между буквами, с
// сколько длится всё появление — столько ждём перед следующим шагом
export const revealMs = (tokens: FormulaToken[]) =>
    Math.round((LETTERS_AT + tokens.length * GAP + 0.3 + tokens.filter((t) => t.tag).length * 0.3 + 0.5) * 1000)

const ENTER: Record<RevealStyle, (i: number, n: number) => { from: TargetAndTransition; spring: Transition }> = {
    bounce: () => ({ from: { y: -70, scale: 1.7, opacity: 0 }, spring: { type: 'spring', stiffness: 420, damping: 11 } }),
    fly: (i, n) => ({ from: { x: (n / 2 - i - 0.5) * 40, y: -130, scale: 0.15, opacity: 0 }, spring: { type: 'spring', stiffness: 170, damping: 14 } }),
    stamp: () => ({ from: { scale: 3.6, rotate: -16, opacity: 0 }, spring: { type: 'spring', stiffness: 520, damping: 22 } }),
}

export const FormulaReveal = ({ name, sub, picture, tokens, variant = 'stamp', focus, under, onDone }: {
    name: string
    sub?: string
    picture?: React.ReactNode
    tokens: FormulaToken[]
    variant?: RevealStyle
    focus?: string[]                                  // потом: какие буквы яркие, остальные бледнеют
    under?: Record<string, React.ReactNode>           // потом: что стоит под буквой вместо подписи
    onDone?: () => void
}) => {
    const done = useRef(onDone)
    done.current = onDone
    useEffect(() => {
        const t = setTimeout(() => done.current?.(), revealMs(tokens))
        return () => clearTimeout(t)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const tagsAt = LETTERS_AT + tokens.length * GAP + 0.3
    let tagNo = 0
    return (
        <motion.div className="w-full flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3"
            style={{ borderColor: 'rgba(232,182,54,0.85)', backgroundColor: '#161F23', boxShadow: '0 0 14px -4px rgba(232,182,54,0.45)' }}
            initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
            {picture}
            <div className="min-h-[2rem] text-center text-2xl font-black uppercase tracking-wide text-[#F2C35B]">
                <Typewriter text={name} startDelay={NAME_AT} cursor={false} />
            </div>
            {sub && <motion.div className="text-sm font-bold text-[#9AA7B0]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>{sub}</motion.div>}
            <div className="flex w-full items-start justify-center gap-1.5 pt-1">
                {tokens.map((t, i) => {
                    const enter = ENTER[variant](i, tokens.length)
                    const tagDelay = t.tag ? tagsAt + tagNo++ * 0.3 : 0
                    const extra = under?.[t.id]
                    return (
                        <div key={t.id} className="flex min-w-[2rem] flex-col items-center gap-1 transition-opacity duration-500" style={{ opacity: focus && !focus.includes(t.id) ? 0.28 : 1 }}>
                            <motion.div className="flex h-12 items-center text-4xl font-black text-[#F2F7FB]" initial={enter.from}
                                animate={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }} transition={{ ...enter.spring, delay: LETTERS_AT + i * GAP }}>
                                {t.node}
                            </motion.div>
                            <div className="flex h-7 items-start justify-center">
                                {extra ?? (!under && t.tag && (
                                    <motion.span className="whitespace-nowrap text-[11px] font-black" style={{ color: t.color }}
                                        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: tagDelay }}>{t.tag}</motion.span>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </motion.div>
    )
}
