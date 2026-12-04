'use client'

// Превью полки трофеев без аккаунта: урожай и кейсы только в этом окне.
import { TrophyRoom } from '@/components/trophy-room'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#151F23] pt-[58px]">
            <TrophyRoom preview avatar="/api/avatar/w_g-job-gardener_c-gardener_e-pickles_s-1"
                state={{ growth: { 'pizza-tower': 0, 'giant-bubble': 2, pickles: 7, 'icecream-tower': 18, pretzel: 0, 'big-fish': 1 }, harvestedToday: false, lessonToday: true, opened: [] }} />
        </div>
    )
}
