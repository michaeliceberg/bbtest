// Сцена с котиком в окне подсказки (components/hint-button.tsx): у каждого костюма свой фон и эффект
// (радиоволны, лучи фокусника, пузыри, море, облака, прожектор, ночь). Анимации — только transform/opacity,
// ключевые кадры .hint-fx-* в app/globals.css.

'use client'

import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Cloud, Fish, Moon, Sparkle } from 'lucide-react'
import { cn } from '@/lib/utils'

// свет за котиком
const GLOW: Record<string, string> = {
    radio: '#1F5573', wizard: '#4A2C80', scientist: '#1C5A3A', captain: '#21557F', pilot: '#33729F',
    burglar: '#2C3650', dealer: '#5A4424', hungry: '#6A3F22', used: '#272D63', sit: '#3C4E59',
}

const WAVE = `M0 14 ${Array.from({ length: 8 }, (_, i) => `Q ${i * 100 + 25} 0 ${i * 100 + 50} 14 T ${i * 100 + 100} 14`).join(' ')} V36 H0 Z`

const at = (left: number, top: number, delay: number, extra?: CSSProperties): CSSProperties => ({ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s`, ...extra })
const SPOTS: [number, number, number, number][] = [[9, 30, 0, 18], [84, 26, 0.7, 24], [17, 66, 1.3, 14], [90, 61, 0.35, 16], [74, 44, 1.7, 11], [27, 40, 1, 10]]

function Effect({ fx }: { fx: string }) {
    if (fx === 'radio') return <>{[0, 0.8, 1.6, 2.4].map((d) => <span key={d} className="hint-fx-ring absolute left-1/2 top-[58%] -ml-[150px] -mt-[150px] h-[300px] w-[300px] rounded-full border-[3px] border-[#7dd3fc]" style={{ animationDelay: `${d}s` }} />)}</>
    if (fx === 'wizard') return (
        <>
            <span className="hint-fx-rays absolute left-1/2 top-[58%] -ml-[260px] -mt-[260px] h-[520px] w-[520px] rounded-full"
                style={{ background: 'repeating-conic-gradient(rgba(196,160,255,0.2) 0 10deg, transparent 10deg 30deg)', maskImage: 'radial-gradient(closest-side, #000 20%, transparent)', WebkitMaskImage: 'radial-gradient(closest-side, #000 20%, transparent)' }} />
            {SPOTS.map(([x, y, d, s]) => <Sparkle key={x} className="hint-fx-twinkle absolute fill-[#FFD66B] text-[#FFD66B]" style={at(x, y, d, { width: s, height: s })} />)}
        </>
    )
    if (fx === 'scientist') return <>{[[8, 0, 16], [19, 1.4, 10], [30, 0.6, 7], [71, 1.9, 9], [82, 0.3, 18], [91, 1.1, 11], [13, 2.3, 8], [76, 2.7, 13]].map(([x, d, s]) => <span key={x} className="hint-fx-bubble absolute bottom-0 rounded-full border-2 border-[#A1D151] bg-[#A1D151]/25" style={{ left: `${x}%`, width: s, height: s, animationDelay: `${d}s` }} />)}</>
    if (fx === 'captain') return (
        <>
            {[{ bottom: 18, color: '#2F7FB5', dur: '7s' }, { bottom: 0, color: '#1D5F90', dur: '4.5s' }].map((w) => (
                <svg key={w.color} className="hint-fx-sea absolute left-0 h-9 w-[200%]" style={{ bottom: w.bottom, animationDuration: w.dur }} viewBox="0 0 800 36" preserveAspectRatio="none">
                    <path d={WAVE} fill={w.color} />
                </svg>
            ))}
        </>
    )
    if (fx === 'pilot') return <>{[[22, 0, 46, 9], [48, -4, 30, 7], [70, -7, 58, 12], [34, -9.5, 22, 6]].map(([y, d, s, dur]) => <Cloud key={y} className="hint-fx-cloud absolute left-0 fill-white/25 text-transparent" style={{ top: `${y}%`, width: s, height: s, animationDelay: `${d}s`, animationDuration: `${dur}s` }} />)}</>
    if (fx === 'burglar' || fx === 'dealer') return (
        <span className="hint-fx-beam absolute -top-4 left-1/2 -ml-[130px] h-[130%] w-[260px]"
            style={{ background: `linear-gradient(to bottom, ${fx === 'burglar' ? 'rgba(255,244,190,0.38)' : 'rgba(255,200,110,0.32)'}, transparent 90%)`, clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)' }} />
    )
    if (fx === 'used') return (
        <>
            <Moon className="absolute left-[10%] top-[28%] h-9 w-9 fill-[#FFE9A8] text-[#FFE9A8]" />
            {SPOTS.slice(1).map(([x, y, d, s]) => <Sparkle key={x} className="hint-fx-twinkle absolute fill-white text-white" style={at(x, y, d, { width: s * 0.6, height: s * 0.6 })} />)}
            {[0, 0.9, 1.8].map((d, i) => <span key={d} className="hint-fx-zzz absolute font-black text-[#B9C4FF]" style={{ left: '70%', top: '52%', fontSize: 16 + i * 5, animationDelay: `${d}s` }}>z</span>)}
        </>
    )
    if (fx === 'hungry') return <>{SPOTS.slice(0, 4).map(([x, y, d, s]) => <Fish key={x} className="hint-fx-float absolute text-[#FFC48A]/70" style={at(x, y, d, { width: s + 10, height: s + 10 })} />)}</>
    return <>{SPOTS.map(([x, y, d, s]) => <Sparkle key={x} className="hint-fx-twinkle absolute fill-white/80 text-white/80" style={at(x, y, d, { width: s * 0.8, height: s * 0.8 })} />)}</>
}

/** header — строка поверх сцены; compact — низкая сцена, когда ниже уже открыт текст подсказки. */
export function CatHintStage({ fx, src, compact, dimmed, header }: { fx: string; src: string; compact?: boolean; dimmed?: boolean; header: ReactNode }) {
    const bob = fx === 'pilot' || fx === 'captain'
    return (
        <div className={cn('relative shrink-0 overflow-hidden', compact ? 'h-44' : 'h-72')}
            style={{ background: `radial-gradient(120% 90% at 50% 68%, ${GLOW[fx] ?? GLOW.sit} 0%, #151F24 78%)` }}>
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">{!dimmed && <Effect fx={fx} />}</div>
            <span aria-hidden className="absolute bottom-2 left-1/2 h-4 w-52 -translate-x-1/2 rounded-[50%]" style={{ background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)' }} />
            <motion.div initial={{ scale: 0.6, y: 24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.12 }}
                className={cn('absolute inset-x-2 bottom-3', compact ? 'top-12' : 'top-14')}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" draggable={false} className={cn('h-full w-full select-none object-contain object-bottom', bob && 'hint-fx-bob', dimmed && 'opacity-50 grayscale')} />
            </motion.div>
            <div className="absolute inset-x-0 top-0">{header}</div>
        </div>
    )
}
