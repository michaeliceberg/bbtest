'use client'

// Базовая планиметрия, часть 2 (видео 7:30–15:00): признаки равенства треугольников, медиана/биссектриса/высота,
// равнобедренный и равносторонний треугольники. Объяснения лектора, упрощённые под телефон: чертёж стоит, засечки дорисовываются.

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Scene } from '@/components/geometry/scene-engine'
import { Note } from '@/components/geometry/scene-engine'
import { ack, C, choice, deck, dessert, EDGE, Fig, figTrial, type FAng, type FSpec, HandUnderline, line, Mk, pause, polar, slider, tap, taps, trial, type P2, upd, foot, mid } from './planKit'
import type { SceneLesson } from './types'

const subscript = (k: string) => k
void subscript

// ===== 5. Равенство треугольников =====
type Marks = { ab?: number; ac?: number; bc?: number; a?: number; b?: number; c?: number }
const T1: Record<string, P2> = { A: [20, 150], B: [140, 150], C: [95, 35] }
const DX = 170
const pairPts = (): Record<string, P2> => ({
    A: T1.A, B: T1.B, C: T1.C,
    A1: [T1.A[0] + DX, T1.A[1]], B1: [T1.B[0] + DX, T1.B[1]], C1: [T1.C[0] + DX, T1.C[1]],
})
const pairSpec = (m: Marks, only?: boolean): FSpec => {
    const ticks: FSpec['ticks'] = [], angs: FAng[] = []
    for (const s of only ? [''] : ['', '1']) {
        if (m.ab) ticks.push({ a: `A${s}`, b: `B${s}`, n: m.ab, c: C.blue })
        if (m.ac) ticks.push({ a: `A${s}`, b: `C${s}`, n: m.ac, c: C.blue })
        if (m.bc) ticks.push({ a: `B${s}`, b: `C${s}`, n: m.bc, c: C.blue })
        if (m.a) angs.push({ at: `A${s}`, a: `B${s}`, b: `C${s}`, c: C.orange, arcs: m.a, r: 24 })
        if (m.b) angs.push({ at: `B${s}`, a: `C${s}`, b: `A${s}`, c: C.orange, arcs: m.b, r: 24 })
        if (m.c) angs.push({ at: `C${s}`, a: `A${s}`, b: `B${s}`, c: C.orange, arcs: m.c, r: 24 })
    }
    const pts = pairPts()
    const names: FSpec['names'] = { A: [-6, 16], B: [6, 16], C: [0, -15], A1: [-6, 16], B1: [6, 16], C1: [0, -15] }
    const segs: FSpec['segs'] = [
        { a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' },
        ...(only ? [] : [{ a: 'A1', b: 'B1' }, { a: 'B1', b: 'C1' }, { a: 'C1', b: 'A1' }]),
    ]
    if (only) for (const k of ['A1', 'B1', 'C1']) delete pts[k]
    return { vb: [330, 190], pts, segs, ticks, angs, names }
}

// Наложение: левый треугольник едет на правый
const Overlay = ({ onDone }: { onDone: () => void }) => {
    const [on, setOn] = useState(false)
    const poly = (p: Record<string, P2>, s: string) => ['A', 'B', 'C'].map((k) => p[k + s].join(',')).join(' ')
    const p = pairPts()
    return (
        <div className="w-full flex flex-col items-center gap-3">
            <svg viewBox="0 0 330 190" className="w-full max-w-[320px] overflow-visible">
                <polygon points={poly(p, '1')} fill="none" stroke={C.orange} strokeWidth={5} strokeLinejoin="round" />
                <motion.polygon points={poly(p, '')} fill={C.blue} fillOpacity={0.35} stroke={C.blue} strokeWidth={5} strokeLinejoin="round"
                    animate={{ x: on ? DX : 0 }} transition={{ type: 'spring', stiffness: 70, damping: 14 }} />
            </svg>
            {on ? <Note ok>Совпали. Значит, равны все стороны и все углы</Note> : (
                <button type="button" className="rounded-2xl px-6 py-3 font-black text-[#10181C] border-b-4 active:border-b-0" style={{ background: C.purple, borderColor: '#7a3fb0' }}
                    onClick={() => { setOn(true); setTimeout(onDone, 2400) }}>Наложить</button>
            )}
        </div>
    )
}

const which = (m: Marks, text: string, hint?: string) => ({
    view: <div className="w-full flex flex-col items-center gap-2"><Fig spec={pairSpec(m)} max={300} /><div className="text-xl font-black text-[#F2F7FB] text-center">{text}</div></div>,
    prompt: text, hint: hint ?? '',
})
const OPT = { s2a: 'Две стороны и угол между ними', a2s: 'Сторона и два угла', s3: 'Три стороны', no: 'Не хватает данных' }

const L5: Scene[] = [
    {
        title: 'Что значит «равны»', next: 'Равные накладываются', parts: [
            { t: 'say', text: 'Равные треугольники можно наложить', keep: true },
            { t: 'custom', label: 'Наложение', render: (d) => <Overlay onDone={d} /> },
            { t: 'say', text: 'На глаз «равны» не считается' },
            { t: 'say', text: 'Нужно доказать по признакам' },
            { t: 'ack', label: 'Понял, равенство доказывают признаками' },
        ],
    },
    {
        title: 'Первый признак', next: 'Первый признак знаю', parts: [
            { t: 'say', text: 'Признак 1: две стороны и угол между ними', keep: true },
            deck(pairSpec({}), [
                upd(pairSpec({ ab: 1 })),
                line(<>Одна <Mk c={C.blue}>сторона</Mk> равна</>),
                upd(pairSpec({ ab: 1, ac: 2 })),
                line(<>Вторая <Mk c={C.blue}>сторона</Mk> тоже</>),
                pause(500),
                upd(pairSpec({ ab: 1, ac: 2, a: 1 })),
                line(<>И <Mk c={C.orange}>угол</Mk> между ними</>),
                ack('Понял, две стороны и угол между ними'),
                choice({ prompt: 'Угол стоит между отмеченными сторонами?', options: ['Да', 'Нет'], correct: 'Да', hint: 'Угол A между AB и AC', compact: true }),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Две стороны и угол между ними', 'Угол обязательно между этими сторонами'] },
            { t: 'choice', rounds: [{ ...which({ ab: 1, bc: 2, a: 1 }, 'Хватает ли данных?'), options: ['Нет, угол не между сторонами', 'Да, равны'], correct: 'Нет, угол не между сторонами', compact: true }] },
        ],
    },
    {
        title: 'Второй признак', next: 'Второй признак знаю', parts: [
            { t: 'say', text: 'Признак 2: сторона и два угла рядом с ней', keep: true },
            deck(pairSpec({}), [
                upd(pairSpec({ ab: 1 })),
                line(<>Сторона <Mk c={C.blue}>AB</Mk> равна</>),
                upd(pairSpec({ ab: 1, a: 1 })),
                line(<>Угол у её начала</>),
                upd(pairSpec({ ab: 1, a: 1, b: 2 })),
                line(<>И угол у её конца</>),
                ack('Понял, сторона и два угла рядом'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Сторона и два угла, которые к ней прилегают', 'Углы стоят на концах этой стороны'] },
        ],
    },
    {
        title: 'Третий признак', next: 'Третий признак знаю', parts: [
            { t: 'say', text: 'Признак 3: три стороны', keep: true },
            deck(pairSpec({}), [
                upd(pairSpec({ ab: 1 })), pause(600),
                upd(pairSpec({ ab: 1, ac: 2 })), pause(600),
                upd(pairSpec({ ab: 1, ac: 2, bc: 3 })),
                line(<>Все три стороны равны. Самый очевидный</>),
                ack('Понял, три стороны равны — треугольники равны'),
            ]),
            { t: 'choice', rounds: [{ prompt: 'Зачем доказывать, что треугольники равны?', options: ['Чтобы все их элементы стали равны', 'Чтобы похвастаться', 'Чтобы учитель отстал', 'Для красоты'], correct: 'Чтобы все их элементы стали равны', hint: 'Равные треугольники совпадают: стороны и углы тоже', compact: true }] },
        ],
    },
    {
        title: 'Проверь себя', next: 'Признаки щёлкаю', parts: [
            { t: 'say', text: 'Какой признак на рисунке?' },
            { t: 'choice', rounds: [
                { ...which({ ab: 1, ac: 2, a: 1 }, 'Какой признак?'), options: [OPT.s2a, OPT.a2s, OPT.s3, OPT.no], correct: OPT.s2a, compact: true },
                { ...which({ ab: 1, a: 1, b: 2 }, 'Какой признак?'), options: [OPT.a2s, OPT.s2a, OPT.s3, OPT.no], correct: OPT.a2s, compact: true },
                { ...which({ ab: 1, ac: 2, bc: 3 }, 'Какой признак?'), options: [OPT.s3, OPT.s2a, OPT.a2s, OPT.no], correct: OPT.s3, compact: true },
            ] },
        ],
    },
]
const P5 = (t: string, m: Marks, opts: string[], ans: string) => figTrial('Признак', t, opts, ans, 'Смотри, какие засечки и дужки совпадают', pairSpec(m), 300)
export const PLAN_CONGRUENT: SceneLesson = {
    question: 'Признаки равенства треугольников',
    mascot: 'Равные треугольники',
    last: 'Признаки освоены',
    scenes: L5,
    trials: [
        P5('Какой признак?', { ab: 1, ac: 2, a: 1 }, [OPT.s2a, OPT.a2s, OPT.s3, OPT.no], OPT.s2a),
        P5('Какой признак?', { ab: 1, ac: 2, bc: 3 }, [OPT.s3, OPT.s2a, OPT.a2s, OPT.no], OPT.s3),
        P5('Какой признак?', { ab: 1, a: 1, b: 2 }, [OPT.a2s, OPT.s2a, OPT.s3, OPT.no], OPT.a2s),
        P5('Равны ли треугольники?', { ab: 1, bc: 2, a: 1 }, [OPT.no, OPT.s2a, OPT.a2s, OPT.s3], OPT.no),
        P5('Какой признак?', { ac: 2, a: 1, c: 2 }, [OPT.a2s, OPT.s2a, OPT.s3, OPT.no], OPT.a2s),
        trial('Зачем', 'Треугольники равны. Что тогда равно?', ['Все стороны и все углы', 'Только периметр', 'Только цвет', 'Ничего'], 'Все стороны и все углы', 'Равные совпадают при наложении'),
        dessert('Что у тебя равно с отличником?', ['Три стороны моего сна', 'Угол наклона к сотке', 'Сторона и два угла настроения', 'Сумма усилий скоро']),
    ],
}

// ===== 6. Медиана, биссектриса, высота =====
const TA: P2 = [70, 30], TB: P2 = [25, 170], TC: P2 = [290, 170]
const TM = mid(TB, TC), TH: P2 = foot(TA, TB, TC)
const AB_ = Math.hypot(TA[0] - TB[0], TA[1] - TB[1]), AC_ = Math.hypot(TA[0] - TC[0], TA[1] - TC[1])
const TL: P2 = [TB[0] + (TC[0] - TB[0]) * AB_ / (AB_ + AC_), TB[1]]
const triBase = (): FSpec => ({
    vb: [320, 210], pts: { A: TA, B: TB, C: TC, M: TM, H: TH, L: TL },
    segs: [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }],
    names: { A: [0, -16], B: [-8, 16], C: [8, 16], M: [8, 18], H: [-6, 18], L: [0, 18] },
})
const withCevian = (which: 'med' | 'bis' | 'hgt', step = 1): Partial<FSpec> => ({})
void withCevian
const cev = (kinds: ('med' | 'bis' | 'hgt')[], ids = false): FSpec => {
    const s = triBase()
    const segs = [...(s.segs ?? [])], ticks: FSpec['ticks'] = [], angs: FAng[] = []
    const dots: FSpec['dots'] = []
    const names: NonNullable<FSpec['names']> = { A: [0, -16], B: [-8, 16], C: [8, 16] }
    if (kinds.includes('med')) { segs.push({ a: 'A', b: 'M', c: C.blue, w: 4, id: ids ? 'med' : undefined }); ticks.push({ a: 'B', b: 'M', n: 1, c: C.blue }, { a: 'M', b: 'C', n: 1, c: C.blue }); names.M = [8, 18] }
    if (kinds.includes('bis')) { segs.push({ a: 'A', b: 'L', c: C.orange, w: 4, id: ids ? 'bis' : undefined }); angs.push({ at: 'A', a: 'B', b: 'L', c: C.orange, arcs: 1, r: 26 }, { at: 'A', a: 'L', b: 'C', c: C.orange, arcs: 1, r: 26 }); names.L = [0, 18] }
    if (kinds.includes('hgt')) { segs.push({ a: 'A', b: 'H', c: C.green, w: 4, id: ids ? 'hgt' : undefined }); angs.push({ at: 'H', a: 'A', b: 'C', c: C.green, right: true }); names.H = [-8, 18] }
    void dots
    return { ...s, segs, ticks, angs, names: { ...Object.fromEntries(Object.keys(s.pts).map((k) => [k, null])), ...names } }
}
const obtuse = (): FSpec => {
    const B: P2 = [30, 165], Cc: P2 = [150, 165], A: P2 = [260, 40], H: P2 = [260, 165]
    return {
        vb: [320, 210], pts: { A, B, C: Cc, H },
        segs: [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }, { a: 'C', b: 'H', dash: true, c: C.teal, w: 3 }, { a: 'A', b: 'H', c: C.green, w: 4 }],
        angs: [{ at: 'H', a: 'A', b: 'C', c: C.green, right: true }, { at: 'C', a: 'B', b: 'A', c: C.orange, arcs: 1, r: 22, label: 'тупой', lr: 44 }],
        names: { A: [0, -16], B: [-8, 16], C: [-6, 18], H: [8, 18] },
    }
}
const WHY6: Record<string, string> = { med: 'Это медиана: делит сторону пополам', bis: 'Это биссектриса: делит угол пополам', hgt: 'Это высота: падает под 90°' }
const ask6 = (k: 'med' | 'bis' | 'hgt', word: string) => ({ prompt: <>Нажми на <HandUnderline c={C.purple}>{word}</HandUnderline></>, spec: cev(['med', 'bis', 'hgt'], true), answers: [k], ok: WHY6[k], why: (id: string) => WHY6[id] })
const L6: Scene[] = [
    {
        title: 'Три отрезка из вершины', next: 'Три отрезка вижу', parts: [
            { t: 'say', text: 'Из вершины A выходят три особых отрезка', keep: true },
            deck(cev([]), [
                upd(cev(['med'])),
                line(<><Mk c={C.blue}>Медиана</Mk> делит сторону пополам</>),
                ack('Понял, медиана делит сторону пополам'),
                upd(cev(['med', 'bis'])),
                line(<><Mk c={C.orange}>Биссектриса</Mk> делит угол пополам</>),
                ack('Понял, биссектриса делит угол пополам'),
                upd(cev(['med', 'bis', 'hgt'])),
                line(<><Mk c={C.green}>Высота</Mk> падает под прямым углом</>),
                ack('Понял, высота стоит под 90°'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Сторона 10: медиана делит её на 5 и 5', 'Угол 80°: биссектриса делит его на 40° и 40°', 'Высота: угол с основанием 90°'] },
            taps('Найди отрезок', [ask6('hgt', 'высоту'), ask6('med', 'медиану'), ask6('bis', 'биссектрису')]),
        ],
    },
    {
        title: 'Тупой угол', next: 'Высота снаружи', parts: [
            { t: 'say', text: 'В тупоугольном треугольнике высота хитрая', keep: true },
            deck({ ...obtuse(), segs: (obtuse().segs ?? []).slice(0, 3), angs: [], names: { A: [0, -16], B: [-8, 16], C: [-6, 18] } }, [
                line(<>Опустим высоту из <Mk c={C.green}>A</Mk> на сторону BC</>),
                upd(obtuse()),
                line(<>Она упала на <Mk c={C.teal}>продолжение</Mk> стороны</>),
                choice({ prompt: 'Куда упала высота?', options: ['На продолжение стороны', 'Внутрь треугольника', 'Мимо листа', 'В соседний класс'], correct: 'На продолжение стороны', hint: 'Угол C тупой, высота уходит наружу', compact: true }),
                ack('Понял, у тупого угла высота выходит наружу'),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['В прямоугольном треугольнике катет — это уже высота', 'В тупоугольном высота падает на продолжение стороны'] },
        ],
    },
]
export const PLAN_CEVIANS: SceneLesson = {
    question: 'Медиана, биссектриса и высота',
    mascot: 'Медиана, биссектриса, высота',
    last: 'Три отрезка освоены',
    scenes: L6,
    trials: [
        trial('Медиана', 'Сторона BC равна $12$, AM — медиана. Чему равна BM?', ['$6$', '$12$', '$4$', '$24$'], '$6$', 'Медиана делит сторону пополам'),
        trial('Биссектриса', 'Угол A равен $70°$, AL — биссектриса. Чему равен угол BAL?', ['$35°$', '$70°$', '$140°$', '$20°$'], '$35°$', 'Биссектриса делит угол пополам'),
        trial('Высота', 'AH — высота. Чему равен угол AHB?', ['$90°$', '$45°$', '$180°$', '$60°$'], '$90°$', 'Высота перпендикулярна стороне'),
        figTrial('Что это?', 'Что за отрезок проведён из A?', ['Медиана', 'Биссектриса', 'Высота', 'Диагональ'], 'Медиана', 'Две чёрточки: стороны равны', cev(['med'])),
        figTrial('Что это?', 'Что за отрезок проведён из A?', ['Биссектриса', 'Медиана', 'Высота', 'Диагональ'], 'Биссектриса', 'Две одинаковые дужки: углы равны', cev(['bis'])),
        figTrial('Что это?', 'Что за отрезок проведён из A?', ['Высота', 'Медиана', 'Биссектриса', 'Диагональ'], 'Высота', 'Квадратик прямого угла', cev(['hgt'])),
        figTrial('Тупой', 'Куда упала высота из A?', ['На продолжение стороны', 'Внутрь', 'Совпала с BC', 'Исчезла'], 'На продолжение стороны', 'Угол C тупой', obtuse()),
        dessert('Что ты делишь пополам?', ['Сторону и перемену', 'Угол и пиццу', 'Страх и радость на ЕГЭ', 'Всё, но по справедливости']),
    ],
}

// ===== 7. Равнобедренный и равносторонний =====
const iso = (deg: number, o: { feet?: boolean; ticks?: boolean; labels?: boolean; bd?: boolean; names?: boolean } = {}): FSpec => {
    const A: P2 = [70, 225], Cc: P2 = [230, 225], D: P2 = [150, 225]
    const B: P2 = [150, 225 - 80 * Math.tan(deg * Math.PI / 180)]
    const angs: FAng[] = []
    if (o.labels) angs.push({ at: 'A', a: 'C', b: 'B', c: C.blue, r: 28, label: `${deg}°`, id: 'A' }, { at: 'C', a: 'B', b: 'A', c: C.blue, r: 28, label: `${deg}°`, id: 'C' }, { at: 'B', a: 'A', b: 'C', c: C.orange, r: 24, label: `${180 - 2 * deg}°` })
    return {
        vb: [300, 250], pts: { A, B, C: Cc, D },
        segs: [{ a: 'A', b: 'B', c: o.ticks ? C.orange : undefined }, { a: 'B', b: 'C', c: o.ticks ? C.orange : undefined }, { a: 'A', b: 'C', c: o.ticks ? C.blue : undefined }, ...(o.bd ? [{ a: 'B', b: 'D', c: C.purple, w: 4 }] : [])],
        ticks: o.ticks ? [{ a: 'A', b: 'B', n: 1, c: C.orange }, { a: 'B', b: 'C', n: 1, c: C.orange }] : [],
        angs,
        names: { A: [-8, 16], B: [0, -15], C: [8, 16], D: o.bd ? [0, 18] : null },
    }
}
const isoFix = (): FSpec => ({ ...iso(62, { ticks: true }), segs: [{ a: 'A', b: 'B', id: 'side1' }, { a: 'B', b: 'C', id: 'side2' }, { a: 'A', b: 'C', id: 'base' }] })
const WHY7: Record<string, string> = { side1: 'Боковая сторона: одна из равных', side2: 'Боковая сторона: одна из равных', base: 'Основание: третья сторона' }
const isoBD = (): FSpec => {
    const s = iso(62, { ticks: true, bd: true })
    return { ...s, angs: [{ at: 'D', a: 'B', b: 'C', c: C.green, right: true }, { at: 'B', a: 'A', b: 'D', c: C.teal, arcs: 1, r: 26 }, { at: 'B', a: 'D', b: 'C', c: C.teal, arcs: 1, r: 26 }], ticks: [...(s.ticks ?? []), { a: 'A', b: 'D', n: 2, c: C.green }, { a: 'D', b: 'C', n: 2, c: C.green }] }
}
const equi = (labels = false): FSpec => {
    const A: P2 = [60, 215], Bp: P2 = [240, 215], Cc: P2 = polar(A, 180, 60)
    const cc: P2 = [150, 215 - 180 * Math.sin(Math.PI / 3)]
    void Cc
    return {
        vb: [300, 250], pts: { A, B: Bp, C: cc }, segs: [{ a: 'A', b: 'B' }, { a: 'B', b: 'C' }, { a: 'C', b: 'A' }],
        ticks: [{ a: 'A', b: 'B', n: 1, c: C.orange }, { a: 'B', b: 'C', n: 1, c: C.orange }, { a: 'C', b: 'A', n: 1, c: C.orange }],
        angs: labels ? [{ at: 'A', a: 'B', b: 'C', c: C.blue, r: 26, label: '60°' }, { at: 'B', a: 'C', b: 'A', c: C.blue, r: 26, label: '60°' }, { at: 'C', a: 'A', b: 'B', c: C.blue, r: 26, label: '60°' }] : [],
        names: { A: [-8, 16], B: [8, 16], C: [0, -15] },
    }
}
const L7: Scene[] = [
    {
        title: 'Равнобедренный', next: 'Равнобедренный вижу', parts: [
            { t: 'say', text: 'Две стороны равны — равнобедренный', keep: true },
            taps('Найди сторону', [
                { prompt: <>Нажми на <HandUnderline c={C.purple}>основание</HandUnderline></>, spec: isoFix(), answers: ['base'], ok: WHY7.base, why: (id) => WHY7[id] },
                { prompt: <>Нажми на <HandUnderline c={C.purple}>боковую</HandUnderline> сторону</>, spec: isoFix(), answers: ['side1'], ok: WHY7.side1, why: (id) => (id === 'side2' ? 'Тоже боковая, подойдёт любая' : WHY7[id]) },
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Две равные стороны — боковые', 'Третья сторона — основание'] },
            { t: 'ack', label: 'Понял, две боковые и основание' },
        ],
    },
    {
        title: 'Углы при основании', next: 'Углы равны', parts: [
            { t: 'say', text: 'Тяни вершину и смотри на углы при основании', keep: true },
            slider({
                build: (v) => iso(v, { ticks: true, labels: true }), range: [20, 70], step: 5, init: 45,
                caption: (v) => <><span style={{ color: C.blue }}>{v}°</span> = <span style={{ color: C.blue }}>{v}°</span>, а сверху <span style={{ color: C.orange }}>{180 - 2 * v}°</span></>,
                goals: [
                    { text: 'Сделай углы при основании по 40°', ok: (v) => v === 40, note: '40° и 40°: сверху 100°' },
                    { text: 'А теперь по 65°', ok: (v) => v === 65, note: '65° и 65°: сверху 50°' },
                ],
            }),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['Углы при основании равны', '40° и 40°, сверху 100°', 'Сумма трёх углов всегда 180°'] },
            { t: 'ack', label: 'Понял, углы при основании равны' },
        ],
    },
    {
        title: 'Три в одном', next: 'Три в одном понял', parts: [
            { t: 'say', text: 'Проведи отрезок BD к основанию', keep: true },
            deck(iso(62, { ticks: true }), [
                upd({ ...isoBD() }),
                line(<>Он делит основание <Mk c={C.green}>пополам</Mk>: медиана</>),
                line(<>Угол при D прямой: <Mk c={C.green}>высота</Mk></>),
                line(<>И угол B делит пополам: <Mk c={C.teal}>биссектриса</Mk></>),
                ack('Понял, BD — и медиана, и высота, и биссектриса'),
                choice({ prompt: 'BD — высота. Что ещё?', options: ['Медиана и биссектриса', 'Только высота', 'Диагональ', 'Ничего'], correct: 'Медиана и биссектриса', hint: 'В равнобедренном треугольнике все три совпадают', compact: true }),
                choice({ prompt: 'Основание 10, BD — высота. Чему равно AD?', options: ['5', '10', '20', '2,5'], correct: '5', hint: 'Высота здесь и медиана: делит основание пополам', compact: true }),
            ]),
            { t: 'remember', title: 'ЗАПОМНИ', lines: ['В равнобедренном треугольнике отрезок к основанию из вершины — сразу три', 'Медиана, высота и биссектриса'] },
        ],
    },
    {
        title: 'Равносторонний', next: 'Равносторонний понял', parts: [
            { t: 'say', text: 'Все три стороны равны — равносторонний', keep: true },
            deck(equi(false), [
                line(<>Три угла равны. Сумма <Mk c={C.blue}>180°</Mk></>),
                choice({ prompt: '180° разделить на 3 угла. Каждый?', options: ['60°', '45°', '90°', '30°'], correct: '60°', hint: '180 ÷ 3', compact: true }),
                upd(equi(true)),
                ack('Понял, в равностороннем каждый угол 60°'),
                choice({ prompt: 'Сторона равностороннего 7. Периметр?', options: ['21', '14', '49', '28'], correct: '21', hint: '7 + 7 + 7', compact: true }),
            ]),
            { t: 'choice', rounds: [{ prompt: 'Нужно найти угол равностороннего. Что делаем?', options: ['180 делим на 3', 'Измеряем транспортиром', 'Спрашиваем соседа', 'Рисуем ещё треугольник'], correct: '180 делим на 3', hint: 'Три равных угла в сумме дают 180°', compact: true }] },
        ],
    },
]
export const PLAN_ISOSCELES: SceneLesson = {
    question: 'Равнобедренный и равносторонний треугольники',
    mascot: 'Равнобедренный треугольник',
    last: 'Треугольники покорены',
    scenes: L7,
    trials: [
        trial('Стороны', 'В равнобедренном треугольнике равны', ['Две боковые стороны', 'Основание и угол', 'Все углы', 'Все стороны'], 'Две боковые стороны', 'Бедро — боковая сторона'),
        figTrial('Углы', 'Углы при основании по 50°. Угол при вершине?', ['$80°$', '$50°$', '$100°$', '$130°$'], '$80°$', '180° − 50° − 50°', iso(50, { ticks: true })),
        figTrial('Углы', 'Угол при вершине 100°. Угол при основании?', ['$40°$', '$80°$', '$100°$', '$50°$'], '$40°$', '(180° − 100°) ÷ 2', iso(40, { ticks: true })),
        trial('Три в одном', 'BD — медиана к основанию равнобедренного треугольника. Чему равен угол ADB?', ['$90°$', '$45°$', '$60°$', '$180°$'], '$90°$', 'Медиана здесь ещё и высота'),
        trial('Три в одном', 'Угол при вершине $80°$, BD — высота к основанию. Чему равен угол ABD?', ['$40°$', '$80°$', '$90°$', '$20°$'], '$40°$', 'BD ещё и биссектриса'),
        figTrial('Равносторонний', 'Чему равен каждый угол?', ['$60°$', '$90°$', '$45°$', '$120°$'], '$60°$', '180 ÷ 3', equi(false)),
        trial('Равносторонний', 'Периметр равностороннего треугольника со стороной $9$', ['$27$', '$18$', '$81$', '$36$'], '$27$', '9 + 9 + 9'),
        dessert('Какой ты на уроке?', ['Равнобедренный: обе ноги под партой', 'Равносторонний: всё поровну', 'Высота, медиана и биссектриса в одном', 'Тот, кто вовремя сдал тетрадь']),
    ],
}

void EDGE; void tap
