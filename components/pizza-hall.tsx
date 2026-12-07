'use client'

// Зал славы пиццы: карточки легенд, фото (после одобрения), «поделиться» и свободное место для следующего.

import { useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Camera, Pizza, Share2 } from 'lucide-react'
import { removePizzaPhoto, uploadPizzaPhoto } from '@/actions/pizza-legend'
import { ruDate } from '@/lib/ruDate'
import type { Legend } from '@/lib/pizzaLegends'

export type HallCard = Pick<Legend, 'id' | 'number' | 'name' | 'avatar' | 'wonAt' | 'photoStatus' | 'photoVersion'> & { mine: boolean }
export type MyCode = { code: string; validUntil: string | null }

// Ужимаем фото в браузере: длинная сторона до 1000px, jpeg — влезает в лимит и теряет геометку.
async function shrink(file: File): Promise<string> {
    const url = URL.createObjectURL(file)
    try {
        const img = new Image()
        img.src = url
        await img.decode()
        const k = Math.min(1, 1000 / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * k)
        canvas.height = Math.round(img.height * k)
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
        let q = 0.82
        let out = canvas.toDataURL('image/jpeg', q)
        while (out.length > 850_000 && q > 0.4) out = canvas.toDataURL('image/jpeg', (q -= 0.12))
        return out
    } finally {
        URL.revokeObjectURL(url)
    }
}

const BTN = 'flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 py-3 text-base font-black active:border-b-0 disabled:opacity-40'

function MyPanel({ card, my }: { card: HallCard; my: MyCode }) {
    const router = useRouter()
    const input = useRef<HTMLInputElement>(null)
    const [allowed, setAllowed] = useState(false)
    const [error, setError] = useState('')
    const [shared, setShared] = useState(false)
    const [pending, start] = useTransition()

    const send = (file?: File) => {
        if (!file) return
        setError('')
        start(async () => {
            try {
                const res = await uploadPizzaPhoto(await shrink(file), allowed)
                if (!res.ok) setError(res.error ?? 'Не получилось отправить')
                else router.refresh()
            } catch {
                setError('Не получилось отправить, попробуй другое фото')
            }
        })
    }
    const share = async () => {
        const text = `Я Легенда пиццы №${card.number} в ggege: задачи решены, пицца получена. https://ggege.ru`
        try {
            if (navigator.share) await navigator.share({ text })
            else { await navigator.clipboard.writeText(text); setShared(true) }
        } catch { /* ученик закрыл окно «поделиться» */ }
    }
    const hasPhoto = card.photoStatus === 'pending' || card.photoStatus === 'approved'

    return (
        <section className="rounded-2xl border-2 border-[#F2C35B] bg-[#2A1F12] p-4">
            <p className="text-lg font-black text-[#FFD66B]">Ты Легенда пиццы №{card.number}</p>
            <p className="mt-1 text-sm font-bold text-[#C9D3D9]">
                Код: <span className="select-all font-mono text-base font-black text-white">{my.code}</span>
                {my.validUntil ? `, до ${ruDate(my.validUntil)}` : ''}
            </p>

            {hasPhoto ? (
                <div className="mt-3 flex flex-col gap-2">
                    <p className="text-sm font-bold text-[#C9D3D9]">{card.photoStatus === 'pending' ? 'Фото на проверке. Скоро появится здесь.' : 'Твоё фото в зале славы.'}</p>
                    {card.photoStatus === 'approved' && (
                        <Link href="/wardrobe" className="flex items-center gap-3 rounded-xl border-2 border-[#FFB25A] p-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/avatar-icons/pizzalegend.webp" alt="" className="h-14 w-14 shrink-0 object-contain" />
                            <span className="text-sm font-black text-[#FFB25A]">Колпак легенды твой. Надеть в гардеробе</span>
                        </Link>
                    )}
                    <button type="button" disabled={pending} onClick={() => start(async () => { await removePizzaPhoto(); router.refresh() })}
                        className="self-start text-sm font-bold text-[#9AA7B0] underline">Убрать фото</button>
                </div>
            ) : (
                <div className="mt-3 flex flex-col gap-2">
                    <p className="text-base font-black text-white">Пицца у тебя? Покажи её</p>
                    <p className="text-sm font-bold text-[#C9D3D9]">Это не обязательно, но будет очень круто.</p>
                    <div className="flex items-center gap-3 rounded-xl border-2 border-dashed border-[#FFB25A]/60 p-2">
                        {/* до одобрения фото вещь видна только силуэтом */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/avatar-icons/pizzalegend.webp" alt="" className="h-14 w-14 shrink-0 object-contain [filter:brightness(0)]" />
                        <p className="text-sm font-black text-[#FFB25A]">За фото гусь получит секретную вещь. Её не купить</p>
                    </div>
                    <p className="text-sm font-bold text-[#9AA7B0]">Лучше пицца и руки, без лица и адреса.</p>
                    {card.photoStatus === 'rejected' && <p className="text-sm font-bold text-[#F5A25D]">Прошлое фото не подошло, пришли другое.</p>}
                    <label className="flex items-start gap-2 text-sm font-bold text-[#C9D3D9]">
                        <input type="checkbox" checked={allowed} onChange={(e) => setAllowed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#78C93C]" />
                        <span>Родители разрешили показать это фото другим ученикам (<Link href="/privacy" className="underline">как храним</Link>)</span>
                    </label>
                    <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { send(e.target.files?.[0]); e.target.value = '' }} />
                    <button type="button" disabled={!allowed || pending} onClick={() => input.current?.click()} className={`${BTN} border-[#4E9B2F] bg-[#78C93C] text-[#10181C]`}>
                        <Camera className="h-5 w-5" />{pending ? 'Отправляю' : 'Добавить фото'}
                    </button>
                </div>
            )}
            {error && <p role="alert" className="mt-2 text-sm font-bold text-[#F5A25D]">{error}</p>}
            <button type="button" onClick={share} className={`${BTN} mt-3 border-[#1B262B] bg-[#2E3C43] text-white`}>
                <Share2 className="h-5 w-5" />{shared ? 'Текст скопирован' : 'Похвастаться друзьям'}
            </button>
        </section>
    )
}

export function PizzaHall({ cards, my, slices, max }: { cards: HallCard[]; my: MyCode | null; slices: number; max: number }) {
    const mine = cards.find((c) => c.mine)
    return (
        <div className="mx-auto flex max-w-md flex-col gap-4 px-4 pb-10">
            <header className="text-center">
                <h1 className="text-3xl font-black text-white">Зал славы пиццы</h1>
                <p className="text-sm font-bold text-[#9AA7B0]">Настоящие ученики, настоящая пицца</p>
            </header>

            {mine && my && <MyPanel card={mine} my={my} />}

            {cards.map((c) => (
                <article key={c.id} className="overflow-hidden rounded-2xl border-2 border-[#3A464E] bg-[#1C272C]">
                    {c.photoStatus === 'approved' && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/api/pizza-photo/${c.id}?v=${c.photoVersion}`} alt={`Пицца ученика ${c.name}`} className="max-h-96 w-full object-cover" />
                    )}
                    <div className="flex items-center gap-3 p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.avatar} alt="" className="h-14 w-14 shrink-0 rounded-full bg-[#161F23] object-cover" />
                        <div className="min-w-0">
                            <p className="truncate text-lg font-black text-white">{c.name}</p>
                            <p className="text-sm font-black text-[#FFD66B]">Легенда пиццы №{c.number}</p>
                            <p className="text-xs font-bold text-[#9AA7B0]">{ruDate(c.wonAt)}</p>
                        </div>
                    </div>
                </article>
            ))}

            {!mine && (
                <Link href="/trainer" className="flex flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-[#F2C35B]/60 p-5 text-center">
                    <Pizza className="h-10 w-10 text-[#F2C35B]" />
                    <span className="text-lg font-black text-white">Легенда №{cards.length + 1}: это место свободно</span>
                    <span className="text-sm font-bold text-[#9AA7B0]">Твои кусочки: {Math.min(slices, max)} из {max}</span>
                </Link>
            )}
        </div>
    )
}
