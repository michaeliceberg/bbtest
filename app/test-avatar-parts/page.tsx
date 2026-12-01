'use client'

// Проверка конструктора аватарки-гуся (lib/avatar-parts.ts): 24 случайных ключа в круге, как в профиле.
// Пока в public/avatar-parts нет деталей кроме тела, /api/avatar отдаёт старый Multiavatar — внизу об этом подпись.
import { useEffect, useState } from 'react'
import { makeAvatarSeed, avatarUrl } from '@/lib/avatar'

export default function TestAvatarParts() {
    const [seeds, setSeeds] = useState<string[]>([])
    useEffect(() => { setSeeds(Array.from({ length: 24 }, makeAvatarSeed)) }, [])
    return (
        <div className="min-h-screen bg-[#131D22] px-4 py-8 text-[#F2F7FB]">
            <h1 className="mb-1 text-center text-2xl font-extrabold">Аватарки: гусь из слоёв</h1>
            <p className="mb-5 text-center text-sm text-[#9AAAB4]">Если везде человечки, значит деталей в public/avatar-parts пока мало (нужно тело и две детали)</p>
            <button type="button" onClick={() => setSeeds(Array.from({ length: 24 }, makeAvatarSeed))}
                className="mx-auto mb-5 block h-12 rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#1B252B] px-5 font-extrabold active:border-b-2">Другие ключи</button>
            <div className="mx-auto grid max-w-3xl grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
                {seeds.map((s) => (
                    <div key={s} className="flex flex-col items-center gap-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={avatarUrl(s)} alt="" className="h-24 w-24 rounded-full border-2 border-[#3A464E] object-cover" />
                        <span className="text-[10px] text-[#6B7A84]">{s}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
