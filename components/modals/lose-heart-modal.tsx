'use client'

import { Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { LivesBar } from '@/components/lives-shop'
import { MAX_LIVES } from '@/lib/lives'

type Props = {
    open: boolean
    // сколько жизней осталось ПОСЛЕ потери
    hearts: number
    // что ввёл/выбрал ученик (для клавиатурных ответов) — просто пояснение
    wrongText?: string
    onRetry: () => void
    onSkip: () => void
    onBuy: () => void
}

// Модалка «минус жизнь» после неверного ответа в задачнике: потерянное сердце
// гаснет (transform/opacity), остальное остаётся, ученик сразу пробует снова.
export const LoseHeartModal = ({ open, hearts, wrongText, onRetry, onSkip, onBuy }: Props) => {
    const noHearts = hearts <= 0
    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) (noHearts ? onSkip : onRetry)() }}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <div className="mb-3 mt-2 flex flex-col items-center gap-2">
                        {/* потерянное сердце вылетает и гаснет, счётчик подпрыгивает */}
                        <div className="relative h-12 w-12">
                            <Heart className="absolute inset-0 h-12 w-12 text-[#3A464E]" strokeWidth={2.5} />
                            {!noHearts && <Heart className="absolute inset-0 h-12 w-12 fill-rose-500 text-rose-500" strokeWidth={2.5} />}
                            <motion.div className="absolute inset-0" initial={{ opacity: 1, scale: 1, y: 0 }}
                                animate={{ opacity: 0, scale: 1.6, y: -28 }} transition={{ duration: 0.8, delay: 0.3 }}>
                                <Heart className="h-12 w-12 fill-rose-500 text-rose-500" strokeWidth={2.5} />
                            </motion.div>
                        </div>
                        <motion.div className="text-lg font-black text-rose-500" initial={{ scale: 1.6 }} animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 12, delay: 0.3 }}>
                            {hearts} из {MAX_LIVES}
                        </motion.div>
                        <LivesBar hearts={hearts} />
                    </div>
                    <DialogTitle className="text-center font-bold text-2xl">
                        {noHearts ? 'Жизни закончились' : 'Минус одна жизнь'}
                    </DialogTitle>
                    <DialogDescription className="text-center text-base">
                        {noHearts
                            ? 'RIP. Утром жизни вернутся.'
                            : `${wrongText ? `Ответ ${wrongText} не подошёл. ` : ''}Попробуй ещё раз.`}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mb-4">
                    <div className="flex flex-col gap-y-3 w-full">
                        {!noHearts && (
                            <Button variant="primary" className="w-full" size="lg" onClick={onRetry}>
                                Попробовать ещё
                            </Button>
                        )}
                        <Button variant={noHearts ? 'primary' : 'primaryOutline'} className="w-full" size="lg" onClick={onBuy}>
                            {noHearts ? 'Докупить сейчас' : 'Докупить жизни'}
                        </Button>
                        <Button variant="primaryOutline" className="w-full" size="lg" onClick={onSkip}>
                            К следующей задаче
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
