// Окно «Жизни задачника»: сколько осталось и докупка за гемы (actions/lives.ts). Докупать можно в любой момент.

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import Lottie from '@/components/lottie-player'
import LottieGems from '@/public/Lottie/LottieGems.json'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { buyLives, getLives, type LivesState } from '@/actions/lives'
import { DAILY_LIVES, LIFE_PACKS, MAX_LIVES } from '@/lib/lives'
import { playBuySound, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { declensionRu } from '@/usefulFunctions'

export const LivesBar = ({ hearts }: { hearts: number }) => (
    <div className="h-3 w-full overflow-hidden rounded-full bg-[#26333B]">
        <div className="h-full w-full origin-left rounded-full bg-rose-500 transition-transform duration-500"
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, hearts / MAX_LIVES))})` }} />
    </div>
)

export const LivesShop = ({ open, onClose, onChange }: { open: boolean; onClose: () => void; onChange?: (hearts: number) => void }) => {
    const router = useRouter()
    const [state, setState] = useState<LivesState | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    useEffect(() => {
        if (!open) return
        setError(null)
        getLives().then(setState).catch(() => null)
    }, [open])

    const buy = async (lives: number) => {
        if (busy) return
        setBusy(true); setError(null)
        try {
            const r = await buyLives(lives)
            if (r.state) { setState(r.state); onChange?.(r.state.hearts) }
            if (r.ok) { playBuySound(); router.refresh() }
            else { playSound(WRONG_ANSWER_SOUND); setError('Не получилось купить') }
        } catch {
            setError('Не получилось, попробуй ещё раз')
        }
        setBusy(false)
    }

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center text-2xl font-bold">{state?.hearts === 0 ? 'Жизни закончились' : 'Жизни задачника'}</DialogTitle>
                    <DialogDescription className="text-center text-base">
                        {state?.hearts === 0
                            ? `RIP. Утром вернётся ${DAILY_LIVES} жизней. Или докупи сейчас.`
                            : `За ошибку минус одна жизнь. Утром, если меньше ${DAILY_LIVES}, станет ${DAILY_LIVES}.`}
                    </DialogDescription>
                </DialogHeader>
                {state && (
                    <div className="mb-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between text-base font-black">
                            <span className="flex items-center gap-1.5 text-rose-500"><Heart className="h-5 w-5 fill-rose-500" />{state.hearts} из {MAX_LIVES}</span>
                            <span className="flex items-center gap-1 text-[#FF8A8A]"><Lottie animationData={LottieGems} className="h-7 w-7" />{state.gems}</span>
                        </div>
                        <LivesBar hearts={state.hearts} />
                        {LIFE_PACKS.map((p) => {
                            const fits = state.hearts + p.lives <= MAX_LIVES
                            const rich = state.gems >= p.price
                            return (
                                <button key={p.lives} type="button" disabled={busy || !fits || !rich} onClick={() => void buy(p.lives)}
                                    className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#161F23] px-4 py-2.5 text-left text-base font-black text-[#F2F7FB] active:border-b-2 active:translate-y-0.5 disabled:opacity-45">
                                    <span className="flex items-center gap-2"><Heart className="h-5 w-5 fill-rose-500 text-rose-500" />+{p.lives} {declensionRu(p.lives, 'жизнь', 'жизни', 'жизней')}</span>
                                    <span className="flex items-center gap-1 text-[#FFD66B]">
                                        {!fits ? <span className="text-xs text-[#9AA7B0]">не влезет</span> : !rich ? <span className="text-xs text-[#9AA7B0]">мало гемов</span> : null}
                                        {p.price}<Lottie animationData={LottieGems} className="h-6 w-6" />
                                    </span>
                                </button>
                            )
                        })}
                        {error && <div className="text-center text-sm font-bold text-[#FF8A8A]">{error}</div>}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
