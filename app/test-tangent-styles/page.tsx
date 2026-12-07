'use client'

// Варианты касательной и угла наклона (урок «Что такое производная»).
// Выбранные задаются константами TANGENT_STYLE, ANGLE_STYLE и DIM_CURVE в components/geometry/plot-kit.tsx.
import { ANGLE_STYLE, TANGENT_STYLE, type AngleStyle, type TangentStyle } from '@/components/geometry/plot-kit'
import { TangentPreview } from '@/lib/scene-lessons/derivativeMeaning'

const ANGLES: [AngleStyle, string][] = [
    ['clean', 'Ж. Заливка и буква с каймой'],
    ['plain', 'А. Как было: дуга и буква'],
    ['sticker', 'Б. Буква-стикер'],
    ['fill', 'В. Бледная заливка и стикер'],
    ['hatch', 'Г. Штриховка и стикер'],
    ['casing', 'Д. Кайма у дуги и буквы'],
    ['outline', 'Е. Кайма только у буквы'],
]
const TANGENTS: [TangentStyle, string][] = [
    ['plain', '1. Как было: фиолетовая линия'],
    ['casing', '2. С тёмной каймой'],
    ['shadow', '3. С тенью'],
    ['dashed', '4. Пунктиром'],
    ['band', '5. Тонкая линия и полупрозрачная полоса'],
    ['thin', '6. Тонкая оранжевая'],
]

const Card = ({ title, current, children }: { title: string; current: boolean; children: React.ReactNode }) => (
    <div className="w-full max-w-[360px] rounded-2xl border-2 p-3" style={{ borderColor: current ? '#A1D151' : '#2A363D' }}>
        <div className="mb-2 text-center font-black text-[#F2F7FB]">{title}{current ? ' (сейчас в уроке)' : ''}</div>
        <div className="flex justify-center">{children}</div>
    </div>
)

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-4">
            <div className="mx-auto flex max-w-[960px] flex-wrap justify-center gap-4">
                <h2 className="w-full text-center text-2xl font-black text-[#F2F7FB]">Угол наклона</h2>
                {ANGLES.map(([v, title]) => <Card key={v} title={title} current={v === ANGLE_STYLE}><TangentPreview angle={v} /></Card>)}
                <h2 className="w-full pt-4 text-center text-2xl font-black text-[#F2F7FB]">Касательная</h2>
                {TANGENTS.map(([v, title]) => <Card key={v} title={title} current={v === TANGENT_STYLE}><TangentPreview variant={v} /></Card>)}
            </div>
        </div>
    )
}
