'use client'

// «Уравнение Менделеева-Клапейрона» (ЕГЭ Физика, тема «Газ»). Буквы V, P, T на бочке с молекулами → тест →
// PV = νRT, R = 8,31, «ню» → количество вещества на ложках сахара → три задачи, решённые прочерками и стрелками.

import { ChoiceGame, type ChoiceRound, type Part, type Scene } from '@/components/geometry/scene-engine'
import { motion } from 'framer-motion'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { MathText } from '@/components/geometry/plain-math'
import { BigSpoon, Board, C, HoleTank, Letter, LetterCard, Solve, Spoons, Story, SugarGame, Tank, down, up, type SolveStep, type StoryStep, type Sym } from './gasMKTArt'

const INK_L = 'text-2xl font-black text-[#F2F7FB]'

// ===== 1. Три буквы на одной бочке =====
const TANK_STEPS: StoryStep[] = [
    { at: 0, text: 'Представь: есть некоторый объём', ms: 900 },
    { at: 1, body: <LetterCard s="V" name="объём" unit="$м^3$" />, btn: 'Ага, вижу объём V', ms: 1400 },
    { at: 2, text: 'Внутри летают молекулы!', btn: 'Вижу, молекулы летают', ms: 1900 },
    { at: 3, text: 'Они бьют о стенки', ms: 2400 },
    { at: 4, text: 'Удар — толчок в стенку', body: <LetterCard s="P" name="давление" unit="Па" />, btn: 'Понял, удары — это P', ms: 1800 },
    { at: 5, text: 'Молекулы тёплые', body: <LetterCard s="T" name="абсолютная температура" unit="К" note="в кельвинах:" />, ms: 1800 },
]

// ===== 2. Тест: что за буква и в чём измеряется =====
const what = (s: Sym, correct: string, wrong: string[], hint: string): ChoiceRound =>
    ({ prompt: '', options: [correct, ...wrong], correct, hint, small: true, view: <span className="text-xl">Что такое <Letter s={s} />?</span> })
const unit = (s: Sym, correct: string, wrong: string[], hint: string): ChoiceRound =>
    ({ prompt: '', options: [correct, ...wrong], correct, hint, view: <span className="text-xl">В чём <Letter s={s} />?</span> })
const QUIZ: ChoiceRound[] = [
    what('V', 'объём', ['давление', 'темпера­тура'], 'V — это сколько места внутри бочки 🙃'),
    unit('P', 'Па', ['К', '$м^3$'], 'Давление — в паскалях 🙃'),
    what('T', 'темпера­тура', ['объём', 'давление'], 'T — насколько молекулы тёплые 🙃'),
    unit('V', '$м^3$', ['Па', 'К'], 'Объём — в кубометрах 🙃'),
    what('P', 'давление', ['объём', 'темпера­тура'], 'P — это удары о стенки 🙃'),
    unit('T', 'К', ['°C', 'Па'], 'В уравнении газа только кельвины 🙃'),
]

// ===== 3. Уравнение =====
const Tag = ({ s, children }: { s: Sym; children: React.ReactNode }) => (
    <motion.span className="whitespace-nowrap text-[11px] font-black" style={{ color: C[s] }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>{children}</motion.span>
)
const MDK = (at: number) => (
    <div className="w-full flex flex-col items-center gap-1">
        <div className="text-sm font-black uppercase tracking-wide text-[#F2C35B]">Уравнение МДК</div>
        <div className="text-xs font-bold text-[#9AA7B0]">Менделеева-Клапейрона</div>
        <Board
            focus={at === 1 ? ['R'] : at >= 2 ? ['nu'] : undefined}
            under={{
                P: at === 0 && <Tag s="P">давл.</Tag>,
                V: at === 0 && <Tag s="V">объём</Tag>,
                T: at === 0 && <Tag s="T">темп.</Tag>,
                R: at >= 1 && <motion.span className="whitespace-nowrap text-xl font-black text-[#F2F7FB]" initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>8,31</motion.span>,
            }}
        />
    </div>
)
const NuMu = () => (
    <div className="flex items-end justify-center gap-10">
        <div className="flex flex-col items-center gap-1">
            <Letter s="nu" className="text-5xl" />
            <span className={INK_L}>ню</span>
        </div>
        <motion.div className="flex flex-col items-center gap-1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }}>
            <span className="inline-block rounded-[3px] border-2 border-dashed border-[#5C6B73] px-[5px] text-5xl text-[#8A99A3]"><MathText>$\mu$</MathText></span>
            <span className="text-2xl font-black text-[#8A99A3]">мю</span>
        </motion.div>
    </div>
)
const MDK_STEPS: StoryStep[] = [
    { at: 0, text: 'Все три буквы — вместе', btn: 'Да, эти буквы уже знаю', ms: 1400 },
    { at: 1, text: 'R всегда равно 8,31', btn: 'Ага, R равно 8,31', ms: 1200 },
    { at: 2, text: 'Это «ню» — количество вещества', btn: 'Понял, это количество', ms: 900 },
    { at: 3, text: 'Не путай с другой буквой', body: <NuMu />, ms: 1800 },
]

// ===== 5. Число Авогадро =====
const NA = () => (
    <motion.div className="flex flex-col items-center gap-1" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="text-3xl font-black text-[#F2F7FB]"><MathText>{'$N_A = 6 \\cdot 10^{23}$'}</MathText></div>
        <div className="text-base font-bold text-[#9AA7B0]">число Авогадро</div>
    </motion.div>
)
const NA_STEPS: StoryStep[] = [
    { at: 0, text: 'В ложке куча песчинок', btn: 'Вижу, их очень много', ms: 1300 },
    { at: 0, text: 'В 1 порции вещества частиц:', body: <NA />, ms: 1500 },
]

// ===== 6. Ложки и молекулы =====
const spoonsView = (q: React.ReactNode) => (
    <div className="flex flex-col items-center gap-2">
        <Spoons n={3} />
        <div className="text-xl">{q}</div>
    </div>
)
const SPOON_ROUNDS: ChoiceRound[] = [
    { prompt: '', view: spoonsView(<>3 ложки. <Letter s="nu" /> = ?</>), options: ['$3$', '$1$', '$8{,}31$'], correct: '$3$', hint: 'Сколько ложек, столько и ν 🙃' },
    { prompt: '', view: spoonsView(<>Сколько там молекул?</>), options: ['$3 \\cdot N_A$', '$N_A : 3$', '$3 + N_A$'], correct: '$3 \\cdot N_A$', hint: 'В каждой из 3 ложек по N_A частиц 🙃' },
]

// ===== 7–9. Задачи =====
const PICK = ['—', '↑ 2', '↓ 2']
const TASK_A = '{{v|Объём не меняется}}. {{t|Температуру увеличили в 2 раза}}. Как изменится {{p|давление}}?'
const SOLVE_A: SolveStep[] = [
    { line: 'Что под V?', hi: 'v', focus: ['V'], ask: { options: PICK, correct: '—', hint: 'Не меняется — значит прочерк 🙃', after: { marks: { V: 'flat' } } }, btn: 'Понял, V не меняется' },
    { line: 'Что под T?', hi: 't', focus: ['T'], ask: { options: PICK, correct: '↑ 2', hint: 'Увеличили в 2 раза — стрелка вверх 🙃', after: { marks: { T: up('2') } } }, btn: 'Понял, T вверх в 2' },
    { line: 'Что с правой частью?', set: { right: 'box' }, focus: ['nu', 'R', 'T'], ask: { options: PICK, correct: '↑ 2', hint: 'T внутри выросла в 2 раза — вся часть тоже 🙃', after: { right: up('2') } }, btn: 'Понял, правая вверх в 2' },
    { line: 'Левая равна правой!', set: { left: 'box' }, focus: ['P', 'V'], ask: { options: PICK, correct: '↑ 2', hint: 'Знак «=»: что справа, то и слева 🙃', after: { left: up('2') } }, btn: 'Понял, левая тоже вверх в 2' },
    { line: 'V тот же. Что с P?', hi: 'p', focus: ['P', 'V'], ask: { options: PICK, correct: '↑ 2', hint: 'Левая выросла в 2 раза, а V не менялся 🙃', after: { marks: { P: up('2') } } } },
]
const TASK_B = '{{v|Объём увеличили в 2 раза}}, а {{p|давление в 3 раза}}. Газ тот же. Как изменится {{t|температура}}?'
const SOLVE_B: SolveStep[] = [
    { line: 'Что под P?', hi: 'p', focus: ['P'], ask: { options: ['↑ 3', '↑ 2', '↓ 3'], correct: '↑ 3', hint: 'Давление выросло в 3 раза 🙃', after: { marks: { P: up('3') } } }, btn: 'Понял, P вверх в 3' },
    { line: 'Что под V?', hi: 'v', focus: ['V'], ask: { options: ['↑ 3', '↑ 2', '↓ 2'], correct: '↑ 2', hint: 'Объём вырос в 2 раза 🙃', after: { marks: { V: up('2') } } }, btn: 'Понял, V вверх в 2' },
    { line: 'Левая выросла во сколько?', set: { left: 'box' }, focus: ['P', 'V'], ask: { options: ['↑ 6', '↑ 5', '↑ 1,5'], correct: '↑ 6', hint: '3 раза и ещё 2 раза — умножаем 🙃', after: { left: up('6') } }, btn: 'Понял, 3 · 2 = 6' },
    { line: 'Правая равна левой!', set: { right: 'box', marks: { nu: 'flat', R: 'flat' } }, focus: ['nu', 'R', 'T'], ask: { options: ['↑ 6', '↓ 6', '↑ 3'], correct: '↑ 6', hint: 'Слева в 6 раз — и справа в 6 раз 🙃', after: { right: up('6') } }, btn: 'Понял, правая тоже вверх в 6' },
    { line: 'Что с T?', hi: 't', focus: ['nu', 'R', 'T'], ask: { options: ['↑ 6', '↓ 6', '—'], correct: '↑ 6', hint: 'ν и R не меняются — растёт только T 🙃', after: { marks: { T: up('6') } } } },
]
const TASK_C = 'В объёме дырка. {{vt|Объём и температура те же}}, а {{n|молекул стало в 2 раза меньше}}. Как изменится {{p|давление}}?'
const SOLVE_C: SolveStep[] = [
    { line: 'Что под V и T?', hi: 'vt', focus: ['V', 'T'], ask: { options: PICK, correct: '—', hint: 'Не меняются — прочерки 🙃', after: { marks: { V: 'flat', T: 'flat' } } }, btn: 'Понял, V и T те же' },
    { line: 'Что под ν?', hi: 'n', focus: ['nu'], ask: { options: PICK, correct: '↓ 2', hint: 'Молекулы улетели — ν меньше 🙃', after: { marks: { nu: down('2') } } }, btn: 'Понял, ν вниз в 2' },
    { line: 'Что с правой частью?', set: { right: 'box' }, focus: ['nu', 'R', 'T'], ask: { options: PICK, correct: '↓ 2', hint: 'ν упало в 2 раза — вся часть тоже 🙃', after: { right: down('2') } }, btn: 'Понял, правая вниз в 2' },
    { line: 'А с левой?', set: { left: 'box' }, focus: ['P', 'V'], ask: { options: PICK, correct: '↓ 2', hint: 'Знак «=»: что справа, то и слева 🙃', after: { left: down('2') } }, btn: 'Понял, левая тоже вниз в 2' },
    { line: 'Что с давлением?', hi: 'p', focus: ['P', 'V'], ask: { options: PICK, correct: '↓ 2', hint: 'V тот же — значит падает P 🙃', after: { marks: { P: down('2') } } } },
]

const solve = (task: string, steps: SolveStep[], figure?: React.ReactNode): Part =>
    ({ t: 'custom', render: (done) => <Solve task={task} steps={steps} figure={figure} onDone={done} /> })

const scenes: Scene[] = [
    { title: 'V, P, T', next: 'Понял, T в кельвинах', parts: [{ t: 'custom', plain: true, keep: true, render: (done) => <Story steps={TANK_STEPS} fig={(at) => <Tank stage={at} />} onDone={done} /> }] },
    { title: 'Тест по буквам', next: 'Буквы выучил', parts: [{ t: 'custom', render: (done) => <ChoiceGame rounds={QUIZ} difficulty onDone={done} /> }] },
    { title: 'Уравнение МДК', next: 'Понял, это ν, а не μ', parts: [{ t: 'custom', plain: true, keep: true, render: (done) => <Story steps={MDK_STEPS} fig={MDK} onDone={done} /> }] },
    { title: 'Чай или кофе', next: 'Понял, ν — это порции', parts: [{ t: 'custom', plain: true, keep: true, render: (done) => <SugarGame onDone={done} /> }] },
    { title: 'Число Авогадро', next: 'Понял, там 6·10²³', parts: [{ t: 'custom', plain: true, keep: true, render: (done) => <Story steps={NA_STEPS} fig={() => <BigSpoon />} onDone={done} /> }] },
    { title: 'Считаем ложки', next: 'Молекулы посчитаны', parts: [{ t: 'custom', render: (done) => <ChoiceGame rounds={SPOON_ROUNDS} difficulty onDone={done} /> }] },
    { title: 'Задача: греем', next: 'Понял, P вверх в 2', parts: [solve(TASK_A, SOLVE_A)] },
    { title: 'Задача: комбо', next: 'Понял, T вверх в 6', parts: [solve(TASK_B, SOLVE_B)] },
    { title: 'Задача: дырка', next: 'Понял, P вниз в 2', parts: [solve(TASK_C, SOLVE_C, <HoleTank />)] },
]

const ANSWERS = ['↑ в 2', '↓ в 2', 'как было']

export const GAS_MKT: SceneLesson = {
    question: 'Уравнение Менделеева-Клапейрона',
    mascot: 'PV = νRT — и газ твой!',
    last: 'Газ мне по зубам!',
    scenes,
    trials: [
        { tag: 'Греем', hideTag: true, text: '$V$ тот же, $T$ выросла в 3 раза. Что с $P$?', options: ['↑ в 3', '↓ в 3', 'как было'], answer: '↑ в 3', hint: 'Справа в 3 раза больше — значит и слева 🙃' },
        { tag: 'Растянули', hideTag: true, text: '$T$ та же, объём вырос в 2 раза. Что с $P$?', options: ANSWERS, answer: '↓ в 2', hint: 'Правая часть та же: V вверх, значит P вниз 🙃' },
        { tag: 'Комбо', hideTag: true, text: '$P$ выросло в 2 раза и $V$ в 2 раза. Что с $T$?', options: ['↑ в 4', '↑ в 2', 'как было'], answer: '↑ в 4', hint: 'Левая часть: 2 · 2 🙃' },
        { tag: 'Насос', hideTag: true, text: '$V$ и $T$ те же, газа накачали в 2 раза больше. Что с $P$?', options: ANSWERS, answer: '↑ в 2', hint: 'ν вверх в 2 — вся правая часть вверх в 2 🙃' },
        { tag: 'Ложки', hideTag: true, text: '$\\nu = 2$. Сколько молекул?', options: ['$2 \\cdot N_A$', '$N_A : 2$', '$2 + N_A$'], answer: '$2 \\cdot N_A$', hint: '2 порции по N_A частиц 🙃' },
        { tag: 'Константа', hideTag: true, text: 'Чему равно $R$?', options: ['$8{,}31$', '$6 \\cdot 10^{23}$', '$9{,}8$'], answer: '$8{,}31$', hint: 'R всегда 8,31 🙃' },
        { tag: 'Жиза', hideTag: true, text: 'Все молекулы улетели в дырку. Что с $P$?', options: ['Давить некому: $P = 0$', 'Зовём их: кис-кис', 'Плачем в пустую бочку', 'Ставим P по памяти'], answer: 'Давить некому: $P = 0$', hint: 'Нет ударов — нет давления 🙃' },
        { ...dessert('Какое у тебя сейчас давление?', ['Давлю ЕГЭ на 100', 'Мозг расширился', 'Киплю, но держусь', 'Во мне моль знаний']), hideTag: true },
    ],
}
