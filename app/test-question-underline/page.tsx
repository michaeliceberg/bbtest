'use client'

// Как выделяем вопрос пункта а) в условии: при первом прочтении показан только он, остальные пункты потом.
// Выделение лёгкое, чтобы не спорить с маркером ключевых кусков (жёлтый) и не мешать читать.

import type { CSSProperties } from 'react'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const BLUE = GGEGE_PALETTE.blue.button
const BLUE_SOFT = `${BLUE}2E`
const COND = 'На доске написано некоторое количество двузначных натуральных чисел, среди которых могут быть одинаковые. С каждым из этих чисел проделывают одну из двух операций: либо увеличивают цифру десятков на 2 и уменьшают цифру единиц на 5, либо уменьшают цифру десятков на 2 и увеличивают цифру единиц на 2. Все числа, получившиеся в результате, оказались двузначными натуральными.'
const Q = 'Может ли сумма исходных чисел оказаться на 128 меньше суммы получившихся чисел?'

const inline = (extra: CSSProperties): CSSProperties => ({ WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone', ...extra })

const VARIANTS: { id: string; name: string; hint: string; style: CSSProperties; block?: boolean }[] = [
    { id: '1', name: '1. Тонкая линия', hint: 'сплошная синяя 2 px под текстом', style: inline({ textDecoration: 'underline', textDecorationColor: BLUE, textDecorationThickness: 2, textUnderlineOffset: 5 }) },
    { id: '2', name: '2. Волнистая линия', hint: 'тонкая синяя волна', style: inline({ textDecoration: 'underline wavy', textDecorationColor: BLUE, textDecorationThickness: 1.5, textUnderlineOffset: 5 }) },
    { id: '3', name: '3. Пунктир', hint: 'синий пунктир под текстом', style: inline({ textDecoration: 'underline dashed', textDecorationColor: BLUE, textDecorationThickness: 2, textUnderlineOffset: 5 }) },
    { id: '4', name: '4. Полоса слева', hint: 'синяя вертикальная черта, как цитата', style: { borderLeft: `4px solid ${BLUE}`, paddingLeft: 10 }, block: true },
    { id: '5', name: '5. Лёгкая подсветка', hint: 'бледно-синий фон, без линии', style: inline({ background: BLUE_SOFT, borderRadius: 4, padding: '1px 3px' }) },
    { id: '6', name: '6. Подсветка и линия', hint: 'бледно-синий фон + тонкая линия снизу', style: inline({ background: BLUE_SOFT, borderRadius: 4, padding: '1px 3px', boxShadow: `inset 0 -2px 0 ${BLUE}` }) },
    { id: '7', name: '7. Нижняя полоса фона', hint: 'как жирная подводка, но бледная: 35% высоты', style: inline({ background: `linear-gradient(transparent 62%, ${BLUE}55 62%)` }) },
    { id: '8', name: '8. Синий текст', hint: 'без линий, сам вопрос синий', style: { color: BLUE, fontWeight: 800 } },
    { id: '9', name: '9. Рамка-плашка', hint: 'вопрос в блоке с тонкой синей рамкой', style: { border: `2px solid ${BLUE}66`, borderRadius: 12, padding: '6px 10px', background: BLUE_SOFT }, block: true },
    { id: '10', name: '10. Двойная линия', hint: 'две тонкие синие линии под строкой', style: inline({ textDecoration: 'underline double', textDecorationColor: BLUE, textDecorationThickness: 1.5, textUnderlineOffset: 5 }) },
]

export default function Page() {
    return (
        <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#0F171A] px-3 pb-24 pt-4 text-[#F2F7FB]">
            <h1 className="text-2xl font-extrabold">Подчёркивание вопроса а)</h1>
            <p className="mt-1 text-base text-[#8A97A0]">При первом прочтении в условии только пункт а). Выбери, как его слегка выделяем.</p>
            <div className="mt-4 space-y-5">
                {VARIANTS.map((v) => (
                    <div key={v.id}>
                        <div className="mb-1 text-lg font-extrabold">{v.name}</div>
                        <div className="mb-2 text-sm text-[#8A97A0]">{v.hint}</div>
                        <div className="rounded-2xl border-2 border-[#2B3A42] bg-[#161F23] p-4 text-xl leading-[1.5]">
                            <span>{COND}</span>
                            {v.block ? (
                                <div className="mt-2"><div style={v.style}><span className="font-bold">а) </span>{Q}</div></div>
                            ) : (
                                <div className="mt-2"><span className="font-bold">а) </span><span style={v.style}>{Q}</span></div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
