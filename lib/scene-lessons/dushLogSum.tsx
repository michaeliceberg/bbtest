// «Душная теория»: почему логарифмы складываются, вычитаются и выносят степень.
// Необязательный урок для тех, кто хочет понять, почему так работает. Без абстрактных x, y: только конкретные числа.
// Идея: log₂ 8 = 3 — это «три двойки», перемножаем 8 · 4 — двойки склеиваются, их количество складывается.
import { useState } from 'react'
import { motion } from 'framer-motion'
import type { SceneLesson } from './types'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const A = GGEGE_PALETTE.teal.button       // первая группа двоек
const B = GGEGE_PALETTE.raspberry.button  // вторая группа двоек
const GAP = 40

const Fig = ({ tex }: { tex: string }) => (
    <div className="w-full text-center text-3xl md:text-4xl font-black text-[#F2F7FB] py-1"><MathText>{`$${tex}$`}</MathText></div>
)

const Chip = ({ c, dim }: { c: string; dim?: boolean }) => (
    <motion.div animate={{ opacity: dim ? 0.15 : 1 }} transition={{ duration: 0.5 }}
        className="w-9 h-9 rounded-full flex items-center justify-center font-black text-lg text-[#10181C]" style={{ backgroundColor: c }}>2</motion.div>
)
const Group = ({ n, c, dimFrom = n }: { n: number; c: string; dimFrom?: number }) => (
    <div className="flex items-center gap-1.5">{Array.from({ length: n }, (_, i) => <Chip key={i} c={c} dim={i >= dimFrom} />)}</div>
)

const DemoButton = ({ label, onClick, hidden }: { label: string; onClick: () => void; hidden: boolean }) => (
    <button type="button" onClick={onClick} disabled={hidden}
        className={'h-[52px] px-6 rounded-xl border-2 border-b-4 active:border-b-0 border-[#7BA83A] bg-[#A1D151] text-[#151F24] font-black text-lg transition-opacity duration-300 ' + (hidden ? 'opacity-0 pointer-events-none' : 'opacity-100')}>
        {label}
    </button>
)

// 8 · 4: три двойки и ещё две склеиваются в пять
const MergeDemo = ({ done }: { done: () => void }) => {
    const [merged, setMerged] = useState(false)
    const [sum, setSum] = useState(false)
    const go = () => { setMerged(true); setTimeout(() => setSum(true), 900); setTimeout(done, 2300) }
    return (
        <div className="w-full flex flex-col items-center gap-3 py-2">
            <div className="flex items-center">
                <Group n={3} c={A} />
                <motion.div style={{ marginLeft: GAP }} animate={{ x: merged ? -GAP + 6 : 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
                    <Group n={2} c={B} />
                </motion.div>
            </div>
            <div className="flex items-center gap-2 h-9 text-lg font-black text-[#F2F7FB]">
                {!merged && <span><span style={{ color: A }}>3</span> двойки и <span style={{ color: B }}>2</span> двойки</span>}
                {merged && !sum && <span>Двойки рядом</span>}
                {sum && <motion.span initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}>
                    <span style={{ color: A }}>3</span> + <span style={{ color: B }}>2</span> = 5 двоек
                </motion.span>}
            </div>
            <DemoButton label="Перемножить 8 и 4" onClick={go} hidden={merged} />
        </div>
    )
}

// 32 : 8 — три двойки сверху и три снизу сокращаются, остаются две
const CancelDemo = ({ done }: { done: () => void }) => {
    const [cut, setCut] = useState(false)
    const go = () => { setCut(true); setTimeout(done, 2000) }
    return (
        <div className="w-full flex flex-col items-center gap-2 py-2">
            <div className="flex items-center"><Group n={5} c={A} dimFrom={cut ? 3 : 5} /></div>
            <div className="h-[3px] w-56 rounded bg-[#F2F7FB]" />
            <div className="flex items-center"><Group n={3} c={B} dimFrom={cut ? 0 : 3} /></div>
            <div className="h-9 flex items-center text-lg font-black text-[#F2F7FB]">
                {cut ? <motion.span initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}>
                    <span style={{ color: A }}>5</span> − <span style={{ color: B }}>3</span> = 2 двойки
                </motion.span> : <span>Сверху 5, снизу 3</span>}
            </div>
            <DemoButton label="Сократить одинаковые" onClick={go} hidden={cut} />
        </div>
    )
}

export const DUSH_LOG_SUM: SceneLesson = {
    question: 'Душная теория: почему логарифмы так работают',
    mascot: 'Душная теория',
    last: 'Задушил',
    dush: true,
    scenes: [
        {
            title: 'Логарифм — это степень', next: 'Логарифм это степень, понял', parts: [
                { t: 'say', text: 'Тут без формул с буквами: только числа' },
                { t: 'pause', ms: 600 },
                { t: 'say', text: 'Логарифм — это просто степень' },
                { t: 'card', title: 'ДВА СПОСОБА ЗАПИСАТЬ', tex: '\\log_2 8 = 3 \\iff 2^3 = 8' },
                { t: 'pause', ms: 700 },
                { t: 'say', text: '8 — это три двойки, перемноженные друг на друга' },
                { t: 'calc', tex: '8 = 2 \\cdot 2 \\cdot 2 = 2^3' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\log_2 4 = \\ ?$', options: ['$2$', '$4$', '$8$'], correct: '$2$', hint: 'Сколько двоек в четвёрке? 2 · 2 = 4', ok: '$\\log_2 4 = 2$' },
                    ],
                },
                { t: 'ack', label: 'Логарифм это степень, понял' },
            ],
        },
        {
            title: 'Подозрительное совпадение', next: 'Не совпадение, хочу понять', parts: [
                { t: 'fig', node: <Fig tex="\log_2 8 + \log_2 4" /> },
                { t: 'say', text: 'Считаем в лоб: три и два' },
                { t: 'calc', tex: '\\log_2 8 + \\log_2 4 = 3 + 2 = 5' },
                { t: 'pause', ms: 800 },
                { t: 'say', text: 'А теперь сначала перемножим числа' },
                { t: 'calc', tex: '8 \\cdot 4 = 32' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\log_2 32 = \\ ?$', options: ['$5$', '$16$', '$32$'], correct: '$5$', hint: '2 · 2 · 2 · 2 · 2 = 32. Пять двоек', ok: '$\\log_2 32 = 5$' },
                    ],
                },
                { t: 'pause', ms: 600 },
                { t: 'say', text: 'Опять пять. Это совпадение?' },
                { t: 'pause', ms: 900 },
                { t: 'say', text: 'Спойлер: нет' },
                { t: 'ack', label: 'Не совпадение, хочу понять' },
            ],
        },
        {
            title: 'Считаем двойки', next: 'Двойки просто складываются', parts: [
                { t: 'say', text: '8 — это три двойки' },
                { t: 'fig', node: <Fig tex={`8 = \\textcolor{${A}}{2 \\cdot 2 \\cdot 2}`} /> },
                { t: 'pause', ms: 700 },
                { t: 'say', text: '4 — это две двойки' },
                {
                    t: 'fig', node: <div className="w-full flex flex-col"><Fig tex={`8 = \\textcolor{${A}}{2 \\cdot 2 \\cdot 2}`} /><Fig tex={`4 = \\textcolor{${B}}{2 \\cdot 2}`} /></div>,
                },
                { t: 'pause', ms: 700 },
                { t: 'custom', label: 'Склеим двойки', render: (done) => <MergeDemo done={done} /> },
                { t: 'calc', tex: '8 \\cdot 4 = 2^3 \\cdot 2^2 = 2^5' },
                { t: 'pause', ms: 900 },
                {
                    t: 'choice', rounds: [
                        { prompt: '$2^4 \\cdot 2^3 = 2^{?}$', options: ['$7$', '$12$', '$1$'], correct: '$7$', hint: 'Четыре двойки да ещё три: считаем все вместе', ok: '$2^4 \\cdot 2^3 = 2^7$' },
                    ],
                },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['Умножаем степени: двойки считаем вместе', 'Значит, показатели складываются'] },
            ],
        },
        {
            title: 'Вот почему', next: 'Плюс снаружи, умножение внутри', parts: [
                { t: 'say', text: 'Теперь вернёмся к логарифмам' },
                { t: 'calc', tex: '\\log_2 (8 \\cdot 4) = \\log_2 2^5 = 5' },
                { t: 'pause', ms: 900 },
                { t: 'say', text: 'А пять — это три плюс два' },
                { t: 'calc', tex: '\\log_2 8 + \\log_2 4 = 3 + 2 = 5' },
                { t: 'pause', ms: 1000 },
                {
                    t: 'remember', title: 'ЗАПОМНИ', lines: [
                        'Числа перемножили, и двойки склеились',
                        'Логарифм считает двойки, поэтому они складываются',
                    ],
                },
                { t: 'pause', ms: 700 },
                { t: 'say', text: 'Вот почему внутри умножение, а снаружи плюс' },
                { t: 'ack', label: 'Логарифм считает двойки' },
            ],
        },
        {
            title: 'А если вычитать', next: 'Деление сокращает двойки', parts: [
                { t: 'fig', node: <Fig tex="\log_2 32 - \log_2 8" /> },
                { t: 'say', text: '32 — пять двоек, 8 — три двойки' },
                { t: 'calc', tex: '\\dfrac{32}{8} = \\dfrac{2^5}{2^3}' },
                { t: 'custom', label: 'Сократим двойки', render: (done) => <CancelDemo done={done} /> },
                { t: 'calc', tex: '\\log_2 \\dfrac{32}{8} = \\log_2 2^2 = 2 = 5 - 3' },
                { t: 'pause', ms: 900 },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['Делим числа: двойки сокращаются', 'Поэтому логарифмы вычитаются'] },
            ],
        },
        {
            title: 'Степень выпрыгивает', next: 'Степень выпрыгивает вперёд', parts: [
                { t: 'fig', node: <Fig tex="\log_2 8^2" /> },
                { t: 'say', text: '8 в квадрате — это две восьмёрки' },
                { t: 'calc', tex: '8^2 = 8 \\cdot 8 = 2^3 \\cdot 2^3 = 2^6' },
                { t: 'pause', ms: 800 },
                { t: 'say', text: 'Три двойки, и ещё раз три двойки' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$\\log_2 8^2 = \\ ?$', options: ['$6$', '$5$', '$16$'], correct: '$6$', hint: 'Две группы по три двойки: 2 · 3', ok: '$\\log_2 8^2 = 2 \\cdot 3 = 6$' },
                    ],
                },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['$\\log_2 8^2 = 2 \\cdot \\log_2 8$', 'Сколько раз взяли число, столько раз повторили его двойки'] },
            ],
        },
        {
            title: 'Почему разные нельзя', next: 'Разные числа не склеить', parts: [
                { t: 'fig', node: <Fig tex="\log_2 3 + \log_5 7" /> },
                { t: 'say', text: 'Двойки с двойками склеиваются' },
                { t: 'pause', ms: 600 },
                { t: 'say', text: 'А двойки с пятёрками?' },
                { t: 'calc', tex: '2^3 \\cdot 5^2 = 8 \\cdot 25 = 200' },
                { t: 'pause', ms: 700 },
                {
                    t: 'choice', rounds: [
                        { prompt: '200 — это степень двойки?', options: ['Нет', 'Да'], correct: 'Нет', hint: '$2^7 = 128$, а $2^8 = 256$: двести посередине', ok: 'Между 128 и 256 степени двойки нет' },
                    ],
                },
                { t: 'say', text: 'И степенью пятёрки он тоже не стал' },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['Склеить можно только одинаковые основания', 'Разные числа в одну степень не соберёшь'] },
            ],
        },
    ],
    trials: [
        { tag: 'Двойки', text: 'Перемножили 2⁴ · 2². Сколько всего двоек?', options: ['6', '8', '16', '2'], answer: '6', hint: 'Четыре двойки да ещё две: считаем все вместе' },
        { tag: 'Тройки', text: 'log₃ 9 + log₃ 27 = ?', options: ['5', '243', '6', '3'], answer: '5', hint: '9 — две тройки, 27 — три тройки: 2 + 3' },
        {
            tag: 'Душно', text: 'В комнате душно, а душнила спрашивает: 8 · 4 — сколько это двоек подряд?',
            options: ['Пять: три и ещё две', 'Включите кондиционер', 'Откройте окно', 'Я вышел на балкон'], answer: 'Пять: три и ещё две',
            hint: '8 — три двойки, 4 — две двойки',
        },
        { tag: 'Разность', text: 'log₂ 32 − log₂ 8 = ?', options: ['2', '4', '24', '5'], answer: '2', hint: 'Пять двоек минус три двойки' },
        { tag: 'Степень', text: 'log₂ 8² = ?', options: ['6', '5', '16', '9'], answer: '6', hint: 'Две восьмёрки, в каждой по три двойки: 2 · 3' },
        {
            tag: 'Ещё душнее', text: 'Кондиционер сломался, а душнила не унимается: log₃ 3 + log₃ 9 = ?',
            options: ['3', 'Купить вентилятор', 'Выйти из комнаты', 'Открыть форточку'], answer: '3',
            hint: 'Одна тройка да ещё две: 1 + 2',
        },
        {
            tag: 'Подвох', text: 'Душнила клянётся, что log₂ 3 + log₅ 7 можно склеить. Верим?',
            options: ['Нет, основания разные', 'Да, он же душнила', 'Да, он говорит слишком уверенно', 'Сначала проветрим'], answer: 'Нет, основания разные',
            hint: 'Двойки с пятёрками не склеиваются, душнила тут ни при чём',
        },
        {
            tag: 'Десерт', text: 'Окно открыто, кондиционер включён. Как ощущения?',
            options: ['Задушил, но по делу', 'Докажу это даже бабушке', 'Дышу логарифмами', 'Теперь душню сам'], answer: 'Задушил, но по делу', hint: '', allCorrect: true,
        },
    ],
}
