'use client'

// ЕГЭ №14, задача 9 из видео (3:38:00): правильная четырёхугольная пирамида SABCD, AB : SB = 1 : √2, плоскость α через D перпендикулярна SB.
// а) B и S равноудалены от плоскости ADM; б) расстояние от B до ADM: параллельная прямая, перпендикуляр QT, равносторонний треугольник SPQ.

import type { Scene } from '@/components/geometry/scene-engine'
import { HandUnderline, Mk } from '@/components/geometry/plot-kit'
import type { SceneLesson } from './types'
import {
    askTap, deck, fig, figOf, line, makeStory, mid, pause as pause0, SolidFig, T, upd,
    C_FIRST, C_FIND, C_GREEN, C_PLANE, C_SECOND,
    type Solid, type V3,
  STD_VIEW,
} from './stereoKit'
import { ch, condDraw3, padPart, pf, rd, t1, wrap, type PadState } from './ege14Tasks'
import { FlatTri, type FlatProps } from './ege14Tasks5'

// Пирамида: основание — квадрат (AD спереди, BC сзади), S над центром O.
const PYR: Solid = {
    V: { A: [0, 0, 0], D: [1, 0, 0], C: [1, 0.7, 0], B: [0, 0.7, 0], S: [0.5, 0.35, 0.8] },
    size: 230, view: STD_VIEW.pyr4,
    faces: [['A', 'D', 'C', 'B'], ['S', 'A', 'D'], ['S', 'D', 'C'], ['S', 'C', 'B'], ['S', 'B', 'A']],
    edges: [['A', 'D'], ['D', 'C'], ['C', 'B'], ['B', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D']],
    off: { A: [-12, 13], D: [14, 13], C: [15, -6], B: [-12, -8], S: [0, -14], O: [4, 15], M: [-15, -4], K: [12, -8] },
}
const Vp = PYR.V
const EX: Record<string, V3> = { O: [0.5, 0.35, 0], M: mid(Vp.S, Vp.B), K: mid(Vp.D, mid(Vp.S, Vp.B)) }
const DM = { at: 'M', color: C_GREEN }, DK = { at: 'K', color: C_FIND }, DO = { at: 'O', color: C_FIRST }
const SEG_SO = { a: 'S', b: 'O', color: C_FIRST, w: 5 }
const SEG_AC = { a: 'A', b: 'C', color: C_SECOND, w: 6 }
const SEG_BD = { a: 'B', b: 'D', color: C_PLANE, w: 4 }
const SEG_SB = { a: 'S', b: 'B', color: C_FIRST, w: 6 }
const SEG_DMS = { a: 'D', b: 'M', color: C_GREEN, w: 6 }
const SEG_OK = { a: 'O', b: 'K', color: C_FIND, w: 6 }
const TRI_SDB = { pts: ['S', 'D', 'B'], color: C_PLANE, op: 0.22 }
const T1 = { at: mid(Vp.A, Vp.D), text: '1', dy: 17, small: true }
const TSB = { at: mid(Vp.S, Vp.B), text: '√2', dx: -17, dy: -2, small: true }
const BASE = ['A', 'B', 'C', 'D', 'S']

const COND9 = '{{c|Сторона основания правильной четырёхугольной пирамиды $SABCD$ относится к боковому ребру как $1 : \\sqrt{2}$.}}\n{{m|Через вершину $D$ проведена плоскость $\\alpha$, перпендикулярная ребру $SB$ и пересекающая его в точке $M$.}}\n{{a|а) Докажите, что $M$ — середина $SB$.}}'
const COL9 = { c: C_SECOND, m: C_GREEN, a: C_FIND }

const w0 = makeStory(), w1 = makeStory(), w3 = makeStory(), w4 = makeStory(), w5 = makeStory()
const fa = makeStory<FlatProps>(), fb = makeStory<FlatProps>()
const pa = makeStory<PadState>(), pb = makeStory<PadState>()
const PA = ['AB : SB = 1 : √2', 'α ⊥ SB']

// Плоскость SDB: равносторонний треугольник со стороной 2; O — середина DB, M — середина SB, K — середина DM
const S3 = Math.sqrt(3)
const SDB_PTS: Record<string, [number, number]> = { D: [0, 0], B: [2, 0], S: [1, S3], O: [1, 0], M: [1.5, S3 / 2], K: [0.75, S3 / 4] }
const SDB0: FlatProps = { pts: SDB_PTS, order: ['D', 'B', 'S'], extra: ['O', 'M', 'K'] }
const DBM0: FlatProps = { pts: SDB_PTS, order: ['D', 'B', 'M'], extra: ['O', 'K'], right: 'M' }

const task9Scenes: Scene[] = [
    condDraw3({
        text: COND9, colors: COL9, st: w0, next: 'Погнали решать',
        beats: {
            c: [
                { patch: { solid: PYR, extra: EX, letters: [] }, wait: 1500 },
                { patch: { letters: ['A', 'B', 'C', 'D'] }, wait: 2300 },
                { patch: { letters: BASE, texts: [T1, TSB] }, wait: 1800 },
                { step: ch(rd('Какая фигура лежит в основании правильной пирамиды?', ['Квадрат', 'Ромб', 'Прямоугольник'], 'У правильной четырёхугольной пирамиды в основании квадрат', 'В основании квадрат')), wait: 300 },
            ],
            m: [
                { patch: { letters: [...BASE, 'M'], dots: [DM], segs: [SEG_SB, SEG_DMS], texts: [T1, TSB] }, wait: 2200 },
            ],
            a: [
                { patch: { segs: [SEG_SB], texts: [T1, TSB] }, wait: 1500 },
            ],
        },
    }),
    {
        title: 'Треугольник SDB', next: 'Доказываю пункт а)', parts: [
            { t: 'say', text: 'Что мы знаем про SB и DM', keep: true },
            padPart(pa, PA),
            fig(w1, { solid: PYR, extra: EX, letters: [...BASE, 'M'], dots: [DM], segs: [SEG_SB, SEG_DMS] }, 800),
            deck(
                ch(rd('SB перпендикулярна плоскости α, а DM лежит в α. Значит SB и DM…', ['Перпендикулярны', 'Параллельны', 'Равны'], 'Прямая, перпендикулярная плоскости, перпендикулярна любой прямой в ней', 'SB ⊥ DM')),
                pf(pa, [...PA, 'SB ⊥ DM'], [2]),
                ch(rd('Чему равна диагональ BD квадрата со стороной 1?', ['$\\sqrt{2}$', '$2$', '$1$'], 'Диагональ квадрата — сторона на корень из двух', 'BD = √2')),
                pf(pa, [...PA, 'SB ⊥ DM', 'BD = √2, SB = SD = √2'], [2]),
                upd(w1, { polys: [TRI_SDB], segs: [SEG_SB, SEG_DMS, SEG_BD] }),
                ch(rd('SB, SD и BD равны. Значит △SDB…', ['Равносторонний', 'Прямоугольный', 'Тупоугольный'], 'Три стороны по √2', 'SDB — равносторонний')),
                pf(pa, [...PA, 'SB ⊥ DM', '△SDB равносторонний'], [2]),
            ),
        ],
    },
    {
        title: 'Пункт а)', next: 'Пункт а) готов', parts: [
            { t: 'say', text: 'DM — высота равностороннего треугольника', keep: true },
            padPart(pa, [...PA, 'SB ⊥ DM', '△SDB равносторонний']),
            fig(w3, { solid: PYR, extra: EX, letters: [...BASE, 'M'], dots: [DM], segs: [SEG_SB, SEG_DMS, SEG_BD], polys: [TRI_SDB] }, 800),
            deck(
                ch(rd('В равностороннем треугольнике высота DM — это ещё и…', ['Медиана', 'Диагональ', 'Радиус'], 'В равностороннем высота, медиана и биссектриса совпадают', 'DM — ещё и медиана')),
                ch(rd('Медиана DM делит SB пополам. Значит M — это…', ['Середина SB', 'Точка B', 'Точка S'], 'Медиана идёт в середину стороны', 'M — середина SB')),
            ),
        ],
    },
    {
        title: 'Пункт б): общий перпендикуляр', next: 'Строю перпендикуляр', parts: [
            { t: 'say', text: 'б) Расстояние между AC и DM, SO = 6', keep: true },
            padPart(pb, ['M — середина SB', 'SO = 6']),
            fig(w4, { solid: PYR, extra: EX, letters: [...BASE, 'M', 'O'], dots: [DM, DO], segs: [SEG_AC, SEG_BD, SEG_DMS, SEG_SO], polys: [TRI_SDB] }, 800),
            deck(
                ch(rd('AC лежит в основании, DM — в плоскости SDB. Эти прямые…', ['Скрещиваются', 'Пересекаются', 'Параллельны'], 'Не пересекаются и не параллельны', 'AC и DM скрещиваются')),
                ch(rd('Расстояние между скрещивающимися прямыми — это длина…', ['Общего перпендикуляра', 'Любого отрезка между ними', 'Диагонали'], 'Отрезок, перпендикулярный обеим прямым', 'Нужен общий перпендикуляр')),
                ch(rd('Диагонали квадрата AC и BD…', ['Перпендикулярны', 'Параллельны', 'Равны по углу 45°'], 'В квадрате диагонали пересекаются под прямым углом', 'AC ⊥ BD')),
                ch(rd('Ещё AC ⊥ SO, ведь SO — высота. Значит AC перпендикулярна…', ['Плоскости SDB', 'Только BD', 'Плоскости ABC'], 'AC перпендикулярна двум пересекающимся прямым BD и SO плоскости SDB', 'AC ⊥ плоскости SDB')),
                pf(pb, ['M — середина SB', 'SO = 6', 'AC ⊥ плоскости SDB'], [2]),
                ch(rd('DM лежит в плоскости SDB. Значит AC и DM…', ['Перпендикулярны', 'Параллельны', 'Пересекаются'], 'Перпендикуляр к плоскости перпендикулярен любой её прямой', 'AC ⊥ DM')),
            ),
        ],
    },
    {
        title: 'Отрезок OK', next: 'Считаю расстояние', parts: [
            { t: 'say', text: 'Проведём OK параллельно BM', keep: true },
            padPart(pb, ['AC ⊥ плоскости SDB', 'SO = 6']),
            fig(w5, { solid: PYR, extra: EX, letters: [...BASE, 'M', 'O', 'K'], dots: [DM, DO, DK], segs: [SEG_AC, SEG_BD, SEG_DMS, SEG_SO, SEG_OK], polys: [TRI_SDB] }, 800),
            deck(
                askTap({
                    st: w5, solid: PYR, extra: EX, prompt: <>Нажми на отрезок, <HandUnderline c={C_FIND}>перпендикулярный</HandUnderline> и AC, и DM</>,
                    targets: [T('O', 'K'), T('S', 'O'), T('O', 'D')], answers: [0],
                    patch: () => ({ segs: [SEG_AC, SEG_BD, SEG_DMS, SEG_SO, { ...SEG_OK, w: 8 }] }),
                    ok: () => 'OK параллельна BM, а BM ⊥ DM: значит OK ⊥ DM',
                    why: () => 'Этот отрезок не перпендикулярен обеим прямым. Ищем OK',
                }),
                ch(rd('OK лежит в плоскости SDB, а AC ей перпендикулярна. Значит OK и AC…', ['Перпендикулярны', 'Параллельны', 'Равны'], 'AC перпендикулярна любой прямой плоскости SDB', 'OK ⊥ AC')),
                pf(pb, ['AC ⊥ плоскости SDB', 'SO = 6', 'OK — общий перпендикуляр'], [2]),
            ),
        ],
    },
    {
        title: 'Длина OK', next: 'Задача решена', parts: [
            { t: 'say', text: 'Найдём OK в плоскости SDB', keep: true },
            padPart(pb, ['SO = 6', 'OK — общий перпендикуляр']),
            figOf(fa, SDB0, (p) => <FlatTri {...p} />, 800),
            deck(
                upd(fa, { sides: [{ a: 'S', b: 'O', color: C_FIRST, label: '6' }] }),
                ch(rd('SO = 6 — высота равностороннего треугольника. Чему равна его сторона?', ['$4\\sqrt{3}$', '$12$', '$6$'], 'Сторона на корень из трёх, делим на два: $a\\sqrt{3} = 12$', 'Сторона 4√3')),
                pf(pb, ['SO = 6', 'Сторона △SDB = 4√3'], [1]),
                ch(rd('BM — половина стороны SB. Чему равна BM?', ['$2\\sqrt{3}$', '$4\\sqrt{3}$', '$\\sqrt{3}$'], 'Половина от $4\\sqrt{3}$', 'BM = 2√3')),
                pf(pb, ['SO = 6', 'BM = 2√3'], [1]),
            ),
            figOf(fb, DBM0, (p) => <FlatTri {...p} />, 800),
            deck(
                upd(fb, { sides: [{ a: 'O', b: 'K', color: C_FIND, label: '?' }, { a: 'B', b: 'M', color: C_FIRST, label: '2√3' }] }),
                ch(rd('O и K — середины DB и DM. Значит OK — средняя линия. Чему равна OK?', ['$\\sqrt{3}$', '$2\\sqrt{3}$', '$3$'], 'Средняя линия равна половине стороны BM', 'OK = √3')),
                pf(pb, ['BM = 2√3', 'OK = √3'], [1]),
                ch(rd('Расстояние между AC и DM равно…', ['$\\sqrt{3}$', '$2\\sqrt{3}$', '$3$'], 'Длина общего перпендикуляра OK', 'Ответ: √3')),
            ),
            { t: 'remember', title: 'РАССТОЯНИЕ МЕЖДУ СКРЕЩИВАЮЩИМИСЯ', lines: ['Ищем отрезок, перпендикулярный обеим прямым', 'Его длина — расстояние между прямыми', 'Длину находим из подходящего треугольника'] },
        ],
    },
]

const RT: FlatProps = { pts: { A: [0, 0], B: [1, 0], C: [1, 1] }, order: ['A', 'B', 'C'], right: 'B', sides: [{ a: 'A', b: 'B', color: C_FIRST, label: '1' }, { a: 'B', b: 'C', color: C_FIRST, label: '1' }, { a: 'A', b: 'C', color: C_FIND, label: '?' }] }

export const E14_TASK9: SceneLesson = {
    question: 'ЕГЭ 14: задача, пирамида, расстояние между скрещивающимися прямыми',
    mascot: 'Общий перпендикуляр',
    last: 'Задача 9 решена',
    scenes: task9Scenes,
    trials: [
        t1('Катеты прямоугольного треугольника равны 1 и 1. Чему равна гипотенуза?', ['$\\sqrt{2}$', '$2$', '$1$'], '$\\sqrt{2}$', 'Это половина квадрата со стороной 1', wrap(<FlatTri {...RT} />)),
        t1('OK — средняя линия треугольника DBM, BM = 2√3. Чему равна OK?', ['$\\sqrt{3}$', '$2\\sqrt{3}$', '$4\\sqrt{3}$'], '$\\sqrt{3}$', 'Средняя линия — половина параллельной стороны', wrap(<FlatTri {...DBM0} sides={[{ a: 'O', b: 'K', color: C_FIND, label: '?' }, { a: 'B', b: 'M', color: C_FIRST, label: '2√3' }]} />)),
        { tag: 'Десерт', hideTag: true, text: 'Скрещивающиеся прямые — это про…', options: ['Мои отношения с дедлайнами', 'Меня и будильник по утрам', 'Нас с понедельником', 'Нас с баллами ЕГЭ, но мы сойдёмся'], answer: 'Мои отношения с дедлайнами', hint: '', allCorrect: true, noHint: true },
    ],
}
void upd
