'use client'

// Варианты, как отделить касательную от белой кривой (урок «Что такое производная»).
// Выбранный вариант задаётся константами TANGENT_STYLE и DIM_CURVE в lib/scene-lessons/derivativeMeaning.tsx.
import { TangentPreview, TANGENT_STYLE, type TangentStyle } from '@/lib/scene-lessons/derivativeMeaning'

const VARIANTS: [TangentStyle, string][] = [
    ['plain', '1. Как было: фиолетовая линия'],
    ['casing', '2. С тёмной каймой'],
    ['shadow', '3. С тенью'],
    ['dashed', '4. Пунктиром'],
    ['band', '5. Тонкая линия и полупрозрачная полоса'],
    ['thin', '6. Тонкая оранжевая'],
]

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-4">
            <div className="mx-auto flex max-w-[960px] flex-wrap justify-center gap-4">
                {VARIANTS.map(([v, title]) => (
                    <div key={v} className="w-full max-w-[360px] rounded-2xl border-2 p-3" style={{ borderColor: v === TANGENT_STYLE ? '#A1D151' : '#2A363D' }}>
                        <div className="mb-2 text-center font-black text-[#F2F7FB]">{title}{v === TANGENT_STYLE ? ' (сейчас в уроке)' : ''}</div>
                        <div className="flex justify-center"><TangentPreview variant={v} /></div>
                    </div>
                ))}
            </div>
        </div>
    )
}
