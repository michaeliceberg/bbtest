'use client'

// «Метод оценки» для ЕГЭ 19: число зажимаем между двумя границами. Сверху остаётся черновик (EstFig),
// в решении пунктов он стоит как рисунок, а не переписывается условием заново.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame } from '@/components/geometry/scene-engine'
import type { Part } from '@/components/geometry/scene-engine'
import { C_BLUE, C_ORANGE, C_PRIME, cr } from './numKit'

type Est = { aLo: number; aHi: number; sLo: number; sHi: number }
const INK = '#10181C'

const Tag = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <span className="rounded-[3px] px-[6px] font-black" style={{ background: c, color: INK }}>{children}</span>
)
const Le = () => <span className="text-2xl font-black text-[#F2F7FB]">≤</span>
const Slot = () => (
    <div className="flex h-12 min-w-[72px] items-center justify-center rounded-xl border-2 border-dashed text-2xl font-black animate-slot-label" style={{ borderColor: C_PRIME, color: C_PRIME }}>?</div>
)
const Val = ({ v, c }: { v: number; c: string }) => (
    <motion.div key={v} initial={{ y: -46, scale: 1.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        className="flex h-12 min-w-[72px] items-center justify-center rounded-xl px-2 text-3xl font-black" style={{ background: c, color: INK }}>{v}</motion.div>
)
const Blanks = () => (
    <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => <div key={i} className="h-12 w-9 border-b-4 border-[#F2F7FB]" />)}
    </div>
)

// stage: 0 ищем нижнюю границу A, 1 верхнюю, 2 сумма цифр слева, 3 сумма цифр справа, 4 готово
export const EstFig = ({ stage, est, compact }: { stage: number; est: Est; compact?: boolean }) => {
    const showS = stage >= 2
    const dim = (col: 'lo' | 'hi', row: 'a' | 's') => {
        if (stage === 2) return !(col === 'lo' && (row === 'a' || row === 's'))
        if (stage === 3) return !(col === 'hi' && (row === 'a' || row === 's'))
        return false
    }
    const o = (col: 'lo' | 'hi', row: 'a' | 's') => ({ opacity: dim(col, row) ? 0.3 : 1, transition: 'opacity 0.5s' })
    const cell = (col: 'lo' | 'hi', row: 'a' | 's') => {
        const v = row === 'a' ? (col === 'lo' ? est.aLo : est.aHi) : (col === 'lo' ? est.sLo : est.sHi)
        const known = row === 'a' ? (col === 'lo' ? stage >= 1 : stage >= 2) : (col === 'lo' ? stage >= 3 : stage >= 4)
        const c = row === 'a' ? C_BLUE : C_ORANGE
        return <div style={o(col, row)}>{known ? <Val v={v} c={c} /> : <Slot />}</div>
    }
    return (
        <div className={`flex w-full flex-col items-center ${compact ? 'gap-2' : 'gap-4'}`}>
            <div className="grid w-full max-w-[360px] grid-cols-[auto_auto_1fr_auto_auto] items-center justify-items-center gap-2">
                {cell('lo', 'a')}<Le />
                <div className="flex flex-col items-center gap-1" style={{ opacity: stage === 2 || stage === 3 ? 0.3 : 1, transition: 'opacity 0.5s' }}>
                    <Tag c={C_BLUE}>A</Tag>
                    <Blanks />
                </div>
                <Le />{cell('hi', 'a')}
            </div>
            {showS && (
                <div className="grid w-full max-w-[360px] grid-cols-[auto_auto_1fr_auto_auto] items-center justify-items-center gap-2">
                    {cell('lo', 's')}<Le />
                    <div className="flex flex-col items-center" style={{ opacity: stage === 2 || stage === 3 ? 0.3 : 1, transition: 'opacity 0.5s' }}>
                        <Tag c={C_ORANGE}>S</Tag>
                        <span className="mt-1 text-sm font-black text-[#9AA9B4]">сумма цифр</span>
                    </div>
                    <Le />{cell('hi', 's')}
                </div>
            )}
        </div>
    )
}

const Estimate = ({ est, done }: { est: Est; done: () => void }) => {
    const [stage, setStage] = useState(0)
    useEffect(() => {
        if (stage !== 4) return
        const t = setTimeout(done, 1500)
        return () => clearTimeout(t)
    }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps
    const rounds = [
        cr('Самое маленькое трёхзначное', [String(est.aLo), '99', '101', '10'], 'Первое после 99'),
        cr('Самое большое трёхзначное', [String(est.aHi), '1000', '990', '900'], 'Все девятки'),
        cr(`Сумма цифр числа ${est.aLo}`, [String(est.sLo), '0', String(est.aLo)], '1 + 0 + 0'),
        cr(`Сумма цифр числа ${est.aHi}`, [String(est.sHi), '9', '18', '81'], '9 + 9 + 9'),
    ]
    return (
        <div className="flex w-full flex-col items-center gap-4">
            <EstFig stage={stage} est={est} />
            {stage < 4 && <ChoiceGame key={stage} rounds={[rounds[stage]]} onDone={() => setTimeout(() => setStage(stage + 1), 900)} />}
        </div>
    )
}

export const estimateGame = (est: Est): Part => ({ t: 'custom', keep: true, render: (done) => <Estimate est={est} done={done} /> })
export const estFig = (est: Est): Part => ({ t: 'fig', node: <EstFig stage={4} est={est} compact /> })
export const EST_3DIGIT: Est = { aLo: 100, aHi: 999, sLo: 1, sHi: 27 }
