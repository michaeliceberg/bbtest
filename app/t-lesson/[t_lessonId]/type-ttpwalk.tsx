// app/t-lesson/[t_lessonId]/type-ttpwalk.tsx
//
// Тип TTPWALK — интерактивный разбор «Теорема о Трёх Перпендикулярах (ТТП)» (стереометрия,
// ЕГЭ Математика) на метафоре «из жизни»: земля → стрела, воткнувшееся в землю → линия на земле
// → «стрела ⟂ линии?» → тень стрелы → угол 90° → вывод → мини-игры: «Поверни линию» (живые углы тени и стрелы)
// и «Стрелы по очереди» (солнце даёт тень с углом, решаем ⟂ или нет) → квиз. «По-школьному» убрано 2026-12-03.
// Цвета: стрела/a — голубой, линия/b — зелёный, тень/проекция — тёмно-зелёный «теневой» (GGEGE_SHADOW), земля/плоскость —
// бирюзовый, угол 90° — оранжевый.

'use client'

import { Fragment, createContext, useEffect, useRef, useState } from 'react'
import { useWalkProgress } from '@/store/use-walk-progress'
import { showAnswerMeme } from '@/components/answer-meme-burst'
import { motion } from 'framer-motion'
import type { QuestionType } from './page'
import {
    pickWalkthroughNextLabel, pickWrongTryPhrase, CORRECT_FEEDBACK_PHRASES,
    walkthroughButtonClass, walkthroughButtonStyle, LocalAnswerConfetti,
    isFieryMilestoneTrial, FieryFeedbackBanner, CORRECT_COLOR,
    SceneWrapper, useSceneFocus, useReplayNonces, BackButton, ReplayButton,
    useWalkthroughCombo,
} from '@/components/geometry/WalkthroughLog'
import { Typewriter, withBreaks } from '@/components/geometry/Typewriter'
import { GGEGE_PALETTE, GGEGE_SHADOW, hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'
import { playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'
import Lottie from '@/components/lottie-player'
import type { LottieRefCurrentProps } from 'lottie-react'
import bowAnim from '@/public/Lottie/arrow-bow.json'
import { TrialDifficulty } from '@/components/difficulty-badge'
import { TrialCounter } from '@/components/trial-counter'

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
export const Sticker = ({ value, color, border }: { value: React.ReactNode; color: string; bg?: string; border?: string }) => (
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
type LinePart = { text: string } | { sticker: string; color: string; bg?: string; border?: string } | { break: true } | { bold: string } | { key: string }
// Ключевое слово вопроса ({ key }): строка крупнее, под словом от руки прорисовывается черта — глаз падает на вопрос
// (выбрано 2026-12-05, примерка /test-question-style). Прошлые строки сцены при этом гасим (Blk dim).
const KeyWord = ({ children }: { children: React.ReactNode }) => (
    <span className="relative inline-block font-extrabold">
        {children}
        <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible" fill="none" aria-hidden>
            <motion.path d="M3 8C50 3 120 2 197 6" stroke="#FFD43B" strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.15, duration: 0.55, ease: 'easeOut' }} />
        </svg>
    </span>
)
export const TypedLineWithParts = ({ parts, onSettled }: { parts: LinePart[]; onSettled?: () => void }) => {
    const [typed, setTyped] = useState(false)
    const plainText = parts.map((p) => ('text' in p ? p.text : 'sticker' in p ? p.sticker : 'bold' in p ? p.bold : 'key' in p ? p.key : ' ')).join('')
    const question = parts.some((p) => 'key' in p)
    return (
        <div className={cn('w-full text-center text-[#F2F7FB]', question ? 'pb-1.5 text-xl leading-relaxed md:text-2xl' : 'text-base md:text-lg')}>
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
                                : 'key' in p
                                    ? <KeyWord key={i}>{p.key}</KeyWord>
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
const B_COLOR = '#FF9F2E' // линия b: оранжевая — не путается с фиолетовой наклонной (выбрано 2026-12-05)
const PROJ_COLOR = GGEGE_SHADOW.text // тёмно-зелёный, как сама тень
// стикер слова «тень» — тёмная плашка, как тень
const SH = { color: GGEGE_SHADOW.text, bg: GGEGE_SHADOW.button, border: GGEGE_SHADOW.text }
const SHADOW_BAND = '#000' // тень — одним чёрным цветом с небольшой прозрачностью (SHADOW_OP)
const SHADOW_OP = 0.78
// Цвет слова «тень/проекция» в тексте — тот же тёмный, что и сама тень на чертеже (текст на нём белый)
const SHADOW_MARK = '#0A1013'
export const SHD = { color: SHADOW_MARK, bg: SHADOW_MARK, border: SHADOW_MARK }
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
                            <g transform={`rotate(${spearRot.toFixed(2)})`}>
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

export type SceneProps = { onSettled?: (nextLabel?: string) => void; leaving?: boolean; onAutoNext?: () => void }

export const SceneBox = ({ children }: { children: React.ReactNode }) => <div className="w-full flex flex-col items-center gap-3">{children}</div>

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
export const AckBtn = ({ label, onClick }: { label: string; onClick: () => void }) => (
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
// soft — приглушить, но цвета оставить: ученик смотрит на вопрос и ещё видит, что каким цветом названо
export const Blk = ({ dim, soft, children }: { dim: boolean; soft?: boolean; children: React.ReactNode }) => (
    <div className="w-full" style={{ opacity: dim ? (soft ? 0.38 : 0.3) : 1, filter: dim && !soft ? 'grayscale(1)' : undefined, transition: 'opacity 0.6s' }}>{children}</div>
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
                        parts={[{ text: 'А ' }, { key: 'перпендикулярно' }, { text: ' ли ' }, { sticker: 'стрела', color: A_COLOR }, { text: ' этой ' }, { sticker: 'линии', color: B_COLOR }, { text: '? 🤔' }]}
                        onSettled={() => { later(() => setQArrow(true), 300); go(7, 1300) }}
                    />
                </Blk>
            )}
            {st === 7 && <AckBtn label="Как понять?" onClick={() => setSt(8)} />}
            {st >= 8 && (
                <Blk dim={past(8)}>
                    <TypedLineWithParts
                        parts={[{ text: 'Чтобы понять, надо ответить: а ' }, { key: 'перпендикулярна' }, { text: ' ли ' }, { sticker: 'ТЕНЬ', ...SHD }, { text: ' стрелы этой ' }, { sticker: 'линии', color: B_COLOR }, { text: '?' }]}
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

const HaloText = ({ x, y, text, color = X_COLOR, size = 16, delay = 0, still = false, plain = false }: { x: number; y: number; text: string; color?: string; size?: number; delay?: number; still?: boolean; plain?: boolean }) => (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}>
        <motion.g initial={still ? false : { opacity: 0, scale: 2.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14, delay }}>
            <text x={0} y={size * 0.34} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}
                stroke={plain ? 'none' : HALO} strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">{text}</text>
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
                            initial={still ? false : { x2: B.x, y2: B.y }} animate={{ x2: F.x, y2: F.y }} transition={{ type: 'spring', bounce: 0.55, duration: 1, delay: still ? 0 : 0.7 }} />
                        <motion.line x1={T.x} y1={T.y} x2={F.x} y2={F.y} stroke={PERP_WHITE} strokeWidth={2} strokeDasharray="5 5"
                            initial={still ? false : { opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ duration: 0.5 }} />
                        <ShadowAngleMark a={a} delay={1.7} still={still} />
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
            <TrialDifficulty n={round + 1} total={ROUNDS.length} show={!!(st >= 4 && st < 5)} figure={<div className="w-full">
                <ArenaFig key={`r-${round}`} arrows={[cur]} shadows={shadow ? 1 : 0} marks={[solved && isPerp]} sun={st >= 4} />
            </div>}><TrialCounter n={round + 1} total={ROUNDS.length} /></TrialDifficulty>
            {st >= 1 && (
                <Blk dim={st >= 5}>
                    <TypedLineWithParts
                        parts={[{ sticker: 'Стрела', color: A_COLOR }, { text: ' ' }, { key: '⟂' }, { text: ' ' }, { sticker: 'линии', color: B_COLOR }, { text: '?' }]}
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

const CONCEPT_SCENES = [MainScene, RotateScene, RoundsScene, (p: SceneProps) => <WallTtpScene {...p} />]

export const ConceptPhase = ({ onDone, scenes = CONCEPT_SCENES, onStep }: { onDone: () => void; scenes?: ((p: SceneProps) => JSX.Element)[]; onStep?: (i: number) => void }) => {
    const [step, setStep] = useState(0)
    useWalkProgress(step, onStep ? 0 : scenes.length, 0, 0.6)
    useEffect(() => { onStep?.(step) }, [step]) // eslint-disable-line react-hooks/exhaustive-deps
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

export type ConceptQuizItem = {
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
        renderPrompt: () => <>Плоскость — правая стенка. <Sticker value="Наклонная" color={A_COLOR} /> и <Sticker value="линия" color={LINE_BRIGHT} /> ⟂?</>,
        renderFigure: () => <CubeTtp plane="right" arrow={{ foot: 'c', top: 'a1' }} perp shadow line={{ a: 'c', b: 'd' }} still />,
        renderOptions: () => ['Нет', 'Да'],
        correct: 0,
        feedback: 'Тень идёт по диагонали стенки: с линией 45°.',
    },
    {
        renderPrompt: () => <>Плоскость — задняя стенка. <Sticker value="Наклонная" color={A_COLOR} /> и <Sticker value="линия" color={LINE_BRIGHT} /> ⟂?</>,
        renderFigure: () => <CubeTtp plane="back" arrow={{ foot: 'c', top: 'd1' }} perp shadow line={{ a: 'c', b: 'b' }} still />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 0,
        feedback: 'Тень вверх по ребру, линия вбок: 90°.',
    },
    {
        renderPrompt: () => <>Какая теперь у тебя тень?</>,
        renderOptions: () => ['Тень будущего отличника', 'Длинная, как путь к 100', 'Перпендикулярна проблемам', 'Тень сомнения исчезла'],
        correct: 0,
        allCorrect: true,
        feedback: 'Тень всё расскажет про стрелу. Дальше — задачи ЕГЭ.',
    },
]

const pickQuizFeedbackPhrase = (i: number): string =>
    CORRECT_FEEDBACK_PHRASES[i % CORRECT_FEEDBACK_PHRASES.length]

const CONCEPT_QUIZ_TITLE = 'Проверим себя'

export const QuizAnswerButton = ({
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

export const ConceptQuizPhase = ({ onDone, items = CONCEPT_QUIZ, onStep }: { onDone: (hadMistake: boolean) => void; items?: ConceptQuizItem[]; onStep?: (i: number) => void }) => {
    const [trialIndex, setTrialIndex] = useState(0)
    useWalkProgress(trialIndex, onStep ? 0 : items.length, 0.6, 1)
    useEffect(() => { onStep?.(trialIndex) }, [trialIndex]) // eslint-disable-line react-hooks/exhaustive-deps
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
                                <TrialDifficulty big n={i + 1} total={items.length} dessert={qq.allCorrect} figure={qq.renderFigure && <div className="w-full max-w-[320px] mx-auto">{qq.renderFigure()}</div>}>
<div className="relative w-full flex items-center gap-2">
                                    <TrialCounter n={i + 1} total={items.length} className="absolute left-0 top-1/2 -translate-y-1/2" />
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
</TrialDifficulty>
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
// УРОК «ТТП в кубе» (вопрос «ТТП куб…», второй в юните после 497): те же тень и линия, а стрела стала наклонной,
// но в кубе-комнате. Куб — как в «Сечениях» (type-sectwalk.tsx): без букв у вершин, передняя грань — квадрат,
// глубина уходит вправо-вверх под 45° с коэффициентом 0.5, рёбра рисуются по очереди, дальний нижний левый угол скрыт.
// Пол — земля (песочный), наклонная — фиолетовый отрезок от угла пола к углу потолка (стрелу тут уже не рисуем, с 2026-12-03),
// тень — от угла под верхним концом к нижнему, прямая на полу — ярко-голубая и выходит за рёбра куба.
// Сцены: комната → «наклонная ⟂ ребру пола?» через тень → «Куда падает тень?» (тап по углу) → «⟂ или нет» (4 наклонные) →
// «Выбери линию» (диагональ пола ⟂ наклонной-диагонали куба) → квиз.
// ===================================================================
export type QK = 'a' | 'b' | 'c' | 'd' | 'a1' | 'b1' | 'c1' | 'd1'
// Глубина уходит вправо-вверх под 30° (а не 45°, как в «Сечениях»): при 45° диагональ куба на рисунке ложится
// ровно на рёбра (через скрытый угол) — ребёнок путает диагональ с рёбрами.
const Q_S = 150, Q_D = 0.55, Q_ANG = Math.PI / 6
const Q_OX = (330 - Q_S * (1 + Q_D * Math.cos(Q_ANG))) / 2, Q_OY = 258
export const QP = (v: W3) => ({ x: Q_OX + Q_S * v[0] + Q_S * Q_D * v[1] * Math.cos(Q_ANG), y: Q_OY - Q_S * v[2] - Q_S * Q_D * v[1] * Math.sin(Q_ANG) })
// a — передний левый нижний угол, d — передний правый, c — задний правый, b — задний левый (скрыт); «1» — потолок
export const QV: Record<QK, W3> = {
    a: [0, 0, 0], d: [1, 0, 0], c: [1, 1, 0], b: [0, 1, 0],
    a1: [0, 0, 1], d1: [1, 0, 1], c1: [1, 1, 1], b1: [0, 1, 1],
}
const Q_EDGES: [QK, QK][] = [['a', 'd'], ['d', 'c'], ['c', 'b'], ['b', 'a'], ['a1', 'd1'], ['d1', 'c1'], ['c1', 'b1'], ['b1', 'a1'], ['a', 'a1'], ['d', 'd1'], ['c', 'c1'], ['b', 'b1']]
const qHidden = (a: QK, b: QK) => a === 'b' || b === 'b'
const Q_EDGE = '#C9D3D9'
const Q_EDGE_DIM = '#6E7C85'
const Q_FLOOR: QK[] = ['a', 'd', 'c', 'b']
const under = (k: QK) => k.replace('1', '') as QK
// Любая грань куба может быть «плоскостью»: тень (проекция) вершины — вершина с заменённой координатой.
export type Plane = 'floor' | 'ceil' | 'front' | 'back' | 'left' | 'right'
export const PLANES: Record<Plane, { face: QK[]; axis: 0 | 1 | 2; val: 0 | 1; name: string; to: string }> = {
    floor: { face: ['a', 'd', 'c', 'b'], axis: 2, val: 0, name: 'пол', to: 'пола' },
    ceil: { face: ['a1', 'd1', 'c1', 'b1'], axis: 2, val: 1, name: 'потолок', to: 'потолка' },
    front: { face: ['a', 'd', 'd1', 'a1'], axis: 1, val: 0, name: 'передняя стенка', to: 'передней стенки' },
    back: { face: ['b', 'c', 'c1', 'b1'], axis: 1, val: 1, name: 'задняя стенка', to: 'задней стенки' },
    left: { face: ['a', 'b', 'b1', 'a1'], axis: 0, val: 0, name: 'левая стенка', to: 'левой стенки' },
    right: { face: ['d', 'c', 'c1', 'd1'], axis: 0, val: 1, name: 'правая стенка', to: 'правой стенки' },
}
export const projK = (k: QK, plane: Plane): QK => {
    const pl = PLANES[plane]
    const v = [...QV[k]] as W3
    v[pl.axis] = pl.val
    return (Object.keys(QV) as QK[]).find((q) => QV[q].every((x, i) => x === v[i]))!
}
const qPoly = (ks: QK[]) => ks.map((k) => { const p = QP(QV[k]); return `${p.x.toFixed(1)},${p.y.toFixed(1)}` }).join(' ')
const v3sub = (p: W3, q: W3): W3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]]
const v3norm = (v: W3): W3 => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n] }
const v3at = (o: W3, d: W3, t: number): W3 => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]
const qPathStr = (pts: W3[]) => pts.map((p, i) => { const q = QP(p); return `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}` }).join(' ')

// наклонная в кубе: нижний конец в углу пола foot, верхний — в углу потолка top
export type CubeArrow = { foot: QK; top: QK }
// угол на полу в точке o между лучами u и w (единичные, на полу): 90° — значок прямого угла, иначе дуга и число
type FloorMark = { o: W3; u: W3; w: W3; deg: number }
type QSegState = 'idle' | 'ok' | 'bad'
export type QCand = { id: string; a: QK; b: QK; state: QSegState; seg?: boolean; to?: [number, number, number] }
type QCorner = { k: QK; state: QSegState }

// Наклонная — просто цветной отрезок (без обводок, с 2026-12-03): рисуется сверху вниз, внизу белая точка (где она упирается в пол).
// Наклонная невидима (пунктир), если идёт сквозь куб (у концов нет общей грани) или по скрытой грани — левой (x = 0) или задней (y = 1).
const slantHidden = (foot: QK, top: QK) => {
    const f = QV[foot], t = QV[top]
    const common: string[] = []
    if (f[0] === t[0]) common.push(f[0] === 0 ? 'left' : 'right')
    if (f[1] === t[1]) common.push(f[1] === 0 ? 'front' : 'back')
    return common.length === 0 || common.every((c) => c === 'left' || c === 'back')
}
const SlantLine = ({ foot, top, still, topGlow = false }: { foot: QK; top: QK; still?: boolean; topGlow?: boolean }) => {
    const B = QP(QV[foot]), T = QP(QV[top])
    const dash = slantHidden(foot, top) ? '12 9' : undefined
    const anim = { initial: still ? false as const : { x2: T.x, y2: T.y }, animate: { x2: B.x, y2: B.y }, transition: { duration: 0.8, ease: 'easeInOut' as const } }
    return (
        <g>
            <motion.line x1={T.x} y1={T.y} stroke={A_COLOR} strokeWidth={dash ? 5 : 6} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} {...anim} />
            {/* «верхний конец» — пульсирующее кольцо и точка в цвет наклонной */}
            {topGlow && (
                <g transform={`translate(${T.x.toFixed(1)},${T.y.toFixed(1)})`}>
                    <motion.circle r={15} fill={hexToRgba(A_COLOR, 0.25)} stroke={A_COLOR} strokeWidth={2.5} animate={{ scale: [1, 1.25, 1], opacity: [0.9, 0.4, 0.9] }} transition={{ duration: 1.4, repeat: Infinity }} />
                    <circle r={6.5} fill={A_COLOR} />
                </g>
            )}
            <motion.circle cx={B.x} cy={B.y} r={5} fill={X_COLOR}
                initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 0.8 }} />
        </g>
    )
}
// Прямая на полу выходит за рёбра куба (это прямая, а не ребро) — так она не сливается с ребром.
const LINE_EXT = 0.28
const extSeg = (a: QK, b: QK): [W3, W3] => { const d = v3norm(v3sub(QV[b], QV[a])); return [v3at(QV[a], d, -LINE_EXT), v3at(QV[b], d, LINE_EXT)] }

// Значок прямого угла: квадратик с полупрозрачной заливкой (видно, ЧЕЙ это угол), тонкий цветной контур, без обводок.
// Отскок — масштаб вокруг самого угла (transformOrigin в точке o), а не вокруг начала координат.
const QRight = ({ o, u, w, size = 0.13, color = X_COLOR, dim = false, still = false }: { o: W3; u: W3; w: W3; size?: number; color?: string; dim?: boolean; still?: boolean }) => {
    const pts = [o, v3at(o, u, size), v3at(v3at(o, u, size), w, size), v3at(o, w, size)]
    const d = qPathStr(pts.slice(1))
    const O = QP(o)
    return (
        <g style={{ opacity: dim ? 0.3 : 1, transition: 'opacity 0.4s' }}>
            <motion.g style={{ transformOrigin: `${O.x}px ${O.y}px` }} initial={still ? false : { scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.55, duration: 0.9 }}>
                <path d={`${qPathStr(pts)} Z`} fill={hexToRgba(color, 0.22)} stroke="none" />
                <path d={d} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
        </g>
    )
}

// дуга от направления u к w из точки o (u, w единичные) — в той плоскости, где они лежат
const arc3 = (o: W3, u: W3, w: W3) => {
    const dot = u[0] * w[0] + u[1] * w[1] + u[2] * w[2]
    const e = v3norm(v3sub(w, [u[0] * dot, u[1] * dot, u[2] * dot]))
    const full = Math.acos(Math.max(-1, Math.min(1, dot)))
    const at = (t: number, r: number): W3 => [o[0] + r * (Math.cos(t) * u[0] + Math.sin(t) * e[0]), o[1] + r * (Math.cos(t) * u[1] + Math.sin(t) * e[1]), o[2] + r * (Math.cos(t) * u[2] + Math.sin(t) * e[2])]
    return { full, at }
}
const QFloorMark = ({ m, still = false, dim = false }: { m: FloorMark; still?: boolean; dim?: boolean }) => {
    if (m.deg === 90) return <QRight o={m.o} u={m.u} w={m.w} size={0.2} dim={dim} still={still} />
    const arc = arc3(m.o, m.u, m.w)
    const d = qPathStr(Array.from({ length: 13 }, (_, i) => arc.at((arc.full * i) / 12, 0.34)))
    const lab = QP(arc.at(arc.full / 2, 0.62))
    return (
        <g>
            <motion.path d={d} fill="none" stroke={X_COLOR} strokeWidth={2.6} strokeLinecap="round" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
            <HaloText x={lab.x} y={lab.y} text={`${m.deg}°`} size={18} delay={0.35} still={still} plain />
        </g>
    )
}

// Правило «анимации по очереди»: сначала дорисовывается наклонная, потом пунктир (перпендикуляр), и только потом тень.
// mountedWithPerp — перпендикуляр появился вместе с чертежом, значит ему надо дождаться наклонной.
export const useAfterPerp = (perp: boolean, shadow: boolean, still: boolean) => {
    const [lead] = useState(() => (perp && !still ? 850 : 0))
    const readyAt = useRef(0)
    const [on, setOn] = useState(false)
    useEffect(() => { if (perp) readyAt.current = Date.now() + lead + 900 }, [perp, lead])
    useEffect(() => {
        if (!shadow) { setOn(false); return }
        const t = setTimeout(() => setOn(true), Math.max(0, readyAt.current - Date.now()))
        return () => clearTimeout(t)
    }, [shadow])
    return { lead: lead / 1000, shadowOn: shadow && (still || on) }
}
// true через ms после того, как cond стал true (still — сразу)
export const useLater = (cond: boolean, ms: number, still = false) => {
    const [v, setV] = useState(false)
    useEffect(() => {
        if (!cond) { setV(false); return }
        const t = setTimeout(() => setV(true), ms)
        return () => clearTimeout(t)
    }, [cond, ms])
    return cond && (still || v)
}

export const CubeTtp = ({ drawIn = false, floor = true, arrow = null, topGlow = false, perp = false, shadow = false, line = null, cands = [], onCand, corners = [], onCorner, floorMark = null, arrowMark = null, still = false, vArc = null, letters = false, face = null, dot = null, solid = null, plane, showFace = true, hide = [], edge = null }: {
    drawIn?: boolean; floor?: boolean; arrow?: CubeArrow | null; topGlow?: boolean; perp?: boolean; shadow?: boolean
    line?: { a: QK; b: QK } | null; cands?: QCand[]; onCand?: (id: string) => void
    corners?: QCorner[]; onCorner?: (k: QK) => void
    floorMark?: FloorMark | null; arrowMark?: { o: W3; u: W3; w: W3 } | null; still?: boolean
    // угол наклонной с тенью (стоит вертикально, в нижнем конце); letters — буквы вершин A…D₁
    vArc?: { foot: QK; top: QK; label: string; to?: QK; flat?: [number, number, number] } | null; letters?: boolean
    // face — подсвеченная плоскость (грань или сечение) вместо пола; dot — точка в вершине; solid — найденный отрезок от dot
    face?: QK[] | null; dot?: QK | null; solid?: { to: [number, number, number]; color: string } | null
    // plane — тень падает на эту грань (по умолчанию пол); showFace=false — грань не подсвечиваем (угадай-ка)
    // hide — буквы, которые мешают; edge — подпись длины возле ребра
    plane?: Plane; showFace?: boolean; hide?: QK[]; edge?: { a: QK; b: QK; text: string; side: 'left' | 'right' } | null
}) => {
    const T = arrow ? QV[arrow.top] : null
    const H = arrow ? QV[plane ? projK(arrow.top, plane) : under(arrow.top)] : null
    if (plane) { floor = false; if (showFace) face = PLANES[plane].face }
    if (face) floor = false // плоскость — не пол: пол не подкрашиваем, чтобы не путал
    const F = arrow ? QV[arrow.foot] : null
    const Hs = H && QP(H), Fs = F && QP(F), Ts = T && QP(T)
    const { lead, shadowOn } = useAfterPerp(perp, shadow, still)
    return (
        <div className="w-full flex justify-center">
            <svg viewBox="0 0 330 292" className="w-full max-w-[360px] overflow-visible">
                {/* пол — земля */}
                <motion.polygon points={qPoly(Q_FLOOR)} fill={hexToRgba(PLANE_COLOR, 0.24)} stroke="none"
                    initial={still ? false : { opacity: 0 }} animate={{ opacity: floor ? 1 : 0 }} transition={{ duration: 0.8 }} />
                {face && <motion.polygon key={face.join()} points={qPoly(face)} fill={hexToRgba(PLANE_COLOR, 0.3)} stroke={PLANE_COLOR} strokeWidth={2} strokeLinejoin="round"
                    initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} />}
                {Q_EDGES.map(([a, b], i) => {
                    const A = QP(QV[a]), B = QP(QV[b]), hid = qHidden(a, b)
                    const onFloor = floor && Q_FLOOR.includes(a) && Q_FLOOR.includes(b)
                    // когда на кубе есть цветные линии, рёбра тише и тоньше — цветное не сливается с белым ребром
                    const busy = !!(arrow || line || cands.length)
                    return (
                        <motion.line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={onFloor ? hexToRgba(PLANE_COLOR, busy ? 0.55 : 0.9) : busy ? Q_EDGE_DIM : Q_EDGE} strokeWidth={hid ? 2 : busy ? 2.2 : 3} strokeLinecap="round"
                            strokeDasharray={hid ? '6 6' : undefined}
                            initial={drawIn ? (hid ? { opacity: 0 } : { pathLength: 0 }) : false}
                            animate={hid ? { opacity: 0.6 } : { pathLength: 1, opacity: 1 }}
                            transition={{ pathLength: { duration: 0.35, delay: drawIn ? i * 0.09 : 0, ease: 'easeOut' }, opacity: { duration: 0.25, delay: drawIn && hid ? i * 0.09 : 0 } }} />
                    )
                })}
                {/* тень: от угла под верхним концом к нижнему */}
                {shadowOn && Hs && Fs && (
                    <motion.line x1={Hs.x} y1={Hs.y} stroke={SHADOW_BAND} strokeOpacity={0.9} strokeWidth={SHADOW_W} strokeLinecap="round"
                        initial={still ? false : { x2: Hs.x, y2: Hs.y }} animate={{ x2: Fs.x, y2: Fs.y }} transition={{ type: 'spring', bounce: 0.5, duration: 1 }} />
                )}
                {line && (() => {
                    const [a3, b3] = extSeg(line.a, line.b)
                    const A = QP(a3), B = QP(b3)
                    const anim = { initial: still ? false as const : { x2: A.x, y2: A.y }, animate: { x2: B.x, y2: B.y }, transition: { duration: 0.7, ease: 'easeInOut' as const } }
                    return (
                        <motion.line x1={A.x} y1={A.y} stroke={LINE_BRIGHT} strokeWidth={6} strokeLinecap="round" {...anim} />
                    )
                })()}
                {/* линии-кандидаты на полу: тап выбирает */}
                {cands.map((c) => {
                    const [a3, b3] = c.seg ? [QV[c.a], c.to ?? QV[c.b]] : extSeg(c.a, c.b)
                    const A = QP(a3), B = QP(b3)
                    const col = c.state === 'ok' ? LINE_BRIGHT : c.state === 'bad' ? '#DC605B' : NEU_LINE
                    return (
                        <g key={c.id} onClick={() => c.state === 'idle' && onCand?.(c.id)} style={{ cursor: c.state === 'idle' && onCand ? 'pointer' : 'default' }}>
                            {c.state === 'idle' && onCand && (
                                <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={NEU_LINE} strokeOpacity={0.35} strokeWidth={14} strokeLinecap="round"
                                    animate={{ opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 1.4, repeat: Infinity }} />
                            )}
                            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={col} strokeWidth={5} strokeLinecap="round" />
                            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="transparent" strokeWidth={28} strokeLinecap="round" />
                        </g>
                    )
                })}
                {/* луч солнца: пунктир от верхнего конца вниз (идёт по ребру куба) */}
                {perp && Ts && Hs && (
                    <motion.line x1={Ts.x} y1={Ts.y} stroke={PERP_WHITE} strokeWidth={3.5} strokeDasharray="7 6" strokeLinecap="round"
                        initial={still ? false : { x2: Ts.x, y2: Ts.y }} animate={{ x2: Hs.x, y2: Hs.y }} transition={{ duration: 0.8, delay: lead, ease: 'easeOut' }} />
                )}
                {/* угол тени с линией (белый, на полу) — ПОД наклонной: она выше пола; когда появляется угол наклонной, он бледнеет */}
                {floorMark && <QFloorMark m={floorMark} still={still} dim={!!arrowMark} />}
                {arrow && <SlantLine key={`${arrow.foot}-${arrow.top}`} foot={arrow.foot} top={arrow.top} still={still} topGlow={topGlow} />}
                {/* угол наклонной с линией — в цвет наклонной и крупнее, «стоит» над полом */}
                {arrowMark && <QRight o={arrowMark.o} u={arrowMark.u} w={arrowMark.w} size={0.3} color={A_COLOR} still={still} />}
                {vArc && <QVArc {...vArc} />}
                {edge && (() => {
                    const A = QP(QV[edge.a]), B = QP(QV[edge.b])
                    return <HaloText x={(A.x + B.x) / 2 + (edge.side === 'left' ? -15 : 15)} y={(A.y + B.y) / 2} text={edge.text} size={22} color="#F2C35B" delay={0.3} still={still} />
                })()}
                {letters && (Object.keys(QV) as QK[]).filter((k) => !hide.includes(k)).map((k) => {
                    const v = QV[k], p = QP(v)
                    return <text key={k} x={p.x + (v[0] ? 13 : -13)} y={p.y + (v[2] ? -7 : 17)} textAnchor="middle" fontSize={15} fontWeight={900} fill={X_COLOR} stroke={HALO} strokeWidth={3} paintOrder="stroke">{Q_LETTER[k]}</text>
                })}
                {dot && solid && (() => {
                    const A = QP(QV[dot]), B = QP(solid.to)
                    return <motion.line x1={A.x} y1={A.y} stroke={solid.color} strokeWidth={6} strokeLinecap="round" initial={still ? false : { x2: A.x, y2: A.y }} animate={{ x2: B.x, y2: B.y }} transition={{ duration: 0.8 }} />
                })()}
                {dot && <circle cx={QP(QV[dot]).x} cy={QP(QV[dot]).y} r={8} fill={A_COLOR} stroke={HALO} strokeWidth={2} />}
                {/* углы пола: тап — «сюда падает тень» */}
                {corners.map((c) => {
                    const p = QP(QV[c.k])
                    const col = c.state === 'ok' ? CORRECT_COLOR : c.state === 'bad' ? '#DC605B' : HL_CORNER
                    return (
                        <g key={c.k} transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`} onClick={() => c.state === 'idle' && onCorner?.(c.k)} style={{ cursor: c.state === 'idle' ? 'pointer' : 'default' }}>
                            <circle r={24} fill="transparent" />
                            {c.state === 'idle'
                                ? <motion.circle r={14} fill="none" stroke={col} strokeWidth={2.5} animate={{ opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 1.3, repeat: Infinity }} />
                                : <circle r={14} fill={hexToRgba(col, 0.2)} stroke={col} strokeWidth={3} />}
                            <circle r={6} fill={col} />
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}
const Q_LETTER: Record<QK, string> = { a: 'A', d: 'B', c: 'C', b: 'D', a1: 'A₁', d1: 'B₁', c1: 'C₁', b1: 'D₁' }
// Дуга угла между наклонной и её тенью: лежит в вертикальной плоскости, в нижнем конце наклонной.
const QVArc = ({ foot, top, label, to, flat }: { foot: QK; top: QK; label: string; to?: QK; flat?: [number, number, number] }) => {
    const o = QV[foot], w = fdir(foot, top)
    const sh = to ?? under(top)
    if (sh === foot) return <QRight o={o} u={flat ?? [o[0] === 0 ? 1 : -1, 0, 0]} w={w} size={0.22} color={GGEGE_PALETTE.orange.button} />
    const { full, at } = arc3(o, fdir(foot, sh), w)
    const d = qPathStr(Array.from({ length: 15 }, (_, i) => at((full * i) / 14, 0.34)))
    const lab = QP(at(full / 2, 0.52))
    return (
        <g>
            <motion.path d={d} fill="none" stroke={GGEGE_PALETTE.orange.button} strokeWidth={4} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
            <HaloText x={lab.x + 6} y={lab.y - 8} text={label} size={22} color={GGEGE_PALETTE.orange.button} delay={0.4} plain />
        </g>
    )
}
const NEU_LINE = '#9AA7B0'
// прямая на полу — оранжевая: на песочном полу видна сразу и не путается с фиолетовой наклонной
const LINE_BRIGHT = '#FF9F2E'
const HL_CORNER = '#F2C35B'

// направления на полу (единичные) из точки o к точке p
export const fdir = (o: QK | W3, p: QK | W3) => v3norm(v3sub(typeof p === 'string' ? QV[p] : p, typeof o === 'string' ? QV[o] : o))
// угол тени с линией в нижнем конце: смотрим от него назад, к углу под верхним концом
const markAtFoot = (ar: CubeArrow, lineTo: QK, deg: number): FloorMark => ({ o: QV[ar.foot], u: fdir(ar.foot, under(ar.top)), w: fdir(ar.foot, lineTo), deg })
const arrowMarkAt = (ar: CubeArrow, lineTo: QK) => ({ o: QV[ar.foot], u: fdir(ar.foot, ar.top), w: fdir(ar.foot, lineTo) })

// ===== К1. Одна сцена: куб рисуется → пол → наклонная → линия → вопрос → пунктир и тень → прямые углы =====
const K2_ARROW: CubeArrow = { foot: 'd', top: 'a1' }
const CubeDemoScene = ({ onSettled }: SceneProps) => {
    // 1 куб рисуется · 2 пол + «Пол — наша плоскость» · 3 наклонная · 4 текст · 5 линия · 6 вопрос · 7 кнопка ·
    // 8 пунктир · 9 тень · 10 «тень и линия ⟂» + белый угол · 11 «значит, и наклонная» + фиолетовый угол
    const [st, setSt] = useState(0)
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    const go = (n: number, ms = 0) => later(() => setSt((s) => Math.max(s, n)), ms)
    useEffect(() => { go(1, 200); go(2, 200 + 12 * 90 + 700); return () => timers.current.forEach(clearTimeout) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const startShadow = () => { setSt(8); go(9, 1300); go(10, 2700) }
    return (
        <SceneBox>
            {st >= 1 && (
                <CubeTtp drawIn floor={st >= 2} arrow={st >= 3 ? K2_ARROW : null} line={st >= 5 ? { a: 'd', b: 'c' } : null} perp={st >= 8} shadow={st >= 9}
                    floorMark={st >= 10 ? markAtFoot(K2_ARROW, 'c', 90) : null} arrowMark={st >= 11 ? arrowMarkAt(K2_ARROW, 'c') : null} />
            )}
            {st >= 2 && (
                <Blk dim={st >= 7} soft={st < 8}>
                    <TypedLineWithParts parts={[{ sticker: 'Пол', color: PLANE_MARK }, { text: ' — наша плоскость' }]} onSettled={() => go(3, 700)} />
                </Blk>
            )}
            {st >= 3 && (
                <Blk dim={st >= 7} soft={st < 8}>
                    <TypedLineWithParts parts={[{ text: 'Из угла пола идёт ' }, { sticker: 'наклонная', color: A_COLOR }]} onSettled={() => go(5, 700)} />
                </Blk>
            )}
            {st >= 5 && (
                <Blk dim={st >= 7} soft={st < 8}>
                    <TypedLineWithParts parts={[{ text: 'По ребру пола идёт ' }, { sticker: 'линия', color: LINE_BRIGHT }]} onSettled={() => go(6, 900)} />
                </Blk>
            )}
            {st >= 6 && (
                <Blk dim={st >= 8}>
                    <TypedLineWithParts parts={[{ text: 'Они ' }, { key: 'перпендикулярны' }, { text: '?' }]} onSettled={() => go(7, 700)} />
                </Blk>
            )}
            {st === 7 && <AckBtn label="Смотрим на тень" onClick={startShadow} />}
            {st >= 10 && (
                <TypedLineWithParts parts={[{ sticker: 'Тень', ...SHD }, { text: ' и ' }, { sticker: 'линия', color: LINE_BRIGHT }, { text: ' перпендикулярны' }]} onSettled={() => go(11, 1000)} />
            )}
            {st >= 11 && (
                <>
                    <TypedLineWithParts parts={[{ text: 'значит, и ' }, { sticker: 'наклонная', color: A_COLOR }, { text: ' тоже' }]} onSettled={() => later(() => onSettled?.('Тень снова решает'), 800)} />
                    <LocalAnswerConfetti />
                </>
            )}
        </SceneBox>
    )
}

// ===== К3. «Куда падает тень?» — тап по углу пола под верхним концом =====
const SHADOW_ROUNDS: CubeArrow[] = [{ foot: 'c', top: 'a1' }, { foot: 'a', top: 'c1' }, { foot: 'b', top: 'd1' }]
type ShadowRound = CubeArrow & { plane?: Plane }
const makeShadowScene = (rounds: ShadowRound[], summary: LinePart[], nextLabel: string) => function ShadowScene({ onSettled }: SceneProps) {
    const [round, setRound] = useState(0)
    const [typed, setTyped] = useState(false)
    const [bad, setBad] = useState<QK[]>([])
    const [solved, setSolved] = useState(false)
    const [shadowOn, setShadowOn] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const registerCombo = useWalkthroughCombo()
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    const ar = rounds[round]
    const target = ar.plane ? projK(ar.top, ar.plane) : under(ar.top)
    const face = ar.plane ? PLANES[ar.plane].face : Q_FLOOR
    const tap = (k: QK) => {
        if (solved || !typed) return
        if (k === target) {
            registerCombo(bad.length === 0)
            setSolved(true); setWrong(null)
            later(() => setShadowOn(true), 900)
            later(() => {
                if (round + 1 >= rounds.length) { setDone(true); return }
                setRound((r) => r + 1); setBad([]); setSolved(false); setShadowOn(false)
            }, 3000)
        } else {
            registerCombo(false)
            playSound(WRONG_ANSWER_SOUND)
            setBad((b) => [...b, k])
            setWrong(pickWrongTryPhrase())
        }
    }
    // нижний конец — не кандидат: там наклонная уже в полу
    const corners: QCorner[] = face.filter((k) => k !== ar.foot).map((k) => ({ k, state: solved && k === target ? 'ok' : bad.includes(k) ? 'bad' : 'idle' }))
    return (
        <SceneBox>
            <TrialDifficulty n={round + 1} total={rounds.length} show={!!(typed && !done)} layout="overlay" figure={<CubeTtp key={`s-${round}`} plane={ar.plane} arrow={ar} topGlow={typed && !solved && !done} perp={solved} shadow={shadowOn} corners={typed && !done ? corners : []} onCorner={tap} />}><TrialCounter n={round + 1} total={rounds.length} note={ar.plane ? PLANES[ar.plane].name : null} /></TrialDifficulty>
            <Blk dim={done}>
                <TypedLineWithParts parts={[{ key: 'Куда падает' }, { text: ' ' }, { sticker: 'тень', ...SHD }, { text: ' от ' }, { sticker: 'верхнего конца', color: A_COLOR }, { text: ' наклонной?' }]} onSettled={() => later(() => setTyped(true), 400)} />
            </Blk>
            {wrong && !solved && <div className="flex w-full items-center justify-center rounded-xl bg-[#DC605B22] px-4 py-2 font-bold text-[#DC605B]">{wrong}</div>}
            {solved && !done && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center font-extrabold" style={{ color: CORRECT_COLOR }}>
                    {ar.plane ? 'Перпендикулярно на эту стенку' : 'Ровно под верхним концом'}
                </motion.div>
            )}
            {done && (
                <TypedLineWithParts parts={summary} onSettled={() => onSettled?.(nextLabel)} />
            )}
        </SceneBox>
    )
}
const CubeShadowScene = makeShadowScene(SHADOW_ROUNDS, [{ sticker: 'Тень', ...SHD }, { text: ' идёт от угла под верхним концом к нижнему' }], 'Тень найду всегда')
const WALL_SHADOWS: ShadowRound[] = [
    { plane: 'right', foot: 'd', top: 'a1' },
    { plane: 'ceil', foot: 'a1', top: 'c' },
    { plane: 'back', foot: 'c', top: 'd1' },
    { plane: 'left', foot: 'a', top: 'c1' },
]
const WallShadowScene = makeShadowScene(WALL_SHADOWS, [{ text: 'Любая стенка может быть плоскостью, и ' }, { sticker: 'тень', ...SHD }, { text: ' ляжет на неё' }], 'Тень на стене — тоже тень')

// ===== К4. «⟂ или нет?» — наклонная, её тень и линия по ребру пола =====
// plane — грань вместо пола; from/at — линия не через нижний конец наклонной (угол меряем в точке at)
type CubeRound = { ar: CubeArrow; lineTo: QK; deg: number; plane?: Plane; from?: QK; at?: [number, number, number] }
const roundMark = (r: CubeRound): FloorMark => {
    const o: W3 = r.at ?? QV[r.ar.foot]
    const sh = r.plane ? projK(r.ar.top, r.plane) : under(r.ar.top)
    // если угол в центре грани, а тень в нём не начинается, смотрим на конец тени, не совпадающий с точкой
    return { o, u: fdir(o, sh), w: fdir(o, r.lineTo), deg: r.deg }
}
const CUBE_OPTS = [{ id: 'yes', label: 'Да' }, { id: 'no', label: 'Нет' }]
const CUBE_ROUNDS: CubeRound[] = [
    { ar: { foot: 'a', top: 'b1' }, lineTo: 'd', deg: 90 },
    { ar: { foot: 'c', top: 'a1' }, lineTo: 'd', deg: 45 },
    { ar: { foot: 'd', top: 'c1' }, lineTo: 'a', deg: 90 },
    { ar: { foot: 'a', top: 'c1' }, lineTo: 'd', deg: 45 },
]
const makeRoundsScene = (rounds: CubeRound[], summary: LinePart[], nextLabel: string) => function RoundsOnCube({ onSettled }: SceneProps) {
    const [typed, setTyped] = useState(false)
    const [round, setRound] = useState(0)
    const [phase, setPhase] = useState(0) // 0 наклонная и линия · 1 тень · 2 угол · 3 варианты
    const [order, setOrder] = useState([0, 1])
    const [wrongTried, setWrongTried] = useState<string[]>([])
    const [solved, setSolved] = useState(false)
    const [wrong, setWrong] = useState<string | null>(null)
    const [done, setDone] = useState(false)
    const registerCombo = useWalkthroughCombo()
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    useEffect(() => () => timers.current.forEach(clearTimeout), [])
    const r = rounds[round]
    const isPerp = r.deg === 90
    useEffect(() => {
        if (!typed) return
        setPhase(0)
        later(() => setPhase(1), 1400)
        later(() => setPhase(2), 3500)
        later(() => {
            const correctIdx = isPerp ? 0 : 1
            if (round === 0) { if (Math.random() < 0.5) setOrder([1, 0]) }
            else {
                setOrder((o) => {
                    const prevIdx = rounds[round - 1].deg === 90 ? 0 : 1
                    const want = 1 - o.indexOf(prevIdx)
                    return want === 0 ? [correctIdx, 1 - correctIdx] : [1 - correctIdx, correctIdx]
                })
            }
            setPhase(3)
        }, 5100)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [round, typed])
    const pick = (id: string) => {
        if (solved || wrongTried.includes(id)) return
        if ((id === 'yes') === isPerp) {
            registerCombo(wrongTried.length === 0)
            setSolved(true); setWrong(null)
            later(() => {
                if (round + 1 >= rounds.length) { setDone(true); return }
                setSolved(false); setWrongTried([]); setRound((x) => x + 1)
            }, 2600)
        } else {
            registerCombo(false)
            playSound(WRONG_ANSWER_SOUND)
            setWrongTried((w) => [...w, id])
            setWrong(pickWrongTryPhrase())
        }
    }
    return (
        <SceneBox>
            <TrialDifficulty n={round + 1} total={rounds.length} show={!!(typed && !done)} layout="overlay" figure={<CubeTtp key={`r-${round}`} arrow={typed ? r.ar : null} plane={r.plane} line={typed ? { a: r.from ?? r.ar.foot, b: r.lineTo } : null} perp={phase >= 1} shadow={phase >= 1}
                floorMark={phase >= 2 ? roundMark(r) : null} arrowMark={solved && isPerp && !r.at ? arrowMarkAt(r.ar, r.lineTo) : null} />}><TrialCounter n={round + 1} total={rounds.length} note={r.plane ? PLANES[r.plane].name : null} /></TrialDifficulty>
            <Blk dim={done}>
                <TypedLineWithParts parts={[{ sticker: 'Наклонная', color: A_COLOR }, { text: ' и ' }, { sticker: 'линия', color: LINE_BRIGHT }, { text: ' ' }, { key: 'перпендикулярны' }, { text: '?' }]} onSettled={() => later(() => setTyped(true), 300)} />
            </Blk>
            {phase === 3 && !done && (
                <div key={`o-${round}`} className="drop-in-options grid w-full grid-cols-2 gap-3">
                    {order.map((k) => {
                        const o = CUBE_OPTS[k]
                        const right = (o.id === 'yes') === isPerp
                        const state = solved && right ? 'correct' : wrongTried.includes(o.id) ? 'wrong' : 'idle'
                        return <QuizAnswerButton key={o.id} state={state} disabled={solved || wrongTried.includes(o.id)} onClick={() => pick(o.id)}>{o.label}</QuizAnswerButton>
                    })}
                </div>
            )}
            {wrong && !solved && !done && <div className="flex w-full items-center justify-center rounded-xl bg-[#DC605B22] px-4 py-2 font-bold text-[#DC605B]">{wrong}</div>}
            {solved && !done && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center font-extrabold" style={{ color: CORRECT_COLOR }}>
                    {isPerp ? 'У тени 90°, значит да' : `У тени ${r.deg}°, значит нет`}
                </motion.div>
            )}
            {done && (
                <>
                    <LocalAnswerConfetti />
                    <TypedLineWithParts parts={summary} onSettled={() => onSettled?.(nextLabel)} />
                </>
            )}
        </SceneBox>
    )
}

const CubeRoundsScene = makeRoundsScene(CUBE_ROUNDS, [{ text: 'Ребро и ребро пола — 90°, диагональ и ребро — 45°' }], 'Куб меня не обманет')
// ТТП на стенках и потолке (урок 497)
const WALL_ROUNDS_A: CubeRound[] = [
    { plane: 'right', ar: { foot: 'd', top: 'a1' }, lineTo: 'c', deg: 90 },
    { plane: 'back', ar: { foot: 'c', top: 'd1' }, lineTo: 'b1', deg: 45 },
    { plane: 'ceil', ar: { foot: 'a1', top: 'c' }, lineTo: 'd1', deg: 45 },
    { plane: 'left', ar: { foot: 'a', top: 'c1' }, from: 'a1', lineTo: 'b', at: [0, 0.5, 0.5], deg: 90 },
]
const WallTtpScene = makeRoundsScene(WALL_ROUNDS_A, [{ text: 'ТТП работает на любой стенке: смотрим на ' }, { sticker: 'тень', ...SHD }], 'Стены тоже мои')
// другие наклонные — для урока «ТТП в кубе» (532)
const WALL_ROUNDS_B: CubeRound[] = [
    { plane: 'front', ar: { foot: 'a', top: 'b1' }, lineTo: 'd', deg: 90 },
    { plane: 'ceil', ar: { foot: 'a1', top: 'c' }, from: 'd1', lineTo: 'b1', at: [0.5, 0.5, 1], deg: 90 },
    { plane: 'right', ar: { foot: 'c', top: 'b1' }, lineTo: 'd1', deg: 45 },
]
const WallTtpSceneB = makeRoundsScene(WALL_ROUNDS_B, [{ text: 'Потолок, стены, пол — правило ' }, { bold: 'одно' }], 'Одно правило на весь куб')

// ===== К5. «Выбери линию» — наклонная по диагонали куба; какая линия пола ей ⟂? Верная — диагональ пола (не касается наклонной) =====
const PICK_ARROW: CubeArrow = { foot: 'c', top: 'a1' }
const PICK_CANDS: { id: string; a: QK; b: QK; ok: boolean }[] = [
    { id: 'cd', a: 'c', b: 'd', ok: false },
    { id: 'bd', a: 'b', b: 'd', ok: true },
    { id: 'cb', a: 'c', b: 'b', ok: false },
]
const CubePickScene = ({ onSettled }: SceneProps) => {
    const [st, setSt] = useState(0) // 0 наклонная · 1 тень · 2 вопрос · 3 выбор · 4 верно · 5 вывод
    const [bad, setBad] = useState<string[]>([])
    const [wrong, setWrong] = useState<string | null>(null)
    const registerCombo = useWalkthroughCombo()
    const timers = useRef<ReturnType<typeof setTimeout>[]>([])
    const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
    const go = (n: number, ms = 0) => later(() => setSt((s) => Math.max(s, n)), ms)
    useEffect(() => { go(1, 1300); go(2, 3600); return () => timers.current.forEach(clearTimeout) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (id: string) => {
        if (st !== 3) return
        const c = PICK_CANDS.find((x) => x.id === id)!
        if (c.ok) {
            registerCombo(bad.length === 0)
            setWrong(null); setSt(4); go(5, 1800)
        } else {
            registerCombo(false)
            playSound(WRONG_ANSWER_SOUND)
            setBad((b) => [...b, id])
            setWrong(pickWrongTryPhrase())
        }
    }
    const center: W3 = [0.5, 0.5, 0]
    const cands: QCand[] = PICK_CANDS.map((c) => ({ id: c.id, a: c.a, b: c.b, state: st >= 4 && c.ok ? 'ok' : bad.includes(c.id) ? 'bad' : 'idle' }))
    return (
        <SceneBox>
            <CubeTtp arrow={PICK_ARROW} perp={st >= 1} shadow={st >= 1} cands={st >= 3 ? cands : []} onCand={st === 3 ? tap : undefined}
                floorMark={st >= 4 ? { o: center, u: fdir(center, 'c'), w: fdir(center, 'd'), deg: 90 } : null} />
            {st >= 2 && (
                <Blk dim={st >= 5}>
                    <TypedLineWithParts parts={[{ text: 'Найди ' }, { sticker: 'линию', color: LINE_BRIGHT }, { text: ', перпендикулярную ' }, { sticker: 'наклонной', color: A_COLOR }]} onSettled={() => go(3, 500)} />
                </Blk>
            )}
            {wrong && st === 3 && <div className="flex w-full items-center justify-center rounded-xl bg-[#DC605B22] px-4 py-2 font-bold text-[#DC605B]">{wrong}</div>}
            {st >= 4 && <LocalAnswerConfetti />}
            {st >= 5 && (
                <TypedLineWithParts
                    parts={[{ text: 'Диагонали пола перпендикулярны, а ' }, { sticker: 'линия', color: LINE_BRIGHT }, { text: ' может и не касаться ' }, { sticker: 'наклонной', color: A_COLOR }]}
                    onSettled={() => onSettled?.('Диагонали — перпендикулярны')}
                />
            )}
        </SceneBox>
    )
}

const CUBE_SCENES = [CubeDemoScene, CubeShadowScene, CubeRoundsScene, CubePickScene, WallShadowScene, WallTtpSceneB]

const CUBE_QUIZ: ConceptQuizItem[] = [
    {
        renderPrompt: () => <><Sticker value="Наклонная" color={A_COLOR} /> и <Sticker value="линия" color={LINE_BRIGHT} /> перпендикулярны?</>,
        renderFigure: () => <CubeTtp arrow={{ foot: 'd', top: 'b1' }} perp shadow line={{ a: 'd', b: 'c' }} still />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 1,
        feedback: 'Тень идёт по диагонали пола: с линией 45°. Значит, нет.',
    },
    {
        renderPrompt: () => <>Где начинается <Sticker value="тень" {...SHD} /> наклонной?</>,
        renderFigure: () => <CubeTtp arrow={{ foot: 'a', top: 'c1' }} still />,
        renderOptions: () => ['В углу под верхним концом', 'На потолке', 'В нижнем конце'],
        correct: 0,
        feedback: 'Из верхнего конца опускаем пунктир строго вниз, по ребру куба.',
    },
    {
        renderPrompt: () => <><Sticker value="Наклонная" color={A_COLOR} /> и <Sticker value="линия" color={LINE_BRIGHT} /> перпендикулярны?</>,
        renderFigure: () => <CubeTtp arrow={{ foot: 'd', top: 'b1' }} perp shadow line={{ a: 'a', b: 'c' }} still />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 0,
        feedback: 'Тень лежит на диагонали пола, а диагонали перпендикулярны. Значит, да.',
    },
    {
        renderPrompt: () => <>В комнате темно, тени не видно. Что делаем?</>,
        renderOptions: () => ['Пунктир вниз', 'Открываем окно', 'Зовём электрика', 'Ищем фонарик'],
        correct: 0,
        feedback: 'Опускаем пунктир из верхнего конца на пол — вот и тень.',
    },
    {
        renderPrompt: () => <><Sticker value="Наклонная" color={A_COLOR} /> и <Sticker value="линия" color={LINE_BRIGHT} /> перпендикулярны?</>,
        renderFigure: () => <CubeTtp arrow={{ foot: 'a', top: 'b1' }} perp shadow line={{ a: 'a', b: 'd' }} still />,
        renderOptions: () => ['Да', 'Нет'],
        correct: 0,
        feedback: 'Тень лежит на левом ребре пола, а оно перпендикулярно переднему.',
    },
    {
        renderPrompt: () => <>Куда на правой стенке падает <Sticker value="тень" {...SHD} /> верхнего конца?</>,
        renderFigure: () => <CubeTtp plane="right" arrow={{ foot: 'c', top: 'a1' }} still />,
        renderOptions: () => ['Прямо напротив него', 'Вниз, на пол', 'В нижний конец'],
        correct: 0,
        feedback: 'Из верхнего конца идём к стенке под прямым углом.',
    },
    {
        renderPrompt: () => <>Кто ты в этом кубе?</>,
        renderOptions: () => ['Главная диагональ', 'Ребро жёсткости', 'Вершина, и не одна', 'Тот, кто видит все 90°'],
        correct: 0,
        allCorrect: true,
        feedback: 'Тень, ребро, диагональ — всё под контролем.',
    },
]


export const TypeTtpWalk = ({ question, onAnswer, onComplete }: Props) => {
    // урок «ТТП в кубе» — те же стрела/тень/линия в кубе-комнате
    const cube = question.question.startsWith('ТТП куб')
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
                <ConceptPhase onDone={() => setPhase('quiz')} scenes={cube ? CUBE_SCENES : CONCEPT_SCENES} />
            </PickCtx.Provider>
        )
    }
    return <ConceptQuizPhase onDone={handleFinish} items={cube ? CUBE_QUIZ : CONCEPT_QUIZ} />
}

// Превью для /test-ttp-practice (без входа в аккаунт): практика урока 497 и урок «ТТП в кубе».
export type TtpPreviewPart = 'scenes' | 'quiz' | 'all' | 'static' | 'cube' | 'cube-quiz' | 'cube-static' | 'walls'
export const TtpPracticePreview = ({ part }: { part: TtpPreviewPart }) => {
    const [quiz, setQuiz] = useState(part === 'quiz' || part === 'cube-quiz')
    const isCube = part.startsWith('cube')
    if (part === 'static') return <div className="flex flex-col gap-4">{ROUNDS.map((a, i) => <ArenaFig key={i} arrows={[a]} shadows={1} marks={[a.th === 90]} still sun={i === 0} />)}</div>
    if (part === 'cube-static') return (
        <div className="flex flex-col gap-4">
            <CubeTtp arrow={K2_ARROW} line={{ a: 'd', b: 'c' }} perp shadow floorMark={markAtFoot(K2_ARROW, 'c', 90)} arrowMark={arrowMarkAt(K2_ARROW, 'c')} still />
            {CUBE_ROUNDS.map((r, i) => <CubeTtp key={i} arrow={r.ar} perp shadow line={{ a: r.ar.foot, b: r.lineTo }} floorMark={markAtFoot(r.ar, r.lineTo, r.deg)} arrowMark={r.deg === 90 ? arrowMarkAt(r.ar, r.lineTo) : null} still />)}
            <CubeTtp arrow={PICK_ARROW} perp shadow cands={PICK_CANDS.map((c) => ({ id: c.id, a: c.a, b: c.b, state: c.ok ? 'ok' : 'idle' }))} floorMark={{ o: [0.5, 0.5, 0], u: fdir([0.5, 0.5, 0], 'c'), w: fdir([0.5, 0.5, 0], 'd'), deg: 90 }} still />
            {SHADOW_ROUNDS.map((ar, i) => <CubeTtp key={`sh-${i}`} arrow={ar} topGlow corners={Q_FLOOR.filter((k) => k !== ar.foot).map((k) => ({ k, state: 'idle' }))} still />)}
        </div>
    )
    if (part === 'walls') return <ConceptPhase onDone={() => {}} scenes={[WallTtpScene, WallShadowScene, WallTtpSceneB]} />
    if (quiz) return <ConceptQuizPhase items={isCube ? CUBE_QUIZ : CONCEPT_QUIZ} onDone={() => setQuiz(false)} />
    return <ConceptPhase onDone={() => setQuiz(true)} scenes={isCube ? CUBE_SCENES : part === 'all' ? CONCEPT_SCENES : [RotateScene, RoundsScene]} />
}
