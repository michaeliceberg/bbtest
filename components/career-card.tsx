// components/career-card.tsx
//
// «Карьера гуся» в аккаунте: нынешняя профессия с шуткой, полоска пройденных ступеней и следующая профессия —
// тёмной плиткой с загадкой (название не показываем).

import { HelpCircle, Lock } from 'lucide-react'
import { getCareer } from '@/lib/professions'
import { careerGearAt } from '@/lib/careerGear'

export const CareerCard = ({ level }: { level: number }) => {
    const { current, step, total, next } = getCareer(level)
    const Icon = current.icon
    const gear = careerGearAt(step)
    const trophy = gear?.extra ?? gear?.clothes
    return (
        <div className="flex flex-col gap-3 rounded-3xl border-2 border-[#3A464E] bg-[#151F23] p-4 text-[#F2F7FB]">
            <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-black">Карьера гуся</h2>
                <span className="text-xs font-black text-[#72838D]">ступень {step} из {total}</span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-[#8A6A22] bg-gradient-to-b from-[#3A3117] to-[#231F12] p-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFD66B] text-[#231F12]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {trophy ? <img src={`/avatar-icons/${trophy[0]}.webp`} alt="" className="h-12 w-12 object-contain" /> : <Icon className="h-8 w-8" />}
                </span>
                <div className="min-w-0">
                    <div className="text-lg font-black leading-tight text-[#FFD66B]">{current.title}</div>
                    <div className="mt-0.5 text-[13px] font-bold leading-snug text-[#F2F7FB]">{current.joke}</div>
                </div>
            </div>

            <div className="flex gap-[2px]" aria-hidden>
                {Array.from({ length: total }, (_, i) => (
                    <span key={i} className={`h-2 flex-1 rounded-full ${i < step ? 'bg-[#FFD66B]' : 'bg-[#2A363C]'}`} />
                ))}
            </div>

            {next && (
                <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#6F4C96] bg-[#1D1829] p-3">
                    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0F0C17] text-[#D6A8FF]">
                        <HelpCircle className="h-8 w-8" />
                        <Lock className="absolute -bottom-1 -right-1 h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                        <div className="text-[11px] font-black uppercase tracking-wide text-[#A98BD0]">Уровень {next.level}: кто ты?</div>
                        <div className="mt-0.5 text-sm font-bold leading-snug text-[#EBDCFF]">{next.riddle}</div>
                    </div>
                </div>
            )}
        </div>
    )
}
