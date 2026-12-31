'use client'

// «Электрический ток» (ЕГЭ Физика, раздел «Электричество»). Провод-труба с зарядами: I = ΔQ/Δt → резистор и губка
// в трубе: U = IR → решётка атомов и нагрев → чайник в розетке.

import type { ChoiceRound, Part, Scene } from '@/components/geometry/scene-engine'
import type { SceneLesson, SceneTrial } from './types'
import { dessert } from './logHelpers'
import { marks } from './capacitorArt'
import { KettleStory, LatticeStory, Resistor, ResistorStory, Tube, TubeStory } from './currentArt'

const ask = (q: string, correct: string, wrong: string[], hint: string): ChoiceRound =>
    ({ prompt: '', options: [correct, ...wrong], correct, hint, small: wrong.length === 2 && [correct, ...wrong].every((o) => o.length <= 14), view: <span className="text-2xl">{marks(q)}</span> })

const QUIZ_I: ChoiceRound[] = [
    ask('Что такое ток?', 'заряды идут в одну сторону', ['заряды сидят на месте', 'провод стал толще'], 'Нет движения — нет тока 🙃'),
    ask('В чём [[I]]?', 'А', ['Кл', 'с'], 'Ток — в амперах 🙃'),
    ask('В чём [[ΔQ]]?', 'Кл', ['А', 'В'], 'Заряд — в кулонах 🙃'),
    ask('5 Кл прошли за 2 с. Ток?', '2,5 А', ['10 А', '7 А'], 'Заряд делим на время 🙃'),
    ask('Электроны встали и не идут. Что делаем?', 'включаем батарейку', ['щекочем провод', 'поём им марш', 'открываем форточку'], 'Им нужно напряжение 🙃'),
]
const QUIZ_U: ChoiceRound[] = [
    ask('Что такое [[R]]?', 'сопротивление', ['напряжение', 'ток'], 'R — то, что мешает току 🙃'),
    ask('В чём [[R]]?', 'Ом', ['В', 'А'], 'Сопротивление — в омах 🙃'),
    ask('В чём [[U]]?', 'В', ['Ом', 'Кл'], 'Напряжение — в вольтах 🙃'),
    ask('[[I]] = 2 А, [[R]] = 5 Ом. Чему равно [[U]]?', '10 В', ['7 В', '2,5 В'], 'Ток умножаем на сопротивление 🙃'),
    ask('Губка в трубе тормозит воду. Как её уговорить?', 'поднажать насосом', ['сказать «пожалуйста»', 'пощекотать губку', 'позвать Спанч Боба'], 'Насос для тока — это напряжение 🙃'),
]
const QUIZ_HEAT: ChoiceRound[] = [
    ask('Почему резистор греется?', 'электроны бьются об атомы', ['атомы стесняются', 'провод красный'], 'Это удары 🙃'),
    ask('Чай остыл, а пить хочется. Что делаем?', 'включаем чайник', ['дышим на чайник', 'обнимаем резистор', 'трём провод шарфом'], 'Без тока ТЭН холодный 🙃'),
]

const custom = (render: (done: () => void) => React.ReactNode): Part => ({ t: 'custom', plain: true, keep: true, render })

const I_BUILD: Part = {
    t: 'build', prompt: 'Собери ток', hint: 'Заряд наверху, время внизу',
    tpl: ['$I =$', { frac: [[{ s: 0 }], [{ s: 1 }]] }],
    chips: ['$\\Delta t$', '$U$', '$\\Delta Q$', '$R$'],
    slots: ['$\\Delta Q$', '$\\Delta t$'],
}
const U_BUILD: Part = {
    t: 'build', prompt: 'Собери закон Ома', hint: 'Ток умножаем на сопротивление',
    tpl: ['$U =$', { s: 0 }, '$\\cdot$', { s: 1 }],
    chips: ['$R$', '$\\Delta t$', '$I$', '$C$'],
    slots: ['$I$', '$R$'], any: [[0, 1]],
}

const scenes: Scene[] = [
    { title: 'Что такое ток', next: 'Ампер мой друг', parts: [custom((done) => <TubeStory onDone={done} />)] },
    { title: 'Проверка: ток', next: 'Ток пойман', parts: [{ t: 'choice', rounds: QUIZ_I }, I_BUILD] },
    { title: 'Резистор и закон Ома', next: 'Понял, U = I на R', parts: [custom((done) => <ResistorStory onDone={done} />)] },
    { title: 'Проверка: Ом', next: 'Ом нипочём', parts: [{ t: 'choice', rounds: QUIZ_U }, U_BUILD] },
    { title: 'Почему греется', next: 'Понял, это удары', parts: [custom((done) => <LatticeStory onDone={done} />)] },
    { title: 'Чайник', next: 'Люблю резисторы', parts: [custom((done) => <KettleStory onDone={done} />), { t: 'choice', rounds: QUIZ_HEAT }] },
]

const box = (node: React.ReactNode) => <div className="mx-auto w-full max-w-[280px]">{node}</div>
const res = (p: { i: string; r: string; u: string }) => box(<Resistor still rect i r u iText={p.i} rText={p.r} uText={p.u} />)
const tube = box(<Tube still charges dq dt moved arrow current />)
const trial = (tag: string, text: string, options: string[], answer: string, hint: string, figure: React.ReactNode): SceneTrial =>
    ({ tag, hideTag: true, text, options, answer, hint, figure, wide: true })

export const CURRENT: SceneLesson = {
    question: 'Электрический ток',
    mascot: 'Ток пошёл!',
    last: 'Пошёл пить чай',
    scenes,
    trials: [
        trial('Заряд', '$\\Delta Q = 12$ Кл, $\\Delta t = 4$ с. Чему равен ток?', ['3 А', '48 А', '8 А'], '3 А', '12 делим на 4 🙃', tube),
        trial('Обратно', 'Ток 2 А идёт 5 с. Какой заряд прошёл?', ['10 Кл', '2,5 Кл', '7 Кл'], '10 Кл', 'Ток умножаем на время 🙃', tube),
        trial('Напряжение', 'Найди напряжение на резисторе.', ['12 В', '7 В', '0,75 В'], '12 В', '3 умножить на 4 🙃', res({ i: '3 А', r: '4 Ом', u: '?' })),
        trial('Ток', 'Найди ток.', ['2 А', '50 А', '5 А'], '2 А', '10 делим на 5 🙃', res({ i: '?', r: '5 Ом', u: '10 В' })),
        trial('Сопротивление', 'Найди сопротивление.', ['110 Ом', '440 Ом', '218 Ом'], '110 Ом', '220 делим на 2 🙃', res({ i: '2 А', r: '?', u: '220 В' })),
        trial('Губка', 'Сопротивление увеличили в 2 раза, напряжение то же. Что с током?', ['↓ в 2', '↑ в 2', 'как было'], '↓ в 2', 'Губка стала плотнее — воды идёт меньше 🙃', box(<Resistor still rect flow i r u />)),
        { ...dessert('Какой ты сегодня проводник?', ['Ноль сопротивления', 'Проводник знаний', 'Грею всех вокруг', 'Заряжен на 220']), hideTag: true },
    ],
}
