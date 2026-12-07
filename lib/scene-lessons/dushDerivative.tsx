// «Душная теория»: почему в производной степень спускается вперёд и уменьшается на 1.
// Необязательный урок для тех, кто хочет понять, почему так работает. Только конкретные числа, без абстрактных x и n.
// Идея: квадрат со стороной 3 подрос на 0,01 — добавились две полоски; куб со стороной 2 — три грани.
// Сколько растущих граней, такая и степень; грань на одно измерение меньше, поэтому в степени минус один.
import { useState } from 'react'
import { motion } from 'framer-motion'
import type { SceneLesson } from './types'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const A = GGEGE_PALETTE.teal.button       // полоски / грани (одна величина — один цвет)
const C = GGEGE_PALETTE.orange.button     // крошечный уголок
const BASE = '#2C3A42'

const Fig = ({ tex }: { tex: string }) => (
    <div className="w-full text-center text-3xl md:text-4xl font-black text-[#F2F7FB] py-1"><MathText>{`$${tex}$`}</MathText></div>
)

const DemoButton = ({ label, onClick, hidden }: { label: string; onClick: () => void; hidden: boolean }) => (
    <button type="button" onClick={onClick} disabled={hidden}
        className={'h-[52px] px-6 rounded-xl border-2 border-b-4 active:border-b-0 border-[#7BA83A] bg-[#A1D151] text-[#151F24] font-black text-lg transition-opacity duration-300 ' + (hidden ? 'opacity-0 pointer-events-none' : 'opacity-100')}>
        {label}
    </button>
)

const Pop = ({ children }: { children: React.ReactNode }) => (
    <motion.div initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }}
        className="text-lg font-black text-[#F2F7FB] text-center">{children}</motion.div>
)

// Квадрат 3 × 3 подрос на 0,01: правая полоска, верхняя полоска, крошечный уголок (на рисунке — для наглядности жирнее)
const SquareDemo = ({ done }: { done: () => void }) => {
    const [stage, setStage] = useState(0)
    const go = () => {
        setStage(1); setTimeout(() => setStage(2), 1200); setTimeout(() => setStage(3), 2400); setTimeout(done, 4200)
    }
    const S = 150, W = 14, X0 = 10, Y0 = 24
    const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 0.5s' })
    return (
        <div className="w-full flex flex-col items-center gap-2 py-2">
            <svg viewBox="0 0 200 200" className="w-[200px] h-[200px]">
                <rect x={X0} y={Y0 + W} width={S} height={S} fill={BASE} rx={2} />
                <text x={X0 + S / 2} y={Y0 + W + S / 2 + 8} textAnchor="middle" fontSize="24" fontWeight="900" fill="#F2F7FB">3 · 3</text>
                <rect x={X0 + S} y={Y0 + W} width={W} height={S} fill={A} style={fade(stage >= 1)} />
                <rect x={X0} y={Y0} width={S} height={W} fill={A} style={fade(stage >= 2)} />
                <rect x={X0 + S} y={Y0} width={W} height={W} fill={C} style={fade(stage >= 3)} />
            </svg>
            <div className="h-14 flex items-center">
                {stage === 0 && <span className="text-lg font-black text-[#F2F7FB]">Сторона 3, растим на 0,01</span>}
                {stage === 1 && <Pop key="s1">Полоска: 3 · 0,01 = 0,03</Pop>}
                {stage === 2 && <Pop key="s2">Ещё полоска: 3 · 0,01 = 0,03</Pop>}
                {stage === 3 && <Pop key="s3"><span style={{ color: C }}>Уголок:</span> 0,01 · 0,01 = 0,0001</Pop>}
            </div>
            <DemoButton label="Подрастить на 0,01" onClick={go} hidden={stage > 0} />
        </div>
    )
}

// Куб со стороной 2 подрос на 0,01: три одинаковые грани 2 · 2 · 0,01
const CubeDemo = ({ done }: { done: () => void }) => {
    const [n, setN] = useState(-1)
    const go = () => {
        setN(0); setTimeout(() => setN(1), 1000); setTimeout(() => setN(2), 2000); setTimeout(() => setN(3), 3000); setTimeout(done, 4600)
    }
    const names = ['вправо', 'вверх', 'вперёд']
    return (
        <div className="w-full flex flex-col items-center gap-3 py-2">
            <div className="flex items-start gap-3">
                {names.map((nm, i) => (
                    <div key={nm} className="flex flex-col items-center gap-1 w-[88px]">
                        <motion.div animate={{ opacity: n > i ? 1 : 0.12, scale: n > i ? 1 : 0.85 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                            className="w-[72px] h-[72px] rounded-lg flex items-center justify-center font-black text-[#10181C] text-sm text-center leading-tight"
                            style={{ backgroundColor: A }}>2 · 2<br />· 0,01</motion.div>
                        <span className="text-sm font-bold text-[#8FA1AB]">{nm}</span>
                    </div>
                ))}
            </div>
            <div className="h-9 flex items-center">
                {n <= 0 && <span className="text-lg font-black text-[#F2F7FB]">Куб растёт с трёх сторон</span>}
                {n >= 1 && n < 3 && <Pop key={`n${n}`}>{n === 1 ? '1 грань: 0,04' : '2 грани: 0,04 + 0,04'}</Pop>}
                {n >= 3 && <Pop key="n3">3 грани: 0,04 + 0,04 + 0,04 = 0,12</Pop>}
            </div>
            <DemoButton label="Подрастить на 0,01" onClick={go} hidden={n >= 0} />
        </div>
    )
}

export const DUSH_DERIVATIVE: SceneLesson = {
    question: 'Душная теория: почему степень спускается',
    mascot: 'Душная теория',
    last: 'Задушил',
    dush: true,
    scenes: [
        {
            title: 'Растим квадрат', next: 'Две полоски, уголок не считаем', parts: [
                { t: 'say', text: 'Берём квадрат со стороной 3' },
                { t: 'fig', node: <Fig tex="3^2 = 9" /> },
                { t: 'pause', ms: 600 },
                { t: 'say', text: 'И чуть подращиваем сторону' },
                { t: 'custom', label: 'Подрастить', render: (done) => <SquareDemo done={done} /> },
                { t: 'calc', tex: '3{,}01^2 = 9{,}0601' },
                { t: 'pause', ms: 700 },
                { t: 'calc', tex: '9{,}0601 - 9 = 0{,}0601' },
                {
                    t: 'choice', rounds: [
                        { prompt: 'Что весомее?', options: ['Полоска 0,03', 'Уголок 0,0001'], correct: 'Полоска 0,03', hint: 'Уголок в триста раз меньше полоски', ok: 'Уголком можно пренебречь' },
                    ],
                },
                { t: 'say', text: 'Уголок крошечный, его не считаем' },
                { t: 'calc', tex: '0{,}03 + 0{,}03 = 0{,}06' },
                { t: 'ack', label: 'Две полоски, уголок не считаем' },
            ],
        },
        {
            title: 'Откуда шестёрка', next: 'Двойка спустилась', parts: [
                { t: 'say', text: 'Сторона выросла на 0,01, площадь на 0,06' },
                { t: 'calc', tex: '0{,}06 : 0{,}01 = 6' },
                { t: 'pause', ms: 800 },
                { t: 'say', text: 'Площадь растёт в 6 раз быстрее стороны' },
                { t: 'say', text: 'Это и есть производная' },
                { t: 'pause', ms: 900 },
                {
                    t: 'choice', rounds: [
                        { prompt: 'Откуда шестёрка?', options: ['$2 \\cdot 3$', '$3 \\cdot 3$', '$2 + 3$'], correct: '$2 \\cdot 3$', hint: 'Полосок две, длина каждой 3', ok: '$6 = 2 \\cdot 3$' },
                    ],
                },
                {
                    t: 'remember', title: 'ЗАПОМНИ', lines: [
                        '$2 \\cdot 3^1 = 6$',
                        'Полосок две: двойка спустилась вперёд',
                        'Полоска — отрезок, у него степень 1',
                    ],
                },
                { t: 'ack', label: 'Двойка спустилась' },
            ],
        },
        {
            title: 'Растим куб', next: 'Тройка спустилась', parts: [
                { t: 'say', text: 'Теперь куб со стороной 2' },
                { t: 'fig', node: <Fig tex="2^3 = 8" /> },
                { t: 'pause', ms: 600 },
                { t: 'custom', label: 'Подрастить', render: (done) => <CubeDemo done={done} /> },
                { t: 'calc', tex: '0{,}12 : 0{,}01 = 12' },
                { t: 'pause', ms: 800 },
                {
                    t: 'choice', rounds: [
                        { prompt: 'Откуда двенадцать?', options: ['$3 \\cdot 2^2$', '$3 \\cdot 2^3$', '$2 \\cdot 3^2$'], correct: '$3 \\cdot 2^2$', hint: 'Граней три, площадь каждой 2 · 2', ok: '$12 = 3 \\cdot 2^2$' },
                    ],
                },
                { t: 'pause', ms: 600 },
                { t: 'say', text: 'Грань — это квадрат, а не куб' },
                { t: 'calc', tex: '2^3 \\to 3 \\cdot 2^2' },
                { t: 'pause', ms: 900 },
                {
                    t: 'remember', title: 'ЗАПОМНИ', lines: [
                        'Сколько граней растёт, такая степень и спускается',
                        'Грань на одно измерение меньше, поэтому в степени минус один',
                    ],
                },
                { t: 'ack', label: 'Тройка спустилась' },
            ],
        },
        {
            title: 'Проверяем закономерность', next: 'Степень вперёд, в степени минус один', parts: [
                { t: 'calc', tex: '2^2 \\to 2 \\cdot 2^1' },
                { t: 'calc', tex: '2^3 \\to 3 \\cdot 2^2' },
                { t: 'pause', ms: 700 },
                { t: 'say', text: 'А что будет у четвёртой степени?' },
                {
                    t: 'choice', rounds: [
                        { prompt: '$2^4 \\to 4 \\cdot 2^{?}$', options: ['$3$', '$4$', '$1$'], correct: '$3$', hint: 'Грань на одну степень ниже', ok: '$2^4 \\to 4 \\cdot 2^3$' },
                    ],
                },
                { t: 'calc', tex: '4 \\cdot 2^3 = 4 \\cdot 8 = 32' },
                { t: 'pause', ms: 900 },
                { t: 'say', text: 'Четыре грани по 8: так и работает правило' },
                { t: 'remember', title: 'ЗАПОМНИ', lines: ['$2^5 \\to 5 \\cdot 2^4$', 'Степень идёт вперёд множителем', 'А в самой степени становится на 1 меньше'] },
            ],
        },
    ],
    trials: [
        { tag: 'Полоски', text: 'Квадрат со стороной 5 подрос на 0,01. Сколько добавили две полоски?', options: ['0,1', '0,05', '0,25', '0,01'], answer: '0,1', hint: 'Каждая полоска 5 · 0,01 = 0,05, а их две' },
        { tag: 'Грани', text: 'Куб со стороной 3 подрос на 0,01. Чему равна площадь одной растущей грани?', options: ['9', '27', '3', '6'], answer: '9', hint: 'Грань — квадрат: 3 · 3' },
        {
            tag: 'Душно', text: 'Душнила спрашивает, сколько граней у куба растёт. Что отвечаем?',
            options: ['Три: вправо, вверх, вперёд', 'Ставим на паузу и открываем окно', 'Включаем вентилятор на максимум', 'Делаем вид, что не слышали'], answer: 'Три: вправо, вверх, вперёд',
            hint: 'Куб растёт вправо, вверх и вперёд',
        },
        { tag: 'Четвёрка', text: 'Четыре грани, каждая куб со стороной 2. Сколько всего?', options: ['32', '16', '64', '8'], answer: '32', hint: '4 · 2³ = 4 · 8' },
        { tag: 'Куб', text: 'Куб со стороной 3: три грани по 9. Сколько в сумме?', options: ['27', '81', '9', '18'], answer: '27', hint: '3 · 9' },
        {
            tag: 'Ещё душнее', text: 'Кондиционер сломался, а душнила не унимается: квадрат со стороной 3 растёт. Во сколько раз площадь растёт быстрее стороны?',
            options: ['В 6', 'Купить вентилятор', 'Выйти из комнаты', 'Открыть форточку'], answer: 'В 6',
            hint: 'Две полоски по 3 · 0,01 при шаге 0,01: 2 · 3',
        },
        {
            tag: 'Почему минус один', text: 'Куб растёт гранью. Что такое грань?',
            options: ['Квадрат: на одну степень меньше', 'Такой же куб', 'Просто линия', 'Душнила молчит'], answer: 'Квадрат: на одну степень меньше',
            hint: 'У куба три измерения, у грани два',
        },
        {
            tag: 'Десерт', text: 'Кондиционер гудит, окна нараспашку. Насколько ты теперь душный?',
            options: ['Проветривать бесполезно', 'Объясню это даже коту', 'Душню строго по правилам', 'Душный в кубе'], answer: 'Проветривать бесполезно', hint: '', allCorrect: true,
        },
    ],
}
