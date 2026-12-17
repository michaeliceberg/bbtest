'use client'

// Меню тренажёра без входа в аккаунт: тот же компонент, что в тренажёре (components/ege-trail-menu.tsx),
// пройденные уроки придуманы, чтобы видеть медали.

import { useState } from 'react'
import { EgeTrailMenu, MenuModeToggle, type TrailTopic } from '@/components/ege-trail-menu'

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

export const Variants = ({ tasks }: { tasks: NavTask[] }) => {
    const [went, setWent] = useState('')
    const [byTopic, setByTopic] = useState(false)
    const topics = toTopics(tasks)
    return (
        <div className="flex h-[100dvh] flex-col bg-[#0B1114]">
            <div className="h-7 shrink-0 text-center text-[12px] font-bold leading-7 text-[#7E8F99]">{went ? `Переход на карту: ${went}` : 'Проба меню тренажёра'}</div>
            <aside className="flex min-h-0 w-[320px] max-w-[88vw] flex-1 flex-col border-r-2 border-[#2A363C] bg-[#151F23] pt-3 sm:mx-auto sm:border-x-2">
                <EgeTrailMenu modeToggle={<MenuModeToggle byTopic={byTopic} onChange={setByTopic} />} topics={topics} onGo={(id) => setWent(topics.find((t) => t.id === id)?.title ?? '')} />
            </aside>
        </div>
    )
}
