'use client'

// Движок пошаговых разборов «данными» (SCENEWALK, см. app/t-lesson/[t_lessonId]/type-scenewalk.tsx).
// Урок = список сцен, сцена = список шагов Part, которые открываются по очереди:
//   fig — рисунок (ReactNode), обновляется на месте (одна «картинка» на сцену),
//   say — печатная фраза, card — карточка формулы (KaTeX), calc — строка-вычисление, remember — плашка ЗАПОМНИ,
//   choice — «посчитай / выбери» (раунды, «пробуй, пока не угадаешь»),
//   build — «собери формулу» из кнопок (слоты, дроби, корень; группы слотов, где порядок не важен),
//   system — «собери систему» из кнопок (строки неравенств, кнопки можно жать много раз),
//   custom — своя мини-игра урока: render(done) рисует её, done() открывает следующий шаг,
//   ack — кнопка-подтверждение тезиса («Понял, π = 180°»): дальше только после нажатия,
//   ege — карточка «Задача ЕГЭ» («Стекло с номером») (шаблон для ВСЕХ задач из ЕГЭ в разборах).
// Правила оформления step-by-step — CLAUDE.md, раздел «Правила создания пошаговых разборов».
// Ошибки в мини-играх в зачёт урока не идут. Тот же подход, что в type-area6walk.tsx (там свой движок с рисунками-элементами).

import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { HintLamp, useHasHint } from '@/components/hint-button'
import { Fragment, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { RememberPlate, walkthroughButtonClass, walkthroughButtonStyle, CORRECT_FEEDBACK_PHRASES } from '@/components/geometry/WalkthroughLog'
import { EgeTaskCard, type EgeFocusMode } from '@/components/geometry/ege-task-card'
import { Typewriter, splitThoughts } from '@/components/geometry/Typewriter'
import { MathText, usePlainMath } from '@/components/geometry/plain-math'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import 'katex/dist/katex.min.css'

export const SLOT_COL = GGEGE_PALETTE.purple.button
const OK = '#A1D151'
const BAD = '#DC605B'

// view — вопрос с оформлением (подчёркивание от руки и т.п.) вместо строки prompt
export type ChoiceRound = { big3?: boolean; prompt: string; options: string[]; correct: string; hint: string; ok?: string; compact?: boolean; row?: boolean; noHint?: boolean; small?: boolean; pair?: boolean; allCorrect?: boolean; view?: React.ReactNode | ((done: boolean) => React.ReactNode) }
export type Tok = string | { s: number } | { frac: [Tok[], Tok[]] } | { sqrt: Tok[] } | { big: string }   // big — крупный акцент («− 1»)
export type SysRow = Tok[]
export type Part =
    | { t: 'fig'; node: React.ReactNode }
    | { t: 'say'; text: string; big?: boolean; keep?: boolean }
    | { t: 'pause'; ms: number }
    | { t: 'card'; title: string; tex: string }
    | { t: 'calc'; tex: string; keep?: boolean; small?: boolean }
    | { t: 'remember'; title: string; lines: string[]; cols?: string[] }   // cols — названия столбцов таблицы в ряд
    | { t: 'choice'; label?: string; rounds: ChoiceRound[] }
    | { t: 'build'; prompt: string; tpl: Tok[]; chips: string[]; slots: string[]; any?: number[][]; hint: string }
    // rows: строки системы; slots — ожидаемые значения по номерам слотов; sameRows — строки, порядок которых не важен;
    // any — группы слотов, где порядок не важен (как множители (a − 1)(b − 1)).
    | { t: 'system'; prompt: string; rows: SysRow[]; chips: string[]; slots: string[]; sameRows?: number[]; any?: number[][]; hint: string }
    | { t: 'custom'; label?: string; plain?: boolean; keep?: boolean; hold?: boolean; render: (done: () => void) => React.ReactNode }
    | { t: 'ack'; label: string }
    // quiz — вопросы прямо под условием; focus у вопроса — какой кусок {{ключ|…}} условия подсветить сейчас
    | { t: 'ege'; keep?: boolean; num?: number; text: string; quiz?: (ChoiceRound & { focus?: string | string[]; fact?: string })[]; focusMode?: EgeFocusMode; start?: string; padOf?: (items: string[], hot: number[]) => React.ReactNode; padAlways?: boolean }
export type Scene = { title: string; next: string; parts: Part[] }

const L = ({ children }: { children: string }) => <MathText>{children}</MathText>

// Формулы в $…$: пока печатается — без значков «$», после печати текст рисуется через KaTeX.
export const TypedLine = ({ text, onDone, big }: { text: string; onDone?: () => void; big?: boolean }) => {
    const [typed, setTyped] = useState(false)
    const hasTex = text.includes('$')
    return (
        <div className={cn('w-full text-center font-black text-[#F2F7FB]', big ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl')}>
            {hasTex && typed
                ? <span className="whitespace-pre-line"><L>{splitThoughts(text)}</L></span>
                : <Typewriter text={hasTex ? text.replace(/\$/g, '').replace(/\\cdot/g, '·').replace(/[\\{}]/g, '') : text}
                    onDone={() => { setTyped(true); setTimeout(() => onDone?.(), 350) }} />}
        </div>
    )
}
export const After = ({ ms, onDone }: { ms: number; onDone: () => void }) => {
    useEffect(() => {
        const t = setTimeout(onDone, ms)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return null
}
export const FormulaCard = ({ tex, title }: { tex: string; title: string }) => (
    <motion.div className="w-full rounded-2xl border-2 px-4 py-3 flex flex-col items-center gap-1"
        style={{ borderColor: 'rgba(232,182,54,0.85)', backgroundColor: '#161F23', boxShadow: '0 0 14px -4px rgba(232,182,54,0.45)' }}
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 13 }}>
        <div className="text-xs font-black uppercase tracking-wide text-[#F2C35B]">{title}</div>
        <div className="text-xl md:text-2xl text-[#F2F7FB]"><L>{`$${tex}$`}</L></div>
    </motion.div>
)
export const CalcLine = ({ tex, small }: { tex: string; small?: boolean }) => (
    <motion.div className={cn('w-full text-center text-[#F2F7FB] py-1', small ? 'text-xl md:text-3xl' : 'text-3xl md:text-4xl')}
        initial={{ opacity: 0, y: 8, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}>
        <L>{`$${tex}$`}</L>
    </motion.div>
)
// Разделитель «🎮 Нажми на / Посчитай» над мини-игрой убран по просьбе пользователя (2026-11-08): кнопки внизу и так видны,
// лишняя строка только отвлекает. Компонент оставлен пустым, чтобы не трогать вызовы.
export const GameLabel = (_: { children: React.ReactNode }) => null

// Кнопка-подтверждение тезиса: ученик нажимает «Понял…», и только тогда открывается следующий шаг.
export const AckButton = ({ label, onDone }: { label: string; onDone: () => void }) => {
    const [gone, setGone] = useState(false)
    if (gone) return null
    return (
        <motion.div className="w-full flex" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <button type="button" className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)}
                onClick={() => { setGone(true); onDone() }}>{label}</button>
        </motion.div>
    )
}

export const Note = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
        className={cn('rounded-xl px-4 py-2 font-bold w-full text-center', ok ? 'bg-[#A1D15122] text-[#A1D151]' : 'bg-[#DC605B22] text-[#DC605B]')}>
        {children}
    </motion.div>
)

// Варианты ответа всегда перемешиваем (правило 5a): верный не стоит на одном месте из задания в задание.
// prevPos — где верный стоял в прошлом задании: при 3+ вариантах он должен оказаться на другом месте.
export function shuffleOptions<T>(options: T[], correct: T | null, prevPos: number | null = null): T[] {
    const a = [...options]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
    if (correct !== null && prevPos !== null && a.length >= 3) {
        const at = a.indexOf(correct)
        if (at === prevPos) { const to = (at + 1 + Math.floor(Math.random() * (a.length - 1))) % a.length; [a[at], a[to]] = [a[to], a[at]] }
    }
    return a
}

// --- «Выбери / посчитай» ---
// optionsDelay — варианты появляются не сразу с вопросом, а позже (между ними, например, подсветка в условии).
// Подставляем верный ответ вместо «?» в формуле вопроса (только внутри $…$), цветом «верно»; null — подставлять некуда.
export const fillAnswer = (prompt: string, correct: string): string | null => {
    const m = correct.match(/^\$([^$]*)\$$/)
    if (!m) return null
    let hit = false
    const out = prompt.replace(/\$([^$]*)\$/g, (all, tex: string) => {
        if (!tex.includes('?')) return all
        hit = true
        return '$' + tex.replace(/(\\ )?\?/g, () => '\\textcolor{' + OK + '}{' + m[1] + '}') + '$'
    })
    return hit ? out : null
}

// вариант «#cells:N» — N клеточек-разрядов в ряд (однозначное, двузначное, трёхзначное рисуем, а не пишем)
const OptBody = ({ o }: { o: string }) => {
    const m = /^#cells:(\d)$/.exec(o)
    if (!m) return <L>{o}</L>
    return (
        <span className="flex items-center justify-center gap-2 py-4" aria-label={`${m[1]} цифр`}>
            {Array.from({ length: Number(m[1]) }, (_, i) => <span key={i} className="h-[5px] w-9 rounded-full bg-current" />)}
        </span>
    )
}
export const ChoiceGame = ({ rounds, onDone, onRound, onPick: onCorrectPick, optionsDelay = 0, difficulty = false }: { rounds: ChoiceRound[]; onDone: () => void; onRound?: (r: number) => void; onPick?: (r: number, rect?: DOMRect) => void; optionsDelay?: number; difficulty?: boolean }) => {
    const plain = usePlainMath()
    const [r, setR] = useState(0)
    const [showOpts, setShowOpts] = useState(optionsDelay === 0)
    useEffect(() => {
        onRound?.(r)
        if (!optionsDelay) return
        setShowOpts(false)
        const t = setTimeout(() => setShowOpts(true), optionsDelay)
        return () => clearTimeout(t)
    }, [r]) // eslint-disable-line react-hooks/exhaustive-deps
    const [wrong, setWrong] = useState<string[]>([])
    const [done, setDone] = useState(false)
    const [picked, setPicked] = useState<string | null>(null)
    const [praise, setPraise] = useState('')
    const round = rounds[r]
    const view = typeof round.view === 'function' ? round.view(done) : round.view
    const hasHint = useHasHint()
    // порядок вариантов выбираем после монтирования (случайное — не при серверном рендере)
    const prevPos = useRef<number | null>(null)
    const [order, setOrder] = useState<string[] | null>(null)
    useEffect(() => {
        const o = shuffleOptions(rounds[r].options, rounds[r].correct, prevPos.current)
        prevPos.current = o.indexOf(rounds[r].correct)
        setOrder(o)
    }, [r]) // eslint-disable-line react-hooks/exhaustive-deps
    const pick = (o: string, el?: HTMLElement) => {
        if (done || wrong.includes(o)) return
        if (o === round.correct || round.allCorrect) {
            setPicked(o); setDone(true); showAnswerMeme(true); onCorrectPick?.(r, el?.getBoundingClientRect())
            setPraise(CORRECT_FEEDBACK_PHRASES[Math.floor(Math.random() * CORRECT_FEEDBACK_PHRASES.length)])
            setTimeout(() => {
                if (r + 1 >= rounds.length) { onDone(); return }
                setOrder(null); setR(r + 1); setWrong([]); setDone(false)
            }, 1300)
        } else { setWrong((w) => [...w, o]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
    }
    // «?» внутри формулы — пунктирный дышащий пропуск (стандарт: показываем, куда подставляем ответ)
    const promptRef = useRef<HTMLDivElement>(null)
    const filled = done ? fillAnswer(round.prompt, round.correct) : null
    useEffect(() => {
        promptRef.current?.querySelectorAll('.katex-html span').forEach((el) => {
            if (el.children.length === 0 && el.textContent?.trim() === '?') el.classList.add('q-slot')
        })
        promptRef.current?.querySelectorAll('.q-slot').forEach((el) => el.classList.toggle('q-slot-done', done))
        // верный ответ «влетает» на место «?» сразу в момент выбора
        if (filled) promptRef.current?.querySelectorAll('.katex-html [style*="color"]').forEach((el) => {
            if (!el.parentElement?.closest('[style*="color"]')) el.classList.add('ans-pop')
        })
    }, [r, done, order, filled])
    // дроби и корни выше обычной строки: кнопке нужна высота под них, иначе формула вылезает за рамку
    // дробь внутри показателя KaTeX рисует совсем мелко — таким вариантам даём шрифт покрупнее
    const nestedExp = round.options.some((o) => /\^\{-?\\d?frac/.test(o))
    const tall = round.options.some((o) => /\\d?frac|\\tfrac|\\sqrt/.test(o))
    const long = round.options.some((o) => o.replace(/\$|\\[a-z]+|[{}]/g, '').length > 9)
    // на 375px длинные слова и произведения крупным шрифтом вылезают за плитку
    const words = round.options.some((o) => !o.includes('$') && o.length > 9)
    const product = round.options.some((o) => o.includes('\\cdot'))
    return (
        <div className="w-full flex flex-col gap-2">
            {difficulty ? (
                // вопрос слева, сложность столбиком справа; варианты — под ними во всю ширину
                <TrialDifficulty n={r + 1} total={rounds.length}>
                    <div className="flex flex-col gap-2">
                        <TrialCounter n={r + 1} total={rounds.length} />
                        <motion.div key={r} ref={promptRef} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                            className="w-full text-center text-2xl md:text-3xl font-black text-[#F2F7FB] whitespace-pre-line">
                            {view ?? <L>{done && filled ? filled : round.prompt}</L>}
                        </motion.div>
                    </div>
                </TrialDifficulty>
            ) : (<>
            {/* номер задания — слева сверху над вопросом, как в других уроках */}
            {!plain && !round.noHint && (rounds.length > 1 || (hasHint && !done)) && (
                <div className="flex w-full items-center justify-between gap-2">
                    <div className="text-left text-sm font-bold text-[#8A99A3]">{rounds.length > 1 ? `${r + 1} из ${rounds.length}` : ''}</div>
                    {/* на отвеченном вопросе лампочка прячется, но место за ней остаётся */}
                    <HintLamp className={done ? 'invisible' : undefined} />
                </div>
            )}
            <motion.div key={r} ref={promptRef} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                className="w-full text-center text-2xl md:text-3xl font-black text-[#F2F7FB] whitespace-pre-line">
                {view ?? <L>{done && filled ? filled : round.prompt}</L>}
            </motion.div>
            </>)}
            {showOpts && order && <div key={`o${r}`} className={cn('drop-in-options grid gap-3 w-full', round.pair ? 'grid-cols-2 !gap-2' : round.row ? 'grid-cols-4 !gap-2' : round.small ? 'grid-cols-3 !gap-2' : round.big3 ? 'grid-cols-3 !gap-2' : round.compact || (long && round.options.length === 3) ? 'grid-cols-1' : round.options.length === 2 || round.options.length === 4 || long ? 'grid-cols-2' : 'grid-cols-3')}>
                {order.map((o) => {
                    const isWrong = wrong.includes(o), isRight = done && o === picked
                    return (
                        <button key={o} type="button" disabled={isWrong || done} onClick={(e) => pick(o, e.currentTarget)}
                            className={cn('px-2 rounded-xl border-2 border-b-4 font-black transition-colors flex items-center justify-center', round.pair ? 'text-[17px] !px-1' : round.row ? 'text-2xl !px-1' : round.small ? 'text-base !px-1 leading-tight' : round.big3 ? 'text-2xl !px-1 leading-tight' : round.compact ? 'text-xl' : nestedExp ? 'text-4xl' : words ? 'text-xl leading-tight' : product ? 'text-2xl' : 'text-3xl', round.pair ? 'min-h-[72px] py-2' : round.row ? 'min-h-[68px] py-2' : round.compact ? 'min-h-[52px] py-1' : tall ? 'min-h-[112px] py-3' : 'min-h-[68px]',
                                isRight ? 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]'
                                    : isWrong ? 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]'
                                        : 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]')}>
                            <OptBody o={o} />
                        </button>
                    )
                })}
            </div>}
            {!done && wrong.length > 0 && <Note ok={false}><L>{round.hint}</L></Note>}
            {/* Пример уже стоит выше с подставленным ответом — повторять его не нужно: хвалим. Обычный текст в ok (шутка, вывод) оставляем. */}
            {done && <Note ok>{round.ok && !round.ok.includes('$') ? round.ok : praise}</Note>}
        </div>
    )
}

// --- Слот и токены для сборки ---
const SlotBtn = ({ value, active, color, onClick, minW }: { value: string | null; active: boolean; color: string | null; onClick: () => void; minW?: number }) => (
    <button type="button" onClick={onClick}
        className={cn('mx-0.5 min-w-[42px] h-[42px] px-2 rounded-xl border-2 inline-flex items-center justify-center align-middle not-italic', active && 'border-dashed')}
        style={{ borderColor: color ?? (active ? SLOT_COL : '#3A464E'), backgroundColor: '#161F23', color: color ?? '#F2F7FB', ...(minW ? { minWidth: minW } : {}) }}>
        {value === null
            ? <span className={cn(active && 'animate-slot-label')} style={{ ['--slot-c' as string]: SLOT_COL } as React.CSSProperties}>?</span>
            : <motion.span key={value} initial={{ scale: 0.3, y: -24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }} className="whitespace-nowrap"><L>{value}</L></motion.span>}
    </button>
)
const renderToks = (toks: Tok[], slot: (j: number) => React.ReactNode): React.ReactNode => toks.map((tk, i) => {
    if (typeof tk === 'string') return <span key={i} className="mx-1 whitespace-nowrap"><L>{tk}</L></span>
    if ('s' in tk) return <Fragment key={i}>{slot(tk.s)}</Fragment>
    if ('big' in tk) return <span key={i} className="mx-1 whitespace-nowrap text-[1.7em] leading-none">{tk.big}</span>
    if ('frac' in tk) return (
        <span key={i} className="inline-flex flex-col items-center align-middle mx-1 gap-1">
            <span className="inline-flex items-center">{renderToks(tk.frac[0], slot)}</span>
            <span className="block w-full h-[3px] rounded-full bg-[#F2F7FB]" />
            <span className="inline-flex items-center">{renderToks(tk.frac[1], slot)}</span>
        </span>
    )
    return (
        <span key={i} className="inline-flex items-center mx-1">
            <span className="text-3xl mr-0.5">√</span>
            <span className="inline-flex items-center border-t-[3px] border-[#F2F7FB] pt-1">{renderToks(tk.sqrt, slot)}</span>
        </span>
    )
})
// заголовок с формулой: печатать посимвольно нельзя (сломается LaTeX), показываем сразу
const MathPrompt = ({ text, onDone }: { text: string; onDone: () => void }) => {
    useEffect(() => { onDone() }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <L>{text}</L>
}
// видимая длина варианта без команд LaTeX
const visLen = (x: string) => x.replace(/\$|\\[a-z]+|[{}]/g, '').length
const ChipGrid = ({ chips, used, onPick }: { chips: string[]; used?: (i: number) => boolean; onPick: (i: number) => void }) => (
    // короткие кнопки — в один ряд (до 4), длинные четыре — по две в ряд, иначе по три
    <div className="drop-in-options grid gap-2 w-full" style={{ gridTemplateColumns: `repeat(${chips.length <= 4 && Math.max(...chips.map(visLen)) <= 8 ? chips.length : chips.length === 4 ? 2 : 3}, minmax(0, 1fr))` }}>
        {chips.map((c, i) => (
            <button key={i} type="button" disabled={used?.(i)} onClick={() => { playJustClick(); onPick(i) }}
                className={cn('px-1 rounded-xl border-2 border-b-4 text-lg md:text-xl font-black transition-opacity flex items-center justify-center', /\\d?frac|\\sqrt/.test(c) ? 'min-h-[84px] py-2' : 'min-h-[50px]',
                    'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]', used?.(i) && 'opacity-25')}>
                <L>{c}</L>
            </button>
        ))}
    </div>
)
const sameMultiset = (a: string[], b: string[]) => [...a].sort().join('|') === [...b].sort().join('|')

// --- «Собери формулу» (кнопка используется один раз) ---
export const BuildGame = ({ prompt, tpl, chips, slots, any = [], hint, onDone }: Extract<Part, { t: 'build' }> & { onDone: () => void }) => {
    const [fill, setFill] = useState<(number | null)[]>(slots.map(() => null))
    const [state, setState] = useState<'idle' | 'bad' | 'ok'>('idle')
    const [typed, setTyped] = useState(false)
    const active = fill.indexOf(null)
    const check = (f: (number | null)[]) => {
        const vals = f.map((i) => chips[i!])
        const inAny = new Set(any.flat())
        const ok = slots.every((s, j) => inAny.has(j) || vals[j] === s) && any.every((g) => sameMultiset(g.map((j) => vals[j]), g.map((j) => slots[j])))
        if (ok) { setState('ok'); showAnswerMeme(true); setTimeout(onDone, 1000) }
        else {
            setState('bad'); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            setTimeout(() => { setFill(slots.map(() => null)); setState('idle') }, 1500)
        }
    }
    const color = state === 'ok' ? OK : state === 'bad' ? BAD : null
    return (
        <div className="w-full flex flex-col gap-3">
            <div className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">{prompt.includes('$') ? <MathPrompt text={prompt} onDone={() => setTyped(true)} /> : <Typewriter text={prompt} onDone={() => setTyped(true)} />}</div>
            <motion.div animate={state === 'bad' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.4 }}
                className="w-full flex flex-wrap items-center justify-center text-2xl font-black text-[#F2F7FB]">
                {renderToks(tpl, (j) => (
                    <SlotBtn value={fill[j] === null ? null : chips[fill[j]!]} active={state === 'idle' && j === active} color={color}
                        onClick={() => { if (state === 'idle' && fill[j] !== null) { const f = [...fill]; f[j] = null; setFill(f) } }} />
                ))}
            </motion.div>
            {typed && state !== 'ok' && (
                <ChipGrid chips={chips} used={(i) => fill.includes(i)} onPick={(i) => {
                    if (state !== 'idle' || active < 0 || fill.includes(i)) return
                    const f = [...fill]; f[active] = i; setFill(f)
                    if (!f.includes(null)) check(f)
                }} />
            )}
            {state === 'bad' && <Note ok={false}><L>{hint}</L></Note>}
            {state === 'ok' && <Note ok>Собрано! 🔥</Note>}
        </div>
    )
}

// Фигурная скобка системы с «носиком» влево, тянется на высоту строк
export const Brace = ({ color = '#F2F7FB' }: { color?: string }) => (
    <svg viewBox="0 0 20 100" preserveAspectRatio="none" className="w-4 shrink-0 self-stretch overflow-visible" aria-hidden>
        <path d="M 18 1 C 6 1 10 14 10 30 C 10 44 8 49 2 50 C 8 51 10 56 10 70 C 10 86 6 99 18 99" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
)

// --- «Собери систему» (кнопки многоразовые; неверные строки краснеют и очищаются) ---
const slotsIn = (toks: Tok[]): number[] => toks.flatMap((tk) =>
    typeof tk === 'string' || 'big' in tk ? [] : 's' in tk ? [tk.s] : 'frac' in tk ? [...slotsIn(tk.frac[0]), ...slotsIn(tk.frac[1])] : slotsIn(tk.sqrt))
export const SystemGame = ({ prompt, rows, chips, slots, sameRows = [], any = [], hint, onDone }: Extract<Part, { t: 'system' }> & { onDone: () => void }) => {
    const [fill, setFill] = useState<(string | null)[]>(slots.map(() => null))
    const [badRows, setBadRows] = useState<number[]>([])
    const [okAll, setOkAll] = useState(false)
    const [typed, setTyped] = useState(false)
    const active = fill.indexOf(null)
    const rowSlots = rows.map(slotsIn)
    // строка верна, если её значения совпадают с ожидаемыми (с учётом групп any); строки sameRows сравниваются
    // между собой как набор — можно записать в любом порядке.
    const rowKey = (vals: (string | null)[], r: number) => {
        const js = rowSlots[r]
        const anyHere = any.filter((g) => g.every((j) => js.includes(j)))
        return js.map((j) => {
            const g = anyHere.find((gg) => gg.includes(j))
            return g ? [...g.map((k) => vals[k] ?? '')].sort().join('&') : vals[j] ?? ''
        }).join(' ')
    }
    const check = (f: (string | null)[]) => {
        const bad: number[] = []
        const expectedSame = sameRows.map((r) => rowKey(slots, r))
        const leftSame = [...expectedSame]
        rows.forEach((_, r) => {
            const got = rowKey(f, r)
            if (sameRows.includes(r)) {
                const k = leftSame.indexOf(got)
                if (k >= 0) leftSame.splice(k, 1); else bad.push(r)
            } else if (got !== rowKey(slots, r)) bad.push(r)
        })
        if (bad.length === 0) { setOkAll(true); showAnswerMeme(true); setTimeout(onDone, 1200); return }
        setBadRows(bad); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
        setTimeout(() => {
            setFill((cur) => cur.map((v, j) => (bad.some((r) => rowSlots[r].includes(j)) ? null : v)))
            setBadRows([])
        }, 1600)
    }
    const busy = badRows.length > 0 || okAll
    return (
        <div className="w-full flex flex-col gap-3">
            <div className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">{prompt.includes('$') ? <MathPrompt text={prompt} onDone={() => setTyped(true)} /> : <Typewriter text={prompt} onDone={() => setTyped(true)} />}</div>
            <div className="w-full flex justify-center">
                <div className="flex items-stretch">
                    <Brace color={okAll ? OK : undefined} />
                    <div className="flex flex-col gap-1.5 ml-2">
                        {rows.map((row, r) => (
                            <motion.div key={r} animate={badRows.includes(r) ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.4 }}
                                className="flex flex-wrap items-center text-lg md:text-xl font-black text-[#F2F7FB]">
                                {renderToks(row, (j) => (
                                    <SlotBtn value={fill[j]} active={!busy && j === active}
                                        // первые три строки: плитка под длину ожидаемого ответа (подсказка), 4-я строка — квадратики
                                        minW={j < 9 && slots[j].replace(/\s/g, '').length > 1 ? Math.max(42, slots[j].replace(/\s/g, '').length * 13 + 30) : undefined}
                                        color={okAll ? OK : badRows.includes(r) ? BAD : null}
                                        onClick={() => { if (!busy && fill[j] !== null) { const f = [...fill]; f[j] = null; setFill(f) } }} />
                                ))}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
            {typed && !okAll && (
                <ChipGrid chips={chips} onPick={(i) => {
                    if (busy || active < 0) return
                    const f = [...fill]; f[active] = chips[i]; setFill(f)
                    if (!f.includes(null)) check(f)
                }} />
            )}
            {badRows.length > 0 && <Note ok={false}><L>{hint}</L></Note>}
            {okAll && <Note ok>Система собрана! 🔥</Note>}
        </div>
    )
}

// Условие ЕГЭ + вопросы под ним — строго по очереди: условие печатается → кнопка «Найти …» → вопрос →
// пауза → в условии подсвечивается нужный кусок → падают варианты.
const FOCUS_DELAY = 900
const OPTIONS_DELAY = 1900
const EgeQuiz = ({ num, text, quiz, focusMode, start, padOf, padAlways, onDone }: { num?: number; text: string; quiz: (ChoiceRound & { focus?: string | string[]; fact?: string })[]; focusMode?: EgeFocusMode; start?: string; padOf?: (items: string[], hot: number[]) => React.ReactNode; padAlways?: boolean; onDone: () => void }) => {
    // шпаргалка растёт с каждым верным ответом: ответили на вопрос про условие — факт сразу лёг в неё
    const [facts, setFacts] = useState<string[]>([])
    const [phase, setPhase] = useState<'typing' | 'button' | 'quiz' | 'done'>('typing')
    const [r, setR] = useState(0)
    const [focusOn, setFocusOn] = useState(false)
    useEffect(() => {
        if (phase !== 'quiz') return
        setFocusOn(false)
        const t = setTimeout(() => setFocusOn(true), FOCUS_DELAY)
        return () => clearTimeout(t)
    }, [r, phase])
    return (
        <>
            <EgeTaskCard num={num} text={text} typed focus={phase === 'quiz' && focusOn ? quiz[r]?.focus : null} focusMode={focusMode}
                onTyped={() => setPhase(start ? 'button' : 'quiz')} />
            {padOf && (padAlways ? (phase === 'quiz' || phase === 'done') : facts.length > 0) && <div className="w-full">{padOf(facts, [facts.length - 1])}</div>}
            {phase === 'button' && start && <AckButton label={start} onDone={() => setPhase('quiz')} />}
            {(phase === 'quiz' || phase === 'done') && (
                <ChoiceGame rounds={quiz} onRound={setR} onPick={(i) => { const f = quiz[i]?.fact; if (f) setFacts((a) => (a.includes(f) ? a : [...a, f])) }} optionsDelay={OPTIONS_DELAY} onDone={() => { setPhase('done'); onDone() }} />
            )}
        </>
    )
}

export const SceneRunner = ({ parts, onSettled }: { parts: Part[]; onSettled?: () => void }) => {
    const [reached, setReached] = useState(0)
    const done = (i: number) => () => setReached((r) => (r === i ? i + 1 : r))
    useEffect(() => { if (reached >= parts.length) onSettled?.() }, [reached]) // eslint-disable-line react-hooks/exhaustive-deps
    // последняя кнопка-подтверждение, которую уже нажали
    let lastAck = -1
    for (let i = 0; i < Math.min(reached, parts.length); i++) if (parts[i].t === 'ack') lastAck = i
    // последняя уже начатая игра (вопрос/сборка/система/своя мини-игра/задача): всё выше неё тоже бледнеет
    let lastGame = -1
    for (let i = 0; i <= Math.min(reached, parts.length - 1); i++) {
        const t = parts[i].t
        if (t === 'choice' || t === 'build' || t === 'system' || (t === 'custom' && !(parts[i] as { plain?: boolean }).plain) || (parts[i] as { quiz?: unknown }).quiz) lastGame = i
    }
    const dimBefore = Math.max(lastAck, lastGame)
    // строка с keep остаётся яркой, пока не закончилась ближайшая за ней игра
    const isGamePart = (q: Part) => q.t === 'choice' || q.t === 'build' || q.t === 'system' || (q.t === 'custom' && !q.plain) || !!(q as { quiz?: unknown }).quiz
    const stillInGame = (i: number) => { for (let j = i + 1; j < parts.length; j++) if (isGamePart(parts[j])) return reached <= j; return false }
    // плашка с hold остаётся яркой, пока после неё начато не больше одной игры (только что показанное не бледнеем сразу)
    const heldBright = (i: number, q: Part) => {
        if (!(q.t === 'custom' && q.hold)) return false
        let n = 0
        for (let j = i + 1; j <= Math.min(reached, parts.length - 1); j++) if (isGamePart(parts[j])) n++
        return n <= 1
    }
    let fig: React.ReactNode = null
    for (let i = 0; i <= Math.min(reached, parts.length - 1); i++) { const p = parts[i]; if (p.t === 'fig') fig = p.node }
    return (
        <>
            {fig && (
                <motion.div className="w-full flex justify-center" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
                    {fig}
                </motion.div>
            )}
            {parts.map((p, i) => {
                if (i > reached) return null
                const d = done(i)
                const node = (() => { switch (p.t) {
                    case 'fig': return i === reached ? <After key={i} ms={700} onDone={d} /> : null
                    case 'pause': return i === reached ? <After key={i} ms={p.ms} onDone={d} /> : null
                    case 'say': return <TypedLine key={i} text={p.text} big={p.big} onDone={d} />
                    case 'card': return <Fragment key={i}><FormulaCard title={p.title} tex={p.tex} />{i === reached && <After ms={1000} onDone={d} />}</Fragment>
                    case 'calc': return <Fragment key={i}><CalcLine tex={p.tex} small={p.small} />{i === reached && <After ms={900} onDone={d} />}</Fragment>
                    case 'remember': return (
                        <Fragment key={i}>
                            <RememberPlate title={p.title}>
                                <div className="flex flex-col gap-2 text-sm md:text-base font-bold text-[#F2F7FB]">
                                    {/* строка-формула целиком ($…$) — крупно и жирно, как в сценах; остальное — обычным текстом */}
                                    {p.lines.map((l, j) => /^\$[^$]*\$$/.test(l)
                                        ? <div key={j} className="text-3xl md:text-4xl font-black py-1"><MathText>{l}</MathText></div>
                                        : <div key={j}><L>{l}</L></div>)}
                                    {p.cols && (
                                        <div className="-mx-2.5 flex justify-center gap-1">
                                            {p.cols.map((c) => <div key={c} className="whitespace-nowrap rounded-lg border-2 border-b-4 border-[#4A5862] bg-[#1F292E] px-1.5 py-1.5 text-[13px] md:text-base font-black">{c}</div>)}
                                        </div>
                                    )}
                                </div>
                            </RememberPlate>
                            {i === reached && <After ms={1500} onDone={d} />}
                        </Fragment>
                    )
                    case 'choice': return <Fragment key={i}><ChoiceGame rounds={p.rounds} onDone={d} /></Fragment>
                    case 'build': return <Fragment key={i}><BuildGame {...p} onDone={d} /></Fragment>
                    case 'system': return <Fragment key={i}><SystemGame {...p} onDone={d} /></Fragment>
                    case 'custom': return <Fragment key={i}>{p.render(d)}</Fragment>
                    case 'ack': return i === reached ? <AckButton key={i} label={p.label} onDone={d} /> : null
                    case 'ege': return p.quiz
                        ? <Fragment key={i}><EgeQuiz num={p.num} text={p.text} quiz={p.quiz} focusMode={p.focusMode} start={p.start} padOf={p.padOf} padAlways={p.padAlways} onDone={d} /></Fragment>
                        : <Fragment key={i}><EgeTaskCard num={p.num} text={p.text.replace(/\{\{[^|}]+\|((?:[^{}]|\{[^{}]*\})+?)\}\}/g, '$1')} />{i === reached && <After ms={1400} onDone={d} />}</Fragment>
                } })()
                if (!node) return null
                // Всё, что было до последней нажатой кнопки-подтверждения, бледнеет: ребёнок смотрит только на новое.
                return <div key={i} className="w-full flex flex-col items-center gap-4 transition-opacity duration-500 empty:hidden" style={{ opacity: i < dimBefore && !heldBright(i, p) && !(((p.t === 'custom' || p.t === 'ege') && p.keep) || ((p.t === 'say' || p.t === 'calc') && p.keep && stillInGame(i))) ? 0.3 : 1 }}>{node}</div>
            })}
        </>
    )
}
