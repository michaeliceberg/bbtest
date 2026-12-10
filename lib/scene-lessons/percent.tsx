'use client'

// Юнит «Проценты» → урок «Кредиты, банки, проценты» (SCENEWALK, ЕГЭ №10, №11, №13).
// Мало текста, всё картинками: товар → скидка/наценка → новая цена (percentArt.tsx).
// Главная мысль: скидка 30% — умножаем на 70 сотых, наценка 30% — на 130 сотых.
// Потом проверяем с разных сторон и коротко: подвох «+20% и −20%», вклад, кредит, обратные задачи.

import type { ChoiceRound, Part, Scene } from '@/components/geometry/scene-engine'
import { clipPart } from '@/components/meme-clip'
import { Chain, PriceDemo, PriceRow, type ChainStep, type ItemName, type Tag } from './percentArt'
import { dessert } from './logHelpers'
import type { SceneLesson, SceneTrial } from './types'

const sale = (p: number): Tag => ({ kind: 'sale', text: `−${p}%` })
const markup = (p: number): Tag => ({ kind: 'markup', text: `+${p}%` })
const mult = (k: string): Tag => ({ kind: 'mult', text: `· ${k}` })
const ASK_TAG: Tag = { kind: 'ask', text: '?' }
const frac = (n: number) => `$\\dfrac{${n}}{100}$`

const Q = ({ text }: { text: string }) => <div className="text-xl md:text-2xl font-black text-[#F2F7FB]">{text}</div>
// Раунд с картинкой: после верного ответа пропуск «?» в ряду заполняется.
const row = (item: ItemName, price: string | undefined, tag: Tag, ask: string, result?: string) => {
    const view = (done: boolean) => (
        <div className="flex flex-col gap-3">
            <PriceRow item={item} price={price} tag={tag} result={done ? result : undefined} />
            <Q text={ask} />
        </div>
    )
    return view
}
// Обратные вопросы: новая цена видна сразу, а старая («was») открывается после верного ответа.
const back = (item: ItemName, tag: Tag, ask: string, now: string, was?: string) => {
    const view = (done: boolean) => (
        <div className="flex flex-col gap-3">
            <PriceRow item={item} price={done ? was : undefined} tag={tag} result={now} />
            <Q text={ask} />
        </div>
    )
    return view
}
const known = (item: ItemName, price: string, tag: Tag, ask: string, now: string) => {
    const view = () => (
        <div className="flex flex-col gap-3">
            <PriceRow item={item} price={price} tag={tag} result={now} />
            <Q text={ask} />
        </div>
    )
    return view
}
const round = (view: ChoiceRound['view'], options: string[], hint: string, prompt: string): ChoiceRound =>
    ({ view, prompt, options, correct: options[0], hint })

const demo = (item: ItemName, price: string, p: number, result: string): Part =>
    ({ t: 'custom', render: (done) => <PriceDemo item={item} price={price} p={p} result={result} onDone={done} /> })
const chain = (item: ItemName, start: string, steps: ChainStep[]): Part =>
    ({ t: 'custom', render: (done) => <Chain item={item} start={start} steps={steps} onDone={done} /> })
const picture = (item: ItemName, price: string, tag: Tag): Part =>
    ({ t: 'fig', node: <div className="w-full"><PriceRow item={item} price={price} tag={tag} /></div> })

// ===== Сцены =====
const SCENES: Scene[] = [
    {
        title: 'Скидка', next: 'Скидка — отнимаем от 100', parts: [
            demo('sneaker', '5000', -30, '3500'),
            { t: 'ack', label: 'Понял, осталось 70%' },
            { t: 'calc', tex: '\\dfrac{70}{100} = 0{,}7' },
            { t: 'ack', label: '70 сотых — это 0,7' },
            clipPart('gosling-hand'),
        ],
    },
    {
        title: 'На что умножаем?', next: 'Скидки щёлкаю', parts: [
            {
                t: 'choice', rounds: [
                    round(row('bag', '3000', sale(20), 'На что умножаем?', '2400'), [frac(80), frac(20), frac(120)], '100 − 20 = ?', 'Скидка 20%'),
                    round(row('phones', '4000', sale(40), 'На что умножаем?', '2400'), [frac(60), frac(40), frac(140)], '100 − 40 = ?', 'Скидка 40%'),
                    round(row('phone', '20 000', sale(25), 'На что умножаем?', '15 000'), ['$0{,}75$', '$0{,}25$', '$1{,}25$'], '100 − 25 = ?', 'Скидка 25%'),
                ],
            },
        ],
    },
    {
        title: 'Собери пример', next: 'Сам посчитал', parts: [
            picture('glove', '800', sale(10)),
            {
                t: 'build', prompt: 'Собери пример', hint: 'Сначала 100 − 10',
                tpl: ['$800 \\cdot$', { frac: [[{ s: 0 }], [{ s: 1 }]] }, '$=$', { s: 2 }],
                chips: ['720', '10', '90', '110', '100', '80'], slots: ['90', '100', '720'],
            },
            // пропуск в картинке заполняется после сборки
            { t: 'fig', node: <div className="w-full"><PriceRow item="glove" price="800" tag={sale(10)} result="720" /></div> },
        ],
    },
    {
        title: 'Какая скидка?', next: 'Читаю наоборот', parts: [
            {
                t: 'choice', rounds: [
                    round(row('shirt', '1000', mult('0,6'), 'Какая это скидка?', '600'), ['40%', '60%', '6%'], 'Осталось 60 из 100', 'Умножили на 0,6'),
                    round(row('bag', '2000', mult('0,75'), 'Какая это скидка?', '1500'), ['25%', '75%', '7,5%'], 'Осталось 75 из 100', 'Умножили на 0,75'),
                    round(row('phones', '3000', mult('0,9'), 'Какая это скидка?', '2700'), ['10%', '90%', '9%'], '0,9 это 90 из 100', 'Умножили на 0,9'),
                    round(row('sneaker', '5000', sale(100), 'Что делаем?', '0'), ['Умножаем на 0', 'Плачем от счастья', 'Прячемся под прилавок'], 'Сначала математика, потом эмоции', 'Скидка 100%'),
                ],
            },
        ],
    },
    {
        title: 'Наценка', next: 'Наценка — прибавляем к 100', parts: [
            { t: 'say', text: 'А если дороже?' },
            { t: 'pause', ms: 600 },
            demo('sneaker', '5000', 30, '6500'),
            { t: 'ack', label: 'Понял, стало 130%' },
            { t: 'calc', tex: '\\dfrac{130}{100} = 1{,}3' },
            { t: 'ack', label: '130 сотых — это 1,3' },
        ],
    },
    {
        title: 'Тренируем наценку', next: 'Наценки тоже мои', parts: [
            {
                t: 'choice', rounds: [
                    round(row('bag', '3000', markup(20), 'На что умножаем?', '3600'), ['$1{,}2$', '$0{,}2$', '$0{,}8$'], '100 + 20 = ?', 'Наценка 20%'),
                    round(row('glove', '800', markup(7), 'На что умножаем?', '856'), ['$1{,}07$', '$1{,}7$', '$0{,}93$'], '7 сотых это 0,07', 'Наценка 7%'),
                    round(row('phones', '4000', markup(100), 'На что умножаем?', '8000'), ['$2$', '$1{,}1$', '$100$'], '100 + 100 = 200', 'Наценка 100%'),
                ],
            },
            {
                t: 'build', prompt: 'Футболка 900 ₽, наценка 10%', hint: 'Сначала 100 + 10',
                tpl: ['$900 \\cdot$', { frac: [[{ s: 0 }], [{ s: 1 }]] }, '$=$', { s: 2 }],
                chips: ['100', '90', '990', '110', '810', '10'], slots: ['110', '100', '990'],
            },
        ],
    },
    {
        title: 'Скидка или наценка?', next: 'Различаю с закрытыми глазами', parts: [
            {
                t: 'choice', rounds: [
                    round(row('shirt', '1000', mult('1,4'), 'Что это было?', '1400'), ['Наценка 40%', 'Скидка 40%', 'Наценка 14%'], 'Больше 1 — подорожало', 'Умножили на 1,4'),
                    round(row('phone', '10 000', mult('0,8'), 'Что это было?', '8000'), ['Скидка 20%', 'Наценка 80%', 'Скидка 80%'], 'Меньше 1 — подешевело', 'Умножили на 0,8'),
                    round(row('sneaker', '2000', mult('1,05'), 'Что это было?', '2100'), ['Наценка 5%', 'Наценка 50%', 'Скидка 5%'], '1,05 это 105 из 100', 'Умножили на 1,05'),
                ],
            },
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Скидка 30% → $\\cdot\\,0{,}7$', 'Наценка 30% → $\\cdot\\,1{,}3$'] },
        ],
    },
    {
        title: 'Подвох', next: 'Меня не проведёшь', parts: [
            { t: 'say', text: 'Сначала +20%, потом −20%' },
            {
                t: 'choice', rounds: [
                    { prompt: 'Цена вернётся?', options: ['Станет меньше', 'Да, та же', 'Станет больше'], correct: 'Станет меньше', hint: '20% берут уже от новой цены' },
                ],
            },
            chain('shirt', '1000', [
                { button: 'Поднять на 20%', op: '· 1,2', value: '1200' },
                { button: 'А теперь скидка 20%', op: '· 0,8', value: '960' },
            ]),
            { t: 'ack', label: '960, а не 1000!' },
        ],
    },
    {
        title: 'Вклад', next: 'Я почти банкир', parts: [
            { t: 'say', text: 'Вклад: +10% каждый год' },
            chain('bag', '10 000', [
                { button: 'Прошёл год', op: '· 1,1', value: '11 000' },
                { button: 'Ещё год', op: '· 1,1', value: '12 100' },
            ]),
            { t: 'say', text: 'Проценты капают на проценты' },
            { t: 'choice', rounds: [{ prompt: 'А ещё через год?', options: ['13 310', '13 100', '13 200'], correct: '13 310', hint: '12 100 · 1,1' }] },
        ],
    },
    {
        title: 'Кредит', next: 'Кредит не страшен', parts: [
            { t: 'say', text: 'Кредит: долг растёт на 20%' },
            chain('phone', '100 000', [
                { button: 'Прошёл год', op: '· 1,2', value: '120 000' },
                { button: 'Вернуть 50 000', op: '− 50 000', value: '70 000' },
            ]),
            { t: 'choice', rounds: [{ prompt: 'Ещё год прошёл. Долг?', options: ['84 000', '90 000', '72 000'], correct: '84 000', hint: '70 000 · 1,2' }] },
        ],
    },
    {
        title: 'Сколько было?', next: 'Назад — делим', parts: [
            {
                t: 'choice', rounds: [
                    round(back('phones', markup(25), 'Как узнать старую?', '5000'), ['$5000 : 1{,}25$', '$5000 \\cdot 1{,}25$', '$5000 : 25$'], 'Назад идём делением', 'Было неизвестно'),
                    round(back('phones', markup(25), 'Сколько стоили?', '5000', '4000'), ['4000', '3750', '6250'], '5000 : 1,25', 'Было неизвестно'),
                ],
            },
            { t: 'remember', title: 'ЛАЙФХАК', lines: ['$4000 \\cdot 1{,}25 = 5000$', '$5000 : 1{,}25 = 4000$', 'Вперёд умножаем, назад делим'] },
        ],
    },
    {
        title: 'На сколько процентов?', next: '¡Vamos!', parts: [
            {
                t: 'choice', rounds: [
                    round(known('shirt', '800', ASK_TAG, '1000 : 800 = ?', '1000'), ['$1{,}25$', '$1{,}2$', '$0{,}8$'], 'Новую делим на старую', 'Было 800, стало 1000'),
                    round(known('shirt', '800', mult('1,25'), 'Это наценка…', '1000'), ['25%', '20%', '125%'], '125 из 100, лишних сколько?', 'Умножили на 1,25'),
                ],
            },
        ],
    },
]

const T = (tag: string, text: string, options: string[], hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ tag, text, options, answer: options[0], hint, figure })
const fig = (item: ItemName, price: string | undefined, tag: Tag) => <PriceRow item={item} price={price} tag={tag} short />

export const PERCENT_BANK: SceneLesson = {
    question: 'Кредиты, банки, проценты',
    mascot: 'Деньги любят счёт, амиго!',
    last: 'Я финансовый гений!',
    scenes: SCENES,
    trials: [
        T('ЕГЭ №11', 'Новая цена?', ['1380', '1215', '1020'], '1200 · 1,15', fig('shirt', '1200', markup(15))),
        T('ЕГЭ №11', 'Новая цена?', ['19 500', '10 500', '29 650'], '30 000 · 0,65', fig('phone', '30 000', sale(35))),
        T('ЕГЭ №11', '+10%, потом −10%. Что с ценой?', ['меньше на 1%', 'не изменилась', 'больше на 1%'], '1,1 · 0,9'),
        T('ЕГЭ №11', 'Стало 900 ₽. Было?', ['750', '720', '1080'], '900 : 1,2', fig('bag', undefined, markup(20))),
        T('Шутка', 'Скидка 90%, а денег всё равно нет. Что делаем?', ['Умножаем на 0,1', 'Плачем в примерочной', 'Продаём кота', 'Звоним банкиру-гусю'], 'Сначала посчитаем'),
        T('ЕГЭ №13', 'Вклад 20 000 ₽, +10% в год. Что через 2 года?', ['24 200', '24 000', '22 000'], '20 000 · 1,1 · 1,1'),
        T('ЕГЭ №13', 'Кредит 200 000 ₽ под 10%. Через год вернули 100 000. Долг?', ['120 000', '100 000', '110 000'], '200 000 · 1,1 − 100 000'),
        T('ЕГЭ №10', '+20%, потом ещё +50%. Во сколько раз выросло?', ['в 1,8 раза', 'в 1,7 раза', 'в 1,1 раза'], '1,2 · 1,5'),
        dessert('Какую скидку берём на лень?', ['Все 100%, лень отменяется', 'Умножаю её на 0', '50%, половина уже побеждена', 'Лучше наценку на мотивацию']),
    ],
}
