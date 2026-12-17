'use client'

// «Гусь недели» без входа в аккаунт: тот же компонент, что в тренажёре (components/goose-week.tsx), ученики придуманы.

import { useEffect, useState } from 'react'
import { TrainerTopBar } from '@/components/trainer-top-bar'
import { GooseWeekChip, type GooseKid } from '@/components/goose-week'
import { outfitUrl, type Outfit } from '@/lib/wardrobe'
import { cn } from '@/lib/utils'

const kid = (place: number | null, points: number, name: string, level: number, bg: string, outfit: Outfit, cat: string | null = 'cat-sit', me = false): GooseKid =>
    ({ place, points, name, level, me, avatar: outfitUrl(bg, outfit), cat: cat && `/hangar/life/${cat}.webp` })

const FIRST = kid(1, 31, 'Квантовый Маятник Хогвартса', 14, 'synthwave', { clothes: 'robe-1', hat: 'crown-1', face: 'sunglasses', extra: 'owl-1' }, 'cat-sit-fat1')
const SECOND = kid(2, 27, 'Уютный Гамильтониан', 11, 'stars', { clothes: 'sweater-2', hat: 'wizard-1', face: 'round' })
const CASES: [string, GooseKid[]][] = [
    ['Много учеников', [FIRST, SECOND,
        kid(3, 24, 'Сонный Градиент', 12, 'atom', { clothes: 'labcoat-1', face: 'glasses-3d' }, 'cat-sit-thin'),
        kid(5, 14, 'Ламповый Фотон', 8, 'waves', { clothes: 'sailor-1', hat: 'ushanka-1' }, 'cat-sit-fat2'),
        kid(6, 12, 'Душный Интеграл', 7, 'dots', { clothes: 'apron-1', hat: 'paper-1' }, 'cat-sit', true),
        kid(7, 10, 'Мемный Вектор', 6, 'hexes', { hair: 'ginger-1' }, null)]],
    ['Двое и ты без очков', [FIRST, SECOND, kid(null, 0, 'Душный Интеграл', 1, 'dots', {}, null, true)]],
]

export default function GooseWeekTest() {
    const [n, setN] = useState(0)
    const [ready, setReady] = useState(false)
    useEffect(() => setReady(true), [])
    if (!ready) return <div className="min-h-[100dvh] bg-[#131D22]" />
    return (
        <div className="mx-auto min-h-[100dvh] max-w-[420px] bg-[#131D22] p-3">
            <div className="mb-4 flex flex-wrap gap-1.5">
                {CASES.map(([t], i) => (
                    <button key={t} type="button" onClick={() => setN(i)}
                        className={cn('rounded-xl border-2 px-2.5 py-1.5 text-[12px] font-extrabold', n === i ? 'border-sky-500/60 bg-sky-500/20 text-sky-300' : 'border-[#2A363C] text-[#93A3AD]')}>{t}</button>
                ))}
            </div>
            <TrainerTopBar xp={2400} pizzaSlices={3} streak={5} streakToday pizzaPanel={null} extraChip={<GooseWeekChip key={n} kids={CASES[n][1]} />} />
        </div>
    )
}
