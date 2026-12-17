'use client'

// «Алгебра» → «Пропорция» → «Жонглируем буквами» (PROPWALK). Учим выражать одну переменную через другие.
// Механика — «этажи»: у каждой стороны равенства верхний этаж (числитель) и нижний (знаменатель).
// Кликнул на букву — она перелетает через «=» по диагонали и МЕНЯЕТ ЭТАЖ (верх → низ, низ → верх).
// Сцены: два этажа → свободное жонглирование → «выразить букву» (помощник подсказывает, на какую букву кликнуть,
// остальные бледные: сначала c за один клик, потом d за три) → «Теперь сам!» (кликай, пока цель не останется одна наверху).
// Затем «Проверим себя» — 5 заданий «чему равно …?» с выбором ответа.
// Цвета букв — палитра ggege без оранжевого; числа — серые.

import { Fragment, useEffect, useRef, useState } from 'react'
import { WalkProgress } from '@/store/use-walk-progress'
import { LayoutGroup, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import type { QuestionType } from './page'
import {
    DiagramBlock, glassStickerStyle,
    walkthroughButtonClass, walkthroughButtonStyle,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    pickWrongTryPhrase, pickFunNextLabel, LocalAnswerConfetti, CORRECT_FEEDBACK_PHRASES, useWalkthroughCombo,
    AdminSceneMap, MAP_INTRO_COLOR, MAP_PRACTICE_COLOR, type AdminMapEntry, FieryFeedbackBanner,
} from '@/components/geometry/WalkthroughLog'
import { playSoftClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { Typewriter } from '@/components/geometry/Typewriter'
import { GGEGE_PALETTE, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'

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
const ACCENT = GGEGE_PALETTE.purple.button
// Цвет искомой буквы в новом задании меняется (без красного/малинового: он про ошибку и без зелёного: он про «верно»)
const HOT_COLORS = [GGEGE_PALETTE.purple.button, GGEGE_PALETTE.blue.button, GGEGE_PALETTE.teal.button, GGEGE_PALETTE.orange.button]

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

// Все буквы белые (с 2026-12-18): цветом выделяем только ту, которую выражаем
const colorOf = (v: string) => { void v; return TEXT }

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

// Палец-указка: кончик в точке (x, y) контейнера, повёрнут на «вниз-налево». bounce — тычет в букву.
const FINGER_H = 84
const FingerPointer = ({ x, y, bounce, side }: { x: number; y: number; bounce: boolean; side: 'right' | 'left' }) => (
    <motion.div className="absolute left-0 top-0 pointer-events-none" style={{ zIndex: 5 }}
        initial={{ x, y, opacity: 0 }} animate={{ x, y, opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ x: { duration: 0.9, ease: 'easeInOut' }, y: { duration: 0.9, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}>
        <motion.div animate={bounce ? { x: [0, side === 'right' ? -10 : 10, 0], y: [0, 4, 0] } : { x: 0, y: 0 }}
            transition={bounce ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}>
            {side === 'right' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/finger-point.webp" alt="" draggable={false}
                    style={{ position: 'absolute', height: FINGER_H, width: FINGER_H * 0.437, maxWidth: 'none', left: -FINGER_H * 0.437 * 0.68, top: 0, transformOrigin: '68% 0%', transform: 'rotate(250deg)' }} />
            ) : (
                // Рука слева от уравнения, кончик пальца справа
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/finger-point-left.webp" alt="" draggable={false}
                    style={{ position: 'absolute', width: 96, height: 30, maxWidth: 'none', left: -96, top: -30 * 0.24 }} />
            )}
        </motion.div>
    </motion.div>
)

const TokChip = ({ tok, tappable, dim, glow, selected, ringColor, onTap }: { tok: Tok; tappable: boolean; dim: boolean; glow: boolean; selected?: boolean; ringColor?: string; onTap?: () => void }) => {
    // Белая буква в рамке без заливки; буква, которую выражаем (ringColor), — цветная и с заливкой
    const color = ringColor ?? '#C9D3D9'
    return (
        <motion.div
            role={tappable ? 'button' : undefined}
            data-letter={tok.v}
            layoutId={tok.id}
            layout
            transition={{ layout: flight, scale: { type: 'spring', stiffness: 420, damping: 14 } }}
            animate={{ scale: selected ? 1.08 : 1 }}
            onClick={tappable ? (e) => { e.stopPropagation(); onTap?.() } : undefined}
            className={cn('relative inline-flex items-center justify-center min-w-[42px] h-[46px] md:min-w-[50px] md:h-[54px] px-2 rounded-xl border-2 font-black text-2xl md:text-3xl select-none',
                tappable ? 'cursor-pointer' : 'cursor-default pointer-events-none')}
            // Выделение без свечения: выбранная буква — белая рамка, подсвеченная — рамка толще и ярче фон
            style={{
                color: ringColor ?? TEXT,
                borderWidth: selected || glow ? 3 : 2,
                borderColor: selected ? TEXT : color,
                background: selected || glow || ringColor
                    ? `linear-gradient(${hexToRgba(color, 0.28)}, ${hexToRgba(color, 0.28)}), rgba(22, 31, 35, 0.62)`
                    : 'transparent',
                opacity: dim ? 0.35 : 1,
                                transition: 'opacity 0.35s, border-color 0.25s',
            }}
        >
            {tok.v}
        </motion.div>
    )
}

// Буква в тексте — тот же стикер (цвет + рамка), что и на доске
const LetterTag = ({ v, hot }: { v: string; hot?: boolean | string }) => {
    const color = typeof hot === 'string' ? hot : hot ? ACCENT : colorOf(v)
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
    ringLetters?: string[]         // обвести буквы (что нужно выразить)
    ringColor?: string
    dimLetters?: string[]          // приглушить эти буквы
    noDim?: boolean                // ничего не бледнить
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
        const ring = !!o.ringLetters && o.ringLetters.includes(t.v)
        const dim = (!!o.dimLetters && o.dimLetters.includes(t.v)) || !o.noDim && !ring && ((o.glowFloor && o.glowFloor !== floor) || (o.interactive && !!o.tapLetters && !o.tapLetters.includes(t.v)) || (!!o.glowLetters && !o.glowLetters.includes(t.v)))
        const glow = (o.glowFloor === floor) || (!!o.glowLetters && o.glowLetters.includes(t.v))
        return <TokChip key={t.id} tok={t} tappable={can} dim={!!dim} glow={glow} selected={o.selectedId === t.id} ringColor={ring ? o.ringColor : undefined} onTap={() => o.onTap?.(k, floor, t.id)} />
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
        setTimeout(() => setReveal(2), 350)
        setTimeout(() => setReveal(3), 700)
        setTimeout(() => go(2), 1100)
    }
    return (
        <>
            <TLine text="Это пропорция." readMs={150} onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock onSettled={startReveal}>
                    <Board eq={eq} groupId="floors" interactive={false} reveal={reveal}
                        glowFloor={phase >= 5 ? 'den' : phase >= 3 ? 'num' : null} />
                </DiagramBlock>
            )}
            {phase === 2 && <ReplyButton onClick={() => go(3)}>Пропорция, понял</ReplyButton>}
            {(phase === 3 || phase === 4) && <TLine key="top" text="Это верхний этаж." readMs={150} onDone={() => go(4)} />}
            {phase === 4 && <ReplyButton onClick={() => go(5)}>Вижу верхний этаж</ReplyButton>}
            {phase >= 5 && <TLine key="bottom" text="А это нижний этаж." readMs={150} onDone={() => onSettled?.()} />}
        </>
    )
}

// ===== Сцена 1: свободная игра ab/cd = ef/kt =====
// Текст из кусков по очереди: каждый печатается после предыдущего, у куска может быть свой цвет и перенос строки
const TypedParts = ({ parts, onDone }: { parts: { t: string; color?: string; br?: boolean }[]; onDone?: () => void }) => {
    const [i, setI] = useState(0)
    return (
        <div className="w-full text-center font-black text-[#F2F7FB] text-lg md:text-xl">
            {parts.map((p, n) => n > i ? null : (
                <Fragment key={n}>
                    <span style={p.color ? { color: p.color } : undefined}>
                        {n < i ? p.t : <Typewriter text={p.t} onDone={() => setTimeout(() => { if (n + 1 >= parts.length) onDone?.(); else setI(n + 1) }, 120)} />}
                    </span>
                    {p.br && n < i && <br />}
                </Fragment>
            ))}
        </div>
    )
}

const JUGGLE = 'a / b = c / d'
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
            {phase >= 3 && (
                <TypedParts onDone={() => onSettled?.()} parts={[
                    { t: 'Смотри!', br: true },
                    { t: 'Буквы перелетают на другую сторону', br: true },
                    { t: 'и ' }, { t: 'меняют этаж!', color: ACCENT, br: true },
                    { t: 'Пожонглируй ещё! 🤹' },
                ]} />
            )}
        </>
    )
}

// ===== Сцена 2: «выразить» — помощник подсказывает, куда кликнуть =====
// order — буквы, на которые по очереди кликаем; остальные бледные, цель обведена.
const GuidedRound = ({ init, target, steps, done, onSolved }: {
    init: string; target: string
    steps: { letter: string; text: React.ReactNode; look?: React.ReactNode; dim?: string[] }[]
    done: string; onSolved: () => void
}) => {
    const [eq, setEq] = useState(() => parseEq(init))
    const [stage, setStage] = useState(0) // 0 — пишем вопрос, 1 — рисуем овал, 2 — кликаем
    const [k, setK] = useState(0)
    const solved = k >= steps.length
    // Сначала «смотри…» (левые буквы бледные), через паузу — «кликни на …»
    const [clickShown, setClickShown] = useState(false)
    useEffect(() => {
        setClickShown(false)
        if (stage < 2 || solved) return
        const t = setTimeout(() => setClickShown(true), steps[k].look ? 1500 : 0)
        return () => clearTimeout(t)
    }, [stage, k, solved]) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (s: SideKey, f: Floor, id: string) => {
        if (solved || stage < 2 || !clickShown) return
        const v = [...eq[s].num, ...eq[s].den].find((t) => t.id === id)?.v
        if (v !== steps[k].letter) return
        setEq((e) => moveTok(e, s, f, id))
        const n = k + 1
        setK(n)
        if (n >= steps.length) { showAnswerMeme(true); setTimeout(onSolved, 700) }
    }
    // Палец: сначала на искомой букве (тычет), потом плавно съезжает к той, на которую кликнуть
    const boardRef = useRef<HTMLDivElement>(null)
    const [finger, setFinger] = useState<{ x: number; y: number; side: 'right' | 'left' } | null>(null)
    useEffect(() => {
        if (stage < 1 || solved) return
        const letter = stage === 1 ? target : steps[k].letter
        // Рука на другой стороне: прежняя исчезает сразу, новая появится через паузу
        const nowLeft = [...eq.L.num, ...eq.L.den].some((t) => t.v === letter)
        setFinger((f) => (f && (f.side === 'left') !== nowLeft ? null : f))
        const t = setTimeout(() => {
            const b = boardRef.current, el = b?.querySelector<HTMLElement>(`[data-letter="${letter}"]`)
            if (!b || !el) return
            const br = b.getBoundingClientRect(), r = el.getBoundingClientRect()
            const onLeft = [...eq.L.num, ...eq.L.den].some((t) => t.v === letter)
            if (!onLeft) { setFinger({ x: r.right - br.left + 10, y: r.top - br.top + r.height * 0.4, side: 'right' }); return }
            // Левая рука: слева от всей левой части уравнения, на высоте нужной буквы
            const lefts = [...eq.L.num, ...eq.L.den].map((t) => b.querySelector<HTMLElement>(`[data-letter="${t.v}"]`)?.getBoundingClientRect().left ?? r.left)
            setFinger({ x: Math.min(...lefts) - br.left - 12, y: r.top - br.top + r.height / 2, side: 'left' })
        }, stage === 1 && k === 0 ? 50 : 750)
        return () => clearTimeout(t)
    }, [stage, k, solved]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div ref={boardRef} className="relative">
            <Board eq={eq} groupId={`guided-${init}-${target}`} interactive={!solved && stage >= 2}
                tapLetters={solved || stage < 2 || !clickShown ? null : [steps[k].letter]} noDim
                dimLetters={stage >= 2 && !solved ? steps[k].dim : undefined}
                ringLetters={[target]} ringColor={solved ? OK_COLOR : ACCENT} onTap={tap} />
            {finger && !solved && <FingerPointer key={finger.side} x={finger.x} y={finger.y} bounce={stage === 1} side={finger.side} />}
            </div>
            <div className="w-full text-center font-black text-[#F2F7FB] text-xl md:text-2xl"
                style={{ opacity: k >= 1 && !solved ? 0.3 : 1, transition: 'opacity 0.5s' }}>
                <Typewriter text="Задание: вырази " onDone={() => setTimeout(() => setStage(1), 300)} />
                {stage >= 1 && (
                    <motion.span className="inline-block" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 14 }} onAnimationComplete={() => setTimeout(() => setStage((g) => Math.max(g, 2)), 1800)}>
                        <LetterTag v={target} hot />
                    </motion.span>
                )}
            </div>
            {stage >= 2 && !solved && (
                <motion.div key={k} className="w-full text-center text-lg md:text-xl font-black" style={{ color: TEXT }}
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                    {steps[k].look && <div>{steps[k].look}</div>}
                    {clickShown && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>{steps[k].text}</motion.div>}
                </motion.div>
            )}
            {solved && <FieryFeedbackBanner>{done}</FieryFeedbackBanner>}
        </div>
    )
}

const ExpressDemoScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [round, setRound] = useState(1)
    return (
        <>
            {round === 1 && (
                <DiagramBlock>
                    <div key="r1" className="w-full flex flex-col items-center gap-2">
                        <GuidedRound init="a / b = c / d" target="c" done="Готово! Ты выразил c!"
                            steps={[{ letter: 'd', dim: ['a', 'b'], text: <>Для этого давай уберём <LetterTag v="d" /></> }]}
                            onSolved={() => go(1)} />
                        {phase >= 1 && <ReplyButton onClick={() => { setRound(2); go(2) }}>Ещё одну!</ReplyButton>}
                    </div>
                </DiagramBlock>
            )}
            {round === 2 && (
                <DiagramBlock>
                    <div key="r2" className="w-full flex flex-col items-center gap-2 drop-in-options">
                        <GuidedRound init="a / b = c / d" target="d" done="Ты выразил d!"
                            steps={[
                                { letter: 'd', dim: ['a', 'b', 'c'], text: <>Сначала подними <LetterTag v="d" hot /></> },
                                { letter: 'a', dim: ['b', 'c'], text: <>Теперь убери <LetterTag v="a" /></> },
                                { letter: 'b', dim: ['a', 'c'], text: <>И убери <LetterTag v="b" /></> },
                            ]}
                            onSolved={() => go(3)} />
                        {phase >= 3 && <TLine small text="Выразить — оставить букву одну, а соседей перекинуть на другую сторону." onDone={() => onSettled?.()} />}
                    </div>
                </DiagramBlock>
            )}
        </>
    )
}

// ===== Сцена 3: сам. Кликай, пока нужная буква не останется одна наверху =====
const Puzzle = ({ init, target, best, groupId, color, onSolved }: { init: string; target: string; best: number; groupId: string; color: string; onSolved: (moves: number) => void }) => {
    const [eq, setEq] = useState(() => parseEq(init))
    const [moves, setMoves] = useState(0)
    const [solved, setSolved] = useState(false)
    const [resetN, setResetN] = useState(0)
    const tap = (s: SideKey, f: Floor, id: string) => {
        if (solved) return
        const next = moveTok(eq, s, f, id)
        const m = moves + 1
        setEq(next); setMoves(m)
        if (isIsolated(next, target)) {
            setSolved(true)
            showAnswerMeme(true)
            onSolved(m)
        }
    }
    const reset = () => { setEq(parseEq(init)); setMoves(0); setResetN((n) => n + 1) }
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <Board key={resetN} eq={eq} groupId={`${groupId}-${resetN}`} interactive={!solved}
                glowLetters={solved ? [target] : undefined} ringLetters={[target]} ringColor={solved ? OK_COLOR : color} onTap={tap} />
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

type Round = { init: string; target: string; best: number; title?: string; after?: string }
const ROUNDS: Round[] = [
    { init: 'a / c = b e', target: 'b', best: 1 },
    { init: 'a / c = t n / p', target: 'n', best: 2, after: 'n свободна, красотка' },
    { init: 'a / b = c / d', target: 'b', best: 3, after: 'Три прыжка и ни одной слезы' },
    { init: 'v = s / t', target: 't', best: 2, title: 'Скорость', after: 'Время теперь у тебя в кармане' },
    { init: 'ρ = m / V', target: 'V', best: 2, title: 'Плотность' },
    { init: 'S = a h / 2', target: 'h', best: 2, title: 'Площадь треугольника', after: 'Даже двойка не выкрутилась' },
    { init: 'F = G m M / r', target: 'm', best: 3, title: 'Сила тяготения', after: 'Космос покорён' },
    { init: 'a / b = c d / e f', target: 'f', best: 3, after: 'Это уровень босса, а ты справился' },
]
const RoundsScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [ri, setRi] = useState(0)
    const [solvedIdx, setSolvedIdx] = useState<number | null>(null)
    const r = ROUNDS[ri]
    const last = ri + 1 >= ROUNDS.length
    return (
        <>
            <TLine text="Теперь сам!" onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock>
                    <div key={ri} className="w-full flex flex-col items-center gap-2">
                        <div className={cn('w-full flex flex-col items-center gap-2', ri > 0 && 'drop-in-options')}>
                            <TrialDifficulty n={ri + 1} total={ROUNDS.length}>
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-sm font-black">
                                        <TrialCounter n={ri + 1} total={ROUNDS.length} />
                                        {r.title && <span style={{ color: MUTED }}>{r.title}</span>}
                                    </div>
                                    <div className="text-xl md:text-2xl font-black text-[#F2F7FB] text-center">
                                        Задание: вырази <LetterTag v={r.target} hot={HOT_COLORS[ri % HOT_COLORS.length]} />
                                    </div>
                                </div>
                            </TrialDifficulty>
                            <Puzzle init={r.init} target={r.target} best={r.best} groupId={`round-${ri}`} color={HOT_COLORS[ri % HOT_COLORS.length]} onSolved={() => setSolvedIdx(ri)} />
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

const FRAC_SCENES = [FloorsScene, JuggleScene, ExpressDemoScene, RoundsScene]
const FRAC_MAP_LABELS = ['Два этажа', 'Жонглирование', 'Выразить букву', 'Сам']
const FRAC_NEXT_LABELS = ['Понял, два этажа', 'Это весело 🥳🥳', 'Понял, выражаем', 'Я жонглёр']


// ===== Проверим себя =====
type Trial = { eq: string; target: string; options: string[]; correct: number; hint: string }
const FRAC_TRIALS: Trial[] = [
    { eq: 'a / b = c / d', target: 'a', options: ['b c / d', 'b d / c', 'c d / b', 'd / b c'], correct: 0, hint: 'Перекинь b наверх вправо.' },
    { eq: 'a b = c', target: 'b', options: ['a c', 'c / a', 'a / c', 'c'], correct: 1, hint: 'a уходит вправо вниз.' },
    { eq: 'x = y / z', target: 'z', options: ['x y', 'x / y', 'y / x', 'y'], correct: 2, hint: 'z наверх влево, потом x вниз вправо.' },
    { eq: 'v = s / t', target: 's', options: ['v / t', 'v t', 't / v', 's v'], correct: 1, hint: 't уходит наверх влево.' },
    { eq: 'S = a h / 2', target: 'a', options: ['S h / 2', '2 h / S', '2 S / h', 'S / 2 h'], correct: 2, hint: '2 — наверх влево, h — вниз влево.' },
]

// ======================================================================================
// ===== Урок «Перебрасываем слагаемые»: a + b = c — слагаемое летит через «=» и меняет знак =====
// ======================================================================================
type Term = { id: string; v: string; neg: boolean }
type SumEq = { L: Term[]; R: Term[] }

// 'a + b = c - d' — слагаемые через пробел, знаки отдельными словами
const parseSum = (s: string): SumEq => {
    const counts: Record<string, number> = {}
    const side = (part: string): Term[] => {
        const out: Term[] = []
        let neg = false
        for (const tok of part.trim().split(/\s+/).filter(Boolean)) {
            if (tok === '+') { neg = false; continue }
            if (tok === '-' || tok === '−') { neg = true; continue }
            counts[tok] = (counts[tok] ?? 0) + 1
            out.push({ id: `${tok}${counts[tok]}`, v: tok, neg })
            neg = false
        }
        return out
    }
    const [l, r] = s.split('=')
    return { L: side(l), R: side(r) }
}
// Слагаемое летит на другую сторону и меняет знак
const moveTerm = (eq: SumEq, from: SideKey, id: string): SumEq => {
    const t = eq[from].find((x) => x.id === id)
    if (!t) return eq
    const to: SideKey = from === 'L' ? 'R' : 'L'
    return { ...eq, [from]: eq[from].filter((x) => x.id !== id), [to]: [...eq[to], { ...t, neg: !t.neg }] } as SumEq
}
const isSumIsolated = (eq: SumEq, target: string) => (['L', 'R'] as SideKey[]).some((k) => {
    const s = eq[k], o = eq[k === 'L' ? 'R' : 'L']
    return s.length === 1 && s[0].v === target && !s[0].neg && !o.some((t) => t.v === target)
})

type SumOpts = {
    interactive: boolean
    tapLetters?: string[] | null
    glowLetters?: string[]
    dimLetters?: string[]
    ringLetters?: string[]
    ringColor?: string
    noDim?: boolean
    onTap?: (side: SideKey, id: string) => void
}
const SignMark = ({ neg, first }: { neg: boolean; first: boolean }) => {
    if (first && !neg) return null
    return (
        <motion.span key={neg ? 'm' : 'p'} className="font-black text-2xl md:text-3xl select-none" style={{ color: MUTED }}
            initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 12, delay: 0.2 }}>
            {neg ? '−' : '+'}
        </motion.span>
    )
}
const SumSide = ({ terms, k, o }: { terms: Term[]; k: SideKey; o: SumOpts }) => {
    if (!terms.length) return <motion.span layout className="font-black text-3xl md:text-4xl" style={{ color: MUTED }}>0</motion.span>
    return (
        <motion.div layout transition={flight} className="inline-flex items-center gap-1.5">
            {terms.map((t, i) => {
                const ring = !!o.ringLetters?.includes(t.v)
                const can = o.interactive && (!o.tapLetters || o.tapLetters.includes(t.v))
                const dim = !!o.dimLetters?.includes(t.v) || (!o.noDim && !ring && ((o.interactive && !!o.tapLetters && !o.tapLetters.includes(t.v)) || (!!o.glowLetters && !o.glowLetters.includes(t.v))))
                const glow = !!o.glowLetters?.includes(t.v)
                return (
                    <Fragment key={t.id}>
                        <SignMark neg={t.neg} first={i === 0} />
                        <TokChip tok={t} tappable={can} dim={dim} glow={glow} ringColor={ring ? o.ringColor : undefined} onTap={() => o.onTap?.(k, t.id)} />
                    </Fragment>
                )
            })}
        </motion.div>
    )
}
const SumBoard = ({ eq, groupId, ...o }: SumOpts & { eq: SumEq; groupId: string }) => (
    <LayoutGroup id={groupId}>
        <motion.div layout className="flex items-center justify-center gap-2 md:gap-3 py-2">
            <SumSide terms={eq.L} k="L" o={o} />
            <motion.span layout transition={flight} className="font-black text-3xl md:text-4xl" style={{ color: MUTED }}>=</motion.span>
            <SumSide terms={eq.R} k="R" o={o} />
        </motion.div>
    </LayoutGroup>
)
const PlainSum = ({ s, className }: { s: string; className?: string }) => <span className={cn('font-black', className)}>{s}</span>

// ===== Сцена 0: жонглируем слагаемыми =====
const SumJuggleScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [eq, setEq] = useState(() => parseSum('a + b = c - d'))
    const [taps, setTaps] = useState(0)
    useEffect(() => { if (taps >= 3) go(3) }, [taps]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <>
            <TLine text="Слагаемые тоже можно переносить." readMs={200} onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock onSettled={() => go(2)}>
                    <SumBoard eq={eq} groupId="sum-juggle" interactive={phase >= 2}
                        onTap={(s, id) => { setEq((e) => moveTerm(e, s, id)); setTaps((n) => n + 1) }} />
                </DiagramBlock>
            )}
            {phase >= 2 && phase < 3 && <TLine small text="Кликни на любую букву 👆" />}
            {phase >= 3 && (
                <TypedParts onDone={() => onSettled?.()} parts={[
                    { t: 'Смотри!', br: true },
                    { t: 'Через «равно» слагаемое', br: true },
                    { t: 'меняет знак!', color: ACCENT, br: true },
                    { t: 'Пожонглируй ещё! 🤹' },
                ]} />
            )}
        </>
    )
}

// ===== Сцена 1: «выразить» с помощью пальца =====
const GuidedSum = ({ init, target, steps, done, onSolved }: {
    init: string; target: string
    steps: { letter: string; text: React.ReactNode; dim?: string[] }[]
    done: string; onSolved: () => void
}) => {
    const [eq, setEq] = useState(() => parseSum(init))
    const [stage, setStage] = useState(0)
    const [k, setK] = useState(0)
    const solved = k >= steps.length
    const tap = (s: SideKey, id: string) => {
        if (solved || stage < 2) return
        const v = eq[s].find((t) => t.id === id)?.v
        if (v !== steps[k].letter) return
        setEq((e) => moveTerm(e, s, id))
        const n = k + 1
        setK(n)
        if (n >= steps.length) { showAnswerMeme(true); setTimeout(onSolved, 700) }
    }
    const boardRef = useRef<HTMLDivElement>(null)
    const [finger, setFinger] = useState<{ x: number; y: number; side: 'right' | 'left' } | null>(null)
    useEffect(() => {
        if (stage < 1 || solved) return
        const letter = stage === 1 ? target : steps[k].letter
        const nowLeft = eq.L.some((t) => t.v === letter)
        setFinger((f) => (f && (f.side === 'left') !== nowLeft ? null : f))
        const t = setTimeout(() => {
            const b = boardRef.current, el = b?.querySelector<HTMLElement>(`[data-letter="${letter}"]`)
            if (!b || !el) return
            const br = b.getBoundingClientRect(), r = el.getBoundingClientRect()
            if (!nowLeft) { setFinger({ x: r.right - br.left + 10, y: r.top - br.top + r.height * 0.4, side: 'right' }); return }
            const lefts = eq.L.map((t2) => b.querySelector<HTMLElement>(`[data-letter="${t2.v}"]`)?.getBoundingClientRect().left ?? r.left)
            setFinger({ x: Math.min(...lefts) - br.left - 12, y: r.top - br.top + r.height / 2, side: 'left' })
        }, stage === 1 && k === 0 ? 50 : 750)
        return () => clearTimeout(t)
    }, [stage, k, solved]) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div ref={boardRef} className="relative">
                <SumBoard eq={eq} groupId={`gsum-${init}-${target}`} interactive={!solved && stage >= 2}
                    tapLetters={solved || stage < 2 ? null : [steps[k].letter]} noDim
                    dimLetters={stage >= 2 && !solved ? steps[k].dim : undefined}
                    ringLetters={[target]} ringColor={solved ? OK_COLOR : ACCENT} onTap={tap} />
                {finger && !solved && <FingerPointer key={finger.side} x={finger.x} y={finger.y} bounce={stage === 1} side={finger.side} />}
            </div>
            <div className="w-full text-center font-black text-[#F2F7FB] text-xl md:text-2xl"
                style={{ opacity: k >= 1 && !solved ? 0.3 : 1, transition: 'opacity 0.5s' }}>
                <Typewriter text="Задание: вырази " onDone={() => setTimeout(() => setStage(1), 300)} />
                {stage >= 1 && (
                    <motion.span className="inline-block" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 14 }} onAnimationComplete={() => setTimeout(() => setStage((g) => Math.max(g, 2)), 1800)}>
                        <LetterTag v={target} hot />
                    </motion.span>
                )}
            </div>
            {stage >= 2 && !solved && (
                <motion.div key={k} className="w-full text-center text-lg md:text-xl font-black" style={{ color: TEXT }}
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                    {steps[k].text}
                </motion.div>
            )}
            {solved && <FieryFeedbackBanner>{done}</FieryFeedbackBanner>}
        </div>
    )
}

const SumExpressDemoScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [round, setRound] = useState(1)
    return (
        <>
            {round === 1 && (
                <DiagramBlock>
                    <div key="r1" className="w-full flex flex-col items-center gap-2">
                        <GuidedSum init="a + b = c" target="b" done="Готово! Ты выразил b!"
                            steps={[{ letter: 'a', dim: ['c'], text: <>Для этого давай уберём <LetterTag v="a" /></> }]}
                            onSolved={() => go(1)} />
                        {phase >= 1 && <ReplyButton onClick={() => { setRound(2); go(2) }}>Ещё одну!</ReplyButton>}
                    </div>
                </DiagramBlock>
            )}
            {round === 2 && (
                <DiagramBlock>
                    <div key="r2" className="w-full flex flex-col items-center gap-2 drop-in-options">
                        <GuidedSum init="a = b - c" target="c" done="Готово! Ты выразил c!"
                            steps={[
                                { letter: 'c', dim: ['a', 'b'], text: <>Сначала перенеси <LetterTag v="c" hot /></> },
                                { letter: 'a', dim: ['b'], text: <>Теперь убери <LetterTag v="a" /></> },
                            ]}
                            onSolved={() => go(3)} />
                        {phase >= 3 && <TLine small text="Знак поменялся, и буква осталась одна." onDone={() => onSettled?.()} />}
                    </div>
                </DiagramBlock>
            )}
        </>
    )
}

// ===== Сцена 2: сам =====
const SumPuzzle = ({ init, target, best, groupId, color, onSolved }: { init: string; target: string; best: number; groupId: string; color: string; onSolved: (moves: number) => void }) => {
    const [eq, setEq] = useState(() => parseSum(init))
    const [moves, setMoves] = useState(0)
    const [solved, setSolved] = useState(false)
    const [resetN, setResetN] = useState(0)
    const tap = (s: SideKey, id: string) => {
        if (solved) return
        const next = moveTerm(eq, s, id)
        const m = moves + 1
        setEq(next); setMoves(m)
        if (isSumIsolated(next, target)) { setSolved(true); showAnswerMeme(true); onSolved(m) }
    }
    const reset = () => { setEq(parseSum(init)); setMoves(0); setResetN((n) => n + 1) }
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <SumBoard key={resetN} eq={eq} groupId={`${groupId}-${resetN}`} interactive={!solved}
                glowLetters={solved ? [target] : undefined} ringLetters={[target]} ringColor={solved ? OK_COLOR : color} onTap={tap} />
            <div className="flex items-center gap-3 text-sm font-bold" style={{ color: MUTED }}>
                <span>Ходов: <span className="tabular-nums" style={{ color: TEXT }}>{moves}</span></span>
                <span>· можно за {best}</span>
                {!solved && moves > 0 && <ResetButton onClick={reset} />}
            </div>
            {!solved && moves > best && (
                <div className="w-full text-center text-sm font-bold rounded-xl px-3 py-2" style={{ color: MUTED, backgroundColor: '#1C272C' }}>
                    Подсказка: <LetterTag v={target} /> должна остаться одна, и со знаком плюс.
                </div>
            )}
        </div>
    )
}
const SUM_ROUNDS: Round[] = [
    { init: 'a + b = c', target: 'b', best: 1 },
    { init: 'a = b - c', target: 'b', best: 1, after: 'Минус улетел — стал плюсом' },
    { init: 'a - b = c', target: 'b', best: 2, after: 'Минус перед буквой — не приговор' },
    { init: 'P = a + b + c', target: 'c', best: 2, title: 'Периметр', after: 'Периметр покорён' },
    { init: 'S = a + b - c', target: 'a', best: 2, title: 'Счёт в магазине', after: 'Чек сошёлся, мама довольна' },
    { init: 'a + b = c - d', target: 'd', best: 3, after: 'Это уровень босса, а ты справился' },
]
const SumRoundsScene = ({ onSettled }: SceneProps) => {
    const { phase, go } = usePhase()
    const [ri, setRi] = useState(0)
    const [solvedIdx, setSolvedIdx] = useState<number | null>(null)
    const r = SUM_ROUNDS[ri]
    const last = ri + 1 >= SUM_ROUNDS.length
    const color = HOT_COLORS[ri % HOT_COLORS.length]
    return (
        <>
            <TLine text="Теперь сам!" onDone={() => go(1)} />
            {phase >= 1 && (
                <DiagramBlock>
                    <div key={ri} className="w-full flex flex-col items-center gap-2">
                        <div className={cn('w-full flex flex-col items-center gap-2', ri > 0 && 'drop-in-options')}>
                            <TrialDifficulty n={ri + 1} total={SUM_ROUNDS.length}>
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-sm font-black">
                                        <TrialCounter n={ri + 1} total={SUM_ROUNDS.length} />
                                        {r.title && <span style={{ color: MUTED }}>{r.title}</span>}
                                    </div>
                                    <div className="text-xl md:text-2xl font-black text-[#F2F7FB] text-center">
                                        Задание: вырази <LetterTag v={r.target} hot={color} />
                                    </div>
                                </div>
                            </TrialDifficulty>
                            <SumPuzzle init={r.init} target={r.target} best={r.best} groupId={`sround-${ri}`} color={color} onSolved={() => setSolvedIdx(ri)} />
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

const SUM_TRIALS: Trial[] = [
    { eq: 'a + b = c', target: 'b', options: ['a + c', 'c − a', 'a − c', 'c + a'], correct: 1, hint: 'a уходит направо и меняет плюс на минус.' },
    { eq: 'a = b + c', target: 'b', options: ['a + c', 'c − a', 'a − c', '−a − c'], correct: 2, hint: 'c уходит налево и меняет плюс на минус.' },
    { eq: 'a − b = c', target: 'b', options: ['c − a', 'a + c', 'c + a', 'a − c'], correct: 3, hint: 'b сначала перенеси направо: там она станет плюсом.' },
    { eq: 'a = b − c', target: 'c', options: ['a − b', 'a + b', 'b − a', 'b + a'], correct: 2, hint: 'c налево станет плюсом, потом a уйдёт направо.' },
    { eq: 'a + b = c − d', target: 'd', options: ['a + b + c', 'a + b − c', 'c + a + b', 'c − a − b'], correct: 3, hint: 'd налево — плюс, a и b направо — минусы.' },
]

const FRAC_CFG = { SCENES: FRAC_SCENES, SCENE_MAP_LABELS: FRAC_MAP_LABELS, NEXT_LABELS: FRAC_NEXT_LABELS, TRIALS: FRAC_TRIALS }
const SUM_CFG = {
    SCENES: [SumJuggleScene, SumExpressDemoScene, SumRoundsScene],
    SCENE_MAP_LABELS: ['Жонглирование', 'Выразить букву', 'Сам'],
    NEXT_LABELS: ['Это весело 🥳🥳', 'Понял, выражаем', 'Я жонглёр'],
    TRIALS: SUM_TRIALS,
}

export const TypePropWalk = ({ question, onAnswer, onComplete, isAdmin = false }: Props & { isAdmin?: boolean }) => {
    // Один компонент на два урока: «Жонглируем буквами» (дроби) и «Перебрасываем слагаемые» (плюсы и минусы) — по названию задания
    const isSum = /слагаем/i.test(question.question ?? '')
    const { SCENES, SCENE_MAP_LABELS, NEXT_LABELS, TRIALS } = isSum ? SUM_CFG : FRAC_CFG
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
                        <TrialDifficulty n={trialIndex + 1} total={TRIALS.length} big>
<div className="w-full flex flex-col items-center gap-3">
                            <TrialCounter n={trialIndex + 1} total={TRIALS.length} className="self-start" />
                            <p className="text-base md:text-lg font-bold text-[#F2F7FB] text-center">
                                <Typewriter key={`q-${trialIndex}`} text="Чему равно " onDone={() => setTyped(true)} />
                                {typed && (
                                    <motion.span key={`qt-${trialIndex}`} className="inline-block" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 14 }}>
                                        <LetterTag v={trial.target} hot={HOT_COLORS[trialIndex % HOT_COLORS.length]} />?
                                    </motion.span>
                                )}
                            </p>
                        </div>
</TrialDifficulty>
                        {isSum
                            ? <SumBoard eq={parseSum(trial.eq)} groupId={`trial-${trialIndex}`} interactive={false} ringLetters={[trial.target]} ringColor={HOT_COLORS[trialIndex % HOT_COLORS.length]} />
                            : <Board eq={parseEq(trial.eq)} groupId={`trial-${trialIndex}`} interactive={false} ringLetters={[trial.target]} ringColor={HOT_COLORS[trialIndex % HOT_COLORS.length]} />}
                        {checked && (
                            <motion.div className="w-full flex items-center justify-center gap-3 text-3xl md:text-4xl"
                                initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }}>
                                <span className="font-black" style={{ color: HOT_COLORS[trialIndex % HOT_COLORS.length] }}>{trial.target}</span>
                                <span className="font-black" style={{ color: MUTED }}>=</span>
                                {isSum ? <PlainSum s={trial.options[trial.correct]} /> : <PlainFrac s={trial.options[trial.correct]} />}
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
                                            {isSum ? <PlainSum s={opt} /> : <PlainFrac s={opt} />}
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
