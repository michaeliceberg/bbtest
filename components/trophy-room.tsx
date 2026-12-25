// components/trophy-room.tsx
//
// «Полка трофеев» (/trophies): урожай с трофея, стоящего рядом с гусём, его уровень и все трофеи на полке.
// За каждые пять трофеев редкий кейс. Правила — lib/trophies.ts.

'use client'

import { useEffect, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Check, ChevronLeft, HelpCircle, Loader2, Lock, Sprout } from 'lucide-react'
import { claimShelfCase, harvestTrophy } from '@/actions/trophies'
import { openKeyCase } from '@/actions/open-key-case'
import { saveOutfit } from '@/actions/wardrobe'
import { CaseReel } from '@/components/CaseReel'
import { getLessonCasePool } from '@/lib/caseRewards'
import { DEFAULT_BACKDROP } from '@/lib/avatar-backdrops'
import { outfitUrl, parseOutfitUrl } from '@/lib/wardrobe'
import { professionByLevel } from '@/lib/professions'
import { SHELF_EVERY, SHELF_MILESTONES, STAGE_NAMES, TROPHIES, HARVEST_RANGE, nextStep, rollHarvest, stageOf, trophyById, type TrophyState } from '@/lib/trophies'
import { COIN_DROP_SOUND, playSound, preloadSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { declensionRu } from '@/usefulFunctions'
import { cn } from '@/lib/utils'

type Props = {
    avatar: string
    state: TrophyState
    // превью без аккаунта (/test-trophies): всё локально
    preview?: boolean
}

const STAGE_STYLE = [
    'border-[#34424A] bg-[#1B252B]',
    'border-[#6E93AE] bg-[#1C2C38]',
    'border-[#C9A13F] bg-[#2E2714]',
]
const lessons = (n: number) => `${n} ${declensionRu(n, 'урок', 'урока', 'уроков')}`
const coinsWord = (n: number) => declensionRu(n, 'монета', 'монеты', 'монет')

export const TrophyRoom = ({ avatar, state, preview = false }: Props) => {
    const router = useRouter()
    const [look, setLook] = useState(() => parseOutfitUrl(avatar) ?? { bg: DEFAULT_BACKDROP, outfit: {} })
    const [harvested, setHarvested] = useState(state.harvestedToday)
    const [got, setGot] = useState<{ coins: number; text: string } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [opened, setOpened] = useState(() => new Set(state.opened))
    const [openingKey, setOpeningKey] = useState<{ keyId: number; milestone: number } | null>(null)
    const [mounted, setMounted] = useState(false)
    const [pending, startTransition] = useTransition()
    useEffect(() => { setMounted(true); preloadSound(COIN_DROP_SOUND) }, [])

    const worn = trophyById(look.outfit.extra)
    const growth = worn ? state.growth[worn.id] ?? 0 : 0
    const stage = stageOf(growth)
    const next = nextStep(growth)
    const owned = TROPHIES.filter((t) => t.id in state.growth)
    const nextLocked = TROPHIES.find((t) => !(t.id in state.growth))
    const src = avatar.includes('/w_') || worn ? outfitUrl(look.bg, look.outfit, stage) : avatar

    const harvest = () => {
        if (!worn || pending) return
        setError(null)
        const done = (coins: number) => { setHarvested(true); setGot({ coins, text: worn.harvest }); playSound(COIN_DROP_SOUND) }
        if (preview) { done(rollHarvest(stage)); return }
        startTransition(async () => {
            try {
                const res = await harvestTrophy()
                if (!res.success) { setError(res.error ?? 'Не получилось'); playSound(WRONG_ANSWER_SOUND); return }
                done(res.coins ?? 0)
                router.refresh()
            } catch { setError('Не получилось, попробуй ещё раз') }
        })
    }

    const put = (id: string) => {
        if (pending || look.outfit.extra === id) return
        const prev = look
        const nextLook = { bg: look.bg, outfit: { ...look.outfit, extra: id } }
        setLook(nextLook); setGot(null); setError(null)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        if (preview) return
        startTransition(async () => {
            try {
                if (!(await saveOutfit(nextLook.bg, nextLook.outfit)).success) throw new Error()
                router.refresh()
            } catch { setLook(prev); setError('Не сохранилось, нажми ещё раз') }
        })
    }

    const openCase = (milestone: number) => {
        if (pending) return
        if (preview) { setOpened((o) => new Set(o).add(milestone)); return }
        startTransition(async () => {
            try {
                const res = await claimShelfCase(milestone)
                if (!res.success || !res.keyId) { setError(res.error ?? 'Не получилось'); return }
                setOpeningKey({ keyId: res.keyId, milestone })
            } catch { setError('Не получилось, попробуй ещё раз') }
        })
    }

    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-3 pb-32 pt-2 text-[#F2F7FB]">
            <div className="flex items-center gap-2">
                <Link href="/wardrobe" aria-label="В гардероб" className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-b-4 border-[#34424A] bg-[#1B252B] active:border-b-2">
                    <ChevronLeft className="h-5 w-5" />
                </Link>
                <h1 className="text-xl font-black">Полка трофеев</h1>
                <span className="ml-auto text-sm font-black text-[#72838D]">{owned.length} из {TROPHIES.length}</span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-[#3A464E] bg-[#151F23] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="Твой гусь" className="aspect-square w-[min(52vw,200px)] rounded-[28px] border-2 border-[#3A464E]" />
                {worn ? (
                    <>
                        <div className="text-center">
                            <div className="text-base font-black leading-tight">{worn.name}</div>
                            <div className="text-xs font-black text-[#FFD66B]">{STAGE_NAMES[stage]}</div>
                        </div>
                        <div className="w-full">
                            <div className="h-3 w-full overflow-hidden rounded-full bg-[#2A363C]">
                                <div className="h-full rounded-full bg-[#A1D151]" style={{ width: `${next ? Math.min(100, (growth / next) * 100) : 100}%` }} />
                            </div>
                            <div className="mt-1 text-center text-xs font-bold text-[#9AA7B0]">
                                {next ? `До уровня «${STAGE_NAMES[stage + 1]}» ещё ${lessons(next - growth)}` : 'Высший уровень'}
                            </div>
                        </div>
                        {got ? (
                            <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0.6 }}
                                className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#8A6A22] bg-[#2E2714] p-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/wardrobe/coins.webp" alt="" className="h-10 w-10 object-contain" />
                                <div>
                                    <div className="text-lg font-black text-[#FFD66B]">+{got.coins} {coinsWord(got.coins)}</div>
                                    <div className="text-[13px] font-bold leading-snug">{got.text}</div>
                                </div>
                            </motion.div>
                        ) : harvested ? (
                            <div className="w-full rounded-2xl border-2 border-[#34424A] bg-[#1B252B] py-3 text-center text-sm font-black text-[#9AA7B0]">Сегодня собрано. Завтра созреет новый</div>
                        ) : !state.lessonToday ? (
                            <Link href="/trainer" className="flex h-14 w-full items-center justify-center rounded-2xl border-b-4 border-[#2D6DA8] bg-[#53ADEF] text-base font-black text-[#10181C] active:translate-y-[4px] active:border-b-0">
                                Пройти урок, и урожай созреет
                            </Link>
                        ) : (
                            <button type="button" onClick={harvest} disabled={pending}
                                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#6E9A2E] bg-[#A1D151] text-lg font-black text-[#10181C] active:translate-y-[4px] active:border-b-0">
                                {pending ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Sprout className="h-6 w-6" />Собрать урожай</>}
                            </button>
                        )}
                        <div className="text-center text-[11px] font-bold text-[#72838D]">Раз в день, от {HARVEST_RANGE[stage][0]} до {HARVEST_RANGE[stage][1]} монет</div>
                    </>
                ) : (
                    <p className="pb-1 text-center text-sm font-bold text-[#B9C6CF]">
                        {owned.length ? 'Нажми на трофей на полке, он встанет рядом с гусём' : 'Первый трофей ждёт на втором уровне'}
                    </p>
                )}
                {error && <div className="w-full rounded-xl bg-[#DC605B22] px-3 py-1.5 text-center text-sm font-bold text-[#FF8A84]">{error}</div>}
            </div>

            {SHELF_MILESTONES.map((milestone) => {
                const shelf = TROPHIES.slice(milestone - SHELF_EVERY, milestone)
                const full = owned.length >= milestone, isOpen = opened.has(milestone)
                // дальние полки не показываем: впереди только ближайшая
                if (owned.length < milestone - SHELF_EVERY) return null
                return (
                    <section key={milestone} className="flex flex-col gap-2 rounded-3xl border-2 border-[#3A464E] bg-[#151F23] p-2.5">
                        <div className="grid grid-cols-5 gap-1.5 border-b-4 border-[#6B4F2A] pb-2">
                            {shelf.map((t) => {
                                const mine = t.id in state.growth, s = stageOf(state.growth[t.id] ?? 0), on = look.outfit.extra === t.id
                                const secret = !mine && t.id === nextLocked?.id
                                return (
                                    <button key={t.id} type="button" aria-label={mine ? t.name : 'Ещё не открыт'}
                                        onClick={() => (mine ? put(t.id) : setError(`Уровень ${t.level}. ${professionByLevel(t.level).riddle}`))}
                                        className={cn('relative flex aspect-square items-center justify-center rounded-xl border-2 border-b-4 p-1 active:border-b-2', mine ? STAGE_STYLE[s] : 'border-[#2A363C] bg-[#10181C]', on && 'border-[#A1D151]')}>
                                        {mine || secret ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={`/avatar-icons/${t.id}.webp`} alt="" loading="lazy" className={cn('h-full w-full object-contain', secret && 'opacity-60 [filter:brightness(0)_invert(0.35)]')} />
                                        ) : <Lock className="h-4 w-4 text-[#4A5A63]" />}
                                        {secret && <HelpCircle className="absolute right-0.5 top-0.5 h-3.5 w-3.5 text-[#FFD66B]" />}
                                        {on && <Check className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-[#A1D151] p-0.5 text-[#10181C]" />}
                                    </button>
                                )
                            })}
                        </div>
                        {isOpen ? (
                            <div className="text-center text-xs font-black text-[#A1D151]">Кейс за эту полку открыт</div>
                        ) : full ? (
                            <button type="button" onClick={() => openCase(milestone)} disabled={pending}
                                className="flex h-12 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#0E6C8C] bg-[#00C5FF] font-black text-[#10181C] active:translate-y-[4px] active:border-b-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/chests/rare0001.svg" alt="" className="h-8 w-8 object-contain" />Открыть редкий кейс
                            </button>
                        ) : (
                            <div className="text-center text-xs font-black text-[#72838D]">До кейса: {milestone - owned.length} из {SHELF_EVERY}</div>
                        )}
                    </section>
                )
            })}

            {mounted && openingKey && createPortal(
                <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#131D22]">
                    <CaseReel isMega tier="rare" pool={getLessonCasePool('rare')} spinAction={() => openKeyCase(openingKey.keyId)}
                        onDone={() => { setOpened((o) => new Set(o).add(openingKey.milestone)); setOpeningKey(null); router.refresh() }} />
                </div>,
                document.body,
            )}
        </div>
    )
}
