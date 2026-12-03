// components/wardrobe-link.tsx — крупный вход в гардероб на странице аккаунта.

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const ICONS = ['sweater-2', 'wizard-1', 'owl-1']

export const WardrobeLink = () => (
    <Link href="/wardrobe"
        className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-[#6F4C96] bg-gradient-to-r from-[#2E2044] via-[#222B45] to-[#173540] px-4 py-3.5 active:border-b-2">
        <span className="flex shrink-0 -space-x-3">
            {ICONS.map((id) => (
                <span key={id} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#151F23] bg-[radial-gradient(circle_at_50%_40%,#8FA7B5,#34454F)] p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/avatar-icons/${id}.webp`} alt="" className="h-full w-full object-contain" />
                </span>
            ))}
        </span>
        <span className="min-w-0 flex-1">
            <span className="block text-lg font-black leading-tight text-[#F2F7FB]">Гардероб</span>
            <span className="block text-xs font-bold text-[#B9C6CF]">Одежда, шапки и фоны для гуся</span>
        </span>
        <ChevronRight className="h-6 w-6 shrink-0 text-[#FFD66B]" />
    </Link>
)
