'use client'

// Картинки для ЕГЭ №4 и №5 (вероятность): группы-коробки, «человечки»-точки, полоса долей, монеты и кости,
// числовая прямая, круги Эйлера и дерево исходов. Всё в пикселях экрана телефона.

import { motion } from 'framer-motion'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

export const P = { blue: GGEGE_PALETTE.blue.button, teal: GGEGE_PALETTE.teal.button, purple: GGEGE_PALETTE.purple.button, orange: GGEGE_PALETTE.orange.button, green: GGEGE_PALETTE.green.button, grey: '#5B6B73' }
const INK = '#F2F7FB'
const pop = { type: 'spring', stiffness: 380, damping: 14 } as const

// коробки с подписью и числом: аудитории, страны, команды, мишени
export const Boxes = ({ items }: { items: { name: string; n: string; c?: string; dim?: boolean }[] }) => (
    <div className="grid w-full max-w-[340px] gap-1.5" style={{ gridTemplateColumns: `repeat(${items.length > 4 ? 3 : items.length === 4 ? 2 : items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: it.dim ? 0.35 : 1, scale: 1 }} transition={{ ...pop, delay: i * 0.12 }}
                className="flex min-h-[64px] flex-col items-center justify-center rounded-xl border-2 px-1 py-1" style={{ borderColor: it.c ?? P.grey, background: '#1B262C' }}>
                <span className="text-center text-[15px] font-black uppercase leading-tight text-[#8A99A3]">{it.name}</span>
                <span className="text-2xl font-black" style={{ color: it.c ?? INK }}>{it.n}</span>
            </motion.div>
        ))}
    </div>
)

// каждая точка — один человек или предмет; группы идут подряд своим цветом
export const Dots = ({ groups, cols = 10 }: { groups: { n: number; c: string; name?: string }[]; cols?: number }) => {
    const all = groups.flatMap((g) => Array.from({ length: g.n }, () => g.c))
    const size = Math.min(22, Math.floor(300 / cols) - 4)
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }}>
                {all.map((c, i) => <motion.span key={i} className="rounded-full" style={{ width: size, height: size, background: c }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...pop, delay: i * 0.012 }} />)}
            </div>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
                {groups.map((g, i) => g.name && <span key={i} className="flex items-center gap-1.5 text-lg font-black text-[#F2F7FB]"><span className="inline-block h-3 w-3 rounded-full" style={{ background: g.c }} />{g.name}</span>)}
            </div>
        </div>
    )
}

// вся вероятность — полоса длиной 1
export const Bar = ({ parts, total = '1' }: { parts: { w: number; top: string; name: string; c: string }[]; total?: string }) => (
    <div className="w-full max-w-[330px] flex flex-col items-center gap-1">
        <div className="flex w-full items-end gap-[3px]">
            {parts.map((p, i) => (
                <motion.div key={i} className="flex flex-col items-center" style={{ flex: p.w }} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pop, delay: i * 0.25 }}>
                    <span className="text-xl font-black" style={{ color: p.c }}>{p.top}</span>
                    <span className="h-7 w-full rounded-md" style={{ background: p.c }} />
                    <span className="mt-1 text-center text-base font-black leading-tight text-[#B9C7CF]">{p.name}</span>
                </motion.div>
            ))}
        </div>
        <div className="w-full border-t-2 border-dashed border-[#5B6B73] pt-1 text-center text-sm font-black text-[#8A99A3]">всё вместе {total}</div>
    </div>
)

export const Coin = ({ s, size = 30 }: { s: 'О' | 'Р'; size?: number }) => (
    <span className="inline-flex items-center justify-center rounded-full font-black" style={{ width: size, height: size, fontSize: size * 0.5, background: s === 'О' ? '#E8B23C' : '#C9D3D9', color: s === 'О' ? '#5A3D06' : '#2C3A41' }}>{s}</span>
)
export const Coins = ({ s, size = 26 }: { s: string; size?: number }) => <span className="inline-flex gap-1">{[...s].map((c, i) => <Coin key={i} s={c as 'О' | 'Р'} size={size} />)}</span>

// кость: точки на грани 1…6
const PIPS: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] }
export const Die = ({ n, size = 44, off }: { n: number; size?: number; off?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 30 30" style={{ opacity: off ? 0.25 : 1 }}>
        <rect x={1} y={1} width={28} height={28} rx={6} fill="#F2F7FB" />
        {PIPS[n].map(([x, y], i) => <circle key={i} cx={8 + x * 7} cy={8 + y * 7} r={2.6} fill="#1B262C" />)}
    </svg>
)

// числовая прямая с дугами: from/to — в долях длины
export const Line = ({ marks, arcs }: { marks: { at: number; t: string }[]; arcs: { from: number; to: number; t: string; c: string; h: number; below?: boolean }[] }) => {
    const x = (p: number) => 16 + p * 308
    return (
        <svg viewBox="0 0 340 190" className="w-full max-w-[340px] select-none">
            <line x1={6} y1={105} x2={334} y2={105} stroke="#7C8D96" strokeWidth={3} strokeLinecap="round" />
            <path d="M 326 100 L 336 105 L 326 110" fill="none" stroke="#7C8D96" strokeWidth={3} />
            {arcs.map((a, i) => {
                const dir = a.below ? 1 : -1, mid = (x(a.from) + x(a.to)) / 2
                return <g key={i}>
                    <motion.path d={`M ${x(a.from)} 105 Q ${mid} ${105 + dir * a.h * 2} ${x(a.to)} 105`} fill="none" stroke={a.c} strokeWidth={4} strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.8, delay: i * 0.6 }} />
                    <text x={mid} y={105 + dir * a.h + dir * 14} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={900} fill={a.c}>{a.t}</text>
                </g>
            })}
            {marks.map((m) => <g key={m.t}>
                <circle cx={x(m.at)} cy={105} r={6} fill={INK} />
                <text x={x(m.at)} y={124} textAnchor="middle" fontSize={16} fontWeight={900} fill={INK} stroke="#161F23" strokeWidth={4} paintOrder="stroke">{m.t}</text>
            </g>)}
        </svg>
    )
}

// два круга Эйлера: что стоит в каждой области
export const Venn = ({ left = '', mid = '', right = '', out = '' }: { left?: string; mid?: string; right?: string; out?: string }) => {
    const txt = (x: number, y: number, t: string, c: string) => t && <motion.text key={t + x} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={900} fill={c} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{t}</motion.text>
    return (
        <svg viewBox="0 0 340 210" className="w-full max-w-[340px] select-none">
            <rect x={4} y={4} width={332} height={202} rx={14} fill="none" stroke="#3A464E" strokeWidth={2} />
            <circle cx={130} cy={100} r={78} fill={P.blue} opacity={0.25} stroke={P.blue} strokeWidth={3} />
            <circle cx={210} cy={100} r={78} fill={P.orange} opacity={0.25} stroke={P.orange} strokeWidth={3} />
            <text x={84} y={24} textAnchor="middle" fontSize={16} fontWeight={900} fill={P.blue}>кончился в 1-м</text>
            <text x={258} y={24} textAnchor="middle" fontSize={16} fontWeight={900} fill={P.orange}>кончился во 2-м</text>
            {txt(90, 100, left, INK)}
            {txt(170, 100, mid, INK)}
            {txt(250, 100, right, INK)}
            {txt(170, 192, out && `не кончился нигде: ${out}`, P.green)}
        </svg>
    )
}

// дерево в два уровня: сначала какая батарейка, потом что решила система
export const Tree = ({ a = '', b = '', c = '', d = '', hot }: { a?: string; b?: string; c?: string; d?: string; hot?: boolean }) => {
    const edge = (x1: number, y1: number, x2: number, y2: number, t: string | null, col: string) => (
        <g>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={3} strokeLinecap="round" />
            {t !== null && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={900} fill={INK} stroke="#161F23" strokeWidth={6} paintOrder="stroke">{t || '?'}</text>}
        </g>
    )
    const node = (x: number, y: number, t: string, col: string, dim?: boolean, w = 78) => (
        <g opacity={dim ? 0.3 : 1}>
            <rect x={x - w / 2} y={y - 17} width={w} height={34} rx={8} fill="#1B262C" stroke={col} strokeWidth={2.5} />
            <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={900} fill={INK}>{t}</text>
        </g>
    )
    return (
        <svg viewBox="0 0 340 220" className="w-full max-w-[340px] select-none">
            {edge(170, 24, 90, 108, a, P.orange)}{edge(170, 24, 250, 108, b, P.blue)}
            {edge(90, 108, 46, 194, c, P.orange)}{edge(90, 108, 128, 194, null, '#3A464E')}
            {edge(250, 108, 212, 194, d, P.blue)}{edge(250, 108, 294, 194, null, '#3A464E')}
            {node(170, 22, 'батарейка', P.grey, false, 100)}
            {node(90, 108, 'неисправна', P.orange, false, 112)}{node(250, 108, 'исправна', P.blue, false, 112)}
            {node(46, 196, 'брак', P.purple)}{node(128, 196, 'прошла', P.grey, hot)}
            {node(212, 196, 'брак', P.purple)}{node(294, 196, 'прошла', P.grey, hot)}
        </svg>
    )
}
