'use client'

// Меню тренажёра без входа в аккаунт: тот же компонент, что в тренажёре (components/ege-trail-menu.tsx),
// пройденные уроки придуманы, чтобы видеть медали.

import { useState } from 'react'
import { EgeTrailMenu, MenuModeToggle, type ToggleStyle, type TrailTopic } from '@/components/ege-trail-menu'

export type NavUnit = { id: number; title: string; lessons: { id: number; title: string }[] }
export type NavTask = { num: number; title: string; part: number; units: NavUnit[] }

const SHARE = [0.6, 0, 1, 1, 0.67, 0.3, 0.15, 0.6, 0.25, 0, 0.5, 0.4, 0.1, 0.55]

const toTopics = (tasks: NavTask[]): TrailTopic[] => {
    const map = new Map<number, TrailTopic>()
    for (const task of tasks) for (const u of task.units) {
        const old = map.get(u.id)
        if (old) { old.egeTasks!.push(task.num); continue }
        const passed = Math.round(u.lessons.length * (SHARE[task.num - 1] ?? 0))
        map.set(u.id, { id: u.id, title: u.title, percentage: 0, egeTasks: [task.num], stages: u.lessons.map((l, i) => ({ ...l, percentage: i < passed ? 100 : 0 })) })
    }
    return Array.from(map.values())
}

const TopicList = ({ topics }: { topics: TrailTopic[] }) => (
    <div className="flex flex-col gap-2">
        {topics.map((t) => (
            <div key={t.id} className="rounded-2xl border-2 border-[#2A363C] px-3 py-2.5">
                <div className="text-[15px] font-extrabold text-white">{t.title}</div>
                <div className="text-[12px] font-bold text-[#7E8F99]">{t.stages?.filter((l) => l.percentage === 100).length ?? 0} из {t.stages?.length ?? 0} уроков</div>
            </div>
        ))}
    </div>
)

export const Variants = ({ tasks }: { tasks: NavTask[] }) => {
    const [went, setWent] = useState('')
    const [byTopic, setByTopic] = useState(false)
    const [st, setSt] = useState<ToggleStyle>('slide')
    const topics = toTopics(tasks)
    return (
        <div className="flex h-[100dvh] flex-col bg-[#0B1114]">
            <div className="h-7 shrink-0 text-center text-[12px] font-bold leading-7 text-[#7E8F99]">{went ? `Переход на карту: ${went}` : 'Проба меню тренажёра'}</div>
            <div className="flex shrink-0 justify-center gap-2 pb-2">
                {([['pill', 'Плашка'], ['slide', 'Подложка'], ['arrows', 'Стрелки']] as const).map(([k, l]) => (
                    <button key={k} type="button" onClick={() => setSt(k)} className={`rounded-full px-3 py-1 text-[12px] font-bold ${st === k ? 'bg-white text-[#151F23]' : 'bg-[#1E2A30] text-[#9AA7B0]'}`}>{l}</button>
                ))}
            </div>
            <aside className="flex min-h-0 w-[320px] max-w-[88vw] flex-1 flex-col border-r-2 border-[#2A363C] bg-[#151F23] pt-3 sm:mx-auto sm:border-x-2">
                <EgeTrailMenu modeToggle={<MenuModeToggle styleName={st} byTopic={byTopic} onChange={setByTopic} />} topics={topics} listOverride={byTopic ? <TopicList topics={topics} /> : undefined} onGo={(id) => setWent(topics.find((t) => t.id === id)?.title ?? '')} />
            </aside>
        </div>
    )
}
