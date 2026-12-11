'use client'

// Юнит «Проценты» → урок «Кредиты, банки, проценты» (SCENEWALK, ЕГЭ №10, №11, №13).
// Мало текста, всё картинками: товар → скидка/наценка → новая цена (percentArt.tsx).
// Главная мысль: скидка 30% — умножаем на 70 сотых, наценка 30% — на 130 сотых.
// Потом проверяем с разных сторон и коротко: подвох «+20% и −20%», вклад, кредит, обратные задачи.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { clipPart } from '@/components/meme-clip'
import { Chain, HitGame, MultGame, PriceDemo, PriceRow, QuizGame, type ChainStep, type ItemName, type QuizRound, type Tag } from './percentArt'
import { dessert } from './logHelpers'
import type { SceneLesson, SceneTrial } from './types'

const sale = (p: number): Tag => ({ kind: 'sale', text: `−${p}%` })
const markup = (p: number): Tag => ({ kind: 'markup', text: `+${p}%` })
const mult = (k: string): Tag => ({ kind: 'mult', text: `· ${k}` })
const ASK_TAG: Tag = { kind: 'ask', text: '?' }
const quiz = (label: string, rounds: QuizRound[]): Part =>
    ({ t: 'custom', label, render: (done) => <QuizGame rounds={rounds} onDone={done} /> })
const demo = (item: ItemName, price: string, p: number, result: string): Part =>
    ({ t: 'custom', render: (done) => <PriceDemo item={item} price={price} p={p} result={result} onDone={done} /> })
const chain = (item: ItemName, start: string, steps: ChainStep[]): Part =>
    ({ t: 'custom', render: (done) => <Chain item={item} start={start} steps={steps} onDone={done} /> })
// ===== Сцены =====
const SCENES: Scene[] = [
    {
        title: 'Скидка', next: 'Шарю в скидках', parts: [
            demo('sneaker', '5000', -30, '3500'),
            { t: 'pause', ms: 600 },
            { t: 'custom', label: 'Бей скидкой', render: (done) => <HitGame changes={[-20, -10, -35]} onDone={done} /> },
            clipPart('gosling-hand'),
        ],
    },
    {
        title: 'На что умножаем?', next: 'Скидки щёлкаю', parts: [
            {
                t: 'custom', label: 'На что умножаем?', render: (done) => <MultGame onDone={done} rounds={[
                    { item: 'bag', price: '3000', p: 20, k: '0,8', wrong: ['0,2', '1,2'], result: '2400' },
                    { item: 'phones', price: '4000', p: 40, k: '0,6', wrong: ['0,4', '1,4'], result: '2400' },
                    { item: 'phone', price: '20 000', p: 25, k: '0,75', wrong: ['0,25', '1,25'], result: '15 000' },
                ]} />,
            },
        ],
    },
    {
        title: 'Какая скидка?', next: 'Скидку вижу насквозь', parts: [
            quiz('Какая скидка?', [
                { item: 'shirt', price: '1000', tag: mult('0,6'), result: '600', ask: 'Какая была скидка?', options: ['40%', '60%', '6%'], hint: 'Осталось 60 из 100' },
                { item: 'glove', price: '2000', tag: mult('0,75'), result: '1500', ask: 'Какая была скидка?', options: ['25%', '75%', '7,5%'], hint: 'Осталось 75 из 100' },
                { item: 'phones', price: '3000', tag: mult('0,9'), result: '2700', ask: 'Какая была скидка?', options: ['10%', '90%', '9%'], hint: '0,9 это 90 из 100' },
                { item: 'sneaker', price: '5000', tag: sale(100), ask: 'Что делаем?', options: ['Умножаем на 0', 'Умножаем на 100', 'Делим на 0', 'Прячемся под прилавок'], hint: 'Скидка 100%: не остаётся ничего' },
            ]),
        ],
    },
    {
        title: 'Наценка', next: 'Шарю в наценках', parts: [
            { t: 'say', text: 'А если наценка?' },
            { t: 'pause', ms: 600 },
            demo('sneaker', '5000', 30, '6500'),
            { t: 'pause', ms: 600 },
            { t: 'custom', label: 'Бей наценкой', render: (done) => <HitGame changes={[20, 10, 35]} onDone={done} /> },
            clipPart('gosling-hand'),
        ],
    },
    {
        title: 'Тренируем наценку', next: 'Наценки тоже мои', parts: [
            {
                t: 'custom', label: 'На что умножаем?', render: (done) => <MultGame onDone={done} rounds={[
                    { item: 'bag', price: '3000', up: true, p: 20, k: '1,2', wrong: ['0,2', '0,8'], result: '3600' },
                    { item: 'glove', price: '800', up: true, p: 7, k: '1,07', wrong: ['1,7', '0,93'], result: '856' },
                    { item: 'phones', price: '4000', up: true, p: 100, k: '2', wrong: ['1,1', '100'], result: '8000' },
                ]} />,
            },
        ],
    },
    {
        title: 'Скидка или наценка?', next: 'Различаю с закрытыми глазами', parts: [
            quiz('Что это было?', [
                { item: 'shirt', price: '1000', tag: mult('1,4'), result: '1400', ask: 'Что это было?', options: ['Наценка 40%', 'Скидка 40%', 'Наценка 14%'], hint: 'Больше 1: подорожало' },
                { item: 'phone', price: '10 000', tag: mult('0,8'), result: '8000', ask: 'Что это было?', options: ['Скидка 20%', 'Наценка 80%', 'Скидка 80%'], hint: 'Меньше 1: подешевело' },
                { item: 'glove', price: '800', tag: mult('1'), result: '800', ask: 'Что это было?', options: ['Ничего не поменялось', 'Скидка 100%', 'Наценка 100%', 'Распродажа века'], hint: 'Цена до и после одна и та же' },
                { item: 'sneaker', price: '2000', tag: mult('1,05'), result: '2100', ask: 'Что это было?', options: ['Наценка 5%', 'Наценка 50%', 'Скидка 5%'], hint: '1,05 это 105 из 100' },
                { item: 'bag', price: '3000', tag: mult('0,5'), result: '1500', ask: 'Что это было?', options: ['Скидка 50%', 'Скидка 5%', 'Наценка 50%'], hint: '0,5 это половина' },
                { item: 'phones', price: '4000', tag: mult('0'), result: '0', ask: 'Что это было?', options: ['Скидка 100%', 'Наценка 0%', 'Скидка 0%', 'Касса сломалась от щедрости'], hint: 'Платить не надо совсем' },
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Скидка 30% → $\\cdot\\,0{,}7$', 'Наценка 30% → $\\cdot\\,1{,}3$'] },
        ],
    },
]

// Второй урок: подвох, вклад, кредит и обратные задачи
const SCENES_CREDIT: Scene[] = [
    {
        title: 'Подвох', next: 'Меня не проведёшь', parts: [
            { t: 'say', text: 'Сначала +20%, потом −20%' },
            {
                t: 'choice', rounds: [
                    { prompt: 'Цена вернётся?', options: ['Станет меньше', 'Да, та же', 'Станет больше', 'Станет бесплатной'], correct: 'Станет меньше', hint: '20% берут уже от новой цены' },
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
            quiz('Сколько было?', [
                { item: 'phones', tag: markup(25), result: '5000', ask: 'Как узнать старую?', options: ['5000 : 1,25', '5000 · 1,25', '5000 : 25'], hint: 'Назад идём делением' },
                { item: 'phones', tag: markup(25), result: '5000', ask: 'Сколько стоили?', options: ['4000', '3750', '6250'], hint: '5000 : 1,25', was: '4000' },
            ]),
            { t: 'remember', title: 'ЛАЙФХАК', lines: ['$4000 \\cdot 1{,}25 = 5000$', '$5000 : 1{,}25 = 4000$', 'Вперёд умножаем, назад делим'] },
        ],
    },
    {
        title: 'На сколько процентов?', next: '¡Vamos!', parts: [
            quiz('На сколько процентов?', [
                { item: 'shirt', price: '800', tag: ASK_TAG, result: '1000', ask: '1000 : 800 = ?', options: ['1,25', '1,2', '0,8'], hint: 'Новую делим на старую' },
                { item: 'shirt', price: '800', tag: mult('1,25'), result: '1000', ask: 'Это наценка…', options: ['25%', '20%', '125%'], hint: '125 из 100, лишних сколько?' },
            ]),
        ],
    },
]

const T = (tag: string, text: string, options: string[], hint: string, figure?: React.ReactNode): SceneTrial =>
    ({ tag, text, options, answer: options[0], hint, figure })
const fig = (item: ItemName, price: string | undefined, tag: Tag) => <PriceRow item={item} price={price} tag={tag} short />

export const PERCENT_BANK: SceneLesson = {
    question: 'Кредиты, банки, проценты', // ключ урока «Скидки и наценки» (t_challenges.question)
    mascot: 'Деньги любят счёт, амиго!',
    last: 'Я король распродаж!',
    scenes: SCENES,
    trials: [
        T('ЕГЭ №11', 'Новая цена?', ['1380', '1215', '1020'], '1200 · 1,15', fig('shirt', '1200', markup(15))),
        T('ЕГЭ №11', 'Новая цена?', ['19 500', '10 500', '29 650'], '30 000 · 0,65', fig('phone', '30 000', sale(35))),
        T('ЕГЭ №11', 'Скидка 5%. На что умножаем?', ['0,95', '0,5', '1,05', '0,05'], '100 − 5 = 95'),
        T('ЕГЭ №11', 'Наценка 60%. На что умножаем?', ['1,6', '0,6', '1,06', '60'], '100 + 60 = 160'),
        T('Шутка', 'Скидка 90%, а денег всё равно нет. Что делаем?', ['Умножаем на 0,1', 'Плачем в примерочной', 'Продаём кота', 'Звоним банкиру-гусю'], 'Сначала посчитаем'),
        T('Шутка', 'На ценнике «скидка», а цена · 1,3. Что это?', ['Наценка в костюме скидки', 'Подарок судьбы', 'Чёрная пятница котов', 'Всё честно, берём два'], 'Больше 1: подорожало'),
        dessert('Какую скидку берём на лень?', ['Все 100%, лень отменяется', 'Умножаю её на 0', '50%, половина уже побеждена', 'Лучше наценку на мотивацию']),
    ],
}

export const PERCENT_CREDIT: SceneLesson = {
    question: 'Вклады и кредиты',
    mascot: 'Банк не проведёт, амиго!',
    last: 'Я финансовый гений!',
    scenes: SCENES_CREDIT,
    trials: [
        T('ЕГЭ №11', '+10%, потом −10%. Что с ценой?', ['меньше на 1%', 'не изменилась', 'больше на 1%', 'меньше на 10%'], '1,1 · 0,9'),
        T('ЕГЭ №11', 'Стало 900 ₽. Было?', ['750', '720', '1080'], '900 : 1,2', fig('bag', undefined, markup(20))),
        T('ЕГЭ №13', 'Вклад 20 000 ₽, +10% в год. Что через 2 года?', ['24 200', '24 000', '22 000'], '20 000 · 1,1 · 1,1'),
        T('ЕГЭ №13', 'Кредит 200 000 ₽ под 10%. Через год вернули 100 000. Долг?', ['120 000', '100 000', '110 000'], '200 000 · 1,1 − 100 000'),
        T('ЕГЭ №10', '+20%, потом ещё +50%. Во сколько раз выросло?', ['в 1,8 раза', 'в 1,7 раза', 'в 1,1 раза', 'в 70 раз'], '1,2 · 1,5'),
        T('Шутка', 'Банк обещает +1000% за ночь. Твой ход?', ['Бежим от такого банка', 'Несём все стикеры', 'Берём кредит на радостях', 'Спим и ждём миллионы'], 'Так не бывает'),
        dessert('Куда растёт твой балл ЕГЭ?', ['По сложным процентам вверх', 'Умножается на 1,3 каждую неделю', 'Только наценки, никаких скидок', 'Прямиком в вуз мечты']),
    ],
}
