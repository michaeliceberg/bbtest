'use client'

// Общие помощники разборов ЕГЭ 17: «мини-упражнение куда смотреть», подгонка мировых координат чертежа под экран.

import { useEffect, useMemo, useRef, useState } from 'react'
import { EgeTaskCard, SkipReadButton, readWords } from '@/components/geometry/ege-task-card'
import { ChoiceGame, type ChoiceRound, type Scene } from '@/components/geometry/scene-engine'
import { BAD, choice, deck, Fig, line, pause, upd, type DStep, type FSpec, type P2 } from './planKit'

// Мини-упражнение «что тут видно / что делаем»: верный вариант первым (движок перемешивает)
// Короткие варианты — в одну строку, средние — плитками 2 на 2, длинные — столбиком
export const askRound = (prompt: string, options: string[], hint: string): ChoiceRound => {
    const n = Math.max(...options.map((o) => o.length))
    const layout = options.length === 4 && n <= 5 ? { row: true } : n <= 26 ? { pair: true } : { compact: true }
    return { prompt, options, correct: options[0], hint, ...layout }
}
export const look = (prompt: string, options: string[], hint: string, onCorrect?: Partial<FSpec>) => choice(askRound(prompt, options, hint), onCorrect)

export const hid = (pts: Record<string, P2>, keep: string[] = []) =>
    Object.fromEntries(Object.keys(pts).filter((k) => !keep.includes(k)).map((k) => [k, null]))

export const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1])

// Пересечение прямых p–q и r–u (мировые координаты)
export const ix = (p: P2, q: P2, r: P2, u: P2): P2 => {
    const d = (q[0] - p[0]) * (u[1] - r[1]) - (q[1] - p[1]) * (u[0] - r[0])
    const t = ((r[0] - p[0]) * (u[1] - r[1]) - (r[1] - p[1]) * (u[0] - r[0])) / d
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
}

// Основание перпендикуляра из p на прямую ab
export const fpoint = (p: P2, a: P2, b: P2): P2 => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    return [a[0] + dx * t, a[1] + dy * t]
}

// Мир (y вверх) -> экран (y вниз): подгоняем все точки (и окружность) в окно vb с полями pad. Масштаб s — пикселей на единицу.
export const fit = (world: Record<string, P2>, vb: [number, number], pad = 24, circ?: { c: P2; r: number }) => {
    const xs = Object.values(world).map((p) => p[0]), ys = Object.values(world).map((p) => p[1])
    if (circ) { xs.push(circ.c[0] - circ.r, circ.c[0] + circ.r); ys.push(circ.c[1] - circ.r, circ.c[1] + circ.r) }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const s = Math.min((vb[0] - 2 * pad) / (x1 - x0 || 1), (vb[1] - 2 * pad) / (y1 - y0 || 1))
    const ox = (vb[0] - s * (x1 - x0)) / 2, oy = (vb[1] - s * (y1 - y0)) / 2
    const pts: Record<string, P2> = {}
    for (const k of Object.keys(world)) pts[k] = [ox + s * (world[k][0] - x0), oy + s * (y1 - world[k][1])]
    return { pts, s }
}

export type Parts = Pick<FSpec, 'segs' | 'angs' | 'ticks' | 'texts' | 'dots'>

// ---------- Полное условие задачи (первая сцена каждого разбора ЕГЭ 17) ----------
// Условие стоит целиком бледным и читается по словам; дочитали кусок — он загорается маркером:
// синий — что дано, фиолетовый — что доказать, бирюзовый — что найти.
export const P17_CONDITIONS: Record<number, string> = {
    1: "{{g|Сумма оснований трапеции равна $10$, а её диагонали равны $6$ и $8$.}}\n{{a|а) Докажите, что диагонали трапеции перпендикулярны.}}\n{{b|б) Найдите высоту трапеции.}}",
    2: "{{g|Окружность с центром $O_1$ касается оснований $BC$ и $AD$ и боковой стороны $AB$ трапеции $ABCD$. Окружность с центром $O_2$ касается сторон $BC$, $CD$ и $AD$. Известно, что $AB = 10$, $BC = 9$, $CD = 30$, $AD = 39$.}}\n{{a|а) Докажите, что прямая $O_1O_2$ параллельна основаниям трапеции $ABCD$.}}\n{{b|б) Найдите $O_1O_2$.}}",
    3: "{{g|Окружность с центром в точке $O$ высекает на всех сторонах трапеции $ABCD$ равные хорды.}}\n{{a|а) Докажите, что биссектрисы всех углов трапеции пересекаются в одной точке.}}\n{{b|б) Найдите высоту трапеции, если окружность пересекает боковую сторону $AB$ в точках $K$ и $L$ так, что $AK = 15$, $KL = 6$, $LB = 5$.}}",
    4: "{{g|Окружность проходит через вершины $A$, $B$ и $C$ параллелограмма $ABCD$, пересекает продолжение стороны $AD$ за точку $D$ в точке $E$ и пересекает продолжение стороны $CD$ за точку $D$ в точке $K$.}}\n{{a|а) Докажите, что $BK = BE$.}}\n{{b|б) Найдите отношение $KE : AC$, если $\\angle BAD = 30°$.}}",
    5: "{{g|В треугольнике $ABC$ продолжения высоты $CC_1$ и биссектрисы $BB_1$ пересекают описанную окружность в точках $N$ и $M$ соответственно, $\\angle ABC = 40°$, $\\angle ACB = 85°$.}}\n{{a|а) Докажите, что $BM = CN$.}}\n{{b|б) Прямые $BC$ и $MN$ пересекаются в точке $D$. Найдите площадь треугольника $BDN$, если его высота $BH$ равна $6$.}}",
    6: "{{g|В параллелограмме $ABCD$ угол $BAC$ вдвое больше угла $CAD$. Биссектриса угла $BAC$ пересекает отрезок $BC$ в точке $L$. На продолжении стороны $CD$ за точку $D$ выбрана такая точка $E$, что $AE = CE$.}}\n{{a|а) Докажите, что $AL \\cdot BC = AB \\cdot AC$.}}\n{{b|б) Найдите $EL$, если $AC = 8$, $\\operatorname{tg}\\angle BCA = \\tfrac{1}{2}$.}}",
    7: "{{g|Окружность, вписанная в равнобедренную трапецию $ABCD$, касается её боковой стороны $CD$ в точке $M$. Луч $AM$ вторично пересекает окружность в точке $N$, а прямую $BC$ в точке $K$, причём $AN = 4$, $MN = 12$.}}\n{{a|а) Докажите, что $\\angle AMD = \\angle MCK$.}}\n{{b|б) Найдите основания трапеции.}}",
    8: "{{g|Две окружности касаются внутренним образом в точке $C$. Вершины $A$ и $B$ равнобедренного прямоугольного треугольника $ABC$ с прямым углом $C$ лежат на меньшей и большей окружностях соответственно. Прямая $AC$ вторично пересекает большую окружность в точке $E$, а прямая $BC$ вторично пересекает меньшую окружность в точке $D$.}}\n{{a|а) Докажите, что прямые $AD$ и $BE$ параллельны.}}\n{{b|б) Найдите $AC$, если радиусы окружностей равны $3$ и $4$.}}",
    9: "{{g|Прямая, проходящая через вершину $B$ прямоугольника $ABCD$ перпендикулярно диагонали $AC$, пересекает сторону $AD$ в точке $M$, равноудалённой от вершин $B$ и $D$.}}\n{{a|а) Докажите, что $\\angle ABM = \\angle DBC = 30°$.}}\n{{b|б) Найдите расстояние от центра прямоугольника до прямой $CM$, если $BC = 9$.}}",
    10: "{{g|Точка $E$ — середина боковой стороны $CD$ трапеции $ABCD$. На стороне $AB$ взяли точку $K$ так, что прямые $CK$ и $AE$ параллельны. Отрезки $CK$ и $BE$ пересекаются в точке $O$.}}\n{{a|а) Докажите, что $CO = KO$.}}\n{{b|б) Найдите отношение оснований трапеции $BC$ и $AD$, если площадь треугольника $BCK$ составляет $\\tfrac{9}{100}$ площади трапеции $ABCD$.}}",
    11: "{{g|В прямоугольном треугольнике $ABC$ точка $M$ лежит на катете $AC$, а точка $N$ лежит на продолжении катета $BC$ за точку $C$, причём $CM = BC$ и $CN = AC$. Отрезки $CP$ и $CQ$ — биссектрисы треугольников $ACB$ и $NCM$ соответственно.}}\n{{a|а) Докажите, что $CP$ и $CQ$ перпендикулярны.}}\n{{b|б) Найдите $PQ$, если $BC = 3$, а $AC = 5$.}}",
    12: "{{g|На стороне $BC$ треугольника $ABC$ отмечена точка $D$ так, что $AB = BD$. Биссектриса $BF$ треугольника $ABC$ пересекает прямую $AD$ в точке $E$. Из точки $C$ на прямую $AD$ опущен перпендикуляр $CK$.}}\n{{a|а) Докажите, что $AB : BC = AE : EK$.}}\n{{b|б) Найдите отношение площади треугольника $ABE$ к площади четырёхугольника $CDEF$, если $BD : DC = 5 : 2$.}}",
    13: "{{g|В треугольнике $ABC$ точки $M$ и $N$ лежат на сторонах $AB$ и $BC$ соответственно так, что $AM : MB = CN : NB = 2 : 3$. Окружность, вписанная в треугольник $ABC$, касается отрезка $MN$ в точке $L$.}}\n{{a|а) Докажите, что $AB + BC = 4AC$.}}\n{{b|б) Найдите радиус окружности, вписанной в треугольник $ABC$, если $ML = \\tfrac{9}{5}$, $LN = 3$.}}",
    14: "{{g|Четырёхугольник $ABCD$ вписан в окружность радиуса $R = 8$. Известно, что $AB = BC = CD = 12$.}}\n{{a|а) Докажите, что прямые $BC$ и $AD$ параллельны.}}\n{{b|б) Найдите $AD$.}}",
    15: "{{g|На сторонах $AB$, $BC$ и $AC$ треугольника $ABC$ отмечены точки $C_1$, $A_1$ и $B_1$ соответственно, причём $AC_1 : C_1B = 8 : 3$, $BA_1 : A_1C = 1 : 2$, $AB_1 : B_1C = 1 : 3$. Отрезки $BB_1$ и $CC_1$ пересекаются в точке $D$.}}\n{{a|а) Докажите, что четырёхугольник $ADA_1B_1$ — параллелограмм.}}\n{{b|б) Найдите радиус окружности, описанной около треугольника $ABC$, если отрезки $AD$ и $BC$ перпендикулярны, $AC = 16$, $BC = 15$.}}",
    16: "{{g|Точки $P$, $Q$, $W$ делят стороны выпуклого четырёхугольника $ABCD$ в отношении $AP : PB = CQ : QB = CW : WD = 3 : 4$, радиус окружности, описанной около треугольника $PQW$, равен $10$, $PQ = 16$, $QW = 12$, угол $PWQ$ — острый.}}\n{{a|а) Докажите, что треугольник $PQW$ — прямоугольный.}}\n{{b|б) Найдите площадь четырёхугольника $ABCD$.}}",
    17: "{{g|Окружность проходит через вершины $B$ и $C$ треугольника $ABC$ и пересекает $AB$ и $AC$ в точках $C_1$ и $B_1$ соответственно.}}\n{{a|а) Докажите, что треугольник $ABC$ подобен треугольнику $AB_1C_1$.}}\n{{b|б) Вычислите длину стороны $BC$ и радиус данной окружности, если $\\angle A = 45°$, $B_1C_1 = 6$ и площадь треугольника $AB_1C_1$ в восемь раз меньше площади четырёхугольника $BCB_1C_1$.}}",
    18: "{{g|На стороне $BC$ параллелограмма $ABCD$ выбрана точка $M$ такая, что $AM = MC$.}}\n{{a|а) Докажите, что центр вписанной в треугольник $AMD$ окружности лежит на диагонали $AC$.}}\n{{b|б) Найдите радиус вписанной в треугольник $AMD$ окружности, если $AB = 5$, $BC = 10$, $\\angle BAD = 60°$.}}",
    19: "{{g|В остроугольном треугольнике $ABC$ высоты $AA_1$, $BB_1$ и $CC_1$ пересекаются в точке $H$. Через точку $C_1$ параллельно высоте $BB_1$ проведена прямая, пересекающая высоту $AA_1$ в точке $K$.}}\n{{a|а) Докажите, что $AB \\cdot KH = BC \\cdot C_1H$.}}\n{{b|б) Найдите отношение площадей треугольников $C_1HK$ и $ABC$, если $AB = 6$, $BC = 4$, $AC = 5$.}}",
    20: "{{g|На стороне $AC$ равностороннего треугольника $ABC$ отмечена точка $M$. Серединный перпендикуляр к отрезку $BM$ пересекает стороны $AB$ и $BC$ в точках $E$ и $K$ соответственно.}}\n{{a|а) Докажите, что треугольники $AEM$ и $CMK$ подобны.}}\n{{b|б) Найдите отношение $AM : MC$, если площади треугольников $AEM$ и $CMK$ равны $4$ и $9$ соответственно.}}",
    21: "{{g|В треугольнике $ABC$ угол $A$ равен $120°$. Прямые, содержащие высоты $BM$ и $CN$ треугольника $ABC$, пересекаются в точке $H$. Точка $O$ — центр окружности, описанной около треугольника $ABC$.}}\n{{a|а) Докажите, что $AH = AO$.}}\n{{b|б) Найдите площадь треугольника $AHO$, если $BC = \\sqrt{15}$, $\\angle ABC = 45°$.}}",
    22: "{{g|В квадрате $ABCD$ точки $M$ и $N$ — середины сторон $AB$ и $BC$ соответственно. Отрезки $CM$ и $DN$ пересекаются в точке $K$.}}\n{{a|а) Докажите, что $\\angle BKM = 45°$.}}\n{{b|б) Найдите радиус окружности, описанной около треугольника $ABK$, если сторона $AB = 2\\sqrt{10}$.}}",
    23: "{{g|Диагонали равнобедренной трапеции $ABCD$ с основаниями $BC$ и $AD$ перпендикулярны. Окружность с диаметром $AD$ пересекает боковую сторону $CD$ в точке $M$, а окружность с диаметром $CD$ пересекает основание $AD$ в точке $N$. Отрезки $AM$ и $CN$ пересекаются в точке $P$.}}\n{{a|а) Докажите, что в четырёхугольник $ABCP$ можно вписать окружность.}}\n{{b|б) Найдите радиус этой окружности, если $BC = 7$, $AD = 17$.}}",
    24: "{{g|В прямоугольном треугольнике $ABC$ точка $M$ лежит на катете $AC$, а точка $N$ лежит на продолжении катета $BC$ за точку $C$, причём $CM = BC$ и $CN = AC$.}}\n{{a|а) Отрезки $CP$ и $CQ$ — медианы треугольников $ABC$ и $NCM$ соответственно. Докажите, что прямые $CP$ и $CQ$ перпендикулярны.}}\n{{b|б) Прямые $MN$ и $AB$ пересекаются в точке $K$, а прямые $BM$ и $AN$ — в точке $L$. Найдите $KL$, если $BC = 1$, а $AC = 5$.}}",
    25: "{{g|Прямая, перпендикулярная стороне $BC$ ромба $ABCD$, пересекает его диагональ $AC$ в точке $M$, а диагональ $BD$ в точке $N$, причём $AM : MC = 1 : 2$, $BN : ND = 1 : 3$.}}\n{{a|а) Докажите, что $\\cos\\angle BAD = \\tfrac{1}{5}$.}}\n{{b|б) Найдите площадь ромба, если $MN = 5$.}}",
    26: "{{g|Прямая, проходящая через середину $M$ гипотенузы $AB$ прямоугольного треугольника $ABC$, перпендикулярна $CM$ и пересекает катет $AC$ в точке $K$. При этом $AK : KC = 1 : 2$.}}\n{{a|а) Докажите, что $\\angle BAC = 30°$.}}\n{{b|б) Пусть прямые $MK$ и $BC$ пересекаются в точке $P$, а прямые $AP$ и $BK$ — в точке $Q$. Найдите $KQ$, если $BC = \\sqrt{21}$.}}",
    27: "{{g|Биссектрисы углов $BAD$ и $BCD$ равнобедренной трапеции $ABCD$ пересекаются в точке $O$. На боковых сторонах $AB$ и $CD$ отмечены точки $M$ и $N$ соответственно так, что $AM = MO$, $CN = NO$.}}\n{{a|а) Докажите, что точки $M$, $O$ и $N$ лежат на одной прямой.}}\n{{b|б) Найдите отношение $AM : MB$, если $AO = CO$ и $BC : AD = 17 : 31$.}}",
}

const wordMs = (w: string) => 60 + 11 * w.length + (/[.:;]$/.test(w) ? 300 : /,$/.test(w) ? 150 : 0)

const P17Condition = ({ text, onDone }: { text: string; onDone: () => void }) => {
    const words = useMemo(() => readWords(text), [text])
    const [lit, setLit] = useState(0)
    const [over, setOver] = useState(false)
    const ts = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => {
        let t = 700
        words.forEach(({ word, key, last }, i) => {
            ts.current.push(setTimeout(() => setLit(i + 1), t))
            t += wordMs(word)
            if (key && last) t += 350
        })
        ts.current.push(setTimeout(() => { setOver(true); onDone() }, t + 400))
        return () => ts.current.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const skip = () => { ts.current.forEach(clearTimeout); setLit(words.length); setOver(true); onDone() }
    return <><EgeTaskCard num={17} text={text} lit={lit} focus={[]} bounce />{!over && <SkipReadButton onSkip={skip} />}</>
}

export const condScene = (n: number): Scene => ({
    title: 'Условие', next: 'Погнали рисовать', parts: [
        { t: 'custom', plain: true, keep: true, render: (d) => <P17Condition text={P17_CONDITIONS[n]} onDone={d} /> },
    ],
})

// ---------- Построение чертежа по условию ----------
// Берём готовый чертёж и показываем его по частям, в порядке фраз условия: фигура, окружности, точки, линии.
// segs — ключи отрезков (id или «ab»), pts — имена точек, circs — id или центр окружности.
export type Reveal = { say: string; segs?: string[]; pts?: string[]; circs?: string[]; q?: DStep }

const segKey = (x: { id?: string; a: string; b: string }, k: string) => x.id === k || x.a + x.b === k || x.b + x.a === k

const partSpec = (full: FSpec, gs: Reveal[]): FSpec => {
    const segs = new Set(gs.flatMap((g) => g.segs ?? [])), pts = new Set(gs.flatMap((g) => g.pts ?? [])), circs = new Set(gs.flatMap((g) => g.circs ?? []))
    const names: NonNullable<FSpec['names']> = {}
    for (const k of Object.keys(full.pts)) {
        if (!pts.has(k)) names[k] = null
        else if (full.names && full.names[k] !== undefined && full.names[k] !== null) names[k] = full.names[k]
    }
    return {
        ...full,
        segs: (full.segs ?? []).filter((x) => [...segs].some((k) => segKey(x, k))),
        circs: (full.circs ?? []).filter((x) => circs.has(x.id ?? x.c) || circs.has(x.c)),
        dots: (full.dots ?? []).filter((d) => pts.has(d.p)),
        names, angs: [], ticks: [], texts: [],
    }
}

export const buildScene = (full: FSpec, groups: Reveal[]): Scene => {
    const steps: DStep[] = []
    groups.forEach((g, i) => {
        steps.push(line(g.say))
        if (i > 0) steps.push(upd(partSpec(full, groups.slice(0, i + 1))))
        steps.push(pause(i === groups.length - 1 ? 700 : 500))
        if (g.q) steps.push(g.q)
    })
    steps.push(upd(full), pause(500))
    return {
        title: 'Построение', next: 'Чертёж построен', parts: [
            { t: 'say', text: 'Рисуем чертёж по условию', keep: true },
            deck(partSpec(full, groups.slice(0, 1)), steps),
        ],
    }
}

// «Камера»: окно viewBox вокруг нужных точек, с полями pad и тем же соотношением сторон, что у чертежа
// «Камера»: окно viewBox вплотную к нужным точкам (поля pad), форма окна свободная — чертёж занимает всю ширину
export const viewOf = (pts: Record<string, P2>, keys: string[], pad: number, padY = pad): [number, number, number, number] => {
    const xs = keys.map((k) => pts[k][0]), ys = keys.map((k) => pts[k][1])
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - padY
    return [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + padY - y0]
}

// ---------- Чтение условия с одновременным рисованием ----------
// Читаем по словам; дочитали кусок {{ключ|…}} — пауза, кусок горит маркером, ниже рисуется то, о чём он.
// beats[ключ] — список шагов {patch, wait}: чертёж меняется патчем и мы ждём конца анимации. Остановка на куске stopAt (его не читаем).
export type DrawBeat = { patch?: FSpec; wait?: number; ask?: { round: ChoiceRound; onCorrect: FSpec }; tapAsk?: { prompt: string; ids: string[]; patch: (found: string[]) => FSpec }; loop?: DrawBeat[] }
const CondDraw = ({ text, colors, init, beats, stopAt, onDone }: { text: string; colors: Record<string, string>; init: FSpec; beats: Record<string, DrawBeat[]>; stopAt?: string; onDone: () => void }) => {
    const words = useMemo(() => readWords(text), [text])
    const [lit, setLit] = useState(0)
    const rootRef = useRef<HTMLDivElement>(null)
    const [focus, setFocus] = useState<string[]>([])
    const [spec, setSpec] = useState<FSpec>(init)
    const [tapping, setTapping] = useState<{ prompt: string; ids: string[]; patch: (f: string[]) => FSpec; found: string[]; res: () => void } | null>(null)
    const [asking, setAsking] = useState<{ round: ChoiceRound; onCorrect: FSpec; res: () => void } | null>(null)
    useEffect(() => {
        let dead = false
        let finished = false
        const finish = () => { if (!finished) { finished = true; onDone() } }
        // предки сцены бледнеют, когда ученик пошёл дальше — тогда зацикленные подсказки прекращаем
        const dimmed = () => { for (let el: HTMLElement | null = rootRef.current; el; el = el.parentElement) { if (parseFloat(getComputedStyle(el).opacity) < 0.9) return true } return false }
        const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
        void (async () => {
            await sleep(700)
            for (let i = 0; i < words.length; i++) {
                const { word, key, last } = words[i]
                if (stopAt && key === stopAt) break
                if (dead) return
                setLit(i + 1)
                await sleep(wordMs(word))
                if (key && last) {
                    setFocus([key])
                    await sleep(1300)
                    for (const b of beats[key] ?? []) {
                        if (dead) return
                        if (b.loop) {
                            // один круг — и кнопка «дальше» уже доступна; подсказка при этом крутится, пока ученик не уйдёт
                            for (let round = 0; ; round++) {
                                for (const x of b.loop) { if (dead) return; if (x.patch) setSpec((p) => ({ ...p, ...x.patch })); await sleep(x.wait ?? 800) }
                                if (round === 0) finish()
                                await sleep(1600)
                                if (dead || dimmed()) return
                            }
                        }
                        if (b.patch) setSpec((p) => ({ ...p, ...b.patch }))
                        if (b.tapAsk) { const t = b.tapAsk; await new Promise<void>((res) => setTapping({ prompt: t.prompt, ids: t.ids, patch: t.patch, found: [], res })) }
                        if (b.ask) { const a = b.ask; await new Promise<void>((res) => setAsking({ round: a.round, onCorrect: a.onCorrect, res })) }
                        await sleep(b.wait ?? 700)
                    }
                    await sleep(700)
                    if (!(stopAt && words[i + 1]?.key === stopAt) && i + 1 < words.length) setFocus([])
                }
            }
            if (!dead) finish()
        })()
        return () => { dead = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return (
        <div ref={rootRef} className="w-full flex flex-col items-center gap-3">
            <EgeTaskCard num={17} compact badge={false} text={text} lit={lit} focus={focus} markColors={colors} bounce />
            <div className="w-full flex justify-center"><Fig spec={tapping ? { ...spec, tapOnly: tapping.ids } : spec} max={420} onTap={tapping ? (id) => {
                if (tapping.found.includes(id)) return
                if (!tapping.ids.includes(id)) { setSpec((p) => ({ ...p, bounce: { id, c: BAD, n: Date.now(), err: true } })); return }
                const found = [...tapping.found, id]
                setSpec((p) => ({ ...p, ...tapping.patch(found) }))
                if (found.length === tapping.ids.length) { const r = tapping.res; setTapping(null); r() } else setTapping({ ...tapping, found })
            } : undefined} /></div>
            {tapping && <div className="w-full text-center text-xl font-black text-[#F2F7FB] leading-snug">{tapping.prompt}</div>}
            {asking && <div key={asking.round.prompt} className="w-full flex flex-col items-center">
                <ChoiceGame rounds={[asking.round]} onPick={() => setSpec((p) => ({ ...p, ...asking.onCorrect }))} onDone={() => { const r = asking.res; setAsking(null); r() }} />
            </div>}
        </div>
    )
}

export const condDrawScene = (p: { text: string; colors: Record<string, string>; init: FSpec; beats: Record<string, DrawBeat[]>; stopAt?: string; next: string }): Scene => ({
    title: 'Условие', next: p.next, parts: [
        { t: 'custom', plain: true, keep: true, render: (d) => <CondDraw text={p.text} colors={p.colors} init={p.init} beats={p.beats} stopAt={p.stopAt} onDone={d} /> },
    ],
})
