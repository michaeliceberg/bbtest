'use client'

// ЕГЭ 18, задача 8: x² + a² − x − 7a = |7x − a|, ровно два корня. Ответ: (−2; −1) ∪ (0; 7) ∪ (8; 9).
// Плоскость (x; a): раскрываем модуль, получаем две окружности — каждая только на своей части границы a = 7x. Горизонталь a = const ездит снизу вверх.

import type { Scene } from '@/components/geometry/scene-engine'
import { ParamChip } from './paramKit'
import { distinct, lesson, tailScenes } from './paramTaskFactory'
import { ack, arcWhere, askRound, condScene, hitDots, line, lineC, look, PC, pdeck, tapP, type PDot, type PP, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-9, 10], y: [-3, 10] }
const base: PSpec = { win: WIN, xlab: 'x', ylab: 'a' }
const TEXT = "Найдите все значения $a$, при каждом из которых уравнение\n{{e|$x^2+a^2-x-7a=|7x-a|$}}\nимеет {{cnt|ровно два различных корня.}}"
const COLORS = { e: PC.blue, cnt: PC.gold }
const c1ok = (x: number, a: number) => a <= 7 * x, c2ok = (x: number, a: number) => a >= 7 * x
const C1OK = arcWhere('c1ok', 4, 3, 5, c1ok, { c: PC.sky }), C1NO = arcWhere('c1no', 4, 3, 5, (x, a) => !c1ok(x, a), { c: PC.sky })
const C2OK = arcWhere('c2ok', -3, 4, 5, c2ok, { c: PC.orange }), C2NO = arcWhere('c2no', -3, 4, 5, (x, a) => !c2ok(x, a), { c: PC.orange })
const BD = lineC('bd', 7, 0, -0.43, 1.43, { c: PC.white, dash: true, w: 4 })
const O: PDot = { id: 'O', x: 0, y: 0, name: '(0; 0)', dx: 10, dy: 20 }, M: PDot = { id: 'M', x: 1, y: 7, name: '(1; 7)', dx: 12, dy: -6 }
const CEN1: PDot = { id: 'c1', x: 4, y: 3, name: '(4; 3)', dx: 8, dy: 22 }, CEN2: PDot = { id: 'c2', x: -3, y: 4, name: '(−3; 4)', dx: -92, dy: -4 }
const E = 1e-9

const pts = (a: number): PP[] => {
    const r: PP[] = []
    let s = 25 - (a - 3) ** 2
    if (s >= -E) { s = Math.sqrt(Math.max(0, s)); for (const x of [4 - s, 4 + s]) if (a <= 7 * x + E) r.push([x, a]) }
    s = 25 - (a - 4) ** 2
    if (s >= -E) { s = Math.sqrt(Math.max(0, s)); for (const x of [-3 - s, -3 + s]) if (a >= 7 * x - E) r.push([x, a]) }
    return distinct(r)
}
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: { pts: [[-9, a], [10, a]] }, dots: [O, M, ...hitDots(pts(a), mark)] })

const S: Scene[] = [
    condScene({
        text: TEXT, colors: COLORS, init: base, next: 'Погнали раскрывать модуль',
        beats: {
            e: [{ ask: { round: askRound('В уравнении есть $x^2$ и $a^2$.\nЕсли поменять роли, получится', ['окружность в плоскости $(x;\\,a)$', 'прямая', 'парабола', 'гипербола'], 'Сумма квадратов двух переменных') }, wait: 300 },
                { ask: { round: askRound('Корень — значение $x$.\nЗначит, $x$ рисуем', ['по горизонтали', 'по вертикали', 'по диагонали', 'нигде'], 'Параметр $a$ будет по вертикали') } }],
            cnt: [{ ask: { round: askRound('Горизонталь $a=$ число пересекает рисунок в двух точках — это', ['два корня $x$', 'два параметра', 'две оси', 'два модуля'], 'Каждая точка пересечения даёт значение $x$') } }],
        },
    }),
    {
        title: 'Раскрываем модуль', next: 'Вижу две окружности', parts: [
            pdeck({ ...base, cf: ['e'] }, [
                line('Модуль раскроем двумя способами', 1400),
                look('Если $7x-a\\ge0$, то $|7x-a|=$', ['$7x-a$', '$a-7x$', '$-7x-a$', '$7x+a$'], 'Неотрицательное число остаётся как есть'),
                look('Получим $x^2-8x+a^2-6a=0$.\nВыделим квадраты: $(x-4)^2+(a-3)^2=$', ['25', '9', '16', '4'], 'Добавили 16 и 9, значит справа $16+9$'),
                look('Центр первой окружности', ['$(4;\\,3)$', '$(-4;\\,-3)$', '$(3;\\,4)$', '$(8;\\,6)$'], 'Числа в скобках с обратным знаком', { dots: [CEN1] }),
                look('Радиус: $\\sqrt{25}=$', ['5', '25', '12', '2'], 'Корень из двадцати пяти', { curves: [C1OK, C1NO] }),
                look('Если $7x-a<0$, то $|7x-a|=a-7x$.\n$x^2+6x+a^2-8a=0$, $(x+3)^2+(a-4)^2=$', ['25', '9', '16', '4'], 'Добавили 9 и 16'),
                look('Центр второй окружности', ['$(-3;\\,4)$', '$(3;\\,-4)$', '$(4;\\,-3)$', '$(-3;\\,-4)$'], 'Числа в скобках с обратным знаком', { dots: [CEN1, CEN2], curves: [C1OK, C1NO] }),
                look('Радиус тоже 5. Окружность рисуем', ['такой же величины', 'вдвое меньше', 'вдвое больше', 'не рисуем'], 'Корень из 25', { curves: [C1OK, C1NO, C2OK, C2NO] }),
                ack('Понял, две окружности радиуса 5'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    {
        title: 'Граница случаев', next: 'Вижу нужные дуги', parts: [
            pdeck({ ...base, cf: ['e'], curves: [C1OK, C1NO, C2OK, C2NO], dots: [CEN1, CEN2] }, [
                look('Граница между случаями: $7x-a=0$, то есть $a=$', ['$7x$', '$x-7$', '$-7x$', '$\\dfrac x7$'], 'Перенеси $a$ вправо', { curves: [C1OK, C1NO, C2OK, C2NO, BD] }),
                tapP({ prompt: <>Первый случай: a ≤ 7x, то есть <b style={{ color: PC.sky }}>правее и ниже</b> границы. Нажми на нужную дугу первой окружности</>, answers: ['c1ok'], ok: 'Подходит дуга ниже границы', why: 'Здесь a > 7x: это другой случай' }),
                { k: 'upd', patch: { pale: ['c1no'] } },
                tapP({ prompt: <>Второй случай: a &gt; 7x, то есть <b style={{ color: PC.orange }}>выше и левее</b>. Нажми на дугу второй окружности</>, answers: ['c2ok'], ok: 'Подходит дуга выше границы', why: 'Здесь a < 7x: это другой случай' }),
                { k: 'upd', patch: { pale: ['c1no', 'c2no'], dots: [O, M] } },
                look('Граница пересекает окружности в двух точках: $(0;\\,0)$ и', ['$(1;\\,7)$', '$(7;\\,1)$', '$(1;\\,1)$', '$(0;\\,7)$'], 'Подставь $a=7x$: $50x^2-50x=0$'),
                ack('Понял, остались две дуги'),
            ], 400, { text: TEXT, colors: COLORS, only: true }),
        ],
    },
    ...tailScenes({
        cf: ['cnt'], cond: { text: TEXT, colors: COLORS },
        base: { ...base, curves: [C1OK, C1NO, C2OK, C2NO], pale: ['c1no', 'c2no'], dots: [O, M] }, at, hits: (a) => pts(a).length, target: 2,
        slide: { range: [-3, 10], step: 0.5, init: -3, eq: (a) => <>a = <ParamChip v={a} /></>, counts: [2, 3, 4] },
        keyIntro: 'Число корней меняется на верхушках и низах дуг и в точках границы',
        keys: [
            { a: -2, prompt: 'Низ первой окружности: центр $a=3$, радиус 5.\n$a=3-5=$', options: ['−2', '8', '−8', '2'], hint: 'Три минус пять' },
            { a: -1, prompt: 'Низ второй: центр $a=4$, радиус 5.\n$a=4-5=$', options: ['−1', '9', '−9', '1'], hint: 'Четыре минус пять' },
            { a: 0, prompt: 'Нижняя точка границы $(0;\\,0)$ — это $a=$', options: ['0', '7', '1', '5'], hint: 'Высота точки $(0;\\,0)$' },
            { a: 7, prompt: 'Верхняя точка границы $(1;\\,7)$ — это $a=$', options: ['7', '1', '0', '8'], hint: 'Высота точки $(1;\\,7)$' },
            { a: 8, prompt: 'Верх первой: $a=3+5=$', options: ['8', '−2', '2', '5'], hint: 'Три плюс пять' },
            { a: 9, prompt: 'Верх второй: $a=4+5=$', options: ['9', '−1', '1', '5'], hint: 'Четыре плюс пять' },
        ],
        checks: [-1.5, -1, -0.5, 3, 7.5, 8.5, 9],
        answer: { options: ['$(-2;\\,-1)\\cup(0;\\,7)\\cup(8;\\,9)$', '$(-2;\\,9)$', '$[-2;\\,-1]\\cup[0;\\,7]\\cup[8;\\,9]$', '$(-2;\\,-1)\\cup(8;\\,9)$'], hint: 'На ключевых значениях корней 1, 3 или 4, а промежутки с двумя корнями: от −2 до −1, от 0 до 7, от 8 до 9' },
    }),
]
export const P18_08 = lesson('ЕГЭ 18: уравнение с модулем и две окружности', 'Модуль раскрылся в две окружности', S, 'Две окружности и один модуль. А ты?', ['Нашёл ровно два корня', 'Раскрыл модуль и не вспотел', 'Окружности радиуса 5, настроение на 5', 'Горизонталь ехала вверх, я тоже'])
