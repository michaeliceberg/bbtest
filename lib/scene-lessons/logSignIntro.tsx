'use client'

// Начало урока «Логарифмические неравенства»: знак логарифма по единице. Почти без слов.
//   WallDemo — перекидываешь a и b через единицу и видишь, как меняется знак.
//   SideGame — настоящие числа: куда прыгает каждое и какой знак.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, HeartCrack } from 'lucide-react'
import Latex from 'react-latex-next'
import 'katex/dist/katex.min.css'
import { Note, type Part } from '@/components/geometry/scene-engine'
import { Mk } from '@/components/geometry/plot-kit'
import { CORRECT_FEEDBACK_PHRASES } from '@/components/geometry/WalkthroughLog'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const A_COL = GGEGE_PALETTE.purple.button  // основание
const B_COL = GGEGE_PALETTE.teal.button    // аргумент
const PLUS = '#A1D151', MINUS = '#DC605B', GOLD = '#F2C35B'

type Dot = { key: 'a' | 'b'; label: string; x: number | null }   // x = null — ещё не прыгнул
// Прямая, на единице «забор». Точка меняет сторону прыжком через него.
const Wall = ({ dots, heart }: { dots: Dot[]; heart?: { x: number; love: boolean } | null }) => (
    <svg viewBox="0 0 320 130" className="w-full max-w-[380px] select-none overflow-visible">
        <rect x={8} y={62} width={146} height={36} rx={8} fill="rgba(83,173,239,0.12)" />
        <rect x={166} y={62} width={146} height={36} rx={8} fill="rgba(240,155,56,0.10)" />
        <line x1={8} y1={80} x2={312} y2={80} stroke="#F2F7FB" strokeWidth={3} strokeLinecap="round" />
        <line x1={160} y1={48} x2={160} y2={104} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
        <text x={160} y={124} textAnchor="middle" fill={GOLD} fontSize={22} fontWeight={900}>1</text>
        {/* настроение парочки: рядом — сердечко, врозь — разбитое */}
        {heart && (
            <g transform={`translate(${heart.x} 24)`}>
                <motion.g key={String(heart.love)} initial={{ scale: 0 }} animate={{ scale: heart.love ? [0, 1.5, 1, 1.18, 1] : [0, 1.4, 1] }} transition={{ duration: 0.8 }}>
                    {heart.love
                        ? <Heart x={-19} y={-19} width={38} height={38} color="#FF5C7A" fill="#FF5C7A" />
                        : <HeartCrack x={-19} y={-19} width={38} height={38} color="#8FA3AE" strokeWidth={2.4} />}
                </motion.g>
            </g>
        )}
        {dots.map((d) => d.x === null ? null : (
            <motion.g key={d.key} initial={{ x: d.x, opacity: 0 }} animate={{ x: d.x, opacity: 1 }} transition={{ x: { duration: 0.7, ease: 'easeInOut' } }}>
                {/* прыжок по дуге: при каждой смене места подпрыгивает */}
                <motion.g key={d.x} initial={{ y: 0 }} animate={{ y: [0, -52, 0, -9, 0] }} transition={{ duration: 0.95, times: [0, 0.37, 0.74, 0.87, 1] }}>
                    <circle cy={80} r={21} fill={d.key === 'a' ? A_COL : B_COL} stroke="#131D22" strokeWidth={3} />
                    <text y={81} textAnchor="middle" dominantBaseline="central" fill="#10181C" fontSize={d.label.length > 1 ? 17 : 23} fontWeight={900}
                        fontStyle={/[ab]/.test(d.label) ? 'italic' : undefined} style={{ fontFamily: 'var(--font-nunito), sans-serif' }}>{d.label}</text>
                </motion.g>
            </motion.g>
        ))}
    </svg>
)

const logTex = (a: string, b: string, tail = '') => `$\\log_{\\color{${A_COL}}{${a}}} {\\color{${B_COL}}{${b}}}${tail}$`
const BigLog = ({ a, b }: { a: string; b: string }) => (
    <div className="w-full text-center text-3xl md:text-4xl font-black text-[#F2F7FB]"><Latex>{logTex(a, b)}</Latex></div>
)
const Verdict = ({ plus }: { plus: boolean }) => (
    <motion.div key={plus ? 'p' : 'm'} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 14 }}
        className="text-center text-2xl md:text-3xl font-black text-[#F2F7FB]">
        {plus ? 'Вместе' : 'Врозь'}: <Mk c={plus ? PLUS : MINUS}>{plus ? 'плюс > 0' : 'минус < 0'}</Mk>
    </motion.div>
)
const Btn = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick}
        className="rounded-xl border-2 border-b-4 active:border-b-0 border-[#37464F] bg-[#1F2C32] px-3 py-3 text-lg font-black text-[#F2F7FB]">{children}</button>
)

// a и b сначала вместе справа; три прыжка через забор
const JUMPS: { who: 'a' | 'b'; label: string }[] = [
    { who: 'b', label: 'Разлучить парочку' },
    { who: 'a', label: 'a бежит следом' },
    { who: 'b', label: 'Снова разлучить' },
]
// Знак стоит на месте и поворачивается: «>» ↔ «<»
const FlipSign = ({ plus }: { plus: boolean }) => (
    <motion.span className="inline-block w-[1.1em] h-[1.1em]" initial={false}
        animate={{ rotate: plus ? 0 : 180, scale: [1, 1.7, 1] }} transition={{ rotate: { type: 'spring', stiffness: 200, damping: 13 }, scale: { duration: 0.5 } }}>
        <svg viewBox="0 0 40 40" className="w-full h-full">
            <path d="M 9 7 L 31 20 L 9 33" fill="none" stroke={plus ? PLUS : MINUS} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </motion.span>
)
const WallDemo = ({ onDone }: { onDone: () => void }) => {
    const [step, setStep] = useState(0)
    const [settled, setSettled] = useState<number | null>(null)   // на каком шаге числа уже приземлились
    const sides = (n: number) => {
        const right = { a: true, b: true }
        for (let i = 0; i < n; i++) right[JUMPS[i].who] = !right[JUMPS[i].who]
        return right
    }
    useEffect(() => {
        const t = setTimeout(() => setSettled(step), step === 0 ? 700 : 1100)
        return () => clearTimeout(t)
    }, [step])
    useEffect(() => {
        if (settled !== JUMPS.length) return
        const t = setTimeout(onDone, 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settled])
    const right = sides(step)
    const x = (w: 'a' | 'b') => (right[w] ? 215 : 55) + (w === 'b' ? 55 : 0)
    const shown = sides(settled ?? 0)               // знак меняется только после приземления
    const plus = shown.a === shown.b
    const together = right.a === right.b
    const landed = settled === step
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-black text-[#F2F7FB]">
                <Latex>{logTex('a', 'b')}</Latex>
                <FlipSign plus={plus} />
                <span>0</span>
            </div>
            <Wall dots={[{ key: 'a', label: 'a', x: x('a') }, { key: 'b', label: 'b', x: x('b') }]}
                heart={landed ? { x: together ? (x('a') + x('b')) / 2 : 160, love: together } : null} />
            <div className="min-h-[56px] w-full max-w-[320px] flex flex-col">
                {landed && step < JUMPS.length && <Btn onClick={() => { playJustClick(); setStep(step + 1) }}>{JUMPS[step].label}</Btn>}
            </div>
        </div>
    )
}
export const wallDemo: Part = { t: 'custom', label: 'Забор на единице', render: (done) => <WallDemo onDone={done} /> }

// ===== Настоящие числа =====
type Num = { tex: string; label: string; v: number }
export type SideRound = { a: Num; b: Num; place?: boolean }   // place — сначала сам расставляет числа по сторонам
export const num = (label: string, v: number, tex = label.replace(',', '{,}')): Num => ({ tex, label, v })

// места на прямой: по две с каждой стороны от забора, меньшее — левее
const spots = (r: SideRound) => {
    const a = r.a.v > 1, b = r.b.v > 1
    if (a !== b) return { a: a ? 240 : 80, b: b ? 240 : 80 }
    const base = a ? 215 : 55, aFirst = r.a.v < r.b.v
    return { a: base + (aFirst ? 0 : 55), b: base + (aFirst ? 55 : 0) }
}

const SideGame = ({ rounds, onDone }: { rounds: SideRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [placed, setPlaced] = useState(0)        // сколько чисел уже на прямой
    const [bad, setBad] = useState<string | null>(null)
    const [ok, setOk] = useState(false)
    const [praise, setPraise] = useState('')
    const round = rounds[r]
    const plus = (round.a.v > 1) === (round.b.v > 1)
    const placing = !!round.place && placed < 2
    const cur = placed === 0 ? round.a : round.b
    const x = spots(round)
    const fail = (id: string) => { setBad(id); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
    const side = (right: boolean) => {
        if ((cur.v > 1) !== right) { fail(right ? 'R' : 'L'); return }
        playJustClick(); setBad(null); setPlaced(placed + 1)
    }
    const sign = (p: boolean) => {
        if (ok) return
        if (p !== plus) { fail(p ? 'P' : 'M'); return }
        setBad(null); setOk(true); setPlaced(2); showAnswerMeme(true)
        setPraise(CORRECT_FEEDBACK_PHRASES[Math.floor(Math.random() * CORRECT_FEEDBACK_PHRASES.length)])
        setTimeout(() => {
            if (r + 1 >= rounds.length) { onDone(); return }
            setR(r + 1); setPlaced(0); setOk(false)
        }, 2200)
    }
    const opt = (id: string, label: React.ReactNode, onClick: () => void) => (
        <button key={id} type="button" onClick={onClick} disabled={bad === id}
            className="rounded-xl border-2 border-b-4 active:border-b-0 py-3 text-lg font-black text-[#F2F7FB]"
            style={{ background: bad === id ? '#3A1F1E' : '#1F2C32', borderColor: bad === id ? MINUS : '#37464F', opacity: bad === id ? 0.6 : 1 }}>{label}</button>
    )
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full text-sm font-bold text-[#5C6B73]">{r + 1} из {rounds.length}</div>
            <motion.div key={r} className="w-full" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}><BigLog a={round.a.tex} b={round.b.tex} /></motion.div>
            <Wall key={`w${r}`} dots={[
                { key: 'a', label: round.a.label, x: placed >= 1 ? x.a : null },
                { key: 'b', label: round.b.label, x: placed >= 2 ? x.b : null },
            ]} />
            {placing ? (
                <>
                    <div className="text-xl font-black text-[#F2F7FB] text-center">Куда прыгает <Mk c={placed === 0 ? A_COL : B_COL}>{cur.label}</Mk>?</div>
                    <div key={`s${r}-${placed}`} className="drop-in-options grid grid-cols-2 gap-2 w-full max-w-[340px]">
                        {opt('L', '← левее 1', () => side(false))}
                        {opt('R', 'правее 1 →', () => side(true))}
                    </div>
                </>
            ) : !ok && (
                <>
                    <div className="text-xl font-black text-[#F2F7FB] text-center">Какой знак?</div>
                    <div key={`z${r}`} className="drop-in-options grid grid-cols-2 gap-2 w-full max-w-[340px]">
                        {opt('P', 'плюс > 0', () => sign(true))}
                        {opt('M', 'минус < 0', () => sign(false))}
                    </div>
                </>
            )}
            {ok && <><Verdict plus={plus} /><Note ok>{praise}</Note></>}
            {bad !== null && <Note ok={false}>{placing ? 'Сравни это число с единицей' : 'Посмотри: вместе они или врозь?'}</Note>}
        </div>
    )
}
export const sideGame = (label: string, rounds: SideRound[]): Part => ({ t: 'custom', label, render: (done) => <SideGame rounds={rounds} onDone={done} /> })

const Sticker = ({ src, onDone }: { src: string; onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 1300); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <motion.img src={src} alt="" draggable={false} className="select-none w-auto h-24"
            initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: [0, -5, 5, 0] }}
            transition={{ scale: { type: 'spring', stiffness: 300, damping: 12, delay: 0.4 }, rotate: { duration: 1.4, delay: 0.8, repeat: 1 } }} />
    )
}
export const sticker = (src: string): Part => ({ t: 'custom', plain: true, render: (done) => <Sticker src={src} onDone={done} /> })
