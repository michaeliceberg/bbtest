'use client'

// «В ЕГЭ вместо чисел — иксы»: система из 4 строчек собирается на глазах. Основание и аргумент спускаются
// из самого логарифма (теми же цветами), единицы крупно подпрыгивают, в конце вниз падает знак «≤ 0».

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { TypedLine, type Part } from '@/components/geometry/scene-engine'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const A_COL = GGEGE_PALETTE.purple.button  // основание
const B_COL = GGEGE_PALETTE.teal.button    // аргумент
const WHITE = '#F2F7FB'

const BASE = 'x + 3', ARG = '2x + 5', SIGN = '≤ 0'

type Src = 'a' | 'b' | 's'
type Item = { text: string; fly?: Src; one?: boolean }   // fly — спускается сверху; one — крупная «− 1»
const SRC: Record<Src, { text: string; color: string }> = { a: { text: BASE, color: A_COL }, b: { text: ARG, color: B_COL }, s: { text: SIGN, color: WHITE } }
const a: Item = { text: BASE, fly: 'a' }, b: Item = { text: ARG, fly: 'b' }, one: Item = { text: '− 1', one: true }

const ROWS: Item[][] = [
    [a, { text: '≠ 1' }],
    [a, { text: '> 0' }],
    [b, { text: '> 0' }],
    [{ text: '(' }, a, one, { text: ')' }, { text: '(' }, b, one, { text: ')' }, { text: SIGN, fly: 's' }],
]
const ITEMS = ROWS.flat()
const ENDS = ROWS.map((_, i) => ROWS.slice(0, i + 1).flat().length)   // после этих шагов строчка готова

type Pos = { x: number; y: number }

const SystemBuild = ({ onDone }: { onDone: () => void }) => {
    const [typing, setTyping] = useState(false)
    const [n, setN] = useState(-1)                 // сколько кусочков уже на месте; -1 — ещё не начали
    const [flight, setFlight] = useState<{ i: number; from: Pos; to: Pos } | null>(null)
    const box = useRef<HTMLDivElement>(null)
    const src = useRef<Partial<Record<Src, HTMLElement | null>>>({})
    const dst = useRef<(HTMLElement | null)[]>([])
    const finish = useRef(onDone)
    finish.current = onDone

    useEffect(() => {
        const t = setTimeout(() => setTyping(true), 900)
        return () => clearTimeout(t)
    }, [])

    useEffect(() => {
        if (n < 0) return
        if (n >= ITEMS.length) {
            const t = setTimeout(() => finish.current(), 800)
            return () => clearTimeout(t)
        }
        const item = ITEMS[n]
        const pause = ENDS.includes(n) ? 900 : 150     // новая строчка — даём дочитать прошлую
        const timers = [setTimeout(() => {
            const from = item.fly && src.current[item.fly], to = dst.current[n]
            if (from && to && box.current) {
                const o = box.current.getBoundingClientRect()
                const mid = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top } }
                setFlight({ i: n, from: mid(from), to: mid(to) })
                timers.push(setTimeout(() => { setFlight(null); setN(n + 1) }, 900))
            } else {
                setN(n + 1)
            }
        }, pause + (n > 0 && ITEMS[n - 1].one ? 700 : n > 0 && !ITEMS[n - 1].fly ? 250 : 0))]
        return () => timers.forEach(clearTimeout)
    }, [n])

    const source = (key: Src) => (
        <span ref={(el) => { src.current[key] = el }} className="whitespace-nowrap" style={{ color: SRC[key].color }}>{SRC[key].text}</span>
    )
    let index = -1

    return (
        <div ref={box} className="relative w-full flex flex-col items-center gap-4 font-black text-[#F2F7FB]">
            <div className="flex items-baseline justify-center gap-2 text-3xl md:text-4xl whitespace-nowrap">
                <span>log<sub className="text-[0.65em] align-baseline relative top-[0.35em] px-[2px]">{source('a')}</sub></span>
                <span>({source('b')})</span>
                {source('s')}
            </div>
            <div className="min-h-[28px] text-lg md:text-xl text-center">
                {typing && <TypedLine text="Не паникуем: тут всего 4 строчки" onDone={() => setTimeout(() => setN((v) => Math.max(v, 0)), 700)} />}
            </div>
            <div className="flex items-stretch justify-center gap-2 transition-opacity duration-300" style={{ opacity: n >= 0 ? 1 : 0 }}>
                <svg viewBox="0 0 20 100" preserveAspectRatio="none" className="w-4 self-stretch overflow-visible">
                    <path d="M 18 1 C 6 1 10 14 10 30 C 10 44 8 49 2 50 C 8 51 10 56 10 70 C 10 86 6 99 18 99" fill="none" stroke={WHITE} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <div className="flex flex-col gap-3 text-xl min-[400px]:text-2xl">
                    {ROWS.map((row, r) => (
                        <div key={r} className="flex items-center h-10 whitespace-nowrap">
                            {row.map((item, c) => {
                                const i = ++index
                                const shown = i < n
                                const gap = c > 0 && item.text !== ')' && row[c - 1].text !== '(' && !(item.text === '(') ? 'ml-1.5' : ''
                                return (
                                    <motion.span key={c} ref={(el) => { dst.current[i] = el }} className={`inline-block ${gap} ${item.one ? 'text-[1.45em]' : ''}`}
                                        style={{ color: item.fly ? SRC[item.fly].color : WHITE }}
                                        initial={false}
                                        animate={shown ? { opacity: 1, scale: item.one ? [0, 2.2, 0.85, 1.2, 1] : item.fly ? 1 : [0.4, 1.3, 1] } : { opacity: 0, scale: 1 }}
                                        transition={{ opacity: { duration: 0.05 }, scale: { duration: item.one ? 0.8 : 0.35 } }}>
                                        {item.text}
                                    </motion.span>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>
            {flight && (() => {
                const s = SRC[ITEMS[flight.i].fly!], { from, to } = flight
                return (
                    <motion.span key={flight.i} className="absolute left-0 top-0 w-0 h-0 flex items-center justify-center whitespace-nowrap text-2xl pointer-events-none"
                        style={{ color: s.color }}
                        initial={{ x: from.x, y: from.y, scale: 1 }}
                        animate={{ x: to.x, y: to.y, scale: [1, 1.5, 1] }}
                        transition={{ duration: 0.85, ease: 'easeInOut' }}>{s.text}</motion.span>
                )
            })()}
        </div>
    )
}

export const systemBuild: Part = { t: 'custom', label: 'Система по шагам', render: (done) => <SystemBuild onDone={done} /> }
