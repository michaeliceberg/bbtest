'use client'

// Картинки и мини-демо урока «Кредиты, банки, проценты»: товар → скидка/наценка → новая цена.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useWalkthroughCombo, walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { CHEST_DROP_SOUND, WRONG_ANSWER_SOUND, playJustClick, playSound } from '@/lib/sound'
import { HintLamp } from '@/components/hint-button'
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
const TAG_CAPTION = { sale: 'скидка', markup: 'наценка', mult: '', ask: 'на сколько?' }
const TagView = ({ tag }: { tag: Tag }) => (
    <div className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 min-w-[84px] text-[#10181C]" style={{ background: TAG_COLOR[tag.kind] }}>
        {TAG_CAPTION[tag.kind] && <span className="text-[11px] font-black uppercase leading-none">{TAG_CAPTION[tag.kind]}</span>}
        <span className="text-xl font-black leading-tight whitespace-nowrap">{tag.text}</span>
    </div>
)
// Что ищем: бледный «?» без рамки, медленно покачивается; когда ответ найден — зелёная плашка.
// given — цена дана в условии (не спрашиваем про неё): бледно, без рамки
const Slot = ({ value, from, given }: { value?: string; from?: React.RefObject<HTMLElement>; given?: boolean }) => given && value ? (
    <span className="inline-flex items-center justify-center min-w-[64px] h-[44px] px-2 text-xl font-black whitespace-nowrap text-[#6B7A83]">{value}</span>
) : (
    <span className={cn('inline-flex items-center justify-center min-w-[64px] h-[44px] px-2 rounded-xl border-2 text-xl font-black whitespace-nowrap', !value && 'border-transparent')}
        style={value ? { borderColor: OK, backgroundColor: '#161F23', color: OK } : undefined}>
        {value
            ? from ? <Drop from={from}>{value}</Drop>
                : <motion.span initial={{ scale: 0.3, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>{value}</motion.span>
            : <motion.span className="inline-block text-3xl text-[#6B7A83]" animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>?</motion.span>}
    </span>
)

const pop = { type: 'spring' as const, stiffness: 340, damping: 14 }
const Appear = ({ show, children, className }: { show: boolean; children: React.ReactNode; className?: string }) => (
    <motion.div className={className} initial={false} animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.5, y: show ? 0 : -14 }} transition={pop}>{children}</motion.div>
)

// «Товар — скидка — равно — ?». price/result без значения рисуются пропуском.
// short — без ответа справа (рисунок задания в тренировке узкий).
export const PriceRow = ({ item, price, tag, result, shown = 4, short, priceRef, tagRef, resultFrom, given }: { given?: boolean; item: ItemName; price?: string; tag: Tag; result?: string; shown?: number; short?: boolean; priceRef?: React.Ref<HTMLSpanElement>; tagRef?: React.Ref<HTMLDivElement>; resultFrom?: React.RefObject<HTMLElement> }) => (
    <div className={cn('relative grid w-full items-center justify-items-center text-center', short ? 'grid-cols-2' : 'grid-cols-3')}>
        <Appear show={shown >= 1} className="flex flex-col items-center gap-1">
            <Item name={item} />
            <motion.div initial={false} animate={{ y: shown >= 1 ? 0 : -26, opacity: shown >= 1 ? 1 : 0 }} transition={{ ...pop, delay: shown >= 1 ? 0.35 : 0 }}>
                {price ? <span ref={priceRef} className="text-xl font-black text-[#F2F7FB] whitespace-nowrap">{price} ₽</span> : <Slot />}
            </motion.div>
        </Appear>
        <Appear show={shown >= 2}><div ref={tagRef}><TagView tag={tag} /></div></Appear>
        {!short && (
            <>
                {/* «=» ровно посередине между стикером и ответом */}
                <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl font-black text-[#8A99A3]">
                    <Appear show={shown >= 3}>=</Appear>
                </span>
                <Appear show={shown >= 4} className="flex flex-col items-center gap-1">
                    <Slot value={result && `${result} ₽`} from={resultFrom} given={given} />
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
// Стикер скидки (наценки) срывается сверху, замахивается и бьёт по числу, потом отскакивает и тает.
const HIT_MS = 1000
const HIT_AT = 0.7 // доля времени, когда стикер касается числа
const Hit = ({ from, tag }: { from: React.RefObject<HTMLElement>; tag: Tag }) => {
    const { ref, d } = useOffsetFrom(from)
    return (
        <div ref={ref} className="pointer-events-none absolute left-1/2 top-0 z-10 -ml-[42px] w-[84px]">
            {d && (
                <motion.div initial={{ x: d.x, y: d.y, scale: 1, rotate: 0, opacity: 1 }}
                    animate={{ x: [d.x, 0, 0, 26], y: [d.y, -34, 14, -46], scale: [1, 1.45, 0.95, 0.7], rotate: [0, -16, 6, 28], opacity: [1, 1, 1, 0] }}
                    transition={{ duration: HIT_MS / 1000 / HIT_AT, times: [0, 0.42, HIT_AT, 1], ease: ['easeOut', 'easeIn', 'easeOut'] }}>
                    <TagView tag={tag} />
                </motion.div>
            )}
        </div>
    )
}
// «Бум» в месте удара: лучи разлетаются из-под числа.
const Burst = ({ color }: { color: string }) => (
    <motion.svg viewBox="-50 -50 100 100" className="pointer-events-none absolute left-1/2 top-1/2 -ml-[60px] -mt-[60px] h-[120px] w-[120px]"
        initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 1.15, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M0 -28 L0 -46" transform={`rotate(${i * 36 + 18})`} stroke={color} strokeWidth="5" strokeLinecap="round" />
        ))}
    </motion.svg>
)

// Обводка ответа «от руки»
const Circle = () => (
    <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-1 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+8px)] overflow-visible" aria-hidden>
        <motion.path d="M 50 4 C 80 3, 97 13, 97 30 C 97 48, 78 57, 49 57 C 20 57, 3 47, 3 30 C 3 13, 24 4, 58 5" fill="none" stroke={OK} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.5, ease: 'easeInOut' }} />
    </svg>
)

// Разбор «сколько теперь стоит»: цена спускается → «было 100%» → стикер бьёт и остаётся 70 → снизу сотых →
// «Вижу, осталось 70%» → «·» → «=» → «считаем…» → ответ обводится тут же справа → кнопка.
export const PriceDemo = ({ item, price, p, result, onDone }: { item: ItemName; price: string; p: number; result: string; onDone: () => void }) => {
    const sale = p < 0
    const left = 100 + p
    const color = sale ? SALE : MARKUP
    const tag: Tag = { kind: sale ? 'sale' : 'markup', text: `${sale ? '−' : '+'}${Math.abs(p)}%` }
    const [shown, setShown] = useState(0) // картинки по очереди
    // 0 кнопка, 1 цена спускается, 2 «было 100%», 3 стикер летит, 4 удар «осталось 70%», 5 кнопка «Вижу», 6 дробь, 7 «·», 8 «=»,
    // 9–11 считаем (точки), 12 ответ и обводка, 14 кнопка «Новая цена», 15 готово
    const [s, setS] = useState(0)
    const priceRef = useRef<HTMLSpanElement>(null)
    const tagRef = useRef<HTMLDivElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)) }
    useEffect(() => {
        const t = [300, 900, 1500, 1900].map((ms, i) => setTimeout(() => setShown(i + 1), ms))
        const all = timers.current
        return () => [...t, ...all].forEach(clearTimeout)
    }, [])
    const first = () => {
        if (s) return
        playJustClick(); setS(1)
        later(1100, () => setS(2))
        later(2300, () => setS(3))
        later(2300 + HIT_MS, () => { setS(4); playSound(CHEST_DROP_SOUND, 0.25) })
        later(4700, () => setS(5))
    }
    const second = () => {
        if (s !== 5) return
        playJustClick(); setS(6)
        ;[1700, 2500, 3000, 3500, 4000, 4800].forEach((ms, i) => later(ms, () => setS(7 + i)))
        later(6100, () => { setS(14); showAnswerMeme(true) })
    }
    const third = () => {
        if (s !== 14) return
        playJustClick(); setS(15); onDone()
    }
    const hit = s >= 4
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <PriceRow item={item} price={price} shown={shown} tag={tag} priceRef={priceRef} tagRef={tagRef} />
            {s >= 1 && (
                <div className="relative mt-6 grid h-[130px] w-full grid-cols-3 items-center justify-items-center text-2xl font-black text-[#F2F7FB] sm:text-3xl">
                    <Drop from={priceRef}>{price}</Drop>
                    <div className="relative flex h-full w-full flex-col items-center justify-center">
                        {/* число трясётся от удара; потом плавно поднимается, а под ним дорисовывается черта и 100.
                            Место под черту и 100 занято заранее, чтобы ничего не дёргалось */}
                        <motion.div className="relative flex flex-col items-center gap-1 leading-none"
                            animate={hit ? { x: [0, -9, 9, -6, 6, -2, 0], scaleY: [0.6, 1.25, 0.9, 1] } : {}} transition={{ duration: 0.55 }}>
                            <motion.div className="relative" initial={false} animate={{ y: s >= 6 ? 0 : 21 }} transition={{ duration: 0.65, ease: 'easeInOut' }}>
                            <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-sm font-bold text-[#8A99A3]">
                                <motion.span key={hit ? 'left' : 'was'} className="inline-block" initial={{ scale: 0.2, opacity: 0 }}
                                    animate={{ scale: s >= 2 ? 1 : 0.2, opacity: s >= 2 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}>
                                    {hit ? (sale ? 'осталось' : 'стало') : 'было'}
                                </motion.span>
                            </span>
                            <Appear show={s >= 2}>
                                <motion.span key={hit ? 'new' : 'old'} className="relative inline-block text-3xl sm:text-4xl" style={{ color: hit ? color : undefined }}
                                    initial={hit ? { scale: 2.2 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 11 }}>
                                    {hit ? left : 100}
                                    {/* «%» сбоку, чтобы число не съезжало; потом летит под черту и превращается в 100 */}
                                    <motion.span className="absolute left-full top-0 z-10" initial={false}
                                        animate={s >= 6 ? { x: [0, 10, -34], y: [0, -20, 44], rotate: [0, -25, 360], scale: [1, 1.5, 0.7], opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.9, times: [0, 0.35, 1], ease: 'easeInOut' }}>%</motion.span>
                                </motion.span>
                            </Appear>
                            </motion.div>
                            {s < 6 ? <span className="block h-[4px] w-[64px]" /> : null}
                            {s < 6 ? <span className="invisible inline-block text-3xl sm:text-4xl">100</span> : null}
                            {s >= 6 && (
                                <>
                                    <motion.span className="block h-[4px] w-[64px] rounded-full bg-[#F2F7FB]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.3, delay: 0.65 }} />
                                    <motion.span className="inline-block text-3xl sm:text-4xl" initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10, delay: 0.85 }}>100</motion.span>
                                </>
                            )}
                        </motion.div>
                        {hit && <Burst color={color} />}
                        {/* отбитые проценты отлетают (наценка — прилетают в число) */}
                        {hit && s < 6 && (
                            <motion.span className="absolute left-1/2 top-1/2 -mt-4 whitespace-nowrap text-xl" style={{ color }}
                                initial={sale ? { x: 0, y: 0, rotate: 0, opacity: 1 } : { x: 56, y: -52, rotate: 24, opacity: 1 }}
                                animate={sale ? { x: [0, 34, 58], y: [0, -30, 62], rotate: 110, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: [1, 1, 0] }}
                                transition={{ duration: sale ? 1.1 : 0.6, ease: 'easeOut' }}>
                                {tag.text}
                            </motion.span>
                        )}
                        {s === 3 || s === 4 ? <Hit from={tagRef} tag={tag} /> : null}
                    </div>
                    <div className="relative" style={{ color: OK }}>
                        <div className="relative px-3 py-2">
                            <Appear show={s >= 12}>{result}</Appear>
                            {s >= 12 && <Circle />}
                        </div>
                        {s >= 9 && s < 12 && (
                            <span className="absolute inset-0 flex items-center justify-center gap-1.5">
                                {[9, 10, 11].map((n) => (
                                    <motion.span key={n} className="h-2.5 w-2.5 rounded-full bg-[#F2F7FB]" initial={false}
                                        animate={{ scale: s >= n ? 1 : 0, y: s === n ? [0, -9, 0] : 0 }} transition={{ duration: 0.35 }} />
                                ))}
                            </span>
                        )}
                    </div>
                    <span className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 7}>·</Appear></span>
                    <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 8}>=</Appear></span>
                </div>
            )}
            {shown >= 3 && (s === 0 || s === 5 || s === 14) && (
                <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: s ? 0.2 : 0.5 }}>
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={s === 14 ? third : s ? second : first}>
                        {s === 14 ? (sale ? `Новая цена ${result}` : `Вижу, цена увеличилась ${result}`) : s ? `Вижу, ${sale ? 'осталось' : 'стало'} ${left}%` : 'Сколько теперь стоит?'}
                    </button>
                </motion.div>
            )}
        </div>
    )
}

// Игра «бей стикером»: было 100% → жмёшь на скидку (наценку) → бам, осталось 80% (стало 120%) → «значит · 0,8». p со знаком.
const HitRound = ({ p, onDone }: { p: number; onDone: () => void }) => {
    const [s, setS] = useState(0)   // 0 ждём нажатия, 1 стикер летит, 2 удар, 3 «значит», 4 стикер «· 0,8»
    const tagRef = useRef<HTMLDivElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout) }, [])
    const sale = p < 0
    const color = sale ? SALE : MARKUP
    const tag: Tag = { kind: sale ? 'sale' : 'markup', text: `${sale ? '−' : '+'}${Math.abs(p)}%` }
    const left = 100 + p
    const k = String(left / 100).replace('.', ',')
    const tap = () => {
        if (s) return
        playJustClick(); setS(1)
        const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)) }
        later(HIT_MS, () => { setS(2); playSound(CHEST_DROP_SOUND, 0.25) })
        later(HIT_MS + 1100, () => setS(3))
        later(HIT_MS + 1800, () => { setS(4); showAnswerMeme(true) })
        later(HIT_MS + 3000, onDone)
    }
    const hit = s >= 2
    const caption = 'text-sm font-bold text-[#8A99A3] leading-none'
    const bounce = { initial: { scale: 0.2, y: -10 }, animate: { scale: 1, y: 0 }, transition: { type: 'spring' as const, stiffness: 380, damping: 10 } }
    return (
        <motion.div className="w-full flex flex-col items-center gap-2" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid w-full grid-cols-3 items-start justify-items-center text-3xl font-black text-[#F2F7FB] sm:text-4xl">
                <div className="relative flex flex-col items-center gap-1.5 leading-none">
                    <motion.span key={hit ? 'left' : 'was'} className={cn('inline-block', caption)} {...(hit ? bounce : {})}>{hit ? (sale ? 'осталось' : 'стало') : 'было'}</motion.span>
                    <motion.div className="flex h-[46px] items-center" animate={hit ? { x: [0, -9, 9, -6, 6, -2, 0], scaleY: [0.6, 1.25, 0.9, 1] } : {}} transition={{ duration: 0.55 }}>
                        <motion.span key={hit ? 'new' : 'old'} className="inline-block" style={{ color: hit ? color : undefined }}
                            initial={hit ? { scale: 2.2 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 11 }}>
                            {hit ? left : 100}%
                        </motion.span>
                    </motion.div>
                    {hit && <Burst color={color} />}
                    {(s === 1 || s === 2) && <Hit from={tagRef} tag={tag} />}
                </div>
                <div className="flex flex-col items-center gap-1.5 leading-none">
                    <span className={cn(caption, 'invisible')}>было</span>
                    <div className="flex h-[46px] items-center">
                        {s >= 3 && <motion.span className="text-lg font-black text-[#8A99A3]" {...bounce}>значит</motion.span>}
                    </div>
                </div>
                {s < 4 ? (
                    <div ref={tagRef} className={cn(s > 0 && 'invisible')}>
                        <button type="button" onClick={tap} aria-label={tag.text} className="animate-slot-hop block"><TagView tag={tag} /></button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-1.5 leading-none">
                        <span className={cn(caption, 'invisible')}>было</span>
                        <motion.span className="flex h-[46px] items-center whitespace-nowrap rounded-xl px-3 text-[#10181C]" style={{ background: color }} {...bounce}>· {k}</motion.span>
                    </div>
                )}
            </div>
            {s === 0 && <span className="text-base font-bold text-[#8A99A3]">{sale ? 'Жми на скидку' : 'Жми на наценку'}</span>}
        </motion.div>
    )
}
export const HitGame = ({ changes, onDone }: { changes: number[]; onDone: () => void }) => {
    const [n, setN] = useState(0)
    return (
        <div className="w-full flex flex-col items-center gap-4">
            {changes.slice(0, n + 1).map((p, i) => (
                <div key={p} className={cn('w-full transition-opacity duration-500', i < n && 'opacity-40')}>
                    <HitRound p={p} onDone={() => { if (i + 1 < changes.length) setN(i + 1); else onDone() }} />
                </div>
            ))}
        </div>
    )
}

export type MultRound = { item: ItemName; price: string; p: number; k: string; wrong: string[]; result: string; up?: boolean }
// Всё строится по очереди: товар и цена → скидка → «=» → «?» → цена спускается → «·» → три кнопки → вопрос.
const MULT_AT = [200, 1100, 1800, 2300, 3100, 3900, 4400, 5500]
const MultCard = ({ round, onSolved }: { round: MultRound; onSolved: (firstTry: boolean) => void }) => {
    const priceRef = useRef<HTMLSpanElement>(null)
    const [step, setStep] = useState(0)   // 1–4 верхний ряд, 5 цена внизу, 6 «·», 7 кнопки, 8 вопрос
    const [bad, setBad] = useState<string[]>([])
    const [ok, setOk] = useState(false)
    const [calc, setCalc] = useState(0)   // после верного ответа: 1 «=», 2–4 точки, 5 новая цена
    const done = useRef<ReturnType<typeof setTimeout>[]>([])
    // порядок случайный: карточка монтируется только на клиенте
    const [options] = useState(() => [round.k, ...round.wrong].map((o) => [Math.random(), o] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]))
    useEffect(() => {
        const t = MULT_AT.map((ms, i) => setTimeout(() => setStep(i + 1), ms))
        const after = done.current
        return () => [...t, ...after].forEach(clearTimeout)
    }, [])
    const pick = (o: string) => {
        if (ok || bad.includes(o)) return
        if (o !== round.k) { setBad([...bad, o]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setOk(true); showAnswerMeme(true)
        const first = bad.length === 0
        done.current.push(...[700, 1200, 1600, 2000, 2900].map((ms, i) => setTimeout(() => setCalc(i + 1), ms)),
            setTimeout(() => onSolved(first), 5600))
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <PriceRow item={round.item} price={round.price} tag={{ kind: round.up ? 'markup' : 'sale', text: `${round.up ? '+' : '−'}${round.p}%` }} priceRef={priceRef} shown={Math.min(step, 4)} />
            <motion.div className="mt-2 text-xl md:text-2xl font-black text-[#F2F7FB]" initial={false}
                animate={{ opacity: step >= 8 ? 1 : 0, scale: step >= 8 ? 1 : 0.5 }} transition={pop}>На что умножаем?</motion.div>
            {/* цена и «·» — напротив средней кнопки */}
            <div className="relative grid h-[172px] w-full grid-cols-3 items-center justify-items-center text-2xl font-black text-[#F2F7FB] sm:text-3xl">
                <div className="whitespace-nowrap">{step >= 5 && <Drop from={priceRef}>{round.price}</Drop>}</div>
                <div className="flex h-full w-full max-w-[84px] flex-col gap-2">
                    {step >= 7 && options.map((o, i) => {
                        const wrong = bad.includes(o), right = ok && o === round.k
                        return (
                            // после верного ответа лишние тают, а верный встаёт в середину: «3000 · 0,8»
                            <motion.div key={o} initial={{ y: -70, opacity: 0 }} animate={{ y: ok && right ? (1 - i) * 60 : 0, opacity: ok && !right ? 0 : 1 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 18, delay: ok ? 0.2 : i * 0.25 }}>
                                <button type="button" disabled={wrong || ok} onClick={() => pick(o)}
                                    className={cn('w-full min-h-[52px] rounded-xl border-2 border-b-4 active:border-b-0 text-2xl font-black',
                                        right ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]'
                                            : wrong ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]'
                                                : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]')}>
                                    {o}
                                </button>
                            </motion.div>
                        )
                    })}
                </div>
                <span className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={step >= 6}>·</Appear></span>
                <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={calc >= 1}>=</Appear></span>
                <div className="relative whitespace-nowrap px-2 py-2" style={{ color: OK }}>
                    <Appear show={calc >= 5}>{round.result}</Appear>
                    {calc >= 5 && <Circle />}
                    {calc >= 2 && calc < 5 && (
                        <span className="absolute inset-0 flex items-center justify-center gap-1.5">
                            {[2, 3, 4].map((n) => (
                                <motion.span key={n} className="h-2.5 w-2.5 rounded-full bg-[#F2F7FB]" initial={false}
                                    animate={{ scale: calc >= n ? 1 : 0, y: calc === n ? [0, -9, 0] : 0 }} transition={{ duration: 0.35 }} />
                            ))}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}
export const MultGame = ({ rounds, onDone }: { rounds: MultRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const combo = useWalkthroughCombo()
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#8A99A3]">{r + 1} из {rounds.length}</span>
                <HintLamp />
            </div>
            <MultCard key={r} round={rounds[r]} onSolved={(first) => { combo(first); if (r + 1 >= rounds.length) onDone(); else setR(r + 1) }} />
        </div>
    )
}

export type ChainStep = { button: string; op: string; value: string }
const ChainRow = ({ from, op, value, valueRef, onDone }: { from: React.RefObject<HTMLElement>; op: string; value: string; valueRef: React.RefObject<HTMLSpanElement>; onDone: () => void }) => {
    const [s, setS] = useState(0)   // 1 стикер, 2 «=», 3–5 точки, 6 ответ
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    useEffect(() => {
        const t = [600, 1100, 1500, 1900, 2300, 3100].map((ms, i) => setTimeout(() => setS(i + 1), ms))
        t.push(setTimeout(() => doneRef.current(), 4200))
        return () => t.forEach(clearTimeout)
    }, [])
    const k = Number(op.replace(/[^\d,]/g, '').replace(',', '.'))
    const color = op.startsWith('−') ? BLUE : k < 1 ? SALE : MARKUP
    return (
        <div className="relative grid h-[56px] w-full grid-cols-3 items-center justify-items-center text-xl sm:text-3xl">
            <div className="whitespace-nowrap"><Drop from={from}>{value && from.current?.textContent}</Drop></div>
            <div><Appear show={s >= 1}><span className="block whitespace-nowrap rounded-xl px-2 py-1 text-[#10181C]" style={{ background: color }}>{op}</span></Appear></div>
            <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 2}>=</Appear></span>
            <div className="relative whitespace-nowrap px-2 py-1.5" style={{ color: OK }}>
                <Appear show={s >= 6}><span ref={valueRef}>{value}</span></Appear>
                {s >= 6 && <Circle />}
                {s >= 3 && s < 6 && (
                    <span className="absolute inset-0 flex items-center justify-center gap-1.5">
                        {[3, 4, 5].map((n) => (
                            <motion.span key={n} className="h-2.5 w-2.5 rounded-full bg-[#F2F7FB]" initial={false}
                                animate={{ scale: s >= n ? 1 : 0, y: s === n ? [0, -9, 0] : 0 }} transition={{ duration: 0.35 }} />
                        ))}
                    </span>
                )}
            </div>
        </div>
    )
}
export const Chain = ({ item, start, steps, onDone }: { item: ItemName; start: string; steps: ChainStep[]; onDone: () => void }) => {
    const [n, setN] = useState(0)
    const [busy, setBusy] = useState(false)
    const startRef = useRef<HTMLSpanElement>(null)
    const refs = useRef(steps.map(() => ({ current: null as HTMLSpanElement | null })))
    const go = () => {
        if (busy || n >= steps.length) return
        playJustClick(); setBusy(true); setN(n + 1)
    }
    const landed = () => {
        setBusy(false)
        if (n >= steps.length) { showAnswerMeme(true); onDone() }
    }
    return (
        <div className="w-full flex flex-col items-center gap-3 font-black text-[#F2F7FB]">
            <Item name={item} />
            <div className="text-2xl"><span ref={startRef}>{start}</span> ₽</div>
            {steps.slice(0, n).map((st, i) => (
                <div key={i} className={cn('w-full transition-opacity duration-500', i < n - 1 && 'opacity-40')}>
                    <ChainRow from={i ? refs.current[i - 1] : startRef} op={st.op} value={st.value} valueRef={refs.current[i]} onDone={landed} />
                </div>
            ))}
            {n < steps.length && !busy && (
                <div className="w-full flex">
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={go}>{steps[n].button}</button>
                </div>
            )}
        </div>
    )
}

// Вопрос с картинкой: товар → цена → стикер → «=» → цена или «?» → варианты падают → вопрос.
export type QuizRound = {
    item: ItemName; price?: string; tag: Tag; result?: string; ask: string
    options: string[]; hint: string   // верный вариант — первым
    was?: string                       // старая цена открывается после верного ответа
}
const QUIZ_AT = [200, 1100, 1800, 2300, 3100, 4100]
const QuizCard = ({ round, onSolved }: { round: QuizRound; onSolved: (firstTry: boolean) => void }) => {
    const [step, setStep] = useState(0)   // 1–4 ряд, 5 варианты, 6 вопрос
    const [bad, setBad] = useState<string[]>([])
    const [ok, setOk] = useState(false)
    const done = useRef<ReturnType<typeof setTimeout>>()
    const correct = round.options[0]
    // порядок случайный: карточка монтируется только на клиенте
    const [options] = useState(() => round.options.map((o) => [Math.random(), o] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]))
    useEffect(() => {
        const t = QUIZ_AT.map((ms, i) => setTimeout(() => setStep(i + 1), ms))
        return () => { t.forEach(clearTimeout); clearTimeout(done.current) }
    }, [])
    const pick = (o: string) => {
        if (ok || bad.includes(o)) return
        if (o !== correct) { setBad([...bad, o]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        setOk(true); showAnswerMeme(true)
        const first = bad.length === 0
        done.current = setTimeout(() => onSolved(first), round.was ? 2600 : 1700)
    }
    const four = options.length === 4
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <PriceRow item={round.item} price={ok && round.was ? round.was : round.price} tag={round.tag} result={round.result} given shown={Math.min(step, 4)} />
            <motion.div className="mt-2 text-center text-xl md:text-2xl font-black text-[#F2F7FB]" initial={false}
                animate={{ opacity: step >= 6 ? 1 : 0, scale: step >= 6 ? 1 : 0.5 }} transition={pop}>{round.ask}</motion.div>
            <div className={cn('w-full gap-2', four ? 'grid min-h-[148px] grid-cols-2 content-start' : 'flex min-h-[172px] max-w-[240px] flex-col')}>
                {step >= 5 && options.map((o, i) => {
                    const wrong = bad.includes(o), right = ok && o === correct
                    return (
                        <motion.div key={o} className="flex" initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 16, delay: i * 0.25 }}>
                            <button type="button" disabled={wrong || ok} onClick={() => pick(o)}
                                className={cn('w-full min-h-[52px] rounded-xl border-2 border-b-4 active:border-b-0 px-2 py-1 font-black leading-tight', four ? 'min-h-[68px] text-lg' : 'text-2xl',
                                    right ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]'
                                        : wrong ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]'
                                            : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB]')}>
                                {o}
                            </button>
                        </motion.div>
                    )
                })}
            </div>
            {bad.length > 0 && !ok && <div className="w-full rounded-xl bg-[#DC605B22] px-3 py-2 text-center text-base font-bold text-[#DC605B]">{round.hint}</div>}
        </div>
    )
}
export const QuizGame = ({ rounds, onDone }: { rounds: QuizRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const combo = useWalkthroughCombo()
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#8A99A3]">{rounds.length > 1 ? `${r + 1} из ${rounds.length}` : ''}</span>
                <HintLamp />
            </div>
            <QuizCard key={r} round={rounds[r]} onSolved={(first) => { combo(first); if (r + 1 >= rounds.length) onDone(); else setR(r + 1) }} />
        </div>
    )
}
