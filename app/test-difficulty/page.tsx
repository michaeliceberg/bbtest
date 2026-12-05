'use client'

// Тест вариантов компонента «Сложность» (components/difficulty-badge.tsx):
// каждый вариант на всех трёх уровнях + как он смотрится рядом с плашкой этапа.

import { useState } from 'react'
import { DifficultyBadge, TrialDifficulty, type DifficultyVariant } from '@/components/difficulty-badge'

const VARIANTS: { id: DifficultyVariant; title: string }[] = [
    { id: 'squares', title: '1. Квадратики' },
    { id: 'skulls', title: '2. Черепки' },
    { id: 'flames', title: '3. Огоньки' },
    { id: 'meter', title: '4. Спидометр' },
    { id: 'bars', title: '5. Столбики «сигнала» (стоят в уроках)' },
    { id: 'pill', title: '6. Компактная таблетка: слово + черепки' },
]

const Cube = () => (
    <svg viewBox="0 0 200 160" className="w-full max-w-[260px] mx-auto" fill="none" stroke="#7A8A93" strokeWidth={2.5}>
        <path d="M30 50H130V145H30ZM30 50L75 18H175L130 50M175 18V113L130 145" />
        <path d="M30 145L75 113H175M75 113V18" strokeDasharray="6 6" />
        <path d="M30 50L175 113" stroke="#C385F7" strokeWidth={4} />
    </svg>
)

// Как это выглядит в уроке: появление задания и смена на следующее (уровни растут 1 → 2 → 3)
const LessonDemo = () => {
    const [n, setN] = useState(1)
    const [run, setRun] = useState(0)
    const counter = <div className="text-sm font-bold text-[#9AA7B0] tabular-nums">{n} из 3</div>
    return (
        <div className="w-full max-w-md flex flex-col gap-4">
            <p className="text-[#F2F7FB] font-black">В уроке: появление и смена задания</p>
            <div className="rounded-xl border border-[#2A363D] p-2 flex flex-col gap-5 overflow-hidden">
                <TrialDifficulty key={`f-${run}`} n={n} total={3} figure={<Cube />}>{counter}</TrialDifficulty>
                <TrialDifficulty key={`c-${run}`} n={n} total={3}>{counter}</TrialDifficulty>
            </div>
            <div className="flex gap-2">
                <button className="flex-1 rounded-xl py-3 font-black text-sm bg-[#78C93C] text-[#1B2A10]" onClick={() => setN((x) => (x % 3) + 1)}>Следующее задание</button>
                <button className="rounded-xl px-4 py-3 font-black text-sm bg-[#34424A] text-[#F2F7FB]" onClick={() => { setN(1); setRun((r) => r + 1) }}>Сначала</button>
            </div>
        </div>
    )
}

export default function TestDifficultyPage() {
    const [nonce, setNonce] = useState(0)
    return (
        <div className="min-h-screen bg-[#131D22] px-4 py-6 flex flex-col items-center gap-8">
            <button className="rounded-xl px-5 py-3 font-black uppercase text-sm bg-[#78C93C] text-[#1B2A10]" onClick={() => setNonce((n) => n + 1)}>
                Проиграть заново
            </button>
            <LessonDemo />
            {VARIANTS.map((v) => (
                <div key={`${v.id}-${nonce}`} className="w-full max-w-md flex flex-col gap-3">
                    <p className="text-[#F2F7FB] font-black">{v.title}</p>
                    <div className="flex items-end justify-around gap-2">
                        {([1, 2, 3] as const).map((l) => <DifficultyBadge key={l} level={l} variant={v.id} />)}
                    </div>
                    {/* Как стоит в уроке: плашка этапа по центру, сложность справа. */}
                    <div className="w-full grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl border border-[#2A363D] p-2">
                        <span />
                        <span className="px-3 py-1 rounded-full text-sm font-black bg-[#53ADEF26] text-[#53ADEF]">Этап 1: правая часть</span>
                        <span className="justify-self-end"><DifficultyBadge level={2} variant={v.id} /></span>
                    </div>
                </div>
            ))}
        </div>
    )
}
