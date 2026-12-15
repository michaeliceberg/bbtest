'use client'

// «Кредит по таблице: сам» (ЕГЭ №16) — тот же путь, что в creditTable.tsx, но другие числа (12 месяцев, 4%) и почти без
// подсказок: столбцы, клетки, суммы и уравнение ученик заполняет сам. Ответ: A = 25 000 тысяч = 25 миллионов
// (A/12 · (78 · 1,04 − 66) = 31 500). Следующим уроком будет сумма за последний год.

import { useEffect } from 'react'
import { EgeTaskCard } from '@/components/geometry/ege-task-card'
import type { Scene, Part, ChoiceRound } from '@/components/geometry/scene-engine'
import { clipPart } from '@/components/meme-clip'
import type { SceneLesson } from './types'
import { dessert } from './logHelpers'
import { CreditStory, type RowSpec, type Step, type TableProps } from './creditTableArt'

const TEXT = '15 декабря 2026 года планируется взять кредит размером $A$ миллионов рублей на 12 месяцев. Условия возврата кредита таковы:\n'
    + '— 1-го числа каждого месяца сумма долга возрастает на 4% по сравнению с концом предыдущего месяца;\n'
    + '— со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга;\n'
    + '— 15-го числа каждого месяца долг должен быть на одну и ту же величину меньше долга на 15-е число предыдущего месяца;\n'
    + '— к 15 декабря 2027 года долг должен быть полностью погашен.\n'
    + 'Чему равно $A$, если общая сумма платежей составит 31 500 тысяч рублей?'
const QUESTION = 'Чему равно $A$, если общая сумма платежей составит 31 500 тысяч рублей?'

const ROWS: RowSpec[] = [0, 1, 2, 'gap', 11]
const FULL = 99

// цвета ролей в формулах: A — фиолетовая, q — оранжевая, 12 в знаменателе — синяя (как в таблице)
const P = (t: string) => t.replace(/\}\{12\}|A|q/g, (m) => (m === '}{12}' ? '}{{\\color{#53ADEF}12}}' : m === 'A' ? '{\\color{#C385F7}A}' : '{\\color{#F09B38}q}'))
const R = (prompt: string, correct: string, wrong: string[], hint: string, extra: Partial<ChoiceRound> = {}): ChoiceRound =>
    ({ prompt, options: [correct, ...wrong], correct, hint, ...extra })
const Rf = (prompt: string, correct: string, wrong: string[], hint: string, extra: Partial<ChoiceRound> = {}): ChoiceRound =>
    R(P(prompt), P(correct), wrong.map(P), hint, extra)

// одна клетка таблицы: «?» → выбор → клетка открывается
const cell = (col: 1 | 2 | 3, row: number, shown: Partial<TableProps>, round: ChoiceRound): Step[] => [
    { do: 'table', props: { ask: { col, row } } },
    { do: 'choice', round },
    { do: 'table', props: { ask: null, anim: col, ...shown } },
    { do: 'wait', ms: 600 },
]

const debt = (row: number, shown: Partial<TableProps>, k: number, hint: string): Step[] =>
    cell(1, row, shown, Rf('', `$\\frac{${k}}{12}A$`, [`$\\frac{${k + 1}}{12}A$`, `$\\frac{${k - 1}}{12}A$`, `$\\frac{12}{${k}}A$`], hint, { row: true, noHint: true }))
const after = (row: number, shown: Partial<TableProps>, k: number): Step[] =>
    cell(2, row, shown, Rf('', `$\\frac{${k}}{12}Aq$`, [`$\\frac{${k}}{12}A+q$`, `$\\frac{${k}}{12}A$`, `$\\frac{${k - 1}}{12}Aq$`], 'Долг из той же строки и умножить на q 🙃', { row: true, noHint: true }))
const pay = (row: number, shown: Partial<TableProps>, k: number): Step[] => {
    const next = k - 1 === 0 ? '0' : `\\frac{${k - 1}}{12}A`
    return cell(3, row, shown, Rf('', `$\\frac{${k}}{12}Aq-${next}$`, [`$\\frac{${k}}{12}Aq-\\frac{${k}}{12}A$`, `$\\frac{${next === '0' ? 1 : k - 1}}{12}Aq-${next === '0' ? '\\frac{1}{12}A' : `\\frac{${k}}{12}A`}$`], 'Долг с процентами минус долг из следующей строки 🙃', { noHint: true }))
}

// какой столбец идёт следующим
const column = (prompt: string, correct: string, wrong: string[], headers: number): Step[] => [
    { do: 'choice', round: R(prompt, correct, wrong, 'Вспомни прошлый урок: долг, потом проценты, потом платежи 🙃', { noHint: true }) },
    { do: 'table', props: { headers, anim: null } },
    { do: 'wait', ms: 500 },
]

const DEBT: Step[] = [
    { do: 'line', text: 'Таблица пустая. Заполняй' },
    ...column('Первый столбец — это', 'Долг', ['Платёж', 'Проценты'], 1),
    { do: 'unline' },
    ...debt(0, { c1: 1, animFrom: 0 }, 12, 'В начале долг целый: 12 из 12 🙃'),
    ...debt(1, { c1: 2, animFrom: 1 }, 11, 'Одну дольку погасили 🙃'),
    ...debt(2, { c1: 3, animFrom: 2 }, 10, 'Ещё одну дольку погасили 🙃'),
    { do: 'table', props: { c1: 4, anim: null } },
    ...cell(1, 11, { c1: 5, animFrom: 4 }, Rf('', '$\\frac{1}{12}A$', ['$\\frac{11}{12}A$', '$\\frac{2}{12}A$', '$0$'], 'Перед последним платежом осталась одна долька 🙃', { row: true, noHint: true })),
    ...cell(1, 12, { c1: FULL, animFrom: 5 }, Rf('', '$0$', ['$\\frac{1}{12}A$', '$A$', '$12$'], 'После всех платежей долга нет 🙃', { row: true, noHint: true })),
    { do: 'table', props: { shine: 1 } }, { do: 'wait', ms: 1800 },
]

const AFTER: Step[] = [
    ...column('Второй столбец — это', 'Долг + %', ['Долг − %', 'Выплаты'], 2),
    { do: 'choice', round: R('На 4% — это умножить на $q=?$', '$1{,}04$', ['$0{,}04$', '$1{,}4$', '$4$'], '100% + 4% = 104% 🙃', { row: true, noHint: true }) },
    ...after(0, { c2: 1, animFrom: 0 }, 12),
    ...after(1, { c2: 2, animFrom: 1 }, 11),
    ...after(2, { c2: 3, animFrom: 2 }, 10),
    { do: 'table', props: { c2: 4, anim: null } },
    ...after(11, { c2: FULL, animFrom: 4 }, 1),
    { do: 'table', props: { shine: 2 } }, { do: 'wait', ms: 1800 },
]

const PAY: Step[] = [
    ...column('Третий столбец — это', 'Выплаты', ['Остаток долга', 'Проценты банка'], 3),
    ...pay(0, { c3: 1, animFrom: 0 }, 12),
    ...pay(1, { c3: 2, animFrom: 1 }, 11),
    ...pay(2, { c3: 3, animFrom: 2 }, 10),
    { do: 'table', props: { c3: 4, anim: null } },
    ...pay(11, { c3: FULL, animFrom: 4 }, 1),
    { do: 'table', props: { shine: 3 } }, { do: 'wait', ms: 1800 },
]

const SUM: Step[] = [
    { do: 'clause', text: QUESTION.replace('общая сумма платежей составит 31 500 тысяч рублей', '{{s|общая сумма платежей составит 31 500 тысяч рублей}}'), focus: 's' },
    { do: 'table', props: { frame: true } },
    { do: 'choice', round: Rf('Все левые слагаемые вместе', '$\\frac{Aq}{12}(12+11+\\dots+1)$', ['$\\frac{A}{12}(12+11+\\dots+1)$', '$\\frac{Aq}{12}(11+10+\\dots+1)$'], 'У левых есть q, и начинаются они с 12 🙃', { noHint: true }) },
    { do: 'eq', tex: P('\\tfrac{Aq}{12}(12+11+\\dots+1)') },
    { do: 'choice', round: Rf('А всё, что вычитаем', '$\\frac{A}{12}(11+10+\\dots+1)$', ['$\\frac{Aq}{12}(11+10+\\dots+1)$', '$\\frac{A}{12}(12+11+\\dots+1)$'], 'У вычитаемых нет q, и начинаются они с 11 🙃', { noHint: true }) },
    { do: 'eq', tex: P('-\\tfrac{A}{12}(11+10+\\dots+1)') },
    { do: 'hideTable', on: true },
    {
        do: 'build', prompt: 'Сумма первой скобки', tpl: [{ frac: [[{ s: 0 }, '+', { s: 1 }], ['2']] }, '·', { s: 2 }],
        chips: ['12', '1', '12', '11', '13'], slots: ['12', '1', '12'], any: [[0, 1]], hint: '(первое + последнее) : 2 · сколько их 🙃',
    },
    { do: 'eq', tex: '\\tfrac{12+1}{2}\\cdot 12=78' },
    {
        do: 'build', prompt: 'Сумма второй скобки', tpl: [{ frac: [[{ s: 0 }, '+', { s: 1 }], ['2']] }, '·', { s: 2 }],
        chips: ['11', '1', '11', '12', '10'], slots: ['11', '1', '11'], any: [[0, 1]], hint: '(первое + последнее) : 2 · сколько их 🙃',
    },
    { do: 'eq', tex: '\\tfrac{11+1}{2}\\cdot 11=66' },
]

const FIND: Step[] = [
    { do: 'hideTable', on: true },
    { do: 'clause', text: QUESTION.replace('общая сумма платежей составит 31 500 тысяч рублей', '{{s|общая сумма платежей составит 31 500 тысяч рублей}}'), focus: 's' },
    {
        do: 'build', prompt: 'Собери уравнение', tpl: ['$\\tfrac{Aq}{12}\\cdot$', { s: 0 }, '$-\\;\\tfrac{A}{12}\\cdot$', { s: 1 }, '$=$', { s: 2 }],
        chips: ['$66$', '$31\\,500$', '$78$', '$12$', '$25\\,000$'], slots: ['$78$', '$66$', '$31\\,500$'],
        hint: 'С Aq первая сумма, с A вторая 🙃',
    },
    { do: 'eq', tex: P('\\tfrac{A}{12}\\,(78\\cdot 1{,}04-66)=31\\,500') },
    { do: 'choice', round: R('$78\\cdot 1{,}04=?$', '$81{,}12$', ['$78{,}04$', '$81{,}2$', '$109{,}2$'], '78 и ещё 4% от 78: 3,12 🙃', { noHint: true }) },
    { do: 'choice', round: R('$81{,}12-66=?$', '$15{,}12$', ['$25{,}12$', '$15{,}2$', '$147{,}12$'], 'Отнимаем 66 🙃', { noHint: true }) },
    { do: 'choice', round: R('$15{,}12:12=?$', '$1{,}26$', ['$1{,}21$', '$12{,}6$', '$1{,}3$'], '12 · 1,26 = 15,12 🙃', { noHint: true }) },
    { do: 'eq', tex: P('A\\cdot 1{,}26=31\\,500') },
    { do: 'choice', round: R('$31\\,500:1{,}26=?$', '$25\\,000$', ['$2\\,500$', '$39\\,690$', '$24\\,000$'], 'Проверь умножением: 25 000 · 1,26 🙃', { noHint: true }) },
    { do: 'eq', tex: 'A=25\\,000', final: true },
    { do: 'choice', round: R('$A$ в миллионах — в ответ пишем', '$25$', ['$25\\,000$', '$2{,}5$', '$250$'], '1000 тысяч — это 1 миллион 🙃', { noHint: true }) },
    { do: 'eq', text: 'Ответ: 25. Всё сделано тобой' },
]

const BASE: Partial<TableProps> = { n: 12, rows: ROWS }
const story = (title: string, next: string, steps: Step[], init: Partial<TableProps>, tail: Part[] = []): Scene => ({
    title, next, parts: [
        { t: 'custom', plain: true, keep: true, render: (done) => <CreditStory steps={steps} init={{ ...BASE, ...init }} onDone={done} /> },
        ...tail,
    ],
})

const Condition = ({ onDone }: { onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return <EgeTaskCard num={16} title="Задача про кредит" compact text={TEXT} />
}

const DATA: Scene = {
    title: 'Дано', next: 'Дано заполнено', parts: [
        { t: 'custom', plain: true, keep: true, render: (done) => <Condition onDone={done} /> },
        {
            t: 'choice', rounds: [
                R('Срок, $n=?$', '$12$', ['$24$', '$4$', '$11$'], 'Смотри, на сколько месяцев берут кредит 🙃', { row: true, noHint: true }),
                R('Долг растёт на $r=?$ %', '$4$', ['$3$', '$12$', '$1{,}04$'], 'Ищи в пункте про 1-е число 🙃', { row: true, noHint: true }),
                R('Все платежи вместе, тысяч рублей', '$31\\,500$', ['$12$', '$25\\,000$', '$2027$'], 'Это число из самого вопроса 🙃', { row: true, noHint: true }),
            ],
        },
    ],
}

export const CREDIT_TABLE_SELF: SceneLesson = {
    question: 'Кредит по таблице: сам',
    mascot: 'Теперь твоя очередь!',
    last: 'Кредит решён самостоятельно!',
    scenes: [
        DATA,
        story('Долг', 'Долг заполнен', DEBT, { headers: 0 }),
        story('Долг + %', 'Долг + % заполнен', AFTER, { headers: 1, c1: FULL }),
        story('Выплаты', 'Выплаты заполнены', PAY, { headers: 2, c1: FULL, c2: FULL }),
        story('Суммы', 'Обе суммы готовы', SUM, { headers: 3, c1: FULL, c2: FULL, c3: FULL }),
        story('Находим A', 'Нашёл A сам!', FIND, { headers: 3 }, [
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Долг гасят равными дольками', 'Платёж — разность по диагонали', 'Суммы с q и без q считаем отдельно'] },
            clipPart('gosling-hand'),
        ]),
    ],
    trials: [
        { tag: 'Долг', text: 'Кредит на 12 месяцев. Долг после 3 платежей?', options: ['$\\frac{9}{12}A$', '$\\frac{3}{12}A$', '$\\frac{8}{12}A$', '$\\frac{12}{9}A$'], answer: '$\\frac{9}{12}A$', hint: 'Из 12 долек погасили 3 🙃' },
        { tag: 'Проценты', text: 'Долг растёт на 4%. На сколько умножаем?', options: ['$1{,}04$', '$0{,}04$', '$1{,}4$', '$4$'], answer: '$1{,}04$', hint: '100% + 4% 🙃' },
        { tag: 'Сумма', text: '$10+9+\\dots+1=?$', options: ['$55$', '$45$', '$110$', '$50$'], answer: '$55$', hint: '(10 + 1) : 2 · 10 🙃' },
        { tag: 'Единицы', text: 'Вышло $12\\,000$ тысяч. Сколько это миллионов?', options: ['$12$', '$120$', '$1{,}2$', '$12\\,000$'], answer: '$12$', hint: '1000 тысяч — это 1 миллион 🙃' },
        { tag: 'Жиза', text: 'Банк прислал условие на полстраницы. Твой ход?', options: ['Рисую три столбца', 'Плачу в подушку', 'Закрываю тетрадь', 'Звоню банку и ругаюсь'], answer: 'Рисую три столбца', hint: 'Три столбца решают всё 🙃' },
        dessert('Как теперь называть тебя?', ['Повелитель таблиц', 'Гроза процентов', 'Кредитный самурай', 'Диагональный гений']),
    ],
}
