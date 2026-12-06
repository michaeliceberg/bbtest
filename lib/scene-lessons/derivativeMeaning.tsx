'use client'

// Урок «Что такое производная» (SCENEWALK, ЕГЭ №9): почти без слов, всё цветом и действием.
// Цвета: шаг вправо — жёлтый, подъём — синий, спуск — красный, сама прямая — белая.
//   наклон на клетках = подъём / шаг вправо (дробью), игры «выбери вторую точку», касательные на волне,
//   игра «у какой точки производная больше».

import { useEffect, useState, useSyncExternalStore } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import { Note, type Part, type Scene } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import type { SceneLesson } from './types'

const UP = GGEGE_PALETTE.blue.button     // подъём
const DOWN = '#DC605B'                   // спуск
const LINE = '#F2F7FB'                   // сама прямая — белая, чтобы не путать с синим подъёмом
const FLAT = '#9AA7B0'
const GOLD = '#F2C35B'                   // шаг вправо
const OK = '#A1D151'
const DARK = '#10181C'
const FONT = { fontFamily: 'var(--font-nunito), sans-serif' }
const fmt = (n: number) => String(n).replace('-', '−').replace('.', ',')

// ===== Сетка (мелкая: клеток много, цифры читаются) =====
const C = 48, COLS = 4, ROWS = 7
const GW = COLS * C, GH = ROWS * C
const gx = (x: number) => x * C
const gy = (y: number) => GH - y * C
type Pt = [number, number]
type Tri = { run: number; rise: number }
const triColor = (rise: number) => (rise > 0 ? UP : DOWN)

// Прямая через base с наклоном k, обрезанная по сетке
const lineEnds = (base: Pt, k: number, cols = COLS, rows = ROWS): [Pt, Pt] => {
    const ts: number[] = []
    for (const x of [0, cols]) ts.push(x - base[0])
    if (k !== 0) for (const y of [0, rows]) ts.push((y - base[1]) / k)
    const ins = ts.map((t) => [base[0] + t, base[1] + k * t] as Pt).filter(([x, y]) => x >= -1e-6 && x <= cols + 1e-6 && y >= -1e-6 && y <= rows + 1e-6)
    ins.sort((a, b) => a[0] - b[0])
    return [ins[0], ins[ins.length - 1]]
}

const Grid = ({ children }: { children: React.ReactNode }) => (
    <svg viewBox={`-14 -10 ${GW + 28} ${GH + 26}`} className="w-full max-w-[270px] select-none overflow-visible">
        {Array.from({ length: COLS + 1 }, (_, i) => <line key={`v${i}`} x1={gx(i)} y1={0} x2={gx(i)} y2={GH} stroke="#26333B" strokeWidth={1} />)}
        {Array.from({ length: ROWS + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={gy(i)} x2={GW} y2={gy(i)} stroke="#26333B" strokeWidth={1} />)}
        {children}
    </svg>
)
const Dot = ({ p, color, r = 8.5 }: { p: Pt; color: string; r?: number }) => (
    <motion.circle cx={gx(p[0])} cy={gy(p[1])} r={r} fill={color} stroke="#131D22" strokeWidth={2.5}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
)
const DrawLine = ({ a, b, color, width = 4, dash, delay = 0 }: { a: Pt; b: Pt; color: string; width?: number; dash?: boolean; delay?: number }) => (
    <motion.path d={`M ${gx(a[0])} ${gy(a[1])} L ${gx(b[0])} ${gy(b[1])}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none"
        strokeDasharray={dash ? '5 5' : undefined}
        initial={dash ? { opacity: 0 } : { pathLength: 0 }} animate={dash ? { opacity: 1 } : { pathLength: 1 }} transition={{ duration: dash ? 0.4 : 0.8, delay }} />
)
const SvgLabel = ({ x, y, text, color, anchor = 'middle' }: { x: number; y: number; text: string; color: string; anchor?: 'start' | 'middle' | 'end' }) => (
    <motion.text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={22} fontWeight={900} fill={color}
        style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
        initial={{ opacity: 0, scale: 2.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 12, delay: 0.5 }}>{text}</motion.text>
)

// Треугольник «шаг вправо / подъём»: жёлтый низ, синий (или красный) бок
const Triangle = ({ base, tri }: { base: Pt; tri: Tri }) => {
    const corner: Pt = [base[0] + tri.run, base[1]]
    const top: Pt = [base[0] + tri.run, base[1] + tri.rise]
    const up = tri.rise > 0
    const c = triColor(tri.rise)
    return (
        <g>
            <DrawLine a={base} b={corner} color={GOLD} width={3.5} dash delay={0.2} />
            <DrawLine a={corner} b={top} color={c} width={3.5} dash delay={0.5} />
            <SvgLabel x={(gx(base[0]) + gx(corner[0])) / 2} y={gy(base[1]) + (up ? 20 : -20)} text={fmt(tri.run)} color={GOLD} />
            <SvgLabel x={gx(corner[0]) + 13} y={(gy(corner[1]) + gy(top[1])) / 2} text={fmt(Math.abs(tri.rise))} color={c} anchor="start" />
            <Dot p={top} color={c} />
        </g>
    )
}

// Крупная сетка только вокруг нужных клеток; этапы: 0 — прямая, 1 — шаг вправо, 2 — подъём/спуск.
// Пунктир рисуется кусочками «чик-чик-чик», число подпрыгивает после него. fast — для вопросов (без долгой раскладки).
const bounce = { type: 'spring', stiffness: 320, damping: 11 } as const
const ZoomLabel = ({ x, y, text, color, delay, anchor = 'middle' }: { x: number; y: number; text: string; color: string; delay: number; anchor?: 'start' | 'middle' }) => {
    const sway = text === '?'
    return (
        <motion.text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={30} fontWeight={900} fill={color}
            style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
            initial={{ opacity: 0, scale: 3.2 }}
            animate={sway ? { opacity: 1, scale: 1, rotate: [0, -16, 12, -8, 4, 0] } : { opacity: 1, scale: 1 }}
            transition={sway
                ? { opacity: { ...bounce, delay }, scale: { ...bounce, delay }, rotate: { duration: 1.5, delay: delay + 0.5, repeat: Infinity, repeatDelay: 1.3, ease: 'easeOut' } }
                : { ...bounce, delay }}>{text}</motion.text>
    )
}
type Quest = { phase: number; runLabel: string | null; riseLabel: string | null; onBase: () => void; onTop: () => void }
const SlopeZoom = ({ run, rise, stage, fast = false, quest }: { run: number; rise: number; stage: number; fast?: boolean; quest?: Quest }) => {
    const cols = run + 3, rows = Math.abs(rise) + 3
    const base: Pt = [1, rise > 0 ? 1 : Math.abs(rise) + 1]
    const corner: Pt = [base[0] + run, base[1]]
    const top: Pt = [base[0] + run, base[1] + rise]
    const S = Math.min(80, 340 / cols, 340 / rows)
    const X = (x: number) => x * S, Y = (y: number) => (rows - y) * S
    const c = triColor(rise)
    const f = fast ? 0.25 : 1
    const [la, lb] = lineEnds(base, rise / run, cols, rows)
    const st = quest ? (quest.phase >= 2 ? 2 : quest.phase >= 1 ? 1 : 0) : stage
    const baseOn = !quest || quest.phase >= 1
    const runLabel = quest ? quest.runLabel : st >= 1 ? fmt(run) : null
    const riseLabel = quest ? quest.riseLabel : st >= 2 ? fmt(Math.abs(rise)) : null
    // пунктир кусочками от a к b
    const dashes = (a: Pt, b: Pt, color: string, t0: number, step: number) => {
        const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5))
        return Array.from({ length: n }, (_, i) => {
            const p0 = i / n, p1 = (i + 0.58) / n
            return <motion.line key={i} x1={X(a[0] + (b[0] - a[0]) * p0)} y1={Y(a[1] + (b[1] - a[1]) * p0)} x2={X(a[0] + (b[0] - a[0]) * p1)} y2={Y(a[1] + (b[1] - a[1]) * p1)}
                stroke={color} strokeWidth={6} strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12, delay: t0 + i * step }} />
        })
    }
    const stepRun = 0.22 * f, runEnd = 0.2 * f + Math.max(4, Math.round(run * 5)) * stepRun + 0.1
    const stepRise = 0.2 * f, riseStart = (quest ? 0.1 : 0.3) * f
    const riseEnd = riseStart + Math.max(4, Math.round(Math.abs(rise) * 5)) * stepRise + 0.1
    const cand = (key: string, p: Pt, onTap: () => void, hint: boolean) => (
        <g key={key} onClick={onTap} style={{ cursor: 'pointer' }}>
            <circle cx={X(p[0])} cy={Y(p[1])} r={30} fill="transparent" />
            <motion.circle cx={X(p[0])} cy={Y(p[1])} r={10} fill="#3A464E" stroke={hint ? GGEGE_PALETTE.purple.button : '#8FA3AE'} strokeWidth={3}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                animate={hint ? { scale: [1, 1.7, 1, 1.35, 1] } : { scale: 1 }}
                transition={hint ? { duration: 1.1, repeat: Infinity, repeatDelay: 0.5 } : undefined} />
        </g>
    )
    return (
        <svg viewBox={`-10 -10 ${cols * S + 20} ${rows * S + 20}`} className="w-full max-w-[340px] select-none overflow-visible">
            {Array.from({ length: cols + 1 }, (_, i) => <line key={`v${i}`} x1={X(i)} y1={0} x2={X(i)} y2={rows * S} stroke="#26333B" strokeWidth={1.5} />)}
            {Array.from({ length: rows + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={Y(i)} x2={cols * S} y2={Y(i)} stroke="#26333B" strokeWidth={1.5} />)}
            <motion.path d={`M ${X(la[0])} ${Y(la[1])} L ${X(lb[0])} ${Y(lb[1])}`} stroke={LINE} strokeWidth={5} strokeLinecap="round" fill="none"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: fast ? 0.4 : 0.9 }} />
            {st >= 1 && <g key="run">{dashes(base, corner, GOLD, 0.2 * f, stepRun)}</g>}
            {st >= 2 && <g key="rise">
                {dashes(corner, top, c, riseStart, stepRise)}
                <motion.circle cx={X(top[0])} cy={Y(top[1])} r={10} fill={c} stroke="#131D22" strokeWidth={3}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...bounce, delay: riseEnd - 0.1 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
            </g>}
            {runLabel !== null && <ZoomLabel key={`r${runLabel}`} x={(X(base[0]) + X(corner[0])) / 2} y={Y(base[1]) + (rise > 0 ? 28 : -28)} text={runLabel} color={GOLD} delay={quest ? 0 : runEnd} />}
            {riseLabel !== null && <ZoomLabel key={`u${riseLabel}`} x={X(corner[0]) + 16} y={(Y(corner[1]) + Y(top[1])) / 2} text={riseLabel} color={c} delay={quest ? 0 : riseEnd} anchor="start" />}
            {quest && st < 2 && cand('top-cand', top, () => { if (quest.phase >= 1) quest.onTop() }, quest.phase === 1)}
            {baseOn
                ? <motion.circle key="base" cx={X(base[0])} cy={Y(base[1])} r={10} fill={GOLD} stroke="#131D22" strokeWidth={3}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={bounce} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
                : cand('base-cand', base, quest!.onBase, true)}
        </svg>
    )
}

// Этап «выбери сам»: тап по точкам рисует пунктир, число в «?» выбираем кнопками
const NumButtons = ({ options, correct, onRight }: { options: number[]; correct: number; onRight: () => void }) => {
    const [bad, setBad] = useState<number[]>([])
    const [done, setDone] = useState(false)
    const [order] = useState(() => {
        const o = [...options]
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
        return o
    })
    const tap = (v: number) => {
        if (done || bad.includes(v)) return
        if (v === correct) { setDone(true); playJustClick(); showAnswerMeme(true); setTimeout(onRight, 700) }
        else { setBad([...bad, v]); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false) }
    }
    return (
        <div className="drop-in-options grid grid-cols-4 gap-2 w-full max-w-[340px]">
            {order.map((v) => {
                const isBad = bad.includes(v), isOk = done && v === correct
                return (
                    <button key={v} type="button" onClick={() => tap(v)} disabled={isBad}
                        className="rounded-xl border-2 border-b-4 active:border-b-0 py-3 text-2xl font-black text-[#F2F7FB] transition-colors"
                        style={{ background: isOk ? '#2B3F1E' : isBad ? '#3A1F1E' : '#1F2C32', borderColor: isOk ? OK : isBad ? DOWN : '#37464F', opacity: isBad ? 0.6 : 1 }}>{v}</button>
                )
            })}
        </div>
    )
}
const SlopeQuest = ({ run, rise, onDone }: { run: number; rise: number; onDone: () => void }) => {
    const [phase, setPhase] = useState(0)   // 0 выбери точку · 1 выбери вторую · 2 пунктир вниз · 3 «?» у шага вправо · 4 «?» у подъёма · 5 готово
    const [runVal, setRunVal] = useState<number | null>(null)
    const [riseVal, setRiseVal] = useState<number | null>(null)
    const near = (v: number, n = 4) => Array.from(new Set([v - 1, v, v + 1, v + 2, v + 3].filter((x) => x > 0))).slice(0, n)
    const up = Math.abs(rise)
    useEffect(() => {
        if (phase === 2) { const t = setTimeout(() => setPhase(3), 3500); return () => clearTimeout(t) }
        if (phase === 5) { const t = setTimeout(onDone, 900); return () => clearTimeout(t) }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <SlopeZoom run={run} rise={rise} stage={0} quest={{
                phase,
                runLabel: runVal !== null ? fmt(runVal) : phase >= 3 ? '?' : null,
                riseLabel: riseVal !== null ? fmt(rise) : phase >= 4 ? '?' : null,
                onBase: () => { if (phase === 0) { playJustClick(); setPhase(1) } },
                onTop: () => { if (phase === 1) { playJustClick(); setPhase(2) } },
            }} />
            {phase === 3 && <><div className="text-lg font-black text-[#F2F7FB]">Сколько клеток <Mk c={GOLD}>вправо</Mk>?</div>
                <NumButtons key="run" options={near(run)} correct={run} onRight={() => { setRunVal(run); setTimeout(() => setPhase(4), 900) }} /></>}
            {phase === 4 && <><div className={rise > 0 ? 'text-lg font-black text-[#F2F7FB]' : 'text-2xl font-black text-[#F2F7FB]'}>Сколько клеток <Mk c={triColor(rise)}>{rise > 0 ? 'вверх' : 'ВНИЗ'}</Mk>?</div>
                <NumButtons key="up" options={near(up - 1)} correct={up} onRight={() => { setRiseVal(up); setPhase(5) }} /></>}
        </div>
    )
}

// ===== Цветные слова вместо абзацев =====
// Маркер (текстовыделение 2.0): сплошной цвет, тёмная цифра
const Mk = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[5px]" style={{ background: c, color: DARK }}
        initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>{children}</motion.span>
)
type Seg = string | { m: string; c: string } | { u: string; c: string }

// Подчёркивание от руки: волнистая линия дорисовывается под словом
const HandUnderline = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <span className="relative inline-block whitespace-nowrap">
        {children}
        <svg className="absolute left-0 -bottom-[7px] w-full h-[10px] overflow-visible pointer-events-none" viewBox="0 0 100 10" preserveAspectRatio="none">
            <motion.path d="M 1 6 C 12 1, 20 9, 32 5 S 52 1, 64 6 S 86 9, 99 3" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: 'easeInOut', delay: 0.15 }} />
        </svg>
    </span>
)
// Строка из слов и цветных цифр: части появляются по очереди, цифра — отскоком
const ColorLine = ({ segs, onDone }: { segs: Seg[]; onDone: () => void }) => {
    const [n, setN] = useState(0)
    useEffect(() => {
        if (n >= segs.length) { const t = setTimeout(onDone, 700); return () => clearTimeout(t) }
        const t = setTimeout(() => setN(n + 1), n === 0 ? 150 : 600)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    return (
        <div className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB] min-h-[36px]">
            {segs.slice(0, n).map((g, i) => typeof g === 'string' ? <span key={i}>{g}</span> : 'u' in g ? <HandUnderline key={i} c={g.c}>{g.u}</HandUnderline> : <Mk key={i} c={g.c}>{g.m}</Mk>)}
        </div>
    )
}

const Num = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[8px]" style={{ background: bg, color: DARK }}
        initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{children}</motion.span>
)
// Дробь «наклон = подъём / шаг вправо = результат»: части появляются по одной, место под них держим заранее
const FractionEq = ({ run, rise, onDone }: { run: number; rise: number; onDone: () => void }) => {
    const [n, setN] = useState(0)
    const c = triColor(rise)
    useEffect(() => {
        if (n >= 4) { const t = setTimeout(onDone, 900); return () => clearTimeout(t) }
        const t = setTimeout(() => setN(n + 1), n === 0 ? 1400 : 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    return (
        <div className="flex items-center justify-center gap-3 text-3xl md:text-4xl font-black text-[#F2F7FB]">
            <span>наклон =</span>
            <div className="flex flex-col items-center gap-1 min-w-[56px]">
                <div className="h-[44px] flex items-center">{n >= 1 && <Num bg={c}>{fmt(rise)}</Num>}</div>
                <div className="h-[3px] w-full rounded bg-[#F2F7FB]" />
                <div className="h-[44px] flex items-center">{n >= 2 && <Num bg={GOLD}>{fmt(run)}</Num>}</div>
            </div>
            <div className="min-w-[90px] h-[44px] flex items-center">{n >= 3 && <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>= {fmt(rise / run)}</motion.span>}</div>
        </div>
    )
}


const Slot = ({ val, color, active, word }: { val: number | null; color: string; active: boolean; word?: string }) => val !== null
    ? <Num bg={color}>{fmt(val)}</Num>
    : <span className={`inline-flex h-[44px] ${word ? 'min-w-[96px] px-2 text-xl' : 'w-[52px] text-2xl'} items-center justify-center rounded-md border-[3px] border-dashed`}
        style={{ borderColor: color, color, opacity: active ? 1 : 0.35 }}>{word ?? '?'}</span>
// «Собери наклон:» — числитель синий (красный вниз), знаменатель жёлтый; подсказка цветом пустого места, готовые цифры остаются цветными
const SlopeFractionGame = ({ run, rise, onDone, hints = false }: { run: number; rise: number; onDone: () => void; hints?: boolean }) => {
    const [top, setTop] = useState<number | null>(null)
    const [bot, setBot] = useState<number | null>(null)
    const [bad, setBad] = useState<number | null>(null)
    const [row, setRow] = useState(false)
    const c = triColor(rise)
    const [chips] = useState(() => {
        const sgn = rise > 0 ? 1 : -1
        const o = Array.from(new Set([rise, run, rise + sgn, run + 1, run + 2, rise + 2 * sgn])).slice(0, 4)
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
        return o
    })
    useEffect(() => { const t = setTimeout(() => setRow(true), 900); return () => clearTimeout(t) }, [])
    useEffect(() => { if (top !== null && bot !== null) { const t = setTimeout(onDone, 1400); return () => clearTimeout(t) } }, [top, bot]) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (v: number) => {
        if (!row || (top !== null && bot !== null) || top === v || bot === v) return
        const want = top === null ? rise : run
        if (v === want) { playJustClick(); if (top === null) setTop(v); else { setBot(v); showAnswerMeme(true) } }
        else { setBad(v); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setTimeout(() => setBad((b) => (b === v ? null : b)), 800) }
    }
    const done = top !== null && bot !== null
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-lg md:text-xl font-black text-[#F2F7FB]">Собери наклон:</div>
            {row && (
                <motion.div className="flex items-center justify-center gap-3 text-3xl md:text-4xl font-black text-[#F2F7FB]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <span>наклон =</span>
                    <div className="flex flex-col items-center gap-1 min-w-[56px]">
                        <Slot val={top} color={c} active={top === null} word={hints ? (rise > 0 ? 'вверх' : 'вниз') : undefined} />
                        <div className="h-[3px] w-full rounded bg-[#F2F7FB]" />
                        <Slot val={bot} color={GOLD} active={top !== null && bot === null} word={hints ? 'вправо' : undefined} />
                    </div>
                    <div className="min-w-[90px] h-[44px] flex items-center">{done && <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>= {fmt(rise / run)}</motion.span>}</div>
                </motion.div>
            )}
            {row && !done && (
                <div className="drop-in-options grid grid-cols-4 gap-2 w-full max-w-[340px]">
                    {chips.map((v) => {
                        const isBad = bad === v
                        return (
                            <button key={v} type="button" onClick={() => tap(v)}
                                className="rounded-xl border-2 border-b-4 active:border-b-0 py-3 text-2xl font-black text-[#F2F7FB]"
                                style={{ background: isBad ? '#3A1F1E' : '#1F2C32', borderColor: isBad ? DOWN : '#37464F', opacity: v === top ? 0.35 : 1 }}>{fmt(v)}</button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}


// Прямая качается вокруг точки: наклон 2 → 3 → 2 → 3. Клетки на месте: шаг вправо 1 (жёлтый), подъём — синий пунктир с точкой,
// которая едет вверх на 2 или 3 клетки; подпись «наклон N» — вдоль прямой.
const TiltDemo = ({ onDone }: { onDone: () => void }) => {
    const deg = (k: number) => (Math.atan(k) * 180) / Math.PI
    const rot = useMotionValue(deg(2))
    const [angle, setAngle] = useState(deg(2))
    const [label, setLabel] = useState<number | null>(2)
    useEffect(() => rot.on('change', setAngle), [rot])
    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = []
        const tilt = (k: number) => { setLabel(null); animate(rot, deg(k), { type: 'spring', stiffness: 110, damping: 7 }).then(() => setLabel(k)) }
        timers.push(setTimeout(() => tilt(3), 2000))
        timers.push(setTimeout(() => tilt(2), 5600))
        timers.push(setTimeout(() => tilt(3), 9200))
        timers.push(setTimeout(onDone, 13200))
        return () => timers.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const S = 56, cols = 4, rows = 5
    const bx = S, by = (rows - 1) * S          // точка вращения: клетка (1, 1)
    const kEff = Math.tan((angle * Math.PI) / 180)
    const topY = by - S * kEff                 // верхняя точка над углом (x = 2 клетки)
    return (
        <svg viewBox={`-12 -12 ${cols * S + 24} ${rows * S + 24}`} className="w-full max-w-[300px] select-none overflow-visible">
            <defs><clipPath id="tilt-clip"><rect x={0} y={0} width={cols * S} height={rows * S} /></clipPath></defs>
            {Array.from({ length: cols + 1 }, (_, i) => <line key={`v${i}`} x1={i * S} y1={0} x2={i * S} y2={rows * S} stroke="#26333B" strokeWidth={1.5} />)}
            {Array.from({ length: rows + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * S} x2={cols * S} y2={i * S} stroke="#26333B" strokeWidth={1.5} />)}
            <g clipPath="url(#tilt-clip)">
                <g transform={`translate(${bx} ${by}) rotate(${-angle})`}>
                    <line x1={-60} y1={0} x2={400} y2={0} stroke={LINE} strokeWidth={5} strokeLinecap="round" />
                </g>
            </g>
            <line x1={bx} y1={by} x2={bx + S} y2={by} stroke={GOLD} strokeWidth={6} strokeDasharray="7 9" strokeLinecap="round" />
            <text x={bx + S / 2} y={by + 26} textAnchor="middle" fontSize={26} fontWeight={900} fill={GOLD} style={FONT}>1</text>
            <line x1={bx + S} y1={by} x2={bx + S} y2={topY} stroke={UP} strokeWidth={6} strokeDasharray="7 9" strokeLinecap="round" />
            <circle cx={bx + S} cy={topY} r={9} fill={UP} stroke="#131D22" strokeWidth={3} />
            {label !== null && <motion.text key={label} x={bx + S + 16} y={(by + topY) / 2} dominantBaseline="central" fontSize={30} fontWeight={900} fill={UP}
                style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
                initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{label}</motion.text>}
            <g transform={`translate(${bx} ${by}) rotate(${-angle})`}>
                <g transform="translate(135 -18)">
                    <text x={0} y={0} textAnchor="end" fontSize={20} fontWeight={900} fill={LINE} style={FONT}>наклон</text>
                    {label !== null && <motion.text key={`n${label}`} x={8} y={0} fontSize={24} fontWeight={900} fill={UP} style={{ ...FONT, transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
                        initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>{label}</motion.text>}
                </g>
            </g>
            <circle cx={bx} cy={by} r={9} fill={GOLD} stroke="#131D22" strokeWidth={3} />
        </svg>
    )
}

// Стикер-эмоция: прилетает после строки
const Sticker = ({ src, onDone, h = 96 }: { src: string; onDone: () => void; h?: number }) => {
    useEffect(() => { const t = setTimeout(onDone, 1300); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.img src={src} alt="" draggable={false} className="select-none w-auto" style={{ height: h }}
            initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: [0, -5, 5, 0] }}
            transition={{ scale: { type: 'spring', stiffness: 300, damping: 12, delay: 0.4 }, rotate: { duration: 1.4, delay: 0.8, repeat: 1 } }} />
    )
}
// Рисунок внутри потока (ниже текста): этап меняют отдельные шаги, сам рисунок не перерисовывается
let storyStage = 0
const storyListeners = new Set<() => void>()
const setStoryStage = (n: number) => { storyStage = n; storyListeners.forEach((l) => l()) }
const subscribeStory = (l: () => void) => { storyListeners.add(l); return () => { storyListeners.delete(l) } }
const StoryFig = ({ run, rise, onDone }: { run: number; rise: number; onDone: () => void }) => {
    const stage = useSyncExternalStore(subscribeStory, () => storyStage, () => 0)
    useEffect(() => { setStoryStage(0); const t = setTimeout(onDone, 1300); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <SlopeZoom run={run} rise={rise} stage={stage} />
}
const StageSet = ({ n, onDone }: { n: number; onDone: () => void }) => {
    useEffect(() => { setStoryStage(n); const t = setTimeout(onDone, 50); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}
// Рисунок появляется ниже и затемняет всё, что выше; сам не бледнеет при следующих «Понял»
const storyFig = (run: number, rise: number): Part => ({ t: 'custom', keep: true, render: (d) => <StoryFig run={run} rise={rise} onDone={d} /> })
const storyStage_ = (n: number): Part => ({ t: 'custom', plain: true, render: (d) => <StageSet n={n} onDone={d} /> })
const line = (...segs: Seg[]): Part => ({ t: 'custom', plain: true, render: (d) => <ColorLine segs={segs} onDone={d} /> })
const frac = (run: number, rise: number): Part => ({ t: 'custom', plain: true, render: (d) => <FractionEq run={run} rise={rise} onDone={d} /> })
const sticker = (name: string, h?: number): Part => ({ t: 'custom', plain: true, render: (d) => <Sticker src={name} h={h} onDone={d} /> })
const R = (n: number) => `/answer-meme-right/${n}.webp`
const M = (n: number) => `/more-memes/meme-${n}.webp`

// ===== Игра: выбери вторую точку, чтобы наклон был k =====
type PickRound = { k: number; base: Pt; prompt: string; goal: string; ok: string }
const PickSlopeGame = ({ rounds, onDone }: { rounds: PickRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [bad, setBad] = useState<number | null>(null)
    const round = rounds[r]
    const color = triColor(round.k)
    const col = round.base[0] + 1
    const heights = Array.from({ length: ROWS + 1 }, (_, y) => y)
    const good = round.base[1] + round.k
    const tap = (y: number) => {
        if (picked !== null) return
        if (y === good) {
            setPicked(y); setBad(null); playJustClick(); showAnswerMeme(true)
            setTimeout(() => {
                if (r + 1 >= rounds.length) { onDone(); return }
                setR(r + 1); setPicked(null)
            }, 3200)
        } else { setBad(y); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setTimeout(() => setBad((b) => (b === y ? null : b)), 900) }
    }
    const badRise = bad !== null ? bad - round.base[1] : 0
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <TrialDifficulty n={r + 1} total={rounds.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2">
                    <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB]">
                {round.prompt} <span className="text-3xl md:text-4xl"><HandUnderline c={GGEGE_PALETTE.purple.button}>{round.goal}</HandUnderline></span>
            </motion.div>
                    <Grid>
                <line x1={gx(col)} y1={0} x2={gx(col)} y2={GH} stroke={color} strokeOpacity={0.25} strokeWidth={14} />
                {picked !== null && (() => { const [a, b] = lineEnds(round.base, round.k); return <DrawLine a={a} b={b} color={LINE} width={4} /> })()}
                {picked !== null && <Triangle base={round.base} tri={{ run: 1, rise: round.k }} />}
                {picked === null && heights.map((y) => (
                    <g key={y} onClick={() => tap(y)} style={{ cursor: 'pointer' }}>
                        <circle cx={gx(col)} cy={gy(y)} r={22} fill="transparent" />
                        <circle cx={gx(col)} cy={gy(y)} r={bad === y ? 10 : 7.5} fill={bad === y ? DOWN : '#3A464E'} stroke={bad === y ? DOWN : '#8FA3AE'} strokeWidth={2} />
                    </g>
                ))}
                <Dot p={round.base} color={GOLD} />
            </Grid>
                </div>
            }><TrialCounter n={r + 1} total={rounds.length} /></TrialDifficulty>
            {picked !== null
                ? <Note ok>{round.ok}</Note>
                : bad !== null && <Note ok={false}>{badRise === 0 ? 'Тут ровно: наклон 0. А нужен другой' : `Тут ${badRise > 0 ? 'вверх' : 'вниз'} на ${Math.abs(badRise)}. А нужно на ${Math.abs(round.k)}`}</Note>}
        </div>
    )
}

// ===== Волна и касательные: крупно только левый кусок, где есть и подъём, и вершина, и спуск =====
const TANGENT = GGEGE_PALETTE.purple.button   // касательная и слово «касательная» — одним цветом, не белым и не синим
const XMAX = 4.2
const WX = (x: number) => 14 + x * 74            // x ∈ [0, 4,2]
const WY = (y: number) => 232 - (y - 2.2) * 45   // y ∈ [2,2; 7,3]
const f = (x: number) => 6.6 - 0.9 * (x - 2.1) ** 2      // горка: слева круто вверх, справа круто вниз
const df = (x: number) => -1.8 * (x - 2.1)
const WAVE = Array.from({ length: 85 }, (_, i) => { const x = (i / 84) * XMAX; return `${i ? 'L' : 'M'} ${WX(x).toFixed(1)} ${WY(f(x)).toFixed(1)}` }).join(' ')
const tanColor = (x: number) => (Math.abs(df(x)) < 0.25 ? FLAT : df(x) > 0 ? UP : DOWN)
const Tangent = ({ x, len = 64, delay = 0, color }: { x: number; len?: number; delay?: number; color?: string }) => {
    const sx = 74, sy = -45 * df(x)     // направление в экранных единицах на единицу x
    const n = Math.hypot(sx, sy)
    const ux = (sx / n) * len, uy = (sy / n) * len
    const px = WX(x), py = WY(f(x))
    return (
        <motion.path d={`M ${px - ux} ${py - uy} L ${px + ux} ${py + uy}`} stroke={color ?? tanColor(x)} strokeWidth={5} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay }} />
    )
}
const Wave = ({ children }: { children: React.ReactNode }) => (
    <svg viewBox="0 -16 330 262" className="w-full max-w-[340px] select-none overflow-visible">
        <line x1={6} y1={WY(2.2)} x2={324} y2={WY(2.2)} stroke="#3A464E" strokeWidth={2} />
        <path d={WAVE} stroke="#F2F7FB" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {children}
    </svg>
)
const WavePoint = ({ x, label, color = GOLD, onClick, ring }: { x: number; label?: string; color?: string; onClick?: () => void; ring?: string }) => (
    <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
        <circle cx={WX(x)} cy={WY(f(x))} r={22} fill="transparent" />
        {ring && <circle cx={WX(x)} cy={WY(f(x))} r={15} fill="none" stroke={ring} strokeWidth={3} />}
        <circle cx={WX(x)} cy={WY(f(x))} r={8} fill={color} stroke="#131D22" strokeWidth={3} />
        {label && <text x={WX(x)} y={WY(f(x)) - 26} textAnchor="middle" fontSize={22} fontWeight={900} fill={color} style={FONT}>{label}</text>}
    </g>
)
// Рисунок внутри потока: этап 0 — волна с точками A и B, 1 — касательная в A, 2 — ещё и в B
const StoryWave = ({ onDone }: { onDone: () => void }) => {
    const stage = useSyncExternalStore(subscribeStory, () => storyStage, () => 0)
    useEffect(() => { setStoryStage(0); const t = setTimeout(onDone, 1200); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <Wave>
            {stage >= 1 && <Tangent x={0.3} color={TANGENT} />}
            {stage >= 2 && <Tangent x={1.4} color={TANGENT} />}
            <WavePoint x={0.3} label="A" />
            <WavePoint x={1.4} label="B" />
        </Wave>
    )
}
const storyWave = (): Part => ({ t: 'custom', keep: true, render: (d) => <StoryWave onDone={d} /> })

// Игра «у какой точки производная больше»
type CmpRound = { xs: number[]; order?: boolean }
const LETTERS = ['A', 'B', 'C']
const CompareGame = ({ rounds, onDone }: { rounds: CmpRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [drawn, setDrawn] = useState(false)
    const [seq, setSeq] = useState<number[]>([])   // для «по порядку»
    const [ok, setOk] = useState(false)
    const [bad, setBad] = useState<number | null>(null)
    const round = rounds[r]
    const sortedUp = [...round.xs].sort((a, b) => df(a) - df(b))
    const next = () => {
        if (r + 1 >= rounds.length) { onDone(); return }
        setR(r + 1); setDrawn(false); setSeq([]); setOk(false); setBad(null)
    }
    const win = () => { setOk(true); showAnswerMeme(true); setTimeout(next, 1900) }
    const fail = (x: number) => { setBad(x); playSound(WRONG_ANSWER_SOUND); showAnswerMeme(false); setTimeout(() => setBad((b) => (b === x ? null : b)), 900) }
    const tap = (x: number) => {
        if (!drawn || ok) return
        if (round.order) {
            if (seq.includes(x)) return
            if (sortedUp[seq.length] === x) { const s = [...seq, x]; setSeq(s); playJustClick(); if (s.length === round.xs.length) win() }
            else fail(x)
        } else {
            const best = sortedUp[sortedUp.length - 1]
            if (x === best) { setSeq([x]); win() } else fail(x)
        }
    }
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <TrialDifficulty n={r + 1} total={rounds.length} noLamp figure={
                <div className="w-full flex flex-col items-center gap-2">
                    <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-xl md:text-2xl font-black text-[#F2F7FB]">
                {round.order
                    ? <>Нажми точки: от самой пологой к самой крутой <Mk c={UP}>вверх</Mk></>
                    : <>В какой точке касательная идёт круче <Mk c={UP}>вверх</Mk>?</>}
            </motion.div>
                    <Wave>
                {drawn && round.xs.map((x, i) => <Tangent key={`${r}-${x}`} x={x} delay={i * 0.4} len={72} color={TANGENT} />)}
                {round.xs.map((x, i) => {
                    const n = seq.indexOf(x)
                    return <WavePoint key={`${r}-p${x}`} x={x} label={round.order && n >= 0 ? `${LETTERS[i]}·${n + 1}` : LETTERS[i]}
                        onClick={() => tap(x)} ring={bad === x ? DOWN : n >= 0 ? OK : undefined} />
                })}
            </Wave>
                </div>
            }><TrialCounter n={r + 1} total={rounds.length} /></TrialDifficulty>
            {!drawn
                ? <button type="button" onClick={() => { setDrawn(true); playJustClick() }}
                    className="rounded-xl border-2 border-b-4 active:border-b-0 border-[#C07C2B] bg-[#F09B38] px-5 py-2.5 font-black text-[#151F24]">Провести касательные</button>
                : null}
            {ok && <Note ok>{round.order ? 'Так и идут: от пологой к крутой' : `Точка ${LETTERS[round.xs.indexOf(sortedUp[sortedUp.length - 1])]}: касательная круче, значит производная в ней больше`}</Note>}
            {bad !== null && <Note ok={false}>Присмотрись: {round.order ? 'тут касательная круче другой' : 'в другой точке касательная круче'}</Note>}
        </div>
    )
}

const BASE: Pt = [2, 1]
const scenes: Scene[] = [
    {
        title: 'Наклон', next: 'Понял, наклон = 2', parts: [
            { t: 'say', text: 'Производная — это наклон. Сейчас покажу' },
            sticker(R(20)),
            { t: 'pause', ms: 1200 },
            storyFig(1, 2),
            line('Вот прямая. Насколько она ', { u: 'крутая', c: GGEGE_PALETTE.purple.button }, '?'),
            { t: 'pause', ms: 1000 },
            storyStage_(1),
            { t: 'pause', ms: 2400 },
            line('Вправо на ', { m: '1', c: GOLD }),
            { t: 'ack', label: 'Понял, вправо на 1' },
            storyStage_(2),
            { t: 'pause', ms: 3600 },
            line('Вверх на ', { m: '2', c: UP }),
            { t: 'ack', label: 'Понял, вверх на 2' },
            frac(1, 2),
        ],
    },
    {
        title: 'Теперь сам', next: 'Больше — круче', parts: [
            { t: 'say', text: 'Дальше несложно. Всё получится' },
            sticker('/diff-catdogs/easy-12.webp'),
            { t: 'say', text: 'Найдём тут наклон:', keep: true },
            { t: 'custom', label: 'Найди наклон', render: (done) => <SlopeQuest run={1} rise={3} onDone={done} /> },
            { t: 'custom', label: 'Собери наклон', render: (done) => <SlopeFractionGame run={1} rise={3} onDone={done} hints /> },
            { t: 'custom', label: 'Наклоны', render: (done) => <TiltDemo onDone={done} /> },
            { t: 'say', text: 'Больше число — круче наклон' },
            sticker(R(15)),
        ],
    },
    {
        title: 'Полтора', next: 'Наклон бывает дробным', parts: [
            { t: 'say', text: 'Найдём наклон:', keep: true },
            { t: 'custom', label: 'Найди наклон', render: (done) => <SlopeQuest run={2} rise={3} onDone={done} /> },
            { t: 'custom', label: 'Собери наклон', render: (done) => <SlopeFractionGame run={2} rise={3} onDone={done} /> },
            { t: 'say', text: 'Наклон 1,5. Меньше 2, но больше 1' },
        ],
    },
    {
        title: 'Построй сам', next: 'Наклон строю сам', parts: [
            { t: 'say', text: 'Теперь ты. Звучит как хард' },
            sticker('/diff-catdogs/hard-12.webp'),
            { t: 'say', text: 'Но это изи. Первая точка стоит' },
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: 5, base: [1, 1], prompt: 'Выбери точку:', goal: 'наклон 5', ok: 'Вправо 1, вверх 5. Наклон 5' },
                    { k: 4, base: [1, 1], prompt: 'Теперь', goal: 'наклон 4', ok: 'Вправо 1, вверх 4. Наклон 4' },
                ]} />,
            },
            { t: 'say', text: 'Наклоны ты уже строишь сам' },
            sticker(R(10)),
        ],
    },
    {
        title: 'Вниз', next: 'Вниз — минус', parts: [
            { t: 'say', text: 'А если вниз? Как с горки' },
            { t: 'say', text: 'Найдём наклон:', keep: true },
            { t: 'custom', label: 'Найди наклон', render: (done) => <SlopeQuest run={1} rise={-2} onDone={done} /> },
            { t: 'pause', ms: 600 },
            line('Вниз — значит ', { m: 'минус', c: DOWN }),
            { t: 'ack', label: 'Понял, ВНИЗ значит МИНУС 2' },
            { t: 'custom', label: 'Собери наклон', render: (done) => <SlopeFractionGame run={1} rise={-2} onDone={done} /> },
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: -3, base: [1, 5], prompt: 'Выбери точку:', goal: 'наклон −3', ok: 'Вправо 1, вниз 3. Наклон −3' },
                    { k: -2, base: [1, 5], prompt: 'Теперь', goal: 'наклон −2', ok: 'Вправо 1, вниз 2. Наклон −2' },
                ]} />,
            },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вверх: плюс', 'Вниз: минус', 'Ровно: ноль'] },
        ],
    },
    {
        title: 'Касательная', next: 'Это и есть производная', parts: [
            { t: 'say', text: 'А если линия кривая? Как волна' },
            { t: 'pause', ms: 800 },
            storyWave(),
            line('Приложим линейку к точке ', { m: 'A', c: GOLD }),
            storyStage_(1),
            { t: 'pause', ms: 1500 },
            line('Это ', { m: 'касательная', c: TANGENT }),
            { t: 'ack', label: 'Понял, это касательная' },
            line('В точке ', { m: 'B', c: GOLD }, ' она положе'),
            storyStage_(2),
            { t: 'pause', ms: 1500 },
            { t: 'ack', label: 'Понял, в B положе' },
            { t: 'remember', title: 'ПРОИЗВОДНАЯ', lines: ['Производная в точке — это наклон касательной'] },
            sticker(M(20)),
        ],
    },
    {
        title: 'Где больше?', next: 'Наклоны чую глазами', parts: [
            { t: 'say', text: 'Теперь на глаз' },
            {
                t: 'custom', label: 'Сравни наклоны', render: (done) => <CompareGame onDone={done} rounds={[
                    { xs: [0.3, 1.2] }, { xs: [1.5, 0.6] }, { xs: [0.9, 1.8] }, { xs: [2.0, 0.5] },
                    { xs: [3.4, 0.8] }, { xs: [0.3, 1.0, 1.6], order: true }, { xs: [1.7, 0.4, 1.0], order: true },
                ]} />,
            },
            { t: 'say', text: 'График производной в ЕГЭ №9 больше не страшен' },
            sticker(R(9)),
        ],
    },
]

const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode) => ({ tag: 'Наклон', text, options, answer, hint, figure, noHint: true })

export const DERIV_MEANING: SceneLesson = {
    question: 'Что такое производная',
    mascot: 'Что такое производная',
    last: 'Наклоны мои',
    scenes,
    trials: [
        T('Какой наклон?', ['$4$', '$1$', '$-4$'], '$4$', 'Подъём делим на шаг вправо', <SlopeZoom run={1} rise={4} stage={2} fast />),
        T('Какой наклон?', ['$-3$', '$3$', '$-6$'], '$-3$', 'Вниз — минус. $6 : 2 = 3$', <SlopeZoom run={2} rise={-6} stage={2} fast />),
        T('Какой наклон?', ['$0{,}5$', '$2$', '$1$'], '$0{,}5$', '$1 : 2 = 0{,}5$', <SlopeZoom run={2} rise={1} stage={2} fast />),
        T('Линия совсем ровная, как скучный урок. Какой наклон?', ['$0$', '$1$', '$-1$', 'Ложусь спать'], '$0$', 'Ровно — ни вверх, ни вниз'),
        T('Касательная идёт вниз. Производная в этой точке…', ['$< 0$', '$> 0$', '$= 0$'], '$< 0$', 'Вниз — это минус'),
        T('На вершине горки касательная горизонтальна. Производная…', ['$= 0$', '$> 0$', '$< 0$'], '$= 0$', 'Ровная линия — наклон 0'),
        T('У какой прямой наклон больше: 2 или −5?', ['$2$', '$-5$'], '$2$', 'Плюс всегда больше минуса, хоть −5 и круче'),
        { tag: 'Десерт', text: 'Кто теперь шарит в наклонах?', options: ['Я', 'Конечно, я', 'Несомненно, я', 'Кто же ещё, как не я'], answer: 'Я', hint: '', allCorrect: true, noHint: true },
    ],
}
