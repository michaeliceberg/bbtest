'use client'

// «Кредит по таблице» (ЕГЭ №16): сумма всех платежей известна, ищем A.
// Весь разбор идёт на одной таблице (CreditStory): строки свёрнуты (первые три, многоточие, последние три), чтобы
// формулы помещались под ней. Практика с меньшими подсказками — следующий урок, creditTableSelf.tsx.

import type { Scene, Part, ChoiceRound } from '@/components/geometry/scene-engine'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { clipPart } from '@/components/meme-clip'
import { CT, FULL, CreditStory, TaskIntro, type Step, type TableProps } from './creditTableArt'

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
    { do: 'line', text: 'Нужно сложить весь столбец «Выплаты»' },
    { do: 'table', props: { anim: null, frame: true } }, { do: 'wait', ms: 1200 },
    { do: 'button', label: 'Складываем все 24 строки выплат' },
    { do: 'line', text: 'Сначала складываем все левые слагаемые' },
    { do: 'table', props: { payHl: 'left' } }, { do: 'wait', ms: 1200 },
    { do: 'sum', side: 'left' },
    { do: 'button', label: 'Вижу сумму левых слагаемых' },
    { do: 'line', text: 'Минус сумма всех правых' },
    { do: 'table', props: { payHl: 'right' } }, { do: 'wait', ms: 1200 },
    { do: 'sum', side: 'right' },
    { do: 'button', label: 'Вижу сумму правых слагаемых' },
    { do: 'dimTop', on: true },
    { do: 'factor', on: true },
    { do: 'seg' },
    { do: 'wait', ms: 600 },
    { do: 'facFocus', side: 'left' },
    { do: 'button', label: 'Первая сумма готова' },
    { do: 'facFocus', side: 'right' },
    {
        do: 'build', prompt: 'Собери сумму правой скобки', tpl: [{ frac: [[{ s: 0 }, '+', { s: 1 }], ['2']] }, '·', { s: 2 }],
        chips: ['23', '24', '1', '23', '22'], slots: ['23', '1', '23'], any: [[0, 1]], hint: '(первое + последнее) : 2 · сколько их 🙃',
    }, { do: 'wait', ms: 4600 },
    { do: 'button', label: 'Понял, справа 276' },
    { do: 'seg' },
    // ---- находим A: суммы в уравнение, выплаты оставляем в тысячах ----
    { do: 'hideTable', on: true },
    { do: 'clause', text: CLAUSE_S_ALL, focus: 's' },
    { do: 'line', text: 'Собираем всё в уравнение' },
    {
        do: 'build', prompt: 'Подставь суммы и все выплаты', tpl: ['$\\tfrac{Aq}{24}\\cdot$', { s: 0 }, '$-\\;\\tfrac{A}{24}\\cdot$', { s: 1 }, '$=$', { s: 2 }],
        chips: ['$276$', '$41\\,250$', '$300$', '$24$', '$309$'], slots: ['$300$', '$276$', '$41\\,250$'],
        hint: 'С Aq первая сумма, с A вторая, а равно — всем выплатам 🙃',
    },
    { do: 'unline' },
    { do: 'eq', tex: '\\tfrac{Aq}{24}\\cdot 300-\\tfrac{A}{24}\\cdot 276=41\\,250' },
    { do: 'button', label: 'Уравнение готово' },
    { do: 'eq', tex: '\\tfrac{A}{24}\\,(300\\cdot q-276)=41\\,250' },
    { do: 'button', label: 'Вынес A на 24 за скобку' },
    { do: 'eq', tex: '\\tfrac{A}{24}\\,(300\\cdot 1{,}03-276)=41\\,250' },
    { do: 'choice', round: R('$300\\cdot 1{,}03=?$', '$309$', ['$303$', '$30{,}9$', '$390$'], '300 + 3% от 300: 300 + 9 🙃') },
    { do: 'choice', round: R('$309-276=?$', '$33$', ['$43$', '$23$', '$585$'], 'От 309 отнимаем 276 🙃') },
    { do: 'eq', tex: '\\tfrac{A}{24}\\cdot 33=41\\,250' },
    { do: 'choice', round: R('$41\\,250 : 33=?$', '$1250$', ['$125$', '$1520$', '$1205$'], '33 · 1000 = 33 000, и ещё 8 250 — это 33 · 250 🙃') },
    { do: 'eq', tex: '\\tfrac{A}{24}=1250' },
    { do: 'choice', round: R('$A=1250\\cdot 24=?$', '$30\\,000$', ['$3\\,000$', '$28\\,800$', '$1274$'], 'Чтобы убрать деление на 24, умножаем на 24 🙃') },
    { do: 'eq', tex: 'A=30\\,000', final: true },
    { do: 'eq', text: '30 000 тысяч — это 30 миллионов. Ответ: 30' },
]

// A, q и 24 в формулах красим теми же цветами, что в таблице
const STORY: Step[] = RAW.map((st) => (st.do === 'formula' || st.do === 'math' || (st.do === 'eq' && st.tex && !st.final) ? { ...st, tex: P(st.tex as string) } : st))

const SEGS: Step[][] = [[]]
STORY.forEach((st) => { if (st.do === 'seg') SEGS.push([]); else SEGS[SEGS.length - 1].push(st) })
const seg = (title: string, next: string, k: number, init: Partial<TableProps>, last = false, factored = false): Scene => ({
    title, next, parts: [
        { t: 'custom', plain: true, keep: true, render: (done) => <CreditStory steps={SEGS[k]} init={init} factored={factored} onDone={done} /> },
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
    seg('Сумма платежей', 'Вынесли общие множители', 3, { headers: 3, c1: FULL, c2: FULL, c3: FULL, anim: null }),
    seg('Суммы прогрессий', 'Обе суммы готовы', 4, {}, false, true),
    seg('Находим A', 'Нашёл A!', 5, {}, true),
]

export const CREDIT_TABLE: SceneLesson = {
    question: 'Кредит по таблице',
    mascot: 'Решаем вторую часть ЕГЭ!',
    last: 'Кредиты мне по зубам!',
    scenes,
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
