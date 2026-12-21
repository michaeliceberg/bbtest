'use client'

// ЕГЭ 18, задача 14: (x² + y² + 4x)·√(2x + y + 6) = 0, y = ax − 2a, ровно два решения. Ответ: {−√3/3} ∪ [−3/14; 1/2] ∪ {√3/3}.
// Те же окружность и прямая, что в задаче 11, но прямая y = a(x − 2) крутится вокруг точки (2; 0).

import { dotsOf, FULL_C, setHits, setSteps, BASE_C, WIN_C, P_PT, Q_PT } from './paramTask11'
import { lesson, tailScenes } from './paramTaskFactory'
import { ack, askRound, condScene, line, look, mvLine, PC, pdeck, type PDot, type PSpec } from './paramTaskKit'

const TEXT = "Найдите все значения параметра $a$, при каждом из которых система уравнений\n{{e1|$(x^2+y^2+4x)\\cdot\\sqrt{2x+y+6}=0,$}}\n{{e2|$y=ax-2a$}}\nимеет {{cnt|ровно два различных решения.}}"
const COLORS = { e1: PC.blue, e2: PC.param, cnt: PC.gold }
const COND = { text: TEXT, colors: COLORS }
const S: PDot = { id: 'S', x: 2, y: 0, name: 'S', dx: 10, dy: -12, c: PC.gold }

export const hits = (a: number) => setHits(a, -2 * a).length
const at = (a: number, mark = false): Partial<PSpec> => ({ mv: mvLine(a, -2 * a, WIN_C), dots: [P_PT, Q_PT, S, ...dotsOf(setHits(a, -2 * a), mark)] })
const eq = (a: number) => <>y = <span className="inline-block rounded-[3px] px-[8px]" style={{ background: PC.param, color: '#10181C' }}>{a.toFixed(2).replace('-', '−').replace('.', ',')}</span>(x − 2)</>
const R3 = Math.sqrt(3) / 3

export const P18_14 = lesson('ЕГЭ 18: окружность, корень и пучок прямых', 'Прямая крутится вокруг точки', [
    condScene({
        text: TEXT, colors: COLORS, init: BASE_C, next: 'Погнали раскладывать',
        beats: {
            e1: [{ ask: { round: askRound('Произведение равно нулю.\nЗначит,', ['один из множителей равен 0', 'оба множителя равны 1', 'надо раскрыть скобки', '$x$ равен 0'], 'Если $a\\cdot b=0$, то $a=0$ или $b=0$') } }],
            e2: [{ patch: { mv: mvLine(1, -2, WIN_C), dots: [S] }, wait: 1200 },
                { ask: { round: askRound('Прямая $y=a(x-2)$ при любом $a$ проходит через точку', ['$(2;\\,0)$', '$(0;\\,2)$', '$(-2;\\,0)$', '$(0;\\,0)$'], 'При $x=2$ скобка равна нулю, значит $y=0$') } },
                { ask: { round: askRound('Параметр $a$ здесь', ['крутит прямую', 'двигает вверх-вниз', 'двигает вправо-влево', 'ничего не делает'], 'Это наклон прямой, а точка $(2;0)$ стоит на месте') } }],
            cnt: [{ ask: { round: askRound('Решение системы — это на графике', ['общая точка графиков', 'центр окружности', 'начало координат', 'любая точка оси $x$'], 'Пара $(x;\\,y)$ подходит обоим уравнениям') } }],
        },
    }),
    { title: 'Раскладываем уравнение', next: 'Вижу прямую и дугу', parts: [pdeck({ ...BASE_C, cf: ['e1'] }, setSteps(), 400, COND)] },
    ...tailScenes({
        cf: ['e2', 'cnt'], base: FULL_C, at, hits, target: 2, cond: COND,
        keyIntro: 'Прямая крутится вокруг $S(2;0)$. Ключевые наклоны:',
        slide: { range: [-1, 1], step: 0.05, init: -1, eq, counts: [3, 2, 1] },
        keys: [
            { a: -R3, prompt: 'Касание окружности: расстояние от центра $(-2;0)$ до $ax-y-2a=0$ равно 2.\n$\\dfrac{|-4a|}{\\sqrt{a^2+1}}=2$ даёт $a^2=$', options: ['$\\tfrac13$', '$3$', '$\\tfrac14$', '$1$'], hint: '$16a^2=4a^2+4$. Значит $a=\\pm\\dfrac{\\sqrt3}{3}$' },
            { a: -3 / 14, prompt: 'Через точку $Q(-3{,}6;\\,1{,}2)$.\nНаклон $a=\\dfrac{1{,}2-0}{-3{,}6-2}=$', options: ['$-\\tfrac{3}{14}$', '$\\tfrac{3}{14}$', '$-\\tfrac{3}{7}$', '$-\\tfrac{2}{7}$'], hint: 'Приращение $y$ делим на приращение $x$' },
            { a: 0.5, prompt: 'Через точку $P(-2;-2)$.\nНаклон $a=\\dfrac{-2-0}{-2-2}=$', options: ['$\\tfrac12$', '$-\\tfrac12$', '$2$', '$\\tfrac14$'], hint: '$\\dfrac{-2}{-4}$' },
            { a: R3, prompt: 'Второе касание — зеркально по оси $x$.\n$a=$', options: ['$\\tfrac{\\sqrt3}{3}$', '$-\\tfrac{\\sqrt3}{3}$', '$\\sqrt3$', '$\\tfrac13$'], hint: 'Первое было $-\\tfrac{\\sqrt3}{3}$' },
        ],
        checks: [-1, { a: -R3, tex: '-\\tfrac{\\sqrt3}{3}' }, -0.5, { a: -3 / 14, tex: '-\\tfrac{3}{14}' }, 0, { a: 0.5, tex: '\\tfrac12' }, 0.55, { a: R3, tex: '\\tfrac{\\sqrt3}{3}' }, 1],
        answer: { options: ['$\\{-\\tfrac{\\sqrt3}{3}\\}\\cup[-\\tfrac{3}{14};\\,\\tfrac12]\\cup\\{\\tfrac{\\sqrt3}{3}\\}$', '$[-\\tfrac{3}{14};\\,\\tfrac12]$', '$(-\\tfrac{\\sqrt3}{3};\\,\\tfrac{\\sqrt3}{3})$', '$\\{-\\tfrac{\\sqrt3}{3}\\}\\cup(-\\tfrac{3}{14};\\,\\tfrac12)\\cup\\{\\tfrac{\\sqrt3}{3}\\}$'], hint: 'Концы $-\\tfrac{3}{14}$ и $\\tfrac12$ входят, касания — отдельные значения' },
    }),
], 'Прямая покрутилась. А ты?', ['Кручусь вокруг точки зрения', 'Пучок прямых, пучок баллов', 'Наклон верный, цель впереди', 'Два решения и ровно ноль слёз'])
