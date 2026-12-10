'use client'

// Картинки и мини-демо урока «Кредиты, банки, проценты»: товар → скидка/наценка → новая цена.
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { CHEST_DROP_SOUND, playJustClick, playSound } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

const BLUE = GGEGE_PALETTE.blue.button
const SALE = GGEGE_PALETTE.green.button
const MARKUP = GGEGE_PALETTE.orange.button
const ASK = GGEGE_PALETTE.purple.button
const OK = '#A1D151'
const LINE = '#10181C'

export type ItemName = 'sneaker' | 'glove' | 'bag' | 'phones' | 'shirt' | 'phone'

const ITEMS: Record<ItemName, React.ReactNode> = {
    sneaker: (<>
        <path d="M8 50 L10 24 Q11 18 18 20 L30 28 Q36 32 42 26 L50 20 Q62 36 82 40 Q93 43 93 52 L93 56 L8 56 Z" fill={BLUE} />
        <path d="M6 54 H95 Q95 64 86 64 H14 Q6 64 6 54 Z" fill="#F2F7FB" />
        <path d="M40 31 L48 40 M47 26 L56 36 M55 31 L63 39" stroke="#F2F7FB" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 48 Q36 52 56 46" stroke="#F2C35B" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>),
    glove: (<>
        <path d="M32 54 L30 22 Q30 6 50 6 Q68 6 68 24 L68 34 Q72 24 80 27 Q86 31 80 42 L68 54 Z" fill={GGEGE_PALETTE.raspberry.button} />
        <rect x="29" y="52" width="41" height="14" rx="5" fill="#F2F7FB" />
        <path d="M38 54 V64 M47 54 V64 M56 54 V64 M64 54 V64" stroke="#9AA7B0" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M40 24 L49 33 L58 24" stroke="#F2F7FB" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>),
    bag: (<>
        <path d="M38 16 Q38 4 50 4 Q62 4 62 16" stroke="#9AA7B0" strokeWidth="5" fill="none" />
        <rect x="24" y="12" width="52" height="54" rx="18" fill={GGEGE_PALETTE.teal.button} />
        <rect x="33" y="38" width="34" height="22" rx="8" fill="#161F23" opacity="0.35" />
        <path d="M37 45 H63" stroke="#F2C35B" strokeWidth="3.5" strokeLinecap="round" />
    </>),
    phones: (<>
        <path d="M24 44 V36 Q24 8 50 8 Q76 8 76 36 V44" stroke="#9AA7B0" strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="14" y="36" width="22" height="30" rx="10" fill={GGEGE_PALETTE.purple.button} />
        <rect x="64" y="36" width="22" height="30" rx="10" fill={GGEGE_PALETTE.purple.button} />
    </>),
    shirt: (<>
        <path d="M36 8 Q50 20 64 8 L90 20 L80 36 L70 32 V66 H30 V32 L20 36 L10 20 Z" fill={GGEGE_PALETTE.green.button} />
        <circle cx="50" cy="40" r="9" fill="#F2F7FB" opacity="0.85" />
    </>),
    phone: (<>
        <rect x="31" y="3" width="38" height="66" rx="9" fill="#9AA7B0" />
        <rect x="35" y="10" width="30" height="50" rx="3" fill={BLUE} />
        <circle cx="50" cy="65" r="2.5" fill={LINE} />
        <path d="M41 48 L47 38 L53 44 L59 30" stroke="#F2F7FB" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>),
}
export const Item = ({ name, className }: { name: ItemName; className?: string }) => (
    <svg viewBox="0 0 100 70" className={cn('h-[58px] w-[84px]', className)} aria-hidden>
        <ellipse cx="50" cy="67" rx="38" ry="3" fill="#000" opacity="0.28" />
        {ITEMS[name]}
    </svg>
)

export type Tag = { kind: 'sale' | 'markup' | 'mult' | 'ask'; text: string }
const TAG_COLOR = { sale: SALE, markup: MARKUP, mult: BLUE, ask: ASK }
const TAG_CAPTION = { sale: 'скидка', markup: 'наценка', mult: 'умножили', ask: 'на сколько?' }
const TagView = ({ tag }: { tag: Tag }) => (
    <div className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 min-w-[84px] text-[#10181C]" style={{ background: TAG_COLOR[tag.kind] }}>
        <span className="text-[11px] font-black uppercase leading-none">{TAG_CAPTION[tag.kind]}</span>
        <span className="text-xl font-black leading-tight whitespace-nowrap">{tag.text}</span>
    </div>
)
// Пропуск «?»: пунктирный квадратик; когда ответ найден — зеленеет.
const Slot = ({ value, from }: { value?: string; from?: React.RefObject<HTMLElement> }) => (
    <span className={cn('inline-flex items-center justify-center min-w-[64px] h-[44px] px-2 rounded-xl border-2 text-xl font-black whitespace-nowrap', !value && 'border-dashed')}
        style={{ borderColor: value ? OK : ASK, backgroundColor: '#161F23', color: value ? OK : '#F2F7FB' }}>
        {value
            ? from ? <Drop from={from}>{value}</Drop>
                : <motion.span initial={{ scale: 0.3, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>{value}</motion.span>
            : <span className="animate-slot-label" style={{ ['--slot-c' as string]: ASK } as React.CSSProperties}>?</span>}
    </span>
)

const pop = { type: 'spring' as const, stiffness: 340, damping: 14 }
const Appear = ({ show, children, className }: { show: boolean; children: React.ReactNode; className?: string }) => (
    <motion.div className={className} initial={false} animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.5, y: show ? 0 : -14 }} transition={pop}>{children}</motion.div>
)

// «Товар — скидка — равно — ?». price/result без значения рисуются пропуском.
// short — без ответа справа (рисунок задания в тренировке узкий).
export const PriceRow = ({ item, price, tag, result, shown = 3, short, priceRef, tagRef, resultFrom }: { item: ItemName; price?: string; tag: Tag; result?: string; shown?: number; short?: boolean; priceRef?: React.Ref<HTMLSpanElement>; tagRef?: React.Ref<HTMLDivElement>; resultFrom?: React.RefObject<HTMLElement> }) => (
    <div className={cn('relative grid w-full items-center justify-items-center text-center', short ? 'grid-cols-2' : 'grid-cols-3')}>
        <Appear show={shown >= 1} className="flex flex-col items-center gap-1">
            <Item name={item} />
            {price ? <span ref={priceRef} className="text-xl font-black text-[#F2F7FB] whitespace-nowrap">{price} ₽</span> : <Slot />}
        </Appear>
        <Appear show={shown >= 2}><div ref={tagRef}><TagView tag={tag} /></div></Appear>
        {!short && (
            <>
                {/* «=» ровно посередине между стикером и ответом */}
                <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-black text-[#8A99A3]">
                    <Appear show={shown >= 3}>=</Appear>
                </span>
                <Appear show={shown >= 3} className="flex flex-col items-center gap-1">
                    <Slot value={result && `${result} ₽`} from={resultFrom} />
                </Appear>
            </>
        )}
    </div>
)

// Перелёт: элемент стоит на своём месте, а появляется из места from и летит к себе.
const useOffsetFrom = (from: React.RefObject<HTMLElement>) => {
    const ref = useRef<HTMLDivElement>(null)
    const [d, setD] = useState<{ x: number; y: number } | null>(null)
    useLayoutEffect(() => {
        const a = from.current?.getBoundingClientRect(), b = ref.current?.getBoundingClientRect()
        setD(a && b ? { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2 } : { x: 0, y: 0 })
    }, [from])
    return { ref, d }
}
// Цена спускается вниз копией: наверху она остаётся.
const Drop = ({ from, children }: { from: React.RefObject<HTMLElement>; children: React.ReactNode }) => {
    const { ref, d } = useOffsetFrom(from)
    return (
        <div ref={ref}>
            {!d && <div className="invisible">{children}</div>}
            {d && (
                <motion.div initial={{ x: d.x, y: d.y, scale: 0.75 }} animate={{ x: 0, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 14 }}>{children}</motion.div>
            )}
        </div>
    )
}
// Разбор «сколько теперь стоит»: «было 100%» → сверху падает скидка → «= 70%» → «Ага, понял, осталось 70%» →
// цена спускается → 70 перелетает вниз и делится на 100 → «·» → «=» → «считаем…» → ответ → ответ улетает наверх → кнопка.
export const PriceDemo = ({ item, price, p, result, onDone }: { item: ItemName; price: string; p: number; result: string; onDone: () => void }) => {
    const sale = p < 0
    const left = 100 + p
    const color = sale ? SALE : MARKUP
    const tag: Tag = { kind: sale ? 'sale' : 'markup', text: `${sale ? '−' : '+'}${Math.abs(p)}%` }
    const [shown, setShown] = useState(0) // картинки по очереди
    // 0 кнопка, 1 «было 100%», 2 стикер падает, 3 «= 70%», 4 «Ага, понял», 5 цена спускается, 6 «70» летит вниз, 7 «/100», 8 «·», 9 «=»,
    // 10–12 считаем (точки), 13 ответ, 14 ответ летит наверх, 15 кнопка «Новая цена», 16 готово
    const [s, setS] = useState(0)
    const priceRef = useRef<HTMLSpanElement>(null)
    const leftRef = useRef<HTMLSpanElement>(null)
    const answerRef = useRef<HTMLDivElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)) }
    useEffect(() => {
        const t = [300, 900, 1500].map((ms, i) => setTimeout(() => setShown(i + 1), ms))
        const all = timers.current
        return () => [...t, ...all].forEach(clearTimeout)
    }, [])
    const first = () => {
        if (s) return
        playJustClick(); setS(1)
        later(900, () => { setS(2); playSound(CHEST_DROP_SOUND, 0.25) })
        later(2100, () => setS(3))
        later(3200, () => setS(4))
    }
    const second = () => {
        if (s !== 4) return
        playJustClick(); setS(5)
        ;[1100, 2100, 3000, 3700, 4300, 4800, 5300, 6100, 7200].forEach((ms, i) => later(ms, () => setS(6 + i)))
        later(8400, () => { setS(15); showAnswerMeme(true) })
    }
    const third = () => {
        if (s !== 15) return
        playJustClick(); setS(16); onDone()
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <PriceRow item={item} price={price} shown={shown} result={s >= 14 ? result : undefined} resultFrom={answerRef} tag={tag} priceRef={priceRef} />
            {/* 100% − 30% = 70% */}
            {s >= 1 && (
                <div className={cn('relative mt-5 grid h-[76px] w-full grid-cols-3 items-center justify-items-center text-3xl font-black text-[#F2F7FB] sm:text-4xl transition-opacity duration-500', s >= 5 && 'opacity-30')}>
                    <div className="flex flex-col items-center leading-none">
                        <span className="text-sm font-bold text-[#8A99A3]">было</span>
                        <Appear show={s >= 1}>100%</Appear>
                    </div>
                    <div>
                        {s >= 2 && (
                            <motion.div initial={{ y: -110, scale: 1.4, rotate: -14, opacity: 0 }} animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 12 }}><TagView tag={tag} /></motion.div>
                        )}
                    </div>
                    <div><Appear show={s >= 3}><span ref={leftRef} style={{ color }}>{left}%</span></Appear></div>
                    <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#8A99A3]"><Appear show={s >= 3}>=</Appear></span>
                </div>
            )}
            {s >= 5 && (
                <div className="relative grid h-[130px] w-full grid-cols-3 items-center justify-items-center text-2xl font-black text-[#F2F7FB] sm:text-3xl">
                    <Drop from={priceRef}>{price}</Drop>
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 leading-none">
                        {s >= 6 && <Drop from={leftRef}><span className="text-3xl sm:text-4xl" style={{ color }}>{left}</span></Drop>}
                        {s >= 7 && (
                            <>
                                <motion.span className="block h-[4px] w-[64px] rounded-full bg-[#F2F7FB]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.3 }} />
                                <motion.span className="inline-block text-3xl sm:text-4xl" initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10, delay: 0.3 }}>100</motion.span>
                            </>
                        )}
                    </div>
                    <div className="relative" style={{ color: OK }}>
                        <div ref={answerRef}><Appear show={s >= 13}>{result}</Appear></div>
                        {s >= 10 && s < 13 && (
                            <span className="absolute inset-0 flex items-center justify-center gap-1.5">
                                {[10, 11, 12].map((n) => (
                                    <motion.span key={n} className="h-2.5 w-2.5 rounded-full bg-[#F2F7FB]" initial={false}
                                        animate={{ scale: s >= n ? 1 : 0, y: s === n ? [0, -9, 0] : 0 }} transition={{ duration: 0.35 }} />
                                ))}
                            </span>
                        )}
                    </div>
                    <span className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 8}>·</Appear></span>
                    <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 9}>=</Appear></span>
                </div>
            )}
            {shown >= 3 && (s === 0 || s === 4 || s === 15) && (
                <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: s ? 0.2 : 0.5 }}>
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={s === 15 ? third : s ? second : first}>
                        {s === 15 ? `Новая цена ${result}` : s ? `Ага, понял, ${sale ? 'осталось' : 'стало'} ${left}%` : 'Сколько теперь стоит?'}
                    </button>
                </motion.div>
            )}
        </div>
    )
}

export type ChainStep = { button: string; op: string; value: string }
// Цепочка «было → действие → стало»: каждое нажатие добавляет одно звено вниз.
export const Chain = ({ item, start, steps, onDone }: { item: ItemName; start: string; steps: ChainStep[]; onDone: () => void }) => {
    const [n, setN] = useState(0)
    const [busy, setBusy] = useState(false)
    const go = () => {
        if (busy || n >= steps.length) return
        playJustClick(); setBusy(true); setN(n + 1)
        setTimeout(() => {
            setBusy(false)
            if (n + 1 >= steps.length) { showAnswerMeme(true); setTimeout(onDone, 600) }
        }, 1200)
    }
    return (
        <div className="w-full flex flex-col items-center gap-2 font-black text-[#F2F7FB]">
            <Item name={item} />
            <div className="text-2xl">{start} ₽</div>
            {steps.slice(0, n).map((st, i) => (
                <Fragment key={i}>
                    <motion.div className="rounded-[6px] px-2 py-0.5 text-lg" style={{ backgroundColor: hexToRgba(BLUE, 0.3) }}
                        initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={pop}>{st.op}</motion.div>
                    <motion.div className="text-2xl" initial={{ opacity: 0, y: -16, scale: 0.5 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...pop, delay: 0.5 }}>{st.value} ₽</motion.div>
                </Fragment>
            ))}
            {n < steps.length && !busy && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{steps[n].button}</button>
                </div>
            )}
        </div>
    )
}
