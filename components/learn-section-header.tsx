// components/learn-section-header.tsx
//
// Экран раздела задачника (/learn?task=N, ЕГЭ Математика): «← Все задания», предмет этого задания и сколько задач решено.
// Тренажёры здесь не дублируем: они стоят первыми кружками дорожки (components/trainer-path-stops.tsx).

import Link from 'next/link'
import { ArrowLeft, ChevronRight, ListChecks, Star } from 'lucide-react'
import { OpenNavButton } from '@/components/open-nav-button'

export function LearnSectionHeader({ num, title, pic, tasks, trainers, fixed = false, accent, accentBottom }: {
    num: number; title: string; pic: string
    accent?: string // цвет раздела, тот же, что у кружков уроков и кнопки «Пройти»
    accentBottom?: string
    tasks?: { solved: number; target: number; full?: number }
    fixed?: boolean
    trainers: { title: string; percent: number; doneLessons: number; totalLessons: number }[]
}) {
    const solved = Math.min(tasks?.solved ?? 0, tasks?.target ?? 0)
    const tGold = trainers.filter((t) => t.percent >= 100).length
    const gold = fixed && tGold >= trainers.length && (tasks?.solved ?? 0) >= (tasks?.full ?? 0)
    return (
        <div>
            <Link href="/learn" className="inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#2A363C] bg-[#151F23] px-3 py-1.5 text-sm font-black text-[#C9D3D9] active:border-b-2">
                <ArrowLeft className="h-4 w-4" />Все задания
            </Link>
            {/* баннер раздела — как баннер темы в тренажёре: цветная плитка с тёмной нижней гранью, справа окошко с предметом */}
            <OpenNavButton className="mt-3 block overflow-hidden rounded-2xl border-b-[6px] px-4 pb-3.5 pt-4 text-white active:border-b-0"
                style={{ background: `linear-gradient(135deg, ${accent ?? '#1CB0F6'}, ${accentBottom ?? '#1899D6'})`, borderBottomColor: accentBottom ?? '#1899D6' }}>
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <h2 className="flex items-center gap-1 break-words text-xl font-bold leading-tight tracking-tight">{title}<ChevronRight className="h-5 w-5 shrink-0 opacity-80" /></h2>
                        <p className="mt-1 text-sm text-white/80">ЕГЭ {num}</p>
                    </div>
                    <span className="relative flex h-[84px] w-[132px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-black/30 ring-2 ring-white/15">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={pic} alt="" aria-hidden draggable={false} className="h-full w-full object-contain p-1.5" />
                    </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {/* до починки — сколько задач нужно, чтобы починить; после — путь к золоту (весь раздел + тренажёры на золото) */}
                    {!fixed && tasks && tasks.target > 0 && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-black/25 px-2 py-1 text-xs font-black"><ListChecks className="h-3.5 w-3.5" />Задачи {solved}/{tasks.target}</span>
                    )}
                    {fixed && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-black/30 px-2 py-1 text-xs font-black text-[#FFD84D]">
                            <Star className="h-3.5 w-3.5" fill={gold ? '#FFD84D' : 'none'} />
                            {gold ? 'Золото!' : `Золото: задачи ${Math.min(tasks?.solved ?? 0, tasks?.full ?? 0)}/${tasks?.full ?? 0}, тренажёры ${trainers.reduce((s, t) => s + t.doneLessons, 0)}/${trainers.reduce((s, t) => s + t.totalLessons, 0)}`}
                        </span>
                    )}
                </div>
            </OpenNavButton>
        </div>
    )
}

// Предмет ангара на светлом круге: картинки рисованы для светлого пола ангара, и на тёмной карточке тёмные вещи
// (провода, бочка) почти не видны. Круг — пыльно-бежевый, как пол ангара, с объёмной нижней гранью; под предметом
// своей тени нет — у картинок ангара тень уже нарисована.
export function ItemBadge({ pic, size = 72 }: { pic: string; size?: number }) {
    return (
        <span className="relative flex-shrink-0" style={{ width: size, height: size }}>
            <span className="absolute inset-x-0 bottom-0 top-[6px] rounded-full border-b-4"
                style={{ background: 'radial-gradient(circle at 50% 30%, #EFE4C8, #C9B98F 70%, #A8976C)', borderBottomColor: '#7A6A45', boxShadow: '0 6px 14px -6px #000c' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pic} alt="" aria-hidden draggable={false} className="relative h-full w-full object-contain p-1.5" />
        </span>
    )
}
