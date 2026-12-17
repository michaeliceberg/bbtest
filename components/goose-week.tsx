'use client'

// «Гусь недели»: кнопка в верхней строке тренажёра и панель с пьедесталом (выбрано на /test-goose-week).
// Данные — lib/gooseWeek.ts: тройка лидеров и соседи ученика.

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export type GooseKid = { place: number | null; points: number; name: string; level: number; avatar: string; cat: string | null; me: boolean }
export type GooseWeekData = { kids: GooseKid[] }

const POP = { type: 'spring' as const, stiffness: 420, damping: 18 }
const PLACE = ['#F5B324', '#C3D2DC', '#D08A5C']
const points = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'очко' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'очка' : 'очков'}`

const Goose = ({ k, size, ring, crown }: { k: GooseKid; size: number; ring?: string; crown?: boolean }) => (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={k.avatar} alt="" className="h-full w-full rounded-full bg-[#1B252B] object-cover" style={{ boxShadow: `0 0 0 3px ${ring ?? '#3A464E'}` }} />
        {crown && <Crown className="absolute -top-[30%] left-1/2 -translate-x-1/2 -rotate-6 fill-[#F5B324] text-[#8A5E00]" style={{ width: size * 0.56, height: size * 0.56 }} />}
    </span>
)

const Cat = ({ k, className }: { k: GooseKid; className?: string }) => k.cat
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={k.cat} alt="" className={cn('object-contain', className)} />
    : null

const Row = ({ k, delay }: { k: GooseKid; delay: number }) => (
    <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...POP, delay }}
        className={cn('flex items-center gap-2.5 rounded-2xl px-2.5 py-2', k.me ? 'border-2 border-sky-500/50 bg-sky-500/15' : 'bg-white/[0.04]')}>
        <span className="w-6 text-center text-[15px] font-black text-[#93A3AD]">{k.place ?? '?'}</span>
        <Goose k={k} size={40} />
        <span className="min-w-0 flex-1">
            <span className={cn('block truncate text-[14px] font-extrabold', k.me ? 'text-sky-300' : 'text-white')}>{k.me ? 'Ты' : k.name}</span>
            <span className="block truncate text-[11px] font-bold text-[#7E8F99]">{k.me ? k.name : `${k.level} уровень`}</span>
        </span>
        <Cat k={k} className="h-9 w-9" />
        <span className="w-8 text-right text-[16px] font-black text-white">{k.points}</span>
    </motion.div>
)

const Podium = ({ kids }: GooseWeekData) => {
    const top = [1, 2, 3].map((p) => kids.find((k) => k.place === p))
    const rest = kids.filter((k) => !k.place || k.place > 3)
    const me = kids.find((k) => k.me)
    const above = me?.place && me.place > 1 ? kids.find((k) => k.place === me.place! - 1) : undefined
    const last = [...kids].reverse().find((k) => k.place && !k.me)
    const hint = !me ? null
        : me.place === 1 ? 'Корона твоя. Держи до понедельника'
            : above ? `Ещё ${points(above.points - me.points + 1)}, и обгонишь: ${above.name}`
                : last ? `Один урок, и ты в рейтинге` : 'Стань первым гусем недели: пройди урок'
    return (
        <>
            <div className="flex items-end justify-center gap-2 pt-7">
                {[1, 0, 2].map((i) => {
                    const k = top[i], delay = [0.45, 0.25, 0.1][i] // сначала третье место, потом второе, потом первое
                    return (
                        <motion.div key={i} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ ...POP, delay }} className="flex w-[31%] min-w-0 flex-col items-center">
                            {k ? (
                                <>
                                    <div className="relative">
                                        <Goose k={k} size={i === 0 ? 76 : 60} ring={PLACE[i]} crown={i === 0} />
                                        <Cat k={k} className="absolute -bottom-1 -right-4 h-9 w-9" />
                                    </div>
                                    <div className={cn('mt-2 line-clamp-2 w-full break-words text-center text-[12px] font-extrabold leading-tight', k.me ? 'text-sky-300' : 'text-white')}>{k.me ? 'Ты' : k.name}</div>
                                    <div className="text-[11px] font-bold text-[#7E8F99]">{k.level} уровень</div>
                                </>
                            ) : (
                                <>
                                    <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-dashed border-[#3A464E] text-xl font-black text-[#56676F]">?</div>
                                    <div className="mt-2 text-center text-[12px] font-extrabold text-[#7E8F99]">Свободно</div>
                                </>
                            )}
                            <div className="mt-1.5 flex w-full flex-col items-center justify-center rounded-t-xl" style={{ height: [84, 62, 46][i], background: `linear-gradient(180deg, ${PLACE[i]}55, ${PLACE[i]}14)`, borderTop: `3px solid ${PLACE[i]}` }}>
                                <span className="text-xl font-black text-white">{k?.points}</span>
                            </div>
                        </motion.div>
                    )
                })}
            </div>
            {rest.map((k, i) => (
                <div key={k.place ?? 'me'} className="flex flex-col gap-2">
                    {/* многоточие — там, где пропущены места */}
                    {k.place !== null && k.place > (i ? rest[i - 1].place! : 3) + 1 && <div className="text-center text-lg font-black leading-none text-[#56676F]">...</div>}
                    <Row k={k} delay={0.7 + i * 0.08} />
                </div>
            ))}
            {hint && (
                <motion.p initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: 1.1 }}
                    className="rounded-xl bg-[#1E3320] px-3 py-2 text-center text-[13px] font-extrabold text-[#B9E27A]">{hint}</motion.p>
            )}
        </>
    )
}

export const GooseWeekChip = ({ kids }: GooseWeekData) => {
    const [open, setOpen] = useState(false)
    const leader = kids.find((k) => k.place === 1)
    const place = kids.find((k) => k.me)?.place
    return (
        <>
            <button type="button" onClick={() => setOpen(true)} aria-label="Гусь недели"
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-b-4 border-[#F5B324]/60 bg-[#2A2414] pt-0.5 active:border-b-2">
                {leader ? <Goose k={leader} size={26} ring="#F5B324" crown /> : <Crown className="h-5 w-5 fill-[#F5B324] text-[#8A5E00]" />}
                <span className="whitespace-nowrap text-sm font-extrabold text-[#FFD770]">{place ? `${place} место` : 'Топ'}</span>
            </button>
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent side="bottom" overlayClassName="z-[1490]"
                    className="z-[1500] mx-auto flex max-h-[92dvh] max-w-[440px] flex-col gap-0 rounded-t-3xl border-t-2 border-[#2A363C] bg-[#151F23] p-0">
                    <div className="px-4 pb-2 pr-12 pt-3">
                        <SheetTitle className="text-lg font-extrabold text-white">Гусь недели</SheetTitle>
                        <div className="text-[12px] font-bold text-[#7E8F99]">Урок: 1 очко, квест дня: 2. Обнулим в понедельник</div>
                    </div>
                    <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-3 pb-6">
                        <Podium kids={kids} />
                    </div>
                </SheetContent>
            </Sheet>
        </>
    )
}
