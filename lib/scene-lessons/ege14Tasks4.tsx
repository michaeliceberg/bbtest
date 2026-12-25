'use client'

// ЕГЭ №14, задача 4 из видео (1:21:06): правильная треугольная пирамида SABC, плоскости MNK и SBC параллельны.
// Признак параллельности плоскостей + обратная теорема о пропорциональных отрезках.

import { useEffect } from 'react'
import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, line, makeStory, mid, SolidFig, T,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type Solid, type Story, type V3,
  STD_VIEW,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'

// Правильная треугольная пирамида SABC (основание — равносторонний треугольник со стороной 1, чертёж схематичный)
const pyramid3 = (h = 0.8, size = 240): Solid => {
    const V: Record<string, V3> = { A: [0, 0, 0], B: [1, 0, 0], C: [0.5, 0.866, 0], S: [0.5, 0.2887, h] }
    return {
        V, size, view: STD_VIEW.pyr3,
        faces: [['A', 'B', 'C'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'A']],
        edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C']],
        off: { A: [-14, 12], B: [14, 12], C: [14, -4], S: [0, -16] },
    }
}
const P0 = pyramid3()
const PYR = { ...P0, off: { ...P0.off, O: [16, 10] as [number, number], M: [0, 17] as [number, number], N: [-17, -2] as [number, number], K: [-16, -2] as [number, number] } }
const Vp = PYR.V
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const EX: Record<string, V3> = { O: [0.5, 0.2887, 0], M: lerp3(Vp.A, Vp.B, 0.25), N: lerp3(Vp.A, Vp.C, 0.25), K: lerp3(Vp.A, Vp.S, 0.25) }
const ALL = ['A', 'B', 'C', 'S', 'O', 'M', 'N', 'K']
const DOTS = [{ at: 'O', color: C_FIND }, { at: 'M', color: C_GREEN }, { at: 'N', color: C_GREEN }, { at: 'K', color: C_GREEN }]
const SEG_SO = { a: 'S', b: 'O', color: C_FIND, dash: true }
const SEG_MN = { a: 'M', b: 'N', color: C_FIRST }
const SEG_MK = { a: 'M', b: 'K', color: C_SECOND }
const SEG_NK = { a: 'N', b: 'K', color: C_PLANE, w: 4 }
const SEG_BC = { a: 'B', b: 'C', color: C_FIRST }
const SEG_SB = { a: 'S', b: 'B', color: C_SECOND }
const FLOOR = { pts: ['A', 'B', 'C'], color: C_PLANE, op: 0.2 }
const PL_MNK = { pts: ['M', 'N', 'K'], color: C_FIRST, op: 0.35 }
const PL_SBC = { pts: ['S', 'B', 'C'], color: C_SECOND, op: 0.3 }

const COND4 = '{{c|В правильной треугольной пирамиде $SABC$ сторона основания $AB$ равна $12$, а высота $SO$ равна $1$.}}\n{{m|На рёбрах $AB$, $AC$ и $SA$ отмечены точки $M$, $N$ и $K$ соответственно, причём $AM = AN = 3$ и $AK = \\tfrac{7}{4}$.}}\n{{a|а) Докажите, что плоскости $MNK$ и $SBC$ параллельны.}}'
const COL4 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const s0 = makeStory(), s1 = makeStory(), s2 = makeStory()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['Нужно: MNK параллельна SBC', 'Две пересекающиеся прямые параллельны двум другим']
const PB = ['$AM = 3$, $MB = 9$', '$AN = 3$, $NC = 9$', '$AK = \\frac{7}{4}$, $KS = \\frac{21}{4}$']

const task4Scenes: Scene[] = [
    condDraw3({
        text: COND4, colors: COL4, st: s0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C'] }, wait: 2300 },
                { patch: { letters: ['A', 'B', 'C', 'S'] }, wait: 2000 },
                { step: ch(rd('Куда падает высота правильной пирамиды?', ['В центр треугольника', 'В вершину A', 'В середину AB'], 'Пирамида правильная: высота падает в центр основания', 'Высота SO падает в центр O')), wait: 400 },
                { patch: { letters: ['A', 'B', 'C', 'S', 'O'], dots: [DOTS[0]], segs: [SEG_SO] }, wait: 1800 },
            ],
            m: [
                { patch: { letters: ['A', 'B', 'C', 'S', 'O', 'M', 'N'], dots: [DOTS[0], DOTS[1], DOTS[2]] }, wait: 1800 },
                { step: ch(rd('Чтобы найти, где K, найдём SA. Чему равно AO — две трети высоты треугольника?', ['$4\\sqrt{3}$', '$6\\sqrt{3}$', '$12$'], 'Высота треугольника со стороной 12 равна $6\\sqrt{3}$, берём две трети', 'AO = 4√3')), wait: 300 },
                { step: ch(rd('В △SOA катеты 1 и $4\\sqrt{3}$. Чему равна SA?', ['$7$', '$49$', '$\\sqrt{47}$'], '$1 + 48 = 49$, корень равен 7', 'SA = 7')), wait: 300 },
                { patch: { letters: ALL, dots: DOTS }, wait: 1800 },
            ],
            a: [
                { patch: { polys: [FLOOR, PL_MNK, PL_SBC], segs: [SEG_SO] }, wait: 2200 },
            ],
        },
    }),
    {
        title: 'Что нужно найти', next: 'Ищу параллельные прямые', parts: [
            { t: 'say', text: 'Докажем: MNK параллельна SBC', keep: true },
            padPart(pa, PA),
            fig(s1, { solid: PYR, extra: EX, letters: ALL, dots: DOTS, polys: [FLOOR, PL_MNK, PL_SBC], segs: [SEG_SO] }, 800),
            deck(
                line(<>В плоскости <Mk c={C_FIRST}>MNK</Mk> нужны две прямые, параллельные прямым в <Mk c={C_SECOND}>SBC</Mk></>, 2800),
                pf(pa, PA, [1]),
                askTap({
                    st: s1, solid: PYR, extra: EX, prompt: <>Нажми на сторону MNK, которая может быть параллельна <Mk c={C_FIRST}>BC</Mk></>,
                    targets: [T('M', 'N'), T('M', 'K'), T('N', 'K')], answers: [0],
                    patch: () => ({ segs: [SEG_SO, SEG_MN, SEG_BC] }),
                    ok: () => 'MN и BC обе лежат в основании',
                    why: () => 'Эта сторона уходит вверх. Ищем MN',
                }),
                askTap({
                    st: s1, solid: PYR, extra: EX, prompt: <>А какая может быть параллельна <Mk c={C_SECOND}>SB</Mk>?</>,
                    targets: [T('M', 'N'), T('M', 'K'), T('N', 'K')], answers: [1],
                    patch: () => ({ segs: [SEG_SO, SEG_MN, SEG_BC, SEG_MK, SEG_SB] }),
                    ok: () => 'MK и SB обе лежат в грани SAB',
                    why: () => 'Эта сторона не в грани SAB. Ищем MK',
                }),
                pf(pa, [...PA, 'Докажем: MN и BC', 'Докажем: MK и SB'], [2, 3]),
            ),
        ],
    },
    {
        title: 'Отношения отрезков', next: 'Обе пары параллельны', parts: [
            { t: 'say', text: 'Сравним отношения', keep: true },
            padPart(pb, PB),
            fig(s2, { solid: PYR, extra: EX, letters: ALL, dots: DOTS, polys: [{ pts: ['A', 'B', 'C'], color: C_FIRST, op: 0.2 }], segs: [SEG_SO, SEG_MN, SEG_BC] }, 800),
            deck(
                pf(pb, PB, [0, 1]),
                ch(rd('Чему равно AM : MB в треугольнике ABC?', ['1 : 3', '1 : 4', '3 : 1'], 'AM = 3, MB = 12 − 3 = 9', 'AM : MB = 1 : 3')),
                ch(rd('А чему равно AN : NC?', ['1 : 3', '1 : 4', '3 : 1'], 'AN = 3, NC = 9', 'AN : NC = 1 : 3')),
                ch(rd('Отношения равны. Значит, MN и BC…', ['Параллельны', 'Перпендикулярны', 'Равны'], 'Обратная теорема о пропорциональных отрезках', 'MN параллельна BC')),
                pf(pb, [...PB, 'MN параллельна BC'], [2]),
                { k: 'silent', render: (d) => <Switch st={s2} done={d} /> },
                ch(rd('Теперь грань SAB. Чему равно AK : KS?', ['1 : 3', '1 : 4', '3 : 1'], 'AK = 7/4, KS = 7 − 7/4 = 21/4', 'AK : KS = 1 : 3')),
                ch(rd('AM : MB = AK : KS. Значит, MK и SB…', ['Параллельны', 'Перпендикулярны', 'Равны'], 'Та же обратная теорема в треугольнике ASB', 'MK параллельна SB')),
                pf(pb, [...PB, 'MN параллельна BC', 'MK параллельна SB'], [2, 3]),
            ),
        ],
    },
    {
        title: 'Вывод по признаку', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'MN параллельна BC, MK параллельна SB', keep: true },
            padPart(pa, [...PA, 'MN параллельна BC', 'MK параллельна SB'], [1, 2, 3]),
            fig(s1, { solid: PYR, extra: EX, letters: ALL, dots: DOTS, polys: [FLOOR, PL_MNK, PL_SBC], segs: [SEG_SO, SEG_MN, SEG_BC, SEG_MK, SEG_SB] }, 800),
            deck(
                ch(rd('MN и MK пересекаются в точке M. Две пересекающиеся прямые плоскости MNK параллельны двум прямым плоскости SBC. Плоскости…', ['Параллельны', 'Перпендикулярны', 'Пересекаются'], 'Признак параллельности плоскостей', 'MNK параллельна SBC')),
            ),
            { t: 'remember', title: 'ПРИЗНАК', lines: ['Две пересекающиеся прямые одной плоскости', 'параллельны двум прямым другой —', 'плоскости параллельны'] },
        ],
    },
]

// Переключаем подсветку на грань SAB (молча), чертёж не перерисовывается
const Switch = ({ st, done }: { st: Story; done: () => void }) => {
    useEffect(() => {
        st.set({ polys: [{ pts: ['A', 'B', 'S'], color: C_SECOND, op: 0.2 }], segs: [SEG_SO, SEG_MK, SEG_SB] })
        const t = setTimeout(done, 1200)
        return () => clearTimeout(t)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return null
}

export const E14_TASK4: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида MNK параллельна SBC',
    mascot: 'Пропорции и параллельные плоскости',
    last: 'Задача 4 решена',
    scenes: task4Scenes,
    trials: [
        t1('N и K — середины AC и AS. Чему параллельна NK?', ['SC', 'SB', 'BC'], 'SC', 'NK — средняя линия треугольника ASC', wrap(<SolidFig solid={PYR} extra={{ N: mid(Vp.A, Vp.C), K: mid(Vp.A, Vp.S) }} letters={['A', 'B', 'C', 'S', 'N', 'K']} polys={[FLOOR]} segs={[{ a: 'N', b: 'K', color: C_FIRST }, { a: 'S', b: 'C', color: C_SECOND }]} />)),
        t1('AM : MB = AN : NC = 1 : 2. Чему параллельна MN?', ['BC', 'SA', 'SB'], 'BC', 'Обратная теорема о пропорциональных отрезках в треугольнике ABC', wrap(<SolidFig solid={PYR} extra={{ M: lerp3(Vp.A, Vp.B, 1 / 3), N: lerp3(Vp.A, Vp.C, 1 / 3) }} letters={['A', 'B', 'C', 'S', 'M', 'N']} polys={[FLOOR]} segs={[{ a: 'M', b: 'N', color: C_FIRST }, { a: 'B', b: 'C', color: C_SECOND }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Как ты после этой пирамиды?', options: ['Плоскости параллельны, я спокоен', 'Пропорции сошлись, жизнь тоже', 'Признак есть, паники нет', 'Мы с баллами теперь в одной плоскости'], answer: 'Плоскости параллельны, я спокоен', hint: '', allCorrect: true, noHint: true },
    ],
}
void HandUnderline
