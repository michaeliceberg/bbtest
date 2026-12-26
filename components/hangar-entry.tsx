'use client'
import { taskOfSlot } from '@/lib/egeNumbers'
import type { MiceEventView } from '@/components/hangar-mice'
import type { CatFoodStock } from '@/lib/catFood'

// components/hangar-entry.tsx
//
// Плитка «Ангар» на /learn (справа от карточки уровня): превью ангара ученика в его текущем состоянии,
// посередине кнопка «В ангар». По нажатию ангар открывается во весь экран — можно выбирать задания,
// подсвечивать предметы и чинить, как в «Моём пути».

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { openLearnUnit } from '@/components/learn-unit-fold'
import { createPortal } from 'react-dom'
import { Warehouse } from 'lucide-react'
import { useHangarOpenStore } from '@/store/use-hangar-open-store'
import { RepairIcon } from '@/components/repair-icon'
import { HangarScene, type SceneItem } from '@/components/hangar-scene'
import type { LayoutOverrides } from '@/lib/hangarModel'

export function HangarEntry({ items, layout, catStage = 0, catFridgeFixed = false, catName = null, openOnLoad = false, catFood }: { items: SceneItem[]; layout?: LayoutOverrides | null; catStage?: number; catFridgeFixed?: boolean; catName?: string | null; openOnLoad?: boolean; catFood?: CatFoodStock }) {
    // /learn?hangar=1 (ссылка из оповещения «кто-то мяучит») — ангар открывается сразу
    const [open, setOpen] = useState(openOnLoad)
    const router = useRouter()
    // «Перейти в раздел N»: мы уже в задачнике — закрываем окно ангара и раскрываем раздел этого задания
    const goTask = (slot: number) => {
        const num = taskOfSlot(slot) // в ангаре num — id предмета, в задачнике — номер задания
        setOpen(false)
        const node = document.querySelector<HTMLElement>(`[data-learn-task-num="${num}"]`)
        const id = Number(node?.dataset.learnUnitId)
        if (id) setTimeout(() => openLearnUnit(id), 60)
        else router.push(`/learn?task=${num}`)
    }
    // сайдбар на /learn: нажатие «Задачник / Ангар» открывает ангар
    const setHangarOpener = useHangarOpenStore((st) => st.setOpen)
    useEffect(() => {
        setHangarOpener(() => setOpen(true))
        return () => setHangarOpener(null)
    }, [setHangarOpener])
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])
    const fixed = items.filter((i) => i.state === 'fixed').length
    const ready = items.some((i) => i.state === 'ready')

    useEffect(() => {
        if (!open) return
        const prev = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.body.style.overflow = prev }
    }, [open])

    return (
        <>
            <div className="relative h-full min-h-[150px] overflow-hidden rounded-2xl border-2 border-[#2A363C] bg-[#0F171B]">
                {/* превью: сама сцена, чуть приглушённая, без нажатий */}
                <div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 opacity-80" aria-hidden>
                    <HangarScene items={items} layout={layout} catStage={catStage} catFridgeFixed={catFridgeFixed} catName={catName} bare />
                </div>
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(closest-side, rgba(15,23,27,0.15), rgba(15,23,27,0.65))' }} />
                <div className="relative flex h-full flex-col items-center justify-center gap-2 p-2">
                    <button type="button" onClick={() => setOpen(true)}
                        className="flex items-center gap-1.5 rounded-xl border-b-4 px-3 py-2 text-sm font-black uppercase text-[#3A2A08] active:border-b-0"
                        style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', borderBottomColor: '#B8862E' }}>
                        <Warehouse className="h-4 w-4" strokeWidth={2.6} />В ангар
                    </button>
                    <span className="flex items-center gap-1 rounded-md bg-[#0F171B]/80 px-1.5 py-0.5 text-[11px] font-black text-[#C9D3D9]" title="Починено">
                        {catStage === 1 ? 'Кто-то мяучит!' : ready ? 'Есть что починить!' : <><RepairIcon className="h-3.5 w-3.5 text-[#F2C35B]" />{fixed}/{items.length}</>}
                    </span>
                </div>
            </div>

            {mounted && open && createPortal(
                <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#0F171B]">
                    {/* продолжение картинки во все стороны: тот же ангар, сильно размытый и затемнённый (статично) */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/hangar/bg.webp" alt="" aria-hidden draggable={false}
                        className="pointer-events-none fixed inset-0 h-full w-full scale-125 object-cover"
                        style={{ filter: 'blur(36px) brightness(0.55) saturate(1.2)' }} />
                    <div className="pointer-events-none fixed inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(15,23,27,0) 30%, rgba(15,23,27,0.75) 100%)' }} />
                    <div className="relative mx-auto w-full max-w-xl px-4 pb-4 pt-2 lg:pt-4 lg:max-w-[1180px] lg:pb-4">
<HangarScene items={items} layout={layout} catStage={catStage} catFridgeFixed={catFridgeFixed} catName={catName} catFood={catFood} onClose={() => setOpen(false)} onGoTask={goTask} />
                    </div>
                </div>,
                document.body,
            )}
        </>
    )
}

/** Задачник «ЕГЭ Математика»: ангар — целый экран (на телефоне ровно по высоте, пульт виден без прокрутки).
 *  «К задачам» в плашке предмета ведёт на экран раздела /learn?task=N. */
export function HangarInline({ items, layout, catStage = 0, catFridgeFixed = false, catName = null, catFood, catSboxDone = false, miceEvent = null, catFedAt = null, cornerRight, cornerTop, openNum = null }: { items: SceneItem[]; layout?: LayoutOverrides | null; catStage?: number; catFridgeFixed?: boolean; catName?: string | null; catFood?: CatFoodStock; catSboxDone?: boolean; miceEvent?: MiceEventView | null; catFedAt?: string | null; cornerRight?: React.ReactNode; cornerTop?: React.ReactNode; openNum?: number | null }) {
    // /learn?unveil=N (экран в конце урока): сразу приближаем предмет, кнопка «Снять брезент» уже перед учеником
    // сайдбар «Задачник / Ангар», нажатый уже в задачнике: плавно возвращаемся к ангару
    const setHangarOpener = useHangarOpenStore((st) => st.setOpen)
    useEffect(() => {
        setHangarOpener(() => document.getElementById('learn-hangar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        return () => setHangarOpener(null)
    }, [setHangarOpener])
    useEffect(() => {
        if (!openNum) return
        const t = window.setTimeout(() => window.dispatchEvent(new CustomEvent('hangar-open', { detail: openNum })), 400)
        return () => window.clearTimeout(t)
    }, [openNum])
    // Ангар показываем целиком, когда загрузились все его картинки: пока идёт загрузка — полоска (шкала как в LessonLoading)
    const wrapRef = useRef<HTMLDivElement>(null)
    const [ready, setReady] = useState(false)
    const [loaded, setLoaded] = useState({ done: 0, total: 0 })
    useEffect(() => {
        let dead = false
        let timer = 0
        const started = Date.now()
        const check = () => {
            if (dead) return
            const imgs = Array.from(wrapRef.current?.querySelectorAll('img') ?? [])
            const done = imgs.filter((im) => im.complete).length
            setLoaded({ done, total: imgs.length })
            // картинки сцены дорисовываются по мере монтирования: считаем готовым, когда всё найденное загружено и список перестал расти
            const stable = imgs.length > 0 && done === imgs.length
            if ((stable && Date.now() - started > 400) || Date.now() - started > 10000) { setReady(true); return }
            timer = window.setTimeout(check, 120)
        }
        timer = window.setTimeout(check, 120)
        return () => { dead = true; window.clearTimeout(timer) }
    }, [])
    const pctDone = loaded.total > 0 ? Math.round((loaded.done / loaded.total) * 100) : 0
    return (
        // На телефоне — во всю ширину экрана и вплотную к шапке (страница задачника даёт px-6 и сверху ~32px)
        <div id="learn-hangar" ref={wrapRef} className="relative -mx-6 -mt-8 lg:mx-0 lg:mt-0">
            <div style={{ opacity: ready ? 1 : 0, transition: 'opacity .35s ease-out' }}>
                {/* 50 шапка + 106 пульт под ангаром */}
                <HangarScene items={items} layout={layout} catStage={catStage} catFridgeFixed={catFridgeFixed} catName={catName} catFood={catFood} catSboxDone={catSboxDone} miceEvent={miceEvent} catFedAt={catFedAt} cornerRight={cornerRight} cornerTop={cornerTop} phoneReserve={156} wideLeft />
            </div>
            {!ready && (
                <div className="absolute inset-0 flex items-start justify-center pt-[28vh]" aria-busy>
                    <div className="w-60">
                        <p className="mb-3 text-center text-base font-black text-[#C9D3D9]">Открываем ангар</p>
                        <div className="rounded-xl bg-[#0F171B] p-[4px]" style={{ boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.35)' }}>
                            <div className="relative h-5 overflow-hidden rounded-lg bg-[#26333B]">
                                <div className="absolute inset-y-0 left-0 overflow-hidden rounded-lg" style={{ width: `${Math.max(pctDone, 6)}%`, background: 'linear-gradient(180deg, #94D233, #60A12F)', transition: 'width .2s linear' }} />
                                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-white/10" />
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-black/15" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
