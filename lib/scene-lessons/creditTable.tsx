'use client'

// «Кредит по таблице» (ЕГЭ №16). Сначала тот же кредит с суммой ВСЕХ платежей, потом настоящая №16 (только 2028 год).
// Весь разбор идёт на одной таблице (CreditStory): строки свёрнуты (первые три, многоточие, последние три), чтобы
// формулы помещались под ней. Дальше тренировка поменьше.

import type { Scene, Part, ChoiceRound } from '@/components/geometry/scene-engine'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { clipPart } from '@/components/meme-clip'
import { CT, FULL, ROWS_2028, ROWS_ALL, ClauseCard, CreditStory, TaskIntro, tableView, type Step, type TableProps } from './creditTableArt'

const CLAUSE_R = '— 1-го числа каждого месяца сумма долга {{r|возрастает на 3%}} по сравнению с концом предыдущего месяца;'
const CLAUSE_P = '— {{p|со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга}};'
const CLAUSE_S_ALL = 'Чему равно $A$, если {{s|общая сумма платежей составит 41 250 тысяч рублей}}?'
const CLAUSE_S_YEAR = 'Чему равно $A$, если {{s|общая сумма платежей в 2028 году составит 17 925 тысяч рублей}}?'

const R = (prompt: string, correct: string, wrong: string[], hint: string, extra: Partial<ChoiceRound> = {}): ChoiceRound =>
    ({ prompt, options: [correct, ...wrong], correct, hint, ...extra })

// первый абзац условия — вспоминаем его вместе с пунктом про долг: откуда берутся 24 дольки
const CLAUSE_N = '15 декабря 2026 года планируется взять кредит размером $A$ миллионов рублей на {{n|24 месяца}}.'

const GREY = '#8FA3AF'
// цвета ролей и в формулах: A — фиолетовая, q — оранжевая, 24 в знаменателе — синяя (как в таблице)
const P = (t: string) => t.replace(/\}\{24\}|A|q/g, (m) => (m === '}{24}' ? '}{{\\color{#53ADEF}24}}' : m === 'A' ? '{\\color{#C385F7}A}' : '{\\color{#F09B38}q}'))
const Rp = (prompt: string, correct: string, wrong: string[], hint: string): ChoiceRound => R(P(prompt), P(correct), wrong.map(P), hint, { row: true, noHint: true })
// длинные варианты: всего два, рядом
const Rp2 = (prompt: string, correct: string, wrong: string, hint: string): ChoiceRound => R(P(prompt), P(correct), [P(wrong)], hint, { pair: true, noHint: true })

const PAIR0 = { '2-0': CT.PINK, '1-1': CT.D }
const PAIR1 = { '2-1': CT.PINK, '1-2': CT.D }

const RAW: Step[] = [
    // ---- таблица и заголовки ----
    { do: 'line', text: 'Давай заполним 3 столбца:' },
    { do: 'table', props: { headers: 3, anim: 0 } }, { do: 'wait', ms: 1700 },
    { do: 'button', label: 'Сначала столбец «Долг»' },
    // ---- долг: плитка из 24 долек ----
    { do: 'table', props: { focusCol: 1 } },
    { do: 'unline' }, { do: 'hideTable', on: true },
    { do: 'clause', text: CLAUSE_N, focus: 'n' },
    { do: 'bar', k: 24, intro: true }, { do: 'wait', ms: 1800 },
    { do: 'button', label: 'Разбить долг на 24 одинаковые части' },
    { do: 'barcut' }, { do: 'wait', ms: 5200 },
    { do: 'button', label: 'Гасим долг по одной дольке в месяц' },
    { do: 'unclause' }, { do: 'hideTable', on: false },
    { do: 'line', text: 'Сначала долг весь: 24 из 24' },
    { do: 'flyq', p: 0 }, { do: 'wait', ms: 400 },
    { do: 'button', label: 'Понял, в начале весь долг: 24 из 24' },
    { do: 'line', text: 'Гасим долг: останется 23 из 24' }, { do: 'math', tex: '\\tfrac{{\\color{#5CC99F}24}}{24}-\\tfrac{{\\color{#5CC99F}1}}{24}=\\tfrac{{\\color{#5CC99F}23}}{24}' }, { do: 'wait', ms: 800 },
    { do: 'bar', k: 23, shake: true }, { do: 'wait', ms: 1700 },
    { do: 'flyq', p: 1 }, { do: 'wait', ms: 400 },
    { do: 'button', label: 'Понял, осталось 23 из 24' },
    { do: 'line', text: 'Гасим долг: останется 22 из 24' }, { do: 'math', tex: '\\tfrac{{\\color{#5CC99F}23}}{24}-\\tfrac{{\\color{#5CC99F}1}}{24}=\\tfrac{{\\color{#5CC99F}22}}{24}' }, { do: 'wait', ms: 800 },
    { do: 'bar', k: 22, shake: true }, { do: 'wait', ms: 1700 },
    { do: 'flyq', p: 2 }, { do: 'wait', ms: 400 },
    { do: 'button', label: 'Понял, осталось 22 из 24' },
    { do: 'line', text: 'Теперь ты: гаси ещё одну дольку' },
    { do: 'table', props: { ask: { col: 1, row: 3 } } },
    { do: 'choice', round: Rp('', '$\\tfrac{21}{24}A$', ['$\\tfrac{22}{24}A$', '$\\tfrac{20}{24}A$', '$\\tfrac{21}{23}A$'], 'Было 22 дольки, одну погасили: 22 − 1 🙃') },
    { do: 'bar', k: 21 }, { do: 'table', props: { ask: null, c1: 4, anim: 1, animFrom: 3 } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'И следующий месяц — сам' },
    { do: 'table', props: { ask: { col: 1, row: 4 } } },
    { do: 'choice', round: Rp('', '$\\tfrac{20}{24}A$', ['$\\tfrac{21}{24}A$', '$\\tfrac{19}{24}A$', '$\\tfrac{20}{23}A$'], 'Было 21 долька, одну погасили: 21 − 1 🙃') },
    { do: 'bar', k: 20 }, { do: 'table', props: { ask: null, c1: 5, anim: 1, animFrom: 4 } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'И так до нуля' },
    { do: 'table', props: { c1: 6, anim: null } }, { do: 'wait', ms: 500 },
    { do: 'barrun', to: 1, ms: 170 }, { do: 'wait', ms: 1300 },
    { do: 'line', text: 'Сколько осталось?' },
    { do: 'table', props: { ask: { col: 1, row: 23 } } },
    { do: 'choice', round: Rp('', '$\\tfrac{1}{24}A$', ['$\\tfrac{2}{24}A$', '$\\tfrac{1}{23}A$', '$\\tfrac{0}{24}A$'], 'Одна долька из 24 🙃') },
    { do: 'unline' },
    { do: 'table', props: { ask: null, c1: 7, anim: 1, animFrom: 6 } }, { do: 'wait', ms: 900 },
    { do: 'bar', k: 0, shake: true }, { do: 'wait', ms: 700 },
    { do: 'table', props: { c1: FULL, anim: 1, animFrom: 7 } }, { do: 'wait', ms: 1300 },
    { do: 'bar', k: null }, { do: 'unline' }, { do: 'wait', ms: 500 },
    { do: 'table', props: { shine: 1 } }, { do: 'wait', ms: 2200 },
    { do: 'seg' },
    // ---- долг + проценты: каждую строку переносим вправо и умножаем на q ----
    { do: 'table', props: { focusCol: 2, shine: 0 } },
    { do: 'clause', text: CLAUSE_R, focus: 'r' },
    { do: 'chips', q: true },
    { do: 'line', text: 'Просто левый столбик умножаем на q' },
    { do: 'table', props: { only: 0, mark: { '1-0': GREY } } }, { do: 'wait', ms: 1000 },
    { do: 'table', props: { arrow: 0 } }, { do: 'wait', ms: 800 },
    { do: 'table', props: { c2step: { p: 0, stage: 1 } } }, { do: 'wait', ms: 1300 },
    { do: 'table', props: { c2step: { p: 0, stage: 2 } } }, { do: 'wait', ms: 1300 },
    { do: 'button', label: 'Понял, долг умножил на q' },
    { do: 'line', text: 'Вторая строка — то же самое' },
    { do: 'table', props: { c2: 1, c2step: null, arrow: null, only: 1, mark: { '1-1': GREY } } }, { do: 'wait', ms: 1000 },
    { do: 'table', props: { arrow: 1 } }, { do: 'wait', ms: 800 },
    { do: 'table', props: { c2step: { p: 1, stage: 1 } } }, { do: 'wait', ms: 1300 },
    { do: 'table', props: { c2step: { p: 1, stage: 2 } } }, { do: 'wait', ms: 1500 },
    { do: 'unclause' },
    { do: 'line', text: 'Третья строка — теперь ты' },
    { do: 'table', props: { c2: 2, c2step: null, arrow: null, only: 2, mark: { '1-2': GREY }, ask: { col: 2, row: 2 } } },
    { do: 'choice', round: Rp('', '$\\tfrac{22}{24}Aq$', ['$\\tfrac{22}{24}A$', '$\\tfrac{22}{24}A+q$', '$\\tfrac{21}{24}Aq$'], 'Переносим долг и умножаем на q 🙃') },
    { do: 'table', props: { ask: null, c2: 3, anim: 2, animFrom: 2, mark: {} } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'Четвёртая строка — тоже ты' },
    { do: 'table', props: { only: 3, mark: { '1-3': GREY }, ask: { col: 2, row: 3 } } },
    { do: 'choice', round: Rp('', '$\\tfrac{21}{24}Aq$', ['$\\tfrac{21}{24}A$', '$\\tfrac{21}{24}A+q$', '$\\tfrac{20}{24}Aq$'], 'Переносим долг и умножаем на q 🙃') },
    { do: 'table', props: { ask: null, c2: 4, anim: 2, animFrom: 3, only: null, mark: {} } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'Остальные строки — так же' },
    { do: 'table', props: { c2: FULL, anim: 2, animFrom: 4, step: 140 } }, { do: 'wait', ms: 4 * 140 + 800 },
    { do: 'table', props: { shine: 2 } }, { do: 'wait', ms: 2200 },
    { do: 'seg' },
    // ---- выплаты по диагонали ----
    { do: 'table', props: { focusCol: 3, shine: 0 } },
    { do: 'chips', q: false },
    { do: 'clause', text: CLAUSE_P, focus: 'p' },
    { do: 'unline' }, { do: 'payeq', on: true }, { do: 'wait', ms: 600 },
    { do: 'table', props: { anim: null, mark: PAIR0 } }, { do: 'wait', ms: 1600 },       // ячейки-слагаемые баунсом
    { do: 'payfly', p: 0 }, { do: 'wait', ms: 500 },
    { do: 'button', label: 'Понял, вычитаем по диагонали' },
    { do: 'table', props: { c3: 1, c3step: null, mark: PAIR1 } }, { do: 'wait', ms: 1600 },
    { do: 'payfly', p: 1 }, { do: 'wait', ms: 500 },
    { do: 'unclause' },
    { do: 'line', text: 'Третья выплата — сам' },
    { do: 'table', props: { c3: 2, c3step: null, mark: { '2-2': CT.PINK, '1-3': CT.D }, ask: { col: 3, row: 2 } } },
    { do: 'choice', round: Rp2('', '$\\tfrac{22}{24}Aq-\\tfrac{21}{24}A$', '$\\tfrac{22}{24}Aq-\\tfrac{22}{24}A$', 'Долг + % минус будущий долг из следующей строки 🙃') },
    { do: 'table', props: { ask: null, c3: 3, anim: 3, animFrom: 2, mark: {} } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'Четвёртая выплата — тоже сам' },
    { do: 'table', props: { mark: { '2-3': CT.PINK, '1-4': CT.D }, ask: { col: 3, row: 3 } } },
    { do: 'choice', round: Rp2('', '$\\tfrac{21}{24}Aq-\\tfrac{20}{24}A$', '$\\tfrac{21}{24}Aq-\\tfrac{21}{24}A$', 'Долг + % минус будущий долг из следующей строки 🙃') },
    { do: 'table', props: { ask: null, c3: 4, anim: 3, animFrom: 3, mark: {} } }, { do: 'wait', ms: 1200 },
    { do: 'line', text: 'Дальше — так же' },
    { do: 'table', props: { c3: 6, anim: 3, animFrom: 4, step: 140 } }, { do: 'wait', ms: 2 * 140 + 900 },
    { do: 'line', text: 'А последняя выплата — снова сам' },
    { do: 'table', props: { mark: { '2-23': CT.PINK, '1-24': CT.D }, ask: { col: 3, row: 23 } } },
    { do: 'choice', round: Rp2('', '$\\tfrac{1}{24}Aq-0$', '$\\tfrac{1}{24}Aq-\\tfrac{1}{24}A$', 'Долг + % минус будущий долг: в конце будущий долг 0 🙃') },
    { do: 'table', props: { ask: null, c3: FULL, anim: 3, animFrom: 6, mark: {} } }, { do: 'wait', ms: 1200 },
    { do: 'payeq', on: false },
    { do: 'table', props: { shine: 3 } }, { do: 'wait', ms: 2200 },
    { do: 'seg' },
    // ---- первая задача: все платежи ----
    { do: 'table', props: { focusCol: 3, shine: 0 } },
    { do: 'clause', text: CLAUSE_S_ALL, focus: 's' },
    { do: 'line', text: 'Нужно сложить весь столбец выплаты' },
    { do: 'table', props: { anim: null, hl: { col: 3, from: 0, to: FULL } } }, { do: 'wait', ms: 1200 },
    { do: 'button', label: 'Складываем все 24 строки выплат' },
    { do: 'line', text: 'Сначала складываем все левые слагаемые' },
    { do: 'table', props: { payHl: 'left' } }, { do: 'wait', ms: 1200 },
    { do: 'sum', side: 'left' },
    { do: 'button', label: 'Вижу сумму левых слагаемых' },
    { do: 'line', text: 'Минус сумма всех правых' },
    { do: 'table', props: { payHl: 'right' } }, { do: 'wait', ms: 1200 },
    { do: 'sum', side: 'right' },
    { do: 'button', label: 'Вижу сумму правых слагаемых' },
    { do: 'line', text: 'Выносим общее за скобки' },
    { do: 'formula', tex: '{\\tfrac{Aq}{24}(24+23+\\dots+1)}' },
    { do: 'formula', tex: '-\\tfrac{A}{24}(23+22+\\dots+0)' },
    { do: 'button', label: 'Скобки готовы' },
    { do: 'sum', side: 'off' }, { do: 'table', props: { payHl: null } },
    { do: 'clear' },
    { do: 'line', text: 'Числа идут подряд — сумма просто' },
    { do: 'formula', title: 'ПЕРВОЕ + ПОСЛЕДНЕЕ', tex: '\\frac{24+1}{2}\\cdot 24=300' },
    { do: 'line', text: 'Пополам и на 24' },
    { do: 'choice', round: R('$23+22+\\dots+0$: $\\dfrac{23+0}{2}\\cdot 24=?$', '$276$', ['$552$', '$288$', '$264$'], 'Первое плюс последнее — 23 + 0, пополам, и на 24 🙃') },
    { do: 'clear' },
    { do: 'choice', round: R('$41\\,250$ тысяч — это $?$ млн', '$41{,}25$', ['$412{,}5$', '$4{,}125$', '$4125$'], 'В миллионе 1000 тысяч — делим на 1000 🙃') },
    { do: 'formula', tex: '\\tfrac{A}{24}\\,(300\\cdot 1{,}03-276)=41{,}25' },
    { do: 'choice', round: R('$300\\cdot 1{,}03=?$', '$309$', ['$303$', '$30{,}9$', '$390$'], '300 + 3% от 300: 300 + 9 🙃') },
    { do: 'formula', tex: '\\tfrac{A}{24}\\cdot 33=41{,}25' },
    { do: 'choice', round: R('$A=?$', '$30$', ['$1{,}25$', '$24$', '$990$'], '41,25 : 33 = 1,25, а потом ещё · 24 🙃') },
    { do: 'line', text: 'Ответ: 30 миллионов' }, { do: 'wait', ms: 700 },
    { do: 'seg' },
    { do: 'clear' },
    // ---- настоящая №16: только 2028 год ----
    { do: 'clause', text: CLAUSE_S_YEAR, focus: 's' },
    { do: 'line', text: 'В ЕГЭ спросят хитрее: только 2028 год' },
    { do: 'table', props: { rows: ROWS_2028, c1: FULL, c2: FULL, c3: FULL, anim: null, hl: { col: 3, from: 1, to: FULL }, label: { from: 1, to: 99, text: '2028' } } }, { do: 'wait', ms: 1500 },
    { do: 'line', text: '12 строк — 12 слагаемых' },
    { do: 'button', label: 'Беру последние 12 строк' },
    { do: 'line', text: 'Складываем 12 платежей' },
    { do: 'formula', tex: '{\\tfrac{12}{24}Aq+\\tfrac{11}{24}Aq+\\dots+\\tfrac{1}{24}Aq}' },
    { do: 'formula', tex: '-\\left(\\tfrac{11}{24}A+\\tfrac{10}{24}A+\\dots+0\\right)' },
    { do: 'line', text: 'Выносим общее за скобки' },
    { do: 'formula', tex: '{\\tfrac{Aq}{24}(12+11+\\dots+1)}' },
    { do: 'formula', tex: '-\\tfrac{A}{24}(11+10+\\dots+0)' },
    { do: 'button', label: 'Скобки готовы' },
    { do: 'clear' },
    { do: 'line', text: 'Снова первое плюс последнее' },
    { do: 'choice', round: R('$\\dfrac{12+1}{2}\\cdot 12=?$', '$78$', ['$156$', '$72$', '$66$'], 'Первое плюс последнее — 12 + 1, пополам, и на 12 🙃') },
    { do: 'choice', round: R('$\\dfrac{11+0}{2}\\cdot 12=?$', '$66$', ['$132$', '$72$', '$60$'], 'Первое плюс последнее — 11 + 0, пополам, и на 12 🙃') },
    { do: 'clear' },
    { do: 'formula', tex: '\\tfrac{A}{24}\\,(78\\cdot 1{,}03-66)=17{,}925' },
    { do: 'choice', round: R('$78\\cdot 1{,}03=?$', '$80{,}34$', ['$80{,}43$', '$78{,}03$', '$8{,}034$'], '78 + 3% от 78: 78 + 2,34 🙃') },
    { do: 'formula', tex: '\\tfrac{A}{24}\\cdot 14{,}34=17{,}925' },
    { do: 'choice', round: R('$A=?$', '$30$', ['$1{,}25$', '$300$', '$25$'], '17,925 : 14,34 = 1,25, а потом ещё · 24 🙃') },
    { do: 'line', text: 'Снова 30 миллионов' }, { do: 'wait', ms: 500 },
]

// A, q и 24 в формулах красим теми же цветами, что в таблице
const STORY: Step[] = RAW.map((st) => (st.do === 'formula' || st.do === 'math' ? { ...st, tex: P(st.tex) } : st))

const SEGS: Step[][] = [[]]
STORY.forEach((st) => { if (st.do === 'seg') SEGS.push([]); else SEGS[SEGS.length - 1].push(st) })
const seg = (title: string, next: string, k: number, init: Partial<TableProps>, last = false): Scene => ({
    title, next, parts: [
        { t: 'custom', plain: true, keep: true, render: (done) => <CreditStory steps={SEGS[k]} init={init} onDone={done} /> },
        ...(last ? [
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Три столбца: долг, долг + %, выплаты', 'Платёж — разность по диагонали', 'Сумма подряд: (первое + последнее) : 2 · сколько'] } as Part,
            clipPart('gosling-hand'),
        ] : []),
    ],
})

const scenes: Scene[] = [
    {
        title: 'Условие', next: 'Готово. Заполнил ДАНО', parts: [
            { t: 'custom', plain: true, keep: true, render: (done) => <TaskIntro onDone={done} /> },
        ],
    },
    seg('Долг', 'Долг заполнен', 0, {}),
    seg('Долг + %', 'Долг + % заполнен', 1, { headers: 3, c1: FULL, anim: null }),
    seg('Выплаты', 'Столбец выплаты готов', 2, { headers: 3, c1: FULL, c2: FULL, anim: null }),
    seg('Сумма платежей', 'Ответ найден', 3, { headers: 3, c1: FULL, c2: FULL, c3: FULL, anim: null }),
    seg('Только 2028 год', 'Таблицу освоил', 4, { headers: 3, c1: FULL, c2: FULL, c3: FULL, anim: null }, true),
]

// ===== Тренировка: только последние 3 месяца (6 месяцев) =====
const card = (text: string): Part => ({
    t: 'custom', plain: true, keep: true,
    render: (done) => <ClauseCard text={text} focus={['a', 'n', 'r', 's']} onDone={done} ms={1200} />,
})
const T3_TEXT = 'Кредит {{a|$A$ тысяч рублей}} на {{n|6 месяцев}}. Каждый месяц долг {{r|растёт на 5%}}, потом платёж, и долг становится на одну и ту же часть меньше. {{s|За последние 3 месяца выплатили 1 100 тысяч рублей}}. Найди $A$.'
const T3_CHIPS = [{ color: CT.N, tex: 'n=6' }, { color: CT.R, tex: 'q=1{,}05' }]
const T3: Scene = {
    title: 'Последние месяцы', next: 'Дальше сам', parts: [
        { t: 'say', text: 'А теперь только последние 3 месяца' },
        card(T3_TEXT),
        {
            t: 'choice', rounds: [
                R('', '$\\frac{3}{6}A$', ['$\\frac{2}{6}A$', '$\\frac{4}{6}A$', '$\\frac{3}{6}$'], 'Прошло 3 месяца — осталось 3 части из 6 🙃',
                    { compact: true, view: tableView(6, { headers: 3, c1: 3, dim: [0, 2], hl: { col: 3, from: 3, to: 5 }, ask: { col: 1, row: 3 } }, 'Долг в 4-й строке', T3_CHIPS) }),
                R('', '$\\frac{3}{6}Aq-\\frac{2}{6}A$', ['$\\frac{3}{6}Aq-\\frac{3}{6}A$', '$\\frac{2}{6}Aq-\\frac{3}{6}A$', '$\\frac{3}{6}A-\\frac{2}{6}A$'], 'Что стало минус что осталось: по диагонали 🙃',
                    { compact: true, view: tableView(6, { headers: 3, c1: 7, c2: 6, c3: 3, dim: [0, 2], hl: { col: 3, from: 3, to: 5 }, ask: { col: 3, row: 3 } }, 'Платёж в 4-й строке', T3_CHIPS) }),
                R('Числа при $Aq$: $3+2+1=?$', '$6$', ['$5$', '$9$', '$3$'], 'Первое плюс последнее — 3 + 1, пополам, на 3 🙃'),
                R('Числа при $A$: $2+1+0=?$', '$3$', ['$6$', '$2$', '$4$'], 'Первое плюс последнее — 2 + 0, пополам, на 3 🙃'),
                R('$6\\cdot 1{,}05-3=?$', '$3{,}3$', ['$9{,}3$', '$3{,}03$', '$6{,}3$'], '6 · 1,05 = 6,3, и минус 3 🙃'),
                R('$\\tfrac{3{,}3}{6}A=1100,\\ A=?$', '$2000$', ['$3630$', '$200$', '$5000$'], '1100 : 3,3 и умножить на 6 🙃'),
            ],
        },
    ],
}

export const CREDIT_TABLE: SceneLesson = {
    question: 'Кредит по таблице',
    mascot: 'Решаем вторую часть ЕГЭ!',
    last: 'Кредиты мне по зубам!',
    scenes: [...scenes, T3],
    trials: [
        { tag: 'Таблица', text: 'Как считаем «Долг + %», если долг растёт на 3%?', options: ['долг · 1,03', 'долг + 3', 'долг : 1,03', 'долг − 3%'], answer: 'долг · 1,03', hint: 'Рост на 3% — это умножить на 1,03 🙃' },
        { tag: 'Диагональ', text: 'Платёж за месяц — это', options: ['«Долг + %» минус «Долг» следующей строки', '«Долг + %» плюс «Долг»', '«Долг» минус «Долг + %»', '«Долг» следующей строки'], answer: '«Долг + %» минус «Долг» следующей строки', hint: 'Что стало минус что осталось: по диагонали 🙃' },
        { tag: 'Сумма', text: '$12+11+\\dots+1=?$', options: ['$78$', '$156$', '$72$', '$66$'], answer: '$78$', hint: '(12 + 1) : 2 · 12 🙃' },
        { tag: 'Множитель', text: 'Долг растёт на 20%. На сколько умножаем?', options: ['$1{,}2$', '$0{,}2$', '$20$', '$0{,}8$'], answer: '$1{,}2$', hint: '100% + 20% = 120% = 1,2 🙃' },
        { tag: 'Единицы', text: 'Платежи — 17 925 тысяч, а $A$ в миллионах. Что делаем?', options: ['Переводим в одни единицы', 'Делаем вид, что так и надо', 'Просим банк округлить', 'Пишем в ответ 17 925'], answer: 'Переводим в одни единицы', hint: 'Считать нужно в одних единицах 🙃' },
        { tag: 'Жиза', text: 'Таблица на 24 строки. Твой ход?', options: ['Заполняю по шагам', 'Кричу «банк, ты кто?»', 'Сразу пишу в ответ 42', 'Прячусь за калькулятор'], answer: 'Заполняю по шагам', hint: 'Таблица сама себя не заполнит 🙃' },
        dessert('Что теперь с кредитами?', ['Считаю по диагонали', 'Проценты — мои друзья', 'Банк, я тебя вижу', 'Таблица в кармане']),
    ],
}
