'use client'

// Примерка: где стоит «Сложность» относительно счётчика, рисунка и условия. Выбранный вариант ставится
// в DEFAULT_LAYOUT (components/difficulty-badge.tsx) — и меняется сразу во всех разборах.

import { useState } from 'react'
import { TrialDifficulty, type DifficultyLayout } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { CubeTtp } from '@/app/t-lesson/[t_lessonId]/type-ttpwalk'
import { cn } from '@/lib/utils'

const LAYOUTS: { id: DifficultyLayout; name: string; hint: string }[] = [
    { id: 'top', name: '1. Вверху справа', hint: 'Так было раньше' },
    { id: 'center', name: '2. По центру рисунка', hint: 'Счётчик над рисунком, сложность опущена к его середине' },
    { id: 'overlay', name: '3. По центру, счётчик на рисунке', hint: 'Стоит в уроках на кубах: счётчик занимает пустой верх рисунка' },
    { id: 'header', name: '4. Одной строкой сверху', hint: 'Счётчик и сложность в ряд, рисунок крупнее и во всю ширину' },
]
const ARROW = { foot: 'c', top: 'a1' } as const
const btn = 'h-12 rounded-2xl border-b-4 font-black active:translate-y-[4px] active:border-b-0'

export default function TestDifficultyLayoutPage() {
    const [layout, setLayout] = useState<DifficultyLayout>('overlay')
    const [n, setN] = useState(1)
    const [run, setRun] = useState(0)
    const current = LAYOUTS.find((l) => l.id === layout)!
    return (
        <div className="min-h-screen overflow-x-hidden bg-[#161F23] px-4 pb-44 pt-3 text-[#F2F7FB]">
            <div className="mx-auto flex max-w-xl flex-col gap-3">
                <div>
                    <h1 className="text-base font-black">{current.name}</h1>
                    <p className="text-xs font-bold text-[#72838D]">{current.hint}</p>
                </div>
                <div key={`${layout}-${run}`} className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-[#34424A] py-3">
                    <TrialDifficulty n={n} total={3} layout={layout} figure={<CubeTtp key={n} arrow={ARROW} topGlow corners={(['a', 'b', 'd'] as const).map((k) => ({ k, state: 'idle' as const }))} still />}>
                        <TrialCounter n={n} total={3} />
                    </TrialDifficulty>
                    <p className="text-center text-lg font-bold">
                        Куда падает <span className="rounded-[4px] border border-[#5C6B73] bg-[#0B1013] px-1 font-black text-white">тень</span> от <span className="rounded-[3px] bg-[#C385F7] px-[3px] font-black text-[#10181C]">верхнего конца</span> наклонной?
                    </p>
                </div>
            </div>
            <div className="fixed inset-x-0 bottom-0 border-t-2 border-[#34424A] bg-[#161F23] px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
                <div className="mx-auto flex max-w-xl flex-col gap-2">
                    <div className="grid grid-cols-4 gap-2">
                        {LAYOUTS.map((l, i) => (
                            <button key={l.id} type="button" onClick={() => { setLayout(l.id); setRun((r) => r + 1) }}
                                className={cn(btn, layout === l.id ? 'border-[#8A55BD] bg-[#C385F7] text-[#10181C]' : 'border-[#141C20] bg-[#34424A]')}>{i + 1}</button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setRun((r) => r + 1)} className={cn(btn, 'w-32 border-[#141C20] bg-[#34424A]')}>Заново</button>
                        <button type="button" onClick={() => setN((x) => (x % 3) + 1)} className={cn(btn, 'flex-1 border-[#6E9A2E] bg-[#A1D151] text-[#10181C]')}>Следующее задание</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
