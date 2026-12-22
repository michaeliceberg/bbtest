'use client'

// «Метод оценки» для ЕГЭ 19: число зажимаем между двумя границами. Сверху остаётся черновик (EstFig),
// в решении пунктов он стоит как рисунок, а не переписывается условием заново.
// Варианты оформления границ (EstVariant) — на странице /test-estimate; в уроках 'cells' (выбор пользователя 2026-12-22).

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame } from '@/components/geometry/scene-engine'
import type { Part } from '@/components/geometry/scene-engine'
import { C_BLUE, C_ORANGE, C_PRIME, cr } from './numKit'

export type Est = { aLo: number; aHi: number; sLo: number; sHi: number }
export type EstVariant = 'blanks' | 'cells' | 'clamp' | 'scale'
export const EST_VARIANT: EstVariant = 'cells'
const INK = '#10181C'
const GOLD = '#F2C35B'

export const Tag = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <span className="rounded-[3px] px-[6px] font-black" style={{ background: c, color: INK }}>{children}</span>
)
const Le = () => <span className="text-2xl font-black text-[#F2F7FB]">≤</span>

// Пустое место под число из `n` цифр: три черты (как у A), чтобы ученик видел «границы тоже трёхзначные»
const Blanks = ({ n = 3, c = '#F2F7FB', size = 'md' }: { n?: number; c?: string; size?: 'md' | 'sm' }) => (
    <div className="flex gap-1.5">
        {Array.from({ length: n }, (_, i) => <div key={i} className={`${size === 'sm' ? 'h-9 w-6' : 'h-12 w-9'} border-b-4`} style={{ borderColor: c }} />)}
    </div>
)
const Cells = ({ n = 3, c }: { n?: number; c: string }) => (
    <div className="flex gap-1">
        {Array.from({ length: n }, (_, i) => <div key={i} className="h-11 w-8 rounded-lg border-2 border-dashed" style={{ borderColor: c, opacity: 0.8 }} />)}
    </div>
)
const Val = ({ v, c }: { v: number; c: string }) => (
    <motion.div key={v} initial={{ y: -46, scale: 1.5, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        className="flex h-12 items-center justify-center rounded-xl px-2 text-2xl font-black" style={{ background: c, color: INK }}>{v}</motion.div>
)
// Неизвестная граница: пустые места под все цифры + «?» над ними, мягко переливается
const Unknown = ({ n, variant }: { n: number; variant: EstVariant }) => (
    <div className="flex flex-col items-center gap-0.5">
        <span className="animate-slot-label text-lg font-black leading-none" style={{ color: C_PRIME }}>?</span>
        {variant === 'cells' ? <Cells n={n} c={C_PRIME} /> : <Blanks n={n} c={C_PRIME} size="sm" />}
    </div>
)

// stage: 0 нижняя граница A, 1 верхняя, 2 сумма цифр слева, 3 справа, 4 готово
export const EstFig = ({ stage, est, compact, variant = EST_VARIANT }: { stage: number; est: Est; compact?: boolean; variant?: EstVariant }) => {
    const showS = stage >= 2
    const hot = (col: 'lo' | 'hi') => (stage === 2 ? col === 'lo' : stage === 3 ? col === 'hi' : true)
    const mid = stage === 2 || stage === 3 ? 0.3 : 1
    const o = (col: 'lo' | 'hi') => ({ opacity: hot(col) ? 1 : 0.3, transition: 'opacity 0.5s' })
    const cell = (col: 'lo' | 'hi', row: 'a' | 's') => {
        const v = row === 'a' ? (col === 'lo' ? est.aLo : est.aHi) : (col === 'lo' ? est.sLo : est.sHi)
        const known = row === 'a' ? (col === 'lo' ? stage >= 1 : stage >= 2) : (col === 'lo' ? stage >= 3 : stage >= 4)
        const c = row === 'a' ? C_BLUE : C_ORANGE
        const n = String(v).length
        const digits = row === 'a' ? 3 : Math.max(n, 2)
        return <div style={o(col)}>{known ? <Val v={v} c={c} /> : <Unknown n={digits} variant={variant} />}</div>
    }
    const rowGrid = 'grid w-full max-w-[340px] grid-cols-[auto_auto_1fr_auto_auto] items-end justify-items-center gap-1.5'
    if (variant === 'clamp') {
        return (
            <div className={`flex w-full flex-col items-center ${compact ? 'gap-2' : 'gap-4'}`}>
                <div className="flex w-full max-w-[380px] items-stretch justify-center gap-0">
                    <motion.div className="flex items-center" animate={{ x: [0, 6, 0] }} transition={{ repeat: 2, duration: 0.9 }}>
                        <div className="flex flex-col items-center gap-1 pr-1">{cell('lo', 'a')}<span className="text-xl font-black" style={{ color: C_BLUE }}>▶</span></div>
                        <div className="h-24 w-3 rounded-sm" style={{ background: C_BLUE }} />
                    </motion.div>
                    <div className="flex min-w-[120px] flex-col items-center justify-end gap-1 border-y-2 border-[#3A4F5A] px-2" style={{ opacity: mid, transition: 'opacity 0.5s' }}>
                        <Tag c={C_BLUE}>A</Tag><Blanks />
                    </div>
                    <motion.div className="flex items-center" animate={{ x: [0, -6, 0] }} transition={{ repeat: 2, duration: 0.9 }}>
                        <div className="h-24 w-3 rounded-sm" style={{ background: C_BLUE }} />
                        <div className="flex flex-col items-center gap-1 pl-1">{cell('hi', 'a')}<span className="text-xl font-black" style={{ color: C_BLUE }}>◀</span></div>
                    </motion.div>
                </div>
                {showS && (
                    <div className={rowGrid}>
                        {cell('lo', 's')}<Le />
                        <div className="flex flex-col items-center" style={{ opacity: mid, transition: 'opacity 0.5s' }}><Tag c={C_ORANGE}>S</Tag><span className="mt-1 text-sm font-black text-[#9AA9B4]">сумма цифр</span></div>
                        <Le />{cell('hi', 's')}
                    </div>
                )}
            </div>
        )
    }
    if (variant === 'scale') {
        return (
            <div className={`flex w-full flex-col items-center ${compact ? 'gap-2' : 'gap-4'}`}>
                <div className="relative w-full max-w-[380px] px-2 pt-2">
                    <div className="flex items-end justify-between">{cell('lo', 'a')}{cell('hi', 'a')}</div>
                    <div className="relative mt-1 h-1.5 w-full rounded-full bg-[#3A4F5A]">
                        <div className="absolute -left-1 -top-2 h-5 w-2 rounded-sm" style={{ background: C_BLUE }} />
                        <div className="absolute -right-1 -top-2 h-5 w-2 rounded-sm" style={{ background: C_BLUE }} />
                        <div className="absolute left-1/2 -top-7 -translate-x-1/2" style={{ opacity: mid, transition: 'opacity 0.5s' }}><Tag c={C_BLUE}>A</Tag></div>
                        <div className="absolute left-1/2 top-3 -translate-x-1/2" style={{ opacity: mid, transition: 'opacity 0.5s' }}><Blanks /></div>
                    </div>
                    <div className="h-16" />
                </div>
                {showS && (
                    <div className={rowGrid}>
                        {cell('lo', 's')}<Le />
                        <div className="flex flex-col items-center" style={{ opacity: mid, transition: 'opacity 0.5s' }}><Tag c={C_ORANGE}>S</Tag><span className="mt-1 text-sm font-black text-[#9AA9B4]">сумма цифр</span></div>
                        <Le />{cell('hi', 's')}
                    </div>
                )}
            </div>
        )
    }
    return (
        <div className={`flex w-full flex-col items-center ${compact ? 'gap-2' : 'gap-4'}`}>
            <div className={rowGrid}>
                {cell('lo', 'a')}<Le />
                <div className="flex flex-col items-center gap-1" style={{ opacity: mid, transition: 'opacity 0.5s' }}>
                    <Tag c={C_BLUE}>A</Tag>
                    {variant === 'cells' ? <Cells c="#F2F7FB" /> : <Blanks />}
                </div>
                <Le />{cell('hi', 'a')}
            </div>
            {showS && (
                <div className={rowGrid}>
                    {cell('lo', 's')}<Le />
                    <div className="flex flex-col items-center" style={{ opacity: mid, transition: 'opacity 0.5s' }}>
                        <Tag c={C_ORANGE}>S</Tag>
                        <span className="mt-1 text-sm font-black text-[#9AA9B4]">сумма цифр</span>
                    </div>
                    <Le />{cell('hi', 's')}
                </div>
            )}
        </div>
    )
}

// Крупный баннер приёма: не «фишка задачи» с ключиком, а объявление посреди экрана.
// Две скобки-тиски съезжаются на слова, как зажим числа с двух сторон.
export const MethodBanner = ({ title = ['МЕТОД', 'ОЦЕНКИ'] }: { title?: [string, string] }) => (
    <motion.div className="relative w-full overflow-hidden rounded-3xl border-2 px-4 py-5 text-center"
        style={{ borderColor: GOLD, background: 'linear-gradient(135deg, #2A2540 0%, #171F25 70%)' }}
        initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11 }}>
        <motion.div className="absolute inset-y-3 left-3 w-3 rounded-sm" style={{ background: C_PRIME }} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35, type: 'spring', stiffness: 200, damping: 12 }} />
        <motion.div className="absolute inset-y-3 right-3 w-3 rounded-sm" style={{ background: C_PRIME }} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35, type: 'spring', stiffness: 200, damping: 12 }} />
        <div className="text-[44px] font-black leading-[0.95] tracking-wide text-[#F2F7FB] md:text-5xl">{title[0]}</div>
        <div className="text-[44px] font-black leading-[0.95] tracking-wide md:text-5xl" style={{ color: GOLD }}>{title[1]}</div>
    </motion.div>
)

const Fade = ({ children }: { children: React.ReactNode }) => (
    <motion.div className="w-full" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{children}</motion.div>
)

// Всё вступление и игра — одна часть: ничего из только что написанного не бледнеет, пока ученик отвечает.
const Estimate = ({ est, done }: { est: Est; done: () => void }) => {
    const [phase, setPhase] = useState(0)   // 0 строка, 1 баннер, 2 подпись, 3 рисунок и вопросы
    const [stage, setStage] = useState(0)
    useEffect(() => {
        const ms = [1300, 1500, 1500][phase]
        if (ms === undefined) return
        const t = setTimeout(() => setPhase(phase + 1), ms)
        return () => clearTimeout(t)
    }, [phase])
    useEffect(() => {
        if (stage !== 4) return
        const t = setTimeout(done, 1500)
        return () => clearTimeout(t)
    }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps
    const rounds = [
        cr('Какое трёхзначное число самое маленькое?', [String(est.aLo), '99', '101', '10'], 'Первое после 99'),
        cr('Какое трёхзначное число самое большое?', [String(est.aHi), '1000', '990', '900'], 'Все девятки'),
        cr(`Чему равна сумма цифр числа ${est.aLo}?`, [String(est.sLo), '0', String(est.aLo)], '1 + 0 + 0'),
        cr(`Чему равна сумма цифр числа ${est.aHi}?`, [String(est.sHi), '9', '18', '81'], '9 + 9 + 9'),
    ]
    return (
        <div className="flex w-full flex-col items-center gap-4">
            <div className="w-full text-center text-lg font-black text-[#F2F7FB]">Число <Tag c={C_BLUE}>A</Tag> не знаем.<br />Оценим его</div>
            {phase >= 1 && <MethodBanner />}
            {phase >= 2 && <Fade><div className="w-full text-center text-lg font-black text-[#F2F7FB]">Зажмём число <Tag c={C_BLUE}>A</Tag> между двумя границами:<br /><span style={{ color: GOLD }}>снизу и сверху</span></div></Fade>}
            {phase >= 3 && <Fade><EstFig stage={stage} est={est} /></Fade>}
            {phase >= 3 && stage < 4 && <ChoiceGame key={stage} rounds={[rounds[stage]]} onDone={() => setTimeout(() => setStage(stage + 1), 900)} />}
        </div>
    )
}

export const estimateGame = (est: Est): Part => ({ t: 'custom', keep: true, render: (done) => <Estimate est={est} done={done} /> })
export const estFig = (est: Est): Part => ({ t: 'fig', node: <EstFig stage={4} est={est} compact /> })
export const EST_3DIGIT: Est = { aLo: 100, aHi: 999, sLo: 1, sHi: 27 }
