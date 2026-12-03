'use client'

// Превью «Приёма на должность дворника» без аккаунта: ничего не сохраняет.
import { useState } from 'react'
import { JanitorHire } from '@/components/janitor-hire'

export default function Page() {
    const [n, setN] = useState(0)
    return (
        <div className="min-h-screen bg-[#161F23] p-4">
            <button type="button" onClick={() => setN((x) => x + 1)} className="rounded-lg border-2 border-[#3A464E] px-3 py-2 font-bold text-[#F2F7FB]">Показать снова</button>
            <JanitorHire key={n} preview />
        </div>
    )
}
