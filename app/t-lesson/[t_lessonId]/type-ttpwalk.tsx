// app/t-lesson/[t_lessonId]/type-ttpwalk.tsx
//
// Тип TTPWALK — интерактивный разбор «Теорема о Трёх Перпендикулярах (ТТП)» (стереометрия,
// ЕГЭ Математика) на метафоре «из жизни»: земля → стрела, воткнувшееся в землю → линия на земле
// → «стрела ⟂ линии?» → тень стрелы → угол 90° → вывод → мини-игры: «Поверни линию» (живые углы тени и стрелы)
// и «Стрелы по очереди» (солнце даёт тень с углом, решаем ⟂ или нет) → квиз. «По-школьному» убрано 2026-12-03.
// Цвета: стрела/a — голубой, линия/b — зелёный, тень/проекция — тёмно-зелёный «теневой» (GGEGE_SHADOW), земля/плоскость —
// бирюзовый, угол 90° — оранжевый.

'use client'

import { Fragment, createContext, useContext, useEffect, useRef, useState } from 'react'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { motion } from 'framer-motion'
import type { QuestionType } from './page'
import {
    DiagramBlock,
    pickWalkthroughNextLabel, pickWrongTryPhrase, CORRECT_FEEDBACK_PHRASES,
    walkthroughButtonClass, walkthroughButtonStyle, LocalAnswerConfetti,
    isFieryMilestoneTrial, FieryFeedbackBanner, CORRECT_COLOR,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    useWalkthroughCombo,
} from '@/components/geometry/WalkthroughLog'
import { Typewriter, withBreaks } from '@/components/geometry/Typewriter'
import { InsightCard, InsightWord } from '@/components/geometry/WalkthroughCards'
import { GGEGE_PALETTE, GGEGE_SHADOW, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import { AlphaVideo } from '@/components/alpha-video'
import Lottie from '@/components/lottie-player'
import type { LottieRefCurrentProps } from 'lottie-react'
import bowAnim from '@/public/Lottie/arrow-bow.json'

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
    isAdmin?: boolean
}

const CONCEPT_PAUSE_MS = 1000

// Текстовыделение 2.0: сплошной цветной маркер с тёмным текстом (вместо рамки-стикера).
const MARK_INK = '#10181C'
// Цвет текста на маркере: тёмный на светлых, светлый на тёмных (заливка плоскости — тёмная)
const inkFor = (bg: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(bg)) return MARK_INK
    const n = parseInt(bg.slice(1), 16)
    const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
    return lum < 0.4 ? '#F2F7FB' : MARK_INK
}
const Sticker = ({ value, color, border }: { value: React.ReactNode; color: string; bg?: string; border?: string }) => (
    <motion.span
        initial={{ scale: 2.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 15 }}
        className="inline-block rounded-[3px] px-[3px] font-extrabold align-middle"
        style={{ background: border ?? color, color: inkFor(border ?? color), lineHeight: 1.15, boxShadow: (border ?? color) === '#0A1013' ? 'inset 0 0 0 1px rgba(242,247,251,0.3)' : undefined }}
    >
        {value}
    </motion.span>
)

// Печатаемая строка с НЕСКОЛЬКИМИ стикерами в произвольных местах — та же
// техника, что и в LOGCOMBOWALK/FARADAYWALK: Typewriter печатает ПЛОСКУЮ
// строку (значения стикеров как обычный текст), после onDone вид
// подменяется на размеченную версию. break:true — печатается как обычный
// пробел, после onDone превращается в настоящий перенос строки (для
// принудительного разрыва в конкретном месте). bold — жирный текст БЕЗ
// цветной рамки (смысловое усиление слова, не термин-объект).
type LinePart = { text: string } | { sticker: string; color: string; bg?: string; border?: string } | { break: true } | { bold: string }
const TypedLineWithParts = ({ parts, onSettled }: { parts: LinePart[]; onSettled?: () => void }) => {
    const [typed, setTyped] = useState(false)
    const plainText = parts.map((p) => ('text' in p ? p.text : 'sticker' in p ? p.sticker : 'bold' in p ? p.bold : ' ')).join('')
    return (
        <div className="w-full text-center text-base md:text-lg text-[#F2F7FB]">
            {!typed ? (
                <Typewriter text={plainText} onDone={() => { setTyped(true); setTimeout(() => onSettled?.(), 450) }} />
            ) : (
                <>
                    {parts.map((p, i) => ('text' in p
                        ? <span key={i}>{withBreaks(p.text)}</span>
                        : 'sticker' in p
                            ? <Sticker key={i} value={p.sticker} color={p.color} bg={p.bg} border={p.border} />
                            : 'bold' in p
                                ? <strong key={i} className="font-extrabold">{p.bold}</strong>
                                : <br key={i} />
                    ))}
                </>
            )}
        </div>
    )
}

// SVG-версия стикера — маленькая рамка+буква, встроенная прямо в
// диаграмму (тот же визуальный язык, что и HTML-Sticker выше). ВАЖНО:
// позиционирующий transform — на СТАТИЧНОМ внешнем <g>, а не на самом
// motion.g — framer-motion для анимируемой группы перезаписывает
// transform/style своими motion-values (нужными для scale) и стирает
// вручную заданный transform-атрибут (тот же гэтча, что уже
// задокументирован в CLAUDE.md для motion.g в геометрических разборах).
const SvgTag = ({ x, y, text, color, delay = 0 }: { x: number; y: number; text: string; color: string; delay?: number }) => (
    <g transform={`translate(${x},${y})`}>
        <motion.g
            initial={{ opacity: 0, scale: 2.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 15, delay }}
        >
            <rect x={-12} y={-13} width={24} height={26} rx={3} fill={color} />
            <text x={0} y={6} textAnchor="middle" fontSize={16} fontWeight={800} fill={MARK_INK}>{text}</text>
        </motion.g>
    </g>
)


// Подпись точки O, «лежащая» на земле: рамка и буква нарисованы в плоскости земли
// (матрица из базисных векторов плоскости в проекции), тёмно-зелёная, как трава.
// Базис плоскости земли на экране: единичные векторы вдоль её краёв (оси x и y земли).
// «Буква» идёт вдоль края, поднимающегося вправо (ось y), «вниз» — вдоль края, уходящего
// вправо-вниз (ось x). Так стикер и точка O лежат на земле параллельно её краям.
export const groundMatrix = (cx: number, cy: number) => {
    const C = P3(cx, cy, 0), X = P3(cx + 1, cy, 0), Y = P3(cx, cy + 1, 0)
    const ux = { x: X.x - C.x, y: X.y - C.y }, uy = { x: Y.x - C.x, y: Y.y - C.y }
    const lx = Math.hypot(ux.x, ux.y), ly = Math.hypot(uy.x, uy.y)
    const f = (n: number) => n.toFixed(4)
    return `matrix(${f(uy.x / ly)},${f(uy.y / ly)},${f(ux.x / lx)},${f(ux.y / lx)},${C.x.toFixed(1)},${C.y.toFixed(1)})`
}

// Подпись точки O, «лежащая» на земле (тёмно-зелёная, как трава).
const oTagScreen = () => { const Op = P3(O3.x, O3.y, 0); return { x: Op.x - 32, y: Op.y + 18 } }
const GroundOTag = ({ delay = 0, pale = false }: { delay?: number; pale?: boolean }) => {
    const t = oTagScreen()
    const c = unproject(t.x, t.y)
    return (
        <g transform={groundMatrix(c.x, c.y)} opacity={pale ? 0.3 : 1} style={{ transition: 'opacity 0.25s' }}>
            <motion.g initial={{ opacity: 0, scale: 2.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 15, delay }}>
                <rect x={-15} y={-17} width={30} height={34} rx={4} fill={O_TEXT} />
                <text x={0} y={8} textAnchor="middle" fontSize={23} fontWeight={900} fill={MARK_INK}>O</text>
            </motion.g>
        </g>
    )
}

// Сама точка O — кружок, лежащий на земле (эллипс в плоскости земли).
const GroundODot = ({ fresh, delay = 0 }: { fresh: boolean; delay?: number }) => (
    <g transform={groundMatrix(O3.x, O3.y)}>
        <motion.circle
            r={7} fill={O_TEXT} stroke={O_FILL} strokeWidth={2}
            initial={fresh ? { opacity: 0 } : { opacity: 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay }}
        />
    </g>
)

// ===================================================================
// ЧЕРТЁЖ: земля (плоскость), стрела (наклонная), линия на земле, тень (проекция)
// ===================================================================
// «Из жизни»: лучник выпустил стрелу — она воткнулась в землю в точке O, на земле проведена
// линия b (ученик сам крутит её «примерно перпендикулярно»). Перпендикулярно ли стрела линии?
// Проверяем по ТЕНИ (солнце в зените ⇒ тень = проекция). Потом всё то же «по-школьному»:
// плоскость α, наклонная a, прямая b, проекция a.
// Косая проекция 3D→2D, сцена повёрнута вокруг вертикали (по часовой, если смотреть сверху).
// Стрела лежит в плоскости, перпендикулярной оси x; линия b вдоль x (φ = 0) ⟂ стреле.

export const VB_W = 340
export const VB_H = 290
const ANG = (28 * Math.PI) / 180
export const PLANE_W = 12 // ширина площадки (по x); раньше 10 — плоскость казалась узкой
export const CXW = PLANE_W / 2
export const CYW = 3.5

const A_COLOR = GGEGE_PALETTE.purple.button // наклонная a (с 2026-11-19 меняется местами с b: линия b — синяя)
const B_COLOR = GGEGE_PALETTE.blue.button // линия b: синяя — хорошо видна на светлой песочной плоскости
const PROJ_COLOR = GGEGE_SHADOW.text // тёмно-зелёный, как сама тень
// стикер слова «тень» — тёмная плашка, как тень
const SH = { color: GGEGE_SHADOW.text, bg: GGEGE_SHADOW.button, border: GGEGE_SHADOW.text }
const SHADOW_BAND = '#000' // тень — одним чёрным цветом с небольшой прозрачностью (SHADOW_OP)
const SHADOW_OP = 0.78
// Цвет слова «тень/проекция» в тексте — тот же тёмный, что и сама тень на чертеже (текст на нём белый)
const SHADOW_MARK = '#0A1013'
const SHD = { color: SHADOW_MARK, bg: SHADOW_MARK, border: SHADOW_MARK }
const SHADOW_W = 10
const PERP_WHITE = 'rgba(242,247,251,0.78)' // перпендикуляр и прямой угол у H — белый, чуть прозрачный
// Плоскость — песочная (выбрано на /test-ttp-colors): овал, почти прозрачная заливка и тот же песочный маркер слова «плоскость»
const PLANE_COLOR = '#E3CB94'
const PLANE_FILL_OP = 0.16
// маркер слова «плоскость» — того же цвета, что и заливка плоскости (с 2026-11-19; текст на нём светлый)
const blendHex = (fg: string, a: number, bg = '#161F23') => {
    const f = parseInt(fg.slice(1), 16), b = parseInt(bg.slice(1), 16)
    const ch = (sh: number) => Math.round(((f >> sh) & 255) * a + ((b >> sh) & 255) * (1 - a)).toString(16).padStart(2, '0')
    return `#${ch(16)}${ch(8)}${ch(0)}`
}
const PLANE_MARK = blendHex(PLANE_COLOR, PLANE_FILL_OP) // ровно тот цвет, каким заливка плоскости выглядит на фоне
const PLANE_STROKE_OP = 0.8
const LINE_W = 4 // единая толщина линий чертежа: b, проекция, перпендикуляр
const MARK_COLOR = GGEGE_PALETTE.orange.button
const X_COLOR = '#F2F7FB'
// Точка O лежит на земле — «травяная» подпись: светло-зелёная буква в тёмно-зелёной рамке
const O_TEXT = '#9BE3B8'
const O_FILL = '#173A2D'

// Точка O, где стрела входит в землю; a(s) = O + s·(0, 1, SLOPE) — наклон ~50° к земле (было 46°: круче — стрела выше при той же тени)
export const SLOPE = 1.2
export const O3 = { x: PLANE_W / 2, y: 2.0, z: 0 } // ближе к дальнему краю, чтобы длинное стрела и его тень помещались на площадке
export const aPoint = (s: number) => ({ x: O3.x, y: O3.y + s, z: SLOPE * s })
export const S_HIGH = 5.6 // длина стрелы по земле; тень верхушки — внутри большого овала
const CANDIDATES = [3.4, 4.5, 5.3] // ближе к верхнему концу стрелы, подальше от O
const DEFAULT_PICK = 4.5
export const PLANE_CORNERS: [number, number][] = [[0, 0], [PLANE_W, 0], [PLANE_W, 7], [0, 7]]
// Плоскость — большой овал (эллипс на земле) вокруг центра площадки
export const PLANE_RX = 8.3
export const PLANE_RY = 6.0
const OVAL_G: [number, number][] = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2
    return [CXW + PLANE_RX * Math.cos(a), CYW + PLANE_RY * Math.sin(a)]
})
export const LB = 5.6 // наибольшая полудлина линии b
// Полудлина линии b под углом φ (рад): не больше LB и не дальше края овала (с запасом 7%) — при вращении линия остаётся на плоскости
export const lineHalf = (phi: number) => {
    const ox = O3.x - CXW, oy = O3.y - CYW
    const hit = (sg: number) => {
        const dx = sg * Math.cos(phi), dy = sg * Math.sin(phi)
        const A = (dx / PLANE_RX) ** 2 + (dy / PLANE_RY) ** 2
        const B = 2 * (ox * dx / PLANE_RX ** 2 + oy * dy / PLANE_RY ** 2)
        const C = (ox / PLANE_RX) ** 2 + (oy / PLANE_RY) ** 2 - 1
        return (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A)
    }
    return Math.min(LB, 0.93 * Math.min(hit(1), hit(-1)))
}
const DEG = Math.PI / 180

const rawProj = (x: number, y: number, z: number) => {
    const dx = x - CXW, dy = y - CYW
    const rx = CXW + dx * Math.cos(ANG) + dy * Math.sin(ANG)
    const ry = CYW - dx * Math.sin(ANG) + dy * Math.cos(ANG)
    return { x: rx + 0.75 * ry, y: -(z + 0.5 * ry) }
}
// Подгоняем сцену под холст: масштаб и сдвиг по крайним точкам (плоскость + верх стрелы).
const FIT = (() => {
    const top = aPoint(S_HIGH)
    const pts = [...PLANE_CORNERS.map(([x, y]) => rawProj(x, y, 0)), ...OVAL_G.map(([x, y]) => rawProj(x, y, 0)), rawProj(top.x, top.y, top.z)]
    const minX = Math.min(...pts.map((q) => q.x)), maxX = Math.max(...pts.map((q) => q.x))
    const minY = Math.min(...pts.map((q) => q.y)), maxY = Math.max(...pts.map((q) => q.y))
    const mX = 12, mT = 16, mB = 16
    const u = Math.min((VB_W - 2 * mX) / (maxX - minX), (VB_H - mT - mB) / (maxY - minY))
    return { u, offX: mX - minX * u + ((VB_W - 2 * mX) - (maxX - minX) * u) / 2, offY: mT - minY * u + ((VB_H - mT - mB) - (maxY - minY) * u) / 2 }
})()
export const P3 = (x: number, y: number, z: number) => { const r = rawProj(x, y, z); return { x: FIT.offX + r.x * FIT.u, y: FIT.offY + r.y * FIT.u } }
const ptStr = (x: number, y: number, z: number) => { const p = P3(x, y, z); return `${p.x.toFixed(1)},${p.y.toFixed(1)}` }
const PLANE_OVAL_PTS = OVAL_G.map(([x, y]) => ptStr(x, y, 0)).join(' ')
const PLANE_OVAL_PATH = `M${OVAL_G.map(([x, y]) => ptStr(x, y, 0)).join(' L')} Z`
// Место подписи α: правый нижний край овала, чуть внутрь
export const ovalAlphaPos = () => {
    const pts = OVAL_G.map(([x, y]) => P3(x, y, 0))
    const best = pts.reduce((b, c) => (c.x + c.y > b.x + b.y ? c : b), pts[0])
    const ctr = P3(CXW, CYW, 0)
    return { x: best.x + (ctr.x - best.x) * 0.22, y: best.y + (ctr.y - best.y) * 0.22 }
}
// Обратное преобразование: точка экрана (в координатах viewBox) → точка земли (x, y).
const unproject = (sx: number, sy: number) => {
    const ryRaw = (sy - FIT.offY) / FIT.u, rxRaw = (sx - FIT.offX) / FIT.u
    const ry = -ryRaw / 0.5
    const rx = rxRaw - 0.75 * ry
    const dx = rx - CXW, dy = ry - CYW
    return { x: CXW + dx * Math.cos(ANG) - dy * Math.sin(ANG), y: CYW + dx * Math.sin(ANG) + dy * Math.cos(ANG) }
}

// Угол линии b (в градусах, φ=0 — вдоль x, то есть ⟂ стреле) приводим к (-90, 90].
const normPhi = (deg: number) => { let d = ((deg % 180) + 180) % 180; if (d > 90) d -= 180; return d }
// «Немного дискретное» вращение: каждые 15° — «залипание», у прямого угла (0°) — сильнее.
const detent = (deg: number) => {
    const d = normPhi(deg)
    const stop = Math.round(d / 15) * 15
    const range = stop === 0 ? 6.5 : 4
    return Math.abs(d - stop) <= range ? normPhi(stop) : d
}
// Плавно догоняем целевой угол по кратчайшему пути (линия не имеет направления, период 180°).
const useEasedAngle = (target: number, init: number) => {
    const [shown, setShown] = useState(init)
    useEffect(() => {
        const id = setInterval(() => {
            setShown((cur) => {
                const d = ((target - cur + 90) % 180 + 180) % 180 - 90
                return Math.abs(d) < 0.15 ? target : normPhi(cur + d * 0.26)
            })
        }, 16)
        return () => clearInterval(id)
    }, [target])
    return shown
}

const PickCtx = createContext<{ pick: number | null; setPick: (s: number | null) => void; phi: number; setPhi: (d: number) => void }>({
    pick: null, setPick: () => {}, phi: 35, setPhi: () => {},
})

const DrawPath = ({ d, color, w = 3, fresh, delay = 0, dur = 0.9 }: { d: string; color: string; w?: number; fresh: boolean; delay?: number; dur?: number }) => (
    <motion.path
        d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
        initial={fresh ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: dur, delay, ease: 'easeOut' }}
    />
)

const FadeIn = ({ children, fresh, delay = 0 }: { children: React.ReactNode; fresh: boolean; delay?: number }) => (
    <motion.g initial={{ opacity: fresh ? 0 : 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay }}>{children}</motion.g>
)

const Dot = ({ x, y, color, fresh, delay = 0 }: { x: number; y: number; color: string; fresh: boolean; delay?: number }) => (
    <g transform={`translate(${x},${y})`}>
        <motion.circle
            r={5.5} fill={color} stroke="#0B1216" strokeWidth={1.5}
            initial={fresh ? { opacity: 0 } : { opacity: 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay }}
        />
    </g>
)

// Тег-слово («линия») — как SvgTag, но шире под длину слова.
const SvgWordTag = ({ x, y, text, color, delay = 0, angle = 0, ink = MARK_INK, still = false }: { x: number; y: number; text: string; color: string; delay?: number; angle?: number; ink?: string; still?: boolean }) => {
    const w = text.length * 8.6 + 18
    return (
        <g transform={`translate(${x},${y}) rotate(${angle.toFixed(1)})`}>
            <motion.g
                initial={still ? false : { opacity: 0, scale: 2.2 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 15, delay }}
            >
                <rect x={-w / 2} y={-12} width={w} height={24} rx={3} fill={color} />
                <text x={0} y={5} textAnchor="middle" fontSize={14} fontWeight={800} fill={ink}>{text}</text>
            </motion.g>
        </g>
    )
}

const rightAngleMark = (o: { x: number; y: number; z: number }, d1: [number, number, number], d2: [number, number, number]) =>
    `M${ptStr(o.x + d1[0], o.y + d1[1], o.z + d1[2])} L${ptStr(o.x + d1[0] + d2[0], o.y + d1[1] + d2[1], o.z + d1[2] + d2[2])} L${ptStr(o.x + d2[0], o.y + d2[1], o.z + d2[2])}`

// Стрела: летит справа сверху с ускорением (остриём вперёд) и втыкается в точку O: покачивание,
// кольцо пыли и комочки земли. t — миллисекунды от старта (t<0 — ещё не началось).
const FLY_MS = 950
const spearFlight = (t: number) => {
    if (t >= FLY_MS) {
        const te = t - FLY_MS
        return { f: 0, wob: 6 * Math.exp(-te / 240) * Math.cos(te / 48), te, op: 1 }
    }
    if (t < 0) return { f: 1, wob: 0, te: -1, op: 0 }
    return { f: 1 - Math.pow(t / FLY_MS, 2.3), wob: 0, te: -1, op: Math.min(1, t / 140) }
}

const DUST = Array.from({ length: 9 }, (_, i) => ({ ang: (i / 9) * Math.PI * 2 + 0.3, dist: 26 + ((i * 37) % 22), rise: 14 + ((i * 53) % 18), r: 2 + (i % 3) }))

// Угол «?» между лучом u и лучом w (единичные векторы) из точки O: дуга рисуется, затем «?» прилетает с отскоком.
const ARROW_DIR: [number, number, number] = (() => { const n = Math.hypot(1, SLOPE); return [0, 1 / n, SLOPE / n] })()
export type AngleCfg = { color: string; arcR: number; rightSize: number; w: number; halo: boolean; bounce: number; qSize: number }
export const ANGLE_DEFAULT: AngleCfg = { color: '#F2F7FB', arcR: 1.7, rightSize: 1.5, w: 3.8, halo: true, bounce: 4.6, qSize: 28 }
const HALO = '#10181C'
const ArcQ = ({ u, w, cfg }: { u: [number, number, number]; w: [number, number, number]; cfg: AngleCfg }) => {
    const r = cfg.arcR
    const pts = Array.from({ length: 17 }, (_, i) => {
        const th = (i / 16) * (Math.PI / 2)
        return ptStr(O3.x + r * (Math.cos(th) * u[0] + Math.sin(th) * w[0]), O3.y + r * (Math.cos(th) * u[1] + Math.sin(th) * w[1]), O3.z + r * (Math.cos(th) * u[2] + Math.sin(th) * w[2]))
    })
    const c = Math.cos(Math.PI / 4), sn = Math.sin(Math.PI / 4), rl = r + 1.1
    const q = P3(O3.x + rl * (c * u[0] + sn * w[0]), O3.y + rl * (c * u[1] + sn * w[1]), O3.z + rl * (c * u[2] + sn * w[2]))
    const d = `M${pts.join(' L')}`
    const anim = { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 0.6, ease: 'easeOut' as const } }
    return (
        <g>
            {cfg.halo && <motion.path d={d} fill="none" stroke={HALO} strokeWidth={cfg.w + 3.5} strokeLinecap="round" {...anim} />}
            <motion.path d={d} fill="none" stroke={cfg.color} strokeWidth={cfg.w} strokeLinecap="round" {...anim} />
            <g transform={`translate(${q.x},${q.y})`}>
                <motion.g initial={{ opacity: 0, scale: 2.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.55 }}>
                    <text x={0} y={cfg.qSize * 0.32} textAnchor="middle" fontSize={cfg.qSize} fontWeight={900} fill={cfg.color}
                        stroke={cfg.halo ? HALO : 'none'} strokeWidth={cfg.halo ? 4 : 0} paintOrder="stroke" strokeLinejoin="round">?</text>
                </motion.g>
            </g>
        </g>
    )
}
// Крупный прямой угол 90° с сильным отскоком (на месте дуги «?»).
const BigRight = ({ d, cfg }: { d: string; cfg: AngleCfg }) => (
    <motion.g initial={{ scale: cfg.bounce, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.65, duration: 1 }}>
        {cfg.halo && <path d={d} fill="none" stroke={HALO} strokeWidth={cfg.w + 3.5} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={d} fill="none" stroke={cfg.color} strokeWidth={cfg.w} strokeLinecap="round" strokeLinejoin="round" />
    </motion.g>
)

// scene: 0 земля · 1 стрела · 2 линия · 3 вопрос · 4 тень · 5 угол 90° · 6-7 «по-школьному»
export const Figure = ({ scene, pick, beat = 0, onPick, phi = 0, rotate, fly = false, pre = 3, spearOn = true, forceLine = false, lineFresh = false, qArrow = false, qShadow = false, raShadow = false, raArrow = false, ang = ANGLE_DEFAULT }: {
    ang?: AngleCfg
    qArrow?: boolean; qShadow?: boolean; raShadow?: boolean; raArrow?: boolean
    scene: number; pick: number | null; beat?: number; onPick?: (s: number) => void
    // false — стрелы ещё нет (она появится позже отдельным экземпляром с fly)
    spearOn?: boolean
    // сцена 4: 1 — опускается солнце, 2 — с bounce появляется тёмная тень, 3 — можно выбирать точку
    pre?: number
    phi?: number
    rotate?: { onRotate: (rawDeg: number) => void; locked: boolean }
    fly?: boolean
    // линия на земле уже в сценах 0–1 (с 2026-10-09 линия появляется ДО броска стрелы)
    forceLine?: boolean
    lineFresh?: boolean
}) => {
    const school = scene >= 6
    const hasSpear = scene >= 1 && spearOn
    const hasB = scene >= 2 || forceLine
    const s = pick ?? (scene >= 5 ? DEFAULT_PICK : null)
    const later = scene > 4
    const showPerp = s != null && (later || (scene === 4 && beat >= 1))
    const showH = s != null && (later || (scene === 4 && beat >= 2))
    const showProj = s != null && (later || (scene === 4 && beat >= 3))
    const fresh4 = scene === 4
    const freshWords = scene === 6 // подписи меняются на школьные
    // солнце убрано (2026-10-09): тень появляется после отвеса и «Агась» (beat 3)
    const sunOn = false
    const shadowOn = scene === 4 ? beat >= 3 : scene === 5
    const svgRef = useRef<SVGSVGElement>(null)

    // полёт стрелы
    const [t, setT] = useState(fly ? -1 : 1e9)
    useEffect(() => {
        if (!fly) return
        const t0 = performance.now() + 450
        const id = setInterval(() => { const e = performance.now() - t0; setT(e); if (e > 2600) clearInterval(id) }, 16)
        return () => clearInterval(id)
    }, [fly])
    // fly включили, а таймер ещё не тикнул — стрелы пока нет (иначе мигнёт на месте)
    const flight = spearFlight(fly && t > 1e8 ? -1 : t)

    const Op = P3(O3.x, O3.y, 0)
    const planePts = PLANE_OVAL_PTS
    const planePath = PLANE_OVAL_PATH

    const top = aPoint(S_HIGH)
    const aTop = P3(top.x, top.y, top.z)
    const vx = aTop.x - Op.x, vy = aTop.y - Op.y
    const vLen = Math.hypot(vx, vy)
    const spearRot = (Math.atan2(-vx / vLen, vy / vLen) * 180) / Math.PI
    // толщина стрелы осталась прежней (по длине 4.2 при наклоне 1.05), хотя сама стрела стала длиннее
    const oldTop = P3(O3.x, O3.y + 4.2, 1.05 * 4.2)
    const spearW = Math.hypot(oldTop.x - Op.x, oldTop.y - Op.y) / 8.3

    // линия b через O под углом φ (на земле), ручка — на «ближнем к зрителю» конце
    const ph = phi * DEG
    const lh = lineHalf(ph)
    const e1 = P3(O3.x + lh * Math.cos(ph), O3.y + lh * Math.sin(ph), 0)
    const e2 = P3(O3.x - lh * Math.cos(ph), O3.y - lh * Math.sin(ph), 0)
    const bPath = `M${e2.x.toFixed(1)},${e2.y.toFixed(1)} L${e1.x.toFixed(1)},${e1.y.toFixed(1)}`
    const handle = e1.y > e2.y ? e1 : e2
    const tagEnd = e1.y > e2.y ? e2 : e1
    // подпись «линия» — вдоль линии, ЗА ближним концом (за ручкой): там нет ни стрелы, ни точки O
    let tagAng = (Math.atan2(e1.y - e2.y, e1.x - e2.x) * 180) / Math.PI
    if (tagAng > 90) tagAng -= 180
    if (tagAng < -90) tagAng += 180
    if (Math.abs(tagAng) > 62) tagAng = 0 // почти вертикальную линию подписываем горизонтально — так читается
    const tdx = handle.x - tagEnd.x, tdy = handle.y - tagEnd.y, tdl = Math.hypot(tdx, tdy) || 1
    const tagPos = { x: handle.x + (tdx / tdl) * 52, y: handle.y + (tdy / tdl) * 52 }
    // линия (с подписью) проходит по стикеру O — рисуем его бледно
    const segDist = (p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
        const vx2 = b.x - a.x, vy2 = b.y - a.y, l2 = vx2 * vx2 + vy2 * vy2 || 1
        const k = Math.max(0, Math.min(1, ((p.x - a.x) * vx2 + (p.y - a.y) * vy2) / l2))
        return Math.hypot(p.x - a.x - k * vx2, p.y - a.y - k * vy2)
    }
    const oT = oTagScreen()
    const oTagCrossed = hasB && (segDist(oT, e2, e1) < 22 || (!school && Math.hypot(tagPos.x - oT.x, tagPos.y - oT.y) < 40))

    const cs = PLANE_CORNERS.map(([x, y]) => P3(x, y, 0))
    const center = P3(CXW, CYW, 0)
    const alphaPos = ovalAlphaPos()

    const onHandleMove = (e: React.PointerEvent) => {
        if (!rotate || rotate.locked || !svgRef.current) return
        const ctm = svgRef.current.getScreenCTM()
        if (!ctm) return
        const pt = svgRef.current.createSVGPoint()
        pt.x = e.clientX; pt.y = e.clientY
        const q = pt.matrixTransform(ctm.inverse())
        const w = unproject(q.x, q.y)
        rotate.onRotate((Math.atan2(w.y - O3.y, w.x - O3.x) * 180) / Math.PI)
    }

    let projEl: React.ReactNode = null
    if (s != null) {
        const pP = aPoint(s)
        const H = P3(O3.x, O3.y + s, 0)
        const Pp = P3(pP.x, pP.y, pP.z)
        const dx = H.x - Op.x, dy = H.y - Op.y
        const len = Math.hypot(dx, dy) || 1
        let nx = -dy / len, ny = dx / len
        if (ny < 0) { nx = -nx; ny = -ny }
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI
        const tx = (Op.x + H.x) / 2 + nx * 20, ty = (Op.y + H.y) / 2 + ny * 20
        projEl = (
            <>
                {showPerp && (
                    <>
                        <motion.line
                            x1={Pp.x} y1={Pp.y} stroke={PERP_WHITE} strokeWidth={LINE_W - 1} strokeLinecap="round" strokeDasharray="6 6"
                            initial={fresh4 ? { x2: Pp.x, y2: Pp.y } : { x2: H.x, y2: H.y }} animate={{ x2: H.x, y2: H.y }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                        <Dot x={Pp.x} y={Pp.y} color={A_COLOR} fresh={fresh4} />
                    </>
                )}
                {showH && (
                    <>
                        <FadeIn fresh={fresh4}>
                            <path d={rightAngleMark({ x: O3.x, y: O3.y + s, z: 0 }, [0, -0.9, 0], [0, 0, 0.9])} fill="none" stroke={PERP_WHITE} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                        </FadeIn>
                        <Dot x={H.x} y={H.y} color={X_COLOR} fresh={fresh4} />
                        <SvgTag x={H.x + 22} y={H.y - 4} text="H" color={X_COLOR} delay={fresh4 ? 0.2 : 0} />
                    </>
                )}
                {showProj && (
                    <>
                        {!shadowOn && <DrawPath d={`M${Op.x},${Op.y} L${H.x},${H.y}`} color={hexToRgba(SHADOW_BAND, SHADOW_OP)} w={SHADOW_W} fresh={false} dur={0.9} />}
                        {/* подпись лежит на самой тени и пишется белым по тёмной полосе */}
                        <g transform={groundMatrix(O3.x, O3.y + s / 2)}>
                            <motion.g
                                key={school ? 's' : 'l'}
                                initial={fresh4 || freshWords ? { opacity: 0, scale: 2 } : { opacity: 1, scale: 1 }} animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 320, damping: 15, delay: fresh4 ? 0.9 : freshWords ? 0.3 : 0 }}
                            >
                                <text x={0} y={2.6} textAnchor="middle" fontSize={12} fontWeight={800} fill={X_COLOR}>{school ? 'проекция a' : 'тень'}</text>
                            </motion.g>
                        </g>
                    </>
                )}
            </>
        )
    }

    const perpendicular = Math.abs(phi) < 0.6
    const shake = flight.te >= 0 && flight.te < 320 ? Math.sin(flight.te / 18) * 2.6 * Math.exp(-flight.te / 110) : 0
    return (
        <svg ref={svgRef} viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible', touchAction: rotate && !rotate.locked ? 'none' : undefined }}>
            <defs>
                <radialGradient id="ttpSunGlow">
                    <stop offset="0%" stopColor="#FFE27A" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#FFE27A" stopOpacity="0" />
                </radialGradient>
            </defs>
            <g transform={`translate(${shake},0)`}>
                {/* земля: заливка без яркой обводки (обводка — только «по-школьному») */}
                <motion.polygon
                    points={planePts} fill={hexToRgba(PLANE_COLOR, PLANE_FILL_OP)}
                    stroke={hexToRgba(PLANE_COLOR, PLANE_STROKE_OP)} strokeWidth={school ? 3 : 2} strokeLinejoin="round"
                    initial={{ opacity: scene === 0 ? 0 : 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}
                />
                {school && <DrawPath d={planePath} color={PLANE_COLOR} w={3} fresh dur={0.9} />}
                {school && (
                    <motion.text x={alphaPos.x} y={alphaPos.y + 6} textAnchor="middle" fontSize={20} fontStyle="italic" fill={PLANE_COLOR} fontWeight={800}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.4 }}>α</motion.text>
                )}

                {/* тёмная тень стрелы на земле (bounce) */}
                {shadowOn && (() => {
                    const Hm = P3(O3.x, O3.y + S_HIGH, 0)
                    const dx = Hm.x - Op.x, dy = Hm.y - Op.y
                    // тень «выстреливает» из точки O вверх-вправо с крупным перелётом (bounce)
                    return (
                        <motion.line
                            x1={Op.x} y1={Op.y} stroke={SHADOW_BAND} strokeOpacity={SHADOW_OP} strokeWidth={SHADOW_W} strokeLinecap="round"
                            initial={fresh4 ? { x2: Op.x, y2: Op.y, opacity: 0 } : { x2: Op.x + dx, y2: Op.y + dy, opacity: 1 }}
                            animate={{ x2: Op.x + dx, y2: Op.y + dy, opacity: 1 }}
                            transition={{ type: 'spring', bounce: 0.6, duration: 1.1, opacity: { duration: 0.15 } }}
                        />
                    )
                })()}

                {hasB && (
                    <>
                        <DrawPath d={bPath} color={B_COLOR} w={LINE_W} fresh={(scene === 2 && !rotate) || lineFresh} dur={0.9} />
                        {!school && <SvgWordTag x={tagPos.x} y={tagPos.y} angle={tagAng} text="линия" color={B_COLOR} delay={scene === 2 || lineFresh ? 0.7 : 0} />}
                        {school && <SvgTag x={tagEnd.x - 4} y={tagEnd.y - 18} text="b" color={B_COLOR} delay={0.3} />}
                    </>
                )}

                {/* стрела (картинка): летит и втыкается. Подписей нет — «оно и так стрела» */}
                {hasSpear && flight.op > 0 && (
                    <g transform={`translate(${Op.x + vx * 1.5 * flight.f},${Op.y + vy * 1.5 * flight.f})`} opacity={flight.op}>
                        {flight.f > 0.02 && (
                            <line x1={vx * 0.0} y1={vy * 0.0} x2={vx * 0.55 * flight.f} y2={vy * 0.55 * flight.f} stroke="#F2F7FB" strokeOpacity={0.28 * flight.f} strokeWidth={3} strokeLinecap="round" transform={`translate(${vx},${vy})`} />
                        )}
                        <g transform={`rotate(${flight.wob})`}>
                            <g transform={`rotate(${spearRot})`}>
                                {/* стрела (949×114, остриё справа): поворачиваем остриём вверх, остриё — в точке O */}
                                <g transform={`translate(${-spearW / 2},${vLen}) rotate(-90)`}>
                                    <image href="/ttp-arrow-bright.webp" x={0} y={0} width={vLen} height={spearW} preserveAspectRatio="none" />
                                </g>
                            </g>
                        </g>
                    </g>
                )}
                {school && <line x1={Op.x} y1={Op.y} x2={aTop.x} y2={aTop.y} stroke={A_COLOR} strokeWidth={3} strokeLinecap="round" opacity={0.7} />}
                {school && <SvgTag x={aTop.x + 18} y={aTop.y + 2} text="a" color={A_COLOR} delay={0.3} />}

                {/* удар: кольцо пыли и комочки земли */}
                {hasSpear && flight.te >= 0 && flight.te < 800 && (
                    <g transform={`translate(${Op.x},${Op.y})`}>
                        <ellipse rx={10 + 62 * (flight.te / 650)} ry={(10 + 62 * (flight.te / 650)) * 0.38} fill="none" stroke="#E7D3A8" strokeWidth={3} opacity={Math.max(0, 0.7 * (1 - flight.te / 650))} />
                        {DUST.map((d, i) => {
                            const k = Math.min(1, flight.te / 700)
                            return <circle key={i} cx={Math.cos(d.ang) * d.dist * k} cy={Math.sin(d.ang) * d.dist * k * 0.45 - Math.sin(Math.PI * k) * d.rise} r={d.r} fill="#C9A978" opacity={Math.max(0, 1 - k)} />
                        })}
                    </g>
                )}

                {hasSpear && <GroundODot fresh={scene === 1} delay={FLY_MS / 1000 + 0.45} />}
                {hasSpear && <GroundOTag pale={oTagCrossed} delay={scene === 1 ? FLY_MS / 1000 + 0.75 : 0} />}

                {projEl}

                {/* угол стрела–линия: «?» → прямой угол */}
                {hasSpear && qArrow && !raArrow && <ArcQ cfg={ang} u={[-1, 0, 0]} w={ARROW_DIR} />}
                {hasSpear && raArrow && <BigRight cfg={ang} d={rightAngleMark(O3, [-ang.rightSize, 0, 0], [0, ang.rightSize * ARROW_DIR[1], ang.rightSize * ARROW_DIR[2]])} />}
                {/* угол тень–линия: «?» → прямой угол */}
                {qShadow && !raShadow && <ArcQ cfg={ang} u={[1, 0, 0]} w={[0, 1, 0]} />}
                {raShadow && perpendicular && <BigRight cfg={ang} d={rightAngleMark(O3, [ang.rightSize, 0, 0], [0, ang.rightSize, 0])} />}

                {/* солнце (стикер) опускается слева сверху */}
                {sunOn && (
                    <g transform="translate(48,40)">
                        <motion.g
                            initial={fresh4 ? { y: -110, opacity: 0 } : { y: 0, opacity: 1 }} animate={{ y: 0, opacity: 1 }}
                            transition={{ type: 'spring', bounce: 0.45, duration: 1.1 }}
                        >
                            <g className="animate-sun-bob">
                                <circle r={46} fill="url(#ttpSunGlow)" />
                                <image href="/lesson-pics/sun.svg" x={-32} y={-32} width={64} height={64} />
                            </g>
                        </motion.g>
                    </g>
                )}

                {/* точки на стреле, из которых можно «опустить луч» */}
                {scene === 4 && pick == null && onPick && pre >= 3 && CANDIDATES.map((c) => {
                    const p = aPoint(c); const q = P3(p.x, p.y, p.z)
                    return (
                        <g key={c} onClick={() => onPick(c)} style={{ cursor: 'pointer' }}>
                            <circle cx={q.x} cy={q.y} r={20} fill="transparent" />
                            <motion.circle cx={q.x} cy={q.y} r={13} fill="none" stroke={A_COLOR} strokeWidth={2}
                                animate={{ opacity: [0.15, 0.7, 0.15] }} transition={{ duration: 1.4, repeat: Infinity }} />
                            <circle cx={q.x} cy={q.y} r={6.5} fill={A_COLOR} stroke="#0B1216" strokeWidth={1.5} />
                        </g>
                    )
                })}

                {/* ручка вращения линии b */}
                {rotate && (
                    <g
                        onPointerDown={(e) => { if (!rotate.locked) { try { (e.currentTarget as Element).setPointerCapture(e.pointerId) } catch { /* не страшно: ведём по move */ } } }}
                        onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') onHandleMove(e) }}
                        style={{ cursor: rotate.locked ? 'default' : 'grab', touchAction: 'none' }}
                    >
                        <circle cx={handle.x} cy={handle.y} r={26} fill="transparent" />
                        {!rotate.locked && (
                            <motion.circle cx={handle.x} cy={handle.y} r={16} fill="none" stroke={B_COLOR} strokeWidth={2}
                                animate={{ opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 1.3, repeat: Infinity }} />
                        )}
                        <circle cx={handle.x} cy={handle.y} r={9} fill={B_COLOR} stroke="#0B1216" strokeWidth={2} />
                    </g>
                )}
            </g>
        </svg>
    )
}

type SceneProps = { onSettled?: (nextLabel?: string) => void; leaving?: boolean; onAutoNext?: () => void }

const SceneBox = ({ children }: { children: React.ReactNode }) => <div className="w-full flex flex-col items-center gap-3">{children}</div>

// Лучник (Lottie): один цикл выстрела — кадры BOW_FROM…BOW_TO.
const BOW_FROM = 109, BOW_TO = 214
// Угол линии на плоскости в первых сценах: перпендикулярна будущей стреле (φ = 0).
const GROUND_PHI = 0

const GuessBtn = ({ children, onClick, color }: { children: React.ReactNode; onClick: () => void; color: string }) => (
    <button type="button" onClick={onClick} className="flex-1 rounded-xl border-2 px-3 py-3 text-base font-black active:translate-y-[2px]"
        style={{ borderColor: color, backgroundColor: hexToRgba(color, 0.14), color }}>
        {children}
    </button>
)

// Кнопка-подтверждение внутри единой сцены: подпись повторяет тезис.
const AckBtn = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }} className="w-full">
        <button type="button" onClick={onClick} className={cn('w-full', walkthroughButtonClass(true))} style={walkthroughButtonStyle(true)}>
            {label}
        </button>
    </motion.div>
)

// ЕДИНАЯ сцена: один чертёж сверху (прилипает к верху экрана), дальше он только дорисовывается:
// плоскость → линия → выстрел лучника → стрела → перпендикуляр от оперения → точка H → тень → угол 90° → вывод.
// «По-школьному» (плоскость α, наклонная a…) убрано 2026-12-03: дальше идут мини-игры с теми же стрелами и тенями.
// Тексты и кнопки идут ниже по очереди; прошлые бледнеют после каждого подтверждения.
// Номера st: 0 «плоскость» · 1 чертёж · 2 «линия» · 3 кнопка · 4 лучник · 5 кнопка · 6 вопрос · 7-9 правило · 10 кнопка ·
// 11 перпендикуляр · 12 вывод → кнопка «Изи катка» внизу (следующая сцена).
// ВАЖНО: компонент объявлен СНАРУЖИ MainScene — иначе на каждый setState он новый тип и всё внутри (печать строк) перемонтируется.
const Blk = ({ dim, children }: { dim: boolean; children: React.ReactNode }) => (
    <div className="w-full" style={{ opacity: dim ? 0.3 : 1, filter: dim ? 'grayscale(1)' : undefined, transition: 'opacity 0.4s' }}>{children}</div>
)
const ACK_STAGES = [4, 6, 8, 10]
const MainScene = ({ onSettled }: SceneProps) => {
    // сначала молча рисуем плоскость, потом линию на ней, и только затем подписываем текстом
    const [st, setSt] = useState(1)
    const [line, setLine] = useState(false)
    // -1 лучника нет · 0 стоит · 1 стреляет · 2 уехал · 3 стрела летит · 4 воткнулась
    const [bow, setBow] = useState(-1)
    const [shootBtn, setShootBtn] = useState(false)
    const [pickS, setPickS] = useState<number | null>(null)
    const [beat, setBeat] = useState(0)
    const [qArrow, setQArrow] = useState(false)
    const [qShadow, setQShadow] = useState(false)
    const [raShadow, setRaShadow] = useState(false)
    const [raArrow, setRaArrow] = useState(false)
    const [party, setParty] = useState(false)
    const lottieRef = useRef<LottieRefCurrentProps>(null)
    const endRef = useRef<HTMLDivElement>(null)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    const go = (n: number, ms = 0) => later(() => setSt((s) => Math.max(s, n)), ms)
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    useEffect(() => {
        later(() => setLine(true), 1500)
        later(() => setSt((s) => Math.max(s, 2)), 1500 + 1500)
    }, [])
    // новый текст/кнопка — прокручиваем так, чтобы они были видны под чертежом
    useEffect(() => {
        const t = setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 350)
        return () => clearTimeout(t)
    }, [st, bow, shootBtn])

    const past = (n: number) => ACK_STAGES.some((a) => a > n && st >= a)

    const shotDone = useRef(false)
    const afterShot = () => {
        if (shotDone.current) return
        shotDone.current = true
        later(() => setBow(2), 300)
        later(() => setBow(3), 1700)
        later(() => setBow(4), 1700 + 450 + FLY_MS + 1300)
    }
    const shoot = () => {
        setShootBtn(false)
        setBow(1)
        lottieRef.current?.playSegments([BOW_FROM, BOW_TO], true)
        later(afterShot, ((BOW_TO - BOW_FROM) / 60) * 1000 + 300)
    }
    const startBow = () => {
        setSt(4); setBow(0)
        later(() => setShootBtn(true), 700)
    }
    const startPerp = () => {
        // пауза 1,5 с → перпендикуляр → точка H → тень → пауза 1,5 с → угол «?» между тенью и линией → кнопка
        later(() => { setPickS(S_HIGH); setBeat(1) }, 1500)
        later(() => setBeat(2), 1500 + 1100)
        later(() => setBeat(3), 1500 + 2200)
        later(() => setQShadow(true), 1500 + 2200 + 1500)
        later(() => setSt((s) => Math.max(s, 9)), 1500 + 2200 + 1500 + 1500)
    }
    const scene = st >= 8 ? 4 : bow >= 3 ? 1 : 0

    return (
        <SceneBox>
            {st >= 1 && (
                <div className="sticky top-0 z-20 w-full bg-[#161F23] pb-4">
                    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="w-full">
                        <div className="relative mx-auto w-full max-w-[448px]" style={{ aspectRatio: '340 / 290', overflowX: 'clip' }}>
                            <motion.div className="absolute inset-0" initial={false} animate={{ opacity: bow >= 0 && bow < 2 ? 0.3 : 1 }} transition={{ duration: 0.6, delay: bow >= 2 ? 0.7 : 0 }}>
                                <Figure scene={scene} pick={pickS} beat={beat} phi={GROUND_PHI} forceLine={line} lineFresh fly={bow >= 3} spearOn={bow >= 3} qArrow={qArrow} qShadow={qShadow} raShadow={raShadow} raArrow={raArrow} />
                            </motion.div>
                            {bow >= 0 && (
                                <motion.div
                                    className="absolute bottom-0 w-[46%]" style={{ left: '27%' }}
                                    initial={{ opacity: 0, scale: 0.7 }}
                                    animate={bow >= 2 ? { opacity: 1, scale: 1, x: '260%' } : { opacity: 1, scale: 1, x: 0 }}
                                    transition={bow >= 2 ? { duration: 0.7, ease: 'easeIn' } : { type: 'spring', bounce: 0.4, duration: 0.6 }}
                                >
                                    <div style={{ transform: 'rotate(25deg) scaleX(-1)' }}>
                                        <Lottie lottieRef={lottieRef} animationData={bowAnim} autoplay={false} loop={false} onDOMLoaded={() => lottieRef.current?.goToAndStop(BOW_FROM, true)} />
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
            {st >= 2 && (
                <Blk dim={past(2)}>
                    <TypedLineWithParts
                        parts={[{ text: 'Это ' }, { sticker: 'плоскость', color: PLANE_MARK }, { text: ' и на ней ' }, { sticker: 'линия', color: B_COLOR }]}
                        onSettled={() => go(3, 1000)}
                    />
                </Blk>
            )}
            {st === 3 && <AckBtn label="Вижу 👀 плоскость и линию на ней" onClick={startBow} />}
            {shootBtn && <AckBtn label="Лучник, огонь!" onClick={shoot} />}
            {bow >= 4 && (
                <Blk dim={past(4)}>
                    <TypedLineWithParts
                        parts={[{ text: 'Стрела воткнулась в ' }, { sticker: 'линию', color: B_COLOR }, { text: ' в точке ' }, { sticker: 'O', color: O_TEXT }, { text: '.' }]}
                        onSettled={() => go(5)}
                    />
                </Blk>
            )}
            {st === 5 && <AckBtn label="Стрела попала в линию" onClick={() => setSt(6)} />}
            {st >= 6 && (
                <Blk dim={past(6)}>
                    <TypedLineWithParts
                        parts={[{ text: 'А ' }, { bold: 'перпендикулярно' }, { text: ' ли ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' этой ' }, { sticker: 'линии', color: B_COLOR }, { text: '? 🤔' }]}
                        onSettled={() => { later(() => setQArrow(true), 300); go(7, 1300) }}
                    />
                </Blk>
            )}
            {st === 7 && <AckBtn label="Как понять?" onClick={() => setSt(8)} />}
            {st >= 8 && (
                <Blk dim={past(8)}>
                    <TypedLineWithParts
                        parts={[{ text: 'Чтобы понять, надо ответить: а перпендикулярна ли ' }, { sticker: 'ТЕНЬ', ...SHD }, { text: ' стрелы этой ' }, { sticker: 'линии', color: B_COLOR }, { text: '?' }]}
                        onSettled={startPerp}
                    />
                </Blk>
            )}
            {st === 9 && <AckBtn label="Так, интересно" onClick={() => setSt(10)} />}
            {st >= 10 && (
                <Blk dim={past(10)}>
                    <TypedLineWithParts
                        parts={[{ text: 'Если ' }, { sticker: 'тень', ...SHD }, { text: ' ⟂ ' }, { sticker: 'линии', color: B_COLOR }]}
                        onSettled={() => { later(() => setRaShadow(true), 200); go(11, 1500) }}
                    />
                </Blk>
            )}
            {st >= 11 && (
                <Blk dim={past(11)}>
                    <TypedLineWithParts
                        parts={[{ text: 'то и ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' ⟂ ' }, { sticker: 'линии', color: B_COLOR }]}
                        onSettled={() => { later(() => setRaArrow(true), 200); go(12, 1800) }}
                    />
                </Blk>
            )}
            {st >= 12 && (
                <Blk dim={past(12)}>
                    <TypedLineWithParts
                        parts={[{ text: 'А если ' }, { sticker: 'тень', ...SHD }, { text: ' НЕ ⟂ — то и ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' НЕ ⟂.' }]}
                        onSettled={() => { setParty(true); later(() => onSettled?.('Изи катка'), 700) }}
                    />
                    {party && <LocalAnswerConfetti />}
                </Blk>
            )}
            <div ref={endRef} className="h-1 w-full" />
        </SceneBox>
    )
}



// ===== Итог: ТТП ещё раз на чертеже (по шагам) =====
// «Наклонная ⟂ прямой» → наклонная (+подпись), прямая (+подпись), угол 90° между ними →
// «ТОЛЬКО если проекция ⟂ прямой» → проекция (+подпись), угол 90° между проекцией и прямой.
const tagAlong = (a: { x: number; y: number }, b: { x: number; y: number }, t: number, off: number) => {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1
    let ang = (Math.atan2(dy, dx) * 180) / Math.PI
    if (ang > 90) ang -= 180
    if (ang < -90) ang += 180
    const r = (ang * Math.PI) / 180
    // off > 0 — над линией (по экрану), off < 0 — под ней
    return { x: a.x + dx * t + Math.sin(r) * off, y: a.y + dy * t - Math.cos(r) * off, ang }
}

// Значок прямого угла: белый, появляется крупно с отскоком (масштаб вокруг самого значка).
const BounceMark = ({ d }: { d: string }) => (
    <motion.g initial={{ scale: 3.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.6, duration: 0.9 }}>
        <path d={d} fill="none" stroke={X_COLOR} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </motion.g>
)

export const TheoremFigure = ({ stage }: { stage: number }) => {
    const Op = P3(O3.x, O3.y, 0)
    const top = aPoint(S_HIGH)
    const T = P3(top.x, top.y, top.z)
    const Hf = P3(O3.x, O3.y + S_HIGH, 0)
    const bL = P3(O3.x - lineHalf(0), O3.y, 0), bR = P3(O3.x + lineHalf(0), O3.y, 0)
    const planePts = PLANE_OVAL_PTS
    const cs = PLANE_CORNERS.map(([x, y]) => P3(x, y, 0))
    const farCorner = cs.reduce((best, c) => (c.x < best.x ? c : best), cs[0])
    const center = P3(CXW, CYW, 0)
    const bush = { x: farCorner.x + (center.x - farCorner.x) * 0.3, y: farCorner.y + (center.y - farCorner.y) * 0.3 + 4 }
    const aTag = tagAlong(Op, T, 0.62, 18)
    const bTag = tagAlong(Op, bL, 0.78, -17)
    const pTag = tagAlong(Op, Hf, 0.55, -17)
    const aLen = Math.hypot(0, 1, SLOPE)
    return (
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible' }}>
            <polygon points={planePts} fill={hexToRgba(PLANE_COLOR, PLANE_FILL_OP)} stroke={hexToRgba(PLANE_COLOR, PLANE_STROKE_OP)} strokeWidth={2} strokeLinejoin="round" />
            <g transform={`translate(${bush.x},${bush.y}) scale(0.62)`} opacity={0.85}>
                <ellipse cx={2} cy={2} rx={34} ry={9} fill="#04080A" opacity={0.28} />
                <circle cx={-17} cy={-9} r={15} fill="#3E7D3C" />
                <circle cx={19} cy={-8} r={14} fill="#468A42" />
                <circle cx={1} cy={-16} r={19} fill="#4F9A4A" />
                <circle cx={-6} cy={-22} r={7} fill="#74BD62" opacity={0.7} />
            </g>
            {stage >= 4 && (
                <>
                    <DrawPath d={`M${Op.x},${Op.y} L${Hf.x},${Hf.y}`} color={hexToRgba(SHADOW_BAND, SHADOW_OP)} w={SHADOW_W} fresh dur={0.8} />
                    <SvgWordTag x={pTag.x} y={pTag.y} angle={pTag.ang} text="проекция" color={SHADOW_MARK} ink="#F2F7FB" delay={0.6} />
                </>
            )}
            {stage >= 2 && (
                <>
                    <DrawPath d={`M${bL.x},${bL.y} L${bR.x},${bR.y}`} color={B_COLOR} w={4} fresh dur={0.8} />
                    <SvgWordTag x={bTag.x} y={bTag.y} angle={bTag.ang} text="прямая" color={B_COLOR} delay={0.6} />
                </>
            )}
            {stage >= 3 && (
                <BounceMark d={rightAngleMark(O3, [0.95, 0, 0], [0, 0.95 / aLen, (0.95 * SLOPE) / aLen])} />
            )}
            {stage >= 5 && (
                <BounceMark d={rightAngleMark(O3, [-0.9, 0, 0], [0, 0.9, 0])} />
            )}
            {stage >= 1 && (
                <>
                    <DrawPath d={`M${Op.x},${Op.y} L${T.x},${T.y}`} color={A_COLOR} w={4} fresh dur={0.8} />
                    <SvgWordTag x={aTag.x} y={aTag.y} angle={aTag.ang} text="наклонная" color={A_COLOR} delay={0.6} />
                </>
            )}
            <circle cx={Op.x} cy={Op.y} r={4.5} fill={X_COLOR} stroke="#0B1216" strokeWidth={1.5} />
        </svg>
    )
}

const TheoremScene = ({ onSettled }: SceneProps) => {
    // 0 печать «Наклонная ⟂ прямой» · 1 наклонная · 2 прямая · 3 угол 90° · 4 «ТОЛЬКО если…» напечатано → проекция · 5 угол 90°
    const [stage, setStage] = useState(0)
    const [onlyIf, setOnlyIf] = useState(false)
    const [final, setFinal] = useState(false)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)) }
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ sticker: 'Наклонная', color: A_COLOR }, { text: ' перпендикулярна ' }, { sticker: 'прямой', color: B_COLOR }]}
                onSettled={() => {
                    setStage(1)
                    later(1600, () => setStage(2))
                    later(3200, () => setStage(3))
                    later(4300, () => setOnlyIf(true))
                }}
            />
            <DiagramBlock><TheoremFigure stage={stage} /></DiagramBlock>
            {onlyIf && (
                <TypedLineWithParts
                    parts={[
                        { bold: 'ТОЛЬКО' }, { break: true },
                        { text: 'если ' }, { sticker: 'проекция', ...SHD }, { text: ' перпендикулярна ' }, { sticker: 'прямой', color: B_COLOR },
                    ]}
                    onSettled={() => {
                        setStage(4)
                        later(1600, () => setStage(5))
                        later(3800, () => setFinal(true))
                    }}
                />
            )}
            {final && (
                <TypedLineWithParts
                    parts={[{ text: 'Это и есть ' }, { bold: 'Теорема о Трёх Перпендикулярах' }, { text: ' (ТТП) 🎉' }]}
                    onSettled={() => onSettled?.()}
                />
            )}
        </SceneBox>
    )
}

// ===================================================================
// ПРАКТИКА после «Изи катка» (с 2026-12-03 вместо «по-школьному» и теоремы):
// те же земля, линия, стрелы и тени — ученик сам крутит линию и ищет ⟂ стрелы.
// ===================================================================
type W3 = [number, number, number]
// Линия полигона — как в первой сцене (вдоль оси x земли, ARENA_A = 0): так тень ⟂ линии и на экране
// выглядит почти прямым углом (горизонтальная линия дала бы на экране ~30° — путает).
const ARENA_A = 0
const ARENA_O = { x: O3.x, y: O3.y }
const ARENA_L: [number, number] = [Math.cos(ARENA_A), Math.sin(ARENA_A)]
// полудлина линии полигона: до края овала с запасом
const ARENA_HALF = (() => {
    const ox = ARENA_O.x - CXW, oy = ARENA_O.y - CYW
    const hit = (sg: number) => {
        const dx = sg * ARENA_L[0], dy = sg * ARENA_L[1]
        const A = (dx / PLANE_RX) ** 2 + (dy / PLANE_RY) ** 2
        const B = 2 * (ox * dx / PLANE_RX ** 2 + oy * dy / PLANE_RY ** 2)
        const C = (ox / PLANE_RX) ** 2 + (oy / PLANE_RY) ** 2 - 1
        return (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A)
    }
    return 0.9 * Math.min(hit(1), hit(-1))
})()
const arenaPt = (t: number): [number, number] => [ARENA_O.x + t * ARENA_L[0], ARENA_O.y + t * ARENA_L[1]]
// стрела в точке t на линии; th — угол её тени с линией на земле (90° — тень ⟂ линии), slope — крутизна
type ArenaArrow = { x: number; th: number; L?: number; slope?: number }
// толщина картинки стрелы — та же, что у главной стрелы
const SPEAR_W = (() => { const a = P3(O3.x, O3.y, 0), b = P3(O3.x, O3.y + 4.2, 1.05 * 4.2); return Math.hypot(b.x - a.x, b.y - a.y) / 8.3 })()
const arrowGeo = (a: ArenaArrow) => {
    const L = a.L ?? 3.2, k = a.slope ?? SLOPE
    const c = Math.cos(ARENA_A + a.th * DEG), s = Math.sin(ARENA_A + a.th * DEG)
    const [bx, by] = arenaPt(a.x)
    const base: W3 = [bx, by, 0]
    const top: W3 = [bx + L * c, by + L * s, L * k]
    const foot: W3 = [bx + L * c, by + L * s, 0]
    const n = Math.hypot(1, k)
    return { base, top, foot, c, s, dir: [c / n, s / n, k / n] as W3 }
}
// угол тени с линией — всегда от «правой» половины линии (так подпись не наезжает на стрелу)
const shadowAngle = (th: number) => ({ ang: Math.round(th), from: 0 })

const SpearImg = ({ base, top }: { base: W3; top: W3 }) => {
    const B = P3(...base), T = P3(...top)
    const vx = T.x - B.x, vy = T.y - B.y, len = Math.hypot(vx, vy) || 1
    const rot = (Math.atan2(-vx / len, vy / len) * 180) / Math.PI
    return (
        <g transform={`rotate(${rot.toFixed(2)})`}>
            <g transform={`translate(${-SPEAR_W / 2},${len}) rotate(-90)`}>
                <image href="/ttp-arrow-bright.webp" x={0} y={0} width={len} height={SPEAR_W} preserveAspectRatio="none" />
            </g>
        </g>
    )
}

const HaloText = ({ x, y, text, color = X_COLOR, size = 16, delay = 0, still = false }: { x: number; y: number; text: string; color?: string; size?: number; delay?: number; still?: boolean }) => (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}>
        <motion.g initial={still ? false : { opacity: 0, scale: 2.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14, delay }}>
            <text x={0} y={size * 0.34} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}
                stroke={HALO} strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">{text}</text>
        </motion.g>
    </g>
)

// угол тени с линией на земле: дуга и число, а у 90° — значок прямого угла
const ShadowAngleMark = ({ a, delay = 0, still = false }: { a: ArenaArrow; delay?: number; still?: boolean }) => {
    const { ang, from } = shadowAngle(a.th)
    const [ox, oy] = arenaPt(a.x)
    const r = 1.45
    const mid = ARENA_A + ((from === 0 ? ang / 2 : 180 - ang / 2) * DEG)
    const lab = P3(ox + 2.7 * Math.cos(mid), oy + 2.7 * Math.sin(mid), 0)
    if (ang === 90) {
        const pc = Math.cos(ARENA_A + Math.PI / 2), ps = Math.sin(ARENA_A + Math.PI / 2)
        const d = rightAngleMark({ x: ox, y: oy, z: 0 }, [1.25 * ARENA_L[0], 1.25 * ARENA_L[1], 0], [1.25 * pc, 1.25 * ps, 0])
        return (
            <g>
                <motion.g initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay }}>
                    <path d={d} fill="none" stroke={HALO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={d} fill="none" stroke={X_COLOR} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
                <HaloText x={lab.x} y={lab.y} text="90°" size={20} delay={delay + 0.15} still={still} />
            </g>
        )
    }
    const a0 = ARENA_A + from * DEG, a1 = ARENA_A + (from === 0 ? ang : 180 - ang) * DEG
    const pts = Array.from({ length: 13 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / 12; return ptStr(ox + r * Math.cos(t), oy + r * Math.sin(t), 0) })
    const d = `M${pts.join(' L')}`
    return (
        <g>
            <motion.path d={d} fill="none" stroke={HALO} strokeWidth={6} strokeLinecap="round" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay }} />
            <motion.path d={d} fill="none" stroke={X_COLOR} strokeWidth={2.8} strokeLinecap="round" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay }} />
            <HaloText x={lab.x} y={lab.y} text={`${ang}°`} size={20} delay={delay + 0.35} still={still} />
        </g>
    )
}

type ArrowState = 'idle' | 'ok' | 'bad'
// Чертёж «полигон»: земля, линия вдоль x через O, несколько стрел, воткнутых в линию, их тени и углы.
const ArenaFig = ({ arrows, shown = arrows.length, shadows = 0, marks = [], states = [], onTap, still = false, sun = false }: {
    arrows: ArenaArrow[]; shown?: number; shadows?: number; marks?: boolean[]; states?: ArrowState[]
    onTap?: (i: number) => void; still?: boolean; sun?: boolean
}) => {
    const bA = P3(...arenaPt(-ARENA_HALF), 0), bB = P3(...arenaPt(ARENA_HALF), 0)
    const tag = tagAlong(bA, bB, 0.1, -17)
    return (
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible' }}>
            <polygon points={PLANE_OVAL_PTS} fill={hexToRgba(PLANE_COLOR, PLANE_FILL_OP)} stroke={hexToRgba(PLANE_COLOR, PLANE_STROKE_OP)} strokeWidth={2} strokeLinejoin="round" />
            <path d={`M${bA.x},${bA.y} L${bB.x},${bB.y}`} stroke={B_COLOR} strokeWidth={LINE_W} strokeLinecap="round" />
            <SvgWordTag x={tag.x} y={tag.y} angle={tag.ang} text="линия" color={B_COLOR} delay={0.2} still={still} />
            {/* солнце над головой */}
            {sun && (
                <g transform="translate(40,34)">
                    <motion.g initial={still ? false : { y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.45, duration: 1 }}>
                        <image href="/lesson-pics/sun.svg" x={-26} y={-26} width={52} height={52} />
                    </motion.g>
                </g>
            )}
            {/* тени, лучи солнца и углы тени с линией */}
            {arrows.slice(0, shown).map((a, i) => {
                if (i >= shadows) return null
                const g = arrowGeo(a)
                const B = P3(...g.base), F = P3(...g.foot), T = P3(...g.top)
                return (
                    <g key={`sh-${i}`}>
                        <motion.line x1={B.x} y1={B.y} stroke={SHADOW_BAND} strokeOpacity={SHADOW_OP} strokeWidth={SHADOW_W} strokeLinecap="round"
                            initial={still ? false : { x2: B.x, y2: B.y }} animate={{ x2: F.x, y2: F.y }} transition={{ type: 'spring', bounce: 0.55, duration: 1 }} />
                        <motion.line x1={T.x} y1={T.y} x2={F.x} y2={F.y} stroke={PERP_WHITE} strokeWidth={2} strokeDasharray="5 5"
                            initial={still ? false : { opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ duration: 0.4, delay: 0.5 }} />
                        <ShadowAngleMark a={a} delay={0.7} still={still} />
                    </g>
                )
            })}
            {/* стрелы: падают сверху и втыкаются */}
            {arrows.slice(0, shown).map((a, i) => {
                const g = arrowGeo(a)
                const B = P3(...g.base)
                return (
                    <g key={`ar-${i}`} transform={`translate(${B.x.toFixed(1)},${B.y.toFixed(1)})`}>
                        <motion.g initial={still ? false : { y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4, duration: 0.7 }}>
                            <SpearImg base={g.base} top={g.top} />
                        </motion.g>
                    </g>
                )
            })}
            {arrows.slice(0, shown).map((a, i) => {
                const g = arrowGeo(a)
                const B = P3(...g.base)
                return (
                    <g key={`o-${i}`}>
                        <circle cx={B.x} cy={B.y} r={4.5} fill={O_TEXT} stroke={O_FILL} strokeWidth={1.5} />
                        {marks[i] && (
                            <BigRight cfg={ANGLE_DEFAULT} d={rightAngleMark({ x: g.base[0], y: g.base[1], z: 0 }, [-1.5 * ARENA_L[0], -1.5 * ARENA_L[1], 0], [1.5 * g.dir[0], 1.5 * g.dir[1], 1.5 * g.dir[2]])} />
                        )}
                    </g>
                )
            })}
            {/* зоны нажатия на стрелы */}
            {onTap && arrows.map((a, i) => {
                const g = arrowGeo(a)
                const M = P3((g.base[0] + g.top[0]) / 2, (g.base[1] + g.top[1]) / 2, g.top[2] * 0.5)
                const st = states[i] ?? 'idle'
                const col = st === 'ok' ? CORRECT_COLOR : st === 'bad' ? '#DC605B' : A_COLOR
                return (
                    <g key={`tap-${i}`} onClick={() => st === 'idle' && onTap(i)} style={{ cursor: st === 'idle' ? 'pointer' : 'default' }}>
                        <circle cx={M.x} cy={M.y} r={30} fill="transparent" />
                        {st === 'idle'
                            ? <motion.circle cx={M.x} cy={M.y} r={22} fill="none" stroke={col} strokeWidth={2.5} animate={{ opacity: [0.2, 0.85, 0.2] }} transition={{ duration: 1.4, repeat: Infinity }} />
                            : <circle cx={M.x} cy={M.y} r={22} fill={hexToRgba(col, 0.18)} stroke={col} strokeWidth={3} />}
                    </g>
                )
            })}
        </svg>
    )
}

// ===== Сцена 2: «Покрути линию» — живые углы тени и стрелы с линией, оба доходят до 90° вместе =====
const AngleRow = ({ who, whoColor, shd, value }: { who: string; whoColor: string; shd?: boolean; value: number }) => {
    const done = value === 90
    return (
        <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style={{ backgroundColor: '#1E2A30' }}>
            <span className="text-base md:text-lg text-[#F2F7FB]">
                {shd ? <Sticker value={who} {...SHD} /> : <Sticker value={who} color={whoColor} />} и <Sticker value="линия" color={B_COLOR} />
            </span>
            <motion.span key={done ? 'done' : 'live'} initial={done ? { scale: 1.8 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.6 }}
                className="text-2xl font-black tabular-nums" style={{ color: done ? CORRECT_COLOR : X_COLOR }}>
                {value}°
            </motion.span>
        </div>
    )
}

const RotateScene = ({ onSettled }: SceneProps) => {
    // 0 печать задания · 1 ручка активна, углы видны · 2 поймали 90° · 3 вывод
    const [st, setSt] = useState(0)
    const [target, setTarget] = useState(-40)
    const phi = useEasedAngle(target, -40)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    const perp = Math.abs(phi) < 0.6
    useEffect(() => {
        if (st === 1 && perp && target === 0) {
            setSt(2)
            later(() => setSt(3), 1800)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [perp, st, target])
    const shadowAng = Math.round(90 - Math.abs(phi))
    const arrowAng = perp ? 90 : Math.round(Math.acos(Math.abs(Math.sin(phi * DEG)) / Math.hypot(1, SLOPE)) / DEG)
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ text: 'Поверни ' }, { sticker: 'линию', color: B_COLOR }, { text: ', чтобы ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' стала ⟂' }]}
                onSettled={() => later(() => setSt((s) => Math.max(s, 1)), 300)}
            />
            <div className="w-full" style={{ opacity: st >= 3 ? 0.3 : 1, filter: st >= 3 ? 'grayscale(1)' : undefined, transition: 'opacity 0.4s' }}>
                <Figure scene={5} pick={null} phi={phi} raShadow={st >= 2} raArrow={st >= 2}
                    rotate={st >= 1 ? { locked: st >= 2, onRotate: (raw) => setTarget(detent(raw)) } : undefined} />
                {st >= 1 && (
                    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="mt-2 flex w-full flex-col gap-2">
                        <AngleRow who="тень" whoColor={SHADOW_MARK} shd value={shadowAng} />
                        <AngleRow who="стрела" whoColor={A_COLOR} value={arrowAng} />
                    </motion.div>
                )}
                {st >= 2 && <LocalAnswerConfetti />}
            </div>
            {st >= 3 && (
                <TypedLineWithParts
                    parts={[{ sticker: 'Тень', ...SHD }, { text: ' ⟂ — и ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' ⟂. Вместе!' }]}
                    onSettled={() => onSettled?.('Тень и стрела — команда')}
                />
            )}
        </SceneBox>
    )
}

// ===== Сцена 3: «Стрелы по очереди» — стрелы разной крутизны и направления; на глаз не понять,
// солнце даёт тень с углом, ученик решает «⟂ или нет». Ошибки мини-игры в зачёт не идут.
const ROUNDS: ArenaArrow[] = [
    { x: 0, th: 90, L: 3.4, slope: 1.9 },
    { x: 0, th: 64, L: 4.6, slope: 1.0 },
    { x: 0, th: 90, L: 5.0, slope: 0.75 },
    { x: 0, th: 118, L: 4.2, slope: 1.35 },
]
const ROUND_OPTS = [{ id: 'yes', label: '⟂ линии' }, { id: 'no', label: 'Не ⟂' }]

const RoundsScene = ({ onSettled }: SceneProps) => {
    // 0 стрела падает · 1 вопрос · 2 «на глаз не понять» · 3 кнопка солнца · 4 игра · 5 вывод
    const [st, setSt] = useState(0)
    const [round, setRound] = useState(0)
    const [shadow, setShadow] = useState(false)
    const [opts, setOpts] = useState(false)
    const [order, setOrder] = useState([0, 1])
    const [wrongTried, setWrongTried] = useState<string[]>([])
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const registerCombo = useWalkthroughCombo()
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    useEffect(() => {
        later(() => setSt(1), 1300)
        return () => timers.current.forEach(clearTimeout)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const cur = ROUNDS[round]
    const isPerp = cur.th === 90
    // солнце → тень → пауза на число угла → варианты (порядок случайный)
    const sunOn = () => {
        setSt(4)
        later(() => setShadow(true), 900)
        later(() => { if (Math.random() < 0.5) setOrder([1, 0]); setOpts(true) }, 900 + 2000)
    }
    const nextRound = () => {
        if (round + 1 >= ROUNDS.length) { setSt(5); return }
        setRound((r) => r + 1)
        setShadow(false); setOpts(false); setSolved(false); setWrongTried([]); setWrong(null)
    }
    // новая стрела (раунд > 0): сама падает, тень — как солнце уже светит
    useEffect(() => {
        if (round === 0) return
        later(() => setShadow(true), 1100)
        later(() => {
            const correctIdx = ROUNDS[round].th === 90 ? 0 : 1
            const prevIdx = ROUNDS[round - 1].th === 90 ? 0 : 1
            setOrder((o) => {
                const prevPos = o.indexOf(prevIdx)
                const want = 1 - prevPos // верный не на том же месте, что в прошлом раунде
                return want === 0 ? [correctIdx, 1 - correctIdx] : [1 - correctIdx, correctIdx]
            })
            setOpts(true)
        }, 1100 + 2000)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [round])
    const pick = (id: string) => {
        if (solved || wrongTried.includes(id)) return
        if ((id === 'yes') === isPerp) {
            registerCombo(wrongTried.length === 0)
            setSolved(true); setWrong(null)
            later(nextRound, 2300)
        } else {
            registerCombo(false)
            playSound(WRONG_ANSWER_SOUND)
            setWrongTried((w) => [...w, id])
            setWrong(pickWrongTryPhrase())
        }
    }
    const { ang } = shadowAngle(cur.th)
    return (
        <SceneBox>
            {st >= 4 && st < 5 && (
                <div className="w-full text-left text-sm font-bold text-[#9AA7B0] tabular-nums">Стрела {round + 1} из {ROUNDS.length}</div>
            )}
            <div className="w-full">
                <ArenaFig key={`r-${round}`} arrows={[cur]} shadows={shadow ? 1 : 0} marks={[solved && isPerp]} sun={st >= 4} />
            </div>
            {st >= 1 && (
                <Blk dim={st >= 5}>
                    <TypedLineWithParts
                        parts={[{ sticker: 'Стрела', color: A_COLOR }, { text: ' ⟂ ' }, { sticker: 'линии', color: B_COLOR }, { text: '?' }]}
                        onSettled={() => later(() => setSt((s) => Math.max(s, 2)), 900)}
                    />
                </Blk>
            )}
            {st >= 2 && st < 4 && (
                <TypedLineWithParts parts={[{ text: 'На глаз не понять' }]} onSettled={() => later(() => setSt((s) => Math.max(s, 3)), 700)} />
            )}
            {st === 3 && <AckBtn label="Включаем солнце" onClick={sunOn} />}
            {st === 4 && opts && (
                <div key={`o-${round}`} className="drop-in-options grid w-full grid-cols-2 gap-3">
                    {order.map((k) => {
                        const o = ROUND_OPTS[k]
                        const right = (o.id === 'yes') === isPerp
                        const state = solved && right ? 'correct' : wrongTried.includes(o.id) ? 'wrong' : 'idle'
                        return <QuizAnswerButton key={o.id} state={state} disabled={solved || wrongTried.includes(o.id)} onClick={() => pick(o.id)}>{o.label}</QuizAnswerButton>
                    })}
                </div>
            )}
            {st === 4 && wrong && !solved && (
                <div className="flex w-full items-center justify-center rounded-xl bg-[#DC605B22] px-4 py-2 font-bold text-[#DC605B]">{wrong}</div>
            )}
            {st === 4 && solved && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center font-extrabold" style={{ color: CORRECT_COLOR }}>
                    {isPerp ? 'Тень 90°, значит стрела ⟂' : `Тень ${ang}°, значит стрела не ⟂`}
                </motion.div>
            )}
            {st >= 5 && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts
                        parts={[{ text: 'Крутизна не важна, смотрим на ' }, { sticker: 'тень', ...SHD }]}
                        onSettled={() => onSettled?.('Без тени никуда')}
                    />
                </>
            )}
        </SceneBox>
    )
}

const CONCEPT_SCENES = [MainScene, RotateScene, RoundsScene]

const ConceptPhase = ({ onDone, scenes = CONCEPT_SCENES }: { onDone: () => void; scenes?: ((p: SceneProps) => JSX.Element)[] }) => {
    const [step, setStep] = useState(0)
    const [stepReady, setStepReady] = useState(false)
    const [advancing, setAdvancing] = useState(false)
    const [nextLabel, setNextLabel] = useState('Дальше')
    useEffect(() => { setNextLabel(pickWalkthroughNextLabel('Дальше')) }, [step])

    const { bump: bumpNonce, nonceFor } = useReplayNonces()
    const latestSceneKey = `step-${step}`
    const { isActive: isSceneActive, sceneRef } = useSceneFocus(latestSceneKey, stepReady)
    const canGoBack = step > 0
    const handleReplay = () => { bumpNonce(latestSceneKey); setStepReady(false) }
    const handleBack = () => {
        if (advancing || step === 0) return
        const target = step - 1
        bumpNonce(`step-${target}`)
        setStep(target)
        setStepReady(false)
    }
    const handleNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            if (step + 1 >= scenes.length) onDone()
            else { setStep((s) => s + 1); setStepReady(false) }
            setAdvancing(false)
        }, CONCEPT_PAUSE_MS)
    }

    return (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-1 pb-8">
            <div className="w-full flex flex-col gap-4">
                {scenes.map((Scene, i) =>
                    step >= i ? (
                        <SceneWrapper key={`step-${i}`} innerRef={sceneRef(`step-${i}`)} active={isSceneActive(`step-${i}`)}>
                            <Fragment key={`step-${i}-${nonceFor(`step-${i}`)}`}>
                                <Scene onSettled={(label?: string) => { if (i !== step) return; if (label) setNextLabel(label); setStepReady(true) }} onAutoNext={() => i === step && handleNext()} leaving={advancing && i === step} />
                            </Fragment>
                        </SceneWrapper>
                    ) : null,
                )}
            </div>
            <div className="w-full flex items-center gap-2">
                <ReplayButton onClick={handleReplay} disabled={advancing} />
                <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                <button type="button" onClick={handleNext} disabled={!stepReady || advancing}
                    className={walkthroughButtonClass(stepReady && !advancing)} style={walkthroughButtonStyle(stepReady && !advancing)}>
                    {nextLabel}
                </button>
            </div>
        </div>
    )
}

type ConceptQuizItem = {
    renderPrompt: () => React.ReactNode
    renderOptions: () => React.ReactNode[]
    correct: number
    feedback: string
    // Опциональная картинка над вопросом (мнемоника/шутка) — рендерится
    // ТОЛЬКО у этого конкретного вопроса, см. renderImage в JSX ниже.
    renderImage?: () => React.ReactNode
    // крупный чертёж под вопросом (на всю ширину)
    renderFigure?: () => React.ReactNode
    // любой вариант верный (десерт в конце квиза)
    allCorrect?: boolean
}
// один кадр «полигона» для вопросов квиза: стрела в O, её тень и угол тени с линией
const QuizArena = ({ a, shadow = true, mark = false }: { a: ArenaArrow; shadow?: boolean; mark?: boolean }) => (
    <ArenaFig arrows={[a]} shadows={shadow ? 1 : 0} marks={[mark]} still />
)
const CONCEPT_QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <>Как проверить, ⟂ ли <Sticker value="стрела" color={A_COLOR} /> <Sticker value="линии" color={B_COLOR} />?</>,
        renderOptions: () => ['Глянуть на тень', 'Измерить стрелу', 'Спросить лучника'],
        correct: 0,
        feedback: 'Тень ⟂ линии — значит и стрела ⟂ линии.',
    },
    {
        renderPrompt: () => <><Sticker value="Тень" {...SHD} /> ⟂ <Sticker value="линии" color={B_COLOR} />. А <Sticker value="стрела" color={A_COLOR} />?</>,
        renderFigure: () => <QuizArena a={{ x: 0, th: 90, L: 4.6 }} />,
        renderOptions: () => ['Тоже ⟂', 'Не ⟂'],
        correct: 0,
        feedback: 'У тени 90° — и у стрелы 90°.',
    },
    {
        renderPrompt: () => <><Sticker value="Стрела" color={A_COLOR} /> ⟂ <Sticker value="линии" color={B_COLOR} />?</>,
        renderFigure: () => <QuizArena a={{ x: 0, th: 62, L: 4.4 }} />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 1,
        feedback: 'Тень с линией 62°, не 90°. Значит и стрела не ⟂.',
    },
    {
        renderPrompt: () => <>Стрелу воткнули круче. <Sticker value="Стрела" color={A_COLOR} /> ⟂ <Sticker value="линии" color={B_COLOR} />?</>,
        renderFigure: () => <QuizArena a={{ x: 0, th: 90, L: 2.8, slope: 2.3 }} />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 0,
        feedback: 'Крутизна не важна: тень ⟂ линии — значит стрела ⟂.',
    },
    {
        renderPrompt: () => <>Тень косая, а нужна ⟂ стрела. Что делаем?</>,
        renderOptions: () => ['Крутим линию', 'Ждём заката', 'Пилим стрелу', 'Ищем лучника'],
        correct: 0,
        feedback: 'Повернём линию ⟂ тени — и стрела станет ⟂.',
    },
    {
        renderPrompt: () => <><Sticker value="Стрела" color={A_COLOR} /> ⟂ <Sticker value="линии" color={B_COLOR} />. А <Sticker value="тень" {...SHD} />?</>,
        renderFigure: () => <QuizArena a={{ x: 0, th: 90, L: 4.6 }} shadow={false} mark />,
        renderOptions: () => ['Тоже ⟂', 'Какая угодно'],
        correct: 0,
        feedback: 'Правило работает в обе стороны.',
    },
    {
        renderPrompt: () => <>Кто теперь шарит в стрелах и тенях?</>,
        renderOptions: () => ['Я', 'Конечно, я', 'Несомненно, я', 'Кто же ещё, как не я'],
        correct: 0,
        allCorrect: true,
        feedback: 'Тень всё расскажет про стрелу. Дальше — задачи ЕГЭ.',
    },
]

const pickQuizFeedbackPhrase = (i: number): string =>
    CORRECT_FEEDBACK_PHRASES[i % CORRECT_FEEDBACK_PHRASES.length]

const CONCEPT_QUIZ_TITLE = 'Проверим себя'

const QuizAnswerButton = ({
    children, onClick, disabled, state,
}: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; state: 'idle' | 'correct' | 'wrong' }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
            'flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl border-2 text-base md:text-lg font-bold text-center transition-colors',
            state === 'correct' && 'border-[#A1D151] bg-[#A1D15122] text-[#A1D151]',
            state === 'wrong' && 'border-[#DC605B] bg-[#DC605B22] text-[#DC605B]',
            state === 'idle' && 'border-[#3A464E] bg-[#161F23] text-[#F2F7FB] hover:border-[#4A90D9]',
        )}
    >
        {children}
    </button>
)

const ConceptQuizPhase = ({ onDone, items = CONCEPT_QUIZ }: { onDone: (hadMistake: boolean) => void; items?: ConceptQuizItem[] }) => {
    const [trialIndex, setTrialIndex] = useState(0)
    const [checked, setChecked] = useState(false)
    const [wrongTried, setWrongTried] = useState<number[]>([])
    const registerCombo = useWalkthroughCombo()
    const [wrongFlash, setWrongFlash] = useState<string | null>(null)
    const [hadMistake, setHadMistake] = useState(false)
    const [advancing, setAdvancing] = useState(false)
    const [nextLabel, setNextLabel] = useState('Дальше')
    const [picked, setPicked] = useState<Record<number, number>>({})
    // порядок вариантов на экране — случайный, верный не на том же месте, что в прошлом вопросе
    // (квиз появляется только после действий ученика, поэтому Math.random здесь не ломает гидрацию)
    const orders = useRef<Record<number, number[]>>({})
    const orderFor = (i: number) => {
        if (!orders.current[i]) {
            const n = items[i].renderOptions().length
            const prev = i > 0 && orders.current[i - 1] ? orders.current[i - 1].indexOf(items[i - 1].correct) : -1
            let ord = Array.from({ length: n }, (_, k) => k)
            for (let t = 0; t < 12; t++) {
                ord = [...ord].sort(() => Math.random() - 0.5)
                if (n < 2 || items[i].allCorrect || ord.indexOf(items[i].correct) !== prev) break
            }
            orders.current[i] = ord
        }
        return orders.current[i]
    }

    const { bump: bumpNonce, nonceFor } = useReplayNonces()
    const latestSceneKey = `q-${trialIndex}`
    const { isActive: isSceneActive, sceneRef } = useSceneFocus(latestSceneKey, checked)
    const canGoBack = trialIndex > 0
    const handleReplay = () => bumpNonce(latestSceneKey)
    const handleBack = () => {
        if (advancing || trialIndex === 0) return
        const target = trialIndex - 1
        bumpNonce(`q-${target}`)
        setTrialIndex(target)
        setChecked(false)
        setWrongTried([])
        setWrongFlash(null)
    }

    const handlePick = (i: number, k: number) => {
        if (checked || wrongTried.includes(k)) return
        if (items[i].allCorrect || k === items[i].correct) {
            setPicked((p) => ({ ...p, [i]: k }))
            registerCombo(wrongTried.length === 0)
            showAnswerMeme(true)
            setChecked(true)
            setNextLabel(pickWalkthroughNextLabel(trialIndex + 1 >= items.length ? 'Готово' : 'Дальше'))
        } else {
            playSound(WRONG_ANSWER_SOUND)
            setHadMistake(true)
            showAnswerMeme(false)
            setWrongTried((w) => [...w, k])
            setWrongFlash(pickWrongTryPhrase())
        }
    }

    const handleNext = () => {
        if (advancing) return
        setAdvancing(true)
        setTimeout(() => {
            const isLast = trialIndex + 1 >= items.length
            if (isLast) {
                setAdvancing(false)
                onDone(hadMistake)
                return
            }
            setTrialIndex((i) => i + 1)
            setChecked(false)
            setWrongTried([])
            setWrongFlash(null)
            setAdvancing(false)
        }, CONCEPT_PAUSE_MS)
    }

    return (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-1 pb-8">
            <div className="w-full flex flex-col gap-4">
                {Array.from({ length: trialIndex + 1 }).map((_, i) => {
                    const qq = items[i]
                    const isCurrent = i === trialIndex
                    const isDone = i < trialIndex || (isCurrent && checked)
                    const raw = qq.renderOptions()
                    const ord = orderFor(i)
                    const opts = ord.map((k) => raw[k])
                    return (
                        <SceneWrapper key={`q-${i}`} innerRef={sceneRef(`q-${i}`)} active={isSceneActive(`q-${i}`)}>
                            <Fragment key={`q-${i}-${nonceFor(`q-${i}`)}`}>
                                {i === 0 && (
                                    <div className="w-full flex items-center gap-3" aria-hidden>
                                        <div className="flex-1 h-px bg-[#3A464E]" />
                                        <span className="text-xs font-bold uppercase tracking-wide text-[#5C6B73]">{CONCEPT_QUIZ_TITLE}</span>
                                        <div className="flex-1 h-px bg-[#3A464E]" />
                                    </div>
                                )}
                                <div className="relative w-full flex items-center gap-2">
                                    <div
                                        className="absolute left-0 top-1/2 -translate-y-1/2 shrink-0 flex items-center gap-0.5 px-3 h-9 rounded-full border-2 font-black text-sm tabular-nums"
                                        style={{
                                            borderColor: hexToRgba(GGEGE_PALETTE.purple.button, 0.55),
                                            backgroundColor: hexToRgba(GGEGE_PALETTE.purple.button, 0.16),
                                            color: GGEGE_PALETTE.purple.button,
                                        }}
                                    >
                                        <span>{i + 1}</span>
                                        <span className="opacity-50 font-normal">/</span>
                                        <span>{items.length}</span>
                                    </div>
                                    <p className={cn(
                                        'flex-1 min-w-0 pl-16 text-base md:text-lg text-[#F2F7FB] text-center font-bold',
                                        qq.renderImage ? 'pr-1' : 'pr-16',
                                    )}>
                                        {qq.renderPrompt()}
                                    </p>
                                    {qq.renderImage && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
                                            className="shrink-0"
                                        >
                                            {qq.renderImage()}
                                        </motion.div>
                                    )}
                                </div>
                                {qq.renderFigure && <div className="w-full max-w-[320px] mx-auto">{qq.renderFigure()}</div>}
                                {isCurrent && !checked && (
                                    <>
                                        <div className="drop-in-options grid grid-cols-1 gap-3">
                                            {opts.map((opt, oi) => {
                                                const isWrongTriedOpt = wrongTried.includes(ord[oi])
                                                return (
                                                    <QuizAnswerButton
                                                        key={oi}
                                                        state={isWrongTriedOpt ? 'wrong' : 'idle'}
                                                        disabled={isWrongTriedOpt}
                                                        onClick={() => handlePick(i, ord[oi])}
                                                    >
                                                        {opt}
                                                    </QuizAnswerButton>
                                                )
                                            })}
                                        </div>
                                        {wrongFlash && (
                                            <div className="flex items-center gap-2 rounded-xl px-4 py-2 font-bold w-full justify-center bg-[#DC605B22] text-[#DC605B]">
                                                {wrongFlash}
                                            </div>
                                        )}
                                    </>
                                )}
                                {isDone && (
                                    <>
                                        <div className="grid grid-cols-1 gap-3">
                                            {opts.map((opt, oi) => {
                                                const isCorrectOpt = ord[oi] === (qq.allCorrect ? picked[i] : qq.correct)
                                                const isWrongTriedOpt = isCurrent && wrongTried.includes(ord[oi])
                                                return (
                                                    <QuizAnswerButton
                                                        key={oi}
                                                        disabled
                                                        state={isCorrectOpt ? 'correct' : (isWrongTriedOpt ? 'wrong' : 'idle')}
                                                    >
                                                        {opt}
                                                    </QuizAnswerButton>
                                                )
                                            })}
                                        </div>
                                        <FieryFeedbackBanner fiery={isCurrent && isFieryMilestoneTrial(i)}>
                                            <div className="text-center">
                                                <div className="font-extrabold" style={{ color: CORRECT_COLOR }}>
                                                    {pickQuizFeedbackPhrase(i)}
                                                </div>
                                                <div className="mt-1 text-sm text-[#F2F7FB]">{qq.feedback}</div>
                                            </div>
                                        </FieryFeedbackBanner>
                                    </>
                                )}
                                {isCurrent && checked && <LocalAnswerConfetti />}
                            </Fragment>
                        </SceneWrapper>
                    )
                })}
            </div>

            {checked && (
                <div className="w-full flex items-center gap-2">
                    <ReplayButton onClick={handleReplay} disabled={advancing} />
                    <BackButton onClick={handleBack} disabled={advancing || !canGoBack} />
                    <button
                        type="button"
                        onClick={handleNext}
                        disabled={advancing}
                        className={walkthroughButtonClass(!advancing)}
                        style={walkthroughButtonStyle(!advancing)}
                    >
                        {trialIndex + 1 >= items.length ? 'Готово' : nextLabel}
                    </button>
                </div>
            )}
        </div>
    )
}
// ===== Основной компонент =====


// ===================================================================
// КОРОТКАЯ ВЕРСИЯ (урок «ТТП: коротко»): без метафор и без вращения прямой.
// Плоскость → прямая b → наклонная a «втыкается» в точку O на b → вопрос →
// перпендикуляр на плоскость и проекция OH → угол 90° → мини-игра «где a ⟂ b» → теорема.
// ===================================================================
// stage: 1 плоскость · 2 прямая b · 3 наклонная a · 4 перпендикуляр и H · 5 проекция OH
//        6 угол (проекция, b) = 90° · 7 угол (a, b) = 90°
const QuickFigure = ({ stage, phi = 0, angleLabel = false, fresh = true, compact = false }: { stage: number; phi?: number; angleLabel?: boolean; fresh?: boolean; compact?: boolean }) => {
    const Op = P3(O3.x, O3.y, 0)
    const top = aPoint(S_HIGH)
    const T = P3(top.x, top.y, top.z)
    const Hp = P3(O3.x, O3.y + S_HIGH, 0)
    const ph = phi * DEG
    const LQ = 4.3 // прямая b длиннее, чем в «копейном» уроке — её не крутят
    const bL = P3(O3.x - LQ * Math.cos(ph), O3.y - LQ * Math.sin(ph), 0)
    const bR = P3(O3.x + LQ * Math.cos(ph), O3.y + LQ * Math.sin(ph), 0)
    const planePts = PLANE_OVAL_PTS
    const cs = PLANE_CORNERS.map(([x, y]) => P3(x, y, 0))
    const center = P3(CXW, CYW, 0)
    const alphaPos = ovalAlphaPos()
    const aTag = tagAlong(Op, T, 0.6, 18)
    const bTag = tagAlong(Op, bR, 0.8, -17)
    const pTag = tagAlong(Op, Hp, 0.55, -17)
    const aLen = Math.hypot(1, SLOPE)
    const bdir: [number, number, number] = [-0.9 * Math.cos(ph), -0.9 * Math.sin(ph), 0]
    return (
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible' }}>
            {stage >= 1 && (
                <motion.g initial={fresh ? { opacity: 0 } : { opacity: 1 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                    <polygon points={planePts} fill={hexToRgba(PLANE_COLOR, PLANE_FILL_OP)} stroke={hexToRgba(PLANE_COLOR, PLANE_STROKE_OP)} strokeWidth={2.5} strokeLinejoin="round" />
                    <text x={alphaPos.x} y={alphaPos.y + 6} textAnchor="middle" fontSize={22} fontStyle="italic" fill={PLANE_COLOR} fontWeight={800}>α</text>
                </motion.g>
            )}
            {stage >= 5 && (
                <>
                    <DrawPath d={`M${Op.x},${Op.y} L${Hp.x},${Hp.y}`} color={PROJ_COLOR} w={5} fresh={fresh && stage === 5} dur={0.8} />
                    {!compact && <SvgWordTag x={pTag.x} y={pTag.y} angle={pTag.ang} text="проекция" color={PROJ_COLOR} delay={fresh && stage === 5 ? 0.6 : 0} />}
                </>
            )}
            {stage >= 2 && (
                <>
                    <DrawPath d={`M${bL.x},${bL.y} L${bR.x},${bR.y}`} color={B_COLOR} w={4} fresh={fresh && stage === 2} dur={0.8} />
                    {compact ? <SvgTag x={bR.x + 6} y={bR.y + 18} text="b" color={B_COLOR} /> : <SvgWordTag x={bTag.x} y={bTag.y} angle={bTag.ang} text="прямая b" color={B_COLOR} delay={fresh && stage === 2 ? 0.6 : 0} />}
                </>
            )}
            {stage >= 4 && (
                <>
                    <DrawPath d={`M${T.x},${T.y} L${Hp.x},${Hp.y}`} color={X_COLOR} w={2.6} fresh={fresh && stage === 4} dur={0.7} />
                    <motion.g initial={fresh && stage === 4 ? { opacity: 0 } : { opacity: 1 }} animate={{ opacity: 1 }} transition={{ delay: fresh && stage === 4 ? 0.7 : 0 }}>
                        <path d={rightAngleMark({ x: O3.x, y: O3.y + S_HIGH, z: 0 }, [0, -0.7, 0], [0, 0, 0.7])} fill="none" stroke={X_COLOR} strokeWidth={2.2} strokeLinecap="round" />
                        <circle cx={Hp.x} cy={Hp.y} r={4.5} fill={X_COLOR} stroke="#0B1216" strokeWidth={1.5} />
                    </motion.g>
                    <SvgTag x={Hp.x + 20} y={Hp.y + 4} text="H" color={X_COLOR} delay={fresh && stage === 4 ? 0.8 : 0} />
                </>
            )}
            {stage >= 6 && (fresh && stage === 6 ? <BounceMark d={rightAngleMark(O3, bdir, [0, 0.9, 0])} /> : (
                <path d={rightAngleMark(O3, bdir, [0, 0.9, 0])} fill="none" stroke={X_COLOR} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {stage >= 7 && <BounceMark d={rightAngleMark(O3, [0.95, 0, 0], [0, 0.95 / aLen, (0.95 * SLOPE) / aLen])} />}
            {angleLabel && (
                (() => { const L = bisectorPoint(Op, Hp, bR, 44); return <text x={L.x} y={L.y + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill={MARK_COLOR}>{Math.round(90 - Math.abs(phi))}°</text> })()
            )}
            {stage >= 3 && (
                <>
                    <DrawPath d={`M${T.x},${T.y} L${Op.x},${Op.y}`} color={A_COLOR} w={4} fresh={fresh && stage === 3} dur={0.7} />
                    {compact ? <SvgTag x={T.x - 22} y={T.y + 6} text="a" color={A_COLOR} /> : <SvgWordTag x={aTag.x} y={aTag.y} angle={aTag.ang} text="наклонная a" color={A_COLOR} delay={fresh && stage === 3 ? 0.6 : 0} />}
                    <motion.g initial={fresh && stage === 3 ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5, delay: fresh && stage === 3 ? 0.75 : 0 }}>
                        <circle cx={Op.x} cy={Op.y} r={5} fill={X_COLOR} stroke="#0B1216" strokeWidth={1.5} />
                    </motion.g>
                    <SvgTag x={Op.x - 24} y={Op.y + 2} text="O" color={X_COLOR} delay={fresh && stage === 3 ? 0.9 : 0} />
                </>
            )}
        </svg>
    )
}

// Точка для подписи угла: между направлениями O→A и O→B (по биссектрисе), на расстоянии r.
const bisectorPoint = (O: { x: number; y: number }, A: { x: number; y: number }, B: { x: number; y: number }, r = 40) => {
    const ua = { x: A.x - O.x, y: A.y - O.y }, ub = { x: B.x - O.x, y: B.y - O.y }
    const la = Math.hypot(ua.x, ua.y) || 1, lb = Math.hypot(ub.x, ub.y) || 1
    const m = { x: ua.x / la + ub.x / lb, y: ua.y / la + ub.y / lb }
    const lm = Math.hypot(m.x, m.y) || 1
    return { x: O.x + (m.x / lm) * r, y: O.y + (m.y / lm) * r }
}

// Сцена: печатаем строку, потом показываем чертёж на нужной стадии.
const quickScene = (parts: LinePart[], stage: number, nextLabel?: string) => {
    const S = ({ onSettled }: SceneProps) => {
        const [typed, setTyped] = useState(false)
        return (
            <SceneBox>
                <TypedLineWithParts parts={parts} onSettled={() => setTyped(true)} />
                {typed && <DiagramBlock onSettled={() => setTimeout(() => onSettled?.(nextLabel), 900)}><QuickFigure stage={stage} /></DiagramBlock>}
            </SceneBox>
        )
    }
    return S
}

const QPlaneScene = quickScene([{ text: 'Вот ' }, { sticker: 'плоскость α', color: PLANE_MARK }], 1)
const QLineScene = quickScene([{ text: 'На ней лежит ' }, { sticker: 'прямая b', color: B_COLOR }], 2)
const QSlantScene = quickScene([
    { sticker: 'Наклонная a', color: A_COLOR }, { text: ' втыкается в плоскость прямо' }, { break: true },
    { text: 'на прямую b — в точке O' },
], 3)

const QAskScene = ({ onSettled }: SceneProps) => {
    const [asked, setAsked] = useState(false)
    return (
        <SceneBox>
            <DiagramBlock><QuickFigure stage={3} fresh={false} /></DiagramBlock>
            <TypedLineWithParts parts={[{ text: 'Вопрос: ' }, { sticker: 'a', color: A_COLOR }, { text: ' ' }, { sticker: 'перпендикулярна', color: MARK_COLOR }, { text: ' ' }, { sticker: 'b', color: B_COLOR }, { text: '? 🤔' }]} />
            {!asked && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }} className="w-full flex gap-2">
                    <GuessBtn color={A_COLOR} onClick={() => setAsked(true)}>Да</GuessBtn>
                    <GuessBtn color={A_COLOR} onClick={() => setAsked(true)}>Нет</GuessBtn>
                    <GuessBtn color={MARK_COLOR} onClick={() => setAsked(true)}>Не знаю 🤔</GuessBtn>
                </motion.div>
            )}
            {asked && (
                <TypedLineWithParts
                    parts={[{ text: 'На глаз не понять — рисунок объёмный, углы искажаются 😅' }, { break: true }, { text: 'Поможет ' }, { sticker: 'проекция', ...SH }]}
                    onSettled={() => onSettled?.()}
                />
            )}
        </SceneBox>
    )
}

const QProjScene = ({ onSettled }: SceneProps) => {
    const [st, setSt] = useState(3)
    const [second, setSecond] = useState(false)
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ text: 'Опустим из верхней точки a ' }, { bold: 'перпендикуляр' }, { text: ' на плоскость — попадём в точку ' }, { sticker: 'H', color: X_COLOR }]}
                onSettled={() => { setSt(4); setTimeout(() => setSecond(true), 1500) }}
            />
            <DiagramBlock><QuickFigure stage={st} fresh={st >= 4} /></DiagramBlock>
            {second && (
                <TypedLineWithParts
                    parts={[{ sticker: 'OH', ...SH }, { text: ' — это ' }, { sticker: 'проекция', ...SH }, { text: ' наклонной a на плоскость' }]}
                    onSettled={() => { setSt(5); setTimeout(() => onSettled?.(), 1500) }}
                />
            )}
        </SceneBox>
    )
}

const QAnswerScene = ({ onSettled }: SceneProps) => {
    const [st, setSt] = useState(5)
    const [two, setTwo] = useState(false)
    const [party, setParty] = useState(false)
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ text: 'Смотрим угол между ' }, { sticker: 'проекцией', ...SH }, { text: ' и ' }, { sticker: 'b', color: B_COLOR }, { text: '…' }]}
                onSettled={() => { setSt(6); setTimeout(() => setTwo(true), 1400) }}
            />
            <DiagramBlock><QuickFigure stage={st} fresh={st >= 6} /></DiagramBlock>
            {two && (
                <TypedLineWithParts
                    parts={[
                        { text: 'Ровно 90°! ' }, { sticker: 'Проекция', ...SH }, { text: ' ⟂ ' }, { sticker: 'b', color: B_COLOR }, { break: true },
                        { text: '— значит и ' }, { sticker: 'наклонная a', color: A_COLOR }, { text: ' ⟂ ' }, { sticker: 'b', color: B_COLOR }, { text: '!' },
                    ]}
                    onSettled={() => { setSt(7); setParty(true); setTimeout(() => onSettled?.('Изи катка'), 1200) }}
                />
            )}
            {party && <LocalAnswerConfetti />}
        </SceneBox>
    )
}

// Мини-игра: две готовые картинки (прямую никто не крутит) — где a ⟂ b?
const QGameScene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    // правильная картинка случайно слева или справа
    const [rightFirst] = useState(() => Math.random() < 0.5)
    const [wrong, setWrong] = useState<number | null>(null)
    const [done, setDone] = useState(false)
    const cards = rightFirst ? [{ ok: true, phi: 0 }, { ok: false, phi: 38 }] : [{ ok: false, phi: 38 }, { ok: true, phi: 0 }]
    const pick = (i: number) => {
        if (done) return
        if (cards[i].ok) {
            setDone(true)
            showAnswerMeme(true)
            setTimeout(() => onSettled?.(), 900)
        } else {
            setWrong(i)
            showAnswerMeme(false)
            playSound(WRONG_ANSWER_SOUND)
        }
    }
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ text: 'Проверим! На каком рисунке ' }, { sticker: 'a', color: A_COLOR }, { text: ' ⟂ ' }, { sticker: 'b', color: B_COLOR }, { text: '? Нажми 👇' }]}
                onSettled={() => setTyped(true)}
            />
            {typed && (
                <div className="w-full max-w-[340px] mx-auto grid grid-cols-1 gap-3">
                    {cards.map((c, i) => {
                        const isWrong = wrong === i
                        const isRight = done && c.ok
                        return (
                            <motion.button
                                key={i} type="button" onClick={() => pick(i)}
                                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.25 }}
                                disabled={isWrong || done}
                                className="rounded-2xl border-2 p-1"
                                style={{
                                    borderColor: isRight ? CORRECT_COLOR : isWrong ? '#DC605B' : '#3A464E',
                                    backgroundColor: isRight ? hexToRgba(CORRECT_COLOR, 0.12) : isWrong ? 'rgba(220,96,91,0.12)' : '#161F23',
                                }}
                            >
                                <QuickFigure stage={c.ok ? 6 : 5} phi={c.phi} angleLabel={!c.ok} fresh={false} compact />
                            </motion.button>
                        )
                    })}
                </div>
            )}
            {wrong !== null && !done && (
                <p className="text-center text-base font-bold text-[#DC605B]">Тут проекция не ⟂ b — значит и a не ⟂ b. Пробуй другой 😉</p>
            )}
            {done && (
                <TypedLineWithParts parts={[{ text: 'Верно! Где ' }, { sticker: 'проекция', ...SH }, { text: ' ⟂ ' }, { sticker: 'b', color: B_COLOR }, { text: ' — там и ' }, { sticker: 'a', color: A_COLOR }, { text: ' ⟂ ' }, { sticker: 'b', color: B_COLOR }]} />
            )}
        </SceneBox>
    )
}

const QUICK_SCENES = [QPlaneScene, QLineScene, QSlantScene, QAskScene, QProjScene, QAnswerScene, QGameScene, TheoremScene]

const QUICK_QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <>Как проверить, что <Sticker value="наклонная a" color={A_COLOR} /> ⟂ <Sticker value="прямой b" color={B_COLOR} /> в плоскости?</>,
        renderOptions: () => ['Проверить, что её проекция ⟂ b', 'Измерить длину наклонной'],
        correct: 0,
        feedback: 'Смотрим на проекцию: проекция ⟂ b ⇔ наклонная ⟂ b.',
    },
    {
        renderPrompt: () => <><Sticker value="Проекция" {...SH} /> ⟂ <Sticker value="b" color={B_COLOR} />. Тогда <Sticker value="a" color={A_COLOR} /> и <Sticker value="b" color={B_COLOR} />…</>,
        renderOptions: () => ['перпендикулярны', 'параллельны'],
        correct: 0,
        feedback: 'Это и есть ТТП.',
    },
    {
        renderPrompt: () => <><Sticker value="Проекция" {...SH} /> <b>НЕ</b> ⟂ <Sticker value="b" color={B_COLOR} />. Тогда <Sticker value="a" color={A_COLOR} /> и <Sticker value="b" color={B_COLOR} />…</>,
        renderOptions: () => ['не перпендикулярны', 'всё равно перпендикулярны'],
        correct: 0,
        feedback: 'Работает в обе стороны: нет 90° у проекции — нет и у наклонной.',
    },
    {
        renderPrompt: () => <>Как получить <Sticker value="проекцию" {...SH} /> наклонной на плоскость?</>,
        renderOptions: () => ['Опустить перпендикуляр из точки наклонной на плоскость и соединить его основание H с O', 'Провести любую прямую через O'],
        correct: 0,
        feedback: 'Перпендикуляр на плоскость → точка H → проекция OH.',
    },
    {
        renderPrompt: () => <>Бонус! Кто теперь знает ТТП? 🏆</>,
        renderOptions: () => ['Я! 🔥'],
        correct: 0,
        feedback: 'Без вариантов — ты! 🚀',
    },
]


// ===================================================================
// РАЗМИНКА (урок «ТТП: разминка»): учимся узнавать наклонную, перпендикуляр,
// проекцию и прямую — мини-упражнения → 5 примеров из жизни → проверка.
// Всё рисуется в той же 3D-проекции P3 (плоскость земли z = 0).
// ===================================================================
type V3 = [number, number, number]
const NEU = '#C9D3D9' // «ещё не названный» отрезок — нейтральный светлый
const HL = '#F2C35B' // подсветка «вот этот»
const PERP_COLOR = X_COLOR

const Seg3 = ({ p, q, color, w = 4, dash, opacity = 1, glow, onClick }: { p: V3; q: V3; color: string; w?: number; dash?: string; opacity?: number; glow?: string; onClick?: () => void }) => {
    const A = P3(...p), B = P3(...q)
    return (
        <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined} opacity={opacity}>
            {glow && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={glow} strokeOpacity={0.35} strokeWidth={w + 10} strokeLinecap="round" />}
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
            {onClick && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="transparent" strokeWidth={26} strokeLinecap="round" />}
        </g>
    )
}
const Pt3 = ({ p, color = X_COLOR, r = 4.5 }: { p: V3; color?: string; r?: number }) => {
    const A = P3(...p)
    return <circle cx={A.x} cy={A.y} r={r} fill={color} stroke="#0B1216" strokeWidth={1.5} />
}
const Tag3 = ({ p, text, color, dx = 0, dy = 0 }: { p: V3; text: string; color: string; dx?: number; dy?: number }) => {
    const A = P3(...p)
    return text.length <= 2 ? <SvgTag x={A.x + dx} y={A.y + dy} text={text} color={color} /> : <SvgWordTag x={A.x + dx} y={A.y + dy} text={text} color={color} />
}
const Ground = ({ fill = hexToRgba(PLANE_COLOR, 0.2), stroke = hexToRgba(PLANE_COLOR, 0.9) }: { fill?: string; stroke?: string }) => (
    <polygon points={PLANE_CORNERS.map(([x, y]) => ptStr(x, y, 0)).join(' ')} fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />
)
const WarmSvg = ({ children }: { children: React.ReactNode }) => (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full max-w-[448px] mx-auto" style={{ overflow: 'visible' }}>{children}</svg>
)
const RightMark3 = ({ o, d1, d2, bounce = false }: { o: V3; d1: V3; d2: V3; bounce?: boolean }) => {
    const d = rightAngleMark({ x: o[0], y: o[1], z: o[2] }, d1, d2)
    return bounce ? <BounceMark d={d} /> : <path d={d} fill="none" stroke={X_COLOR} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
}

// общая логика «нажми правильный»: верно → дальше, неверно → подсказка (без штрафа)
const useWarmPick = (onSettled?: (l?: string) => void) => {
    const [done, setDone] = useState(false)
    const [hint, setHint] = useState<string | null>(null)
    const [wrongIds, setWrongIds] = useState<string[]>([])
    const pick = (id: string, ok: boolean, wrongHint: string) => {
        if (done) return
        if (ok) { setDone(true); setHint(null); showAnswerMeme(true); setTimeout(() => onSettled?.(), 1200) }
        else { setHint(wrongHint); setWrongIds((w) => [...w, id]); showAnswerMeme(false); playSound(WRONG_ANSWER_SOUND) }
    }
    return { done, hint, wrongIds, pick }
}
const WarmHint = ({ text }: { text: string | null }) =>
    text ? <motion.p key={text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-center text-base font-bold text-[#DC605B]">{text}</motion.p> : null

// --- Упражнения на КУБЕ-КОМНАТЕ: пол ABCD — плоскость, вертикальные рёбра — перпендикуляры,
// диагональ стены A₁B — наклонная, ребро пола BA — её проекция, ребро BC — прямая.
const W_O: V3 = [5, 2.8, 0]
const W_T: V3 = [5, 6.2, 3.57]
const W_H: V3 = [5, 6.2, 0]

// Куб рисуем отдельной «учебниковой» проекцией: передняя грань ABB₁A₁ — настоящий квадрат,
// глубина уходит вправо-вверх под 45° с коэффициентом 0.5 (в общем ракурсе урока куб выглядел бы коробкой).
// Координаты вершин — единичный куб: x вправо, y вглубь, z вверх.
const CUBE_S = 150, CUBE_D = 0.5, CUBE_OX = 62, CUBE_OY = 252
const CP = (x: number, y: number, z: number) => ({
    x: CUBE_OX + CUBE_S * x + CUBE_S * CUBE_D * y * Math.SQRT1_2,
    y: CUBE_OY - CUBE_S * z - CUBE_S * CUBE_D * y * Math.SQRT1_2,
})
const CV: Record<string, V3> = {
    A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0],
    A1: [0, 0, 1], B1: [1, 0, 1], C1: [1, 1, 1], D1: [0, 1, 1],
}
const CUBE_EDGES: [string, string][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A1', 'B1'], ['B1', 'C1'], ['C1', 'D1'], ['D1', 'A1'], ['A', 'A1'], ['B', 'B1'], ['C', 'C1'], ['D', 'D1']]
// дальний нижний угол D скрыт — его рёбра пунктиром
const isHiddenEdge = (a: string, b: string) => a === 'D' || b === 'D'
const vName = (k: string) => (k.endsWith('1') ? `${k[0]}₁` : k)
const CUBE_CENTER = CP(0.5, 0.5, 0.5)
const CSeg = ({ a, b, color, w = 4, dash, opacity = 1, glow, onClick }: { a: V3; b: V3; color: string; w?: number; dash?: string; opacity?: number; glow?: string; onClick?: () => void }) => {
    const A = CP(...a), B = CP(...b)
    return (
        <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined} opacity={opacity}>
            {glow && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={glow} strokeOpacity={0.35} strokeWidth={w + 10} strokeLinecap="round" />}
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
            {onClick && <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="transparent" strokeWidth={26} strokeLinecap="round" />}
        </g>
    )
}
// значок прямого угла в кубе (o — вершина угла, d1/d2 — короткие векторы вдоль сторон)
const CubeMark = ({ o, d1, d2, bounce = false }: { o: V3; d1: V3; d2: V3; bounce?: boolean }) => {
    const p1 = CP(o[0] + d1[0], o[1] + d1[1], o[2] + d1[2])
    const p2 = CP(o[0] + d1[0] + d2[0], o[1] + d1[1] + d2[1], o[2] + d1[2] + d2[2])
    const p3 = CP(o[0] + d2[0], o[1] + d2[1], o[2] + d2[2])
    const d = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} L${p2.x.toFixed(1)},${p2.y.toFixed(1)} L${p3.x.toFixed(1)},${p3.y.toFixed(1)}`
    return bounce ? <BounceMark d={d} /> : <path d={d} fill="none" stroke={X_COLOR} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
}

type CubeLine = { id: string; a: string; b: string; color: string; w?: number; glow?: string; dash?: string; onClick?: () => void; opacity?: number }
const CubeFig = ({ lines = [], children, floorGlow = false }: { lines?: CubeLine[]; children?: React.ReactNode; floorGlow?: boolean }) => (
    <WarmSvg>
        <polygon points={['A', 'B', 'C', 'D'].map((k) => { const P = CP(...CV[k]); return `${P.x.toFixed(1)},${P.y.toFixed(1)}` }).join(' ')} fill={hexToRgba(PLANE_COLOR, floorGlow ? 0.38 : 0.22)} stroke={hexToRgba(PLANE_COLOR, 0.9)} strokeWidth={floorGlow ? 3 : 2} />
        {CUBE_EDGES.map(([a, b]) => <CSeg key={a + b} a={CV[a]} b={CV[b]} color="#6B7A83" w={2} dash={isHiddenEdge(a, b) ? '5 5' : undefined} />)}
        {lines.map((l) => <CSeg key={l.id} a={CV[l.a]} b={CV[l.b]} color={l.color} w={l.w ?? 5} glow={l.glow} dash={l.dash} onClick={l.onClick} opacity={l.opacity} />)}
        {Object.keys(CV).map((k) => {
            const P = CP(...CV[k])
            const dx = P.x - CUBE_CENTER.x, dy = P.y - CUBE_CENTER.y, l = Math.hypot(dx, dy) || 1
            return <text key={k} x={P.x + (dx / l) * 16} y={P.y + (dy / l) * 16 + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="#9AA7B0">{vName(k)}</text>
        })}
        {children}
    </WarmSvg>
)
const cubeNeu = (id: string, a: string, b: string, isW: boolean, done: boolean, ok: boolean, okColor: string, onClick: () => void): CubeLine => ({
    id, a, b, onClick, color: done && ok ? okColor : isW ? '#DC605B' : NEU, glow: done && ok ? okColor : undefined,
})

// 0. Знакомство с кубом-комнатой
const K0Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const [floor, setFloor] = useState(false)
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ text: 'Вот куб. Представь, что это ' }, { bold: 'комната 🏠' }]} onSettled={() => setTyped(true)} />
            {typed && <DiagramBlock onSettled={() => setTimeout(() => setFloor(true), 600)}><CubeFig floorGlow={floor} /></DiagramBlock>}
            {floor && (
                <TypedLineWithParts
                    parts={[{ text: 'Пол ' }, { sticker: 'ABCD', color: PLANE_MARK }, { text: ' — это наша ' }, { sticker: 'плоскость', color: PLANE_MARK }]}
                    onSettled={() => onSettled?.()}
                />
            )}
        </SceneBox>
    )
}

// 1. Нажми перпендикуляр к полу
const K1Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const { done, hint, wrongIds, pick } = useWarmPick(onSettled)
    const c = (id: string, a: string, b: string, ok: boolean, why: string) =>
        cubeNeu(id, a, b, wrongIds.includes(id), done, ok, PERP_COLOR, () => pick(id, ok, why))
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ bold: 'Нажми перпендикуляр' }, { text: ' к полу — отрезок, который стоит к нему под 90°' }]} onSettled={() => setTyped(true)} />
            {typed && (
                <DiagramBlock>
                    <CubeFig lines={[
                        c('bd', 'B', 'D', false, 'BD лежит на полу — это прямая в плоскости'),
                        c('ba1', 'B', 'A1', false, 'A₁B идёт по стене вкось — это наклонная'),
                        c('aa1', 'A', 'A1', true, ''),
                    ]}>
                        {done && <CubeMark o={CV.A} d1={[0.14, 0, 0]} d2={[0, 0, 0.14]} bounce />}
                    </CubeFig>
                </DiagramBlock>
            )}
            <WarmHint text={hint} />
            {done && <TypedLineWithParts parts={[{ text: 'Да! Ребро ' }, { sticker: 'AA₁', color: PERP_COLOR }, { text: ' — ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }, { text: ' к полу. Как угол комнаты: строго вверх ⬆️' }]} />}
        </SceneBox>
    )
}

// 2. Нажми наклонную
const K2Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const { done, hint, wrongIds, pick } = useWarmPick(onSettled)
    const c = (id: string, a: string, b: string, ok: boolean, why: string) =>
        cubeNeu(id, a, b, wrongIds.includes(id), done, ok, A_COLOR, () => pick(id, ok, why))
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ bold: 'Нажми наклонную' }, { text: ' к полу — отрезок, который упирается в пол ' }, { bold: 'не под 90°' }]} onSettled={() => setTyped(true)} />
            {typed && (
                <DiagramBlock>
                    <CubeFig lines={[
                        c('cc1', 'C', 'C1', false, 'CC₁ стоит ровно — это перпендикуляр'),
                        c('ac', 'A', 'C', false, 'AC лежит на полу — это прямая в плоскости'),
                        c('ba1', 'B', 'A1', true, ''),
                    ]} />
                </DiagramBlock>
            )}
            <WarmHint text={hint} />
            {done && <TypedLineWithParts parts={[{ text: 'Верно! Диагональ стены ' }, { sticker: 'A₁B', color: A_COLOR }, { text: ' — ' }, { sticker: 'наклонная', color: A_COLOR }, { text: ': из точки B на полу идёт вкось' }]} />}
        </SceneBox>
    )
}

// 3. Куда упадёт перпендикуляр из A₁?
const K3Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const { done, hint, wrongIds, pick } = useWarmPick(onSettled)
    const pts: { id: string; k: string; ok: boolean }[] = [{ id: 'd', k: 'D', ok: false }, { id: 'a', k: 'A', ok: true }, { id: 'c', k: 'C', ok: false }]
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ text: 'Из точки ' }, { sticker: 'A₁', color: A_COLOR }, { text: ' опустим перпендикуляр на пол. ' }, { bold: 'Куда он упадёт?' }, { text: ' Нажми точку' }]} onSettled={() => setTyped(true)} />
            {typed && (
                <DiagramBlock>
                    <CubeFig lines={[{ id: 'ba1', a: 'B', b: 'A1', color: A_COLOR }, ...(done ? [{ id: 'a1a', a: 'A1', b: 'A', color: PERP_COLOR, w: 4 } as CubeLine] : [])]}>
                        {done && <CubeMark o={CV.A} d1={[0.14, 0, 0]} d2={[0, 0, 0.14]} bounce />}
                        {!done && pts.map((p) => {
                            const A = CP(...CV[p.k])
                            const isW = wrongIds.includes(p.id)
                            return (
                                <g key={p.id} onClick={() => pick(p.id, p.ok, 'Мимо — перпендикуляр из A₁ падает строго вниз, по углу комнаты')} style={{ cursor: 'pointer' }}>
                                    <circle cx={A.x} cy={A.y} r={13} fill="transparent" stroke={isW ? '#DC605B' : HL} strokeWidth={2} className={isW ? '' : 'animate-pulse'} />
                                    <circle cx={A.x} cy={A.y} r={5} fill={isW ? '#DC605B' : HL} />
                                </g>
                            )
                        })}
                    </CubeFig>
                </DiagramBlock>
            )}
            <WarmHint text={hint} />
            {done && <TypedLineWithParts parts={[{ text: 'Точно! Перпендикуляр ' }, { sticker: 'A₁A', color: PERP_COLOR }, { text: ' падает в точку ' }, { sticker: 'A', color: X_COLOR }]} />}
        </SceneBox>
    )
}

// 4. Нажми проекцию наклонной A₁B
const K4Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const { done, hint, wrongIds, pick } = useWarmPick(onSettled)
    const c = (id: string, a: string, b: string, ok: boolean, why: string) =>
        cubeNeu(id, a, b, wrongIds.includes(id), done, ok, PROJ_COLOR, () => pick(id, ok, why))
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ sticker: 'Проекция', ...SH }, { text: ' наклонной — путь по полу от её «ноги» B до точки A, куда упал перпендикуляр. ' }, { bold: 'Нажми проекцию' }]} onSettled={() => setTyped(true)} />
            {typed && (
                <DiagramBlock>
                    <CubeFig lines={[
                        { id: 'ba1', a: 'B', b: 'A1', color: A_COLOR },
                        { id: 'a1a', a: 'A1', b: 'A', color: PERP_COLOR, w: 3.5 },
                        c('bc', 'B', 'C', false, 'BC — ребро пола, но оно не идёт в точку A'),
                        c('bd', 'B', 'D', false, 'BD — диагональ пола, она не идёт в точку A'),
                        c('ba', 'B', 'A', true, ''),
                    ]}>
                        <CubeMark o={CV.A} d1={[0.14, 0, 0]} d2={[0, 0, 0.14]} />
                    </CubeFig>
                </DiagramBlock>
            )}
            <WarmHint text={hint} />
            {done && <TypedLineWithParts parts={[{ text: 'Есть! ' }, { sticker: 'BA', ...SH }, { text: ' — ' }, { sticker: 'проекция', ...SH }, { text: ' наклонной A₁B на пол' }]} />}
        </SceneBox>
    )
}

// 5. Подпиши всё
const LABEL_ITEMS: { id: string; a: string; b: string; name: string; color: string; sh?: boolean }[] = [
    { id: 'a', a: 'B', b: 'A1', name: 'наклонная', color: A_COLOR },
    { id: 'perp', a: 'A1', b: 'A', name: 'перпендикуляр', color: PERP_COLOR },
    { id: 'proj', a: 'B', b: 'A', name: 'проекция', color: PROJ_COLOR, sh: true },
    { id: 'b', a: 'B', b: 'C', name: 'прямая', color: B_COLOR },
]
const W5Scene = ({ onSettled }: SceneProps) => {
    const [typed, setTyped] = useState(false)
    const [order] = useState(() => [...LABEL_ITEMS].sort(() => Math.random() - 0.5).map((i) => i.id))
    const [round, setRound] = useState(0)
    const [named, setNamed] = useState<string[]>([])
    const [hint, setHint] = useState<string | null>(null)
    const cur = order[round]
    const choose = (name: string) => {
        if (!cur) return
        const it = LABEL_ITEMS.find((i) => i.id === cur)!
        if (it.name === name) {
            setHint(null)
            setNamed((n) => [...n, cur])
            if (round + 1 >= order.length) { showAnswerMeme(true); setTimeout(() => onSettled?.(), 1000) }
            setRound((r) => r + 1)
        } else {
            setHint(`Нет, это не ${name}. Посмотри ещё раз 👀`)
            showAnswerMeme(false)
            playSound(WRONG_ANSWER_SOUND)
        }
    }
    return (
        <SceneBox>
            <TypedLineWithParts parts={[{ bold: 'Подпиши всё!' }, { text: ' Как называется подсвеченный отрезок?' }]} onSettled={() => setTyped(true)} />
            {typed && (
                <DiagramBlock>
                    <CubeFig lines={LABEL_ITEMS.map((it) => {
                        const isNamed = named.includes(it.id)
                        const isCur = cur === it.id
                        return { id: it.id, a: it.a, b: it.b, color: isNamed ? it.color : NEU, w: it.id === 'perp' ? 3.5 : 5, glow: isCur ? HL : undefined, opacity: isNamed || isCur ? 1 : 0.55 }
                    })}>
                        <CubeMark o={CV.A} d1={[0.14, 0, 0]} d2={[0, 0, 0.14]} />
                    </CubeFig>
                </DiagramBlock>
            )}
            {typed && cur && (
                <div className="drop-in-options w-full grid grid-cols-2 gap-2">
                    {LABEL_ITEMS.map((it) => (
                        <GuessBtn key={it.id} color={it.sh ? '#6FB08C' : it.color} onClick={() => choose(it.name)}>{it.name}</GuessBtn>
                    ))}
                </div>
            )}
            <WarmHint text={hint} />
            {!cur && (
                <TypedLineWithParts parts={[
                    { sticker: 'A₁B', color: A_COLOR }, { text: ' — наклонная, ' }, { sticker: 'A₁A', color: PERP_COLOR }, { text: ' — перпендикуляр,' }, { break: true },
                    { sticker: 'BA', ...SH }, { text: ' — проекция, ' }, { sticker: 'BC', color: B_COLOR }, { text: ' — прямая 💪' },
                ]} />
            )}
        </SceneBox>
    )
}

// 6. ТТП прямо в кубе: BC ⟂ BA (пол квадратный) → BC ⟂ A₁B
const K6Scene = ({ onSettled }: SceneProps) => {
    const [st, setSt] = useState(0)
    return (
        <SceneBox>
            <TypedLineWithParts
                parts={[{ text: 'Фокус! В квадратном полу ' }, { sticker: 'BC', color: B_COLOR }, { text: ' ⟂ ' }, { sticker: 'BA', ...SH }, { text: ' — прямая ⟂ проекции' }]}
                onSettled={() => { setSt(1); setTimeout(() => setSt(2), 1600) }}
            />
            <DiagramBlock>
                <CubeFig lines={[
                    { id: 'ba1', a: 'B', b: 'A1', color: A_COLOR },
                    { id: 'a1a', a: 'A1', b: 'A', color: PERP_COLOR, w: 3.5 },
                    { id: 'ba', a: 'B', b: 'A', color: PROJ_COLOR },
                    { id: 'bc', a: 'B', b: 'C', color: B_COLOR },
                ]}>
                    {st >= 1 && st < 3 && <CubeMark o={CV.B} d1={[-0.14, 0, 0]} d2={[0, 0.22, 0]} bounce />}
                    {st >= 3 && <CubeMark o={CV.B} d1={[0, 0.3, 0]} d2={[-0.16, 0, 0.16]} bounce />}
                </CubeFig>
            </DiagramBlock>
            {st >= 2 && (
                <TypedLineWithParts
                    parts={[{ text: 'Значит по ТТП и ' }, { sticker: 'BC', color: B_COLOR }, { text: ' ⟂ ' }, { sticker: 'A₁B', color: A_COLOR }, { text: ' — прямая ⟂ наклонной! 🎯' }]}
                    onSettled={() => { setSt(3); setTimeout(() => onSettled?.(), 1200) }}
                />
            )}
        </SceneBox>
    )
}

// ===== Примеры из жизни =====
type LifeEx = {
    phi: number // угол прямой b (0 — b ⟂ проекции)
    ground: { fill: string; stroke: string }
    intro: LinePart[]
    aName: string; perpName: string; projName: string; bName: string
    aText: LinePart[]; perpText: LinePart[]; projText: LinePart[]; bText: LinePart[]
    yesText: LinePart[]; noText: LinePart[]
    decor: (step: number) => React.ReactNode // фон: стена, вода, солнце и т.п.
    aDraw: (glow: boolean) => React.ReactNode // сам объект (лестница, удочка…)
    perpDraw: (on: boolean) => React.ReactNode
    bDraw: (glow: boolean) => React.ReactNode
}
const L_O: V3 = W_O, L_T: V3 = W_T, L_H: V3 = W_H
const bEnds = (phi: number, len = 4.3): [V3, V3] => {
    const ph = phi * DEG
    return [[L_O[0] - len * Math.cos(ph), L_O[1] - len * Math.sin(ph), 0], [L_O[0] + len * Math.cos(ph), L_O[1] + len * Math.sin(ph), 0]]
}
const polyStr = (pts: V3[]) => pts.map((p) => ptStr(...p)).join(' ')

const LIFE: LifeEx[] = [
    {
        // 🪜 лестница у стены, щель между досками пола
        phi: 0,
        ground: { fill: '#3B2E25', stroke: '#6B5444' },
        intro: [{ text: '🪜 Лестница прислонена к стене' }],
        aName: 'лестница', perpName: 'по стене вниз', projName: 'след на полу', bName: 'щель в полу',
        aText: [{ text: 'Лестница — это ' }, { sticker: 'наклонная', color: A_COLOR }],
        perpText: [{ text: 'Отвес от верха лестницы — вниз по стене: ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }],
        projText: [{ text: '«След» лестницы на полу — ' }, { sticker: 'проекция', ...SH }],
        bText: [{ text: 'Щель между досками пола — ' }, { sticker: 'прямая', color: B_COLOR }],
        yesText: [{ text: 'След ⟂ щели — значит и ' }, { sticker: 'лестница', color: A_COLOR }, { text: ' ⟂ щели ✅' }],
        noText: [],
        decor: () => (
            <>
                <polygon points={polyStr([[0.5, 6.2, 0], [9.5, 6.2, 0], [9.5, 6.2, 4.6], [0.5, 6.2, 4.6]])} fill="#4A5560" stroke="#6B7882" strokeWidth={2} />
                {[1.2, 2.0, 3.6, 4.4, 5.2].map((y) => <Seg3 key={y} p={[0, y, 0]} q={[10, y, 0]} color="#56453A" w={2} />)}
            </>
        ),
        aDraw: (glow) => (
            <>
                {glow && <Seg3 p={L_O} q={L_T} color={A_COLOR} w={2} glow={A_COLOR} />}
                <Seg3 p={[L_O[0] - 0.35, L_O[1], 0]} q={[L_T[0] - 0.35, L_T[1], L_T[2]]} color={glow ? A_COLOR : '#C08A4A'} w={3.5} />
                <Seg3 p={[L_O[0] + 0.35, L_O[1], 0]} q={[L_T[0] + 0.35, L_T[1], L_T[2]]} color={glow ? A_COLOR : '#C08A4A'} w={3.5} />
                {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t) => {
                    const p: V3 = [L_O[0], L_O[1] + (L_T[1] - L_O[1]) * t, L_T[2] * t]
                    return <Seg3 key={t} p={[p[0] - 0.35, p[1], p[2]]} q={[p[0] + 0.35, p[1], p[2]]} color={glow ? A_COLOR : '#C08A4A'} w={2.5} />
                })}
            </>
        ),
        perpDraw: (on) => on ? <Seg3 p={L_T} q={L_H} color={PERP_COLOR} w={2.5} dash="5 4" /> : null,
        bDraw: (glow) => <Seg3 p={bEnds(0)[0]} q={bEnds(0)[1]} color={glow ? B_COLOR : '#56453A'} w={glow ? 4 : 2} glow={glow ? B_COLOR : undefined} />,
    },
    {
        // 🎣 удочка над рекой, леска отвесно, берег
        phi: 0,
        ground: { fill: hexToRgba('#3E8FD0', 0.35), stroke: '#5FA9E0' },
        intro: [{ text: '🎣 Удочка торчит с берега над рекой' }],
        aName: 'удочка', perpName: 'леска', projName: 'от руки до поплавка', bName: 'берег',
        aText: [{ text: 'Удочка — это ' }, { sticker: 'наклонная', color: A_COLOR }],
        perpText: [{ text: 'Леска висит отвесно — это ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }],
        projText: [{ text: 'От удочки на берегу до поплавка — ' }, { sticker: 'проекция', ...SH }],
        bText: [{ text: 'Линия берега — ' }, { sticker: 'прямая', color: B_COLOR }],
        yesText: [{ text: 'Проекция ⟂ берегу — значит и ' }, { sticker: 'удочка', color: A_COLOR }, { text: ' ⟂ берегу ✅' }],
        noText: [],
        decor: () => (
            <polygon points={polyStr([[0, 0, 0], [10, 0, 0], [10, 2.8, 0], [0, 2.8, 0]])} fill="#3E6B35" stroke="#5C8F4E" strokeWidth={2} />
        ),
        aDraw: (glow) => <Seg3 p={L_O} q={L_T} color={glow ? A_COLOR : '#8A5A2B'} w={glow ? 4 : 3} glow={glow ? A_COLOR : undefined} />,
        perpDraw: (on) => (
            <>
                <Seg3 p={L_T} q={L_H} color={on ? PERP_COLOR : '#E6EEF2'} w={on ? 2.5 : 1.2} />
                {(() => { const A = P3(...L_H); return <><ellipse cx={A.x} cy={A.y} rx={14} ry={5} fill="none" stroke="#BFE3FF" strokeWidth={1.5} opacity={0.7} /><circle cx={A.x} cy={A.y - 3} r={4} fill="#E2574C" /></> })()}
            </>
        ),
        bDraw: (glow) => <Seg3 p={[0, 2.8, 0]} q={[10, 2.8, 0]} color={glow ? B_COLOR : '#7DB06A'} w={glow ? 4 : 2.5} glow={glow ? B_COLOR : undefined} />,
    },
    {
        // 🌞 палка и полуденная тень, край дорожки под углом
        phi: 30,
        ground: { fill: hexToRgba('#4F9A4A', 0.45), stroke: '#6FB565' },
        intro: [{ text: '🌞 Полдень. В землю воткнута палка' }],
        aName: 'палка', perpName: 'луч', projName: 'тень', bName: 'дорожка',
        aText: [{ text: 'Палка — это ' }, { sticker: 'наклонная', color: A_COLOR }],
        perpText: [{ text: 'Солнце над головой — луч падает отвесно: ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }],
        projText: [{ text: 'Тень палки — ' }, { sticker: 'проекция', ...SH }],
        bText: [{ text: 'Край дорожки — ' }, { sticker: 'прямая', color: B_COLOR }],
        yesText: [],
        noText: [{ text: 'Тень и дорожка — 60°, не 90° ❌ Значит и ' }, { sticker: 'палка', color: A_COLOR }, { text: ' НЕ ⟂ дорожке' }],
        decor: () => {
            const [p, q] = bEnds(30, 5)
            const off = 0.7
            return <polygon points={polyStr([[p[0], p[1] - off, 0], [q[0], q[1] - off, 0], [q[0], q[1] + off, 0], [p[0], p[1] + off, 0]])} fill="#C9B48A" opacity={0.55} />
        },
        aDraw: (glow) => <Seg3 p={L_O} q={L_T} color={glow ? A_COLOR : '#8A5A2B'} w={glow ? 5 : 4.5} glow={glow ? A_COLOR : undefined} />,
        perpDraw: (on) => on ? (
            <>
                <Seg3 p={[5, 6.2, 5.6]} q={L_H} color={HL} w={2} dash="4 5" />
                {(() => { const A = P3(5, 6.2, 5.9); return <image href="/lesson-pics/sun.svg" x={A.x - 18} y={A.y - 30} width={36} height={36} /> })()}
            </>
        ) : null,
        bDraw: (glow) => { const [p, q] = bEnds(30, 5); return <Seg3 p={p} q={q} color={glow ? B_COLOR : '#B49C6E'} w={glow ? 4 : 2} glow={glow ? B_COLOR : undefined} /> },
    },
    {
        // ♿ пандус к двери, бордюр
        phi: 0,
        ground: { fill: '#3D4247', stroke: '#5E666D' },
        intro: [{ text: '♿ Пандус ведёт к двери' }],
        aName: 'пандус', perpName: 'опора', projName: 'след пандуса', bName: 'бордюр',
        aText: [{ text: 'Пандус — это ' }, { sticker: 'наклонная', color: A_COLOR }],
        perpText: [{ text: 'Опора под верхом пандуса — ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }],
        projText: [{ text: '«След» пандуса на асфальте — ' }, { sticker: 'проекция', ...SH }],
        bText: [{ text: 'Бордюр — ' }, { sticker: 'прямая', color: B_COLOR }],
        yesText: [{ text: 'След ⟂ бордюру — значит и ' }, { sticker: 'пандус', color: A_COLOR }, { text: ' ⟂ бордюру ✅' }],
        noText: [],
        decor: () => (
            <>
                <polygon points={polyStr([[3.6, 6.2, 3.57], [6.4, 6.2, 3.57], [6.4, 6.9, 3.57], [3.6, 6.9, 3.57]])} fill="#6B737A" stroke="#8A939A" strokeWidth={1.5} />
                <polygon points={polyStr([[4.2, 6.9, 3.57], [5.8, 6.9, 3.57], [5.8, 6.9, 6.0], [4.2, 6.9, 6.0]])} fill="#7A4E2D" stroke="#A06A40" strokeWidth={2} />
            </>
        ),
        aDraw: (glow) => (
            <>
                <polygon points={polyStr([[L_O[0] - 0.9, L_O[1], 0], [L_O[0] + 0.9, L_O[1], 0], [L_T[0] + 0.9, L_T[1], L_T[2]], [L_T[0] - 0.9, L_T[1], L_T[2]]])} fill={glow ? hexToRgba(A_COLOR, 0.35) : '#8A939A'} stroke={glow ? A_COLOR : '#A9B2B8'} strokeWidth={2} />
                {glow && <Seg3 p={L_O} q={L_T} color={A_COLOR} w={3} />}
            </>
        ),
        perpDraw: (on) => <Seg3 p={L_T} q={L_H} color={on ? PERP_COLOR : '#9AA3A9'} w={on ? 3 : 4} />,
        bDraw: (glow) => <Seg3 p={bEnds(0, 5)[0]} q={bEnds(0, 5)[1]} color={glow ? B_COLOR : '#B8BEC2'} w={glow ? 5 : 5} glow={glow ? B_COLOR : undefined} />,
    },
    {
        // ⚡ столб и трос-растяжка, забор под углом
        phi: -10,
        ground: { fill: hexToRgba('#4F9A4A', 0.45), stroke: '#6FB565' },
        intro: [{ text: '⚡ Столб держит трос-растяжка' }],
        aName: 'трос', perpName: 'столб', projName: 'по земле', bName: 'забор',
        aText: [{ text: 'Трос — это ' }, { sticker: 'наклонная', color: A_COLOR }],
        perpText: [{ text: 'Сам столб — ' }, { sticker: 'перпендикуляр', color: PERP_COLOR }, { text: ' к земле' }],
        projText: [{ text: 'От колышка до основания столба — ' }, { sticker: 'проекция', ...SH }],
        bText: [{ text: 'Забор — ' }, { sticker: 'прямая', color: B_COLOR }],
        yesText: [],
        noText: [{ text: 'Проекция и забор — 80°: почти, но не 90° ❌ Значит и ' }, { sticker: 'трос', color: A_COLOR }, { text: ' НЕ ⟂ забору' }],
        decor: () => null,
        aDraw: (glow) => <Seg3 p={L_O} q={L_T} color={glow ? A_COLOR : '#9AA3A9'} w={glow ? 3.5 : 2} glow={glow ? A_COLOR : undefined} />,
        perpDraw: (on) => <Seg3 p={[5, 6.2, 5.2]} q={L_H} color={on ? PERP_COLOR : '#7A5434'} w={on ? 5 : 7} />,
        bDraw: (glow) => {
            const [p, q] = bEnds(-10, 5)
            const posts = [0, 0.25, 0.5, 0.75, 1].map((t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as [number, number])
            const c = glow ? B_COLOR : '#A07A52'
            return (
                <>
                    {posts.map(([x, y], i) => <Seg3 key={i} p={[x, y, 0]} q={[x, y, 0.9]} color={c} w={3} />)}
                    <Seg3 p={[p[0], p[1], 0.75]} q={[q[0], q[1], 0.75]} color={c} w={2.5} />
                    <Seg3 p={[p[0], p[1], 0.4]} q={[q[0], q[1], 0.4]} color={c} w={2.5} />
                    <Seg3 p={p} q={q} color={glow ? B_COLOR : 'transparent'} w={3} glow={glow ? B_COLOR : undefined} />
                </>
            )
        },
    },
]

// step: 0 сцена · 1 наклонная · 2 перпендикуляр · 3 проекция · 4 прямая · 5 ответ (угол)
const LifeFigure = ({ ex, step }: { ex: LifeEx; step: number }) => {
    const [bP, bQ] = bEnds(ex.phi)
    const Op = P3(...L_O)
    return (
        <WarmSvg>
            <Ground fill={ex.ground.fill} stroke={ex.ground.stroke} />
            {ex.decor(step)}
            {ex.bDraw(step >= 4)}
            {step >= 3 && <DrawPath d={`M${Op.x},${Op.y} L${P3(...L_H).x},${P3(...L_H).y}`} color={PROJ_COLOR} w={5} fresh={step === 3} dur={0.8} />}
            {ex.perpDraw(step >= 2)}
            {step >= 2 && <RightMark3 o={L_H} d1={[0, -0.7, 0]} d2={[0, 0, 0.7]} />}
            {ex.aDraw(step >= 1)}
            {step >= 5 && (ex.phi === 0
                ? <RightMark3 o={L_O} d1={[-0.9, 0, 0]} d2={[0, 0.9, 0]} bounce />
                : <motion.text x={bisectorPoint(Op, P3(...L_H), P3(...(ex.phi > 0 ? bQ : bP)), 46).x} y={bisectorPoint(Op, P3(...L_H), P3(...(ex.phi > 0 ? bQ : bP)), 46).y + 8} textAnchor="middle" fontSize={22} fontWeight={900} fill={MARK_COLOR}
                    initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.55 }}>{90 - Math.abs(ex.phi)}°</motion.text>)}
            <circle cx={Op.x} cy={Op.y} r={4} fill={X_COLOR} stroke="#0B1216" strokeWidth={1.5} />
            {step >= 1 && <Tag3 p={[5, 4.4, 1.85]} text="наклонная" color={A_COLOR} dx={-74} dy={-14} />}
            {step >= 3 && <Tag3 p={[5, 4.7, 0]} text="проекция" color={PROJ_COLOR} dx={38} dy={18} />}
            {step >= 4 && <Tag3 p={P3(...bP).y > P3(...bQ).y ? bP : bQ} text="прямая" color={B_COLOR} dx={4} dy={22} />}
        </WarmSvg>
    )
}

const lifeScene = (ex: LifeEx) => {
    const S = ({ onSettled }: SceneProps) => {
        const [step, setStep] = useState(-1) // -1 печатаем интро
        const [answered, setAnswered] = useState<null | boolean>(null)
        const isYes = ex.phi === 0
        const next = (n: number) => setTimeout(() => setStep(n), 500)
        return (
            <SceneBox>
                <TypedLineWithParts parts={ex.intro} onSettled={() => setStep(0)} />
                {step >= 0 && <DiagramBlock onSettled={() => next(1)}><LifeFigure ex={ex} step={answered !== null ? 5 : Math.min(4, Math.max(0, step))} /></DiagramBlock>}
                {step >= 1 && <TypedLineWithParts parts={ex.aText} onSettled={() => next(2)} />}
                {step >= 2 && <TypedLineWithParts parts={ex.perpText} onSettled={() => next(3)} />}
                {step >= 3 && <TypedLineWithParts parts={ex.projText} onSettled={() => next(4)} />}
                {step >= 4 && <TypedLineWithParts parts={ex.bText} onSettled={() => next(5)} />}
                {step >= 5 && (
                    <TypedLineWithParts parts={[{ text: 'Вопрос: ' }, { sticker: ex.aName, color: A_COLOR }, { text: ' ⟂ ' }, { sticker: ex.bName, color: B_COLOR }, { text: '? Смотри на угол проекции с прямой 👀' }]}
                        onSettled={() => setStep(6)} />
                )}
                {step >= 6 && answered === null && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full flex gap-2">
                        <GuessBtn color={A_COLOR} onClick={() => { setAnswered(true); showAnswerMeme(isYes); if (!isYes) playSound(WRONG_ANSWER_SOUND) }}>Да, ⟂</GuessBtn>
                        <GuessBtn color={A_COLOR} onClick={() => { setAnswered(false); showAnswerMeme(!isYes); if (isYes) playSound(WRONG_ANSWER_SOUND) }}>Нет</GuessBtn>
                    </motion.div>
                )}
                {answered !== null && (
                    <>
                        <p className="text-center text-lg font-black" style={{ color: answered === isYes ? CORRECT_COLOR : '#DC605B' }}>
                            {answered === isYes ? 'Верно! 🎯' : 'Не совсем 🙃'}
                        </p>
                        <TypedLineWithParts parts={isYes ? ex.yesText : ex.noText} onSettled={() => onSettled?.()} />
                    </>
                )}
            </SceneBox>
        )
    }
    return S
}

const WarmIntroScene = ({ onSettled }: SceneProps) => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { const t = setTimeout(() => onSettled?.(), 600); return () => clearTimeout(t) }, [])
    return (
        <SceneBox>
            <InsightCard label="🌍 А теперь — из жизни">
                Наклонные, перпендикуляры и проекции — <InsightWord>везде вокруг</InsightWord>. Найдём их!
            </InsightCard>
        </SceneBox>
    )
}

const WarmRuleScene = ({ onSettled }: SceneProps) => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { const t = setTimeout(() => onSettled?.(), 1500); return () => clearTimeout(t) }, [])
    return (
        <SceneBox>
            <InsightCard label="💡 Главное">
                Хочешь узнать, <InsightWord>наклонная ⟂ прямой</InsightWord>? Посмотри на её <InsightWord>проекцию</InsightWord>: проекция ⟂ прямой — значит и наклонная ⟂.
            </InsightCard>
        </SceneBox>
    )
}

const WARM_SCENES = [K0Scene, K1Scene, K2Scene, K3Scene, K4Scene, W5Scene, K6Scene, WarmIntroScene, ...LIFE.map(lifeScene), WarmRuleScene]

const WARM_QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <>Угол между <Sticker value="проекцией" {...SH} /> и <Sticker value="b" color={B_COLOR} /> — 90°. Тогда <Sticker value="a" color={A_COLOR} /> и <Sticker value="b" color={B_COLOR} />…</>,
        renderFigure: () => <QuickFigure stage={6} phi={0} fresh={false} compact />,
        renderOptions: () => ['перпендикулярны', 'не перпендикулярны'],
        correct: 0,
        feedback: 'Проекция ⟂ b — значит и наклонная ⟂ b.',
    },
    {
        renderPrompt: () => <>Угол между <Sticker value="проекцией" {...SH} /> и <Sticker value="b" color={B_COLOR} /> — 60°. Тогда <Sticker value="a" color={A_COLOR} /> и <Sticker value="b" color={B_COLOR} />…</>,
        renderFigure: () => <QuickFigure stage={5} phi={30} angleLabel fresh={false} compact />,
        renderOptions: () => ['перпендикулярны', 'не перпендикулярны'],
        correct: 1,
        feedback: 'У проекции не 90° — значит и у наклонной не 90°.',
    },
    {
        renderPrompt: () => <>Угол между <Sticker value="проекцией" {...SH} /> и <Sticker value="b" color={B_COLOR} /> — 45°. Тогда <Sticker value="a" color={A_COLOR} /> и <Sticker value="b" color={B_COLOR} />…</>,
        renderFigure: () => <QuickFigure stage={5} phi={45} angleLabel fresh={false} compact />,
        renderOptions: () => ['не перпендикулярны', 'перпендикулярны'],
        correct: 0,
        feedback: '45° — не прямой угол. Значит a не ⟂ b.',
    },
    {
        renderPrompt: () => <>Известно: <Sticker value="наклонная a" color={A_COLOR} /> ⟂ <Sticker value="b" color={B_COLOR} />. Что можно сказать про <Sticker value="проекцию" {...SH} />?</>,
        renderOptions: () => ['Она тоже ⟂ b', 'Ничего нельзя сказать'],
        correct: 0,
        feedback: 'Правило работает и в обратную сторону: наклонная ⟂ b ⇔ проекция ⟂ b.',
    },
    {
        renderPrompt: () => <>В кубе <Sticker value="A₁B" color={A_COLOR} /> — наклонная к полу ABCD. Её <Sticker value="проекция" {...SH} /> на пол — это…</>,
        renderFigure: () => <CubeFig lines={[{ id: 'ba1', a: 'B', b: 'A1', color: A_COLOR }]} />,
        renderOptions: () => ['BA', 'BC', 'AC'],
        correct: 0,
        feedback: 'Перпендикуляр из A₁ падает в A, значит проекция — BA.',
    },
    {
        renderPrompt: () => <>Где <Sticker value="проекция" {...SH} /> у лестницы, прислонённой к стене?</>,
        renderOptions: () => ['«След» лестницы на полу', 'Сама лестница', 'Стена'],
        correct: 0,
        feedback: 'Лестница — наклонная, её след на полу — проекция.',
    },
    {
        renderPrompt: () => <>Бонус! Кто теперь видит наклонные везде? 👀</>,
        renderOptions: () => ['Я! 🔥'],
        correct: 0,
        feedback: 'Теперь ты готов к ТТП 🚀',
    },
]

export const TypeTtpWalk = ({ question, onAnswer, onComplete }: Props) => {
    // короткая версия урока — без метафор (урок «ТТП: коротко»)
    const quick = question.question.startsWith('ТТП коротко')
    // разминка перед ТТП (урок «ТТП: разминка»)
    const warm = question.question.startsWith('ТТП разминка')
    const [phase, setPhase] = useState<'concept' | 'quiz'>('concept')
    const [pick, setPick] = useState<number | null>(null)
    const [phi, setPhi] = useState(35)
    const finishedRef = useRef(false)

    const handleFinish = (hadMistake: boolean) => {
        if (finishedRef.current) return
        finishedRef.current = true
        onComplete(!hadMistake)
        onAnswer(hadMistake ? 'wrong' : 'right')
    }

    if (phase === 'concept') {
        return (
            <PickCtx.Provider value={{ pick, setPick, phi, setPhi }}>
                <ConceptPhase onDone={() => setPhase('quiz')} scenes={warm ? WARM_SCENES : quick ? QUICK_SCENES : CONCEPT_SCENES} />
            </PickCtx.Provider>
        )
    }
    return <ConceptQuizPhase onDone={handleFinish} items={warm ? WARM_QUIZ : quick ? QUICK_QUIZ : CONCEPT_QUIZ} />
}

// Превью новых сцен-практики урока 497 для /test-ttp-practice (без входа в аккаунт).
export const TtpPracticePreview = ({ part }: { part: 'scenes' | 'quiz' | 'all' | 'static' }) => {
    const [quiz, setQuiz] = useState(part === 'quiz')
    if (part === 'static') return <div className="flex flex-col gap-4">{ROUNDS.map((a, i) => <ArenaFig key={i} arrows={[a]} shadows={1} marks={[a.th === 90]} still sun={i === 0} />)}</div>
    if (quiz) return <ConceptQuizPhase onDone={() => setQuiz(false)} />
    return <ConceptPhase onDone={() => setQuiz(true)} scenes={part === 'all' ? CONCEPT_SCENES : [RotateScene, RoundsScene]} />
}
