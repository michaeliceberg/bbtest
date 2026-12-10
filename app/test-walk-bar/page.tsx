'use client'

// Примерка шапки пошагового разбора из таблеток: листайте этапы и сравнивайте стили на разной длине урока.

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SEGMENT_STYLES, WalkSegments, coinSlots, type CoinBurst } from '@/components/walk-segments'
import { WALK_STAR_COINS } from '@/lib/walkStars'
import { COIN_DROP_SOUND, playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

const TOTALS = [6, 11, 18, 30]
const btn = 'h-12 rounded-2xl border-b-4 font-black active:translate-y-[4px] active:border-b-0'

export default function TestWalkBarPage() {
    const [total, setTotal] = useState(11)
    const [done, setDone] = useState(3)
    const [passed, setPassed] = useState(false)
    const [flash, setFlash] = useState(0)
    const [burst, setBurst] = useState<CoinBurst | null>(null)
    const got = !passed && coinSlots(total).includes(done)

    const step = (d: number) => {
        const next = Math.min(total, Math.max(0, done + d))
        if (d > 0 && next !== done && !passed && coinSlots(total).includes(next)) { setFlash((f) => f + 1); playSound(COIN_DROP_SOUND)
            const id = Date.now()
            setBurst({ slot: coinSlots(total).indexOf(next), coins: WALK_STAR_COINS, id })
            setTimeout(() => setBurst((b) => (b?.id === id ? null : b)), 1750)
        }
        setDone(next)
    }

    return (
        <div className="min-h-screen bg-[#151F24] px-3 pb-40 pt-3 text-[#F2F7FB]">
            <div className="mx-auto flex max-w-xl flex-col gap-4">
                <h1 className="text-lg font-black">Шапка разбора: таблетки</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#9AA7B0]">Этапов в уроке:</span>
                    {TOTALS.map((n) => (
                        <button key={n} type="button" onClick={() => { setTotal(n); setDone(0) }}
                            className={cn('h-9 w-11 rounded-xl border-2 text-sm font-black', n === total ? 'border-[#A1D151] bg-[#22301A]' : 'border-[#34424A] bg-[#1B252B]')}>{n}</button>
                    ))}
                    <label className="ml-auto flex items-center gap-1.5 text-sm font-bold text-[#9AA7B0]">
                        <input type="checkbox" checked={passed} onChange={(e) => setPassed(e.target.checked)} />повтор урока
                    </label>
                </div>

                {SEGMENT_STYLES.map((s) => (
                    <section key={s.id} className="flex flex-col gap-1.5">
                        <div>
                            <div className="text-sm font-black">{s.name}</div>
                            <div className="text-xs font-bold text-[#72838D]">{s.hint}</div>
                        </div>
                        <div className="rounded-2xl border-2 border-[#34424A] px-3 pb-3 pt-1.5">
                            <div className="flex h-5 items-center justify-center text-xs font-black leading-none">
                                {got ? (
                                    <motion.span key={flash} initial={{ opacity: 0, scale: 0.4, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.6 }}
                                        className="text-[#FFD66B]">+{WALK_STAR_COINS} монет. Так держать</motion.span>
                                ) : passed ? <span className="text-[#A1D151]">Урок уже пройден. Повторяем, ты молодец</span> : null}
                            </div>
                            <div className="flex items-center gap-3">
                                <X size={24} className="shrink-0" />
                                <WalkSegments done={done} total={total} variant={s.id} coins={!passed} burst={burst} />
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            <div className="fixed inset-x-0 bottom-0 border-t-2 border-[#34424A] bg-[#151F24] px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
                <div className="mx-auto flex max-w-xl gap-2">
                    <button type="button" onClick={() => step(-1)} className={cn(btn, 'w-28 border-[#141C20] bg-[#34424A]')}>Назад</button>
                    <button type="button" onClick={() => (done >= total ? setDone(0) : step(1))} className={cn(btn, 'flex-1 border-[#6E9A2E] bg-[#A1D151] text-[#10181C]')}>
                        {done >= total ? 'Сначала' : 'Следующий этап'}
                    </button>
                </div>
            </div>
        </div>
    )
}
