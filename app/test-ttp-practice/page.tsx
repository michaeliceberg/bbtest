'use client'

// Практика урока ТТП (497): «Покрути линию», «Охота на ⟂ стрелы», квиз. Без входа в аккаунт.
import { useState } from 'react'
import { TtpPracticePreview, type TtpPreviewPart } from '@/app/t-lesson/[t_lessonId]/type-ttpwalk'

export default function Page() {
    const [part, setPart] = useState<TtpPreviewPart>('scenes')
    const [nonce, setNonce] = useState(0)
    const btn = (on: boolean) => `rounded-lg border-2 px-3 py-1 font-bold text-[#F2F7FB] ${on ? 'border-[#F2F7FB] bg-[#2B3840]' : 'border-[#3A464E]'}`
    return (
        <div className="min-h-screen bg-[#161F23] p-3 flex flex-col gap-3 max-w-md mx-auto">
            <div className="flex flex-wrap gap-2">
                {(['scenes', 'quiz', 'all', 'static', 'cube', 'cube-quiz', 'cube-static', 'walls'] as const).map((p) => (
                    <button key={p} type="button" className={btn(part === p)} onClick={() => { setPart(p); setNonce((n) => n + 1) }}>{p}</button>
                ))}
            </div>
            <TtpPracticePreview key={`${part}-${nonce}`} part={part} />
        </div>
    )
}
