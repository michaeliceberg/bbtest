'use client'

// «Алгебра» → «Пропорция» → «Жонглируем буквами» (PROPWALK). Учим выражать одну переменную через другие.
// Главная механика — «этажи»: у каждой стороны равенства верхний этаж (числитель) и нижний (знаменатель).
// Кликнул на букву — она перелетает через «=» по диагонали и МЕНЯЕТ ЭТАЖ (верх → низ, низ → верх).
// Опустел верхний этаж — там остаётся 1; опустел нижний — дробь исчезает.
// Сцены: два этажа → свободная игра ab/cd = ef/kt → ЗАПОМНИ → «пустой этаж = 1» → «дробь исчезла» (ac = b, и это нормально,
// что b справа) → «вырази a» в a/b = c/d → тренировка «вырази букву» от простого к сложному (в т.ч. v = s/t, ρ = m/V, S = ah/2).
// Затем «Проверим себя» — 5 заданий «чему равно …?» с выбором ответа.
// Цвета букв — палитра ggege без оранжевого; числа — серые.

import { Fragment, useEffect, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { LayoutGroup, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import type { QuestionType } from './page'
import {
    DiagramBlock, glassStickerStyle,
    walkthroughButtonClass, walkthroughButtonStyle,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    pickWrongTryPhrase, pickFunNextLabel, LocalAnswerConfetti, CORRECT_FEEDBACK_PHRASES, useWalkthroughCombo,
    AdminSceneMap, MAP_INTRO_COLOR, RememberPlate, MAP_PRACTICE_COLOR, type AdminMapEntry, FieryFeedbackBanner,
} from '@/components/geometry/WalkthroughLog'
import { playSoftClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { Typewriter } from '@/components/geometry/Typewriter'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { TrialDifficulty } from '@/components/difficulty-badge'

const SCENE_TRANSITION_PAUSE_MS = 1000

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
}
type SceneProps = { onSettled?: () => void }

const OK_COLOR = '#A1D151'
const WRONG_COLOR = '#DC605B'
const TEXT = '#F2F7FB'
const MUTED = '#9AA7B0'
const NUM_COLOR = '#C9D3D9'
const ACCENT = GGEGE_PALETTE.purple.button

// ===== Модель: равенство из двух дробей =====
type Tok = { id: string; v: string }
type Side = { num: Tok[]; den: Tok[] }
type Eq = { L: Side; R: Side }
type SideKey = 'L' | 'R'
type Floor = 'num' | 'den'

// 'a b / c d = e f / k t' — буквы через пробел, «/» — черта, «=» — равно
const parseEq = (s: string): Eq => {
    const counts: Record<string, number> = {}
    const toks = (part: string) => part.trim().split(/\s+/).filter(Boolean).map((v) => {
        counts[v] = (counts[v] ?? 0) + 1
        return { id: `${v}${counts[v]}`, v }
    })
    const side = (part: string): Side => {
        const [n, d = ''] = part.split('/')
        return { num: toks(n), den: toks(d) }
    }
    const [l, r] = s.split('=')
    return { L: side(l), R: side(r) }
}

// Перелёт: с этой стороны — на другую, этаж меняется
const moveTok = (eq: Eq, from: SideKey, floor: Floor, id: string): Eq => {
    const to: SideKey = from === 'L' ? 'R' : 'L'
    const toFloor: Floor = floor === 'num' ? 'den' : 'num'
    const tok = eq[from][floor].find((t) => t.id === id)
    if (!tok) return eq
    const next: Eq = { L: { num: [...eq.L.num], den: [...eq.L.den] }, R: { num: [...eq.R.num], den: [...eq.R.den] } }
    next[from][floor] = next[from][floor].filter((t) => t.id !== id)
    next[to][toFloor] = [...next[to][toFloor], tok]
    return next
}

// Буква «выражена»: одна на верхнем этаже своей стороны, без знаменателя, и больше её нигде нет
const isIsolated = (eq: Eq, target: string) => {
    for (const k of ['L', 'R'] as SideKey[]) {
        const s = eq[k], o = eq[k === 'L' ? 'R' : 'L']
        if (s.num.length === 1 && s.num[0].v === target && s.den.length === 0 && ![...o.num, ...o.den].some((t) => t.v === target)) return true
    }
    return false
}

const LETTER_COLORS = [GGEGE_PALETTE.teal.button, GGEGE_PALETTE.blue.button, GGEGE_PALETTE.purple.button, GGEGE_PALETTE.raspberry.button, GGEGE_PALETTE.green.button]
const colorOf = (v: string) => /^\d+$/.test(v) ? NUM_COLOR : LETTER_COLORS[[...v].reduce((s, c) => s + c.charCodeAt(0), 0) % LETTER_COLORS.length]

// ===== Отрисовка =====
const flight = { type: 'spring' as const, stiffness: 240, damping: 15 }

// Стикер-буква. motion.div (не button): в режиме «выбери этаж» буквы лежат внутри кликабельной зоны,
// а кнопка внутри кнопки недопустима.
// Мягкий клик на любое нажатие в уроке (буквы, этажи, варианты, «вернуть как было»). Кнопка перехода
// к следующей сцене (wt-next) звучит своим звуком — см. useSceneFocus.
const softClickOnTap = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest('button, [role="button"]') as HTMLButtonElement | null
    if (!el || el.disabled || el.classList.contains('wt-next')) return
    playSoftClick()
}

const TokChip = ({ tok, tappable, dim, glow, selected, onTap }: { tok: Tok; tappable: boolean; dim: boolean; glow: boolean; selected?: boolean; onTap?: () => void }) => {
    const color = colorOf(tok.v)
    return (
        <motion.div
            role={tappable ? 'button' : undefined}
            layoutId={tok.id}
            layout
            transition={{ layout: flight, scale: { type: 'spring', stiffness: 420, damping: 14 } }}
            animate={{ scale: selected ? 1.08 : 1 }}
            onClick={tappable ? (e) => { e.stopPropagation(); onTap?.() } : undefined}
            className={cn('inline-flex items-center justify-center min-w-[42px] h-[46px] md:min-w-[50px] md:h-[54px] px-2 rounded-xl border-2 font-black text-2xl md:text-3xl select-none',
                tappable ? 'cursor-pointer' : 'cursor-default pointer-events-none')}
            // Выделение без свечения: выбранная буква — белая рамка, подсвеченная — рамка толще и ярче фон
            style={{
                ...glassStickerStyle(color),
                borderWidth: selected || glow ? 3 : 2,
                borderColor: selected ? TEXT : color,
                background: selected || glow
                    ? `linear-gradient(${hexToRgba(color, 0.34)}, ${hexToRgba(color, 0.34)}), rgba(22, 31, 35, 0.62)`
                    : glassStickerStyle(color).background,
                opacity: dim ? 0.35 : 1,
                transition: 'opacity 0.35s, border-color 0.25s',
            }}
        >
            {tok.v}
        </motion.div>
    )
}

// Буква в тексте — тот же стикер (цвет + рамка), что и на доске
const LetterTag = ({ v }: { v: string }) => {
    const color = colorOf(v)
    return (
        <span className="inline-flex items-center justify-center min-w-[1.5em] px-1.5 mx-0.5 rounded-lg border-2 font-black align-baseline leading-[1.25]"
            style={{ ...glassStickerStyle(color), borderColor: color, color }}>{v}</span>
    )
}

const OneChip = ({ k }: { k: string }) => (
    <motion.span key={k} layout className="inline-flex items-center justify-center min-w-[42px] h-[46px] md:min-w-[50px] md:h-[54px] font-black text-3xl md:text-4xl"
        style={{ color: MUTED }}
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 12, delay: 0.25 }}>
        1
    </motion.span>
)

// Пустое место на ещё не существующем нижнем этаже — куда можно «поставить» букву
const GhostSlot = () => (
    <span className="inline-flex items-center justify-center min-w-[42px] h-[46px] md:min-w-[50px] md:h-[54px] rounded-xl border-2 border-dashed font-black text-2xl"
        style={{ borderColor: hexToRgba(ZONE_COLOR, 0.6), color: hexToRgba(ZONE_COLOR, 0.8) }}>?</span>
)

type ZoneState = 'idle' | 'wrong'
type BoardOpts = {
    tapLetters?: string[] | null   // кликать можно только эти (null — любые)
    interactive: boolean
    glowFloor?: Floor | null       // подсветить этаж, остальное приглушить
    glowLetters?: string[]
    selectedId?: string | null     // выбранная буква (режим «выбери этаж»)
    zones?: Record<string, ZoneState> | null // ключ `${side}-${floor}` — подсвеченные места, куда можно отправить букву
    onTap?: (side: SideKey, floor: Floor, id: string) => void
    onZone?: (side: SideKey, floor: Floor) => void
}

const ZONE_COLOR = GGEGE_PALETTE.blue.button

const SideView = ({ side, k, o }: { side: Side; k: SideKey; o: BoardOpts }) => {
    const zoneOf = (f: Floor) => o.zones?.[`${k}-${f}`]
    const chip = (t: Tok, floor: Floor) => {
        const can = o.interactive && (!o.tapLetters || o.tapLetters.includes(t.v)) && !zoneOf(floor)
        const dim = (o.glowFloor && o.glowFloor !== floor) || (o.interactive && !!o.tapLetters && !o.tapLetters.includes(t.v)) || (!!o.glowLetters && !o.glowLetters.includes(t.v))
        const glow = (o.glowFloor === floor) || (!!o.glowLetters && o.glowLetters.includes(t.v))
        return <TokChip key={t.id} tok={t} tappable={can} dim={!!dim} glow={glow} selected={o.selectedId === t.id} onTap={() => o.onTap?.(k, floor, t.id)} />
    }
    // Числа — впереди букв: пишем «2S», а не «S2»
    const row = (toks: Tok[], floor: Floor) => toks.length
        ? [...toks].sort((x, y) => Number(!/^\d+$/.test(x.v)) - Number(!/^\d+$/.test(y.v))).map((t) => chip(t, floor))
        : floor === 'den' ? <GhostSlot /> : <OneChip k={`one-${k}-${floor}`} />
    // Этаж-строка; если это подсвеченная зона — пунктирная рамка, клик отправляет туда букву
    const rowBox = (toks: Tok[], floor: Floor, pad: string) => {
        const z = zoneOf(floor)
        const base = cn('flex items-center justify-center gap-1', pad)
        if (!z) return <motion.div layout transition={flight} className={base}>{row(toks, floor)}</motion.div>
        const c = z === 'wrong' ? WRONG_COLOR : ZONE_COLOR
        return (
            <motion.div layout transition={flight} role="button" onClick={() => o.onZone?.(k, floor)}
                className={cn(base, 'rounded-2xl border-2 border-dashed px-1.5 py-1 cursor-pointer', z === 'wrong' && 'animate-zone-shake')}
                style={{ borderColor: hexToRgba(c, 0.8), backgroundColor: hexToRgba(c, 0.08) }}>
                {row(toks, floor)}
            </motion.div>
        )
    }
    const ghostDen = side.den.length === 0 && !!zoneOf('den')
    if (side.den.length === 0 && !ghostDen) return rowBox(side.num, 'num', '')
    return (
        <motion.div layout transition={flight} className="inline-flex flex-col items-stretch">
            {rowBox(side.num, 'num', 'pb-1.5')}
            <motion.div layout transition={flight} className={cn('rounded-full min-w-[52px]', ghostDen ? 'h-0 border-t-[3px] border-dashed' : 'h-[3px] bg-[#F2F7FB]')}
                style={ghostDen ? { borderColor: hexToRgba(TEXT, 0.4) } : undefined} />
            {rowBox(side.den, 'den', 'pt-1.5')}
        </motion.div>
    )
}

// reveal: 1 — видна только левая дробь, 2 — ещё «=», 3 — всё (место под скрытое зарезервировано, ничего не прыгает)
const Board = ({ eq, groupId, reveal = 3, ...o }: BoardOpts & { eq: Eq; groupId: string; reveal?: number }) => {
    const vis = (n: number): React.CSSProperties => ({ opacity: reveal >= n ? 1 : 0, transition: 'opacity 0.45s' })
    return (
        <LayoutGroup id={groupId}>
            <motion.div layout className="flex items-center justify-center gap-3 md:gap-4 py-2">
                <div style={vis(1)}><SideView side={eq.L} k="L" o={o} /></div>
                <motion.span layout transition={flight} className="font-black text-3xl md:text-4xl" style={{ color: MUTED, ...vis(2) }}>=</motion.span>
                <div style={vis(3)}><SideView side={eq.R} k="R" o={o} /></div>
            </motion.div>
        </LayoutGroup>
    )
}

// ===== Режим «выбери этаж»: кликнул букву — подсвечиваются 3 места, куда она могла бы полететь =====
// Верно только одно: на другую сторону и на другой этаж. Ошибки здесь — часть обучения, в ошибки урока не идут.
const other = (s: SideKey): SideKey => (s === 'L' ? 'R' : 'L')
const flip = (f: Floor): Floor => (f === 'num' ? 'den' : 'num')
type Sel = { s: SideKey; f: Floor; id: string; v: string }
const FLOOR_WORD: Record<Floor, string> = { num: 'наверху', den: 'внизу' }

const PickBoard = ({ eq, groupId, tapLetters, glowLetters, disabled, onMove, onWrong, onSelect }: {
    eq: Eq; groupId: string; tapLetters?: string[] | null; glowLetters?: string[]; disabled?: boolean
    onMove: (s: SideKey, f: Floor, id: string) => void
    onWrong?: (msg: string) => void
    onSelect?: (v: string | null) => void
}) => {
    const [sel, setSel] = useState<Sel | null>(null)
    const [wrongKey, setWrongKey] = useState<string | null>(null)
    useEffect(() => { if (disabled) setSel(null) }, [disabled])
    const zones: Record<string, ZoneState> | null = sel ? {
        [`${sel.s}-${flip(sel.f)}`]: 'idle', [`${other(sel.s)}-num`]: 'idle', [`${other(sel.s)}-den`]: 'idle',
    } : null
    if (zones && wrongKey && zones[wrongKey]) zones[wrongKey] = 'wrong'
    const tap = (s: SideKey, f: Floor, id: string) => {
        if (disabled) return
        const v = [...eq[s].num, ...eq[s].den].find((t) => t.id === id)?.v ?? ''
        const next = sel?.id === id ? null : { s, f, id, v }
        setSel(next); onSelect?.(next ? v : null)
    }
    const zone = (s: SideKey, f: Floor) => {
        if (!sel) return
        if (s === other(sel.s) && f === flip(sel.f)) {
            onMove(sel.s, sel.f, sel.id)
            setSel(null); onSelect?.(null)
            return
        }
        const key = `${s}-${f}`
        setWrongKey(key)
        setTimeout(() => setWrongKey((k) => (k === key ? null : k)), 700)
        playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
        onWrong?.(s === sel.s
            ? `${pickWrongTryPhrase()} Нужно через «=».`
            : `${pickWrongTryPhrase()} ${sel.v} была ${FLOOR_WORD[sel.f]}, значит будет ${FLOOR_WORD[flip(sel.f)]}.`)
    }
    return (
        <Board eq={eq} groupId={groupId} interactive={!disabled} tapLetters={tapLetters} glowLetters={sel ? undefined : glowLetters}
            selectedId={sel?.id} zones={zones} onTap={tap} onZone={zone} />
    )
}

// Неинтерактивная запись «b c / d» — для вариантов ответа
const PlainFrac = ({ s, className }: { s: string; className?: string }) => {
    const [n, d] = s.split('/')
    const T = ({ p }: { p: string }) => (
        <span className="inline-flex items-center gap-[0.08em]">
            {p.trim().split(/\s+/).map((v, i) => <span key={i} style={{ color: colorOf(v) }}>{v}</span>)}
        </span>
    )
    if (!d) return <span className={cn('font-black', className)}><T p={n} /></span>
    return (
        <span className={cn('inline-flex flex-col items-center font-black leading-tight', className)}>
            <T p={n} />
            <span className="w-full h-[2px] my-0.5 rounded-full bg-[#F2F7FB]" />
            <T p={d} />
        </span>
    )
}

// ===== Мелочи сцен =====
const TLine = ({ text, onDone, readMs = 450, small }: { text: string; onDone?: () => void; readMs?: number; small?: boolean }) => (
    <div className={cn('w-full text-center font-black text-[#F2F7FB]', small ? 'text-lg md:text-xl' : 'text-xl md:text-2xl')}>
        <Typewriter text={text} onDone={() => setTimeout(() => onDone?.(), readMs)} />
    </div>
)

const ReplyButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
    <motion.div className="w-full flex" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <button type="button" onClick={onClick} className={walkthroughButtonClass(true)} style={walkthroughButtonStyle(true)}>{children}</button>
    </motion.div>
)

const ResetButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" onClick={onClick}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#3A464E] bg-[#161F23] px-3 py-1.5 text-sm font-black text-[#9AA7B0] hover:text-[#F2F7FB]">
        <RotateCcw className="w-4 h-4" /> Вернуть как было
    </button>
)

function usePhase() {
    const [phase, setPhase] = useState(0)
    const go = (n: number) => setPhase((p) => Math.max(p, n))
    return { phase, go }
}

// ===== Сцена 0: это пропорция, два этажа =====
const FloorsScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [reveal, setReveal] = useState(1)
    const eq = parseEq('a / b = c / d')
    // Левая дробь → пауза → «=» → пауза → правая дробь → пауза → кнопка
    const startReveal = () => {
        setTimeout(() => setReveal(2), 900)
        setTimeout(() => setReveal(3), 1800)
        setTimeout(() => go(2), 2700)
    }
    return (
        <>
            <TLine text="Это пропорция." onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock onSettled={startReveal}>
                    <Board eq={eq} groupId="floors" interactive={false} reveal={reveal}
                        glowFloor={phase >= 5 ? 'den' : phase >= 3 ? 'num' : null} />
                </DiagramBlock>
            )}
            {phase === 2 && <ReplyButton onClick={() => go(3)}>Пропорция, понял</ReplyButton>}
            {(phase === 3 || phase === 4) && <TLine key="top" text="Это верхний этаж." onDone={() => go(4)} />}
            {phase === 4 && <ReplyButton onClick={() => go(5)}>Вижу верхний этаж</ReplyButton>}
            {phase >= 5 && <TLine key="bottom" text="А это нижний этаж." onDone={() => onSettled?.()} />}
        </>
    )
}

// ===== Сцена 1: свободная игра ab/cd = ef/kt =====
const JUGGLE = 'a b / c d = e f / k t'
const JuggleScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [eq, setEq] = useState(() => parseEq(JUGGLE))
    const [taps, setTaps] = useState(0)
    const tap = (s: SideKey, f: Floor, id: string) => {
        setEq((e) => moveTok(e, s, f, id))
        setTaps((n) => n + 1)
    }
    useEffect(() => {
        if (taps >= 3) go(3)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [taps])
    return (
        <>
            <div className="w-full text-center font-black text-[#F2F7FB] text-xl md:text-2xl">
                <Typewriter text="Любую букву можно перенести," onDone={() => setTimeout(() => go(1), 250)} />
            </div>
            {phase >= 1 && (
                <motion.div className="w-full text-center font-black text-2xl md:text-3xl" style={{ color: ACCENT }}
                    initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 13 }}
                    onAnimationComplete={() => setTimeout(() => go(2), 500)}>
                    но она ПОМЕНЯЕТ ЭТАЖ!
                </motion.div>
            )}
            {phase >= 2 && (
                <DiagramBlock>
                    <Board eq={eq} groupId="juggle" interactive onTap={tap} />
                </DiagramBlock>
            )}
            {phase >= 2 && phase < 3 && <TLine small text="Кликни на любую букву 👆" />}
            {phase >= 3 && <TLine small text="Видел? Буквы перелетают на другую сторону и меняют этаж! Можешь ещё пожонглировать 🤹" onDone={() => onSettled?.()} />}
        </>
    )
}

// Схема «верх ↘ низ, низ ↗ верх»: слева и справа по дроби из слов, стрелки по диагоналям через «=»
const DiagonalScheme = () => (
    <svg viewBox="0 0 280 120" className="w-full max-w-[300px]" style={{ fontFamily: 'var(--font-nunito), sans-serif' }}>
        <defs>
            {[['dg-a', GGEGE_PALETTE.teal.button], ['dg-b', ACCENT]].map(([id, c]) => (
                <Fragment key={id}>
                    <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M0,0 L10,5 L0,10 z" fill={c} />
                    </marker>
                    <marker id={`${id}-s`} viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M0,0 L10,5 L0,10 z" fill={c} />
                    </marker>
                </Fragment>
            ))}
        </defs>
        {[50, 230].map((x) => (
            <g key={x}>
                <text x={x} y={42} textAnchor="middle" fontSize="22" fontWeight={900} fill={TEXT}>верх</text>
                <line x1={x - 34} x2={x + 34} y1={58} y2={58} stroke={TEXT} strokeWidth={3} strokeLinecap="round" />
                <text x={x} y={92} textAnchor="middle" fontSize="22" fontWeight={900} fill={TEXT}>низ</text>
            </g>
        ))}
        <text x={140} y={67} textAnchor="middle" fontSize="28" fontWeight={900} fill={MUTED}>=</text>
        <line x1={92} y1={30} x2={186} y2={84} stroke={GGEGE_PALETTE.teal.button} strokeWidth={4} strokeLinecap="round" markerStart="url(#dg-a-s)" markerEnd="url(#dg-a)" />
        <line x1={92} y1={86} x2={186} y2={32} stroke={ACCENT} strokeWidth={4} strokeLinecap="round" markerStart="url(#dg-b-s)" markerEnd="url(#dg-b)" />
    </svg>
)

// ===== Сцена 2: правило =====
const REMEMBER_PHRASES = ['Здесь не думаем, здесь запоминаем', 'Тот случай, когда зубрить — норм', 'Выучи, как пароль от вайфая']
const RuleScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    // Случайная фраза — только после монтирования (hydration)
    const [phrase, setPhrase] = useState(REMEMBER_PHRASES[2])
    useEffect(() => { setPhrase(REMEMBER_PHRASES[Math.floor(Math.random() * REMEMBER_PHRASES.length)]) }, [])
    useEffect(() => { const t = setTimeout(() => go(1), 600); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <>
            {phase >= 1 && (
                <motion.div className="w-full" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <RememberPlate>
                        <div className="text-lg md:text-xl">Перекидываем через «=» — <span style={{ color: ACCENT }}>меняем этаж</span></div>
                        <div className="text-sm md:text-base" style={{ color: MUTED }}>{phrase}</div>
                        <div className="w-full flex justify-center pt-1"><DiagonalScheme /></div>
                    </RememberPlate>
                </motion.div>
            )}
            {phase >= 1 && <TLine small text="Букву можно перекинуть только по диагонали." onDone={() => onSettled?.()} />}
        </>
    )
}


// Строка-подсказка под доской: «выбери этаж» (голубая) или «не туда» (красная, держится до следующего действия)
const PickHint = ({ sel, wrong }: { sel: string | null; wrong: string | null }) => {
    if (wrong) return <div className="w-full text-center text-sm md:text-base font-bold rounded-xl px-3 py-2" style={{ color: WRONG_COLOR, backgroundColor: hexToRgba(WRONG_COLOR, 0.13) }}>{wrong}</div>
    if (sel) return (
        <motion.div className="w-full text-center text-sm md:text-base font-bold" style={{ color: ZONE_COLOR }}
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
            Куда полетит <LetterTag v={sel} />?
        </motion.div>
    )
    return null
}

// ===== Головоломка «вырази букву» (режим «выбери этаж») =====
const Puzzle = ({ init, target, best, groupId, onSolved }: { init: string; target: string; best: number; groupId: string; onSolved: (moves: number) => void }) => {
    const [eq, setEq] = useState(() => parseEq(init))
    const [moves, setMoves] = useState(0)
    const [solved, setSolved] = useState(false)
    const [sel, setSel] = useState<string | null>(null)
    const [wrong, setWrong] = useState<string | null>(null)
    const [resetN, setResetN] = useState(0)
    const move = (s: SideKey, f: Floor, id: string) => {
        if (solved) return
        const next = moveTok(eq, s, f, id)
        const m = moves + 1
        setEq(next); setMoves(m); setWrong(null)
        if (isIsolated(next, target)) {
            setSolved(true)
            showAnswerMeme(true)
            onSolved(m)
        }
    }
    const reset = () => { setEq(parseEq(init)); setMoves(0); setWrong(null); setSel(null); setResetN((n) => n + 1) }
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <PickBoard key={resetN} eq={eq} groupId={`${groupId}-${resetN}`} disabled={solved} glowLetters={solved ? [target] : undefined}
                onMove={move} onWrong={setWrong} onSelect={(v) => { setSel(v); if (v) setWrong(null) }} />
            {!solved && <PickHint sel={sel} wrong={wrong} />}
            <div className="flex items-center gap-3 text-sm font-bold" style={{ color: MUTED }}>
                <span>Ходов: <span className="tabular-nums" style={{ color: TEXT }}>{moves}</span></span>
                <span>· можно за {best}</span>
                {!solved && moves > 0 && <ResetButton onClick={reset} />}
            </div>
            {!solved && moves > best && (
                <div className="w-full text-center text-sm font-bold rounded-xl px-3 py-2" style={{ color: MUTED, backgroundColor: '#1C272C' }}>
                    Подсказка: <LetterTag v={target} /> должна остаться одна — перекидывай её соседей на другую сторону.
                </div>
            )}
        </div>
    )
}

// ===== Мини-игра «кликни букву и выбери этаж»: общий движок для сцен 4–6. Минимум слов — больше кликов =====
type ClickRound = { init: string; letter: string; after: React.ReactNode }
const ClickRoundsScene = ({ title, rounds, ask, onSettled }: { title: string; rounds: ClickRound[]; ask: (letter: string) => React.ReactNode; onSettled?: () => void }) => {
    const { phase, go } = usePhase()
    const [ri, setRi] = useState(0)
    const [eq, setEq] = useState(() => parseEq(rounds[0].init))
    const [done, setDone] = useState(false)
    const [sel, setSel] = useState<string | null>(null)
    const [wrong, setWrong] = useState<string | null>(null)
    const r = rounds[ri]
    const last = ri + 1 >= rounds.length
    const nextRound = () => {
        const n = ri + 1
        setRi(n); setEq(parseEq(rounds[n].init)); setDone(false); setSel(null); setWrong(null)
    }
    return (
        <>
            <TLine text={title} onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock>
                    <div key={ri} className="w-full flex flex-col items-center gap-2">
                        {/* Новое задание падает сверху, как варианты ответа */}
                        <div className={cn('w-full flex flex-col items-center gap-2', ri > 0 && 'drop-in-options')}>
                            <TrialDifficulty n={ri + 1} total={rounds.length} />
                            {rounds.length > 1 && (
                                <div className="flex items-center gap-2 text-sm font-black">
                                    <span className="px-2.5 h-7 inline-flex items-center rounded-full border-2 tabular-nums"
                                        style={{ borderColor: hexToRgba(ZONE_COLOR, 0.55), backgroundColor: hexToRgba(ZONE_COLOR, 0.16), color: ZONE_COLOR }}>
                                        {ri + 1}/{rounds.length}
                                    </span>
                                </div>
                            )}
                            <div className="text-lg md:text-xl font-black text-[#F2F7FB] text-center">{ask(r.letter)}</div>
                            <div>
                                <PickBoard eq={eq} groupId={`${title}-${ri}`} tapLetters={[r.letter]} glowLetters={done ? undefined : [r.letter]} disabled={done}
                                    onMove={(s, f, id) => { setEq((e) => moveTok(e, s, f, id)); setDone(true); setWrong(null); showAnswerMeme(true) }}
                                    onWrong={setWrong} onSelect={(v) => { setSel(v); if (v) setWrong(null) }} />
                            </div>
                        </div>
                        {!done && <PickHint sel={sel} wrong={wrong} />}
                        {done && (
                            <>
                                <FieryFeedbackBanner>{r.after}</FieryFeedbackBanner>
                                {last
                                    ? <SettleOnMount onSettled={onSettled} />
                                    : <ReplyButton onClick={nextRound}>Следующая →</ReplyButton>}
                            </>
                        )}
                    </div>
                </DiagramBlock>
            )}
        </>
    )
}

// Следим, чтобы в «Куда полетит?» этаж не пустел: «1» и «исчезла дробь» открываем ученику в следующих сценах
const WHERE_ROUNDS: ClickRound[] = [
    { init: 'a / b c = d / e', letter: 'b', after: 'Была внизу — стала наверху.' },
    { init: 'a t / b = c d / e', letter: 'c', after: 'Была наверху — стала внизу.' },
    { init: 'a b = c', letter: 'a', after: 'Справа появился нижний этаж.' },
    { init: 'a t = b / c d', letter: 'c', after: 'Была внизу — стала наверху.' },
    { init: 'x y / z = w', letter: 'x', after: 'Была слева — теперь справа.' },
    { init: 'm k = p / n', letter: 'm', after: 'Через «=» и вниз.' },
]
const WhereScene = ({ onSettled }: SceneProps) => (
    <ClickRoundsScene title="Куда полетит?" rounds={WHERE_ROUNDS} onSettled={onSettled}
        ask={(l) => <>Кликни на <LetterTag v={l} /></>} />
)

// ===== Сцена 5: пустой этаж — ученик сам замечает «1» =====
const ONE_ROUNDS: ClickRound[] = [
    { init: 'a / b = c / d', letter: 'a', after: <>Буква пропала — вместо неё <span className="rounded-[3px] px-[3px]" style={{ backgroundColor: MUTED, color: '#10181C' }}>1</span></> },
    { init: 'm / n = k', letter: 'k', after: <>Пусто не бывает — снова <span className="rounded-[3px] px-[3px]" style={{ backgroundColor: MUTED, color: '#10181C' }}>1</span></> },
]
const OneScene = ({ onSettled }: SceneProps) => (
    <ClickRoundsScene title="Опустеет верх?" rounds={ONE_ROUNDS} onSettled={onSettled}
        ask={(l) => <>Отправь <LetterTag v={l} /> через «=»</>} />
)

// ===== Сцена 6: пустой низ — дробь исчезает =====
const VANISH_ROUNDS: ClickRound[] = [
    { init: 'a = b / c', letter: 'c', after: 'Внизу пусто — дроби нет.' },
    { init: 'p / q = r', letter: 'q', after: 'Дроби снова нет.' },
]
const VanishScene = ({ onSettled }: SceneProps) => (
    <ClickRoundsScene title="Опустеет низ?" rounds={VANISH_ROUNDS} onSettled={onSettled}
        ask={(l) => <>Отправь <LetterTag v={l} /> через «=»</>} />
)


// ===== Сцена 7: вырази a =====
const ExpressScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    return (
        <>
            <TLine text="Теперь сам!" onDone={() => go(1)} />
            {phase >= 1 && (
                <motion.div className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    onAnimationComplete={() => go(1.5)}>
                    Оставь <LetterTag v="a" /> одну
                </motion.div>
            )}
            {phase >= 1.5 && (
                <DiagramBlock>
                    <Puzzle init="a / b = c / d" target="a" best={1} groupId="express" onSolved={() => go(2)} />
                </DiagramBlock>
            )}
            {phase >= 2 && <FieryFeedbackBanner>Есть! Мы выразили a.</FieryFeedbackBanner>}
            {phase >= 2 && <TLine small text="Хватило одного прыжка: b перелетела наверх справа." onDone={() => onSettled?.()} />}
        </>
    )
}

// ===== Сцена 8: тренировка «вырази букву» от простого к сложному =====
type Round = { init: string; target: string; best: number; title?: string; after?: string }
const ROUNDS: Round[] = [
    { init: 'a b = c', target: 'b', best: 1 },
    { init: 'a = b c', target: 'c', best: 1 },
    { init: 'a / b = c', target: 'a', best: 1 },
    { init: 'a = b / c', target: 'c', best: 2, after: 'Два хода: сначала c наверх, потом a вниз.' },
    { init: 'a / b = c / d', target: 'b', best: 3, after: 'b = ad / c. Сначала b подняли наверх вправо, потом убрали её соседей.' },
    { init: 'a / b = c / d', target: 'd', best: 3, after: 'd = bc / a — понадобилось три прыжка.' },
    { init: 'v = s / t', target: 't', best: 2, title: 'Скорость', after: 't = s / v — время = путь : скорость.' },
    { init: 'ρ = m / V', target: 'V', best: 2, title: 'Плотность' },
    { init: 'S = a h / 2', target: 'h', best: 2, title: 'Площадь треугольника', after: 'h = 2S / a. Двойка — тоже «буква», она прыгает так же.' },
]
const RoundsScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [ri, setRi] = useState(0)
    const [solvedIdx, setSolvedIdx] = useState<number | null>(null)
    const r = ROUNDS[ri]
    const last = ri + 1 >= ROUNDS.length
    return (
        <>
            <TLine text="Тренировка: вырази букву 🎯" onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock>
                    <div key={ri} className="w-full flex flex-col items-center gap-2">
                        <div className={cn('w-full flex flex-col items-center gap-2', ri > 0 && 'drop-in-options')}>
                        <TrialDifficulty n={ri + 1} total={ROUNDS.length} />
                        <div className="flex items-center gap-2 text-sm font-black">
                            <span className="px-2.5 h-7 inline-flex items-center rounded-full border-2 tabular-nums"
                                style={{ borderColor: hexToRgba(ACCENT, 0.55), backgroundColor: hexToRgba(ACCENT, 0.16), color: ACCENT }}>
                                {ri + 1}/{ROUNDS.length}
                            </span>
                            {r.title && <span style={{ color: MUTED }}>{r.title}</span>}
                        </div>
                        <div className="text-xl md:text-2xl font-black text-[#F2F7FB]">
                            Чему равно <LetterTag v={r.target} />?
                        </div>
                        <Puzzle init={r.init} target={r.target} best={r.best} groupId={`round-${ri}`} onSolved={() => setSolvedIdx(ri)} />
                        </div>
                        {solvedIdx === ri && (
                            <>
                                <FieryFeedbackBanner>{r.after ?? CORRECT_FEEDBACK_PHRASES[ri % CORRECT_FEEDBACK_PHRASES.length]}</FieryFeedbackBanner>
                                {last
                                    ? <SettleOnMount onSettled={onSettled} />
                                    : <ReplyButton onClick={() => setRi((i) => i + 1)}>Следующая →</ReplyButton>}
                            </>
                        )}
                    </div>
                </DiagramBlock>
            )}
        </>
    )
}
const SettleOnMount = ({ onSettled }: SceneProps) => {
    useEffect(() => { const t = setTimeout(() => onSettled?.(), 500); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}

const SCENES = [FloorsScene, JuggleScene, RuleScene, WhereScene, OneScene, VanishScene, ExpressScene, RoundsScene]
const SCENE_MAP_LABELS = ['Два этажа', 'Жонглирование', 'ЗАПОМНИ', 'Куда полетит?', 'Пустой этаж = 1', 'Дробь исчезла', 'Вырази a', 'Тренировка']
const NEXT_LABELS = ['Понял, два этажа', 'Буквы меняют этаж', 'Понял, можно только по диагонали', 'Этажи — изи!', 'Пустой этаж — это 1', 'Дробь исчезла!', 'Я выразил a', 'Я жонглёр 🤹']

// ===== Проверим себя =====
type Trial = { eq: string; target: string; options: string[]; correct: number; hint: string }
const TRIALS: Trial[] = [
    { eq: 'a / b = c / d', target: 'a', options: ['b c / d', 'b d / c', 'c d / b', 'd / b c'], correct: 0, hint: 'Перекинь b наверх вправо.' },
    { eq: 'a b = c', target: 'b', options: ['a c', 'c / a', 'a / c', 'c'], correct: 1, hint: 'a уходит вправо вниз.' },
    { eq: 'x = y / z', target: 'z', options: ['x y', 'x / y', 'y / x', 'y'], correct: 2, hint: 'z наверх влево, потом x вниз вправо.' },
    { eq: 'v = s / t', target: 's', options: ['v / t', 'v t', 't / v', 's v'], correct: 1, hint: 't уходит наверх влево.' },
    { eq: 'S = a h / 2', target: 'a', options: ['S h / 2', '2 h / S', '2 S / h', 'S / 2 h'], correct: 2, hint: '2 — наверх влево, h — вниз влево.' },
]

export const TypePropWalk = ({ onAnswer, onComplete, isAdmin = false }: Props & { isAdmin?: boolean }) => {
    const [startStep, setStartStep] = useState(0)
    const [phase, setPhase] = useState<'intro' | 'practice'>('intro')
    const [step, setStep] = useState(0)
    const [stepReady, setStepReady] = useState(false)
    const [advancing, setAdvancing] = useState(false)
    const [hadMistake, setHadMistake] = useState(false)
    const [trialIndex, setTrialIndex] = useState(0)
    const [checked, setChecked] = useState(false)
    const [typed, setTyped] = useState(false)
    const [wrongTried, setWrongTried] = useState<number[]>([])
    const [wrongFlash, setWrongFlash] = useState<string | null>(null)
    const [trialNextLabel, setTrialNextLabel] = useState('Дальше')
    const registerCombo = useWalkthroughCombo()
    const { bump: bumpNonce, nonceFor } = useReplayNonces()
    const latestSceneKey = phase === 'intro' ? `step-${step}` : `trial-${trialIndex}`
    const { isActive, sceneRef } = useSceneFocus(latestSceneKey, phase === 'intro' ? stepReady : checked)

    const handleNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            setAdvancing(false)
            if (step + 1 >= SCENES.length) { setPhase('practice'); return }
            setStep((s) => s + 1)
            setStepReady(false)
        }, SCENE_TRANSITION_PAUSE_MS)
    }
    const handleReplay = () => { bumpNonce(latestSceneKey); setStepReady(false) }
    const handleBack = () => {
        if (advancing || step === 0) return
        bumpNonce(`step-${step - 1}`)
        setStep(step - 1)
        setStepReady(false)
    }

    const trial = TRIALS[trialIndex]
    const answer = (i: number) => {
        if (checked || wrongTried.includes(i)) return
        if (i === trial.correct) {
            showAnswerMeme(true)
            registerCombo(wrongTried.length === 0)
            setWrongFlash(null); setChecked(true); setTrialNextLabel(pickFunNextLabel())
        } else {
            playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false)
            setHadMistake(true)
            setWrongTried((w) => [...w, i])
            setWrongFlash(`${pickWrongTryPhrase()} ${trial.hint}`)
        }
    }
    const nextTrial = () => {
        if (advancing) return
        if (trialIndex + 1 >= TRIALS.length) { onComplete(!hadMistake); onAnswer(hadMistake ? 'wrong' : 'right'); return }
        setAdvancing(true)
        setTimeout(() => {
            setAdvancing(false)
            setTrialIndex((i) => i + 1); setChecked(false); setTyped(false); setWrongTried([]); setWrongFlash(null)
        }, 300)
    }

    const jumpTo = (key: string) => {
        setAdvancing(false); setChecked(false); setTyped(false); setWrongTried([]); setWrongFlash(null)
        if (key.startsWith('step-')) {
            const i = Number(key.slice(5))
            bumpNonce(key)
            setPhase('intro'); setStartStep(i); setStep(i); setStepReady(false)
            return
        }
        setStartStep(SCENES.length); setStep(SCENES.length - 1)
        setTrialIndex(Number(key.slice(6))); setPhase('practice')
    }
    const mapEntries: AdminMapEntry[] = [
        ...SCENE_MAP_LABELS.map((label, i) => ({ dotKey: `s${i}`, label, jumpKey: `step-${i}`, isActive: phase === 'intro' && step === i, color: MAP_INTRO_COLOR })),
        ...TRIALS.map((_, i) => ({ dotKey: `t${i}`, label: `Задание ${i + 1}/${TRIALS.length}`, jumpKey: `trial-${i}`, isActive: phase === 'practice' && trialIndex === i, color: MAP_PRACTICE_COLOR })),
    ]

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-4" onClickCapture={softClickOnTap}>
            <WalkProgress entries={mapEntries} />
            {isAdmin && <AdminSceneMap enabled entries={mapEntries} onJump={jumpTo} disabled={advancing} />}
            <div className="w-full flex flex-col gap-4">
                {SCENES.map((Scene, i) => step >= i && i >= startStep ? (
                    <SceneWrapper key={`step-${i}`} innerRef={sceneRef(`step-${i}`)} active={isActive(`step-${i}`)}>
                        <Fragment key={`step-${i}-${nonceFor(`step-${i}`)}`}>
                            <Scene onSettled={() => i === step && setStepReady(true)} />
                        </Fragment>
                    </SceneWrapper>
                ) : null)}

                {phase === 'practice' && (
                    <SceneWrapper key={`trial-${trialIndex}`} innerRef={sceneRef(`trial-${trialIndex}`)} active={isActive(`trial-${trialIndex}`)}>
                        <div className="w-full flex items-center gap-3" aria-hidden>
                            <div className="flex-1 h-px bg-[#3A464E]" />
                            <span className="text-xs font-bold uppercase tracking-wide text-[#5C6B73]">Проверим себя</span>
                            <div className="flex-1 h-px bg-[#3A464E]" />
                        </div>
                        <TrialDifficulty n={trialIndex + 1} total={TRIALS.length} />
                        <div className="relative w-full flex items-center justify-center min-h-9">
                            <motion.div key={`cnt-${trialIndex}`} initial={trialIndex === 0 ? false : { scale: 1.8 }} animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 380, damping: 10 }}
                                className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-3 h-9 rounded-full border-2 font-black text-sm tabular-nums"
                                style={{ borderColor: hexToRgba(ACCENT, 0.55), backgroundColor: hexToRgba(ACCENT, 0.16), color: ACCENT }}>
                                <span>{trialIndex + 1}</span><span className="opacity-50 font-normal">/</span><span>{TRIALS.length}</span>
                            </motion.div>
                            <p className="text-base md:text-lg font-bold text-[#F2F7FB] text-center px-16">
                                <Typewriter key={`q-${trialIndex}`} text="Чему равно " onDone={() => setTyped(true)} />
                                {typed && (
                                    <motion.span key={`qt-${trialIndex}`} className="inline-block" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 14 }}>
                                        <LetterTag v={trial.target} />?
                                    </motion.span>
                                )}
                            </p>
                        </div>
                        <Board eq={parseEq(trial.eq)} groupId={`trial-${trialIndex}`} interactive={false} />
                        {checked && (
                            <motion.div className="w-full flex items-center justify-center gap-3 text-3xl md:text-4xl"
                                initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>
                                <span className="font-black" style={{ color: colorOf(trial.target) }}>{trial.target}</span>
                                <span className="font-black" style={{ color: MUTED }}>=</span>
                                <PlainFrac s={trial.options[trial.correct]} />
                            </motion.div>
                        )}
                        {!checked && typed && (
                            <div key={`opts-${trialIndex}`} className="drop-in-options grid grid-cols-2 gap-3 w-full">
                                {trial.options.map((opt, i) => {
                                    const isWrong = wrongTried.includes(i)
                                    return (
                                        <button key={i} type="button" disabled={isWrong} onClick={() => answer(i)}
                                            className={cn('min-h-[76px] rounded-xl border-2 border-b-4 text-2xl transition-colors flex items-center justify-center',
                                                isWrong ? 'border-[#DC605B] bg-[#DC605B22] opacity-60' : 'border-[#3A464E] bg-[#161F23] hover:border-[#4A90D9]')}>
                                            <PlainFrac s={opt} />
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                        {!checked && wrongFlash && <div className="rounded-xl px-4 py-2 font-bold w-full text-center" style={{ backgroundColor: hexToRgba(WRONG_COLOR, 0.13), color: WRONG_COLOR }}>{wrongFlash}</div>}
                        {checked && (
                            <FieryFeedbackBanner>
                                {CORRECT_FEEDBACK_PHRASES[(trialIndex + 3) % CORRECT_FEEDBACK_PHRASES.length]}
                            </FieryFeedbackBanner>
                        )}
                        {checked && <LocalAnswerConfetti />}
                    </SceneWrapper>
                )}
            </div>
            {phase === 'intro' ? (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || step === 0} />
                    <button type="button" onClick={handleNext} disabled={!stepReady || advancing}
                        className={walkthroughButtonClass(stepReady && !advancing)} style={walkthroughButtonStyle(stepReady && !advancing)}>
                        {NEXT_LABELS[step]}
                    </button>
                </div>
            ) : checked ? (
                <div className="w-full flex">
                    <button type="button" onClick={nextTrial} disabled={advancing}
                        className={walkthroughButtonClass(!advancing)} style={walkthroughButtonStyle(!advancing)}>
                        {trialIndex + 1 >= TRIALS.length ? 'Готово' : trialNextLabel}
                    </button>
                </div>
            ) : null}
        </div>
    )
}
