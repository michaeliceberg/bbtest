// components/trophy-link.tsx — вход на полку трофеев (аккаунт и гардероб).

import Link from 'next/link'
import { ChevronRight, Sprout } from 'lucide-react'

export const TrophyLink = () => (
    <Link href="/trophies"
        className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-[#6E9A2E] bg-gradient-to-r from-[#22301A] to-[#173540] px-4 py-3 active:border-b-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A1D151] text-[#10181C]"><Sprout className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
            <span className="block text-base font-black leading-tight text-[#F2F7FB]">Полка трофеев</span>
            <span className="block text-xs font-bold text-[#B9C6CF]">Урожай каждый день и кейсы</span>
        </span>
        <ChevronRight className="h-6 w-6 shrink-0 text-[#FFD66B]" />
    </Link>
)
