'use client'

// Картинки и мини-демо урока «Кредиты, банки, проценты»: товар → скидка/наценка → новая цена.
import { Fragment, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

const BLUE = GGEGE_PALETTE.blue.button
const SALE = GGEGE_PALETTE.orange.button
const MARKUP = GGEGE_PALETTE.green.button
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
const Slot = ({ value }: { value?: string }) => (
    <span className={cn('inline-flex items-center justify-center min-w-[64px] h-[44px] px-2 rounded-xl border-2 text-xl font-black whitespace-nowrap', !value && 'border-dashed')}
        style={{ borderColor: value ? OK : ASK, backgroundColor: '#161F23', color: value ? OK : '#F2F7FB' }}>
        {value
            ? <motion.span initial={{ scale: 0.3, y: -20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>{value}</motion.span>
            : <span className="animate-slot-label" style={{ ['--slot-c' as string]: ASK } as React.CSSProperties}>?</span>}
    </span>
)

const pop = { type: 'spring' as const, stiffness: 340, damping: 14 }
const Appear = ({ show, children, className }: { show: boolean; children: React.ReactNode; className?: string }) => (
    <motion.div className={className} initial={false} animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.5, y: show ? 0 : -14 }} transition={pop}>{children}</motion.div>
)

// «Товар — скидка — равно — ?». price/result без значения рисуются пропуском.
// short — без ответа справа (рисунок задания в тренировке узкий).
export const PriceRow = ({ item, price, tag, result, shown = 3, short }: { item: ItemName; price?: string; tag: Tag; result?: string; shown?: number; short?: boolean }) => (
    <div className={cn('grid w-full items-center justify-items-center text-center', short ? 'grid-cols-2' : 'grid-cols-3')}>
        <Appear show={shown >= 1} className="flex flex-col items-center gap-1">
            <Item name={item} />
            {price ? <span className="text-xl font-black text-[#F2F7FB] whitespace-nowrap">{price} ₽</span> : <Slot />}
        </Appear>
        <Appear show={shown >= 2}><TagView tag={tag} /></Appear>
        {!short && (
            <Appear show={shown >= 3} className="relative flex flex-col items-center gap-1">
                <span className="absolute -left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-[#8A99A3]">=</span>
                <Slot value={result && `${result} ₽`} />
            </Appear>
        )}
    </div>
)

const Fraction = ({ top, bottom, showBottom }: { top: string; bottom: string; showBottom: boolean }) => (
    <span className="inline-flex flex-col items-center gap-1 leading-none">
        <motion.span initial={{ scale: 0.2, y: -18 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 9 }}>{top}</motion.span>
        <motion.span className="block h-[4px] w-[64px] rounded-full bg-[#F2F7FB]" initial={false} animate={{ scaleX: showBottom ? 1 : 0 }} transition={{ duration: 0.3 }} />
        <motion.span initial={false} animate={{ scale: showBottom ? 1 : 0.2, opacity: showBottom ? 1 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}>{bottom}</motion.span>
    </span>
)

// Разбор «сколько теперь стоит»: под товаром — цена, под скидкой — 100 − 30 = 70 и дробь, потом умножение и ответ.
export const PriceDemo = ({ item, price, p, result, onDone }: { item: ItemName; price: string; p: number; result: string; onDone: () => void }) => {
    const sale = p < 0
    const left = 100 + p
    const color = sale ? SALE : MARKUP
    const [shown, setShown] = useState(0) // картинки по очереди
    // 0 кнопка, 1 цена, 2 «100 − 30», 3 «= 70», 4 дробь, 5 вторая кнопка, 6 точка, 7 ответ
    const [s, setS] = useState(0)
    useEffect(() => {
        const t = [300, 900, 1500].map((ms, i) => setTimeout(() => setShown(i + 1), ms))
        return () => t.forEach(clearTimeout)
    }, [])
    const first = () => {
        if (s) return
        playJustClick(); setS(1)
        ;[900, 1900, 2900, 4100].forEach((ms, i) => setTimeout(() => setS(i + 2), ms))
    }
    const second = () => {
        if (s !== 5) return
        playJustClick(); setS(6)
        setTimeout(() => { setS(7); showAnswerMeme(true) }, 900)
        setTimeout(onDone, 2300)
    }
    const sign = sale ? '−' : '+'
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <PriceRow item={item} price={price} shown={shown} result={s >= 7 ? result : undefined}
                tag={{ kind: sale ? 'sale' : 'markup', text: `${sign}${Math.abs(p)}%` }} />
            {s >= 1 && (
                <div className="w-full flex flex-col gap-1 font-black text-[#F2F7FB]">
                    <div className="h-7 text-center text-lg">
                        <Appear show={s >= 2}>
                            100% <span style={{ color }}>{sign} {Math.abs(p)}%</span>
                            {s >= 3 && <motion.span className="inline-block ml-1" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 9 }}>= {left}%</motion.span>}
                        </Appear>
                    </div>
                    <div className="relative grid h-[104px] grid-cols-3 items-center justify-items-center text-2xl sm:text-3xl">
                        <Appear show>{price}</Appear>
                        <div>{s >= 4 && <Fraction top={String(left)} bottom="100" showBottom={s >= 5} />}</div>
                        <div style={{ color: OK }}><Appear show={s >= 7}>{result}</Appear></div>
                        <span className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 6}>·</Appear></span>
                        <span className="absolute left-2/3 top-1/2 -translate-x-1/2 -translate-y-1/2"><Appear show={s >= 7}>=</Appear></span>
                    </div>
                </div>
            )}
            {shown >= 3 && (s === 0 || s === 5) && (
                <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: s ? 0.9 : 0.5 }}>
                    <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={s ? second : first}>
                        {s ? `Умножить на ${left} сотых` : 'Сколько теперь стоят?'}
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
