'use client'

// Анимации темы «Степени и корни» (уроки lib/scene-lessons/powers.tsx).
// Главное правило: яркое только то, на что сейчас смотрим, остальное бледнеет (Dim).
// Числа степеней не вычисляем: смысл урока — что такое степень, а не чему она равна.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame, Note, type ChoiceRound } from '@/components/geometry/scene-engine'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'

const BLUE = GGEGE_PALETTE.blue.button       // основание: кого умножаем
const PURPLE = GGEGE_PALETTE.purple.button   // показатель: сколько раз
const TEAL = GGEGE_PALETTE.teal.button
const INK = '#10181C'
const POP = { type: 'spring' as const, stiffness: 380, damping: 13 }
const DROP = { type: 'spring' as const, stiffness: 420, damping: 15 }

const Dim = ({ off, children, className }: { off: boolean; children: React.ReactNode; className?: string }) => (
    <div className={`transition-opacity duration-500 ${className ?? ''}`} style={{ opacity: off ? 0.22 : 1, filter: off ? 'grayscale(1)' : 'none' }}>{children}</div>
)
const Mark = ({ c, on, children }: { c: string; on: boolean; children: React.ReactNode }) => (
    <span className="inline-block rounded-[3px] px-[3px] transition-colors duration-300" style={{ backgroundColor: on ? c : 'transparent', color: on ? INK : undefined }}>{children}</span>
)
// Степень: основание и поднятый показатель
export const P = ({ b, e }: { b: React.ReactNode; e: React.ReactNode }) => (
    <span className="inline-flex items-start leading-none whitespace-nowrap"><span>{b}</span><span className="ml-0.5 -mt-[0.12em] text-[0.55em] leading-none">{e}</span></span>
)
const Slot = ({ active = true }: { active?: boolean }) => (
    <span className="inline-flex items-center justify-center min-w-[34px] h-[34px] px-1 rounded-lg border-2 border-dashed text-2xl align-middle" style={{ borderColor: PURPLE, opacity: active ? 1 : 0.4 }}>
        <span className={active ? 'animate-slot-label' : undefined} style={{ ['--slot-c' as string]: PURPLE } as React.CSSProperties}>?</span>
    </span>
)
const Btn = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
    <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={() => { playJustClick(); onClick() }}>{children}</button>
    </motion.div>
)

// Отложенные шаги: все таймеры гасятся при уходе со сцены
function useLater() {
    const list = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => () => list.current.forEach(clearTimeout), [])
    return (ms: number, f: () => void) => { list.current.push(setTimeout(f, ms)) }
}

// Ряд множителей: места зарезервированы сразу, множители падают по одному
const Factors = ({ base, n, shown, mark }: { base: React.ReactNode; n: number; shown: number; mark?: string }) => (
    <span className="inline-flex items-center whitespace-nowrap">
        {Array.from({ length: n }).map((_, i) => (
            <motion.span key={i} className="inline-flex items-center" initial={false}
                animate={i < shown ? { y: 0, scale: 1, opacity: 1 } : { y: -34, scale: 0.4, opacity: 0 }} transition={DROP}>
                {i > 0 && <span className="mx-[3px] text-[#9AA7B0]">·</span>}
                {mark ? <span className="rounded-[3px] px-[2px]" style={{ backgroundColor: mark, color: INK }}>{base}</span> : base}
            </motion.span>
        ))}
    </span>
)
function useDrip(later: ReturnType<typeof useLater>) {
    return (n: number, set: (v: number) => void, then: () => void, step = 320) => {
        for (let i = 1; i <= n; i++) later(i * step, () => set(i))
        later(n * step + 600, then)
    }
}

// Фигурная скобка под рядом множителей: бледная, дорисовывается; ширина = ширина ряда
const Brace = ({ w, on, color = PURPLE }: { w: number; on: boolean; color?: string }) => {
    const W = Math.max(w, 20), m = W / 2
    const d = `M1 1 C1 5 ${W * 0.2} 5 ${W * 0.4} 6 C${W * 0.46} 6 ${m - 2} 8 ${m} 11 C${m + 2} 8 ${W * 0.54} 6 ${W * 0.6} 6 C${W * 0.8} 5 ${W - 1} 5 ${W - 1} 1`
    return (
        <svg width={W} height={14} viewBox={`0 0 ${W} 12`} style={{ overflow: 'visible' }} aria-hidden>
            <motion.path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" initial={false}
                animate={{ pathLength: on ? 1 : 0, opacity: on ? 0.6 : 0 }} transition={{ duration: 0.7 }} />
        </svg>
    )
}
const BracedFactors = ({ base, n, shown, braceOn, color }: { base: React.ReactNode; n: number; shown: number; braceOn: boolean; color?: string }) => {
    const ref = useRef<HTMLSpanElement>(null)
    const [w, setW] = useState(0)
    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        setW(el.offsetWidth)
        const ro = new ResizeObserver(() => setW(el.offsetWidth))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    return (
        <span className="inline-flex flex-col items-center">
            <span ref={ref} className="inline-flex"><Factors base={base} n={n} shown={shown} /></span>
            <Brace w={w} on={braceOn} color={color} />
        </span>
    )
}

// ===== 1. Что значит степень =====
export const ExpandDemo = ({ b, n, words, onDone }: { b: string; n: number; words: string; onDone: () => void }) => {
    const later = useLater()
    const drip = useDrip(later)
    const [stage, setStage] = useState(0) // 0 кнопка, 1 основание, 2 показатель, 3 множители, 4 подсчёт
    const [shown, setShown] = useState(0)
    const go = () => {
        setStage(1)
        later(1500, () => setStage(2))
        later(3000, () => { setStage(3); drip(n, setShown, () => { setStage(4); later(2000, onDone) }) })
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-7xl font-black text-[#F2F7FB] flex items-start leading-none h-[86px]">
                <Dim off={stage === 2}><Mark c={BLUE} on={stage === 1}>{b}</Mark></Dim>
                <Dim off={stage === 1} className="ml-1 -mt-2 text-[0.55em]"><Mark c={PURPLE} on={stage === 2 || stage === 4}>{n}</Mark></Dim>
            </div>
            <div className="h-7 text-lg font-black text-[#F2F7FB]">
                {stage === 1 && <motion.span key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Mark c={BLUE} on>кого</Mark> умножаем</motion.span>}
                {(stage === 2 || stage === 3) && <motion.span key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Mark c={PURPLE} on>сколько раз</Mark> взять</motion.span>}
            </div>
            <div className="text-3xl font-black text-[#F2F7FB] h-[56px]"><BracedFactors base={b} n={n} shown={shown} braceOn={stage === 4} /></div>
            <div className="h-8">
                {stage === 4 && <motion.div initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: 0.7 }} className="text-xl font-black" style={{ color: PURPLE }}>{n} {words}</motion.div>}
            </div>
            {stage === 0 && <Btn onClick={go}>Раскрыть степень</Btn>}
        </div>
    )
}

// «Собери степень»: сколько множителей — решает ученик
export const CollectGame = ({ rounds, onDone }: { rounds: { b: string; n: number }[]; onDone: () => void }) => {
    const later = useLater()
    const [r, setR] = useState(0)
    const [count, setCount] = useState(1)
    const [state, setState] = useState<'idle' | 'bad' | 'ok'>('idle')
    const { b, n } = rounds[r]
    const check = () => {
        if (count !== n) { playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setState('bad'); return }
        setState('ok'); showAnswerMeme(true)
        later(1500, () => { if (r + 1 >= rounds.length) { onDone(); return } setR(r + 1); setCount(1); setState('idle') })
    }
    const sq = 'min-h-[56px] rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#161F23] text-xl font-black text-[#F2F7FB] disabled:opacity-40 active:border-b-2'
    return (
        <div className="w-full flex flex-col gap-3">
            <TrialDifficulty n={r + 1} total={rounds.length}>
                <div className="flex flex-col gap-2">
                    <TrialCounter n={r + 1} total={rounds.length} />
                    <div className="text-center text-xl font-black text-[#F2F7FB]">Собери <span className="text-5xl align-middle ml-1"><P b={b} e={<span style={{ color: PURPLE }}>{n}</span>} /></span></div>
                </div>
            </TrialDifficulty>
            <div className="min-h-[84px] flex flex-col items-center justify-center gap-1 text-3xl font-black text-[#F2F7FB]">
                <BracedFactors key={r} base={b} n={count} shown={count} braceOn color={state === 'ok' ? '#A1D151' : PURPLE} />
                <motion.span key={count} initial={{ scale: 1.8 }} animate={{ scale: 1 }} transition={POP} className="text-base" style={{ color: state === 'ok' ? '#A1D151' : TEAL }}>штук: {count}</motion.span>
            </div>
            {state !== 'ok' && <>
                <div className="drop-in-options grid grid-cols-2 gap-3">
                    <button type="button" className={sq} disabled={count <= 1} onClick={() => { playJustClick(); setState('idle'); setCount(count - 1) }}>убрать ·{b}</button>
                    <button type="button" className={sq} disabled={count >= 7} onClick={() => { playJustClick(); setState('idle'); setCount(count + 1) }}>добавить ·{b}</button>
                </div>
                <Btn onClick={check}>Проверить</Btn>
            </>}
            {state === 'bad' && <Note ok={false}>{count < n ? 'Маловато. Смотри на верхнее число' : 'Перебор. Лишние убирай'}</Note>}
            {state === 'ok' && <Note ok>Ровно {n}. Красота</Note>}
        </div>
    )
}

// ===== 2. Умножение: множители встают ровно под своей степенью =====
export const ProductDemo = ({ b, m, n, word, onDone }: { b: string; m: number; n: number; word: string; onDone: () => void }) => {
    const later = useLater()
    const drip = useDrip(later)
    const [stage, setStage] = useState(0) // 0 ждём левую, 1 падает, 2 ждём правую, 3 падает, 4 вопрос, 5 ответ
    const [a, setA] = useState(0)
    const [c, setC] = useState(0)
    const total = m + n
    const openLeft = () => { setStage(1); drip(m, setA, () => setStage(2)) }
    const openRight = () => { setStage(3); drip(n, setC, () => later(500, () => setStage(4))) }
    const options = Array.from(new Set([total, m * n, total + 1, total - 1])).slice(0, 3)
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="grid grid-cols-[auto_auto_auto] justify-center items-center gap-x-1.5 gap-y-2 text-[#F2F7FB] font-black">
                <Dim off={stage === 2 || stage === 3} className="justify-self-center text-6xl"><P b={b} e={<Mark c={PURPLE} on={stage === 1}>{m}</Mark>} /></Dim>
                <span className="text-4xl text-[#9AA7B0]">·</span>
                <Dim off={stage === 0 || stage === 1} className="justify-self-center text-6xl"><P b={b} e={<Mark c={PURPLE} on={stage === 3}>{n}</Mark>} /></Dim>
                <Dim off={stage === 2 || stage === 3} className="justify-self-center text-2xl"><Factors base={b} n={m} shown={a} /></Dim>
                <span className="text-2xl text-[#9AA7B0] transition-opacity" style={{ opacity: stage >= 3 ? 1 : 0 }}>·</span>
                <Dim off={stage === 1} className="justify-self-center text-2xl"><Factors base={b} n={n} shown={c} /></Dim>
            </div>
            <div className="min-h-[56px] flex items-center justify-center text-4xl font-black text-[#F2F7FB]">
                {stage === 5 && <motion.span initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} className="inline-flex items-center gap-2">
                    = <P b={b} e={<span style={{ color: PURPLE }}>{m} + {n}</span>} /> = <P b={b} e={<span style={{ color: '#A1D151' }}>{total}</span>} />
                </motion.span>}
            </div>
            {stage === 0 && <Btn onClick={openLeft}><span>Раскрыть левую</span></Btn>}
            {stage === 2 && <Btn onClick={openRight}><span>Раскрыть правую</span></Btn>}
            {stage >= 4 && <ChoiceGame onPick={() => setStage(5)} onDone={onDone} rounds={[{ prompt: `Сколько всего ${word}?`, options: options.map(String), correct: String(total), hint: 'Посчитай всё, что лежит в нижней строке' }]} />}
        </div>
    )
}

// ===== 3. Степень в степени: берём целый блок несколько раз =====
export const PowPowDemo = ({ b, inner, outer, onDone }: { b: string; inner: number; outer: number; onDone: () => void }) => {
    const later = useLater()
    const drip = useDrip(later)
    const [stage, setStage] = useState(0) // 0, 1 блок, 2 ждём, 3 копии, 4 вопрос, 5 ответ
    const [shown, setShown] = useState(0)
    const total = inner * outer
    const openInner = () => { setStage(1); setShown(1); later(1200, () => setStage(2)) }
    const openOuter = () => { setStage(3); drip(outer, (v) => setShown(Math.max(1, v)), () => setStage(4), 550) }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-6xl font-black text-[#F2F7FB] flex items-start leading-none h-[74px]">
                <Dim off={stage === 2 || stage === 3}><span>(<P b={b} e={<Mark c={TEAL} on={stage === 1}>{inner}</Mark>} />)</span></Dim>
                <Dim off={stage === 1} className="ml-1 -mt-3 text-[0.55em]"><Mark c={PURPLE} on={stage === 3}>{outer}</Mark></Dim>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-y-2 text-2xl font-black text-[#F2F7FB] min-h-[48px]">
                {Array.from({ length: outer }).map((_, i) => (
                    <motion.span key={i} className="inline-flex items-center" initial={false} animate={i < shown ? { y: 0, scale: 1, opacity: 1 } : { y: -30, scale: 0.4, opacity: 0 }} transition={DROP}>
                        {i > 0 && <span className="mx-1 text-[#9AA7B0]">·</span>}
                        <span className="inline-block rounded-xl border-2 px-1.5 py-0.5" style={{ borderColor: TEAL, backgroundColor: hexToRgba(TEAL, 0.12) }}><Factors base={b} n={inner} shown={inner} /></span>
                    </motion.span>
                ))}
            </div>
            <div className="min-h-[56px] flex items-center justify-center text-4xl font-black text-[#F2F7FB]">
                {stage === 5 && <motion.span initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP} className="inline-flex items-center gap-2">
                    = <P b={b} e={<span style={{ color: PURPLE }}>{inner} · {outer}</span>} /> = <P b={b} e={<span style={{ color: '#A1D151' }}>{total}</span>} />
                </motion.span>}
            </div>
            {stage === 0 && <Btn onClick={openInner}>Что в скобках?</Btn>}
            {stage === 2 && <Btn onClick={openOuter}>Взять блок {outer} раза</Btn>}
            {stage >= 4 && <ChoiceGame onPick={() => setStage(5)} onDone={onDone} rounds={[{ prompt: 'Сколько всего множителей?', options: Array.from(new Set([total, inner + outer, total + 2])).map(String), correct: String(total), hint: `${outer} блока, в каждом по ${inner}` }]} />}
        </div>
    )
}

// ===== 4. Деление: вычёркиваем пары =====
export const CutDemo = ({ b, top, bot, result, question, onDone }: { b: string; top: number; bot: number; result: React.ReactNode; question: ChoiceRound; onDone: () => void }) => {
    const later = useLater()
    const drip = useDrip(later)
    const pairs = Math.min(top, bot)
    const [stage, setStage] = useState(0) // 0 кнопка, 1 падают, 2 вычёркиваем, 3 вопрос, 4 итог
    const [a, setA] = useState(0)
    const [c, setC] = useState(0)
    const [cut, setCut] = useState(0)
    const open = () => { setStage(1); drip(top, setA, () => drip(bot, setC, () => setStage(2), 260), 260) }
    const cutOne = () => {
        const next = cut + 1
        setCut(next)
        if (next >= pairs) later(900, () => setStage(3))
    }
    const row = (n: number, shown: number) => (
        <span className="inline-flex items-center gap-1">
            {Array.from({ length: n }).map((_, i) => (
                <motion.span key={i} className="relative inline-flex w-7 justify-center" initial={false}
                    animate={i < shown ? { y: 0, scale: 1, opacity: i < cut ? 0.22 : 1 } : { y: -30, scale: 0.4, opacity: 0 }} transition={DROP}>
                    {b}
                    {i < cut && <svg viewBox="0 0 28 36" className="absolute inset-0 w-full h-full overflow-visible"><motion.line x1={2} y1={32} x2={26} y2={4} stroke="#DC605B" strokeWidth={4} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} /></svg>}
                </motion.span>
            ))}
        </span>
    )
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="grid grid-cols-[auto_auto] justify-center items-center gap-x-4 gap-y-1.5 text-[#F2F7FB] font-black">
                <span className="justify-self-center text-4xl"><P b={b} e={top} /></span>
                <span className="justify-self-start text-3xl h-10 flex items-center">{row(top, a)}</span>
                <span className="h-1 w-full rounded-full bg-[#F2F7FB]" />
                <span className="h-1 w-full rounded-full bg-[#F2F7FB] transition-opacity" style={{ opacity: stage >= 1 ? 1 : 0 }} />
                <span className="justify-self-center text-4xl"><P b={b} e={bot} /></span>
                <span className="justify-self-start text-3xl h-10 flex items-center">{row(bot, c)}</span>
            </div>
            <div className="min-h-[64px] flex items-center justify-center text-3xl font-black text-[#F2F7FB]">
                {stage === 4 && <motion.span initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>{result}</motion.span>}
            </div>
            {stage === 0 && <Btn onClick={open}>Раскрыть обе степени</Btn>}
            {stage === 2 && cut < pairs && <Btn onClick={cutOne}>Вычеркнуть пару ({cut} из {pairs})</Btn>}
            {stage >= 3 && <ChoiceGame onPick={() => setStage(4)} onDone={onDone} rounds={[question]} />}
        </div>
    )
}

// ===== 5. Корень: выносим группы из-под знака =====
export const RootPairDemo = ({ b, exp, k, onDone }: { b: string; exp: number; k: number; onDone: () => void }) => {
    const later = useLater()
    const groups = exp / k
    const [out, setOut] = useState(0)
    const pull = () => {
        const next = out + 1
        setOut(next)
        if (next >= groups) later(1800, onDone)
    }
    const all = out >= groups
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="flex items-end justify-center text-[#F2F7FB] font-black">
                {k > 2 && <span className="self-start text-xl -mr-1" style={{ color: PURPLE }}>{k}</span>}
                <span className="text-5xl leading-none">√</span>
                <span className="inline-flex items-center gap-1.5 border-t-4 border-[#F2F7FB] pt-2 px-1 text-2xl">
                    {Array.from({ length: groups }).map((_, g) => (
                        <span key={g} className="rounded-lg border-2 px-1 py-0.5 transition-opacity duration-500" style={{ borderColor: g === out ? TEAL : '#3A464E', opacity: g < out ? 0.2 : 1 }}>
                            <Factors base={b} n={k} shown={k} />
                        </span>
                    ))}
                </span>
            </div>
            <div className="min-h-[48px] flex items-center justify-center gap-2 text-3xl font-black text-[#F2F7FB]">
                {out > 0 && <><span>=</span><Factors base={b} n={groups} shown={out} mark={TEAL} /></>}
            </div>
            <div className="min-h-[52px] flex items-center justify-center text-3xl font-black text-[#F2F7FB]">
                {all && <motion.span initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...POP, delay: 0.7 }} className="inline-flex items-center gap-2">
                    = <P b={b} e={<span style={{ color: PURPLE }}>{exp} : {k}</span>} /> = <P b={b} e={<span style={{ color: '#A1D151' }}>{groups}</span>} />
                </motion.span>}
            </div>
            {!all && <Btn onClick={pull}>Вынести {k === 2 ? 'пару' : 'тройку'}</Btn>}
        </div>
    )
}

// ===== 6. «Собери показатель» из кнопок =====
export type ExpRound = { left: React.ReactNode; b: string; a: string; op: '+' | '−' | '·' | ':'; c: string }
export const ExpBuild = ({ rounds, onDone }: { rounds: ExpRound[]; onDone: () => void }) => {
    const later = useLater()
    const [r, setR] = useState(0)
    const [fill, setFill] = useState<string[]>([])
    const [state, setState] = useState<'idle' | 'bad' | 'ok'>('idle')
    const round = rounds[r]
    const signs = ['+', '−', '·', ':']
    const nums = Array.from(new Set([round.a, round.c])).sort((x, y) => Number(x) - Number(y))
    const pick = (v: string) => {
        if (state !== 'idle' || fill.length >= 3) return
        playJustClick()
        const f = [...fill, v]
        setFill(f)
        if (f.length < 3) return
        const [x, op, y] = f
        const swap = round.op === '+' || round.op === '·'
        const ok = op === round.op && ((x === round.a && y === round.c) || (swap && x === round.c && y === round.a))
        if (!ok) { setState('bad'); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); later(1700, () => { setFill([]); setState('idle') }); return }
        setState('ok'); showAnswerMeme(true)
        later(1400, () => { if (r + 1 >= rounds.length) { onDone(); return } setR(r + 1); setFill([]); setState('idle') })
    }
    const color = state === 'ok' ? '#A1D151' : state === 'bad' ? '#DC605B' : '#F2F7FB'
    const btn = 'min-h-[52px] rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#161F23] text-2xl font-black text-[#F2F7FB] active:border-b-2'
    return (
        <div className="w-full flex flex-col gap-3">
            <TrialDifficulty n={r + 1} total={rounds.length}>
                <div className="flex flex-col gap-2">
                    <TrialCounter n={r + 1} total={rounds.length} />
                    <div className="text-center text-lg font-black text-[#F2F7FB]">Собери показатель</div>
                </div>
            </TrialDifficulty>
            <motion.div key={r} animate={state === 'bad' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} className="flex flex-wrap items-center justify-center gap-2 text-4xl font-black text-[#F2F7FB] min-h-[100px]">
                {round.left}<span>=</span>
                <span className="inline-flex items-start">
                    {round.b}
                    <span className="-mt-5 ml-0.5 inline-flex items-center gap-0.5 text-2xl" style={{ color }}>
                        {[0, 1, 2].map((i) => fill[i] === undefined
                            ? <Slot key={i} active={i === fill.length} />
                            : <motion.span key={`${i}${fill[i]}`} initial={{ scale: 0.3, y: -24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={DROP} className="inline-block px-0.5">{fill[i]}</motion.span>)}
                    </span>
                </span>
            </motion.div>
            {state !== 'ok' && <div key={r} className="drop-in-options grid grid-cols-4 gap-2">
                {[...nums, ...signs].map((v) => <button key={v} type="button" className={btn} onClick={() => pick(v)}>{v}</button>)}
            </div>}
            {state === 'bad' && <Note ok={false}>Вспомни: что делаем с показателями?</Note>}
            {state === 'ok' && <Note ok>Собрано</Note>}
        </div>
    )
}
