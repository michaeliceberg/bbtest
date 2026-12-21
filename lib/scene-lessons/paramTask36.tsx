'use client'

// ЕГЭ 18, задача 36: x² + y² − 4(a + 1)x − 2ay + 5a² + 8a + 3 = 0, y² = x², ровно четыре решения.
// Ответ: (−(2 + √2)/3; −1) ∪ (−1; −0,6) ∪ (−0,6; −2 + √2). Первое уравнение — окружность радиуса 1 с центром (2a + 2; a).

import { ParamChip } from './paramKit'
import { lesson, tailScenes } from './paramTaskFactory'
import { circPts } from './paramTaskGeo'
import { hits36 as hits, pts36 } from './paramTaskMath'
import { ack, askRound, condScene, line, lineC, look, PC, pdeck, type PSpec } from './paramTaskKit'

const WIN: PSpec['win'] = { x: [-3, 3], y: [-3, 3] }
const TEXT = "Найдите все значения $a$, при каждом из которых система уравнений\n{{e1|$x^2+y^2-4(a+1)x-2ay+5a^2+8a+3=0,$}}\n{{e2|$y^2=x^2$}}\nимеет {{cnt|ровно четыре различных решения.}}"
const COLORS = { e1: PC.param, e2: PC.blue, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const L1 = lineC('l1', 1, 0, -3, 3, { c: PC.teal }), L2 = lineC('l2', -1, 0, -3, 3, { c: PC.orange })
const BASE: PSpec = { win: WIN }
const FULL: PSpec = { ...BASE, curves: [L1, L2] }
const r2 = Math.SQRT2

const circ = (a: number): NonNullable<PSpec['mv']> => ({ pts: circPts(2 * a + 2, a, 1) })
const at = (a: number, mark = false): Partial<PSpec> => ({
    mv: circ(a),
    dots: pts36(a).map((p, i) => ({ id: `h${i}`, x: p[0], y: p[1], c: PC.green, pulse: mark })),
})
const eq = (a: number) => <>центр (2<ParamChip v={a} />+2; <ParamChip v={a} />)</>

export const P18_36 = lesson('ЕГЭ 18: бегущая окружность и крестик', 'Окружность едет по прямой', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE, next: 'Погнали выделять квадраты',
        beats: {
            e2: [{ ask: { round: askRound('$y^2=x^2$ значит', ['$y=x$ или $y=-x$', '$y=x$ только', '$y=0$', '$x=0$'], 'Перенеси и разложи: $(y-x)(y+x)=0$'), onCorrect: { curves: [L1, L2] } } }],
            e1: [{ ask: { round: askRound('В уравнении есть $x^2+y^2$ и линейные слагаемые.\nЭто', ['окружность', 'парабола', 'гипербола', 'прямая'], 'Коэффициенты при $x^2$ и $y^2$ одинаковы') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'центр окружности', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    {
        title: 'Выделяем квадраты', next: 'Вижу окружность радиуса 1', parts: [
            pdeck({ ...FULL, cf: ['e1'] }, [
                look('$x^2-4(a+1)x$ дополним до квадрата: $(x-2(a+1))^2-4(a+1)^2$.\nДля $y$: $y^2-2ay=(y-a)^2-$', ['$a^2$', '$2a$', '$a$', '$4a^2$'], 'Половина от $2a$ в квадрате'),
                look('$(x-2a-2)^2+(y-a)^2=4(a+1)^2+a^2-(5a^2+8a+3)$.\nСправа получается', ['$1$', '$a$', '$4$', '$0$'], '$4a^2+8a+4+a^2-5a^2-8a-3=1$', { mv: circ(-1) }),
                look('Окружность радиуса', ['$1$', '$a$', '$2$', '$5$'], 'Справа квадрат радиуса'),
                look('Центр окружности $(2a+2;\\,a)$.\nКогда $a$ растёт, центр едет', ['по прямой', 'по кругу', 'по параболе', 'стоит'], 'Обе координаты растут линейно по $a$', { mv: circ(-0.5) }),
                ack('Понял, окружность радиуса 1 бегает вдоль прямой'),
            ], 400, COND),
        ],
    },
    ...tailScenes({
        cf: ['e1', 'cnt'], base: FULL, at, hits, target: 4, cond: COND,
        keyIntro: 'Число точек меняется, когда окружность касается прямой или проходит через начало координат',
        slide: { range: [-2, 0], step: 0.05, init: -2, eq, counts: [4, 3, 0] },
        keys: [
            { a: -(2 + r2) / 3, prompt: 'Касание $y=-x$: расстояние от центра $(2a+2;\\,a)$ до $x+y=0$ равно 1.\n$\\dfrac{|3a+2|}{\\sqrt2}=1$, левое значение $3a+2=-\\sqrt2$.\n$a=$', options: ['$\\dfrac{-2-\\sqrt2}{3}$', '$\\dfrac{-2+\\sqrt2}{3}$', '$-\\sqrt2$', '$\\dfrac{2+\\sqrt2}{3}$'], hint: 'Перенеси 2 и раздели на 3' },
            { a: -1, prompt: 'Окружность через начало: $5a^2+8a+3=0$.\nПервый корень $a=$', options: ['$-1$', '$1$', '$-\\tfrac35$', '$-3$'], hint: '$D=64-60=4$, корни $\\dfrac{-8\\pm2}{10}$' },
            { a: -0.6, prompt: 'Второй корень того же уравнения $a=$', options: ['$-\\tfrac35$', '$\\tfrac35$', '$-1$', '$-\\tfrac53$'], hint: '$\\dfrac{-8+2}{10}$' },
            { a: -2 + r2, prompt: 'Касание $y=x$: $\\dfrac{|a+2|}{\\sqrt2}=1$, $a+2=\\sqrt2$.\n$a=$', options: ['$-2+\\sqrt2$', '$2-\\sqrt2$', '$\\sqrt2$', '$-2-\\sqrt2$'], hint: 'Перенеси 2' },
        ],
        checks: [-1.5, { a: -(2 + r2) / 3, tex: '\\dfrac{-2-\\sqrt2}{3}' }, -1.06, -1, -0.8, { a: -0.6, tex: '-0{,}6' }, -0.59, { a: -2 + r2, tex: '-2+\\sqrt2' }, -0.3],
        answer: { options: ['$(\\tfrac{-2-\\sqrt2}{3};\\,-1)\\cup(-1;\\,-0{,}6)\\cup(-0{,}6;\\,-2+\\sqrt2)$', '$(\\tfrac{-2-\\sqrt2}{3};\\,-2+\\sqrt2)$', '$(\\tfrac{-2-\\sqrt2}{3};\\,-1)\\cup(-1;\\,-2+\\sqrt2)$', '$[\\tfrac{-2-\\sqrt2}{3};\\,-2+\\sqrt2]$'], hint: 'Выкинуты $-1$ и $-0{,}6$: там окружность проходит через общую точку прямых' },
    }),
], 'Окружность прокатилась по крестику. А ты?', ['Прокатился на сотку', 'Радиус один, амбиций много', 'Центр едет по прямой к успеху', 'Четыре точки и ноль слёз'])
