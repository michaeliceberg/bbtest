'use client'

// Единый счётчик заданий в пошаговых разборах: фиолетовый овал «1/3», на новом задании подпрыгивает.
// note — короткая приписка рядом (например, плоскость куба).

import { motion } from 'framer-motion'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

const COLOR = GGEGE_PALETTE.purple.button

export const TrialCounter = ({ n, total, note, className }: { n: React.ReactNode; total: React.ReactNode; note?: React.ReactNode; className?: string }) => {
    return (
        <div className={cn('flex items-center gap-2', className)}>
            <motion.div key={String(n)} initial={n === 1 ? false : { scale: 1.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}
                className="flex h-9 shrink-0 items-center gap-0.5 rounded-full border-2 px-3 text-sm font-black tabular-nums"
                style={{ borderColor: hexToRgba(COLOR, 0.55), backgroundColor: hexToRgba(COLOR, 0.16), color: COLOR }}>
                <span>{n}</span><span className="font-normal opacity-50">/</span><span>{total}</span>
            </motion.div>
            {note && <span className="text-sm font-bold text-[#9AA7B0]">{note}</span>}
        </div>
    )
}
