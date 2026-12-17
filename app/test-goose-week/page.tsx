'use client'

// Проба «Гусь недели»: кнопка в тренажёре и панель с рейтингом. Ученики и очки придуманы.
// Счёт как в битве банд (lib/gangWeek.ts): урок тренажёра 1 очко, квест дня 2.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Crown, X } from 'lucide-react'
import { TrainerTopBar } from '@/components/trainer-top-bar'
import { outfitUrl, type Outfit } from '@/lib/wardrobe'
import { cn } from '@/lib/utils'

type Kid = { name: string; level: number; points: number; bg: string; outfit: Outfit; cat: string }

const kid = (name: string, level: number, points: number, bg: string, outfit: Outfit, cat = 'cat-sit'): Kid => ({ name, level, points, bg, outfit, cat })
const KIDS: Kid[] = [
    kid('shkolota_pro', 14, 31, 'synthwave', { clothes: 'robe-1', hat: 'crown-1', face: 'sunglasses', extra: 'owl-1' }, 'cat-sit-fat1'),
    kid('МашаНа100', 11, 27, 'stars', { clothes: 'sweater-2', hat: 'wizard-1', face: 'round' }),
    kid('tim_the_goose', 12, 24, 'atom', { clothes: 'labcoat-1', face: 'glasses-3d', extra: 'potion-1' }, 'cat-sit-shy'),
    kid('derivative_boy', 9, 17, 'blueprint', { clothes: 'vest-1', hat: 'beret-1' }),
    kid('котозавр', 8, 14, 'waves', { clothes: 'sailor-1', hat: 'ushanka-1' }, 'cat-sit-fat2'),
    kid('Ты', 7, 12, 'dots', { clothes: 'apron-1', hat: 'paper-1', beak: 'pencil-1' }),
    kid('nastya.phys', 6, 10, 'hexes', { hair: 'ginger-1', extra: 'tea-1' }, 'cat-sit-thin'),
]
const ME = KIDS.findIndex((k) => k.name === 'Ты')
const LEADER = KIDS[0]
const POP = { type: 'spring' as const, stiffness: 420, damping: 18 }
const PLACE = ['#F5B324', '#C3D2DC', '#D08A5C']

const points = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'очко' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'очка' : 'очков'}`

const Goose = ({ k, size, ring, crown }: { k: Kid; size: number; ring?: string; crown?: boolean }) => (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={outfitUrl(k.bg, k.outfit)} alt="" className="h-full w-full rounded-full bg-[#1B252B] object-cover" style={{ boxShadow: `0 0 0 3px ${ring ?? '#3A464E'}` }} />
        {crown && <Crown className="absolute -top-[30%] left-1/2 -translate-x-1/2 -rotate-6 fill-[#F5B324] text-[#8A5E00]" style={{ width: size * 0.56, height: size * 0.56 }} />}
    </span>
)

const Cat = ({ k, className }: { k: Kid; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/hangar/life/${k.cat}.webp`} alt="" className={cn('object-contain', className)} />
)

// ── Кнопки ──
const ChipButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-b-4 border-[#F5B324]/60 bg-[#2A2414] pt-0.5 active:border-b-2">
        <Goose k={LEADER} size={26} ring="#F5B324" crown />
        <span className="text-sm font-extrabold text-[#FFD770]">{ME + 1} место</span>
    </button>
)

const BannerButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick} className="mb-3 flex w-full items-center gap-3 rounded-2xl border-b-4 border-[#8A5E00] px-3 py-2.5 text-left active:border-b-0"
        style={{ background: 'linear-gradient(135deg,#4A3A0E,#2A2414)' }}>
        <span className="pt-2"><Goose k={LEADER} size={46} ring="#F5B324" crown /></span>
        <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-[#FFD770]">Гусь недели</span>
            <span className="block truncate text-[15px] font-extrabold text-white">{LEADER.name}</span>
            <span className="block text-[12px] font-bold text-[#C9BC92]">Ты на {ME + 1} месте</span>
        </span>
        <ChevronRight className="h-5 w-5 text-[#FFD770]" />
    </button>
)

const FloatButton = ({ onClick }: { onClick: () => void }) => (
    <motion.button type="button" onClick={onClick} whileTap={{ scale: 0.9 }} animate={{ y: [0, -5, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-6 right-4 z-10 flex flex-col items-center">
        <Goose k={LEADER} size={64} ring="#F5B324" crown />
        <span className="-mt-2 relative rounded-full bg-[#F5B324] px-2.5 py-0.5 text-[11px] font-black text-[#3A2800]">Гусь недели</span>
    </motion.button>
)

// ── Строка списка ──
const Row = ({ k, place, delay }: { k: Kid; place: number; delay: number }) => {
    const me = k === KIDS[ME]
    return (
        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...POP, delay }}
            className={cn('flex items-center gap-2.5 rounded-2xl px-2.5 py-2', me ? 'border-2 border-sky-500/50 bg-sky-500/15' : 'bg-white/[0.04]')}>
            <span className="w-6 text-center text-[15px] font-black" style={{ color: PLACE[place - 1] ?? '#93A3AD' }}>{place}</span>
            <Goose k={k} size={40} ring={PLACE[place - 1]} />
            <span className="min-w-0 flex-1">
                <span className={cn('block truncate text-[14px] font-extrabold', me ? 'text-sky-300' : 'text-white')}>{k.name}</span>
                <span className="block text-[11px] font-bold text-[#7E8F99]">{k.level} уровень</span>
            </span>
            <Cat k={k} className="h-9 w-9" />
            <span className="w-8 text-right text-[16px] font-black text-white">{k.points}</span>
        </motion.div>
    )
}

const Dots = ({ delay }: { delay: number }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }} className="text-center text-lg font-black leading-none text-[#56676F]">...</motion.div>
)

const Around = ({ from }: { from: number }) => (
    <>
        {[ME - 1, ME, ME + 1].map((i, n) => <Row key={i} k={KIDS[i]} place={i + 1} delay={from + n * 0.08} />)}
        <motion.p initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: from + 0.55 }}
            className="rounded-xl bg-[#1E3320] px-3 py-2 text-center text-[13px] font-extrabold text-[#B9E27A]">
            Ещё {points(KIDS[ME - 1].points - KIDS[ME].points + 1)}, и обгонишь {KIDS[ME - 1].name}
        </motion.p>
    </>
)

// ── Панель 1: пьедестал ──
const Podium = () => (
    <>
        <div className="flex items-end justify-center gap-2 pt-7">
            {[1, 0, 2].map((i) => {
                const k = KIDS[i], delay = i === 0 ? 0.45 : i === 1 ? 0.25 : 0.1 // третий, второй, потом первый
                return (
                    <motion.div key={k.name} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ ...POP, delay }} className="flex w-[31%] flex-col items-center">
                        <div className="relative">
                            <Goose k={k} size={i === 0 ? 76 : 60} ring={PLACE[i]} crown={i === 0} />
                            <Cat k={k} className="absolute -bottom-1 -right-4 h-9 w-9" />
                        </div>
                        <div className="mt-2 w-full truncate text-center text-[12px] font-extrabold text-white">{k.name}</div>
                        <div className="text-[11px] font-bold text-[#7E8F99]">{k.level} уровень</div>
                        <div className="mt-1.5 flex w-full flex-col items-center justify-center rounded-t-xl" style={{ height: [84, 62, 46][i], background: `linear-gradient(180deg, ${PLACE[i]}55, ${PLACE[i]}14)`, borderTop: `3px solid ${PLACE[i]}` }}>
                            <span className="text-xl font-black text-white">{k.points}</span>
                        </div>
                    </motion.div>
                )
            })}
        </div>
        <Dots delay={0.7} />
        <Around from={0.8} />
    </>
)

// ── Панель 2: афиша чемпиона ──
const Poster = () => (
    <>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}
            className="relative flex flex-col items-center overflow-hidden rounded-3xl pb-3 pt-9" style={{ background: 'linear-gradient(180deg,#4A3A0E,#1F1B10)' }}>
            <div className="flex items-end gap-1">
                <Goose k={LEADER} size={104} ring="#F5B324" crown />
                <Cat k={LEADER} className="h-16 w-16" />
            </div>
            <div className="mt-2 text-xl font-black text-white">{LEADER.name}</div>
            <div className="text-[12px] font-bold text-[#C9BC92]">{LEADER.level} уровень · {points(LEADER.points)} за неделю</div>
        </motion.div>
        <Row k={KIDS[1]} place={2} delay={0.3} />
        <Row k={KIDS[2]} place={3} delay={0.38} />
        <Dots delay={0.45} />
        <Around from={0.55} />
    </>
)

const BUTTONS = [['chip', 'А. В верхней строке'], ['banner', 'Б. Баннер'], ['float', 'В. Плавающий гусь']] as const
const PANELS = [['podium', '1. Пьедестал'], ['poster', '2. Афиша']] as const

export default function GooseWeekTest() {
    const [btn, setBtn] = useState<(typeof BUTTONS)[number][0]>('chip')
    const [panel, setPanel] = useState<(typeof PANELS)[number][0]>('podium')
    const [open, setOpen] = useState(false)
    const [ready, setReady] = useState(false)
    useEffect(() => setReady(true), [])
    if (!ready) return <div className="min-h-[100dvh] bg-[#131D22]" />
    const show = () => setOpen(true)
    const tab = (on: boolean) => cn('rounded-xl border-2 px-2.5 py-1.5 text-[12px] font-extrabold', on ? 'border-sky-500/60 bg-sky-500/20 text-sky-300' : 'border-[#2A363C] text-[#93A3AD]')
    return (
        <div className="relative mx-auto flex h-[100dvh] max-w-[420px] flex-col overflow-hidden bg-[#131D22] p-3">
            <div className="mb-1.5 flex flex-wrap gap-1.5">{BUTTONS.map(([id, t]) => <button key={id} type="button" className={tab(btn === id)} onClick={() => setBtn(id)}>{t}</button>)}</div>
            <div className="mb-4 flex flex-wrap gap-1.5">{PANELS.map(([id, t]) => <button key={id} type="button" className={tab(panel === id)} onClick={() => { setPanel(id); setOpen(true) }}>{t}</button>)}</div>

            <TrainerTopBar xp={2400} pizzaSlices={3} streak={5} streakToday pizzaPanel={null} extraChip={btn === 'chip' ? <ChipButton onClick={show} /> : undefined} />
            {btn === 'banner' && <BannerButton onClick={show} />}
            {/* вместо карты тренажёра */}
            <div className="rounded-2xl bg-[#3E7FB8] px-4 py-5 text-lg font-extrabold text-white">Производная</div>
            <div className="mt-6 flex flex-col items-center gap-8 opacity-60">
                {[0, 48, -40].map((x) => <span key={x} className="h-[72px] w-[72px] rounded-full border-b-8 border-[#1D2A31] bg-[#2E3C43]" style={{ transform: `translateX(${x}px)` }} />)}
            </div>
            {btn === 'float' && <FloatButton onClick={show} />}

            {open && (
                <div className="absolute inset-0 z-20 flex flex-col justify-end">
                    <motion.button type="button" aria-label="Закрыть" className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setOpen(false)} />
                    <motion.div key={panel} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                        className="relative flex max-h-[94%] flex-col rounded-t-3xl border-t-2 border-[#2A363C] bg-[#151F23]">
                        <div className="flex items-center px-4 pb-2 pt-3">
                            <div className="min-w-0 flex-1">
                                <div className="text-lg font-extrabold text-white">Гусь недели</div>
                                <div className="text-[12px] font-bold text-[#7E8F99]">Урок: 1 очко, квест дня: 2. Обнулим в понедельник</div>
                            </div>
                            <button type="button" aria-label="Закрыть панель" onClick={() => setOpen(false)} className="p-1 text-[#93A3AD]"><X className="h-6 w-6" /></button>
                        </div>
                        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-3 pb-5">
                            {panel === 'podium' ? <Podium /> : <Poster />}
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
