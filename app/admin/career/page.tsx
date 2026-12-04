// app/admin/career/page.tsx — вся лестница профессий гуся: 32 уровня с одеждой, трофеем и шутками.
// Только админам (app/admin/layout.tsx): ученики будущие уровни не видят, это сюрприз.

import { PROFESSIONS } from '@/lib/professions'
import { careerGearAt, gearList } from '@/lib/careerGear'
import { outfitUrl, type Outfit } from '@/lib/wardrobe'
import { DEFAULT_BACKDROP } from '@/lib/avatar-backdrops'

// на первом уровне гусь в стартовых вещах дворника
const JANITOR: Outfit = { clothes: 'apron-1', extra: 'broom-3' }

export default function AdminCareerPage() {
    return (
        <div className="mx-auto max-w-5xl text-[#F2F7FB]">
            <h2 className="text-xl font-black">Карьера гуся: все уровни</h2>
            <p className="mb-4 text-sm font-bold text-[#9AA7B0]">Эту страницу видишь только ты. Ученик узнаёт профессию, когда получает уровень.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PROFESSIONS.map((job, i) => {
                    const level = i + 1
                    const gear = careerGearAt(level)
                    const outfit: Outfit = level === 1 ? JANITOR : { clothes: gear?.clothes?.[0], extra: gear?.extra?.[0] }
                    const bg = gear?.bg ? gear.bg[0].slice(3) : DEFAULT_BACKDROP
                    return (
                        <div key={level} className="flex flex-col gap-2 rounded-2xl border-2 border-[#3A464E] bg-[#151F23] p-3">
                            <div className="flex items-center gap-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={outfitUrl(bg, outfit)} alt={job.title} loading="lazy" className="h-28 w-28 shrink-0 rounded-full border-2 border-[#3A464E]" />
                                <div className="min-w-0">
                                    <div className="text-xs font-black text-[#72838D]">Уровень {level}</div>
                                    <div className="text-lg font-black leading-tight text-[#FFD66B]">{job.title}</div>
                                    <div className="mt-1 text-[13px] font-bold leading-snug">{job.joke}</div>
                                </div>
                            </div>
                            <div className="text-xs font-bold text-[#A98BD0]">Загадка: {job.riddle}</div>
                            {!gear?.bg && <div className="text-xs font-bold text-[#FF8A84]">Фона пока нет</div>}
                            {gear && <div className="text-xs font-bold text-[#9AA7B0]">{gearList(gear).map((g) => g[1]).join(', ')}</div>}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
