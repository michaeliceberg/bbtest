'use client'

// Урок «y = k/x + a» (SCENEWALK, ЕГЭ №11): что такое гипербола и как решать задачи задачника «k/x + a».
// Сетка и решение по шагам — общие с уроком про прямую (line.tsx).
// Цвета: число сверху (k) — фиолетовый, пунктир (a) — зелёный.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame, Note, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { MathText } from '@/components/geometry/plain-math'
import { playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { bounce, DARK, GOLD, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { sticker, line, R } from './derivativeMeaning'
import { Axes, Point, Label, Ready, StepTask, bigButton, chipClass, chipStyle, question, type Cv, type Step, type Win } from './line'
import type { SceneLesson, SceneTrial } from './types'

const K_COL = GGEGE_PALETTE.purple.button   // число сверху
const A_COL = GGEGE_PALETTE.green.button    // пунктир
const num = (n: number) => String(n).replace('-', '−').replace('.', ',')

// Две ветки по отдельности: через x = 0 линию вести нельзя
const hyp = (k: number, a: number, win: Win): Cv[] => {
    const f = (x: number) => k / x + a
    return [{ f, from: win.x[0], to: -0.03 }, { f, from: 0.03, to: win.x[1] }]
}
type Proj = { X: (x: number) => number; Y: (y: number) => number }
// Пунктир, к которому прижимаются ветки
const Dash = ({ X, Y, win, a }: Proj & { win: Win; a: number }) => (
    <motion.line x1={X(win.x[0])} x2={X(win.x[1])} initial={{ y1: Y(a), y2: Y(a), opacity: 0 }} animate={{ y1: Y(a), y2: Y(a), opacity: 1 }} stroke={A_COL} strokeWidth={5} strokeDasharray="14 11" strokeLinecap="round" />
)
const Hyp = ({ k, a, win, max, dash = true, dots = [], children }: { k: number; a: number; win: Win; max?: number; dash?: boolean; dots?: [number, number][]; children?: (p: Proj) => React.ReactNode }) => (
    <Axes curves={hyp(k, a, win)} win={win} max={max}>{(p) => (
        <>
            {dash && <Dash {...p} win={win} a={a} />}
            {dots.map(([x, y], i) => <Point key={i} x={p.X(x)} y={p.Y(y)} color={GOLD} />)}
            {children?.(p)}
        </>
    )}</Axes>
)

const Chip = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
    <span className="inline-block rounded-[3px] px-[8px]" style={{ background: bg, color: DARK }}>{children}</span>
)
const Frac = ({ top, bottom }: { top: React.ReactNode; bottom: React.ReactNode }) => (
    <span className="inline-flex flex-col items-center align-middle leading-[1.15] mx-1">
        <span className="px-1">{top}</span>
        <span className="w-full h-[3px] rounded bg-[#F2F7FB]" />
        <span className="px-1">{bottom}</span>
    </span>
)
const custom = (label: string, render: (done: () => void) => React.ReactNode): Part => ({ t: 'custom', label, render })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

// ===== Что такое гипербола: делим 4 куска пиццы =====
const PIZZA_WIN: Win = { x: [-5, 5], y: [-5, 5] }
const FRIENDS = [1, 2, 4, -1, -2, -4]
const PizzaBuild = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)
    const full = n >= FRIENDS.length
    useEffect(() => {
        if (!full) return
        showAnswerMeme(true)
        const t = setTimeout(onDone, 1800)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [full])
    const x = FRIENDS[Math.max(0, n - 1)]
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = <Frac top="4" bottom="x" /></div>
            <div className="h-[72px] text-3xl font-black text-[#F2F7FB]">
                {n > 0 && <motion.div key={n} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>
                    <Frac top="4" bottom={<Chip bg={GOLD}>{num(x)}</Chip>} /> = {num(4 / x)}
                </motion.div>}
            </div>
            <Axes win={PIZZA_WIN} max={300} curves={full ? hyp(4, 0, PIZZA_WIN) : []}>{({ X, Y }) => (
                <>{FRIENDS.slice(0, n).map((v) => <Point key={v} x={X(v)} y={Y(4 / v)} color={GOLD} />)}</>
            )}</Axes>
            {!full
                ? <button type="button" onClick={() => { playJustClick(); setN(n + 1) }} className={bigButton}>{n === 3 ? 'А если минус? x = −1' : n < 3 ? `Друзей: ${FRIENDS[n]}` : `x = ${num(FRIENDS[n])}`}</button>
                : <div className="text-2xl font-black text-[#F2F7FB]">Это <Mk c={K_COL}>гипербола</Mk>: две ветки</div>}
        </div>
    )
}

// ===== Минус сверху: ветки переезжают в другие углы =====
const FLIP_WIN: Win = { x: [-4, 4], y: [-4, 4] }
const FlipDemo = ({ onDone }: { onDone: () => void }) => {
    const [k, setK] = useState(2)
    const [flipped, setFlipped] = useState(false)
    useEffect(() => {
        if (!flipped) return
        const t = setTimeout(onDone, 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [flipped])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = <Frac top={k > 0 ? '2' : <motion.span className="inline-block" initial={{ scale: 3 }} animate={{ scale: 1 }} transition={bounce}><Chip bg={K_COL}>−2</Chip></motion.span>} bottom="x" /></div>
            <Hyp k={k} a={0} win={FLIP_WIN} max={260} dash={false} />
            <div className="text-2xl font-black text-[#F2F7FB]">{k > 0 ? <>Справа ветка <Mk c={A_COL}>сверху</Mk></> : <>Справа ветка <Mk c={K_COL}>снизу</Mk></>}</div>
            {!flipped && <button type="button" onClick={() => { playJustClick(); setK(-2); setFlipped(true) }} className={bigButton}>Поставить минус</button>}
        </div>
    )
}

// ===== Двигаем пунктир =====
const SHIFT_WIN: Win = { x: [-4, 4], y: [-5, 5] }
const SHIFT_GOALS = [
    { a: 2, text: 'Подними пунктир до 2', note: '+2: всё уехало вверх' },
    { a: -3, text: 'Опусти пунктир до −3', note: '−3: всё уехало вниз' },
]
const ShiftGame = ({ onDone }: { onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [a, setA] = useState(0)
    const goal = SHIFT_GOALS[r]
    const done = a === goal.a
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= SHIFT_GOALS.length) { onDone(); return } setR(r + 1) }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    const move = (d: number) => { if (!done) { playJustClick(); setA((v) => Math.max(-3, Math.min(3, v + d))) } }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className={question}><HandUnderline c={A_COL}>{goal.text}</HandUnderline></div>
            <Hyp k={2} a={a} win={SHIFT_WIN} max={240} />
            <div className="text-3xl font-black text-[#F2F7FB]">
                y = <Frac top="2" bottom="x" />{a !== 0 && <motion.span key={a} className="inline-block ml-1" initial={{ scale: 1.8 }} animate={{ scale: 1 }} transition={bounce}>{a > 0 ? '+' : '−'} <Chip bg={A_COL}>{Math.abs(a)}</Chip></motion.span>}
            </div>
            {done
                ? <Note ok>{goal.note}</Note>
                : <div className="grid grid-cols-2 gap-3 w-full max-w-[340px]">
                    <button type="button" onClick={() => move(1)} className={chipClass} style={chipStyle(false)}>Выше</button>
                    <button type="button" onClick={() => move(-1)} className={chipClass} style={chipStyle(false)}>Ниже</button>
                </div>}
        </div>
    )
}

// ===== Почему ветки не касаются пунктира =====
const FAR = [{ x: 1, y: '8' }, { x: 10, y: '2,6' }, { x: 100, y: '2,06' }, { x: 1000, y: '2,006' }]
const FarDemo = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)
    const full = n >= FAR.length
    useEffect(() => {
        if (!full) return
        const t = setTimeout(onDone, 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [full])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = <Frac top="6" bottom="x" /> + <Chip bg={A_COL}>2</Chip></div>
            {FAR.slice(0, n).map((v, i) => (
                <motion.div key={v.x} className="text-2xl font-black text-[#F2F7FB]" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: i === n - 1 ? 1 : 0.55 }} transition={bounce}>
                    x = {v.x}: y = {v.y}
                </motion.div>
            ))}
            {!full
                ? <button type="button" onClick={() => { playJustClick(); setN(n + 1) }} className={bigButton}>Взять x = {FAR[n].x}</button>
                : <div className="text-2xl font-black text-[#F2F7FB]">Почти <Mk c={A_COL}>2</Mk>, но не 2</div>}
        </div>
    )
}

const WIN_A: Win = { x: [-4, 4], y: [-4, 4] }
const aRound = (k: number, a: number, options: number[]): ChoiceRound => ({
    prompt: `a${k}${a}`, options: options.map((o) => `$${o}$`), correct: `$${a}$`, hint: 'Где идёт зелёный пунктир?', ok: `Это a = ${num(a)}`,
    view: (
        <div className="w-full flex flex-col items-center gap-2 text-xl md:text-2xl">
            <div>Чему равно <HandUnderline c={A_COL}>a</HandUnderline>?</div>
            <Hyp k={k} a={a} win={WIN_A} max={230} />
        </div>
    ),
})
const signRound = (k: number): ChoiceRound => ({
    prompt: `k${k}`, options: ['Плюс', 'Минус'], correct: k > 0 ? 'Плюс' : 'Минус', hint: 'Смотри на правую ветку',
    view: (
        <div className="w-full flex flex-col items-center gap-2 text-xl md:text-2xl">
            <div>Какой знак у <HandUnderline c={K_COL}>k</HandUnderline>?</div>
            <Hyp k={k} a={0} win={WIN_A} max={230} dash={false} />
        </div>
    ),
})
const calcRound = (prompt: string, correct: string, others: string[], hint: string, ok?: string): ChoiceRound => ({ prompt, options: [correct, ...others], correct, hint, ok })

// ===== Задачи задачника: чертежи и ответы те же =====
type Task = { k: number; a: number; pt: [number, number]; win: Win; max: number; text: string }
const fText = (x: string) => `На рисунке изображён график функции $f(x) = \\dfrac{k}{x} + a$. Найдите ${x}${x.endsWith('$') ? '' : '.'}`
const T1: Task = { k: 3, a: 1, pt: [3, 2], win: { x: [-5, 5], y: [-2, 4] }, max: 320, text: fText('f(−12)') }
const T2: Task = { k: 4, a: -1, pt: [1, 3], win: { x: [-4, 4], y: [-4, 4] }, max: 230, text: fText('$f\\left(\\dfrac{1}{3}\\right)$') }
const T3: Task = { k: -3, a: 2, pt: [-3, 3], win: { x: [-5, 5], y: [-2, 5] }, max: 300, text: fText('f(7,5)') }
const T4: Task = { k: 2, a: -3, pt: [-2, -4], win: { x: [-4, 4], y: [-6, 1] }, max: 240, text: fText('f(50)') }
const R1: Task = { k: -4, a: 1, pt: [1, -3], win: { x: [-4, 4], y: [-4, 5] }, max: 220, text: '' }
const R2: Task = { k: -5, a: -2, pt: [-1, 3], win: { x: [-5, 5], y: [-6, 4] }, max: 240, text: '' }
const R3: Task = { k: 2, a: -1, pt: [1, 1], win: { x: [-4, 4], y: [-4, 3] }, max: 240, text: '' }

// Чертёж задачи; dot — подписана ли точка координатами, dashed — подписан ли пунктир
const Fig = ({ task, dot = false, dashed = false }: { task: Task; dot?: boolean; dashed?: boolean }) => (
    <Hyp k={task.k} a={task.a} win={task.win} max={task.max} dots={[task.pt]}>{({ X, Y }) => (
        <>
            {dot && <Label x={X(task.pt[0]) + (task.pt[0] > 0 ? 14 : -14)} y={Y(task.pt[1]) - 26} anchor={task.pt[0] > 0 ? 'start' : 'end'} text={`(${num(task.pt[0])}; ${num(task.pt[1])})`} color={GOLD} />}
            {dashed && <Label x={X(task.pt[0] > 0 ? task.win.x[0] : task.win.x[1]) + (task.pt[0] > 0 ? 6 : -6)} y={Y(task.a) - 22} anchor={task.pt[0] > 0 ? 'start' : 'end'} text={`a = ${num(task.a)}`} color={A_COL} />}
        </>
    )}</Hyp>
)
// dashAt / dotAt — после какого шага появляется подпись
const Solve = ({ task, steps, dashAt = 1, dotAt = 2, ...rest }: { task: Task; steps: Step[]; dashAt?: number; dotAt?: number; answer: string; ok: string; n: number; total: number; onDone: () => void }) => (
    <StepTask {...rest} steps={steps} text={task.text} figure={(s) => <Fig task={task} dashed={s >= dashAt} dot={s >= dotAt} />} />
)

const COORD = 'Сначала вбок по x, потом по y'
const DASH_Q = <>Где пунктир? <Mk c={A_COL}>a</Mk> = ?</>
const STEPS_1: Step[] = [
    { q: DASH_Q, options: ['1', '−1', '3'], correct: '1', hint: 'Пунктир на высоте 1', line: 'a = 1' },
    { q: <>Координаты точки?</>, options: ['(3; 2)', '(2; 3)', '(−3; 2)'], correct: '(3; 2)', hint: COORD },
    { q: <>Подставь точку</>, options: ['$2 = \\dfrac{k}{3} + 1$', '$3 = \\dfrac{k}{2} + 1$', '$2 = \\dfrac{3}{k} + 1$'], correct: '$2 = \\dfrac{k}{3} + 1$', long: true, hint: 'x = 3 внизу дроби, y = 2 слева', line: '$2 = \\dfrac{k}{3} + 1$' },
    { q: <>Убираем 1. Что на 3 даст 1? <Mk c={K_COL}>k</Mk> = ?</>, options: ['3', '1', '9'], correct: '3', hint: 'Тройка на три это 1', line: '$f(x) = \\dfrac{3}{x} + 1$' },
    { q: <>f(−12) = ?</>, options: ['0,75', '1,25', '−3'], correct: '0,75', hint: '3 на −12 это −0,25', line: '$f(-12) = -0{,}25 + 1$' },
]
const STEPS_2: Step[] = [
    { q: DASH_Q, options: ['−1', '1', '3'], correct: '−1', hint: 'Пунктир ниже оси x', line: 'a = −1' },
    { q: <>Точка?</>, options: ['(1; 3)', '(3; 1)', '(1; −1)'], correct: '(1; 3)', hint: COORD },
    { q: <><MathText>{'$3 = \\dfrac{k}{1} - 1$'}</MathText> <Mk c={K_COL}>k</Mk> = ?</>, options: ['4', '2', '−4'], correct: '4', hint: '3 плюс 1', line: '$f(x) = \\dfrac{4}{x} - 1$' },
    { q: <>Делим на дробь: <MathText>{'$4 : \\dfrac{1}{3} = ?$'}</MathText></>, options: ['12', '$\\dfrac{4}{3}$', '7'], correct: '12', hint: 'Переверни дробь и умножь на 3', line: '$4 : \\dfrac{1}{3} = 4 \\cdot 3 = 12$' },
    { q: <>Осталось отнять 1</>, options: ['11', '13', '12'], correct: '11', hint: '12 минус 1', line: '$f\\left(\\dfrac{1}{3}\\right) = 12 - 1$' },
]
const STEPS_3: Step[] = [
    { q: DASH_Q, options: ['2', '−2', '3'], correct: '2', hint: 'Пунктир на высоте 2', line: 'a = 2' },
    { q: <>Точка?</>, options: ['(−3; 3)', '(3; −3)', '(3; 3)'], correct: '(−3; 3)', hint: COORD },
    { q: <>Подставь точку</>, options: ['$3 = \\dfrac{k}{-3} + 2$', '$3 = \\dfrac{k}{3} + 2$', '$-3 = \\dfrac{k}{3} + 2$'], correct: '$3 = \\dfrac{k}{-3} + 2$', long: true, hint: 'x = −3 внизу дроби', line: '$3 = \\dfrac{k}{-3} + 2$' },
    { q: <>Что на −3 даст 1?</>, options: ['−3', '3', '−1'], correct: '−3', hint: 'Минус на минус даёт плюс', line: '$f(x) = -\\dfrac{3}{x} + 2$' },
    { q: <>f(7,5) = ?</>, options: ['1,6', '2,4', '−0,4'], correct: '1,6', hint: '3 на 7,5 это 0,4. И не забудь минус', line: '$f(7{,}5) = -0{,}4 + 2$' },
]
const STEPS_4: Step[] = [
    { q: DASH_Q, options: ['−3', '3', '−4'], correct: '−3', hint: 'Ось x наверху, пунктир на 3 ниже', line: 'a = −3' },
    { q: <>Точка?</>, options: ['(−2; −4)', '(−4; −2)', '(2; −4)'], correct: '(−2; −4)', hint: COORD },
    { q: <><MathText>{'$-4 = \\dfrac{k}{-2} - 3$'}</MathText> <Mk c={K_COL}>k</Mk> = ?</>, options: ['2', '−2', '14'], correct: '2', hint: 'Дробь равна −1: что на −2 даст −1?', line: '$f(x) = \\dfrac{2}{x} - 3$' },
    { q: <>f(50) = ?</>, options: ['−2,96', '−3,04', '22'], correct: '−2,96', hint: '2 на 50 это 0,04', line: '$f(50) = 0{,}04 - 3$' },
]
// Задача наоборот: по значению найти x (чертёж задачи 1)
const STEPS_X: Step[] = [
    { q: <>Что ищем теперь?</>, options: ['x', 'y', 'k'], correct: 'x', hint: 'f(x) уже дано: это y', line: '$1{,}5 = \\dfrac{3}{x} + 1$' },
    { q: <>Отними 1: <MathText>{'$\\dfrac{3}{x} = ?$'}</MathText></>, options: ['0,5', '2,5', '1,5'], correct: '0,5', hint: '1,5 минус 1', line: '$\\dfrac{3}{x} = 0{,}5$' },
    { q: <>x = 3 : 0,5 = ?</>, options: ['6', '1,5', '0,6'], correct: '6', hint: 'Сколько половинок в трёх?' },
]

const scenes: Scene[] = [
    {
        title: 'Что это такое', next: 'Две ветки, вижу', parts: [
            { t: 'say', text: 'Есть 4 куска пиццы' },
            sticker(R(5)),
            { t: 'say', text: 'Сколько достанется каждому?' },
            custom('Делим пиццу', (d) => <PizzaBuild onDone={d} />),
            line('На ', { m: 'ноль', c: K_COL }, ' делить нельзя'),
            { t: 'ack', label: 'Понял, ось y не трогаю' },
        ],
    },
    {
        title: 'Где живут ветки', next: 'Знак вижу по веткам', parts: [
            { t: 'say', text: 'Число сверху зовут k' },
            custom('Переверни', (d) => <FlipDemo onDone={d} />),
            { t: 'ack', label: 'Понял, минус меняет углы' },
            choice([signRound(-3), signRound(2), signRound(-1)]),
            clipPart('gosling-hand'),
        ],
    },
    {
        title: 'Пунктир', next: 'a читаю с пунктира', parts: [
            { t: 'say', text: 'Теперь прибавим число' },
            custom('Двигай пунктир', (d) => <ShiftGame onDone={d} />),
            line('Высота пунктира: это ', { m: 'a', c: A_COL }),
            { t: 'ack', label: 'Понял, пунктир это a' },
            choice([aRound(2, -1, [-1, 1, 2]), aRound(-2, 2, [2, -2, 0]), aRound(3, -2, [-2, 2, 3])]),
        ],
    },
    {
        title: 'Прилипает, но не касается', next: 'Жмётся, но не трогает, понял', parts: [
            { t: 'say', text: 'Почему ветка жмётся к пунктиру?' },
            custom('Берём большие x', (d) => <FarDemo onDone={d} />),
            { t: 'say', text: 'Дробь тает, остаётся a' },
            sticker('/diff-catdogs/easy-2.webp'),
        ],
    },
    {
        title: 'Дроби без паники', next: 'Дроби, вы повержены', parts: [
            { t: 'say', text: 'Ловушка ЕГЭ: деление' },
            sticker('/diff-catdogs/norm-3.webp'),
            choice([
                calcRound('$\\dfrac{3}{-12} = ?$', '$-0{,}25$', ['$-4$', '$0{,}25$'], 'Это минус одна четвёртая', 'Минус одна четверть'),
                calcRound('$\\dfrac{2}{50} = ?$', '$0{,}04$', ['$0{,}4$', '$25$'], 'Умножь верх и низ на 2: будет 4 на 100'),
                calcRound('$\\dfrac{3}{7{,}5} = ?$', '$0{,}4$', ['$2{,}5$', '$0{,}04$'], 'Это 30 на 75, то есть 6 на 15'),
                calcRound('$5 : \\dfrac{1}{2} = ?$', '$10$', ['$2{,}5$', '$5{,}5$'], 'Сколько половинок в пяти?'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Делить на дробь: переверни', '4 : ⅓ = 4 · 3 = 12'] },
        ],
    },
    {
        title: 'Задача ЕГЭ', next: 'Улики собраны, поехали', parts: [
            { t: 'say', text: 'Теперь босс из ЕГЭ' },
            { t: 'ege', num: 11, text: T1.text },
            { t: 'custom', plain: true, render: (d) => <Ready onDone={d}><Fig task={T1} /></Ready> },
            { t: 'say', text: 'Нужны k и a' },
            { t: 'say', text: 'Улики: пунктир и точка' },
        ],
    },
    {
        title: 'Две улики', next: 'Дело раскрыто', parts: [
            { t: 'say', text: 'Сначала пунктир, потом точка' },
            custom('Решаем f(−12)', (d) => <Solve task={T1} steps={STEPS_1} answer="0,75" ok="Босс повержен" n={1} total={5} onDone={d} />),
            { t: 'remember', title: 'ЧИТ-КОД', lines: ['1. Пунктир даёт a', '2. Точка даёт k', '3. Подставь x и считай'] },
            clipPart('saltbae'),
        ],
    },
    {
        title: 'Делим на дробь', next: 'Перевернул и победил', parts: [
            { t: 'say', text: 'Тут спросят про дробь' },
            custom('Решаем f(⅓)', (d) => <Solve task={T2} steps={STEPS_2} answer="11" ok="Дробь даже не пикнула" n={2} total={5} onDone={d} />),
            sticker('/diff-catdogs/easy-4.webp'),
        ],
    },
    {
        title: 'Минус сверху', next: 'Минус не потерял', parts: [
            { t: 'say', text: 'Ветки переехали. Сам' },
            custom('Решаем f(7,5)', (d) => <Solve task={T3} steps={STEPS_3} answer="1,6" ok="Детектив уровня бог" n={3} total={5} onDone={d} />),
            clipPart('johnson'),
        ],
    },
    {
        title: 'Ось наверху', next: 'Клетки считаю сам', parts: [
            { t: 'say', text: 'Картинка хитрит. Не ведись' },
            custom('Решаем f(50)', (d) => <Solve task={T4} steps={STEPS_4} answer="−2,96" ok="Почти −3, как и пунктир" n={4} total={5} onDone={d} />),
            clipPart('cillian-oppenheimer'),
        ],
    },
    {
        title: 'Наоборот: найди x', next: 'Туда и обратно умею', parts: [
            { t: 'say', text: 'Бывает и наоборот' },
            custom('Ищем x', (d) => <Solve task={{ ...T1, text: fText('x, при котором $f(x) = 1{,}5$') }} steps={STEPS_X} dashAt={0} dotAt={0} answer="6" ok="Финальный босс пройден" n={5} total={5} onDone={d} />),
            clipPart('dicaprio-django'),
        ],
    },
]

// ===== Проверим себя =====
const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial => ({ tag: 'Гипербола', hideTag: true, text, options, answer, hint, figure, noHint: true })
const SMALL: Win = { x: [-4, 4], y: [-4, 4] }

export const HYPERBOLA_LESSON: SceneLesson = {
    question: 'y = k/x + a',
    mascot: 'Гипербола',
    last: 'Гиперболы мои',
    scenes,
    trials: [
        T('Какая это гипербола?', ['$y = -\\dfrac{2}{x} + 1$', '$y = \\dfrac{2}{x} + 1$', '$y = -\\dfrac{2}{x} - 1$'], '$y = -\\dfrac{2}{x} + 1$', 'Знак по веткам, a по пунктиру', <Hyp k={-2} a={1} win={SMALL} max={230} />),
        T('$y = \\dfrac{k}{x}$ идёт через (2; 3). k = ?', ['$6$', '$1{,}5$', '$5$'], '$6$', 'Три умножить на два'),
        T('$5 : \\dfrac{1}{4} = ?$', ['$20$', '$1{,}25$', '$9$'], '$20$', 'Переверни и умножь'),
        T('Просят поделить пиццу на 0 друзей. Что делаем?', ['Говорим: на ноль нельзя', 'Плачем в коробку', 'Зовём воображаемых друзей', 'Уходим в философы'], 'Говорим: на ноль нельзя', 'Ось y гипербола не трогает'),
        T('ЕГЭ: $f(x) = \\dfrac{k}{x} + a$. Найдите f(25)', ['$0{,}84$', '$1{,}16$', '$-99$'], '$0{,}84$', 'a = 1, k = −4', <Fig task={R1} />),
        T('ЕГЭ: $f(x) = \\dfrac{k}{x} + a$. Найдите f(20)', ['$-0{,}9$', '$-1{,}1$', '$39$'], '$-0{,}9$', 'a = −1, k = 2', <Fig task={R3} />),
        T('ЕГЭ: $f(x) = \\dfrac{k}{x} + a$. Найдите f(12,5)', ['$-2{,}4$', '$-1{,}6$', '$-3{,}4$'], '$-2{,}4$', 'a = −2, k = −5', <Fig task={R2} />),
        { tag: 'Десерт', hideTag: true, text: 'Где ты после гиперболы?', options: ['Лечу по верхней ветке в вуз', 'Жмусь к 100 баллам, как к пунктиру', 'Мои знания уходят в бесконечность', 'Ем пиццу, делю на одного'], answer: 'Лечу по верхней ветке в вуз', hint: '', allCorrect: true, noHint: true },
    ],
}
