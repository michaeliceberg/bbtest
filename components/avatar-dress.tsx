// components/avatar-dress.tsx — портрет в /account и кнопка «Переодеть» (гардероб дворника). Заменил платную случайную перегенерацию.

'use client'

import { useState } from 'react'
import { Shirt } from 'lucide-react'
import { JanitorHire } from '@/components/janitor-hire'

export const AvatarDress = ({ currentAvatar, children }: { currentAvatar: string; children?: React.ReactNode }) => {
    const [open, setOpen] = useState(false)
    return (
        <div className="flex flex-col items-center gap-5 w-full">
            <div className="relative mb-2">
                <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-[#C385F7]/40 via-[#53ADEF]/30 to-[#5CC99F]/40 blur-xl" />
                <div className="relative rounded-full p-[4px] bg-gradient-to-br from-[#C385F7] via-[#53ADEF] to-[#5CC99F]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={currentAvatar} alt="" className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#1B252B] object-cover border-4 border-[#151F23]" />
                </div>
                <button type="button" onClick={() => setOpen(true)}
                    className="absolute left-1/2 -bottom-4 -translate-x-1/2 h-8 rounded-full border-2 border-[#3A464E] bg-[#1B252B] px-3 inline-flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap shadow-lg text-[#F2F7FB] hover:border-sky-400 transition-colors">
                    <Shirt className="h-4 w-4 text-sky-400" />
                    Переодеть
                </button>
            </div>
            {open && <JanitorHire edit currentAvatar={currentAvatar} onClose={() => setOpen(false)} />}
            {children}
        </div>
    )
}
