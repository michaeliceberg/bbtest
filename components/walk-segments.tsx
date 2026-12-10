// Полоска пошагового разбора из таблеток: одна таблетка на этап, между ними монеты (там, где раньше были звёзды).
// Стили на выбор — /test-walk-bar.

'use client'

import { motion } from 'framer-motion'
import Lottie from '@/components/lottie-player'
import LottieCoins from '@/public/Lottie/LottieCoins.json'
import { WALK_STARS } from '@/lib/walkStars'
import { cn } from '@/lib/utils'

export type SegmentStyle = 'flat' | 'bulk' | 'jump' | 'quarters'
export const SEGMENT_STYLES: { id: SegmentStyle; name: string; hint: string }[] = [
    { id: 'flat', name: '1. Ровные таблетки', hint: 'Спокойный вариант: пройденные зелёные, текущая подсвечена' },
    { id: 'bulk', name: '2. Объёмные таблетки', hint: 'С тёмной нижней гранью, как кнопки в приложении' },
    { id: 'jump', name: '3. Текущая выше', hint: 'Текущий этап выше остальных' },
    { id: 'quarters', name: '4. Цвет по четвертям', hint: 'Стоит в уроках: каждая монета открывает новый цвет' },
]

const QUARTER_COLORS = [
    ['#A1D151', '#6E9A2E'],
    ['#53ADEF', '#2D6DA8'],
    ['#C385F7', '#8A55BD'],
    ['#FF9F43', '#C26E1D'],
]
const GREEN = QUARTER_COLORS[0]
const EMPTY = ['#2A3A4A', '#1B2631']

// После скольких таблеток стоит каждая монета (монета берётся, когда пройдено столько этапов)
export const coinSlots = (total: number) => WALK_STARS.map((at) => Math.ceil(at * total))

const Coin = ({ got }: { got: boolean }) => (
    <motion.span key={String(got)} initial={got ? { scale: 2, y: -4 } : false} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.65, duration: 0.8 }}
        className={cn('relative block h-6 w-[22px] shrink-0', !got && 'opacity-40 grayscale')} aria-hidden>
        {/* в самой анимации стопки нарисованы ниже середины холста (на несколько пикселей при размере 28) — поднимаем к таблеткам */}
        <Lottie animationData={LottieCoins} loop autoplay={got} className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-[calc(50%+3.5px)]" />
    </motion.span>
)

// Награда: стопка резиново оттягивается из шапки вниз, увеличивается втрое, под ней «+N», и возвращается на место.
// Нажимать ничего не надо. Только transform/opacity.
export type CoinBurst = { slot: number; coins: number; id: number }
const BURST_S = 1.7
const BURST_TIMES = [0, 0.16, 0.25, 0.33, 0.41, 0.76, 0.9, 0.95, 1]

const BurstCoin = ({ coins }: { coins: number }) => (
    <span className="pointer-events-none absolute left-1/2 top-0 z-10 block h-6 w-0" aria-hidden>
        <motion.span className="absolute -left-3.5 -top-0.5 block h-7 w-7" style={{ originY: 0 }}
            initial={{ y: 0, scaleX: 1, scaleY: 1 }}
            animate={{
                y: [0, 40, 24, 32, 30, 30, -5, 2, 0],
                scaleX: [1, 2.5, 3.5, 2.85, 3, 3, 0.85, 1.12, 1],
                scaleY: [1, 3.9, 2.5, 3.15, 3, 3, 1.25, 0.88, 1],
            }}
            transition={{ duration: BURST_S, times: BURST_TIMES, ease: 'easeOut' }}>
            <Lottie animationData={LottieCoins} loop autoplay className="h-7 w-7" />
        </motion.span>
        <motion.span className="absolute -left-12 top-[108px] block w-24 text-center text-2xl font-black text-[#FFD66B]"
            style={{ textShadow: '0 2px 0 #10181C, 0 0 8px #10181C' }}
            initial={{ opacity: 0, scale: 0.3, y: -40 }}
            animate={{ opacity: [0, 1, 1, 1, 0], scale: [0.3, 1.35, 1, 1, 0.4], y: [-40, 4, 0, 0, -60] }}
            transition={{ duration: BURST_S, times: [0, 0.22, 0.34, 0.76, 0.92], ease: 'easeOut' }}>
            +{coins}
        </motion.span>
    </span>
)

// coins = false (повтор урока, гость) — монеты не положены и не рисуются, цвета четвертей остаются
export const WalkSegments = ({ done, total, variant, coins = true, burst }: { done: number; total: number; variant: SegmentStyle; coins?: boolean; burst?: CoinBurst | null }) => {
    const slots = coinSlots(total)
    const dense = total > 24
    return (
        <div className={cn('flex h-6 w-full items-center', dense ? 'gap-[1.5px]' : 'gap-[3px]')} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
            {Array.from({ length: total }, (_, i) => {
                const filled = i < done, current = i === done
                const quarter = slots.filter((s) => s <= i).length
                const [face, edge] = variant === 'quarters' ? QUARTER_COLORS[quarter] : GREEN
                const bulk = variant === 'bulk' || variant === 'quarters'
                const height = bulk ? 13 : variant === 'jump' && current ? 16 : variant === 'jump' ? 7 : 9
                return (
                    <span key={i} className="contents">
                        {/* текущий этап «делается»: пунктирный овальчик цвета своей четверти, без анимации — не отвлекает от урока */}
                        <span className="relative min-w-0 flex-1 overflow-hidden rounded-full"
                            style={{ height, backgroundColor: current ? 'transparent' : EMPTY[0], boxShadow: bulk && !current ? `inset 0 -3px 0 ${EMPTY[1]}` : undefined }}>
                            <span className="absolute inset-0 origin-left rounded-full transition-transform duration-500 ease-out"
                                style={{ backgroundColor: face, boxShadow: bulk ? `inset 0 -3px 0 ${edge}` : undefined, transform: `scaleX(${filled ? 1 : 0})` }} />
                            {/* рамка — слоем внутри: на самой таблетке она бы добавила ей ширины */}
                            {current && <span className={cn('absolute inset-0 rounded-full border-dashed', dense ? 'border-[1.5px]' : 'border-2')} style={{ borderColor: face }} />}
                        </span>
                        {coins && slots.includes(i + 1) && (
                            <span className="relative flex shrink-0">
                                {/* пока награда летает, сама стопка на своём месте спрятана */}
                                <span className={cn(burst?.slot === slots.indexOf(i + 1) && 'invisible')}><Coin got={done >= i + 1} /></span>
                                {burst?.slot === slots.indexOf(i + 1) && <BurstCoin key={burst.id} coins={burst.coins} />}
                            </span>
                        )}
                    </span>
                )
            })}
        </div>
    )
}
