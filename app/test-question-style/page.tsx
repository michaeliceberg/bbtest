'use client'

// Примерка: как выделить вопрос сцены, чтобы глаз ученика падал на него, и какие два цвета брать для наклонной и линии
// (первая сцена урока 532 «ТТП в кубе»).

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const PAIRS = [
    { id: 'now', name: 'Было раньше', a: '#C385F7', b: '#38BDF8' },
    { id: 'orange', name: 'Фиолетовый и оранжевый (стоит в уроках)', a: '#C385F7', b: '#FF9F2E' },
    { id: 'green', name: 'Фиолетовый и салатовый', a: '#C385F7', b: '#9BE22D' },
    { id: 'pink', name: 'Малиновый и голубой', a: '#F0508C', b: '#46D6FF' },
    { id: 'blue', name: 'Синий и жёлтый', a: '#4F8DFD', b: '#FFD43B' },
]
const STYLES = [
    { id: 'dim', name: '1. Остальное гаснет', hint: 'Прошлые строки бледнеют, вопрос крупнее. Ничего лишнего' },
    { id: 'frame', name: '2. Бледная рамка', hint: 'Тихая рамка с подписью «Вопрос»' },
    { id: 'underline', name: '3. Черта от руки', hint: 'Под ключевым словом прорисовывается линия' },
    { id: 'dashed', name: '4. Пунктир снизу', hint: 'Весь вопрос на пунктирной черте' },
    { id: 'marker', name: '5. Маркер', hint: 'Ключевое слово залито светлым маркером' },
    { id: 'badge', name: '6. Значок вопроса', hint: 'Мягкая плашка и знак вопроса, который один раз подпрыгивает' },
    { id: 'mix', name: '7. Гаснет и черта', hint: 'Стоит в уроках стереометрии: первый и третий вместе' },
] as const
type StyleId = (typeof STYLES)[number]['id']

const Mark = ({ color, children }: { color: string; children: React.ReactNode }) => (
    <span className="rounded-[3px] px-[3px] font-black text-[#10181C]" style={{ backgroundColor: color }}>{children}</span>
)

const Cube = ({ a, b, step }: { a: string; b: string; step: number }) => (
    <svg viewBox="0 0 300 232" className="mx-auto w-full max-w-[300px]" fill="none" strokeLinecap="round">
        <path d="M40 180L116 136H276L200 180Z" fill="#E9D8A6" fillOpacity={0.2} />
        <g stroke="#7A858E" strokeWidth={2.4}>
            <path d="M40 60H200V180H40ZM40 60L116 16H276L200 60M276 16V136L200 180" />
            <path d="M40 180L116 136H276M116 136V16" strokeDasharray="6 7" opacity={0.7} />
        </g>
        {step >= 2 && <motion.path d="M40 60L200 180" stroke={a} strokeWidth={6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />}
        {step >= 3 && <motion.path d="M176 194L298 123" stroke={b} strokeWidth={6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />}
        {step >= 3 && <circle cx={200} cy={180} r={5.5} fill="#F2F7FB" />}
    </svg>
)

const Drawn = ({ color, children }: { color: string; children: React.ReactNode }) => (
    <span className="relative inline-block font-black">
        {children}
        <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible" fill="none">
            <motion.path d="M3 8C50 3 120 2 197 6" stroke={color} strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.35, duration: 0.55, ease: 'easeOut' }} />
        </svg>
    </span>
)

const Question = ({ style }: { style: StyleId }) => {
    const word = 'перпендикулярны'
    const pop = { initial: { opacity: 0, y: 10, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: 'spring' as const, bounce: 0.45 } }
    if (style === 'frame') return (
        <motion.div {...pop} className="relative mt-2 rounded-2xl border-2 border-[#4A5A63] bg-[#1B252B] px-5 py-3.5 text-center text-xl">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#161F23] px-2 text-[10px] font-black uppercase tracking-wide text-[#9AA7B0]">Вопрос</span>
            Они <b className="font-black">{word}</b>?
        </motion.div>
    )
    if (style === 'underline' || style === 'mix') return (
        <motion.p {...pop} className={cn('pb-2 text-center', style === 'mix' ? 'text-2xl' : 'text-xl')}>Они <Drawn color="#FFD43B">{word}</Drawn>?</motion.p>
    )
    if (style === 'dashed') return (
        <motion.p {...pop} className="border-b-[3px] border-dashed border-[#FFD43B] px-1 pb-1.5 text-center text-xl">Они <b className="font-black">{word}</b>?</motion.p>
    )
    if (style === 'marker') return (
        <motion.p {...pop} className="text-center text-xl">Они <Mark color="#F2F7FB">{word}</Mark>?</motion.p>
    )
    if (style === 'badge') return (
        <motion.div {...pop} className="flex items-center gap-3 rounded-2xl bg-[#232F35] py-3 pl-3 pr-5 text-xl">
            <motion.span initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: 'spring', bounce: 0.65 }} className="shrink-0">
                <HelpCircle className="h-8 w-8 text-[#FFD43B]" strokeWidth={2.4} />
            </motion.span>
            <span>Они <b className="font-black">{word}</b>?</span>
        </motion.div>
    )
    return <motion.p {...pop} className="text-center text-2xl">Они <b className="font-black">{word}</b>?</motion.p>
}

export default function TestQuestionStylePage() {
    const [style, setStyle] = useState<StyleId>('mix')
    const [pair, setPair] = useState('orange')
    const [run, setRun] = useState(0)
    const [step, setStep] = useState(0)
    useEffect(() => {
        setStep(0)
        const timers = [300, 1000, 1900, 3200].map((t, i) => setTimeout(() => setStep(i + 1), t))
        return () => timers.forEach(clearTimeout)
    }, [run, style, pair])
    const c = PAIRS.find((p) => p.id === pair)!
    const current = STYLES.find((s) => s.id === style)!
    const dims = style === 'dim' || style === 'mix'
    const line = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } }
    return (
        <div className="min-h-screen bg-[#161F23] px-4 pb-56 pt-3 text-[#F2F7FB]">
            <div className="mx-auto flex max-w-xl flex-col gap-3">
                <div>
                    <h1 className="text-base font-black">{current.name}</h1>
                    <p className="text-xs font-bold text-[#72838D]">{current.hint}</p>
                </div>
                <div key={`${style}-${pair}-${run}`} className="flex flex-col items-center gap-3">
                    <Cube a={c.a} b={c.b} step={step} />
                    <div className={cn('flex flex-col items-center gap-3 text-lg transition-opacity duration-700', dims && step >= 4 && 'opacity-35')}>
                        {step >= 1 && <motion.p {...line}><Mark color="#C9BE97">Пол</Mark> — наша плоскость</motion.p>}
                        {step >= 2 && <motion.p {...line}>Из угла пола идёт <Mark color={c.a}>наклонная</Mark></motion.p>}
                        {step >= 3 && <motion.p {...line}>По ребру пола идёт <Mark color={c.b}>линия</Mark></motion.p>}
                    </div>
                    <div className="flex min-h-[76px] items-center justify-center">{step >= 4 && <Question style={style} />}</div>
                    {step >= 4 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="w-full">
                            <button type="button" className="h-14 w-full rounded-2xl border-b-4 border-[#6E9A2E] bg-[#A1D151] text-base font-black text-[#10181C] active:translate-y-[4px] active:border-b-0">Смотрим на тень</button>
                        </motion.div>
                    )}
                </div>
            </div>
            <div className="fixed inset-x-0 bottom-0 border-t-2 border-[#34424A] bg-[#161F23] px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
                <div className="mx-auto flex max-w-xl flex-col gap-2">
                    <div className="grid grid-cols-7 gap-1.5">
                        {STYLES.map((s, i) => (
                            <button key={s.id} type="button" onClick={() => { setStyle(s.id); setRun((r) => r + 1) }}
                                className={cn('h-11 rounded-xl border-b-4 font-black active:translate-y-[4px] active:border-b-0', style === s.id ? 'border-[#6E9A2E] bg-[#A1D151] text-[#10181C]' : 'border-[#141C20] bg-[#34424A]')}>{i + 1}</button>
                        ))}
                    </div>
                    <div className="text-center text-xs font-bold text-[#9AA7B0]">Цвета: {c.name}</div>
                    <div className="flex gap-2">
                        {PAIRS.map((p) => (
                            <button key={p.id} type="button" aria-label={p.name} onClick={() => { setPair(p.id); setRun((r) => r + 1) }}
                                className={cn('flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border-2', pair === p.id ? 'border-[#F2F7FB] bg-[#232F35]' : 'border-[#34424A]')}>
                                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: p.a }} />
                                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: p.b }} />
                            </button>
                        ))}
                        <button type="button" onClick={() => setRun((r) => r + 1)} className="h-10 shrink-0 rounded-xl border-b-4 border-[#141C20] bg-[#34424A] px-3 text-sm font-black active:translate-y-[4px] active:border-b-0">Заново</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
