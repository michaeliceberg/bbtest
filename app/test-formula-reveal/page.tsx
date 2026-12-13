'use client'

// Шаблон «появления формулы» (components/geometry/formula-reveal.tsx): три варианта появления на примере МДК
// и сравнение своей буквы «ню» с V.

import { useState } from 'react'
import { FormulaReveal, Nu, type FormulaToken, type RevealStyle } from '@/components/geometry/formula-reveal'
import { C, GasPicture, Letter, Tank } from '@/lib/scene-lessons/gasMKTArt'
import { cn } from '@/lib/utils'
import 'katex/dist/katex.min.css'

const TOKENS: FormulaToken[] = [
    { id: 'P', node: <Letter s="P" />, tag: 'давл.', color: C.P },
    { id: 'V', node: <Letter s="V" />, tag: 'объём', color: C.V },
    { id: 'eq', node: '=' },
    { id: 'nu', node: <Letter s="nu" /> },
    { id: 'R', node: <Letter s="R" /> },
    { id: 'T', node: <Letter s="T" />, tag: 'темп.', color: C.T },
]
const STYLES: [RevealStyle, string][] = [['bounce', 'Падают'], ['fly', 'Из картинки'], ['stamp', 'Штамп']]

export default function Page() {
    const [style, setStyle] = useState<RevealStyle>('bounce')
    const [run, setRun] = useState(0)
    return (
        <div className="min-h-screen bg-[#161F23] p-4">
            <div className="mx-auto flex w-full max-w-md flex-col gap-4">
                <div className="grid grid-cols-3 gap-2">
                    {STYLES.map(([s, label]) => (
                        <button key={s} type="button" onClick={() => { setStyle(s); setRun((r) => r + 1) }}
                            className={cn('min-h-[52px] rounded-xl border-2 border-b-4 active:border-b-2 text-sm font-black text-[#F2F7FB]', s === style ? 'border-[#A1D151]' : 'border-[#3A464E]')}>
                            {label}
                        </button>
                    ))}
                </div>
                <FormulaReveal key={run} name="Уравнение МДК" sub="Менделеева-Клапейрона" picture={<GasPicture />} tokens={TOKENS} variant={style} />
                <div className="flex items-center justify-center gap-6 text-5xl font-black text-[#F2F7FB]">
                    <Nu size="1.1em" /><span className="text-base text-[#9AA7B0]">ню, не</span><Letter s="V" />
                </div>
                <Tank stage={3} />
            </div>
        </div>
    )
}
