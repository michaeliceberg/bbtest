'use client'

// Параметр, часть 8 (ЕГЭ №18): области — неравенства на плоскости.
// Ползунок меняет знак: «<», «≤», «=», «≥», «>». Строгий знак — линия пунктиром, нестрогий — линия входит в область.
// Парабола y ? x² − 2x − 3 и круг (x − 2)² + (y − 3)² ? 4.

import type { Part, Scene } from '@/components/geometry/scene-engine'
import { ChoiceGame, type ChoiceRound } from '@/components/geometry/scene-engine'
import { PARAM } from './paramKit'
import { dessert } from './logHelpers'
import { ParamGame, type ParamGameProps } from './paramKit'
import type { SceneLesson } from './types'

const game = (label: string, p: Omit<ParamGameProps, 'onDone'>): Part => ({ t: 'custom', label, render: (done) => <ParamGame {...p} onDone={done} /> })
const choice = (rounds: ChoiceRound[]): Part => ({ t: 'custom', label: 'Выбор', render: (done) => <ChoiceGame rounds={rounds} onDone={done} difficulty /> })

const SIGNS: Record<number, string> = { [-2]: '<', [-1]: '≤', 0: '=', 1: '≥', 2: '>' }
const FILL = PARAM
const dashed = (p: number) => Math.abs(p) === 2
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

// ===== парабола =====
const WIN_P: ParamGameProps['win'] = { x: [-4, 6], y: [-5, 6] }
const g = (x: number) => x * x - 2 * x - 3
const parabolaRegion = (p: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => {
    const [x0, x1] = WIN_P.x, [y0, y1] = WIN_P.y
    const pts = Array.from({ length: 81 }, (_, i) => x0 + (i / 80) * (x1 - x0))
    const line = pts.map((x, i) => `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(clamp(g(x), y0, y1)).toFixed(1)}`).join(' ')
    const inside = pts.map((x, i) => `${i && g(pts[i - 1]) >= y0 && g(pts[i - 1]) <= y1 ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(clamp(g(x), y0, y1)).toFixed(1)}`).filter((_, i) => g(pts[i]) >= y0 && g(pts[i]) <= y1).join(' ')
    const edge = p < 0 ? Y(y0) : Y(y1)
    const poly = `${line} L ${X(x1)} ${edge} L ${X(x0)} ${edge} Z`
    return (
        <g>
            {p !== 0 && <path d={poly} fill={FILL} fillOpacity={0.3} />}
            {dashed(p) && <path d={inside} fill="none" stroke="#F2F7FB" strokeWidth={5} strokeDasharray="10 9" strokeLinecap="round" />}
        </g>
    )
}

// ===== круг =====
const WIN_K: ParamGameProps['win'] = { x: [-3, 7], y: [-2, 8] }
const circleRegion = (p: number, { X, Y }: { X: (x: number) => number; Y: (y: number) => number }) => {
    const [x0, x1] = WIN_K.x, [y0, y1] = WIN_K.y
    const cx = X(2), cy = Y(3), r = X(4) - X(2)
    const disk = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`
    const rect = `M ${X(x0)} ${Y(y1)} H ${X(x1)} V ${Y(y0)} H ${X(x0)} Z`
    return (
        <g>
            {p !== 0 && <path d={p < 0 ? disk : `${rect} ${disk}`} fillRule="evenodd" fill={FILL} fillOpacity={0.3} />}
            {dashed(p) && <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F2F7FB" strokeWidth={5} strokeDasharray="10 9" />}
        </g>
    )
}

const SCENES: Scene[] = [
    {
        title: 'Область над и под линией', next: 'Знак показывает, куда закрашивать', parts: [
            { t: 'say', text: 'Неравенство — это закрашенная область', keep: true },
            { t: 'say', text: '«Больше» — выше линии, «меньше» — ниже' },
            game('Область у параболы', {
                win: WIN_P, range: [-2, 2], step: 1, init: 0, eq: (_c, a) => <>y <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: '#10181C' }}>{SIGNS[a]}</span> x² − 2x − 3</>,
                curves: (a) => (dashed(a) ? [] : [{ f: g }]), extra: parabolaRegion,
                goals: [
                    { text: 'Закрась всё выше параболы, линия входит', ok: (a) => a === 1, note: '«≥»: выше и сама линия' },
                    { text: 'Закрась всё ниже, а линию оставь пунктиром', ok: (a) => a === -2, note: '«<»: линия не входит, поэтому пунктир' },
                    { text: 'Оставь только линию', ok: (a) => a === 0, note: 'Знак «=»: никакой области, только кривая' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['«Больше» — область выше линии', '«Меньше» — область ниже линии', 'Строгий знак — линия пунктиром'] },
            { t: 'ack', label: 'Понял, строгий знак — пунктир' },
            choice([
                { prompt: 'Подходит ли точка $(0;\\,0)$ для $y > x^2 - 2x - 3$?', options: ['Да, $0 > -3$', 'Нет, $0 < -3$', 'Только на границе', 'Плачем и пересчитываем'], correct: 'Да, $0 > -3$', hint: 'Подставь x = 0: справа −3, а y = 0 больше', compact: true },
            ]),
        ],
    },
    {
        title: 'Круг внутри и снаружи', next: 'Внутри круга — меньше, снаружи — больше', parts: [
            { t: 'say', text: 'У круга внутри «меньше», снаружи «больше»', keep: true },
            game('Область у круга', {
                win: WIN_K, range: [-2, 2], step: 1, init: 0, eq: (_c, a) => <>(x − 2)² + (y − 3)² <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PARAM, color: '#10181C' }}>{SIGNS[a]}</span> 4</>,
                curves: (a) => (dashed(a) ? [] : Array.from([1, -1]).map((s) => ({ f: (x: number) => 3 + s * Math.sqrt(Math.max(0, 4 - (x - 2) ** 2)), from: 0, to: 4 }))),
                extra: circleRegion,
                goals: [
                    { text: 'Закрась весь круг вместе с границей', ok: (a) => a === -1, note: '«≤ 4»: внутри и сама окружность' },
                    { text: 'Закрась всё снаружи, граница пунктиром', ok: (a) => a === 2, note: '«> 4»: границу не берём' },
                    { text: 'Оставь только окружность', ok: (a) => a === 0, note: 'Знак «=»: одна линия' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['$(x - 2)^2 + (y - 3)^2 \\leq 4$ — круг с границей', '$(x - 2)^2 + (y - 3)^2 > 9$ — всё вне круга', 'Подставь центр: ноль меньше радиуса в квадрате'] },
            { t: 'ack', label: 'Понял, центр внутри — «меньше»' },
            choice([
                { prompt: 'Центр круга подходит к $(x + 2)^2 + (y - 3)^2 > 9$?', options: ['Нет, ноль не больше 9', 'Да', 'Только по четвергам', 'Надо вычесть'], correct: 'Нет, ноль не больше 9', hint: 'В центре обе скобки нули: 0 > 9 неправда, значит центр вне области', compact: true },
                { prompt: 'Область $y \\geq |x - 1| + 2$ расположена…', options: ['Выше уголка, вместе с ним', 'Ниже уголка', 'Внутри круга', 'Справа от оси y'], correct: 'Выше уголка, вместе с ним', hint: 'Знак «больше или равно» — выше линии, сама линия входит', compact: true },
            ]),
        ],
    },
]

export const PARAM_REGIONS: SceneLesson = {
    question: 'Области на плоскости',
    mascot: 'Знак неравенства закрашивает область',
    last: 'Области закрашены',
    scenes: SCENES,
    trials: [
        { tag: 'Знак', text: 'Область $y > x^2 - 2x - 3$ — это…', options: ['Выше параболы', 'Ниже параболы', 'Только линия', 'Внутри круга'], answer: 'Выше параболы', hint: '«Больше» — выше линии' },
        { tag: 'Знак', text: 'Как рисуем границу в $y < x - 2$?', options: ['Пунктиром', 'Сплошной', 'Не рисуем', 'Двойной'], answer: 'Пунктиром', hint: 'Строгий знак: линия в область не входит' },
        { tag: 'Знак', text: 'Как рисуем границу в $y \\leq 2x + 3$?', options: ['Сплошной', 'Пунктиром', 'Не рисуем', 'Волнистой'], answer: 'Сплошной', hint: 'Знак с чёрточкой: линия входит в область' },
        { tag: 'Точка', text: 'Подходит ли $(0;\\,0)$ для $y \\geq x^2 - 2x - 3$?', options: ['Да', 'Нет', 'Только на границе', 'Нельзя проверить'], answer: 'Да', hint: '0 ≥ −3 верно' },
        { tag: 'Круг', text: 'Что такое $(x - 2)^2 + (y - 3)^2 \\leq 4$?', options: ['Круг вместе с границей', 'Только окружность', 'Всё вне круга', 'Прямая'], answer: 'Круг вместе с границей', hint: 'Центр (2; 3), радиус 2, знак с чёрточкой — граница входит' },
        { tag: 'Круг', text: 'Что такое $(x + 2)^2 + (y - 3)^2 > 9$?', options: ['Всё вне круга', 'Круг', 'Только окружность', 'Пусто'], answer: 'Всё вне круга', hint: 'Больше радиуса в квадрате — снаружи, граница пунктиром' },
        { tag: 'Уголок', text: 'Область $y \\leq |x + 2| - 1$…', options: ['Ниже уголка, вместе с ним', 'Выше уголка', 'Внутри круга', 'Справа от оси y'], answer: 'Ниже уголка, вместе с ним', hint: 'Знак «меньше или равно» — ниже линии' },
        dessert('Какую область ты сегодня закрасил?', ['Свою зону комфорта и сотку', 'Всё выше линии успеха', 'Круг друзей в чате', 'Внутри круга, где печенье']),
    ],
}
