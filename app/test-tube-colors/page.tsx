'use client'

// Тестовая страница: пологая труба урока «Электрический ток» в разных цветах. Заряды и Δq всегда одного цвета.
import { useState } from 'react'
import { TubeFlat, type TubeColors } from '@/lib/scene-lessons/currentTube'
import { Frac, L, Sym } from '@/lib/scene-lessons/capacitorArt'
import { GGEGE_PALETTE as P } from '@/src/constants/lessonButtonColors'

const SKY = '#7DD3FC', YELLOW = '#F2C35B'
const VARIANTS: { id: string; title: string; colors: TubeColors }[] = [
    { id: 'A', title: 'Голубые заряды', colors: { q: SKY, t: P.purple.button, i: YELLOW } },
    { id: 'B', title: 'Зелёные заряды', colors: { q: P.green.button, t: P.blue.button, i: YELLOW } },
    { id: 'C', title: 'Фиолетовые заряды', colors: { q: P.purple.button, t: P.blue.button, i: YELLOW } },
    { id: 'D', title: 'Бирюзовые заряды', colors: { q: P.teal.button, t: P.purple.button, i: P.orange.button } },
    { id: 'E', title: 'Оранжевые заряды', colors: { q: P.orange.button, t: P.blue.button, i: P.purple.button } },
]

const Case = ({ v }: { v: (typeof VARIANTS)[number] }) => {
    const [moved, setMoved] = useState(false)
    const c = v.colors
    return (
        <section className="rounded-2xl border border-[#2C3B44] bg-[#161F23] px-2 py-4">
            <div className="mb-2 px-2 text-xl font-black text-white">{v.id}. {v.title}</div>
            <div className="flex flex-col items-center gap-3">
                <TubeFlat colors={c} charges dq dt={moved} moving={moved} arrow={moved} current={moved} />
                <div className="flex items-center justify-center gap-3">
                    <L c={c.i}>I</L>
                    <Sym>=</Sym>
                    <Frac bar num={<L c={c.q}>Δq</L>} den={<L c={c.t}>Δt</L>} />
                </div>
                <button type="button" onClick={() => setMoved(!moved)}
                    className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-5 py-2 text-base font-black text-white active:border-b-0">
                    {moved ? 'Вернуть заряды' : 'Пустить заряды'}
                </button>
            </div>
        </section>
    )
}

export default function TestTubeColors() {
    return (
        <main className="min-h-screen bg-[#10181C] p-3">
            <div className="mx-auto flex w-full max-w-[460px] flex-col gap-4">
                {VARIANTS.map((v) => <Case key={v.id} v={v} />)}
            </div>
        </main>
    )
}
