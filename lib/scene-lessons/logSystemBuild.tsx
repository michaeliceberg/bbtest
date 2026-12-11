'use client'

// «В ЕГЭ вместо чисел — иксы»: система из 4 строчек собирается на глазах. Основание и аргумент спускаются
// из самого логарифма (теми же цветами), единицы крупно подпрыгивают, в конце вниз падает знак «≤ 0».

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pointer } from 'lucide-react'
import { Brace, TypedLine, type Part } from '@/components/geometry/scene-engine'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { playJustClick } from '@/lib/sound'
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

// пояснение справа от готовой строчки и кнопка-тезис под системой (по одной на строчку)
const NOTES = [
    { note: 'основание не равно 1', button: 'Основание не равно единице' },
    { note: 'основание всегда больше 0', button: 'Понял, основание всегда больше 0' },
    { note: 'аргумент всегда больше 0', button: 'Запомню, аргумент тоже всегда больше 0' },
    { note: '', button: 'Спускаем сюда знак неравенства' },
]

type Pos = { x: number; y: number }

const SystemBuild = ({ onDone }: { onDone: () => void }) => {
    const [typing, setTyping] = useState(false)
    const [n, setN] = useState(-1)                 // сколько кусочков уже на месте; -1 — ещё не начали
    const [flight, setFlight] = useState<{ i: number; from: Pos; to: Pos } | null>(null)
    const [ok, setOk] = useState(0)                // сколько строчек подтверждено кнопкой
    const [ready, setReady] = useState(0)          // для скольких строчек уже пора показать кнопку
    const [arrow, setArrow] = useState<{ from: Pos; to: Pos; right: number; w: number; h: number } | null>(null)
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
        const row = ENDS.indexOf(n)
        if (row >= 0 && ok <= row) {
            // строчка собрана: пауза (в последней — стрелка от верхнего знака вниз), потом кнопка
            const timers = [setTimeout(() => {
                const top = src.current.s, bottom = dst.current[ITEMS.length - 1]
                if (row === ROWS.length - 1 && top && bottom && box.current) {
                    const o = box.current.getBoundingClientRect(), s = top.getBoundingClientRect(), d = bottom.getBoundingClientRect()
                    const from = { x: s.right - o.left - 8, y: s.bottom - o.top + 4 }, to = { x: d.right - o.left - 10, y: d.top - o.top - 4 }
                    setArrow({ from, to, right: Math.min(o.width - 2, Math.max(from.x, to.x) + 30), w: o.width, h: o.height })
                }
                timers.push(setTimeout(() => setReady(row + 1), row === ROWS.length - 1 ? 1400 : 1300))
            }, 500)]
            return () => timers.forEach(clearTimeout)
        }
        if (n >= ITEMS.length) return
        const item = ITEMS[n]
        const pause = ENDS.includes(n) ? 400 : 150     // после кнопки — чуть выдохнуть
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
    }, [n, ok])

    const confirm = () => {
        playJustClick()
        setOk(ready)
        if (ready === ROWS.length) finish.current()
    }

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
                {typing && <TypedLine text="Не паникуем: тут всего 4 неравенства" onDone={() => setTimeout(() => setN((v) => Math.max(v, 0)), 700)} />}
            </div>
            <div className="flex items-stretch justify-center gap-2 transition-opacity duration-300" style={{ opacity: n >= 0 ? 1 : 0 }}>
                <Brace />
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
                            {NOTES[r].note && n >= ENDS[r] && (
                                <motion.div className="ml-2 flex items-center gap-1.5" initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: ok > r ? 0.4 : 1, x: 0 }} transition={{ delay: ok > r ? 0 : 0.3 }}>
                                    {r === 0 && (
                                        // указательный палец качается влево-вправо: «нет-нет»
                                        <motion.span className="inline-flex origin-bottom text-[#F2C35B]"
                                            animate={ok > r ? { rotate: 0 } : { rotate: [0, -28, 28, -28, 28, 0] }}
                                            transition={{ duration: 1.2, delay: 0.7, repeat: ok > r ? 0 : Infinity, repeatDelay: 0.8 }}>
                                            <Pointer className="w-6 h-6" />
                                        </motion.span>
                                    )}
                                    <span className="w-[120px] whitespace-normal text-[13px] leading-tight text-[#8FA3AE]">{NOTES[r].note}</span>
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            {ready > ok && (
                <motion.div key={ready} className="w-full flex" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={confirm}>{NOTES[ready - 1].button}</button>
                </motion.div>
            )}
            {arrow && (
                // стрелка «сохраняем знак»: от «≤ 0» в самом неравенстве вниз к «≤ 0» в четвёртой строчке
                <svg className="absolute left-0 top-0 overflow-visible pointer-events-none" width={arrow.w} height={arrow.h}>
                    <motion.path d={`M ${arrow.from.x} ${arrow.from.y} C ${arrow.right} ${arrow.from.y + 40} ${arrow.right} ${arrow.to.y - 60} ${arrow.to.x} ${arrow.to.y}`}
                        fill="none" stroke="#F2C35B" strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                    <motion.path d={`M ${arrow.to.x + 1} ${arrow.to.y - 11} L ${arrow.to.x} ${arrow.to.y} L ${arrow.to.x + 11} ${arrow.to.y - 5}`}
                        fill="none" stroke="#F2C35B" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} />
                </svg>
            )}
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
