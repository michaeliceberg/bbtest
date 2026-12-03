// components/janitor-hire.tsx
//
// Экран «Приём на должность дворника»: три шага (фартук, инвентарь, в клюв), гусь меняется на глазах.
// Один раз при первом входе (app/(main)/layout.tsx), потом то же самое открывается кнопкой «Переодеть» в /account.

'use client'

import { useEffect, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { saveJanitorLook } from '@/actions/janitor'
import { JANITOR_BG_COUNT, JANITOR_STEPS, janitorUrl, parseJanitorUrl, type JanitorChoice } from '@/lib/janitor'
import { cn } from '@/lib/utils'

const LATER_KEY = 'janitor-later'

type Props = {
    // edit — переодевание из /account; без него это первый приём на работу
    edit?: boolean
    currentAvatar?: string
    onClose?: () => void
    // превью без аккаунта (/test-janitor): ничего не сохраняем
    preview?: boolean
}

export const JanitorHire = ({ edit = false, currentAvatar, onClose, preview = false }: Props) => {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [hidden, setHidden] = useState(false)
    const [step, setStep] = useState(0)
    const [bg, setBg] = useState(3)
    const [choice, setChoice] = useState<JanitorChoice>({})
    const [error, setError] = useState(false)
    const [pending, startTransition] = useTransition()

    useEffect(() => {
        const cur = parseJanitorUrl(currentAvatar ?? '')
        setChoice(cur.choice)
        setBg(cur.bg ?? Math.floor(Math.random() * JANITOR_BG_COUNT))
        if (!edit && !preview) {
            try { if (sessionStorage.getItem(LATER_KEY)) setHidden(true) } catch { /* приватное окно */ }
        }
        setMounted(true)
    }, [currentAvatar, edit, preview])

    const s = JANITOR_STEPS[step]
    const picked = s.options.find((o) => o.id === choice[s.key])

    // заранее грузим варианты шага, чтобы гусь переодевался без задержки
    useEffect(() => {
        if (!mounted || hidden) return
        for (const o of s.options) new Image().src = janitorUrl(bg, { ...choice, [s.key]: o.id })
    }, [mounted, hidden, s, bg, choice])

    if (!mounted || hidden) return null

    const close = () => {
        if (!edit) { try { sessionStorage.setItem(LATER_KEY, '1') } catch { /* не страшно: спросим ещё раз */ } }
        setHidden(true)
        onClose?.()
    }
    const next = () => {
        if (!picked || pending) return
        if (step + 1 < JANITOR_STEPS.length) { setStep(step + 1); return }
        setError(false)
        if (preview) { close(); return }
        startTransition(async () => {
            try {
                const res = await saveJanitorLook(bg, choice)
                if (!res.success) { setError(true); return }
                setHidden(true)
                onClose?.()
                router.refresh()
            } catch { setError(true) }
        })
    }

    return createPortal(
        <div className="fixed inset-0 z-[300] overflow-y-auto bg-[#161F23] text-[#F2F7FB]">
            <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center gap-4 px-4 py-5">
                <div className="flex w-full items-center justify-between text-sm font-bold text-[#9AA7B0]">
                    <span className="tabular-nums">{step + 1} из {JANITOR_STEPS.length}</span>
                    <button type="button" onClick={close} className="px-2 py-1">{edit ? 'Отмена' : 'Потом'}</button>
                </div>
                <div className="text-center">
                    <div className="text-xs font-black uppercase tracking-wide text-[#F2C35B]">{edit ? 'Гардероб дворника' : 'Приём на должность дворника'}</div>
                    <motion.h1 key={step} initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }} className="mt-1 text-2xl font-black">{s.title}</motion.h1>
                </div>
                <motion.div key={`${step}-${picked?.id ?? ''}`} initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.6 }}
                    className="h-56 w-56 shrink-0 overflow-hidden rounded-full border-4 border-[#3A464E] bg-[#1B252B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={janitorUrl(bg, choice)} alt="" className="h-full w-full" />
                </motion.div>
                <div className="flex min-h-[48px] items-center justify-center text-center text-base font-bold">
                    {picked && <motion.span key={picked.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{picked.joke}</motion.span>}
                </div>
                <div key={`o-${step}`} className="drop-in-options grid w-full grid-cols-3 gap-3">
                    {s.options.map((o) => (
                        <button key={o.id} type="button" disabled={pending} onClick={() => setChoice((c) => ({ ...c, [s.key]: o.id }))}
                            className={cn('flex flex-col items-center gap-1 rounded-2xl border-2 border-b-4 px-1 py-2 active:border-b-2',
                                choice[s.key] === o.id ? 'border-[#A1D151] bg-[#A1D15122]' : 'border-[#3A464E] bg-[#1B252B]')}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/janitor/${o.id}.webp`} alt="" className="h-20 w-full object-contain" />
                            <span className="text-sm font-black">{o.name}</span>
                        </button>
                    ))}
                </div>
                {error && <div className="w-full rounded-xl bg-[#DC605B22] px-4 py-2 text-center font-bold text-[#DC605B]">Не сохранилось, жми ещё раз</div>}
                <div className="mt-auto flex w-full gap-2 pt-2">
                    {step > 0 && (
                        <button type="button" disabled={pending} onClick={() => setStep(step - 1)} className="rounded-2xl border-2 border-b-4 border-[#3A464E] bg-[#1B252B] px-4 font-black text-[#9AA7B0] active:border-b-2">Назад</button>
                    )}
                    <button type="button" onClick={next} disabled={!picked || pending} className={cn('flex-1 rounded-2xl border-b-4 px-4 py-3.5 text-base font-black active:border-b-0 active:translate-y-[4px]',
                            picked && !pending ? 'border-[#6E9A2E] bg-[#A1D151] text-[#10181C]' : 'cursor-not-allowed border-[#2A353B] bg-[#232F34] text-[#5C6B73]')}>
                        {pending ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : s.next}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    )
}
