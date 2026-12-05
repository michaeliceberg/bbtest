// Кнопка «Подсказка» во время урока и окно «Вспомнить подсказку» (actions/hints.ts).
// Сытый котик раз в день подсказывает бесплатно, иначе — за гемы. Весь справочник при этом бесплатен на /reference.

'use client'

import { useEffect, useState } from 'react'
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
import { playBuySound, playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { declensionRu } from '@/usefulFunctions'

export const HintButton = ({ kind, lessonId, className }: { kind: HintKind; lessonId: number; className?: string }) => {
    const [state, setState] = useState<HintState | null>(null)
    const [open, setOpen] = useState(false)
    useEffect(() => {
        let alive = true
        setState(null); setOpen(false)
        getHintState(kind, lessonId).then((s) => { if (alive) setState(s) }).catch(() => null)
        return () => { alive = false }
    }, [kind, lessonId])
    if (!state) return null

    const show = () => {
        playJustClick(); setOpen(true)
        // котика могли только что покормить, а гемы — заработать
        getHintState(kind, lessonId).then((s) => { if (s) setState(s) }).catch(() => null)
    }
    return (
        <>
            <button type="button" onClick={show} aria-label="Вспомнить подсказку"
                className={cn('flex shrink-0 items-center gap-1 rounded-xl border-2 border-b-4 border-[#C99A2E] bg-[#2E2712] px-2 py-1 text-xs font-black text-[#FFD66B] active:border-b-2 active:translate-y-0.5', className)}>
                <Lightbulb className="h-4 w-4" />Hint
            </button>
            {open && createPortal(<HintModal kind={kind} lessonId={lessonId} state={state} onState={setState} onClose={() => setOpen(false)} />, document.body)}
        </>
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
    return (
        <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/65 sm:items-center sm:p-4" onClick={onClose}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                role="dialog" aria-label="Вспомнить подсказку" onClick={(e) => e.stopPropagation()}
                className="flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-2xl border-2 border-[#3A464E] bg-[#151F24] text-[#F2F7FB] sm:rounded-2xl">
                <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3">
                    <div className="text-lg font-black">Вспомнить подсказку</div>
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-sm font-black text-[#FF8A8A]"><Lottie animationData={LottieGems} className="h-6 w-6" />{state.gems}</span>
                        <button type="button" onClick={onClose} aria-label="Закрыть" className="text-[#9AA7B0] hover:text-[#F2F7FB]"><X className="h-5 w-5" /></button>
                    </div>
                </div>
                <div className="overflow-y-auto px-4 pb-4">
                    {state.blocks ? (
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col items-center gap-1 text-center text-sm font-bold text-[#9AA7B0]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={told?.src ?? '/hangar/life/cat-head.webp'} alt="" draggable={false} className={cn('select-none object-contain', told ? 'h-28 w-full' : 'h-9 w-9')} />
                                {told?.line ?? catHintJoke('told', catName, seed)}
                            </div>
                            <HandbookBlocks blocks={state.blocks} />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3 text-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={pic?.src ?? '/hangar/life/cat-head.webp'} alt="" draggable={false}
                                className={cn('select-none object-contain', pic ? 'h-40 w-full' : 'h-24 w-24 opacity-50 grayscale')} />
                            <div className="text-sm font-bold text-[#9AA7B0]">{catLine}</div>
                            {state.cat === 'ready' && (
                                <button type="button" disabled={busy} onClick={() => void pay('cat')}
                                    className="w-full rounded-xl border-2 border-b-4 border-[#7BA838] bg-[#A1D151] py-3 text-base font-black text-[#151F24] active:border-b-2 active:translate-y-0.5 disabled:opacity-60">
                                    Спросить котика бесплатно
                                </button>
                            )}
                            <button type="button" disabled={busy || poor} onClick={() => void pay('gems')}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-[#C99A2E] bg-[#2E2712] py-3 text-base font-black text-[#FFD66B] active:border-b-2 active:translate-y-0.5 disabled:opacity-50">
                                Открыть за {HINT_PRICE_GEMS} {declensionRu(HINT_PRICE_GEMS, 'гем', 'гема', 'гемов')}
                                <Lottie animationData={LottieGems} className="h-6 w-6" />
                            </button>
                            {(error || poor) && <div className="text-sm font-bold text-[#FF8A8A]">{error ?? 'Не хватает гемов'}</div>}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    )
}
