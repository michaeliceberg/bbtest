'use client'

// «Кредит по таблице» (ЕГЭ №16). Разбор настоящей задачи на 24 месяца: условие с маркерами → черновик →
// таблица «Долг / Долг + % / Выплаты» → сумма платежей 2028 года → A. Дальше два тренировочных кредита поменьше.

import type { Part, Scene, ChoiceRound } from '@/components/geometry/scene-engine'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { clipPart } from '@/components/meme-clip'
import { CT, FULL_TEXT, ClauseCard, DiagDemo, TaskIntro, TablePart, YearsDemo, tableView } from './creditTableArt'

const CLAUSE_D = '— {{d|15-го числа каждого месяца долг должен быть на одну и ту же величину меньше долга на 15-е число предыдущего месяца}};'
const CLAUSE_R = '— 1-го числа каждого месяца сумма долга {{r|возрастает на 3%}} по сравнению с концом предыдущего месяца;'
const CLAUSE_P = '— {{p|со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга}};'
const CLAUSE_S_ALL = 'Чему равно $A$, если {{s|общая сумма платежей составит 41 250 тысяч рублей}}?'

const N = 24
const clause = (text: string, focus: string): Part => ({ t: 'custom', plain: true, keep: true, render: (done) => <ClauseCard text={text} focus={focus} onDone={done} /> })
const table = (ms: number, props: Omit<React.ComponentProps<typeof TablePart>, 'onDone' | 'ms'>): Part => ({
    t: 'custom', plain: true, keep: true, render: (done) => <TablePart {...props} ms={ms} onDone={done} />,
})
const R = (prompt: string, correct: string, wrong: string[], hint: string, extra: Partial<ChoiceRound> = {}): ChoiceRound =>
    ({ prompt, options: [correct, ...wrong], correct, hint, ...extra })

// ===== Разбор: сначала сумма всех платежей, потом настоящая №16 (только 2028 год) =====
const scenes: Scene[] = [
    {
        title: 'Условие', next: 'Вижу главное', parts: [
            { t: 'say', text: 'Задача про кредит' },
            { t: 'custom', plain: true, keep: true, render: (done) => <TaskIntro onDone={done} /> },
        ],
    },
    {
        title: 'Таблица', next: 'Три столбца, поехали', parts: [
            { t: 'say', text: 'Решаем таблицей' },
            table(1800, { n: N, headers: 3, anim: 0 }),
        ],
    },
    {
        title: 'Столбец «Долг»', next: 'Долг заполнен', parts: [
            clause(CLAUSE_D, 'd'),
            { t: 'say', text: 'Сначала долг — вся сумма. Дальше на одну часть меньше' },
            table(1900 + N * 120 + 900, { n: N, c1: N + 1, anim: 1, step: 120, lead: 1900 }),
        ],
    },
    {
        title: 'Долг + %', next: 'Умножил на 1,03', parts: [
            clause(CLAUSE_R, 'r'),
            { t: 'say', text: 'Каждую строку умножаем на 1,03' },
            table(N * 110 + 900, { n: N, c1: N + 1, c2: N, anim: 2, step: 110 }),
        ],
    },
    {
        title: 'Выплаты', next: 'Выплата по диагонали', parts: [
            clause(CLAUSE_P, 'p'),
            { t: 'say', text: 'Платёж: что стало минус что осталось' },
            { t: 'custom', plain: true, keep: true, render: (done) => <DiagDemo onDone={done} /> },
        ],
    },
    // ---- первая задача: сумма ВСЕХ платежей ----
    {
        title: 'Все платежи', next: 'Беру все 24 строки', parts: [
            clause(CLAUSE_S_ALL, 's'),
            { t: 'say', text: 'Нужны все 24 платежа' },
            { t: 'custom', plain: true, keep: true, render: (done) => <YearsDemo all onDone={done} /> },
            { t: 'say', text: '24 строки — 24 слагаемых' },
        ],
    },
    {
        title: 'Складываем всё', next: 'Скобки готовы', parts: [
            { t: 'say', text: 'Складываем 24 платежа' },
            { t: 'calc', small: true, tex: '{\\color{#F09B38}\\tfrac{24}{24}Aq+\\tfrac{23}{24}Aq+\\dots+\\tfrac{1}{24}Aq}' },
            { t: 'calc', small: true, tex: '-\\left({\\color{#53ADEF}\\tfrac{23}{24}A+\\tfrac{22}{24}A+\\dots+0}\\right)' },
            { t: 'pause', ms: 700 },
            { t: 'say', text: 'Выносим общее за скобки' },
            { t: 'calc', small: true, tex: '{\\color{#F09B38}\\tfrac{Aq}{24}(24+23+\\dots+1)}' },
            { t: 'calc', small: true, tex: '-{\\color{#53ADEF}\\tfrac{A}{24}(23+22+\\dots+0)}' },
        ],
    },
    {
        title: 'Сумма чисел', next: 'Сумму умею', parts: [
            { t: 'say', text: 'Числа идут подряд — сумма просто' },
            { t: 'card', title: 'ПЕРВОЕ + ПОСЛЕДНЕЕ', tex: '\\frac{24+1}{2}\\cdot 24=300' },
            { t: 'say', text: 'Пополам и на 24' },
            { t: 'choice', rounds: [R('$23+22+\\dots+0$: $\\dfrac{23+0}{2}\\cdot 24=?$', '$276$', ['$552$', '$288$', '$264$'], 'Первое плюс последнее — 23 + 0, пополам, и на 24 🙃')] },
        ],
    },
    {
        title: 'Находим A', next: 'Ответ найден', parts: [
            { t: 'choice', rounds: [R('$41\\,250$ тысяч — это $?$ млн', '$41{,}25$', ['$412{,}5$', '$4{,}125$', '$4125$'], 'В миллионе 1000 тысяч — делим на 1000 🙃')] },
            { t: 'calc', small: true, tex: '\\tfrac{A}{24}\\,(300\\cdot 1{,}03-276)=41{,}25' },
            { t: 'choice', rounds: [R('$300\\cdot 1{,}03=?$', '$309$', ['$303$', '$30{,}9$', '$390$'], '300 + 3% от 300: 300 + 9 🙃')] },
            { t: 'calc', small: true, tex: '\\tfrac{A}{24}\\cdot 33=41{,}25' },
            { t: 'choice', rounds: [R('$A=?$', '$30$', ['$1{,}25$', '$24$', '$990$'], '41,25 : 33 = 1,25, а потом ещё · 24 🙃')] },
            { t: 'say', text: 'Ответ: 30 миллионов' },
            clipPart('gosling-hand'),
        ],
    },
    // ---- настоящая №16: только 2028 год ----
    {
        title: 'Настоящая №16', next: 'Беру последние 12 строк', parts: [
            { t: 'say', text: 'А в ЕГЭ спросят хитрее' },
            { t: 'custom', plain: true, keep: true, render: (done) => <ClauseCard text={FULL_TEXT} focus={['a', 'n', 'r', 's']} onDone={done} ms={1500} num={16} /> },
            { t: 'say', text: 'Нужны платежи только за 2028 год' },
            { t: 'custom', plain: true, keep: true, render: (done) => <YearsDemo onDone={done} /> },
            { t: 'say', text: '12 строк — 12 слагаемых' },
        ],
    },
    {
        title: 'Складываем 2028', next: 'Скобки готовы', parts: [
            { t: 'say', text: 'Складываем 12 платежей' },
            { t: 'calc', small: true, tex: '{\\color{#F09B38}\\tfrac{12}{24}Aq+\\tfrac{11}{24}Aq+\\dots+\\tfrac{1}{24}Aq}' },
            { t: 'calc', small: true, tex: '-\\left({\\color{#53ADEF}\\tfrac{11}{24}A+\\tfrac{10}{24}A+\\dots+0}\\right)' },
            { t: 'pause', ms: 700 },
            { t: 'say', text: 'Выносим общее за скобки' },
            { t: 'calc', small: true, tex: '{\\color{#F09B38}\\tfrac{Aq}{24}(12+11+\\dots+1)}' },
            { t: 'calc', small: true, tex: '-{\\color{#53ADEF}\\tfrac{A}{24}(11+10+\\dots+0)}' },
        ],
    },
    {
        title: 'Две суммы', next: 'Суммы посчитаны', parts: [
            { t: 'say', text: 'Снова первое плюс последнее' },
            {
                t: 'choice', rounds: [
                    R('$\\dfrac{12+1}{2}\\cdot 12=?$', '$78$', ['$156$', '$72$', '$66$'], 'Первое плюс последнее — 12 + 1, пополам, и на 12 🙃'),
                    R('$\\dfrac{11+0}{2}\\cdot 12=?$', '$66$', ['$132$', '$72$', '$60$'], 'Первое плюс последнее — 11 + 0, пополам, и на 12 🙃'),
                ],
            },
        ],
    },
    {
        title: 'A за 2028', next: 'Ответ найден', parts: [
            { t: 'calc', small: true, tex: '\\tfrac{A}{24}\\,(78\\cdot 1{,}03-66)=17{,}925' },
            { t: 'choice', rounds: [R('$78\\cdot 1{,}03=?$', '$80{,}34$', ['$80{,}43$', '$78{,}03$', '$8{,}034$'], '78 + 3% от 78: 78 + 2,34 🙃')] },
            { t: 'calc', small: true, tex: '\\tfrac{A}{24}\\cdot 14{,}34=17{,}925' },
            { t: 'choice', rounds: [R('$A=?$', '$30$', ['$1{,}25$', '$300$', '$25$'], '17,925 : 14,34 = 1,25, а потом ещё · 24 🙃')] },
            { t: 'say', text: 'Снова 30 миллионов' },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Три столбца: долг, долг + %, выплаты', 'Платёж — разность по диагонали', 'Сумма подряд: (первое + последнее) : 2 · сколько'] },
        ],
    },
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
                    { compact: true, view: tableView(6, { headers: 3, c1: 3, dim: [0, 2], band: [3, 5], ask: { col: 1, row: 3 } }, 'Долг в 4-й строке', T3_CHIPS) }),
                R('', '$\\frac{3}{6}Aq-\\frac{2}{6}A$', ['$\\frac{3}{6}Aq-\\frac{3}{6}A$', '$\\frac{2}{6}Aq-\\frac{3}{6}A$', '$\\frac{3}{6}A-\\frac{2}{6}A$'], 'Что стало минус что осталось: по диагонали 🙃',
                    { compact: true, view: tableView(6, { headers: 3, c1: 7, c2: 6, c3: 3, dim: [0, 2], band: [3, 5], ask: { col: 3, row: 3 } }, 'Платёж в 4-й строке', T3_CHIPS) }),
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
    mascot: 'Таблица всё посчитает!',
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
