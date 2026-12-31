'use client'

// «Что такое конденсатор» (ЕГЭ Физика, раздел «Электричество», юнит «Конденсатор»). Две пластины в объёме: S, d,
// C = εε₀S/d → плоская схема с батарейкой и ключом: заряд Q и поле E → U и E = U/d → энергия W.

import type { ChoiceRound, Part, Scene } from '@/components/geometry/scene-engine'
import type { SceneLesson, SceneTrial } from './types'
import { dessert } from './logHelpers'
import { ChargeStory, DirectionPick, EnergyStory, Plates, PlatesStory, Scheme, VoltStory, marks } from './capacitorArt'

const ask = (q: string, correct: string, wrong: string[], hint: string): ChoiceRound =>
    ({ prompt: '', options: [correct, ...wrong], correct, hint, small: wrong.length === 2, view: <span className="text-2xl">{marks(q)}</span> })

const QUIZ_C: ChoiceRound[] = [
    ask('Что такое [[C]]?', 'ёмкость', ['заряд', 'площадь'], 'C — сколько заряда влезает 🙃'),
    ask('Где тут фарады?', '$C$', ['$S$', '$d$'], 'Фарады — это ёмкость 🙃'),
    ask('В чём [[S]]?', '$м^2$', ['м', 'Ф'], 'Площадь — в квадратных метрах 🙃'),
    ask('Какая буква — проницаемость?', '$\\varepsilon$', ['$d$', '$S$'], 'Греческая буква эпсилон 🙃'),
    ask('Конденсатор забыл свою ёмкость. Что делаем?', 'считаем по S и d', ['щекочем его', 'зовём кота', 'ставим свечку'], 'Ёмкость прячется в пластинах 🙃'),
]
const QUIZ_Q: ChoiceRound[] = [
    ask('Что такое [[Q]]?', 'заряд', ['ёмкость', 'напряжение'], 'Это те самые плюсы и минусы 🙃'),
    ask('В чём [[Q]]?', 'Кл', ['Ф', 'В'], 'Заряд — в кулонах 🙃'),
    ask('В чём [[C]]?', 'Ф', ['Кл', '$м^2$'], 'Ёмкость — в фарадах 🙃'),
    ask('Чему равна [[ε]] в воздухе?', '1', ['0', '8,31'], 'Воздух почти не мешает полю 🙃'),
    ask('Заряды никуда не бегут. Что делаем?', 'замыкаем ключ', ['кричим «бегом!»', 'дуем в провод', 'сулим им чай'], 'Пока ключ открыт, дороги нет 🙃'),
]

const custom = (render: (done: () => void) => React.ReactNode, plain = true): Part => ({ t: 'custom', plain, keep: plain, render })

const C_BUILD: Part = {
    t: 'build', prompt: 'Собери ёмкость', hint: 'Площадь наверху, расстояние внизу',
    tpl: ['$C =$', { frac: [[{ s: 0 }, { s: 1 }, { s: 2 }], [{ s: 3 }]] }],
    chips: ['$d$', '$\\varepsilon_0$', '$Q$', '$S$', '$\\varepsilon$', '$U$'],
    slots: ['$\\varepsilon$', '$\\varepsilon_0$', '$S$', '$d$'], any: [[0, 1, 2]],
}
const W_BUILD: Part = {
    t: 'build', prompt: 'Собери энергию', hint: 'Ёмкость и напряжение в квадрате, делим на 2',
    tpl: ['$W =$', { frac: [[{ s: 0 }, { s: 1 }], ['$2$']] }],
    chips: ['$U$', '$C$', '$d$', '$U^2$'],
    slots: ['$C$', '$U^2$'], any: [[0, 1]],
}

const scenes: Scene[] = [
    { title: 'Пластины и ёмкость', next: 'Понял, в воздухе ε = 1', parts: [custom((done) => <PlatesStory onDone={done} />)] },
    { title: 'Проверка: ёмкость', next: 'Ёмкость моя', parts: [{ t: 'choice', rounds: QUIZ_C }, C_BUILD] },
    { title: 'Зарядим', next: 'Понял, E от плюса к минусу', parts: [custom((done) => <ChargeStory onDone={done} />)] },
    { title: 'Проверка: заряд и поле', next: 'Поле не перепутаю', parts: [{ t: 'choice', rounds: QUIZ_Q }, custom((done) => <DirectionPick onDone={done} />, false)] },
    { title: 'Напряжение и поле', next: 'Понял, E — это U на d', parts: [custom((done) => <VoltStory onDone={done} />)] },
    { title: 'Энергия', next: 'Понял, энергия в джоулях', parts: [custom((done) => <EnergyStory onDone={done} />)] },
    { title: 'Собери энергию', next: 'Энергия собрана', parts: [W_BUILD] },
]

const CHANGE = ['↑ в 2', '↓ в 2', 'как было']
const box = (node: React.ReactNode) => <div className="mx-auto w-full max-w-[270px]">{node}</div>
const pic = box(<Scheme still />)
const charged = <div className="mx-auto w-full max-w-[250px]"><Scheme still charge="done" field /></div>
const trial = (tag: string, text: string, options: string[], answer: string, hint: string, figure = pic): SceneTrial =>
    ({ tag, hideTag: true, text, options, answer, hint, figure, wide: true })

export const CAPACITOR: SceneLesson = {
    question: 'Что такое конденсатор',
    mascot: 'Копим заряд!',
    last: 'Я заряжен на сотку',
    scenes,
    trials: [
        trial('Раздвинули', 'Расстояние $d$ увеличили в 2 раза. Что с $C$?', CHANGE, '↓ в 2', '$d$ стоит внизу дроби 🙃', box(<Plates still dist />)),
        trial('Большие', 'Площадь $S$ увеличили в 3 раза. Что с $C$?', ['↑ в 3', '↓ в 3', 'как было'], '↑ в 3', '$S$ стоит наверху дроби 🙃', box(<Plates still s />)),
        trial('Начинка', 'Вставили диэлектрик, $\\varepsilon = 2$. Что с $C$?', CHANGE, '↑ в 2', '$\\varepsilon$ стоит наверху: было 1, стало 2 🙃'),
        trial('Поле', '$U = 10$ В, $d = 0{,}002$ м. Чему равна $E$?', ['5000 В/м', '0,02 В/м', '20 В/м'], '5000 В/м', '10 делим на 0,002 🙃', charged),
        trial('Энергия', '$C = 2$ Ф, $U = 3$ В. Чему равна энергия $W$?', ['9 Дж', '3 Дж', '18 Дж'], '9 Дж', '2 умножить на 3 в квадрате и пополам 🙃', charged),
        trial('Энергия 2', '$Q = 4$ Кл, $U = 5$ В. Чему равна энергия $W$?', ['10 Дж', '20 Дж', '50 Дж'], '10 Дж', '4 умножить на 5 и пополам 🙃', charged),
        { ...dessert('Какой у тебя заряд после урока?', ['Полный, как павербанк', 'Сплошные плюсы', 'Искрю, но держусь', 'Коплю на 100 баллов']), hideTag: true },
    ],
}
