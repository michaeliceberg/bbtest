// components/wardrobe.tsx
//
// Гардероб и магазин вещей гуся: сверху гусь и кошелёк, вкладки по местам, витрина. Свою вещь нажал — надел (ещё раз — снял),
// чужую — примерил, снизу кнопка покупки. Эпические пока только показываются («из кейсов, скоро»).

'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Check, Coins, Gem, Loader2, Lock } from 'lucide-react'
import { buyAvatarItem, saveOutfit } from '@/actions/wardrobe'
import { SLOT_TABS, WARDROBE, outfitUrl, parseOutfitUrl, wardrobeItem, type Outfit, type Slot, type WardrobeItem } from '@/lib/wardrobe'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'

type Props = {
    avatar: string
    owned: string[]
    points: number
    gems: number
    // превью без аккаунта (/test-wardrobe): всё локально, сервер не трогаем
    preview?: boolean
}

const fmt = (n: number) => n.toLocaleString('ru-RU')

const PriceTag = ({ item }: { item: WardrobeItem }) => {
    if (item.price === 'case') return <span className="inline-flex items-center gap-1 text-[#C385F7]"><Lock className="h-3.5 w-3.5" />кейс</span>
    if ('coins' in item.price) return <span className="inline-flex items-center gap-1 text-[#F2C35B]"><Coins className="h-3.5 w-3.5" />{fmt(item.price.coins)}</span>
    return <span className="inline-flex items-center gap-1 text-[#53ADEF]"><Gem className="h-3.5 w-3.5" />{fmt(item.price.gems)}</span>
}

export const Wardrobe = ({ avatar, owned: ownedInit, points: pointsInit, gems: gemsInit, preview = false }: Props) => {
    const router = useRouter()
    const start = parseOutfitUrl(avatar)
    const [bg] = useState(start?.bg ?? 3)
    const [outfit, setOutfit] = useState<Outfit>(start?.outfit ?? {})
    // пока гусь «случайный» и ничего не меняли — показываем его как есть
    const [touched, setTouched] = useState(!!start)
    const [owned, setOwned] = useState(() => new Set(ownedInit))
    const [points, setPoints] = useState(pointsInit)
    const [gems, setGems] = useState(gemsInit)
    const [tab, setTab] = useState<Slot>('clothes')
    const [trying, setTrying] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [pending, startTransition] = useTransition()

    const tried = trying ? wardrobeItem(trying) : undefined
    const shownOutfit: Outfit = tried ? { ...outfit, [tried.slot]: tried.id } : outfit
    const shown = touched || tried ? outfitUrl(bg, shownOutfit) : avatar

    const wear = (next: Outfit) => {
        const prev = outfit, prevTouched = touched
        setOutfit(next); setTouched(true); setError(null)
        if (preview) return
        startTransition(async () => {
            try {
                const res = await saveOutfit(bg, next)
                if (!res.success) throw new Error()
                router.refresh()
            } catch { setOutfit(prev); setTouched(prevTouched); setError('Не сохранилось, нажми ещё раз') }
        })
    }

    const tap = (item: WardrobeItem) => {
        if (pending) return
        setError(null)
        if (!owned.has(item.id)) { setTrying((t) => (t === item.id ? null : item.id)); return }
        setTrying(null)
        wear({ ...outfit, [item.slot]: outfit[item.slot] === item.id ? undefined : item.id })
    }

    const price = tried && tried.price !== 'case' ? tried.price : null
    const lack = price ? ('coins' in price ? price.coins - points : price.gems - gems) : 0

    const buy = () => {
        if (!tried || !price || pending) return
        if (lack > 0) { playSound(WRONG_ANSWER_SOUND); return }
        const item = tried
        const done = (p: number, g: number) => {
            setPoints(p); setGems(g)
            setOwned((o) => new Set(o).add(item.id))
            setTrying(null)
        }
        if (preview) {
            done(points - ('coins' in price ? price.coins : 0), gems - ('gems' in price ? price.gems : 0))
            wear({ ...outfit, [item.slot]: item.id })
            return
        }
        startTransition(async () => {
            try {
                const res = await buyAvatarItem(item.id)
                if (!res.success) { setError(res.error ?? 'Не получилось'); return }
                done(res.points ?? points, res.gems ?? gems)
                // купил — сразу надел
                const next = { ...outfit, [item.slot]: item.id }
                await saveOutfit(bg, next)
                setOutfit(next); setTouched(true)
                router.refresh()
            } catch { setError('Не получилось, попробуй ещё раз') }
        })
    }

    // свои вещи — вперёд, эпические — в конец
    const rank = (x: WardrobeItem) => (owned.has(x.id) ? 0 : x.price === 'case' ? 2 : 1)
    const items = WARDROBE.filter((x) => x.slot === tab).sort((a, b) => rank(a) - rank(b))

    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-3 pb-32 text-[#F2F7FB]">
            <div className="sticky top-[50px] z-20 flex flex-col items-center gap-3 bg-[#151F23] pb-2 pt-2 lg:top-0">
                <div className="flex w-full items-center justify-between">
                    <h1 className="text-xl font-black">Гардероб</h1>
                    <div className="flex items-center gap-3 text-sm font-black tabular-nums">
                        <motion.span key={`p${points}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 text-[#F2C35B]"><Coins className="h-4 w-4" />{fmt(points)}</motion.span>
                        <motion.span key={`g${gems}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 text-[#53ADEF]"><Gem className="h-4 w-4" />{fmt(gems)}</motion.span>
                    </div>
                </div>
                <motion.div key={shown} initial={{ scale: 0.94 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
                    className="h-36 w-36 overflow-hidden rounded-full border-4 border-[#3A464E] bg-[#1B252B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={shown} alt="" className="h-full w-full" />
                </motion.div>
                <div className="flex w-full gap-2 overflow-x-auto pb-1">
                    {SLOT_TABS.map((t) => (
                        <button key={t.slot} type="button" onClick={() => { setTab(t.slot); setTrying(null); setError(null) }}
                            className={cn('shrink-0 rounded-full border-2 px-3 py-1.5 text-sm font-black', tab === t.slot ? 'border-[#53ADEF] bg-[#53ADEF22] text-[#53ADEF]' : 'border-[#3A464E] text-[#9AA7B0]')}>
                            {t.title}
                        </button>
                    ))}
                </div>
            </div>

            <div key={tab} className="grid grid-cols-3 gap-2.5">
                {items.map((x) => {
                    const mine = owned.has(x.id), worn = outfit[x.slot] === x.id, locked = !mine && x.price === 'case'
                    return (
                        <button key={x.id} type="button" onClick={() => tap(x)}
                            className={cn('flex flex-col items-center gap-1 rounded-2xl border-2 border-b-4 px-1 py-2 active:border-b-2',
                                worn ? 'border-[#A1D151] bg-[#A1D15122]' : trying === x.id ? 'border-[#F2C35B] bg-[#F2C35B1A]' : 'border-[#3A464E] bg-[#1B252B]')}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/avatar-icons/${x.id}.webp`} alt="" loading="lazy" className={cn('h-16 w-full object-contain', locked && 'opacity-60 [filter:brightness(0.35)]')} />
                            <span className="line-clamp-2 min-h-[30px] text-center text-[11px] font-bold leading-tight">{x.name}</span>
                            <span className="text-xs font-black">
                                {worn ? <span className="inline-flex items-center gap-1 text-[#A1D151]"><Check className="h-3.5 w-3.5" />надето</span>
                                    : mine ? <span className="text-[#9AA7B0]">твоё</span> : <PriceTag item={x} />}
                            </span>
                        </button>
                    )
                })}
            </div>

            {(tried || error) && (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#3A464E] bg-[#151F23] px-3 py-3 lg:left-[280px]">
                    <div className="mx-auto flex max-w-md flex-col gap-2">
                        {error && <div className="rounded-xl bg-[#DC605B22] px-3 py-1.5 text-center text-sm font-bold text-[#DC605B]">{error}</div>}
                        {tried && (tried.price === 'case' ? (
                            <div className="py-2 text-center font-black text-[#C385F7]">Выпадает только из кейсов. Скоро</div>
                        ) : (
                            <button type="button" onClick={buy} disabled={pending}
                                className={cn('flex items-center justify-center gap-2 rounded-2xl border-b-4 px-4 py-3.5 font-black active:translate-y-[4px] active:border-b-0',
                                    lack > 0 ? 'border-[#2A353B] bg-[#232F34] text-[#9AA7B0]' : 'border-[#6E9A2E] bg-[#A1D151] text-[#10181C]')}>
                                {pending ? <Loader2 className="h-5 w-5 animate-spin" />
                                    : lack > 0 ? <>Не хватает {fmt(lack)} {price && 'coins' in price ? <Coins className="h-4 w-4" /> : <Gem className="h-4 w-4" />}</>
                                        : <>Купить за {price && fmt('coins' in price ? price.coins : price.gems)} {price && 'coins' in price ? <Coins className="h-4 w-4" /> : <Gem className="h-4 w-4" />}</>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
