'use client'
// Тест: переливающийся тоггл «Темы | ЕГЭ». Темы — зелёные звёздочки взлетают, ЕГЭ — синие переливы и искры. Данные не нужны.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Dumbbell, Swords } from 'lucide-react'

const Star = ({ s, c }: { s: number; c: string }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><path d="M12 1 14.6 9.4 23 12 14.6 14.6 12 23 9.4 14.6 1 12 9.4 9.4Z" fill={c} /></svg>
)
const Diamond = ({ s, c }: { s: number; c: string }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><path d="M12 1 21 12 12 23 3 12Z" fill={c} /></svg>
)

type V = 1 | 2 | 3 | 4

const GREEN = { a: '#4E8F2A', b: '#8BD64F', c: '#D7FFA0', edge: '#3F7A22', glow: 'rgba(139,214,79,.55)', star: '#F4FFD0' }
const BLUE = { a: '#2F6FB5', b: '#5FB2FF', c: '#C6E8FF', edge: '#295E99', glow: 'rgba(95,178,255,.55)', star: '#E6F5FF' }

/** Содержимое ползунка: лента, блик и частицы. v — вариант оформления. */
function Fx({ byTopic, v }: { byTopic: boolean; v: V }) {
    const c = byTopic ? GREEN : BLUE
    const pos = [12, 28, 44, 60, 76, 90]
    return (
        <>
            <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[11px]">
                <span className="tg-flow absolute inset-y-0 left-0 block w-[200%]" style={{ background: `linear-gradient(110deg, ${c.a}, ${c.b}, ${c.c}, ${c.b}, ${c.a}, ${c.b}, ${c.c}, ${c.b}, ${c.a})` }} />
                <span className="tg-sweep absolute inset-y-0 left-0 block w-[30%]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.65), transparent)' }} />
                {v === 3 && <span className="absolute inset-0" style={{ background: 'radial-gradient(circle at 30% 0%, rgba(255,255,255,.35), transparent 55%)' }} />}
            </span>
            <span aria-hidden className="pointer-events-none absolute inset-0">
                {(v === 1 || v === 3 || v === 4) && pos.map((x, i) => (
                    <span key={i} className="tg-rise absolute bottom-1" style={{ left: `${x}%`, animationDelay: `${i * 0.37}s`, animationDuration: `${1.9 + (i % 3) * 0.4}s` }}>
                        {byTopic ? <Star s={i % 2 ? 9 : 12} c={c.star} /> : <Diamond s={i % 2 ? 7 : 9} c={c.star} />}
                    </span>
                ))}
                {v === 2 && pos.map((x, i) => (
                    <span key={i} className="tg-drift absolute bottom-1.5" style={{ left: `${x}%`, animationDelay: `${i * 0.4}s` }}>
                        <span className="block h-1.5 w-1.5 rounded-full" style={{ background: c.star, boxShadow: `0 0 6px 2px ${c.glow}` }} />
                    </span>
                ))}
            </span>
        </>
    )
}

function Toggle({ v }: { v: V }) {
    const [byTopic, setByTopic] = useState(false)
    const c = byTopic ? GREEN : BLUE
    const lab = (on: boolean, text: string, I: typeof Dumbbell) => (
        <button type="button" aria-pressed={on} onClick={() => setByTopic(text === 'Темы')} className="relative z-10 flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[15px] font-black transition-colors duration-200" style={{ color: on ? '#0F1A0B' : '#9AA7B0', textShadow: on ? '0 1px 0 rgba(255,255,255,.35)' : 'none' }}>
            <I className="h-4 w-4" strokeWidth={2.8} />{text}
        </button>
    )
    return (
        <div className="relative flex w-full max-w-[220px] rounded-2xl bg-[#0E1518] p-1" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>
            <motion.span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[11px] border-b-4"
                initial={false}
                animate={{ x: byTopic ? '0%' : '100%', scaleX: [1, 1.22, 1], scaleY: [1, 0.9, 1], borderBottomColor: c.edge }}
                transition={{ x: { type: 'spring', stiffness: 380, damping: 24, mass: 0.9 }, scaleX: { duration: 0.45 }, scaleY: { duration: 0.45 }, borderBottomColor: { duration: 0.3 } }}
                style={{ boxShadow: v === 4 ? `0 0 14px 2px ${c.glow}` : 'none' }}>
                <Fx byTopic={byTopic} v={v} />
            </motion.span>
            {lab(byTopic, 'Темы', Dumbbell)}
            {lab(!byTopic, 'ЕГЭ', Swords)}
        </div>
    )
}

const NAMES: Record<V, string> = {
    1: 'А. Лента переливается, бегут блики, звёздочки (синие — ромбики) взлетают вверх',
    2: 'Б. Лента и блик, вместо звёздочек светящиеся искры-точки плывут вверх по диагонали',
    3: 'В. Как А, плюс «стекло» сверху ползунка: выпуклая кнопка',
    4: 'Г. Как А, плюс свечение вокруг ползунка в цвет',
}

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-5">
                <h1 className="text-xl font-extrabold">Тоггл «Темы | ЕГЭ» с переливами</h1>
                <p className="text-sm text-[#9AA7B0]">Нажимайте: Темы зелёные со звёздочками, ЕГЭ синие с искрами. Движется только transform и opacity.</p>
                {([1, 2, 3, 4] as V[]).map((v) => (
                    <div key={v} className="space-y-2 rounded-2xl border-2 border-[#2A363C] bg-[#1B252A] p-3">
                        <p className="text-sm font-black text-[#F2C35B]">{NAMES[v]}</p>
                        <Toggle v={v} />
                    </div>
                ))}
            </div>
        </div>
    )
}
