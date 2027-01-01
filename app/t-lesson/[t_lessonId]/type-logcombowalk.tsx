// app/t-lesson/[t_lessonId]/type-logcombowalk.tsx
//
// Тип LOGCOMBOWALK — «К-к-комбо логарифмов»: log_a b · log_b c = log_a c (число под первым логарифмом = основание второго).
// Два примера (log₂3·log₃4 и log₅7·log₇3), каждый — одна сцена: горят две одинаковые цифры, остальное бледное → обводим →
// первое основание и последнее число перелетают в итоговый логарифм. Движок и тренировка — в log-chain-walk.tsx.

'use client'

import type { QuestionType } from './page'
import { LogChainWalk, Plain, Big, pale, IDLE, type ChainExample, type ChainWalkConfig, type LeftOpts } from './log-chain-walk'

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
}

const Combo = ({ a, b, c, o }: { a: number; b: number; c: number; o: LeftOpts }) => (
    <span className="inline-flex items-baseline whitespace-nowrap">
        <span style={pale(o.focus)}><Plain>log</Plain></span>
        <sub className="ml-0.5">
            <span data-marker="a" className="inline-block" style={pale(o.focus || o.sent.includes('a'), o.focus ? 0.2 : 0.3)}><Plain>{a}</Plain></span>
        </sub>
        <span data-marker="s1" className="ml-1 inline-block" style={pale(o.dim, 0.3)}>
            <Big on={o.focus}><Plain>{b}</Plain></Big>
        </span>
        <span className="mx-2" style={pale(o.focus || o.dim, o.focus ? 0.2 : 0.3)}><Plain>·</Plain></span>
        <span data-marker="s2" className="inline-flex items-baseline" style={pale(o.dim, 0.3)}>
            <span style={pale(o.focus)}><Plain>log</Plain></span>
            <sub className="ml-0.5"><Big on={o.focus}><Plain>{b}</Plain></Big></sub>
        </span>
        <span data-marker="c" className="ml-1 inline-block" style={pale(o.focus || o.sent.includes('c'), o.focus ? 0.2 : 0.3)}><Plain>{c}</Plain></span>
    </span>
)

const example = (a: number, b: number, c: number, lines: ChainExample['lines'], labels: ChainExample['labels']): ChainExample => ({
    left: (o) => <Combo a={a} b={b} c={c} o={o} />,
    kind: 'oval',
    // обводится «3 · log₃»: число под первым логарифмом и основание второго
    strike: ['s1', 's2'],
    // первое основание летит по нижней дуге (вниз-вправо и вверх), последнее число — дугой сверху
    flyers: [{ from: 'a', to: 'base', n: a, arc: 70 }, { from: 'c', to: 'arg', n: c, arc: -60 }],
    lines,
    labels,
})

const CFG: ChainWalkConfig = {
    examples: [
        example(2, 3, 4,
            [
                ['Видишь две тройки?', 'Одна под логарифмом, другая в основании.'],
                ['Получается вот такая конструкция.'],
                ['Конструкция исчезает!'],
                ['Остались двойка и четвёрка.', 'Получился НОВЫЙ логарифм!'],
            ],
            ['Вижу 👀 одинаковые тройки', 'Конструкцию вижу', 'Конструкция исчезла', 'Круто! Получили новый логарифм!']),
        example(5, 7, 3,
            [
                ['А здесь?', 'Две семёрки рядом.'],
                ['Снова вот такая конструкция.'],
                ['Конструкция исчезает!'],
                ['Нижняя пятёрка вниз.', 'Тройка наверх.'],
            ],
            ['Вижу 👀 одинаковые семёрки', 'Конструкцию вижу', 'Как приведение! 👻', 'Комбо собрано 🍔🍟🥤']),
    ],
    prompt: ([a, b, c]) => <Combo a={a} b={b} c={c} o={IDLE} />,
    answer: ([a, , c]) => [a, c],
    stagePrompts: ['Какое основание?', 'Что под логарифмом?'],
    dessert: { question: 'Какое у тебя комбо?', options: ['Мозг плюс харизма', 'Три логарифма с одного удара', 'Понял и не забыл', 'Бесконечное, не сбить'], correct: ['Мозг плюс харизма', 'Три логарифма с одного удара', 'Понял и не забыл', 'Бесконечное, не сбить'] },
    joke: {
        question: 'Видим log₂3 · log₃4. Что делаем?',
        options: ['Сокращаем одинаковые тройки', 'Делаем вид, что так и было', 'Включаем музыку и танцуем', 'Спрашиваем у кота'],
        correct: ['Сокращаем одинаковые тройки'],
    },
}

export const TypeLogComboWalk = ({ onAnswer, onComplete, isAdmin = false }: Props & { isAdmin?: boolean }) => <LogChainWalk cfg={CFG} onAnswer={onAnswer} onComplete={onComplete} isAdmin={isAdmin} />
