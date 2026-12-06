'use client'

// Урок «Что такое производная» (SCENEWALK, ЕГЭ №9): почти без слов, всё цветом и действием.
// Цвета: шаг вправо — жёлтый, подъём — синий, спуск — красный, сама прямая — белая.
//   наклон на клетках = подъём / шаг вправо (дробью), игры «выбери вторую точку», касательные на волне,
//   игра «у какой точки производная больше».

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Note, type Part, type Scene } from '@/components/geometry/scene-engine'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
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
const C = 22, COLS = 12, ROWS = 10
const GW = COLS * C, GH = ROWS * C
const gx = (x: number) => x * C
const gy = (y: number) => GH - y * C
type Pt = [number, number]
type Tri = { run: number; rise: number }
const triColor = (rise: number) => (rise > 0 ? UP : DOWN)

// Прямая через base с наклоном k, обрезанная по сетке
const lineEnds = (base: Pt, k: number): [Pt, Pt] => {
    const ts: number[] = []
    for (const x of [0, COLS]) ts.push(x - base[0])
    if (k !== 0) for (const y of [0, ROWS]) ts.push((y - base[1]) / k)
    const ins = ts.map((t) => [base[0] + t, base[1] + k * t] as Pt).filter(([x, y]) => x >= -1e-6 && x <= COLS + 1e-6 && y >= -1e-6 && y <= ROWS + 1e-6)
    ins.sort((a, b) => a[0] - b[0])
    return [ins[0], ins[ins.length - 1]]
}

const Grid = ({ children }: { children: React.ReactNode }) => (
    <svg viewBox={`-14 -10 ${GW + 28} ${GH + 26}`} className="w-full max-w-[380px] select-none overflow-visible">
        {Array.from({ length: COLS + 1 }, (_, i) => <line key={`v${i}`} x1={gx(i)} y1={0} x2={gx(i)} y2={GH} stroke="#26333B" strokeWidth={1} />)}
        {Array.from({ length: ROWS + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={gy(i)} x2={GW} y2={gy(i)} stroke="#26333B" strokeWidth={1} />)}
        {children}
    </svg>
)
const Dot = ({ p, color, r = 5.5 }: { p: Pt; color: string; r?: number }) => (
    <motion.circle cx={gx(p[0])} cy={gy(p[1])} r={r} fill={color} stroke="#131D22" strokeWidth={2.5}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
)
const DrawLine = ({ a, b, color, width = 4, dash, delay = 0 }: { a: Pt; b: Pt; color: string; width?: number; dash?: boolean; delay?: number }) => (
    <motion.path d={`M ${gx(a[0])} ${gy(a[1])} L ${gx(b[0])} ${gy(b[1])}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none"
        strokeDasharray={dash ? '5 5' : undefined}
        initial={dash ? { opacity: 0 } : { pathLength: 0 }} animate={dash ? { opacity: 1 } : { pathLength: 1 }} transition={{ duration: dash ? 0.4 : 0.8, delay }} />
)
const SvgLabel = ({ x, y, text, color, anchor = 'middle' }: { x: number; y: number; text: string; color: string; anchor?: 'start' | 'middle' | 'end' }) => (
    <motion.text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={15} fontWeight={900} fill={color}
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
            <SvgLabel x={(gx(base[0]) + gx(corner[0])) / 2} y={gy(base[1]) + (up ? 13 : -13)} text={fmt(tri.run)} color={GOLD} />
            <SvgLabel x={gx(corner[0]) + 9} y={(gy(corner[1]) + gy(top[1])) / 2} text={fmt(Math.abs(tri.rise))} color={c} anchor="start" />
            <Dot p={top} color={c} />
        </g>
    )
}

// Картинка: одна белая прямая + треугольник (прошлые рисунки не оставляем)
const SlopeFig = ({ base, k, tri }: { base: Pt; k: number; tri?: Tri }) => {
    const [a, b] = lineEnds(base, k)
    return (
        <Grid>
            <DrawLine a={a} b={b} color={LINE} width={4} />
            {tri && <Triangle key={`${tri.run}-${tri.rise}`} base={base} tri={tri} />}
            <Dot p={base} color={GOLD} />
        </Grid>
    )
}

// ===== Цветные слова вместо абзацев =====
// Маркер (текстовыделение 2.0): сплошной цвет, тёмная цифра
const Mk = ({ c, children }: { c: string; children: React.ReactNode }) => (
    <motion.span className="inline-block rounded-[3px] px-[5px]" style={{ background: c, color: DARK }}
        initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>{children}</motion.span>
)
type Seg = string | { m: string; c: string }

// Объяснение одной строкой + дробью: «Вправо на [1], вверх на [2]» → наклон = 2 / 1 = 2
const ExplainSlope = ({ run, rise, withText = true, onDone }: { run: number; rise: number; withText?: boolean; onDone: () => void }) => {
    const [n, setN] = useState(0)    // 0 слова → 1 «вправо на» → 2 число → 3 «вверх на» → 4 число → 5 «наклон =» → 6 числитель → 7 знаменатель → 8 результат
    const c = triColor(rise)
    const start = withText ? 0 : 4
    useEffect(() => {
        if (n < start) { setN(start); return }
        if (n >= 8) { const t = setTimeout(onDone, 900); return () => clearTimeout(t) }
        const t = setTimeout(() => setN(n + 1), n < 4 ? 450 : 650)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            {withText && (
                <div className="text-lg md:text-xl font-black text-[#F2F7FB] min-h-[32px] text-center">
                    {n >= 1 && <span>Вправо на </span>}
                    {n >= 2 && <Mk c={GOLD}>{fmt(run)}</Mk>}
                    {n >= 3 && <span>{rise > 0 ? ', вверх' : ', вниз'} на </span>}
                    {n >= 4 && <Mk c={c}>{fmt(Math.abs(rise))}</Mk>}
                </div>
            )}
            <div className="flex items-center justify-center gap-3 text-2xl md:text-3xl font-black text-[#F2F7FB]">
                <motion.span animate={{ opacity: n >= 5 ? 1 : 0 }}>наклон =</motion.span>
                <div className="flex flex-col items-center gap-0.5">
                    <motion.div animate={{ opacity: n >= 6 ? 1 : 0, scale: n >= 6 ? 1 : 2 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>
                        <span className="inline-block rounded-[3px] px-[7px]" style={{ background: c, color: DARK }}>{fmt(rise)}</span>
                    </motion.div>
                    <motion.div className="h-[3px] w-full rounded bg-[#F2F7FB]" animate={{ opacity: n >= 6 ? 1 : 0 }} />
                    <motion.div animate={{ opacity: n >= 7 ? 1 : 0, scale: n >= 7 ? 1 : 2 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>
                        <span className="inline-block rounded-[3px] px-[7px]" style={{ background: GOLD, color: DARK }}>{fmt(run)}</span>
                    </motion.div>
                </div>
                <motion.span animate={{ opacity: n >= 8 ? 1 : 0, scale: n >= 8 ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 340, damping: 13 }}>= {fmt(rise / run)}</motion.span>
            </div>
        </div>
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
const explain = (run: number, rise: number, withText = true): Part => ({ t: 'custom', plain: true, render: (d) => <ExplainSlope run={run} rise={rise} withText={withText} onDone={d} /> })
const sticker = (name: string, h?: number): Part => ({ t: 'custom', plain: true, render: (d) => <Sticker src={name} h={h} onDone={d} /> })
const R = (n: number) => `/answer-meme-right/${n}.webp`
const M = (n: number) => `/more-memes/meme-${n}.webp`

// ===== Игра: выбери вторую точку, чтобы наклон был k =====
type PickRound = { k: number; base: Pt; prompt: string; ok: string }
const PickSlopeGame = ({ rounds, onDone }: { rounds: PickRound[]; onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [bad, setBad] = useState<number | null>(null)
    const round = rounds[r]
    const color = triColor(round.k)
    const col = round.base[0] + 1
    const heights = Array.from({ length: ROWS + 1 }, (_, y) => y).filter((y) => y !== round.base[1])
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
            <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">
                {round.prompt} {rounds.length > 1 && <span className="text-sm font-bold text-[#5C6B73]">{r + 1}/{rounds.length}</span>}
            </motion.div>
            <Grid>
                <line x1={gx(col)} y1={0} x2={gx(col)} y2={GH} stroke={color} strokeOpacity={0.25} strokeWidth={9} />
                {picked !== null && (() => { const [a, b] = lineEnds(round.base, round.k); return <DrawLine a={a} b={b} color={LINE} width={4} /> })()}
                {picked !== null && <Triangle base={round.base} tri={{ run: 1, rise: round.k }} />}
                {picked === null && heights.map((y) => (
                    <g key={y} onClick={() => tap(y)} style={{ cursor: 'pointer' }}>
                        <circle cx={gx(col)} cy={gy(y)} r={11} fill="transparent" />
                        <circle cx={gx(col)} cy={gy(y)} r={bad === y ? 7 : 5} fill={bad === y ? DOWN : '#3A464E'} stroke={bad === y ? DOWN : '#8FA3AE'} strokeWidth={2} />
                    </g>
                ))}
                <Dot p={round.base} color={GOLD} />
            </Grid>
            {picked !== null
                ? <Note ok>{round.ok}</Note>
                : bad !== null && <Note ok={false}>{`Тут ${badRise > 0 ? 'вверх' : 'вниз'} на ${Math.abs(badRise)}. А нужно на ${Math.abs(round.k)}`}</Note>}
        </div>
    )
}

// ===== Волна и касательные =====
const WX = (x: number) => 18 + x * 30          // x ∈ [0, 10]
const WY = (y: number) => 222 - y * 27         // y ∈ [0, 8]
const f = (x: number) => 2.6 * Math.sin(0.8 * x) + 4
const df = (x: number) => 2.08 * Math.cos(0.8 * x)
const WAVE = Array.from({ length: 101 }, (_, i) => { const x = i / 10; return `${i ? 'L' : 'M'} ${WX(x).toFixed(1)} ${WY(f(x)).toFixed(1)}` }).join(' ')
const tanColor = (x: number) => (Math.abs(df(x)) < 0.25 ? FLAT : df(x) > 0 ? UP : DOWN)
const Tangent = ({ x, len = 46, delay = 0 }: { x: number; len?: number; delay?: number }) => {
    const sx = 30, sy = -27 * df(x)     // направление в экранных единицах на единицу x
    const n = Math.hypot(sx, sy)
    const ux = (sx / n) * len, uy = (sy / n) * len
    const px = WX(x), py = WY(f(x))
    return (
 <motion.path d={`M ${px - ux} ${py - uy} L ${px + ux} ${py + uy}`} stroke={tanColor(x)} strokeWidth={4} strokeLinecap="round" fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay }} />
    )
}
const Wave = ({ children }: { children: React.ReactNode }) => (
 <svg viewBox="0 0 336 240" className="w-full max-w-[400px] select-none overflow-visible">
 <line x1={6} y1={WY(0)} x2={330} y2={WY(0)} stroke="#3A464E" strokeWidth={2} />
 <path d={WAVE} stroke="#F2F7FB" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {children}
 </svg>
)
const WavePoint = ({ x, label, color = GOLD, onClick, ring }: { x: number; label?: string; color?: string; onClick?: () => void; ring?: string }) => (
 <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
 <circle cx={WX(x)} cy={WY(f(x))} r={20} fill="transparent" />
        {ring && <circle cx={WX(x)} cy={WY(f(x))} r={13} fill="none" stroke={ring} strokeWidth={3} />}
 <circle cx={WX(x)} cy={WY(f(x))} r={7} fill={color} stroke="#131D22" strokeWidth={2.5} />
        {label && <text x={WX(x)} y={WY(f(x)) - 22} textAnchor="middle" fontSize={18} fontWeight={900} fill={color} style={FONT}>{label}</text>}
 </g>
)
const TwoTangentsFig = ({ show }: { show: number }) => (
 <Wave>
        {show >= 1 && <Tangent x={0.3} len={52} />}
        {show >= 2 && <Tangent x={1.4} len={52} />}
 <WavePoint x={0.3} label="A" />
 <WavePoint x={1.4} label="B" />
 </Wave>
)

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
    const val = (x: number) => (Math.round(df(x) * 10) / 10).toString().replace('.', ', ')
    return (
 <div className="w-full flex flex-col items-center gap-2">
 <motion.div key={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center text-lg md:text-xl font-black text-[#F2F7FB]">
                {round.order ? 'Нажми точки от МЕНЬШЕЙ производной к БОЛЬШЕЙ' : 'У какой точки производная БОЛЬШЕ? '}
 <span className="ml-1 text-sm font-bold text-[#5C6B73]">{r + 1}/{rounds.length}</span>
 </motion.div>
 <Wave>
                {drawn && round.xs.map((x, i) => <Tangent key={`${r}-${x}`} x={x} delay={i * 0.25} />)}
                {round.xs.map((x, i) => {
                    const n = seq.indexOf(x)
                    return <WavePoint key={`${r}-p${x}`} x={x} label={round.order && n >= 0 ?`${LETTERS[i]}·${n + 1}` : LETTERS[i]}
                        onClick={() => tap(x)} ring={bad === x ? DOWN : n >= 0 ? OK : undefined} />
                })}
 </Wave>
            {!drawn
                ? <button type="button" onClick={() => { setDrawn(true); playJustClick() }}
                    className="rounded-xl border-2 border-b-4 active:border-b-0 border-[#C07C2B] bg-[#F09B38] px-5 py-2.5 font-black text-[#151F24]"> Провести касательные</button>
                : !ok && <div className="text-sm font-bold text-[#8FA3AE]">Синяя — вверх, красная — вниз. Нажми на точку</div>}
            {ok && <Note ok>{round.xs.map((x, i) => `${LETTERS[i]}: ${val(x)}`).join(' ')} </Note>}
            {bad !== null && <Note ok={false}>{df(bad) < 0 ? 'Красная идёт вниз — это минус. Минус всегда меньше плюса' : 'Смотри, какая круче идёт ВВЕРХ'}</Note>}
 </div>
    )
}

const BASE: Pt = [2, 1]
const Q = (correct: string, options: string[], hint: string, ok: string) => ({
    t: 'choice' as const, rounds: [{ prompt: '$\\text{наклон} = ?$', options, correct, hint, ok }],
})
const scenes: Scene[] = [
    {
        title: 'Наклон', next: 'Наклон = 2', parts: [
            { t: 'say', text: 'Что такое производная? Сейчас покажу' },
            sticker(R(20)),
            { t: 'fig', node: <SlopeFig base={BASE} k={2} /> },
            { t: 'say', text: 'Вот прямая. Насколько она крутая?' },
            { t: 'fig', node: <SlopeFig base={BASE} k={2} tri={{ run: 1, rise: 2 }} /> },
            explain(1, 2),
            { t: 'ack', label: 'Понял, наклон = 2' },
        ],
    },
    {
        title: 'Теперь сам', next: 'Больше — круче', parts: [
            { t: 'say', text: 'Дальше несложно. Всё получится' },
            sticker('/diff-catdogs/easy-12.webp'),
            { t: 'fig', node: <SlopeFig base={BASE} k={3} tri={{ run: 1, rise: 3 }} /> },
            Q('$3$', ['$3$', '$1$', '$4$', '$2$'], 'Подъём делим на шаг вправо', '3 : 1 = 3'),
            explain(1, 3, false),
            { t: 'say', text: 'Было 2, стало 3. Круче' },
            sticker(R(15)),
            { t: 'ack', label: 'Больше число — круче' },
        ],
    },
    {
        title: 'Полтора', next: 'Наклон 1,5', parts: [
            { t: 'fig', node: <SlopeFig base={BASE} k={1.5} tri={{ run: 2, rise: 3 }} /> },
            Q('$1{,}5$', ['$1{,}5$', '$3$', '$2$', '$5$'], 'Подъём 3 делим на 2 клетки', '3 : 2 = 1,5'),
            explain(2, 3, false),
            { t: 'ack', label: 'Наклон может быть дробным' },
        ],
    },
    {
        title: 'Построй сам', next: 'Наклон = производная', parts: [
            { t: 'say', text: 'Теперь ты. Звучит как хард' },
            sticker('/diff-catdogs/hard-12.webp'),
            { t: 'say', text: 'Но это изи. Первая точка стоит' },
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: 5, base: BASE, prompt: 'Выбери точку: наклон 5', ok: 'Вправо 1, вверх 5. Наклон 5' },
                    { k: 4, base: BASE, prompt: 'Теперь наклон 4', ok: 'Вправо 1, вверх 4. Наклон 4' },
                ]} />,
            },
            { t: 'say', text: 'Это матан первого курса физтеха' },
            { t: 'remember', title: 'ПРОИЗВОДНАЯ', lines: ['Наклон и есть производная'] },
            sticker(R(10)),
            { t: 'ack', label: 'Наклон — это производная' },
        ],
    },
    {
        title: 'Вниз', next: 'Вниз — минус', parts: [
            { t: 'fig', node: <SlopeFig base={[2, 7]} k={-2} tri={{ run: 1, rise: -2 }} /> },
            { t: 'say', text: 'А если вниз? Как с горки' },
            explain(1, -2),
            {
                t: 'custom', label: 'Построй сам', render: (done) => <PickSlopeGame onDone={done} rounds={[
                    { k: -3, base: [2, 7], prompt: 'Выбери точку: наклон −3', ok: 'Вправо 1, вниз 3. Наклон −3' },
                ]} />,
            },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Вверх: плюс', 'Вниз: минус', 'Ровно: ноль'] },
            { t: 'ack', label: 'Вниз — минус' },
        ],
    },
    {
        title: 'Касательная', next: 'Это и есть производная', parts: [
            { t: 'say', text: 'Слово «касательная» страшное' },
            sticker('/diff-catdogs/hard-13.webp'),
            { t: 'say', text: 'А на деле несложно. Линия кривая, как волна' },
            { t: 'fig', node: <TwoTangentsFig show={0} /> },
            { t: 'say', text: 'Прикладываем линейку к точке A. Это касательная' },
            { t: 'fig', node: <TwoTangentsFig show={1} /> },
            { t: 'say', text: 'В точке B она положе' },
            { t: 'fig', node: <TwoTangentsFig show={2} /> },
            { t: 'remember', title: 'ЭТО И ЕСТЬ ПРОИЗВОДНАЯ', lines: ['Наклон касательной в точке', 'Круто вверх: много', 'Вниз: меньше нуля', 'Вершина: ноль'] },
            sticker(M(20)),
        ],
    },
    {
        title: 'Где больше?', next: 'Наклоны чую глазами', parts: [
            { t: 'say', text: 'Теперь на глаз. Сравни наклоны' },
            {
                t: 'custom', label: 'Сравни наклоны', render: (done) => <CompareGame onDone={done} rounds={[
                    { xs: [0.3, 1.2] }, { xs: [1.2, 2.0] }, { xs: [2.9, 2.0] }, { xs: [3.9, 5.5] },
                    { xs: [6.6, 7.6] }, { xs: [4.6, 2.9] }, { xs: [8.6, 1.2] }, { xs: [5.5, 2.0] },
                    { xs: [3.9, 2.0, 7.6], order: true }, { xs: [6.6, 2.9, 1.2], order: true },
                ]} />,
            },
            { t: 'say', text: 'График производной в ЕГЭ №9 больше не страшен' },
            sticker(R(9)),
        ],
    },
]

const T = (text: string, options: string[], answer: string, hint: string) => ({ tag: 'Наклон', text, options, answer, hint })

export const DERIV_MEANING: SceneLesson = {
    question: 'Что такое производная',
    mascot: 'Наклон — это производная',
    last: 'Наклоны мои',
    scenes,
    trials: [
        T('Вправо на 1, вверх на 4. Какой наклон?', ['$4$', '$1$', '$-4$'], '$4$', 'Подъём делим на шаг вправо'),
        T('Вправо на 2, вниз на 6. Какой наклон?', ['$-3$', '$3$', '$-6$'], '$-3$', 'Вниз — минус. $6 : 2 = 3$'),
        T('Вправо на 2, вверх на 1. Какой наклон?', ['$0{,}5$', '$2$', '$1$'], '$0{,}5$', '$1 : 2 = 0{,}5$'),
        T('Линия совсем ровная, как скучный урок. Какой наклон?', ['$0$', '$1$', '$-1$', 'Ложусь спать'], '$0$', 'Ровно — ни вверх, ни вниз'),
        T('Касательная идёт вниз. Производная в этой точке…', ['$< 0$', '$> 0$', '$= 0$'], '$< 0$', 'Вниз — это минус'),
        T('На вершине горки касательная горизонтальна. Производная…', ['$= 0$', '$> 0$', '$< 0$'], '$= 0$', 'Ровная линия — наклон 0'),
        T('У какой прямой наклон больше: 2 или −5?', ['$2$', '$-5$'], '$2$', 'Плюс всегда больше минуса, хоть −5 и круче'),
        { tag: 'Десерт', text: 'Кто теперь шарит в наклонах?', options: ['Я', 'Конечно, я', 'Несомненно, я', 'Кто же ещё, как не я'], answer: 'Я', hint: '', allCorrect: true },
    ],
}
