'use client'

// «Метод оценки» для ЕГЭ 19: число зажимаем между двумя границами. Сверху остаётся черновик (EstFig),
// в решении пунктов он стоит как рисунок, а не переписывается условием заново.
// Варианты оформления границ (EstVariant) — на странице /test-estimate; в уроках 'cells' (выбор пользователя 2026-12-22).

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { withStickers } from '@/components/geometry/ege-task-card'
import { ChoiceGame } from '@/components/geometry/scene-engine'
import type { Part } from '@/components/geometry/scene-engine'
import { C_BLUE, C_ORANGE, C_PRIME, cr } from './numKit'

export type Est = { aLo: number; aHi: number; sLo: number; sHi: number }
export type EstVariant = 'blanks' | 'cells' | 'clamp' | 'scale'
export const EST_VARIANT: EstVariant = 'cells'
const INK = '#10181C'
const GOLD = '#F2C35B'

export const Tag = ({ c, children, big }: { c: string; children: React.ReactNode; big?: boolean }) => (
    <span className={`rounded-[4px] font-black ${big ? 'px-[10px] py-[1px] text-4xl' : 'px-[6px]'}`} style={{ background: c, color: INK }}>{children}</span>
)
const Le = ({ o = 1 }: { o?: number }) => <span className="px-1 text-5xl font-black leading-none text-[#F2F7FB]" style={{ opacity: o, transition: 'opacity 0.5s' }}>≤</span>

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
// pulse — на это число сейчас смотрим (о нём вопрос): оно слегка «дышит»
const Val = ({ v, c, pulse }: { v: number; c: string; pulse?: boolean }) => (
    <motion.div key={v} initial={{ y: -46, scale: 1.5, opacity: 0 }} animate={pulse ? { y: 0, scale: [1, 1.14, 1], opacity: 1 } : { y: 0, scale: 1, opacity: 1 }}
        transition={pulse ? { repeat: Infinity, duration: 1.2, ease: 'easeInOut' } : { type: 'spring', stiffness: 260, damping: 14 }}
        className="flex h-14 items-center justify-center rounded-xl px-3 text-3xl font-black" style={{ background: c, color: INK }}>{v}</motion.div>
)
// Неизвестная граница: пустые места под все цифры; ищем именно её — подпрыгивает вверх-вниз
const Unknown = ({ n, variant, active }: { n: number; variant: EstVariant; active?: boolean }) => (
    <motion.div className="flex flex-col items-center" animate={active ? { y: [0, -8, 0] } : { y: 0 }} transition={active ? { repeat: Infinity, duration: 1.1, ease: 'easeInOut' } : undefined}>
        {variant === 'cells' ? <Cells n={n} c={C_PRIME} /> : <Blanks n={n} c={C_PRIME} size="sm" />}
    </motion.div>
)

// три части: левая граница | число | правая граница; знак ≤ стоит по центру промежутка между соседями
const Row = ({ lo, hi, mid, oLo, oHi, midO }: { lo: React.ReactNode; hi: React.ReactNode; mid: React.ReactNode; oLo: number; oHi: number; midO: number }) => (
    <div className="grid w-full max-w-[380px] grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center">{lo}<div className="flex flex-1 justify-center"><Le o={oLo} /></div></div>
        <div className="flex flex-col items-center" style={{ opacity: midO, transition: 'opacity 0.5s' }}>{mid}</div>
        <div className="flex items-center"><div className="flex flex-1 justify-center"><Le o={oHi} /></div>{hi}</div>
    </div>
)

// stage: 0 нижняя граница A, 1 верхняя, 2 сумма цифр слева, 3 справа, 4 готово
// stage — какие границы уже на месте; focus — о какой границе сейчас вопрос (по умолчанию как stage): она яркая и подпрыгивает, остальное бледное
export const EstFig = ({ stage, focus, est, compact, variant = EST_VARIANT, rows = 'both' }: { stage: number; focus?: number; est: Est; compact?: boolean; variant?: EstVariant; rows?: 'a' | 's' | 'both' }) => {
    const f = focus ?? stage
    const showS = rows !== 'a' && (rows === 's' || stage >= 2)
    const showA = rows !== 's'
    const hot = (col: 'lo' | 'hi') => (f >= 4 ? true : f === 0 || f === 2 ? col === 'lo' : col === 'hi')
    const mid = f <= 3 ? 0.3 : 1
    const oc = (col: 'lo' | 'hi') => (hot(col) ? 1 : 0.3)
    const o = (col: 'lo' | 'hi') => ({ opacity: oc(col), transition: 'opacity 0.5s' })
    const cell = (col: 'lo' | 'hi', row: 'a' | 's') => {
        const v = row === 'a' ? (col === 'lo' ? est.aLo : est.aHi) : (col === 'lo' ? est.sLo : est.sHi)
        const known = row === 'a' ? (col === 'lo' ? stage >= 1 : stage >= 2) : (col === 'lo' ? stage >= 3 : stage >= 4)
        const c = row === 'a' ? C_BLUE : C_ORANGE
        const digits = row === 'a' ? 3 : 1   // у суммы цифр длину не подсказываем: везде одна клетка
        const active = !known && f === (row === 'a' ? (col === 'lo' ? 0 : 1) : (col === 'lo' ? 2 : 3))
        const refd = known && row === 'a' && ((f === 2 && col === 'lo') || (f === 3 && col === 'hi'))   // о сумме цифр этого числа спрашиваем
        return <div data-est={`${row}-${col}`} style={o(col)}>{known ? <Val v={v} c={c} pulse={refd} /> : <Unknown n={digits} variant={variant} active={active} />}</div>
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
        <div className={`flex w-full flex-col items-center ${compact ? 'gap-2' : 'gap-5'}`}>
            {showA && <Row lo={cell('lo', 'a')} hi={cell('hi', 'a')} oLo={oc('lo')} oHi={oc('hi')} midO={mid} mid={<Tag c={C_BLUE} big>A</Tag>} />}
            {showS && <Row lo={cell('lo', 's')} hi={cell('hi', 's')} oLo={oc('lo')} oHi={oc('hi')} midO={mid} mid={<><Tag c={C_ORANGE} big>S</Tag><span className="mt-1 text-lg font-black text-[#C7D2DA]">сумма цифр</span></>} />}
        </div>
    )
}

// Крупный баннер приёма: не «фишка задачи» с ключиком, а объявление посреди экрана.
// Две стенки-тиски с обеих сторон слов: слова сжимаются и распрямляются (пауза, и снова) — число зажимают между границами.
const SQUEEZE = 0.78
export const MethodBanner = ({ title = ['МЕТОД', 'ОЦЕНКИ'], squeeze = true }: { title?: [string, string]; squeeze?: boolean }) => {
    const ref = useRef<HTMLDivElement>(null)
    const [d, setD] = useState(0)
    useEffect(() => { if (ref.current) setD(ref.current.offsetWidth * (1 - SQUEEZE) / 2) }, [])
    const t = { duration: 4.4, times: [0, 0.13, 0.3, 1], ease: 'easeInOut' as const, repeat: Infinity, delay: 1.5 }
    return (
        <motion.div className="relative w-full overflow-hidden rounded-3xl border-2 px-4 py-5 text-center"
            style={{ borderColor: GOLD, background: 'linear-gradient(135deg, #2A2540 0%, #171F25 70%)' }}
            initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11 }}>
            <div className="mx-auto flex w-fit items-stretch gap-2">
                <motion.div className="w-3 rounded-sm" style={{ background: C_PRIME }} animate={squeeze ? { x: [0, d, 0, 0] } : undefined} transition={t} />
                <motion.div ref={ref} animate={squeeze ? { scaleX: [1, SQUEEZE, 1, 1] } : undefined} transition={t}>
                    <div className="text-[44px] font-black leading-[0.95] tracking-wide text-[#F2F7FB] md:text-5xl">{title[0]}</div>
                    <div className="text-[44px] font-black leading-[0.95] tracking-wide md:text-5xl" style={{ color: GOLD }}>{title[1]}</div>
                </motion.div>
                <motion.div className="w-3 rounded-sm" style={{ background: C_PRIME }} animate={squeeze ? { x: [0, -d, 0, 0] } : undefined} transition={t} />
            </div>
        </motion.div>
    )
}

const Fade = ({ children }: { children: React.ReactNode }) => (
    <motion.div className="w-full" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{children}</motion.div>
)

// Всё вступление и игра — одна часть: ничего из только что написанного не бледнеет, пока ученик отвечает.
type Flight = { v: string; sx: number; sy: number; tx: number; ty: number; c: string }
const FLY_MS = 0.85

const Estimate = ({ est, from, to, done }: { est: Est; from: number; to: number; done: () => void }) => {
    const [phase, setPhase] = useState(from === 0 ? 0 : 3)   // 0 строка, 1 баннер, 2 подпись, 3 рисунок и вопросы
    const [q, setQ] = useState(from)        // номер вопроса (о какой границе спрашиваем)
    const [shown, setShown] = useState(from)   // сколько границ уже «приземлилось» на место
    const [fly, setFly] = useState<Flight | null>(null)
    useEffect(() => {
        const ms = [1300, 1500, 1500][phase]
        if (ms === undefined) return
        const t = setTimeout(() => setPhase(phase + 1), ms)
        return () => clearTimeout(t)
    }, [phase])
    useEffect(() => {
        if (q !== to) return
        const t = setTimeout(done, 1500)
        return () => clearTimeout(t)
    }, [q]) // eslint-disable-line react-hooks/exhaustive-deps
    const rounds = [
        cr('Какое трёхзначное число самое маленькое?', [String(est.aLo), '99', '101', '10'], 'Первое после 99'),
        cr('Какое трёхзначное число самое большое?', [String(est.aHi), '1000', '990', '900'], 'Все девятки'),
        cr(`Чему равна сумма цифр числа ${est.aLo}?`, [String(est.sLo), '0', String(est.aLo)], '1 + 0 + 0'),
        cr(`Чему равна сумма цифр числа ${est.aHi}?`, [String(est.sHi), '9', '18', '81'], '9 + 9 + 9'),
    ]
    const TARGET = ['a-lo', 'a-hi', 's-lo', 's-hi']
    const VALUE = [est.aLo, est.aHi, est.sLo, est.sHi]
    // верный ответ вылетает из кнопки по дуге в свою клетку, и только потом там появляется число
    const onPick = (_r: number, rect?: DOMRect) => {
        const el = document.querySelector(`[data-est="${TARGET[q]}"]`)
        if (!rect || !el) { setShown(q + 1); return }
        const tr = el.getBoundingClientRect()
        setFly({ v: String(VALUE[q]), sx: rect.left + rect.width / 2, sy: rect.top + rect.height / 2, tx: tr.left + tr.width / 2, ty: tr.top + tr.height / 2, c: q < 2 ? C_BLUE : C_ORANGE })
    }
    return (
        <div className="flex w-full flex-col items-center gap-4">
            {from === 0 && <div className="w-full text-center text-3xl font-black leading-tight text-[#F2F7FB]">Число <Tag c={C_BLUE}>A</Tag> не знаем.<br />Оценим его</div>}
            {from === 0 && phase >= 1 && <MethodBanner />}
            {from === 0 && phase >= 2 && <Fade><div className="w-full text-center text-2xl font-black leading-tight text-[#F2F7FB]">Зажмём число <Tag c={C_BLUE}>A</Tag> между двумя границами:<br /><span style={{ color: GOLD }}>снизу и сверху</span></div></Fade>}
            {phase >= 3 && <Fade><EstFig stage={shown} focus={q >= to ? 4 : q} est={est} rows={from === 0 ? (to === 4 ? 'both' : 'a') : 's'} /></Fade>}
            {phase >= 3 && q < to && <ChoiceGame key={q} rounds={[rounds[q]]} onPick={onPick} onDone={() => setQ(q + 1)} />}
            {fly && (
                <motion.div className="pointer-events-none fixed z-[70] flex h-12 items-center justify-center rounded-xl px-3 text-2xl font-black"
                    style={{ left: fly.sx, top: fly.sy, background: fly.c, color: INK, translateX: '-50%', translateY: '-50%' }}
                    initial={{ x: 0, y: 0, scale: 1 }}
                    animate={{ x: fly.tx - fly.sx, y: [0, Math.min(0, fly.ty - fly.sy) * 0.5 - 70, fly.ty - fly.sy], scale: [1, 1.25, 1] }}
                    transition={{ duration: FLY_MS, x: { ease: 'easeInOut' }, y: { times: [0, 0.5, 1], ease: ['easeOut', 'easeIn'] }, scale: { times: [0, 0.5, 1] } }}
                    onAnimationComplete={() => { setFly(null); setShown((s0) => s0 + 1) }}>{fly.v}</motion.div>
            )}
        </div>
    )
}

// from..to — какие вопросы задаём: 0–2 границы A (сцена «Метод оценки»), 2–4 границы S (сцена «Сумма цифр»)
export const estimateGame = (est: Est, from = 0, to = 4): Part => ({ t: 'custom', keep: true, render: (done) => <Estimate est={est} from={from} to={to} done={done} /> })
// Строка-вывод со стикерами-буквами: появляется, держится ~1,2 с и идёт дальше
const AutoGo = ({ ms, done }: { ms: number; done: () => void }) => {
    useEffect(() => { const t = setTimeout(done, ms); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}
export const line = (text: string): Part => ({
    t: 'custom', plain: true, keep: true,
    render: (done) => <><Fade><div className="w-full whitespace-pre-line text-center text-2xl font-black leading-tight text-[#F2F7FB]">{withStickers(text)}</div></Fade><AutoGo ms={1500} done={done} /></>,
})
// баннер приёма без анимации сжатия (для других приёмов: «остатки на 9» и т.п.)
export const bannerPart = (title: [string, string]): Part => ({ t: 'custom', plain: true, keep: true, render: (done) => <><MethodBanner title={title} squeeze={false} /><AutoGo ms={1600} done={done} /></> })
export const estFig = (est: Est): Part => ({ t: 'fig', node: <EstFig stage={4} est={est} compact /> })
export const EST_3DIGIT: Est = { aLo: 100, aHi: 999, sLo: 1, sHi: 27 }
