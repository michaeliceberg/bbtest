// Справочник по заданиям ЕГЭ (/reference): открыт всем и бесплатно. Задание — строка, по нажатию раскрывается.

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Sigma } from 'lucide-react'
import { EGE_HANDBOOK } from '@/lib/egeHandbook'
import { HandbookBlocks } from '@/components/handbook-blocks'
import { reportAchievement } from '@/lib/achievementsClient'
import { cn } from '@/lib/utils'

export const Handbook = ({ initialTask }: { initialTask: number | null }) => {
    const [open, setOpen] = useState<number | null>(initialTask)
    useEffect(() => { reportAchievement('reference_open') }, [])
    useEffect(() => {
        if (initialTask) document.getElementById(`task-${initialTask}`)?.scrollIntoView({ block: 'start' })
    }, [initialTask])

    return (
        <div className="mx-auto w-full max-w-xl px-4 pb-16">
            <h1 className="text-3xl font-bold text-[#F2F7FB]">Справочник</h1>
            <p className="mt-1 text-sm font-semibold text-[#9AA7B0]">ЕГЭ математика, профиль. Заходи и смотри бесплатно.</p>
            <Link href="/reference?tab=formulas"
                className="mt-3 inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#161F23] px-3 py-2 text-sm font-black text-[#F2F7FB] active:border-b-2 active:translate-y-0.5">
                <Sigma className="h-4 w-4 text-[#53ADEF]" />Формулы по темам
            </Link>

            <div className="mt-4 flex flex-col gap-2">
                {EGE_HANDBOOK.map((t) => {
                    const isOpen = open === t.num
                    return (
                        <div key={t.num} id={`task-${t.num}`} className="scroll-mt-16">
                            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : t.num)}
                                className="flex w-full items-center gap-3 rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#1A252B] px-3 py-2.5 text-left active:border-b-2 active:translate-y-0.5">
                                <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-black text-[#10181C]', t.num >= 14 ? 'bg-[#C385F7]' : 'bg-[#53ADEF]')}>{t.num}</span>
                                <span className="min-w-0 flex-1 text-sm font-black text-[#F2F7FB]">{t.title}</span>
                                <ChevronDown className={cn('h-5 w-5 shrink-0 text-[#9AA7B0] transition-transform', isOpen && 'rotate-180')} />
                            </button>
                            {isOpen && <div className="mt-2"><HandbookBlocks blocks={t.blocks} /></div>}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
