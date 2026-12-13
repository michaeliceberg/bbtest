'use client'

// Урок «y = ax² + bx + c» (SCENEWALK, ЕГЭ №11): что такое парабола и как решать задачи задачника
// «Квадратичная функция по графику». Сетка и решение по шагам — общие с уроком про прямую (line.tsx).
// Цвета: число перед x² (a) — фиолетовый, где парабола режет ось y (c) — зелёный.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChoiceGame, Note, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { playJustClick } from '@/lib/sound'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { bounce, DARK, GOLD, HandUnderline, Mk } from '@/components/geometry/plot-kit'
import { clipPart } from '@/components/meme-clip'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'
import { sticker, line, R } from './derivativeMeaning'
import { Axes, Point, Label, Ready, StepTask, bigButton, chipClass, chipStyle, question, type Cv, type Step, type Win } from './line'
import type { SceneLesson, SceneTrial } from './types'

const A_COL = GGEGE_PALETTE.purple.button   // число перед x²
const C_COL = GGEGE_PALETTE.green.button    // где режет ось y
const num = (n: number) => String(n).replace('-', '−').replace('.', ',')
const quad = (a: number, b: number, c: number) => (x: number) => a * x * x + b * x + c

const Chip = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
    <span className="inline-block rounded-[3px] px-[8px]" style={{ background: bg, color: DARK }}>{children}</span>
)
const custom = (label: string, render: (done: () => void) => React.ReactNode): Part => ({ t: 'custom', label, render })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Игра', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

// ===== Что такое парабола: ученик сам ставит точки y = x² =====
const BUILD_X = [0, 1, -1, 2, -2]
const BUILD_WIN: Win = { x: [-3, 3], y: [-1, 5] }
const PointsBuild = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)
    const full = n >= BUILD_X.length
    useEffect(() => {
        if (!full) return
        showAnswerMeme(true)
        const t = setTimeout(onDone, 1800)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [full])
    const x = BUILD_X[Math.max(0, n - 1)]
    const sq = x < 0 ? `(${num(x)})²` : `${x}²`
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">y = x²</div>
            <div className="h-[40px] text-3xl font-black text-[#F2F7FB]">
                {n > 0 && <motion.div key={n} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>
                    <Chip bg={GOLD}>{sq}</Chip> = {x * x}
                </motion.div>}
            </div>
            <Axes win={BUILD_WIN} max={280} curves={full ? [{ f: quad(1, 0, 0) }] : []}>{({ X, Y }) => (
                <>{BUILD_X.slice(0, n).map((v) => <Point key={v} x={X(v)} y={Y(v * v)} color={GOLD} />)}</>
            )}</Axes>
            {!full
                ? <button type="button" onClick={() => { playJustClick(); setN(n + 1) }} className={bigButton}>Поставить x = {num(BUILD_X[n])}</button>
                : <div className="text-2xl font-black text-[#F2F7FB]">Это <Mk c={A_COL}>парабола</Mk></div>}
        </div>
    )
}

// ===== Переворачиваем: перед x² плюс — улыбка, минус — грусть =====
const FLIP_WIN: Win = { x: [-3, 3], y: [-4, 4] }
const FlipDemo = ({ onDone }: { onDone: () => void }) => {
    const [a, setA] = useState(1)
    const [flipped, setFlipped] = useState(false)
    useEffect(() => {
        if (!flipped) return
        const t = setTimeout(onDone, 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [flipped])
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-4xl font-black text-[#F2F7FB]">
                y = {a < 0 && <motion.span className="inline-block" initial={{ scale: 3 }} animate={{ scale: 1 }} transition={bounce}><Chip bg={A_COL}>−</Chip></motion.span>}x²
            </div>
            <Axes win={FLIP_WIN} max={250} curves={[{ f: quad(a, 0, 0) }]} />
            <div className="text-2xl font-black text-[#F2F7FB]">{a > 0 ? <>Ветви <Mk c={C_COL}>вверх</Mk>: улыбается</> : <>Ветви <Mk c={A_COL}>вниз</Mk>: грустит</>}</div>
            {!flipped && <button type="button" onClick={() => { playJustClick(); setA(-1); setFlipped(true) }} className={bigButton}>Поставить минус</button>}
        </div>
    )
}

// ===== Крутим число перед x²: чем больше, тем уже =====
const A_STEPS = [-3, -2, -1, 1, 2, 3]
const A_GOALS: { text: string; ok: (a: number) => boolean; note: string }[] = [
    { text: 'Сделай самую узкую улыбку', ok: (a) => a === 3, note: '3x²: узкая, как горлышко бутылки' },
    { text: 'А теперь грустную и узкую', ok: (a) => a === -3, note: '−3x²: грустит, но стройная' },
]
const WidthGame = ({ onDone }: { onDone: () => void }) => {
    const [r, setR] = useState(0)
    const [i, setI] = useState(3)
    const a = A_STEPS[i]
    const goal = A_GOALS[r]
    const done = goal.ok(a)
    useEffect(() => {
        if (!done) return
        showAnswerMeme(true)
        const t = setTimeout(() => { if (r + 1 >= A_GOALS.length) { onDone(); return } setR(r + 1) }, 1700)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done])
    const move = (d: number) => { if (!done) { playJustClick(); setI((v) => Math.max(0, Math.min(A_STEPS.length - 1, v + d))) } }
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className={question}><HandUnderline c={A_COL}>{goal.text}</HandUnderline></div>
            <Axes win={FLIP_WIN} max={240} curves={[{ f: quad(a, 0, 0) }]} />
            <div className="text-3xl font-black text-[#F2F7FB]">
                y = <motion.span key={a} className="inline-block" initial={{ scale: 1.8 }} animate={{ scale: 1 }} transition={bounce}><Chip bg={A_COL}>{num(a)}</Chip></motion.span>x²
            </div>
            {done
                ? <Note ok>{goal.note}</Note>
                : <div className="grid grid-cols-2 gap-3 w-full max-w-[340px]">
                    <button type="button" onClick={() => move(-1)} className={chipClass} style={chipStyle(false)}>Меньше</button>
                    <button type="button" onClick={() => move(1)} className={chipClass} style={chipStyle(false)}>Больше</button>
                </div>}
        </div>
    )
}

// ===== c: подставляем x = 0 =====
const ZeroDemo = ({ onDone }: { onDone: () => void }) => {
    const [n, setN] = useState(0)
    useEffect(() => {
        if (n === 0) return
        const t = setTimeout(n >= 2 ? onDone : () => setN(n + 1), n >= 2 ? 1200 : 1500)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n])
    const x = n >= 1 ? <motion.span className="inline-block text-[#F2C35B]" initial={{ y: -40, scale: 2 }} animate={{ y: 0, scale: 1 }} transition={bounce}>0</motion.span> : <span className="text-[#F2C35B]">x</span>
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <div className="text-3xl md:text-4xl font-black text-[#F2F7FB]">y = {x}² + 2·{x} − 3</div>
            <div className="h-[40px] text-3xl font-black text-[#F2F7FB]">
                {n >= 2 && <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>y = <Mk c={C_COL}>−3</Mk></motion.div>}
            </div>
            {n === 0 && <button type="button" onClick={() => { playJustClick(); setN(1) }} className={bigButton}>Подставить 0 вместо x</button>}
            <Axes win={{ x: [-4, 2], y: [-5, 3] }} max={240} curves={[{ f: quad(1, 2, -3) }]}>{({ X, Y }) => n >= 2 && <><Point x={X(0)} y={Y(-3)} color={C_COL} /><Label x={X(0) + 18} y={Y(-3)} text="−3" color={C_COL} /></>}</Axes>
        </div>
    )
}

const cRound = (a: number, b: number, c: number, options: number[]): ChoiceRound => ({
    prompt: `c${a}${b}${c}`, options: options.map((o) => `$${o}$`), correct: `$${c}$`, hint: 'Смотри, где пересекает ось y', ok: `Это c = ${num(c)}`,
    view: (
        <div className="w-full flex flex-col items-center gap-2 text-xl md:text-2xl">
            <div>Где режет <HandUnderline c={C_COL}>ось y</HandUnderline>?</div>
            <Axes curves={[{ f: quad(a, b, c) }]} win={{ x: [-3, 3], y: [-4, 4] }} max={230} />
        </div>
    ),
})
const calcRound = (prompt: string, correct: string, others: string[], hint: string, ok?: string): ChoiceRound => ({ prompt, options: [correct, ...others], correct, hint, ok })

// ===== Задачи задачника: чертежи и ответы те же =====
type Pt = [number, number]
type Task = { a: number; b: number; c: number; pts: Pt[]; win: Win; max: number; text: string }
const P1: Task = { a: 2, b: 3, c: -4, pts: [[-2, -2], [1, 1]], win: { x: [-3, 2], y: [-6, 3] }, max: 190, text: 'На рисунке изображён график функции f(x) = 2x² + bx + c. Найдите f(−5).' }
const P2: Task = { a: -2, b: 4, c: 4, pts: [[0, 4], [1, 6]], win: { x: [-2, 4], y: [-1, 7] }, max: 230, text: 'На рисунке изображён график функции f(x) = −2x² + bx + c. Найдите f(−2).' }
const P3: Task = { a: -2, b: 8, c: -3, pts: [[2, 5], [3, 3]], win: { x: [-1, 5], y: [-3, 6] }, max: 220, text: 'На рисунке изображён график функции f(x) = −2x² + bx + c. Найдите f(5).' }
const P4: Task = { a: 2, b: -4, c: -4, pts: [[1, -6], [3, 2]], win: { x: [-2, 4], y: [-7, 3] }, max: 195, text: 'На рисунке изображён график функции f(x) = ax² − 4x + c. Найдите f(−3).' }
const TRIAL_1: Task = { a: -1, b: -8, c: -13, pts: [[-2, -1], [-5, 2]], win: { x: [-7, 1], y: [-3, 4] }, max: 230, text: '' }
const TRIAL_2: Task = { a: 1, b: -10, c: 23, pts: [[4, -1], [7, 2]], win: { x: [0, 8], y: [-3, 4] }, max: 230, text: '' }

// Чертёж задачи; lit — сколько отмеченных точек уже названо буквами с координатами
const Fig = ({ task, lit = 0, names = true }: { task: Task; lit?: number; names?: boolean }) => (
    <Axes curves={[{ f: quad(task.a, task.b, task.c) } as Cv]} win={task.win} max={task.max}>{({ X, Y }) => (
        <>
            {task.pts.map(([x, y], i) => <Point key={i} x={X(x)} y={Y(y)} color={i === 0 && x === 0 ? C_COL : GOLD} />)}
            {names && task.pts.slice(0, lit).map(([x, y], i) => (
                <Label key={`l${i}`} x={X(x) + (i === 0 ? -16 : 16)} y={Y(y)} text={`(${num(x)}; ${num(y)})`} color={GOLD} anchor={i === 0 ? 'end' : 'start'} />
            ))}
        </>
    )}</Axes>
)
const Solve = ({ task, steps, lit, ...rest }: { task: Task; steps: Step[]; lit: number[]; answer: string; ok: string; n: number; total: number; onDone: () => void }) => (
    <StepTask {...rest} steps={steps} text={task.text} figure={(s) => <Fig task={task} lit={lit.filter((at) => s >= at).length} />} />
)

const COORD = 'Сначала вбок по x, потом по y'
const STEPS_1: Step[] = [
    { q: <>Координаты левой точки?</>, options: ['(−2; −2)', '(2; −2)', '(−2; 2)'], correct: '(−2; −2)', hint: COORD },
    { q: <>Правой?</>, options: ['(1; 1)', '(−1; 1)', '(1; −1)'], correct: '(1; 1)', hint: COORD },
    { q: <>Подставь правую <Mk c={GOLD}>(1; 1)</Mk></>, options: ['1 = 2 + b + c', '1 = 4 + b + c', '2 + b + 1 = c'], correct: '1 = 2 + b + c', long: true, hint: 'x = 1: тогда 2·1² = 2. А y = 1 стоит слева', line: '1 = 2 + b + c' },
    { q: <>Теперь левая: 2·(−2)² = ?</>, options: ['8', '−8', '−4'], correct: '8', hint: 'Квадрат минус двух равен 4', line: '−2 = 8 − 2b + c' },
    { q: <>Вычти нижнее из верхнего. Что пропало?</>, options: ['c', 'b', '2'], correct: 'c', hint: 'c есть в обеих строчках', line: '3 = 3b − 6' },
    { q: <>b = ?</>, options: ['3', '−3', '1'], correct: '3', hint: '3b = 9' },
    { q: <>c = ? из 1 = 2 + 3 + c</>, options: ['−4', '4', '6'], correct: '−4', hint: '1 минус 5', line: 'f(x) = 2x² + 3x − 4' },
    { q: <>Подставляем <Mk c={GOLD}>−5</Mk>: f(−5) = ?</>, options: ['31', '61', '−69'], correct: '31', hint: '2·25 − 15 − 4. Квадрат всегда с плюсом', line: 'f(−5) = 50 − 15 − 4' },
]
const STEPS_2: Step[] = [
    { q: <>Точка на оси y даёт <Mk c={C_COL}>c</Mk> сразу. c = ?</>, options: ['4', '6', '−2'], correct: '4', hint: 'Где парабола режет ось y', line: 'c = 4' },
    { q: <>Другая точка?</>, options: ['(1; 6)', '(6; 1)', '(−1; 6)'], correct: '(1; 6)', hint: COORD },
    { q: <>Подставь: 6 = −2 + b + 4. b = ?</>, options: ['4', '2', '8'], correct: '4', hint: 'Справа уже 2 + b', line: 'f(x) = −2x² + 4x + 4' },
    { q: <>f(−2) = ?</>, options: ['−12', '4', '−24'], correct: '−12', hint: '−2·4 = −8. И 4·(−2) = −8', line: 'f(−2) = −8 − 8 + 4' },
]
const STEPS_3: Step[] = [
    { q: <>Подставь (2; 5)</>, options: ['5 = −8 + 2b + c', '5 = 8 + 2b + c', '5 = −4 + 2b + c'], correct: '5 = −8 + 2b + c', long: true, hint: '−2·2² = −8', line: '5 = −8 + 2b + c' },
    { q: <>Подставь (3; 3)</>, options: ['3 = −18 + 3b + c', '3 = 18 + 3b + c', '3 = −12 + 3b + c'], correct: '3 = −18 + 3b + c', long: true, hint: '−2·3² = −18', line: '3 = −18 + 3b + c' },
    { q: <>Вычти из нижней верхнюю: b = ?</>, options: ['8', '−8', '12'], correct: '8', hint: '−2 = −10 + b', line: '−2 = −10 + b' },
    { q: <>c = ? из 5 = −8 + 16 + c</>, options: ['−3', '3', '13'], correct: '−3', hint: '5 минус 8', line: 'f(x) = −2x² + 8x − 3' },
    { q: <>f(5) = ?</>, options: ['−13', '87', '−93'], correct: '−13', hint: '−50 + 40 − 3', line: 'f(5) = −50 + 40 − 3' },
]
const STEPS_4: Step[] = [
    { q: <>Нижняя точка?</>, options: ['(1; −6)', '(−6; 1)', '(1; 6)'], correct: '(1; −6)', hint: COORD },
    { q: <>Верхняя?</>, options: ['(3; 2)', '(2; 3)', '(3; −2)'], correct: '(3; 2)', hint: COORD },
    { q: <>Подставь (1; −6)</>, options: ['−6 = a − 4 + c', '−6 = a + 4 + c', '1 = −6a − 4 + c'], correct: '−6 = a − 4 + c', long: true, hint: 'x = 1, y = −6', line: '−6 = a − 4 + c' },
    { q: <>Подставь (3; 2)</>, options: ['2 = 9a − 12 + c', '2 = 6a − 12 + c', '3 = 4a − 8 + c'], correct: '2 = 9a − 12 + c', long: true, hint: '3² = 9, а −4·3 = −12', line: '2 = 9a − 12 + c' },
    { q: <>Вычти верхнюю из нижней: a = ?</>, options: ['2', '1', '−2'], correct: '2', hint: '8 = 8a − 8', line: '8 = 8a − 8' },
    { q: <>c = ? из −6 = 2 − 4 + c</>, options: ['−4', '4', '−8'], correct: '−4', hint: '−6 плюс 2', line: 'f(x) = 2x² − 4x − 4' },
    { q: <>f(−3) = ?</>, options: ['26', '2', '−34'], correct: '26', hint: '18 + 12 − 4', line: 'f(−3) = 18 + 12 − 4' },
]

const scenes: Scene[] = [
    {
        title: 'Что это такое', next: 'Я построил параболу', parts: [
            { t: 'say', text: 'Мяч летит дугой' },
            sticker(R(7)),
            { t: 'say', text: 'Построим такую дугу сами' },
            custom('Ставим точки', (d) => <PointsBuild onDone={d} />),
            clipPart('clapping'),
        ],
    },
    {
        title: 'Улыбка или грусть', next: 'Минус грустит, понял', parts: [
            { t: 'say', text: 'У параболы есть настроение' },
            custom('Переверни', (d) => <FlipDemo onDone={d} />),
            { t: 'ack', label: 'Понял, минус переворачивает' },
            custom('Крути число', (d) => <WidthGame onDone={d} />),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['y = 2x²: ветви вверх', 'y = −2x²: ветви вниз', 'Чем больше 2, 3, 5, тем уже'] },
        ],
    },
    {
        title: 'Где режет ось y', next: 'Число c читаю с картинки', parts: [
            { t: 'say', text: 'Последнее число тоже видно' },
            custom('Подставь 0', (d) => <ZeroDemo onDone={d} />),
            line('Это ', { m: 'c', c: C_COL }, ': точка на оси y'),
            { t: 'ack', label: 'Понял, c сидит на оси y' },
            choice([cRound(1, 0, -2, [-2, 2, 0]), cRound(-1, 2, 1, [1, -1, 2]), cRound(1, -2, -3, [-3, 3, -2])]),
        ],
    },
    {
        title: 'Квадрат без ошибок', next: 'Минус держу в скобках', parts: [
            { t: 'say', text: 'Ловушка ЕГЭ: квадрат минуса' },
            sticker('/diff-catdogs/norm-5.webp'),
            choice([
                calcRound('$(-3)^2 = ?$', '$9$', ['$-9$', '$6$'], 'Минус на минус даёт плюс', 'Скобки: квадрат с плюсом'),
                calcRound('$-3^2 = ?$', '$-9$', ['$9$', '$-6$'], 'Без скобок минус стоит снаружи', 'Без скобок минус остаётся'),
                calcRound('$2 \\cdot (-5)^2 = ?$', '$50$', ['$-50$', '$100$'], 'Сначала квадрат, потом умножь на 2'),
                calcRound('$-2 \\cdot (-4)^2 = ?$', '$-32$', ['$32$', '$64$'], '(−4)² = 16, потом на −2'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['(−3)² = 9', '−3² = −9', 'Сначала квадрат, потом умножаем'] },
        ],
    },
    {
        title: 'Задача ЕГЭ', next: 'Две точки есть, поехали', parts: [
            { t: 'say', text: 'Теперь босс из ЕГЭ' },
            { t: 'ege', num: 11, text: P1.text },
            { t: 'custom', plain: true, render: (d) => <Ready onDone={d}><Fig task={P1} /></Ready> },
            { t: 'say', text: 'Два неизвестных: b и c' },
            { t: 'say', text: 'Зато есть две точки' },
        ],
    },
    {
        title: 'Две точки', next: 'Две точки победили', parts: [
            { t: 'say', text: 'Подставляем обе точки' },
            custom('Решаем f(−5)', (d) => <Solve task={P1} steps={STEPS_1} lit={[1, 2]} answer="31" ok="Босс повержен" n={1} total={4} onDone={d} />),
            { t: 'remember', title: 'ЧИТ-КОД', lines: ['1. Подставь две точки', '2. Вычти строчки: c пропадёт', '3. Найди b и c, потом считай'] },
            clipPart('saltbae'),
        ],
    },
    {
        title: 'Лайфхак с осью', next: 'Халяву вижу сразу', parts: [
            { t: 'say', text: 'Бывает подарок от ЕГЭ' },
            custom('Решаем f(−2)', (d) => <Solve task={P2} steps={STEPS_2} lit={[1, 3]} answer="−12" ok="Одна строчка вместо системы" n={2} total={4} onDone={d} />),
            sticker('/diff-catdogs/easy-3.webp'),
        ],
    },
    {
        title: 'Теперь сам', next: 'Грустные тоже решаю', parts: [
            { t: 'say', text: 'Грустная парабола. Сам' },
            custom('Решаем f(5)', (d) => <Solve task={P3} steps={STEPS_3} lit={[1, 2]} answer="−13" ok="Ты машина, но милая" n={3} total={4} onDone={d} />),
            clipPart('johnson'),
        ],
    },
    {
        title: 'Неизвестно a', next: 'ЕГЭ не такой страшный', parts: [
            { t: 'say', text: 'А если спрятали a?' },
            { t: 'say', text: 'Приём тот же' },
            custom('Решаем f(−3)', (d) => <Solve task={P4} steps={STEPS_4} lit={[1, 2]} answer="26" ok="Финальный босс пройден" n={4} total={4} onDone={d} />),
            clipPart('dicaprio-django'),
        ],
    },
]

// ===== Проверим себя =====
const T = (text: string, options: string[], answer: string, hint: string, figure?: React.ReactNode): SceneTrial => ({ tag: 'Парабола', hideTag: true, text, options, answer, hint, figure, noHint: true })
const Small = ({ a, b, c }: { a: number; b: number; c: number }) => <Axes curves={[{ f: quad(a, b, c) }]} win={{ x: [-3, 3], y: [-4, 4] }} max={230} />

export const PARABOLA_LESSON: SceneLesson = {
    question: 'y = ax² + bx + c',
    mascot: 'Парабола',
    last: 'Параболы мои',
    scenes,
    trials: [
        T('Что это за парабола?', ['y = −x² + 2', 'y = x² + 2', 'y = −x² − 2'], 'y = −x² + 2', 'Грустная: перед x² минус', <Small a={-1} b={0} c={2} />),
        T('Где режет ось y: y = 3x² − x + 7?', ['7', '3', '−1'], '7', 'Подставь 0 вместо x'),
        T('−2 · (−3)² = ?', ['−18', '18', '36'], '−18', 'Сначала квадрат, потом умножь'),
        T('Чему равно c?', ['−3', '3', '1'], '−3', 'Смотри на ось y', <Small a={1} b={-2} c={-3} />),
        T('Посчитали (−5)² = −25. Что делаем?', ['Пишем 25', 'Плачем в подушку', 'Виним калькулятор', 'Уходим в гуманитарии'], 'Пишем 25', 'Квадрат не бывает минусом'),
        T('ЕГЭ: f(x) = −x² + bx + c. Найдите f(−8)', ['−13', '−12', '−14'], '−13', 'Две точки, вычти строчки: b = −8', <Fig task={TRIAL_1} />),
        T('ЕГЭ: f(x) = x² + bx + c. Найдите f(−1)', ['34', '33', '17'], '34', 'Подставь две точки: b = −10, c = 23', <Fig task={TRIAL_2} />),
        { tag: 'Десерт', hideTag: true, text: 'Твоя парабола сегодня?', options: ['Ветви вверх, настроение тоже', 'Вершина ещё впереди', 'Лечу по параболе в вуз', 'Грустная, но умная'], answer: 'Ветви вверх, настроение тоже', hint: '', allCorrect: true, noHint: true },
    ],
}
