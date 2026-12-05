// Где ученик внутри пошагового разбора — для закреплённой шапки урока (components/walk-header.tsx).
// В разборе задание одно, поэтому по номеру задания полоска была бы сразу полной.
// Новый разбор: <WalkProgress entries={mapEntries} /> рядом с картой этапов или useWalkProgress(этап, всего).

import { useEffect, useRef } from 'react'
import { create } from 'zustand'

type WalkState = {
    value: number | null // 0…1
    done: number | null // номер текущего этапа с нуля и всего этапов; null — известна только доля
    total: number | null
}

const EMPTY: WalkState = { value: null, done: null, total: null }
export const useWalkStore = create<WalkState>(() => EMPTY)

const useReport = (state: WalkState | null) => {
    const { value, done, total } = state ?? EMPTY
    useEffect(() => {
        if (value === null) return
        useWalkStore.setState({ value, done, total })
    }, [value, done, total])
}

// Разбор из нескольких частей: этап done из total занимает на общей полоске отрезок from…to.
// total = 0 — этапы считает кто-то выше, сами ничего не сообщаем.
export const useWalkProgress = (done: number, total: number, from = 0, to = 1) => {
    const whole = from === 0 && to === 1
    useReport(total > 0
        ? { value: from + (to - from) * Math.min(1, Math.max(0, done / total)), done: whole ? done : null, total: whole ? total : null }
        : null)
}

export const WalkProgress = ({ entries }: { entries: { isActive: boolean }[] }) => {
    const last = useRef(0)
    const active = entries.findIndex((e) => e.isActive)
    if (active >= 0) last.current = active // на промежуточном экране без отмеченного этапа полоска не откатывается
    useWalkProgress(last.current, entries.length)
    return null
}
