// store/use-hangar-open-store.ts
//
// Плитка «Ангар» на /learn (components/hangar-entry.tsx) сообщает, как открыть ангар во весь экран,
// а пункт сайдбара «Задачник / Ангар» (components/sidebar.tsx), нажатый уже на /learn, вызывает это вместо перехода.

import { create } from 'zustand'

type HangarOpenStore = {
    open: (() => void) | null
    setOpen: (fn: (() => void) | null) => void
}

export const useHangarOpenStore = create<HangarOpenStore>((set) => ({
    open: null,
    setOpen: (fn) => set({ open: fn }),
}))
