'use client'

// Режим «по шагам» для задачника: точка максимума/минимума кубической функции (lib/guided/cubic.ts).
// cubicParts — те же шаги используются и в уроке тренажёра (lib/scene-lessons/extremum.tsx).

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SceneRunner, type Part } from '@/components/geometry/scene-engine'
import { walkthroughButtonClass, walkthroughButtonStyle } from '@/components/geometry/WalkthroughLog'
import { num, type CubicTask, parseCubic } from '@/lib/guided/cubic'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

const UP = GGEGE_PALETTE.blue.button
const DOWN = '#DC605B'
const POP = { type: 'spring' as const, stiffness: 320, damping: 12 }
const SIGNS = ['+', '−', '+']

// Прямая знаков производной: ученик ставит знак на каждом из трёх промежутков слева направо,
// потом под знаками рисуются стрелки (растёт / падает / растёт) и подписи «горка» и «яма».
export const SignLine = ({ roots, test, onDone }: { roots: [number, number]; test: string; onDone: () => void }) => {
    const [filled, setFilled] = useState(0)
    const [bad, setBad] = useState(0)
    const [show, setShow] = useState(false)
    const pick = (s: string) => {
        if (filled >= 3) return
        if (s !== SIGNS[filled]) { setBad((b) => b + 1); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); return }
        playJustClick(); setBad(0)
        setFilled(filled + 1)
        if (filled === 2) {
            showAnswerMeme(true)
            setTimeout(() => setShow(true), 600)
            setTimeout(onDone, 3200)
        }
    }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-center text-lg font-black text-[#F2F7FB]">Знак производной на прямой</div>
            <motion.div key={bad} animate={bad ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }} className="relative w-full max-w-[340px]">
                <div className="grid grid-cols-3">
                    {SIGNS.map((s, i) => (
                        <div key={i} className="flex h-12 items-center justify-center">
                            {i < filled
                                ? <motion.span initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}
                                    className="text-4xl font-black" style={{ color: s === '+' ? UP : DOWN }}>{s}</motion.span>
                                : <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-dashed text-2xl font-black"
                                    style={{ borderColor: i === filled ? GGEGE_PALETTE.purple.button : '#3A464E' }}>
                                    <span className={cn(i === filled ? 'animate-slot-label' : 'text-[#5B6770]')} style={{ ['--slot-c' as string]: GGEGE_PALETTE.purple.button } as React.CSSProperties}>?</span>
                                </span>}
                        </div>
                    ))}
                </div>
                <div className="relative h-[3px] w-full rounded-full bg-[#5B6770]">
                    {[1, 2].map((k) => <span key={k} className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F2C35B]" style={{ left: `${(k * 100) / 3}%` }} />)}
                </div>
                <div className="relative h-8">
                    {roots.map((r, k) => <span key={k} className="absolute top-1 -translate-x-1/2 text-xl font-black text-[#F2F7FB]" style={{ left: `${((k + 1) * 100) / 3}%` }}>{num(r)}</span>)}
                </div>
                <div className="grid grid-cols-3 h-14">
                    {show && SIGNS.map((s, i) => (
                        <svg key={i} viewBox="0 0 60 40" className="mx-auto h-12 w-16 overflow-visible" aria-label={s === '+' ? 'растёт' : 'падает'}>
                            <motion.path d={s === '+' ? 'M 6 34 L 54 6 M 54 6 L 40 7 M 54 6 L 51 19' : 'M 6 6 L 54 34 M 54 34 L 40 33 M 54 34 L 51 21'}
                                fill="none" stroke={s === '+' ? UP : DOWN} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
                                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: i * 0.55 }} />
                        </svg>
                    ))}
                </div>
                <div className="relative h-7">
                    {show && ['макс', 'мин'].map((w, k) => (
                        <motion.span key={w} initial={{ scale: 0, x: '-50%' }} animate={{ scale: 1, x: '-50%' }} transition={{ ...POP, delay: 1.9 + k * 0.3 }}
                            className="absolute top-0 rounded-[3px] px-[6px] text-base font-black text-[#10181C]"
                            style={{ left: `${((k + 1) * 100) / 3}%`, background: GGEGE_PALETTE.green.button }}>{w}</motion.span>
                    ))}
                </div>
            </motion.div>
            {filled < 3 && (
                <div className="drop-in-options grid w-full max-w-[240px] grid-cols-2 gap-3">
                    {['+', '−'].map((s) => (
                        <button key={s} type="button" onClick={() => pick(s)}
                            className="min-h-[60px] rounded-xl border-2 border-b-4 border-[#3A464E] bg-[#161F23] text-4xl font-black text-[#F2F7FB] active:border-b-2">{s}</button>
                    ))}
                </div>
            )}
            {bad > 0 && filled < 3 && <div className="w-full rounded-xl bg-[#DC605B22] px-4 py-2 text-center font-bold text-[#DC605B]">{test}</div>}
        </div>
    )
}

const uniq = (list: string[]) => Array.from(new Set(list))

/** Шаги решения одной задачи: что ищем → производная → корни → знаки → ответ. */
export function cubicParts(task: CubicTask): Part[] {
    const { kind, family, coef, free, roots, answer } = task
    const max = kind === 'max'
    const freeTex = `${free < 0 ? '-' : '+'} ${Math.abs(free)}`
    const lin = family === 'line'
    const fn = lin ? `y = x^3 - ${coef}x ${freeTex}` : `y = x^3 ${coef < 0 ? '-' : '+'} ${Math.abs(coef)}x^2 ${freeTex}`
    const text = `Найдите точку {{kind|${max ? 'максимума' : 'минимума'}}} функции $${fn}$.`
    const parts: Part[] = [
        { t: 'ege', num: 12, text, quiz: [{
            focus: 'kind', prompt: 'Что ищем?',
            options: ['$x$ на вершине горки', '$x$ на дне ямы', 'Значение $y$'],
            correct: max ? '$x$ на вершине горки' : '$x$ на дне ямы',
            hint: 'Точка — это x. Максимум — горка, минимум — яма', compact: true,
        }] },
        { t: 'say', text: `Берём производную. Одинокое $${Math.abs(free)}$ пропадает` },
    ]
    const a = roots[1]
    if (lin) {
        parts.push({ t: 'build', prompt: 'Собери производную', tpl: ["$y' =$", { s: 0 }, '$x^2 -$', { s: 1 }],
            chips: uniq(['3', String(coef), '2', String(Math.abs(free)), `${coef}x`]), slots: ['3', String(coef)],
            hint: `Степень 3 спускается вперёд. А $${coef}x$ превращается в число без $x$` })
        parts.push({ t: 'say', text: 'На вершине и на дне производная — ноль' })
        parts.push({ t: 'choice', rounds: [
            { prompt: `$3x^2 = ${coef}, \\quad x^2 = ?$`, options: uniq([`$${a * a}$`, `$${coef}$`, `$${coef - 3}$`, `$${coef * 3}$`]).slice(0, 3), correct: `$${a * a}$`, hint: `Раздели $${coef}$ на $3$` },
            { prompt: `$x^2 = ${a * a}, \\quad x = ?$`, options: uniq([`$\\pm ${a}$`, `$${a}$`, `$\\pm ${a === 1 ? 3 : a * a}$`]), correct: `$\\pm ${a}$`, hint: 'Корней два: с плюсом и с минусом' },
        ] })
    } else {
        const k = 2 * coef, s = coef < 0 ? '-' : '+'
        const r = roots[0] === 0 ? roots[1] : roots[0]
        parts.push({ t: 'build', prompt: 'Собери производную', tpl: ["$y' =$", { s: 0 }, `$x^2 ${s}$`, { s: 1 }, '$x$'],
            chips: uniq(['3', String(Math.abs(k)), String(Math.abs(coef)), '2', String(Math.abs(free))]), slots: ['3', String(Math.abs(k))],
            hint: `Степень спускается и умножается: $2 \\cdot ${Math.abs(coef)}$` })
        parts.push({ t: 'say', text: 'На вершине и на дне производная — ноль' })
        parts.push({ t: 'calc', tex: `x(3x ${s} ${Math.abs(k)}) = 0`, keep: true })
        parts.push({ t: 'choice', rounds: [{
            prompt: 'Какие корни?',
            options: uniq([`$0$ и $${r}$`, `$0$ и $${-r}$`, `$0$ и $${-k}$`, `$0$ и $${k}$`]).slice(0, 3),
            correct: `$0$ и $${r}$`, compact: true, hint: `Или $x = 0$, или скобка $3x ${s} ${Math.abs(k)}$ равна нулю`,
        }] })
    }
    parts.push({ t: 'custom', render: (done) => <SignLine roots={roots} test={lin ? `Подставь $x = 0$ в середину: получится минус. Края — плюс` : 'По краям плюс, между корнями минус'} onDone={done} /> })
    const other = max ? roots[1] : roots[0]
    parts.push({ t: 'choice', rounds: [{
        prompt: max ? 'Точка максимума' : 'Точка минимума',
        options: uniq([`$${answer}$`, `$${other}$`, `$${free}$`]), correct: `$${answer}$`,
        hint: max ? 'Максимум там, где плюс сменился на минус' : 'Минимум там, где минус сменился на плюс',
    }] })
    return parts
}

const FinishButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <motion.div className="w-full flex" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)} onClick={onClick}>{label}</button>
    </motion.div>
)

export const CubicGuided = ({ question, onComplete }: { question: string; onComplete: (allCorrect: boolean) => void }) => {
    const [parts] = useState(() => { const t = parseCubic(question); return t ? { list: cubicParts(t), answer: t.answer } : null })
    const [finished, setFinished] = useState(false)
    if (!parts) return null
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <SceneRunner parts={parts.list} onSettled={() => setFinished(true)} />
            {finished && <FinishButton label={`Ответ ${num(parts.answer)}. Записываем`} onClick={() => onComplete(true)} />}
        </div>
    )
}
