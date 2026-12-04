// components/wardrobe.tsx
//
// Гардероб и магазин вещей гуся: кошелёк, большая «сцена» с гусём (и маленький кружок — так он виден в профиле), разделы
// плитками без прокрутки вбок, витрина. Свою вещь нажал — надел (ещё раз — снял), чужую — примерил, появляется кнопка покупки
// (на телефоне снизу экрана, на широком экране под гусём). Эпические пока только показываются («из кейсов, скоро»).

'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Check, HelpCircle, Loader2, Lock } from 'lucide-react'
import { buyAvatarItem, saveOutfit } from '@/actions/wardrobe'
import { SLOT_TABS, WARDROBE, outfitUrl, parseOutfitUrl, wardrobeItem, type Outfit, type Slot, type WardrobeItem } from '@/lib/wardrobe'
import { DEFAULT_BACKDROP, backdropDataUri } from '@/lib/avatar-backdrops'
import { WARDROBE_HELLO, takeOffJoke, wardrobeJoke } from '@/lib/wardrobeJokes'
import { professionByLevel } from '@/lib/professions'
import { TrophyLink } from '@/components/trophy-link'
import Lottie from '@/components/lottie-player'
import LottieCoins from '@/public/Lottie/LottieCoins.json'
import LottieGems from '@/public/Lottie/LottieGems.json'
import { cn } from '@/lib/utils'
import { playBuySound, playSound, preloadBuySounds, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { checkAchievements, checkAchievementsAfterBuy } from '@/lib/achievementsClient'
import { BROKE_BELOW, wardrobeAchievementKeys } from '@/lib/wardrobeAchievements'
import { ACHIEVEMENT_BY_KEY, toDTO } from '@/lib/achievementsCatalog'
import { useAchievementUnlockStore } from '@/store/use-achievement-unlock-store'

type Props = {
    avatar: string
    owned: string[]
    points: number
    gems: number
    // превью без аккаунта (/test-wardrobe): всё локально, сервер не трогаем
    preview?: boolean
    // ступени роста своих трофеев (lib/trophies.ts): выросший трофей виден и в примерочной
    stages?: Record<string, number>
}

type Money = 'coins' | 'gems'
const fmt = (n: number) => n.toLocaleString('ru-RU')
const bgKey = (id: string) => id.slice(3)
// уровень, на котором открывается вещь профессии (у остальных вещей его нет)
const levelOf = (x: WardrobeItem): number | null => (typeof x.price === 'object' && 'level' in x.price ? x.price.level : null)

// значки разделов: картинка вещи из этого раздела
const TAB_ICON: Record<Slot, string> = {
    clothes: '/avatar-icons/sweater-2.webp', hat: '/avatar-icons/wizard-1.webp', face: '/avatar-icons/round.webp',
    hair: '/avatar-icons/curls-1.webp', beak: '/avatar-icons/pencil-1.webp', extra: '/avatar-icons/owl-1.webp', bg: backdropDataUri('atom'),
}

const MoneyIcon = ({ kind, className }: { kind: Money; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={kind === 'coins' ? '/wardrobe/coins.webp' : '/wardrobe/gem.webp'} alt={kind === 'coins' ? 'монет' : 'гемов'} className={cn('inline-block object-contain', className)} />
)

const Purse = ({ kind, value }: { kind: Money; value: number }) => (
    <div className={cn('flex h-12 items-center gap-1.5 rounded-2xl border-2 border-b-4 pl-1.5 pr-3',
        kind === 'coins' ? 'border-[#8A6A22] bg-gradient-to-b from-[#3A2F14] to-[#241E10]' : 'border-[#8E2F57] bg-gradient-to-b from-[#3C1830] to-[#26121F]')}>
        <span className="relative block h-9 w-9 shrink-0">
            {/* монеты в анимации нарисованы мелко и внизу холста — увеличиваем и поднимаем */}
            <Lottie animationData={kind === 'coins' ? LottieCoins : LottieGems} loop autoplay className="absolute inset-0 h-full w-full"
                style={kind === 'coins' ? { transform: 'scale(1.85) translate(-2.5%, -15%)' } : { transform: 'scale(1.08)' }} />
        </span>
        <motion.span key={value} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.6 }}
            className={cn('text-lg font-black tabular-nums', kind === 'coins' ? 'text-[#FFD66B]' : 'text-[#FF82B4]')}>
            {fmt(value)}
        </motion.span>
    </div>
)

const PriceTag = ({ item }: { item: WardrobeItem }) => {
    if (item.price === 'free') return null
    if (item.price === 'case') return <span className="inline-flex items-center gap-1 text-[#D6A8FF]"><Lock className="h-3.5 w-3.5" />кейс</span>
    if ('level' in item.price) return <span className="inline-flex items-center gap-1 text-[#FFD66B]"><Lock className="h-3.5 w-3.5" />ур. {item.price.level}</span>
    const kind: Money = 'coins' in item.price ? 'coins' : 'gems'
    return (
        <span className={cn('inline-flex items-center gap-1 tabular-nums', kind === 'coins' ? 'text-[#FFD66B]' : 'text-[#FF82B4]')}>
            <MoneyIcon kind={kind} className="h-4 w-4" />{fmt('coins' in item.price ? item.price.coins : item.price.gems)}
        </span>
    )
}

// новая картинка гуся подменяет старую только когда загрузилась — без мигания пустым квадратом
const useLoadedSrc = (src: string) => {
    const [shown, setShown] = useState(src)
    useEffect(() => {
        let alive = true
        const img = new Image()
        img.onload = img.onerror = () => { if (alive) setShown(src) }
        img.src = src
        return () => { alive = false }
    }, [src])
    return { shown, loading: shown !== src }
}

export const Wardrobe = ({ avatar, owned: ownedInit, points: pointsInit, gems: gemsInit, preview = false, stages = {} }: Props) => {
    const router = useRouter()
    const start = parseOutfitUrl(avatar)
    const [bg, setBg] = useState(start?.bg ?? DEFAULT_BACKDROP)
    const [outfit, setOutfit] = useState<Outfit>(start?.outfit ?? {})
    // пока гусь «случайный» и ничего не меняли — показываем его как есть
    const [touched, setTouched] = useState(!!start)
    const [owned, setOwned] = useState(() => new Set(ownedInit))
    const [points, setPoints] = useState(pointsInit)
    const [gems, setGems] = useState(gemsInit)
    const [tab, setTab] = useState<Slot>('clothes')
    const [trying, setTrying] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    // реплика гуся о последней вещи; n меняется на каждое нажатие, чтобы облачко подпрыгивало заново
    const [say, setSay] = useState({ text: WARDROBE_HELLO, n: 0 })
    const speak = (text: string) => setSay((s) => ({ text, n: s.n + 1 }))
    const [pending, startTransition] = useTransition()

    useEffect(() => { preloadBuySounds() }, [])
    const previewSeen = useRef(new Set(['janitor_hired', 'janitor_shift']))

    const tried = trying ? wardrobeItem(trying) : undefined
    const shownBg = tried?.slot === 'bg' ? bgKey(tried.id) : bg
    const shownOutfit: Outfit = tried && tried.slot !== 'bg' ? { ...outfit, [tried.slot]: tried.id } : outfit
    const target = touched || tried ? outfitUrl(shownBg, shownOutfit, stages[shownOutfit.extra ?? ''] ?? 0) : avatar
    const { shown, loading } = useLoadedSrc(target)

    const isMine = (x: WardrobeItem) => x.price === 'free' || owned.has(x.id)
    const isWorn = (x: WardrobeItem) => x.slot === 'bg' ? touched && bg === bgKey(x.id) : outfit[x.slot] === x.id
    // что получится, если эту вещь надеть (или снять) поверх нынешнего образа
    const withItem = (x: WardrobeItem, off: boolean) => x.slot === 'bg'
        ? { bg: bgKey(x.id), outfit }
        : { bg, outfit: { ...outfit, [x.slot]: off ? undefined : x.id } }

    const wear = (next: { bg: string; outfit: Outfit }) => {
        const prev = { bg, outfit, touched }
        setBg(next.bg); setOutfit(next.outfit); setTouched(true); setError(null)
        if (preview) return
        startTransition(async () => {
            try {
                const res = await saveOutfit(next.bg, next.outfit)
                if (!res.success) throw new Error()
                router.refresh()
                checkAchievements()
            } catch { setBg(prev.bg); setOutfit(prev.outfit); setTouched(prev.touched); setError('Не сохранилось, нажми ещё раз') }
        })
    }

    const tap = (item: WardrobeItem) => {
        if (pending) return
        setError(null)
        const need = levelOf(item)
        if (!isMine(item) && need) {
            // ещё не заслужено: не примеряем, только загадка
            setTrying(null)
            speak(`Уровень ${need}. ${professionByLevel(need).riddle}`)
            return
        }
        if (!isMine(item)) {
            if (trying !== item.id) speak(wardrobeJoke(item.id))
            setTrying(trying === item.id ? null : item.id)
            return
        }
        setTrying(null)
        const off = item.slot !== 'bg' && isWorn(item)
        speak(off ? takeOffJoke(say.n) : wardrobeJoke(item.id))
        wear(withItem(item, off))
    }

    const price = tried && typeof tried.price === 'object' && !('level' in tried.price) ? tried.price : null
    const money: Money = price && 'gems' in price ? 'gems' : 'coins'
    const cost = price ? ('coins' in price ? price.coins : price.gems) : 0
    const lack = price ? cost - (money === 'coins' ? points : gems) : 0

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
            const left = points - ('coins' in price ? price.coins : 0)
            done(left, gems - ('gems' in price ? price.gems : 0))
            const next = withItem(item, false)
            wear(next)
            playBuySound()
            // в тестовом режиме показываем те же всплывашки, что выдал бы сервер
            const all = [...Array.from(owned), item.id]
            const keys = wardrobeAchievementKeys({ owned: all, bought: all.filter((id) => !ownedInit.includes(id)), outfit: next.outfit, hired: true })
            if ('coins' in price && left < BROKE_BELOW) keys.push('shop_broke')
            const fresh = keys.filter((k) => !previewSeen.current.has(k))
            fresh.forEach((k) => previewSeen.current.add(k))
            setTimeout(() => useAchievementUnlockStore.getState().push(fresh.map((k) => toDTO(ACHIEVEMENT_BY_KEY[k]))), 1800)
            return
        }
        startTransition(async () => {
            try {
                const res = await buyAvatarItem(item.id)
                if (!res.success) { setError(res.error ?? 'Не получилось'); return }
                done(res.points ?? points, res.gems ?? gems)
                playBuySound()
                // купил — сразу надел
                const next = withItem(item, false)
                await saveOutfit(next.bg, next.outfit)
                setBg(next.bg); setOutfit(next.outfit); setTouched(true)
                router.refresh()
                checkAchievementsAfterBuy()
            } catch { setError('Не получилось, попробуй ещё раз') }
        })
    }

    // свои вещи — вперёд, эпические — в конец
    const rank = (x: WardrobeItem) => (isMine(x) ? 0 : x.price === 'case' ? 3 : levelOf(x) ? 1 : 2)
    // из вещей профессий показываем свои и силуэты ближайшей (интрига); дальние не выдаём
    const nextCareer = Math.min(...WARDROBE.flatMap((x) => (levelOf(x) && !isMine(x) ? [levelOf(x) as number] : [])))
    // в фонах сначала узоры, а бесплатные цветные лучи — после них, иначе новое прячется за прокруткой
    const bgRank = (x: WardrobeItem) => (x.price === 'free' ? 2 : isMine(x) ? 0 : levelOf(x) ? 0.5 : 1)
    const items = WARDROBE.filter((x) => x.slot === tab && (!levelOf(x) || isMine(x) || levelOf(x) === nextCareer)).sort(tab === 'bg' ? (a, b) => bgRank(a) - bgRank(b) : (a, b) => rank(a) - rank(b))

    const buyPanel = (tried || error) && (
        <div className="flex flex-col gap-2">
            {error && <div className="rounded-xl bg-[#DC605B22] px-3 py-1.5 text-center text-sm font-bold text-[#FF8A84]">{error}</div>}
            {tried && (tried.price === 'case' ? (
                <div className="rounded-2xl border-2 border-[#6F4C96] bg-[#2A1D3A] py-3 text-center font-black text-[#D6A8FF]">Выпадает только из кейсов. Скоро</div>
            ) : (
                <button type="button" onClick={buy} disabled={pending}
                    className={cn('flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-b-4 px-4 text-lg font-black active:translate-y-[4px] active:border-b-0',
                        lack > 0 ? 'border-[#2A353B] bg-[#232F34] text-[#9AA7B0]' : 'border-[#6E9A2E] bg-[#A1D151] text-[#10181C]')}>
                    {pending ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                        <>
                            <span>{lack > 0 ? `Не хватает ${fmt(lack)}` : `Купить за ${fmt(cost)}`}</span>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#151F23]"><MoneyIcon kind={money} className="h-6 w-6" /></span>
                        </>
                    )}
                </button>
            ))}
        </div>
    )

    const tabs = (
        <div className="grid w-full grid-cols-7 gap-1 lg:gap-2">
            {SLOT_TABS.map((t) => (
                <button key={t.slot} type="button" onClick={() => { setTab(t.slot); setTrying(null); setError(null) }}
                    className={cn('flex min-w-0 flex-col items-center gap-0.5 rounded-2xl border-2 border-b-4 px-0 py-1.5 active:border-b-2',
                        tab === t.slot ? 'border-[#F2C35B] bg-gradient-to-b from-[#3A3117] to-[#231F12] text-[#FFD66B]' : 'border-[#34424A] bg-[#1B252B] text-[#9AA7B0]')}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={TAB_ICON[t.slot]} alt="" className={cn('h-8 w-8 lg:h-10 lg:w-10', t.slot === 'bg' ? 'rounded-full object-cover' : 'object-contain')} />
                    <span className="w-full truncate text-center text-[9px] font-black tracking-tight lg:text-xs">{t.title}</span>
                </button>
            ))}
        </div>
    )

    return (
        <div className="mx-auto w-full max-w-md px-3 pb-32 text-[#F2F7FB] lg:grid lg:max-w-4xl lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-7 lg:pb-12">
            <div className="sticky top-[50px] z-20 flex flex-col items-center gap-3 bg-[#151F23] pb-3 pt-2 lg:top-4 lg:bg-transparent lg:pt-0">
                <div className="flex w-full items-center justify-between gap-2">
                    <h1 className="text-xl font-black">Гардероб</h1>
                    <div className="flex items-center gap-2">
                        <Purse kind="coins" value={points} />
                        <Purse kind="gems" value={gems} />
                    </div>
                </div>

                <div className="relative w-[min(58vw,224px)] lg:w-full">
                    <div className="rounded-[32px] bg-gradient-to-br from-[#FFE08A] via-[#C385F7] to-[#53ADEF] p-[3px] shadow-[0_8px_0_rgba(0,0,0,0.35)]">
                        <div className="relative aspect-square overflow-hidden rounded-[29px] bg-[#1B252B]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={shown} alt="Твой гусь" className="h-full w-full" />
                            {loading && <span className="absolute right-3 top-3 rounded-full bg-black/45 p-1.5"><Loader2 className="h-4 w-4 animate-spin text-white" /></span>}
                            {tried && <span className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#10181CD9] px-3 py-1 text-xs font-black text-[#FFD66B]">Примерка</span>}
                        </div>
                    </div>
                    <div className="absolute -bottom-2 -left-9 h-[68px] w-[68px] overflow-hidden rounded-full border-4 border-[#151F23] bg-[#1B252B] shadow-lg ring-2 ring-[#53ADEF] lg:-left-4 lg:h-20 lg:w-20" title="Так гусь виден в профиле">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={shown} alt="" className="h-full w-full" />
                    </div>
                </div>

                {/* облачко с шуткой: высота постоянная (две строки), чтобы витрина не прыгала */}
                <div className="flex h-[60px] w-full items-center justify-center pt-1" aria-live="polite">
                    <motion.p key={say.n} initial={{ opacity: 0, y: -8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
                        className="relative rounded-2xl border-2 border-[#34424A] bg-[#1B252B] px-3.5 py-1.5 text-center text-[13px] font-bold leading-snug text-[#F2F7FB]">
                        <span className="absolute -top-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l-2 border-t-2 border-[#34424A] bg-[#1B252B]" />
                        {say.text}
                    </motion.p>
                </div>

                <div className="w-full lg:hidden">{tabs}</div>
                <div className="hidden w-full pt-2 lg:block">{buyPanel}</div>
            </div>

            <div className="flex min-w-0 flex-col gap-3">
                <div className="hidden lg:block">{tabs}</div>
                {tab === 'extra' && <TrophyLink />}
                <div key={tab} className="grid grid-cols-3 gap-2.5">
                    {items.map((x) => {
                        const mine = isMine(x), worn = isWorn(x), secret = !mine && !!levelOf(x), locked = secret || (!mine && x.price === 'case')
                        const rare = typeof x.price === 'object' && 'gems' in x.price, career = !!levelOf(x)
                        return (
                            <button key={x.id} type="button" onClick={() => tap(x)}
                                className={cn('relative flex min-w-0 flex-col items-center gap-1.5 rounded-[22px] border-2 border-b-4 p-1.5 pb-2 active:border-b-2',
                                    worn ? 'border-[#A1D151] bg-[#22301A]' : trying === x.id ? 'border-[#F2C35B] bg-[#2E2714]'
                                        : x.price === 'case' ? 'border-[#6F4C96] bg-[#221A30]' : career ? 'border-[#8A6A22] bg-[#2A2414]' : rare ? 'border-[#8E3D66] bg-[#2A1824]' : 'border-[#34424A] bg-[#1B252B]')}>
                                <span className={cn('flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl',
                                    x.slot !== 'bg' && 'p-1.5 ' + (x.price === 'case' ? 'bg-[radial-gradient(circle_at_50%_40%,#8D6BB8,#3A2A55)]'
                                        : career ? 'bg-[radial-gradient(circle_at_50%_40%,#E8CF8A,#5F4B1E)]' : rare ? 'bg-[radial-gradient(circle_at_50%_40%,#C98AAE,#553049)]' : 'bg-[radial-gradient(circle_at_50%_40%,#8FA7B5,#34454F)]'))}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={x.slot === 'bg' ? backdropDataUri(bgKey(x.id)) : `/avatar-icons/${x.id}.webp`} alt="" loading="lazy"
                                        className={cn('h-full w-full', x.slot === 'bg' ? 'object-cover' : 'object-contain', locked && 'opacity-60 [filter:brightness(0.3)]', secret && '[filter:brightness(0)]')} />
                                </span>
                                <span className="line-clamp-2 flex min-h-[28px] items-center text-center text-[11px] font-bold leading-tight">{secret ? 'Что это?' : x.name}</span>
                                <span className="flex h-6 items-center rounded-full bg-black/30 px-2.5 text-xs font-black">
                                    {worn ? <span className="inline-flex items-center gap-1 text-[#A1D151]"><Check className="h-3.5 w-3.5" />надето</span>
                                        : mine ? <span className="text-[#C6D1D8]">{x.price === 'free' ? 'бесплатно' : 'твоё'}</span> : <PriceTag item={x} />}
                                </span>
                                {secret ? <HelpCircle className="absolute right-3 top-3 h-4 w-4 text-[#FFD66B]" />
                                    : locked && <Lock className="absolute right-3 top-3 h-4 w-4 text-[#D6A8FF]" />}
                            </button>
                        )
                    })}
                </div>
            </div>

            {buyPanel && (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#34424A] bg-[#151F23] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden">
                    <div className="mx-auto max-w-md">{buyPanel}</div>
                </div>
            )}
        </div>
    )
}
