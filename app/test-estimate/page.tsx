'use client'

// Тестовая страница: оформление «метода оценки» (границы слева и справа от числа) и баннера приёма.
// Выбранный вариант записывается в EST_VARIANT (lib/scene-lessons/numEstimate.tsx).
import { useState } from 'react'
import { EST_3DIGIT, EstFig, MethodBanner, type EstVariant } from '@/lib/scene-lessons/numEstimate'

const VARIANTS: { id: EstVariant; title: string; note: string }[] = [
    { id: 'blanks', title: 'A. Три черты у каждой границы', note: 'Все три числа трёхзначные: под каждым «?» три черты. Просто и читается' },
    { id: 'cells', title: 'B. Клетки цифр', note: 'Каждая цифра в своей пунктирной клетке: видно, сколько цифр ждём' },
    { id: 'clamp', title: 'C. Тиски', note: 'Две стенки съезжаются на число, границы над стенками со стрелками' },
    { id: 'scale', title: 'D. Шкала', note: 'Линия от нижней до верхней границы, число между метками' },
]

const Case = ({ v }: { v: (typeof VARIANTS)[number] }) => {
    const [stage, setStage] = useState(0)
    return (
        <section className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
            <div className="mb-1 text-lg font-black text-white">{v.title}</div>
            <div className="mb-4 text-sm text-[#9FB3BD]">{v.note}</div>
            <div className="mx-auto w-full max-w-[420px]"><EstFig key={v.id + stage} stage={stage} est={EST_3DIGIT} variant={v.id} /></div>
            <div className="mt-4 flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4].map((s) => (
                    <button key={s} type="button" onClick={() => setStage(s)}
                        className={`rounded-xl border-2 border-b-4 px-3 py-1.5 text-sm font-black text-white active:border-b-0 ${stage === s ? 'border-[#C385F7] bg-[#3A2A52]' : 'border-[#3A4F5A] bg-[#243239]'}`}>этап {s}</button>
                ))}
            </div>
        </section>
    )
}

export default function TestEstimatePage() {
    const [k, setK] = useState(0)
    return (
        <main className="mx-auto flex max-w-[480px] flex-col gap-6 bg-[#161F23] px-4 py-8">
            <h1 className="text-2xl font-black text-white">Метод оценки</h1>
            <section className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
                <div className="mb-3 text-lg font-black text-white">Баннер приёма</div>
                <MethodBanner key={k} />
                <button type="button" className="mt-3 rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-0" onClick={() => setK(k + 1)}>Повторить</button>
            </section>
            {VARIANTS.map((v) => <Case key={v.id} v={v} />)}
        </main>
    )
}
