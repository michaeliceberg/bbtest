// Кнопка-лампочка у вопроса и окно «Получить подсказку» (actions/hints.ts).
// Сытый котик раз в день подсказывает бесплатно, иначе — за гемы. Весь справочник при этом бесплатен на /reference.

'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { Lightbulb, X } from 'lucide-react'
import Lottie from '@/components/lottie-player'
import LottieGems from '@/public/Lottie/LottieGems.json'
import { getHintState, openHint, type HintState } from '@/actions/hints'
import { HandbookBlocks } from '@/components/handbook-blocks'
import { HINT_PRICE_GEMS, type HintCat, type HintKind } from '@/lib/hintsConst'
import { catHintJoke } from '@/lib/catHintJokes'
import { catHintPic } from '@/lib/catHintPics'
import { CatHintStage } from '@/components/cat-hint-stage'
import { playBuySound, playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { declensionRu } from '@/usefulFunctions'

const HintContext = createContext<(() => void) | null>(null)

/** Держит состояние подсказки урока и окно. lessonId = null (гость) — лампочек внутри не будет. */
export const HintProvider = ({ kind, lessonId, children }: { kind: HintKind; lessonId: number | null; children: ReactNode }) => {
    const [state, setState] = useState<HintState | null>(null)
    const [open, setOpen] = useState(false)
    useEffect(() => {
        let alive = true
        setState(null); setOpen(false)
        if (lessonId) getHintState(kind, lessonId).then((s) => { if (alive) setState(s) }).catch(() => null)
        return () => { alive = false }
    }, [kind, lessonId])

    const show = useCallback(() => {
        if (!lessonId) return
        playJustClick(); setOpen(true)
        // котика могли только что покормить, а гемы — заработать
        getHintState(kind, lessonId).then((s) => { if (s) setState(s) }).catch(() => null)
    }, [kind, lessonId])
    return (
        <HintContext.Provider value={state ? show : null}>
            {children}
            {open && state && lessonId && createPortal(<HintModal kind={kind} lessonId={lessonId} state={state} onState={setState} onClose={() => setOpen(false)} />, document.body)}
        </HintContext.Provider>
    )
}

/** Есть ли у урока подсказка (чтобы не заводить под лампочку пустую строку). */
export const useHasHint = () => useContext(HintContext) !== null

/** Кнопка-лампочка у вопроса с вариантами. Вне HintProvider или без подсказки не рисуется. */
export const HintLamp = ({ className }: { className?: string }) => {
    const show = useContext(HintContext)
    if (!show) return null
    return (
        <button type="button" onClick={show} aria-label="Получить подсказку"
            // фиолетовый, как счётчик «1/3»; контур остаётся при нажатии, уходит только толстая тёмная грань снизу (тень)
            className={cn('mb-[3px] flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#C385F7]/55 bg-[#C385F7]/15 text-[#C385F7] shadow-[0_3px_0_#6E4A8C] active:translate-y-[3px] active:shadow-none', className)}>
            <Lightbulb className="h-5 w-5" />
        </button>
    )
}

const HintModal = ({ kind, lessonId, state, onState, onClose }: {
    kind: HintKind; lessonId: number; state: HintState; onState: (s: HintState) => void; onClose: () => void
}) => {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const catName = state.catName?.trim() || 'Котик'
    const poor = state.gems < HINT_PRICE_GEMS
    const pay = async (how: 'cat' | 'gems') => {
        if (busy) return
        playJustClick(); setBusy(true); setError(null)
        try {
            const r = await openHint(kind, lessonId, how)
            if (r.state) onState(r.state)
            if (r.ok) playBuySound()
            else { playSound(WRONG_ANSWER_SOUND); setError(how === 'gems' ? 'Не хватает гемов' : `${catName} пока не может подсказать`) }
        } catch {
            setError('Не получилось, попробуй ещё раз')
        }
        setBusy(false)
    }
    // окно монтируется только в браузере (портал по нажатию), поэтому случайная реплика не ломает гидрацию
    const [seed] = useState(() => Math.random())
    const hasCat = state.cat !== 'nocat'
    // торговец — когда бесплатная на сегодня потрачена, а на платную не хватает; у голодного важнее просьба покормить
    const scene = state.cat === 'nocat' ? null : state.cat === 'used' && poor ? 'poor' : state.cat
    const pic = scene ? catHintPic(scene, state.fat, catName, seed) : null
    const catLine = pic?.line ?? catHintJoke(state.cat, catName, seed)
    const told = hasCat ? catHintPic('told', state.fat, catName, seed) : null
    const open = !!state.blocks
    const title = open ? 'Подсказка' : 'Получить подсказку'
    const shown = open ? told : pic
    const line = open ? told?.line ?? catHintJoke('told', catName, seed) : catLine
    return (
        <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/70 sm:items-center sm:p-4" onClick={onClose}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}
                className="flex max-h-[92dvh] w-full max-w-sm flex-col overflow-hidden rounded-t-3xl border-2 border-[#3A464E] bg-[#151F24] text-[#F2F7FB] sm:rounded-3xl">
                <div className="flex min-h-0 flex-col overflow-y-auto">
                    <CatHintStage fx={shown?.fx ?? 'sit'} src={shown?.src ?? '/hangar/life/cat-head.webp'} compact={open} dimmed={!hasCat}
                        header={
                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 pt-3">
                                <span className="flex items-center gap-0.5 justify-self-start rounded-full bg-black/35 py-0.5 pl-1 pr-2.5 text-sm font-black text-[#FF9C9C]">
                                    <Lottie animationData={LottieGems} className="h-6 w-6" />{state.gems}
                                </span>
                                <div className="text-center text-base font-black">{title}</div>
                                <button type="button" onClick={onClose} aria-label="Закрыть" className="flex h-8 w-8 items-center justify-center justify-self-end rounded-full bg-black/35 text-[#E4ECF1] hover:bg-black/55">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        } />
                    <div className="flex shrink-0 flex-col gap-3 px-4 pb-4 pt-2">
                        {/* реплика котика — облачко с хвостиком вверх */}
                        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.55 }}
                            className="relative mb-1 rounded-2xl bg-[#F2F7FB] px-4 py-2.5 text-center text-sm font-black leading-snug text-[#1B262C]">
                            <span aria-hidden className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#F2F7FB]" />
                            <span className="relative">{line}</span>
                        </motion.div>
                        {state.blocks ? (
                            <HandbookBlocks blocks={state.blocks} />
                        ) : (
                            <>
                                {state.cat === 'ready' && (
                                    <button type="button" disabled={busy} onClick={() => void pay('cat')}
                                        className="w-full rounded-2xl border-b-4 border-[#6F9A2F] bg-[#A1D151] py-3 text-base font-black text-[#151F24] active:border-b-0 disabled:opacity-60">
                                        Спросить котика бесплатно
                                    </button>
                                )}
                                <button type="button" disabled={busy || poor} onClick={() => void pay('gems')}
                                    className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#C99A2E] bg-[#2E2712] py-2.5 text-base font-black text-[#FFD66B] shadow-[0_3px_0_#8A6A1E] active:translate-y-[3px] active:shadow-none disabled:opacity-50 disabled:active:translate-y-0 mb-[3px]">
                                    Открыть за {HINT_PRICE_GEMS} {declensionRu(HINT_PRICE_GEMS, 'гем', 'гема', 'гемов')}
                                    <Lottie animationData={LottieGems} className="h-6 w-6" />
                                </button>
                                {(error || poor) && <div className="text-center text-sm font-bold text-[#FF8A8A]">{error ?? 'Не хватает гемов'}</div>}
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
