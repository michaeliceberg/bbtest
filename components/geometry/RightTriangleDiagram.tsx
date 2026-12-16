// components/geometry/RightTriangleDiagram.tsx
//
// Анимированный прямоугольный треугольник для интерактивного разбора
// "что такое синус" (тренажёр "Геометрия: Синус, косинус, тангенс") —
// тот же принцип, что и TrapezoidDiagram.tsx (параметризуемый React-
// компонент, реагирует на явные пропы, не статичный SVG-файл), просто
// для другой фигуры и другого урока.
//
// Треугольник хранится в вершинах R (прямой угол) / P / Q (два острых
// угла) — координаты вычисляются из фиксированной "локальной" формы
// поворотом вокруг центроида на rotationDeg (+ опциональное зеркальное
// отражение mirror) — та же идея, что и ZOOM_SCALE/ZOOM_TX/ZOOM_TY в
// TrapezoidDiagram, только тут поворот произвольный, а не один фиксированный
// зум. Т.к. поворот вокруг центроида не меняет расстояние вершина-центроид,
// достаточно один раз посчитать макс. радиус и взять viewBox с запасом —
// треугольник гарантированно не выходит за канвас ни при каком повороте.
//
// Длинные текстовые подписи ("гипотенуза", "противолежащий катет") —
// ТОЛЬКО в обучающих (не повёрнутых, rotationDeg=0) кадрах: подпись
// вдоль произвольно повёрнутой стороны на длинном русском слове рисковала
// бы уехать за край канваса или оказаться нечитаемой "вверх ногами".
// В тренировочных (повёрнутых) кадрах подписывается только короткая "α"
// рядом со своей вершиной — тот же принцип устойчивости к повороту, что
// уже показал себя надёжным для однобуквенных подписей "43"/"73" в
// TrapezoidDiagram.

import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const BG = '#161F23'
const EDGE = '#F2F7FB'
// Цвета сторон/углов — из «Палитры ggege» (см. CLAUDE.md), по прямой
// просьбе пользователя использовать те же 6 цветов, что и у кнопок
// уроков на /learn, а не изобретать новые hex для каждой диаграммы.
// Прямой угол — оранжевый: под тёплую палитру, не занят другими
// смыслами в этой диаграмме (фиолетовый=гипотенуза, зелёный=катет,
// синий=угол α).
// (2026-10: по просьбе пользователя — обычный белый, как и стороны, не оранжевый.)
const RIGHT_ANGLE_COLOR = EDGE
// Угол α — ключевой элемент урока, должен бросаться в глаза на тёмном
// фоне — синий из палитры, не занят другими смыслами здесь.
const ALPHA_COLOR = GGEGE_PALETTE.blue.button
export const HYPOTENUSE_COLOR = GGEGE_PALETTE.purple.button // тот же фиолетовый, что HYPOTENUSE_COLOR в TrapezoidDiagram
// Раньше золотой/мигающий — пользователь попросил убрать этот эффект и
// вернуть "противолежащий катет" в тот же формат, что и обычный зелёный
// "катет" (см. LEG_COLOR ниже) — больше нигде не используется, оставлен
// экспортированным на случай будущей потребности в отдельном акценте.
export const OPPOSITE_LEG_COLOR = '#FBBF24'
// Зелёный — общая подпись "катет" на ОБЕИХ сторонах-катетах, а ТЕПЕРЬ и
// подпись "противолежащий катет" (та же самая сторона, просто текст
// сменился) — по прямой просьбе пользователя убрать особый золотой
// мигающий акцент и оставить единый зелёный формат. Экспортируется —
// TypeSinWalk красит тем же цветом текст соответствующей фразы.
export const LEG_COLOR = GGEGE_PALETTE.green.button
// "Прилежащий катет" — по прямой просьбе пользователя СВОЙ, контрастный
// цвет (не зелёный, как обычный "катет"/"противолежащий катет", и не
// фиолетовый, как гипотенуза — иначе прилежащий катет визуально сливался
// бы с уже занятыми ролями). Малиновый — единственный ещё не занятый в
// этой диаграмме цвет палитры ggege (бирюзовый слишком близок по тону к
// зелёному, остальные четыре уже заняты: оранжевый=угол R, синий=α,
// фиолетовый=гипотенуза, зелёный=катет/противолежащий катет), поэтому
// даёт наибольший контраст против уже занятых цветов.
export const ADJACENT_LEG_COLOR = GGEGE_PALETTE.raspberry.button
// CORRECT_COLOR/WRONG_COLOR — НЕ из палитры ggege намеренно: это тот же
// зелёный/красный, что используется ВЕЗДЕ в тренажёре для верно/неверно
// (отдельная, устоявшаяся семантическая система, см. CLAUDE.md «Палитра
// ggege — что НЕ входит в палитру») — трогать её здесь означало бы
// расходиться с остальным приложением.
const CORRECT_COLOR = '#A1D151'
const WRONG_COLOR = '#DC605B'
const TEXT = '#F2F7FB'

// Локальная (неповёрнутая) форма — разные длины катетов, чтобы стороны
// визуально не путались друг с другом при взгляде на треугольник.
const LEG_RP = 150 // R→P (горизонтальный катет в локальной системе)
const LEG_RQ = 108 // R→Q (вертикальный катет в локальной системе)
const CANVAS = 420
const CENTER = { x: CANVAS / 2, y: CANVAS / 2 }

type Pt = { x: number; y: number }

const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y })
const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y })
const scale = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k })
const norm = (a: Pt): Pt => {
    const len = Math.sqrt(a.x * a.x + a.y * a.y) || 1
    return { x: a.x / len, y: a.y / len }
}

export type AlphaVertex = 'P' | 'Q'
export type SideId = 'legRP' | 'legRQ' | 'hyp'

// Противолежащий (искомый в этом уроке) катет — сторона, которая НЕ
// касается вершины альфа: для угла при P это R-Q, для угла при Q — R-P.
export const oppositeLegOf = (alphaVertex: AlphaVertex): SideId => (alphaVertex === 'P' ? 'legRQ' : 'legRP')
export const adjacentLegOf = (alphaVertex: AlphaVertex): SideId => (alphaVertex === 'P' ? 'legRP' : 'legRQ')

export const computeTriangle = (rotationDeg: number, mirror: boolean) => {
    const rad = (rotationDeg * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    const mx = mirror ? -1 : 1

    const localR: Pt = { x: 0, y: 0 }
    const localP: Pt = { x: LEG_RP * mx, y: 0 }
    const localQ: Pt = { x: 0, y: -LEG_RQ }
    const centroid: Pt = { x: (localR.x + localP.x + localQ.x) / 3, y: (localR.y + localP.y + localQ.y) / 3 }

    const place = (pt: Pt): Pt => {
        const d = sub(pt, centroid)
        return { x: CENTER.x + d.x * cos - d.y * sin, y: CENTER.y + d.x * sin + d.y * cos }
    }

    return { R: place(localR), P: place(localP), Q: place(localQ) }
}

const numberBounce = {
    initial: { opacity: 0, scale: 4 },
    animate: { opacity: 1, scale: 1 },
    transition: { type: 'spring' as const, duration: 0.7, bounce: 0.55 },
}

// Угол (в градусах) для transform="rotate(...)", разворачивающий текст
// ВДОЛЬ отрезка a→b — без стрелки, само расположение+поворот+цвет уже
// однозначно говорят, к какой стороне относится подпись (по прямой
// просьбе пользователя убрать стрелки). Считается через atan2(dy,dx) —
// та же формула, что и сама SVG rotate() использует внутри, поэтому
// rotate(angleAlongLine(a,b)) гарантированно разворачивает базовую линию
// текста ТОЧНО по вектору a→b, независимо от ориентации канваса.
// Нормализация в (-90°, 90°] выбирает из двух коллинеарных направлений
// (a→b и b→a отличаются на 180°) то, где глифы не переворачиваются вверх
// ногами — а строгие сравнения (< / >, не ≤ / ≥) сохраняют РОВНО ±90°
// без перевороту на границе, что для вертикального катета R→Q даёт
// именно -90° (поворот против часовой стрелки, как и попросил пользователь).
const angleAlongLine = (a: Pt, b: Pt): number => {
    const dx = b.x - a.x
    const dy = b.y - a.y
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI
    if (deg > 90) deg -= 180
    else if (deg < -90) deg += 180
    return deg
}

// Границы ПОВЁРНУТОГО прямоугольника текста (та же rotate(...), что и у
// SideLabel) вокруг labelPt — нужны для "компактного" viewBox (compact),
// чтобы обрезать канваc НЕ ПРОСТО по точкам-якорям подписей, а с учётом
// реального места, которое сам текст займёт после поворота (у длинных
// повёрнутых на ±90° подписей вроде "противолежащий" это заметно больше,
// чем просто пара пикселей вокруг точки). `w`/`h` — грубая, заведомо
// щедрая оценка размера НЕповёрнутого текста (не точная метрика шрифта —
// небольшой запас тут безопаснее точности).
const rotatedTextBounds = (labelPt: Pt, rotationDeg: number, w: number, h: number) => {
    const rad = (rotationDeg * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    const corners: Pt[] = [
        { x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 },
        { x: w / 2, y: h / 2 }, { x: -w / 2, y: h / 2 },
    ].map((c) => ({ x: labelPt.x + c.x * cos - c.y * sin, y: labelPt.y + c.x * sin + c.y * cos }))
    return {
        minX: Math.min(...corners.map((c) => c.x)), maxX: Math.max(...corners.map((c) => c.x)),
        minY: Math.min(...corners.map((c) => c.y)), maxY: Math.max(...corners.map((c) => c.y)),
    }
}
// Щедрая оценка ширины/высоты текста для rotatedTextBounds — 0.66em на
// символ (жирный Nunito кириллицей шире латиницы) + запас по высоте.
// Буква «альфа» своей линией: у шрифтов без греческих букв она выходила кривой. Тёмная кайма под цветом.
const ALPHA_PATH = 'M 11 -9 C 6 1, 1 9, -5 9 C -9 9, -11 5, -11 0 C -11 -5, -9 -9, -5 -9 C 1 -9, 6 -1, 11 9'
const AngleLetter = ({ x, y, color, text }: { x: number; y: number; color: string; text: string }) => text === 'α' ? (
    <g transform={`translate(${x} ${y}) scale(0.78)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={ALPHA_PATH} stroke="#10181C" strokeWidth={8} />
        <path d={ALPHA_PATH} stroke={color} strokeWidth={3.8} />
    </g>
) : (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-nunito), sans-serif"
        fontSize={20} fontWeight={800} fill={color} stroke="#10181C" strokeWidth={4} paintOrder="stroke">{text}</text>
)

const textFootprint = (text: string, fontSize: number) => ({ w: text.length * fontSize * 0.66, h: fontSize * 1.3 })

// Подпись стороны, развёрнутая вдоль неё (гипотенуза/противолежащий
// катет) — сама позиция+поворот+цвет читаются как принадлежность к
// конкретной стороне, отдельная стрелка больше не нужна. `pulse` —
// золотая мигающая версия для "противолежащего катета" (ключевая фраза,
// привлекающая внимание, см. TypeSinWalk). `delay` (сек) — чтобы подпись
// появлялась ПОСЛЕ того, как линия стороны уже дорисовалась (см. "стандарт"
// подсветки стороны ниже), не одновременно с ней.
//
// ВАЖНО: поворот вынесен на ОТДЕЛЬНЫЙ статичный <g> вокруг motion.text, а
// не передан прямо motion.text'у через проп `transform` — framer-motion
// для анимируемых SVG-элементов сам вычисляет и перезаписывает атрибут
// `transform` из своих motion-values (тут — scale), и полностью
// ИГНОРИРУЕТ/затирает любой вручную заданный `transform`-проп на ТОМ ЖЕ
// узле, как только анимация реально начинает тикать (это не проявлялось
// при живой проверке в этом инструментарии ровно потому, что там
// requestAnimationFrame заморожен — см. класс артефактов, документированный
// в CLAUDE.md — а в браузере пользователя, где rAF тикает нормально, поворот
// стирался). Обёртка-<g> не анимируется framer'ом вообще, поэтому её
// transform гарантированно остаётся как задано.
// `lines` (вместо `text`) — по прямой просьбе пользователя для "противолежащий
// катет": слово не помещается вдоль катета одной строкой, рисуется ДВУМЯ
// (каждая своим <tspan> с явным y, а не dy — не полагаемся на то, что
// framer-motion корректно анимирует относительные смещения между tspan'ами
// одного motion.text, только на абсолютные x/y самого текста).
const SideLabel = ({
    a, b, labelPt, active, color, text, lines, fontSize = 17, pulse = false, delay = 0, instant = false, bounce = 0.45,
}: { bounce?: number;  a: Pt; b: Pt; labelPt: Pt; active: boolean; color: string; text?: string; lines?: string[]; fontSize?: number; pulse?: boolean; delay?: number; instant?: boolean }) => {
    const rotation = angleAlongLine(a, b)
    const lineHeight = fontSize * 1.2
    const rows = lines ?? [text ?? '']
    const firstY = labelPt.y - ((rows.length - 1) * lineHeight) / 2
    return (
        <g transform={`rotate(${rotation} ${labelPt.x} ${labelPt.y})`}>
            <motion.text
                x={labelPt.x} y={labelPt.y}
                textAnchor="middle" dominantBaseline="middle"
                fontFamily="var(--font-nunito), sans-serif"
                fontSize={fontSize}
                fontWeight={800}
                fill={color}
                initial={instant && active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
                animate={
                    !active
                        ? { opacity: 0, scale: 0.3 }
                        : pulse
                            ? { opacity: [1, 0.4, 1], scale: 1 }
                            : { opacity: 1, scale: 1 }
                }
                transition={
                    active && pulse
                        ? { opacity: { duration: 1.3, repeat: Infinity, ease: 'easeInOut', delay }, scale: { type: 'spring', duration: 0.6, bounce: 0.45, delay } }
                        : { type: 'spring', duration: bounce > 0.45 ? 0.9 : 0.6, bounce, delay: active ? delay : 0 }
                }
            >
                {rows.map((row, i) => (
                    <tspan key={i} x={labelPt.x} y={firstY + i * lineHeight} textAnchor="middle" dominantBaseline="middle">{row}</tspan>
                ))}
            </motion.text>
        </g>
    )
}

// "Куда наводит камеру" при монтировании этого конкретного снимка
// диаграммы — по прямой просьбе пользователя: пока рисуется прямой угол
// или угол α, всё поле зрения на мгновение приближается именно к этой
// вершине (эффект "смотри сюда"), сама фигура рисуется уже в приближении,
// затем камера отдаляется обратно. Задаётся ОДИН раз на конкретный
// снимок лога (см. TypeSinWalk — только шаги, где элемент появляется
// впервые, получают zoomFocus, остальные показывают уже устоявшийся вид
// сразу). 'alphaToOppositeLeg' — отдельный вариант: камера сначала
// приближается к α, ЗАТЕМ (не отдаляясь) панорамируется к противолежащему
// катету, держит кадр там, и только потом отдаляется — используется в
// момент, когда "катет" (уже подписанный зелёным на предыдущем шаге)
// переименовывается в "противолежащий катет" (золотой, см. legSwap-логику
// ниже).
export type ZoomFocus = 'rightAngle' | 'alpha' | 'alphaToOppositeLeg' | null

export type RightTriangleVisual = {
    rotationDeg?: number
    mirror?: boolean
    rightAngleMarkShown?: boolean
    // Общая подпись "катет" зелёным на ОБЕИХ сторонах-катетах сразу — до
    // того, как одна из них "переименовывается" в противолежащий катет
    // (см. oppositeLegHighlighted/легSwap-логику в JSX).
    legsLabelShown?: boolean
    hypotenuseHighlighted?: boolean
    hypotenuseLabelShown?: boolean
    alphaVertex?: AlphaVertex | null
    oppositeLegHighlighted?: boolean
    oppositeLegLabelShown?: boolean
    // Второй катет — тот, что КАСАЕТСЯ α ("прилежащий катет", по прямой
    // просьбе пользователя добавлено симметрично противолежащему катету
    // выше, см. adjacentLegOf) — та же пара highlighted/labelShown, тот
    // же "стандарт подсветки стороны" (толстая цветная линия поверх
    // базовой + 2-строчная подпись, тот же LEG_COLOR).
    adjacentLegHighlighted?: boolean
    adjacentLegLabelShown?: boolean
    zoomFocus?: ZoomFocus
    // Тренировочный режим — стороны кликабельны, подсвечиваются по итогу проверки.
    interactive?: boolean
    onSideClick?: (side: SideId) => void
    // Режим "пробуй, пока не угадаешь" (та же механика, что и у
    // log-разборов, см. type-logcombowalk.tsx) — стороны, уже нажатые
    // НЕВЕРНО в ТЕКУЩЕЙ попытке: красятся красным и перестают быть
    // кликабельны, остальные (включая правильную) остаются активными, пока
    // пользователь не найдёт верную. correctSide зеленеет только когда
    // checked=true (правильная сторона наконец найдена).
    wrongSides?: SideId[]
    correctSide?: SideId | null
    checked?: boolean
    // Компактный viewBox (обрезанный вокруг НЕПОВЁРНУТОГО треугольника,
    // без запаса под произвольное вращение) — по прямой просьбе
    // пользователя убрать огромный пустой отступ вокруг треугольника на
    // самой первой сцене SINWALK (просто "нарисован треугольник, без
    // подсветок/зумов", zoomFocus=null, rotationDeg=0, mirror=false).
    // ТОЛЬКО меняет "окно камеры" (viewBox) — все координаты/анимации
    // остаются в той же исходной системе 0..CANVAS, поэтому применять
    // это на сценах С zoomFocus или в ТРЕНИРОВОЧНЫХ (повёрнутых) кадрах
    // нельзя: увеличенный масштаб зума/произвольный поворот могут вывести
    // контент за пределы этого узкого окна и обрезать его — полный
    // CANVAS-запас там нужен по-прежнему.
    compact?: boolean
    // Задания: окно по самому треугольнику (в любом повороте), чтобы он занимал всё свободное место
    fill?: boolean
    // Числовые подписи сторон — для урока sin/cos (TypeSinCosDefWalk),
    // где стороны подписаны своими ДЛИНАМИ, а не ролями "катет"/
    // "гипотенуза" (та система, catetLabelShown/hypotenuseLabelShown и
    // т.п. выше, — из другого урока, SINWALK, и НЕ пересекается с этим
    // пропом: ученик здесь сам определяет роль стороны по её положению
    // относительно α, диаграмма не подсказывает её цветом/названием).
    // Работает при СВОБОДНОМ повороте (короткие 1-2-значные числа
    // стабильны под любым углом, в отличие от длинных слов — см. header
    // комментарий файла), подписи НЕ разворачиваются вдоль стороны (в
    // отличие от SideLabel) — короткие цифры читаются надёжнее прямо,
    // без поворота текста.
    sideNumberLabels?: Partial<Record<SideId, number>>
    // Подписи сторон "стикерами" (LEGFINDWALK): цепочка частей — цветная
    // часть рисуется боксовым стикером (рамка+полупрозрачная заливка, тот
    // же визуальный язык, что HTML-стикеры разборов), часть без цвета —
    // обычным текстом (например "·"). Горизонтально, снаружи стороны.
    sideStickerLabels?: Partial<Record<SideId, StickerPart[]>>
    // Стороны, у которых ряд стикеров повёрнут ВДОЛЬ стороны и уменьшен
    // (STICKER_ALONG_SCALE) — например "гипотенуза" вдоль наклонной стороны.
    sideStickerAlong?: SideId[]
    // Подпись угла вместо "α" (например "37°" в тренировке LEGFINDWALK).
    alphaText?: string
    // Стрелка от прямого угла к гипотенузе: рисуется ПЕРЕД гипотенузой.
    hypotenuseArrow?: boolean
    // «Фломастер» вокруг острых углов (P/Q), рисуется по появлению в списке.
    angleMarkers?: AlphaVertex[]
    angleMarkersHidden?: boolean
    // α задана (для расчёта окна), но пока не показана.
    alphaShown?: boolean
    // α «вылетает» из вершины к своему месту (bounce).
    alphaFlyFromVertex?: boolean
    // Прямой угол появляется очень крупным bounce (scale 6 → 1).
    rightAngleBigBounce?: boolean
    // Прямой угол, α, подсвеченная гипотенуза и подписи уже нарисованы — без анимации появления.
    instantBase?: boolean
    // Катеты (противолежащий/прилежащий) и их подписи, включённые с самого начала,
    // рисуются сразу, без анимации прорисовки.
    instantLegs?: boolean
    // Стороны, у которых стикеры подписей появляются сразу (без bounce).
    sideStickerInstant?: SideId[]
    // Зарезервировать в компактном окне место под стикеры, которые появятся позже.
    reserveStickerLabels?: Partial<Record<SideId, StickerPart[]>>
    // Зарезервировать в компактном окне место под прямой угол и подписи катетов.
    // Показ противолежащего катета без движения камеры: остальные стороны бледнеют (dimOthers),
    // от α к катету тянется стрелка (alphaArrow), а слово «катет» держится до подписи «противолежащий» (keepLegWord).
    dimOthers?: boolean
    alphaArrow?: boolean
    keepLegWord?: boolean
    // Эмоции прямо на чертеже — у той стороны, о которой речь:
    oppositeWave?: boolean // машущая ручка рядом с подписью противолежащего катета
    adjacentCat?: boolean // кот приходит и ложится на прилежащий катет рядом с α
    hypSleep?: boolean // гипотенуза не участвует: бледнеет и «спит»
    hypStretch?: boolean // вместо «гипотенуза» на время растягивается «длиииииинная»
    reserveBounds?: boolean
    // Цвет дуги и буквы α (по умолчанию синий).
    alphaColor?: string
    // Зарезервировать место под подписи сторон в компактном окне заранее
    // (когда они появятся позже — окно не «прыгает»).
    reserveLabels?: ('hyp' | 'opp' | 'adj')[]
    // Задержка (с) подписей «катет»; по умолчанию — после зума или сразу.
    legsLabelDelay?: number
}

export type StickerPart = { text: string; color?: string }

const STICKER_FONT = 21
const STICKER_H = 36
const STICKER_PAD_X = 8
const STICKER_GAP = 5
const stickerPartWidth = (p: StickerPart) =>
    p.color ? p.text.length * STICKER_FONT * 0.6 + STICKER_PAD_X * 2 : p.text.length * STICKER_FONT * 0.5
const stickerRowWidth = (parts: StickerPart[]) =>
    parts.reduce((w, p) => w + stickerPartWidth(p), 0) + STICKER_GAP * Math.max(0, parts.length - 1)

const hexA = (hex: string, a: number) => {
    const h = hex.replace('#', '')
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16)
    return `rgba(${r}, ${g}, ${b}, ${a})`
}

// Ряд стикеров с центром в (cx, cy). Позиционирующий transform — на
// статичном внешнем <g>, анимация масштаба — на вложенном motion.g (иначе
// framer-motion перезаписывает transform, см. CLAUDE.md).
const STICKER_ALONG_SCALE = 0.72

const StickerRow = ({ cx, cy, parts, rotation = 0, scale: k = 1, instant = false }: { cx: number; cy: number; parts: StickerPart[]; rotation?: number; scale?: number; instant?: boolean }) => {
    const total = stickerRowWidth(parts)
    let x = -total / 2
    return (
        <g transform={`translate(${cx} ${cy}) rotate(${rotation}) scale(${k})`}>
            <motion.g
                initial={instant ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 2.2 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 15 }}
            >
                {parts.map((p, i) => {
                    const w = stickerPartWidth(p)
                    const left = x
                    x += w + STICKER_GAP
                    return (
                        <g key={i}>
                            {p.color && (
                                <rect
                                    x={left} y={-STICKER_H / 2} width={w} height={STICKER_H} rx={7}
                                    fill={hexA(p.color, 0.18)} stroke={p.color} strokeWidth={2}
                                />
                            )}
                            <text
                                x={left + w / 2} y={1}
                                textAnchor="middle" dominantBaseline="middle"
                                fontFamily="var(--font-nunito), sans-serif"
                                fontSize={STICKER_FONT} fontWeight={800}
                                fill={p.color ?? TEXT}
                            >{p.text}</text>
                        </g>
                    )
                })}
            </motion.g>
        </g>
    )
}

// Тайминг zoom-эффекта — камера зумит внутрь, держит кадр, пока элемент
// рисуется, затем отдаляется обратно. Доли времени (times) заданы под
// framer-motion keyframe-анимацию с общей длительностью ZOOM_TOTAL_S.
const ZOOM_SCALE = 2.3
export const ZOOM_TOTAL_S = 2.7 // было 1.8, +50% по просьбе пользователя — резче не читалась смена картинки
const ZOOM_IN_FRACTION = 0.35   // к этому моменту камера уже приблизилась
const ZOOM_OUT_START_FRACTION = 0.65 // с этого момента начинает отдаляться

// Тайминг для 'alphaToOppositeLeg' — отдельный, подольше (два "дубля"
// камеры вместо одного): зум на α → пауза → панорама к катету → держим
// кадр → отдаляемся.
export const PAN_TOTAL_S = 3.6 // было 2.4, +50% — тот же принцип, что и у ZOOM_TOTAL_S выше
const PAN_ARRIVE_ALPHA_FRACTION = 0.2   // камера уже у α
const PAN_ARRIVE_LEG_FRACTION = 0.55    // панорама к катету завершена — здесь проявляется "swap"
const PAN_OUT_START_FRACTION = 0.8      // отсюда начинает отдаляться

// Длительность "дорисовки" подсвеченной обучающей стороны (гипотенуза/
// противолежащий катет) — см. "стандарт" подсветки стороны в JSX ниже.
export const SIDE_DRAW_DURATION = 0.9

// Стрелка от прямого угла к гипотенузе (hypotenuseArrow): сначала рисуется
// она, и только потом — сама гипотенуза и подпись.
const HYP_ARROW_DELAY_S = 0
const HYP_ARROW_DRAW_S = 0.35
export const HYP_ARROW_TOTAL_S = 0.55

// «Фломастер» — стандартная обводка проекта (та же, что в уроке про тангенс,
// MARKER_PATH в type-trigvalwalk.tsx): аккуратный почти круг, сверху концы
// линии заходят друг за друга. Путь задан в квадрате 100×100.
const MARKER_PATH = 'M 86 24 C 66 0, 16 4, 7 44 C 0 86, 58 102, 90 80 C 104 64, 99 34, 72 18'
const ANGLE_MARKER_R = 28
const DIMMED = 0.28
const ANGLE_MARKER_COLOR = '#F2C35B'

// Задержка между появлением подписи "катет" на первой и на второй стороне
// — по прямой просьбе пользователя, обе подписи должны появляться
// ПООЧЕРЁДНО, не одновременно.
const LEGS_LABEL_STAGGER_S = 0.6

export const RightTriangleDiagram = (props: RightTriangleVisual) => {
    const {
        rotationDeg = 0,
        mirror = false,
        rightAngleMarkShown = false,
        legsLabelShown = false,
        hypotenuseHighlighted = false,
        hypotenuseLabelShown = false,
        alphaVertex = null,
        oppositeLegHighlighted = false,
        oppositeLegLabelShown = false,
        adjacentLegHighlighted = false,
        adjacentLegLabelShown = false,
        zoomFocus = null,
        interactive = false,
        onSideClick,
        wrongSides = [],
        correctSide = null,
        checked = false,
        compact = false,
        fill = false,
        sideNumberLabels,
        sideStickerLabels,
        sideStickerAlong = [],
        alphaText = 'α',
        hypotenuseArrow = false,
        angleMarkers = [],
        angleMarkersHidden = false,
        alphaShown = true,
        alphaFlyFromVertex = false,
        legsLabelDelay,
        alphaColor = ALPHA_COLOR,
        reserveLabels = [],
        rightAngleBigBounce = false,
        instantBase = false,
        instantLegs = false,
        sideStickerInstant = [],
        reserveStickerLabels,
        reserveBounds = false,
        dimOthers = false,
        alphaArrow = false,
        keepLegWord = false,
        oppositeWave = false,
        adjacentCat = false,
        hypStretch = false,
        hypSleep = false,
    } = props

    // После растягивания слово «гипотенуза» возвращается сразу и с большим отскоком
    const stretched = useRef(false)
    if (hypStretch) stretched.current = true

    // Пока камера не "доехала" до цели (zoomFocus задан) — элемент,
    // который сейчас рисуется, ещё не показан; как только зум-анимация
    // доходит до фазы "держим кадр" (для 'alphaToOppositeLeg' — как только
    // панорама долетела до катета) — элемент проявляется (см. JSX ниже,
    // effectiveRightAngleMarkShown/showAlphaArc/effectiveOppositeLegHighlighted).
    // Без zoomFocus — сразу true.
    const [revealed, setRevealed] = useState(!zoomFocus)
    useEffect(() => {
        if (!zoomFocus) return
        const delayMs = zoomFocus === 'alphaToOppositeLeg'
            ? PAN_ARRIVE_LEG_FRACTION * PAN_TOTAL_S * 1000
            : ZOOM_IN_FRACTION * ZOOM_TOTAL_S * 1000
        const t = setTimeout(() => setRevealed(true), delayMs)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const { R, P, Q } = computeTriangle(rotationDeg, mirror)
    const hypMid = { x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 }
    const legRPMid = { x: (R.x + P.x) / 2, y: (R.y + P.y) / 2 }
    const legRQMid = { x: (R.x + Q.x) / 2, y: (R.y + Q.y) / 2 }

    // Наружная нормаль стороны (от третьей вершины) — нужна и для
    // стрелки-подписи, и для точки, откуда стрелка "выезжает".
    const outward = (mid: Pt, third: Pt, dist: number): Pt => add(mid, scale(norm(sub(mid, third)), dist))

    // СТРОГО перпендикулярный отступ от стороны (a→b), в отличие от
    // outward() выше — та толкает точку от третьей вершины по прямой
    // "mid→third", что для этого треугольника (третья вершина не строго
    // напротив середины стороны) даёт ДИАГОНАЛЬНЫЙ снос вдоль самой
    // стороны: реальный баг, пойманный пользователем — 2-строчная подпись
    // "прилежащий катет" визуально съезжала не по центру катета, а чуть
    // вбок. Здесь считается настоящий перпендикуляр к (b-a), а знак
    // (какая из двух перпендикулярных сторон — "наружу") выбирается через
    // скалярное произведение с направлением на третью вершину, тем же
    // смыслом, что и раньше ("подальше от неё"), но без диагонального сноса.
    const outwardPerp = (a: Pt, b: Pt, mid: Pt, third: Pt, dist: number): Pt => {
        const dir = norm(sub(b, a))
        let perp = { x: -dir.y, y: dir.x }
        const toThird = sub(third, mid)
        if (perp.x * toThird.x + perp.y * toThird.y > 0) perp = { x: -perp.x, y: -perp.y }
        return add(mid, scale(perp, dist))
    }

    // Отступы уменьшены относительно прежней версии со стрелками — без
    // стрелки подписи не нужно держать далеко от линии, только не
    // перекрывать саму сторону. По прямой просьбе пользователя ("подписи
    // чуть далековато") — уменьшены ЕЩЁ раз, подписи теперь ближе к самим
    // сторонам (минимальный зазор — половина ширины подсвеченной линии
    // (11px) плюс небольшой запас под сам текст).
    const hypLabelPt = outward(hypMid, R, 26)
    const legRQLabelPt = outward(legRQMid, P, 22)
    const legRPLabelPt = outward(legRPMid, Q, 18)
    // "противолежащий"/"прилежащий катет" — ДВЕ строки (см. SideLabel.
    // lines), поэтому и центрирование (outwardPerp, не outward — см. выше)
    // важнее, и отступ заметно больше однострочной "катет" (обе строки не
    // наезжают на саму сторону), а по прямой просьбе пользователя ("текст
    // очень близко") — ещё чуть дальше, чем было.
    const legRQLabelPtWide = outwardPerp(R, Q, legRQMid, P, 40)
    const legRPLabelPtWide = outwardPerp(R, P, legRPMid, Q, 32)

    // Центр ряда стикеров: от середины стороны строго перпендикулярно
    // наружу на зазор + "проекцию" половины прямоугольника ряда на эту
    // нормаль — горизонтальный ряд не наезжает на сторону при любом
    // наклоне (вертикальный катет — сдвиг на полширины, горизонтальный —
    // на полвысоты).
    const stickerCenter = (side: SideId, parts: StickerPart[]): Pt => {
        const [a, b, third] = side === 'hyp' ? [P, Q, R] : side === 'legRP' ? [R, P, Q] : [R, Q, P]
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const unit = sub(outwardPerp(a, b, mid, third, 1), mid)
        const w = stickerRowWidth(parts), h = STICKER_H
        if (sideStickerAlong.includes(side)) {
            // Повёрнут вдоль стороны: от стороны отступаем на полвысоты.
            return add(mid, scale(unit, 10 + (h * STICKER_ALONG_SCALE) / 2))
        }
        const reach = Math.abs(unit.x) * w / 2 + Math.abs(unit.y) * h / 2
        return add(mid, scale(unit, 12 + reach))
    }
    const stickerRotation = (side: SideId): number => {
        if (!sideStickerAlong.includes(side)) return 0
        const [a, b] = side === 'hyp' ? [P, Q] : side === 'legRP' ? [R, P] : [R, Q]
        return angleAlongLine(a, b)
    }

    // Маленький квадратик прямого угла — из единичных векторов вдоль
    // обеих сторон, исходящих из R (корректно поворачивается вместе с
    // треугольником, т.к. считается из уже повёрнутых координат, не из
    // фиксированных offset'ов).
    const uRP = norm(sub(P, R))
    const uRQ = norm(sub(Q, R))
    const s = 20
    const m1 = add(R, scale(uRP, s))
    const m2 = add(add(R, scale(uRP, s)), scale(uRQ, s))
    const m3 = add(R, scale(uRQ, s))

    // Дуга угла альфа — квадратичная кривая между точками на биссектрисе,
    // тот же приём приближения дуги без арк-флагов, что уже используется
    // для похожих маленьких индикаторов в проекте.
    const alphaArc = (() => {
        if (!alphaVertex) return null
        const V = alphaVertex === 'P' ? P : Q
        const other = alphaVertex === 'P' ? Q : P
        const dir1 = norm(sub(R, V))
        const dir2 = norm(sub(other, V))
        const r = 30
        const p1 = add(V, scale(dir1, r))
        const p2 = add(V, scale(dir2, r))
        const bis = norm(add(dir1, dir2))
        const control = add(V, scale(bis, r * 1.3))
        // букве α нужно отойти дальше от вершины, иначе в остром угле она налезает на стороны
        const labelPt = add(V, scale(bis, r + (alphaText === 'α' ? 34 : 22) + Math.max(0, alphaText.length - 1) * 7))
        return { p1, p2, control, labelPt }
    })()

    // compact (см. RightTriangleVisual.compact) — ТОЛЬКО когда сцена в
    // покое: без zoomFocus — сразу (нечему мешать), с zoomFocus —
    // переключается на компактный viewBox лишь ПОСЛЕ того, как камера
    // полностью вернулась (включая зум-аут) — settledForCompact. Пока
    // камера активна, canvas должен оставаться полноразмерным: зум
    // увеличивает всё содержимое в ZOOM_SCALE раз, и узкое окно обрежет
    // именно то, что должно быть в фокусе.
    const [settledForCompact, setSettledForCompact] = useState(!zoomFocus)
    useEffect(() => {
        if (!zoomFocus) return
        const totalMs = (zoomFocus === 'alphaToOppositeLeg' ? PAN_TOTAL_S : ZOOM_TOTAL_S) * 1000
        const t = setTimeout(() => setSettledForCompact(true), totalMs)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Компактный viewBox считается из ФАКТИЧЕСКИ показанных в покое
    // элементов (вершины + маркер прямого угла + активные подписи,
    // включая реальные габариты повёрнутого текста через
    // rotatedTextBounds/textFootprint), а не по одним только вершинам
    // треугольника — иначе длинные подписи вроде "противолежащий катет"
    // обрезались бы новым узким окном.
    const compactViewBox = compact || fill ? (() => {
        const pad = fill ? 24 : reserveBounds ? 6 : 14   // в заданиях запас под зону нажатия вокруг сторон
        let minX = Math.min(R.x, P.x, Q.x)
        let maxX = Math.max(R.x, P.x, Q.x)
        let minY = Math.min(R.y, P.y, Q.y)
        let maxY = Math.max(R.y, P.y, Q.y)
        const grow = (pt: Pt) => {
            minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x)
            minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y)
        }
        const growBox = (b: { minX: number; maxX: number; minY: number; maxY: number }) => {
            minX = Math.min(minX, b.minX); maxX = Math.max(maxX, b.maxX)
            minY = Math.min(minY, b.minY); maxY = Math.max(maxY, b.maxY)
        }
        if (rightAngleMarkShown || reserveBounds) { grow(m1); grow(m2); grow(m3) }
        if (alphaVertex && alphaArc) {
            const fp = textFootprint(alphaText, 24)
            growBox(rotatedTextBounds(alphaArc.labelPt, 0, fp.w, fp.h))
        }
        ;(reserveBounds && alphaVertex ? [alphaVertex] : angleMarkers).forEach((v) => {
            const V = v === 'P' ? P : Q
            const other = v === 'P' ? Q : P
            const bis = norm(add(norm(sub(R, V)), norm(sub(other, V))))
            const c = add(V, scale(bis, 14))
            grow({ x: c.x - ANGLE_MARKER_R * 1.08, y: c.y - ANGLE_MARKER_R * 1.08 })
            grow({ x: c.x + ANGLE_MARKER_R * 1.08, y: c.y + ANGLE_MARKER_R * 1.08 })
        })
        if ((hypotenuseHighlighted && hypotenuseLabelShown) || reserveLabels.includes('hyp')) {
            const fp = textFootprint('гипотенуза', 17)
            growBox(rotatedTextBounds(hypLabelPt, angleAlongLine(P, Q), fp.w, fp.h))
        }
        if (((oppositeLegHighlighted && oppositeLegLabelShown) || reserveLabels.includes('opp')) && alphaVertex) {
            const wideLabelPt = alphaVertex === 'P' ? legRQLabelPtWide : legRPLabelPtWide
            const rot = angleAlongLine(R, alphaVertex === 'P' ? Q : P)
            const fp = textFootprint('противолежащий', 15)
            growBox(rotatedTextBounds(wideLabelPt, rot, fp.w, fp.h * 2))
        }
        if (((adjacentLegHighlighted && adjacentLegLabelShown) || reserveLabels.includes('adj')) && alphaVertex) {
            const wideLabelPt = alphaVertex === 'P' ? legRPLabelPtWide : legRQLabelPtWide
            const rot = angleAlongLine(R, alphaVertex === 'P' ? P : Q)
            const fp = textFootprint('прилежащий', 15)
            growBox(rotatedTextBounds(wideLabelPt, rot, fp.w, fp.h * 2))
        }
        if (legsLabelShown || reserveBounds) {
            const rpActive = !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRP' && oppositeLegHighlighted)
            const rqActive = !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRQ' && oppositeLegHighlighted)
            const fp = textFootprint('катет', 16)
            if (rpActive) growBox(rotatedTextBounds(legRPLabelPt, angleAlongLine(R, P), fp.w, fp.h))
            if (rqActive) growBox(rotatedTextBounds(legRQLabelPt, angleAlongLine(R, Q), fp.w, fp.h))
        }
        for (const labels of [sideStickerLabels, reserveStickerLabels]) {
            if (!labels) continue
            ;(Object.keys(labels) as SideId[]).forEach((side) => {
                const parts = labels[side]
                if (!parts) return
                const c = stickerCenter(side, parts)
                const k = sideStickerAlong.includes(side) ? STICKER_ALONG_SCALE : 1
                growBox(rotatedTextBounds(c, stickerRotation(side), stickerRowWidth(parts) * k, STICKER_H * k))
            })
        }
        // Числовые подписи сторон (тренировка SINCOSDEFWALK) — тоже внутрь окна.
        if (sideNumberLabels) {
            const numPt: Record<SideId, Pt> = { hyp: hypLabelPt, legRP: legRPLabelPt, legRQ: legRQLabelPt }
            ;(Object.keys(sideNumberLabels) as SideId[]).forEach((side) => {
                const fp = textFootprint(String(sideNumberLabels[side]), 19)
                growBox(rotatedTextBounds(numPt[side], 0, fp.w, fp.h))
            })
        }
        minX -= pad; maxX += pad; minY -= pad; maxY += pad
        return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
    })() : null
    // Центр видимого окна — зум наводится именно на него (а не на центр канваса),
    // чтобы окно (и размер треугольника) не менялось на время зума.
    const viewCenter = compactViewBox
        ? { x: compactViewBox.x + compactViewBox.w / 2, y: compactViewBox.y + compactViewBox.h / 2 }
        : CENTER

    // Показывать элемент СРАЗУ, если он не является целью текущего zoom
    // (например уже введённая гипотенуза на шаге "выбираем угол α" — не
    // ждёт никакого зума), либо только когда камера уже "доехала" до
    // цели (revealed) — если ИМЕННО этот элемент и есть цель зума.
    const effectiveRightAngleMarkShown = zoomFocus === 'rightAngle' ? rightAngleMarkShown && revealed : rightAngleMarkShown
    const showAlphaArc = alphaArc !== null && alphaShown && (zoomFocus === 'alpha' ? revealed : true)
    // Золотая подсветка противолежащего катета (линия+подпись) — если
    // ИМЕННО в этом снимке камера панорамирует к нему ('alphaToOppositeLeg'),
    // ждёт, пока панорама доедет (revealed); иначе, как и раньше, сразу.
    const effectiveOppositeLegHighlighted = zoomFocus === 'alphaToOppositeLeg' ? oppositeLegHighlighted && revealed : oppositeLegHighlighted

    // Точка(и), куда "наводит камеру" зум-эффект, и рассчитанный по ним
    // сдвиг motion.g — см. комментарий у <rect>: bbox группы всегда РОВНО
    // canvas 0..CANVAS (сам rect — первый и самый большой элемент группы),
    // значит центр bbox = CENTER всегда, независимо от того, что ещё
    // видно/скрыто — framer-motion's forced fill-box transform-origin
    // (см. аналогичный комментарий в TrapezoidDiagram.tsx) поэтому даёт
    // ИЗВЕСТНУЮ константу, не требует измерения через getBBox(). Формула
    // для смещения такая, чтобы точка фокуса ПОСЛЕ увеличения оказалась в
    // центре канваса: tx,ty = -ZOOM_SCALE·(focus-CENTER).
    const focusOffset = (pt: Pt) => ({
        x: viewCenter.x - CENTER.x - ZOOM_SCALE * (pt.x - CENTER.x),
        y: viewCenter.y - CENTER.y - ZOOM_SCALE * (pt.y - CENTER.y),
    })
    const alphaPoint = alphaVertex === 'P' ? P : Q
    const oppositeLegMid = alphaVertex === 'P' ? legRQMid : legRPMid
    const zoomFocusPoint = zoomFocus === 'rightAngle' ? R : zoomFocus === 'alpha' || zoomFocus === 'alphaToOppositeLeg' ? alphaPoint : null
    const zoomTx = zoomFocusPoint ? focusOffset(zoomFocusPoint).x : 0
    const zoomTy = zoomFocusPoint ? focusOffset(zoomFocusPoint).y : 0
    const panOffset = zoomFocus === 'alphaToOppositeLeg' ? focusOffset(oppositeLegMid) : null

    // Базовая задержка появления подписей "катет" — раньше срабатывала
    // ещё ВО ВРЕМЯ зум-эффекта (одновременно с зум-аутом), по прямой
    // просьбе пользователя теперь ждёт, пока камера ПОЛНОСТЬЮ вернётся
    // в исходное положение (весь ZOOM_TOTAL_S), а не только фазу
    // "приблизились" (ZOOM_IN_FRACTION). Вторая подпись — ещё позже, см.
    // LEGS_LABEL_STAGGER_S у каждого вызова SideLabel ниже.
    const legsBaseDelay = legsLabelDelay ?? (zoomFocus === 'rightAngle' ? ZOOM_TOTAL_S : 0)

    // Подсветка гипотенузы/противолежащего катета в обучающих кадрах
    // ТЕПЕРЬ не здесь — см. отдельные overlay-линии в JSX ниже ("стандарт"
    // подсветки стороны: базовая белая линия остаётся видна, поверх
    // дорисовывается цветная с эффектом замедления). sideProps отвечает
    // только за интерактивные (тренировочные) состояния — клик/проверка.
    //
    // Цвет верного ответа — РОЛЕВОЙ (LEG_COLOR/ADJACENT_LEG_COLOR/
    // HYPOTENUSE_COLOR), не универсальный CORRECT_COLOR — реальный баг,
    // найденный пользователем: задание "Кликни по прилежащему катету"
    // (розовый ADJACENT_LEG_COLOR в самой инструкции/стикере) при верном
    // клике красило сторону обычным зелёным CORRECT_COLOR — нет
    // соответствия с тем, что подписано в задании. correctColorFor
    // определяет роль стороны через alphaVertex (тот же oppositeLegOf/
    // adjacentLegOf, что уже использует сам TypeSinWalk для correctSide),
    // без alphaVertex (сторона — не катет относительно какого-то угла)
    // остаётся универсальный зелёный.
    const correctColorFor = (side: SideId): string => {
        if (!alphaVertex) return CORRECT_COLOR
        if (side === oppositeLegOf(alphaVertex)) return LEG_COLOR
        if (side === adjacentLegOf(alphaVertex)) return ADJACENT_LEG_COLOR
        return HYPOTENUSE_COLOR
    }

    const sideProps = (side: SideId) => {
        let stroke = EDGE
        let width = 6
        if (checked && side === correctSide) {
            stroke = correctColorFor(side)
            width = 9
        } else if (wrongSides.includes(side)) {
            stroke = WRONG_COLOR
            width = 9
        }
        return { stroke, width }
    }

    const hypStyle = sideProps('hyp')
    const legRPStyle = sideProps('legRP')
    const legRQStyle = sideProps('legRQ')

    return (
        <div className="flex items-center justify-center py-2 px-2 mb-2 bg-[#161F23] rounded-xl overflow-hidden">
            <svg viewBox={compactViewBox ? `${compactViewBox.x} ${compactViewBox.y} ${compactViewBox.w} ${compactViewBox.h}` : `0 0 ${CANVAS} ${CANVAS}`} width="100%" style={{ height: 'auto', maxWidth: 580, maxHeight: fill ? '58vh' : undefined }}>
                <motion.g
                    animate={panOffset ? {
                        // Зум на α → пауза → панорама (тот же scale, x/y едут
                        // к катету) → держим кадр там → отдаляемся.
                        scale: [1, ZOOM_SCALE, ZOOM_SCALE, ZOOM_SCALE, 1],
                        x: [0, zoomTx, panOffset.x, panOffset.x, 0],
                        y: [0, zoomTy, panOffset.y, panOffset.y, 0],
                    } : zoomFocusPoint ? {
                        scale: [1, ZOOM_SCALE, ZOOM_SCALE, 1],
                        x: [0, zoomTx, zoomTx, 0],
                        y: [0, zoomTy, zoomTy, 0],
                    } : undefined}
                    transition={panOffset ? {
                        duration: PAN_TOTAL_S,
                        times: [0, PAN_ARRIVE_ALPHA_FRACTION, PAN_ARRIVE_LEG_FRACTION, PAN_OUT_START_FRACTION, 1],
                        ease: 'easeInOut',
                    } : zoomFocusPoint ? {
                        duration: ZOOM_TOTAL_S,
                        times: [0, ZOOM_IN_FRACTION, ZOOM_OUT_START_FRACTION, 1],
                        ease: 'easeInOut',
                    } : undefined}
                >
                {/* bbox этого <rect> (0..CANVAS по обеим осям) — САМЫЙ
                    крупный элемент группы, поэтому framer-motion'овский
                    fill-box-центр transform-origin у motion.g ВСЕГДА равен
                    ровно CENTER, независимо от того, что ещё видно/скрыто
                    внутри (см. комментарий у zoomFocusPoint выше). */}
                <rect x="0" y="0" width={CANVAS} height={CANVAS} fill={BG} />

                {/* Прямой угол И дуга угла α — рисуются ПЕРВЫМИ (под линиями
                    сторон), а не поверх них, по прямой просьбе пользователя. */}
                <motion.path
                    d={`M ${m1.x} ${m1.y} L ${m2.x} ${m2.y} L ${m3.x} ${m3.y}`}
                    fill="none"
                    stroke={RIGHT_ANGLE_COLOR}
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={instantBase && effectiveRightAngleMarkShown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: rightAngleBigBounce ? 6 : 0.4 }}
                    animate={{ opacity: effectiveRightAngleMarkShown ? 1 : 0, scale: effectiveRightAngleMarkShown ? 1 : (rightAngleBigBounce ? 6 : 0.4) }}
                    transition={rightAngleBigBounce ? { type: 'spring', duration: 0.9, bounce: 0.6 } : { type: 'spring', duration: 0.5, bounce: 0.5 }}
                />

                {showAlphaArc && alphaArc && (
                    <>
                        {/* бледная заливка сектора угла */}
                        <motion.path
                            d={`M ${alphaPoint.x} ${alphaPoint.y} L ${alphaArc.p1.x} ${alphaArc.p1.y} Q ${alphaArc.control.x} ${alphaArc.control.y} ${alphaArc.p2.x} ${alphaArc.p2.y} Z`}
                            fill={alphaColor} stroke="none"
                            initial={instantBase && !alphaFlyFromVertex ? { opacity: 0.28 } : { opacity: 0 }}
                            animate={{ opacity: 0.28 }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                        />
                        <motion.path
                            d={`M ${alphaArc.p1.x} ${alphaArc.p1.y} Q ${alphaArc.control.x} ${alphaArc.control.y} ${alphaArc.p2.x} ${alphaArc.p2.y}`}
                            fill="none"
                            stroke={alphaColor}
                            strokeWidth={3}
                            strokeLinecap="round"
                            initial={instantBase && !alphaFlyFromVertex ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                        {alphaFlyFromVertex ? (
                            <motion.g
                                initial={{ x: alphaPoint.x - alphaArc.labelPt.x, y: alphaPoint.y - alphaArc.labelPt.y, opacity: 0 }}
                                animate={{ x: 0, y: 0, opacity: 1 }}
                                transition={{ type: 'spring', duration: 0.9, bounce: 0.55 }}
                            >
                                <AngleLetter x={alphaArc.labelPt.x} y={alphaArc.labelPt.y} color={alphaColor} text={alphaText} />
                            </motion.g>
                        ) : (
                            <motion.g
                                initial={instantBase ? numberBounce.animate : numberBounce.initial}
                                animate={numberBounce.animate}
                                transition={numberBounce.transition}
                            >
                                <AngleLetter x={alphaArc.labelPt.x} y={alphaArc.labelPt.y} color={alphaColor} text={alphaText} />
                            </motion.g>
                        )}
                    </>
                )}

                {/* Стороны — сначала широкая прозрачная "зона клика" (если
                    интерактивно), затем сама видимая линия поверх (в т.ч.
                    поверх маркера прямого угла/дуги α выше). Пока сторона
                    кликабельна, но ещё не выбрана — лёгкое "дыхание"
                    прозрачности вдоль неё сигналит "это можно нажать" без
                    единого слова текста (по прямой просьбе пользователя —
                    непонятно было, что стороны кликабельны). Реакция на
                    сам клик (переход в checked) — пружинный "bounce" по
                    ширине линии, не плоское появление. */}
                {(['hyp', 'legRP', 'legRQ'] as SideId[]).map((side, sideIdx) => {
                    const [a, b] = side === 'hyp' ? [P, Q] : side === 'legRP' ? [R, P] : [R, Q]
                    const style = side === 'hyp' ? hypStyle : side === 'legRP' ? legRPStyle : legRQStyle
                    const showClickHint = interactive && !checked && !wrongSides.includes(side)
                    const oppSide = alphaVertex ? oppositeLegOf(alphaVertex) : null
                    return (
                        <motion.g key={side} initial={false} animate={{ opacity: (dimOthers && side !== oppSide) || (hypSleep && side === 'hyp') ? DIMMED : 1 }} transition={{ duration: 0.5 }}>
                            {showClickHint && (
                                <motion.line
                                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                                    stroke={TEXT} strokeWidth={16} strokeLinecap="round"
                                    style={{ pointerEvents: 'none' }}
                                    animate={{ opacity: [0.08, 0.4, 0.08] }}
                                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: sideIdx * 0.18 }}
                                />
                            )}
                            {interactive && !wrongSides.includes(side) && (
                                <line
                                    x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                                    stroke="transparent" strokeWidth={28} strokeLinecap="round"
                                    className="cursor-pointer"
                                    onClick={() => !checked && onSideClick?.(side)}
                                />
                            )}
                            <motion.line
                                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                                stroke={style.stroke}
                                strokeWidth={style.width}
                                strokeLinecap="round"
                                // По прямой просьбе пользователя — заметный
                                // bounce в момент клика: линия ЯВНО толще
                                // конечной ширины (1.7×), затем оседает до
                                // нормального размера. Явные keyframe'ы
                                // [peak, target], а не spring-overshoot от
                                // stiffness/damping — гарантированный,
                                // предсказуемый "хлопок", не зависящий от
                                // тонкой настройки пружины.
                                animate={{
                                    stroke: style.stroke,
                                    strokeWidth: checked ? [style.width * 1.7, style.width] : style.width,
                                }}
                                transition={checked
                                    ? { strokeWidth: { duration: 0.5, times: [0.35, 1], ease: 'easeOut' }, stroke: { duration: 0.2 } }
                                    : { duration: 0.3 }}
                                style={{ pointerEvents: 'none' }}
                            />
                        </motion.g>
                    )
                })}

                {/* "Стандарт" подсветки обучающей стороны (гипотенуза/
                    противолежащий катет): базовая белая линия выше остаётся
                    видна, а ПОВЕРХ нЕё дорисовывается отдельная цветная —
                    pathLength 0→1 с ease-out (эффект замедления к концу),
                    заметно толще базовой. Подпись появляется bounce'ом
                    ТОЛЬКО ПОСЛЕ того как линия уже дорисовалась (delay). */}
                {hypotenuseArrow && (() => {
                    // Стрелка от прямого угла к гипотенузе — по перпендикуляру (высота).
                    // Наконечник — аккуратный закруглённый треугольник; линия кончается
                    // в его основании (раньше торчала сквозь остриё).
                    const ab = sub(Q, P)
                    const t = ((R.x - P.x) * ab.x + (R.y - P.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y)
                    const F = { x: P.x + ab.x * t, y: P.y + ab.y * t }
                    const u = norm(sub(F, R))
                    const HEAD_LEN = 11
                    const HEAD_HALF = 6.5
                    const from = add(R, scale(u, 34))
                    const tip = sub(F, scale(u, 16))
                    const base = sub(tip, scale(u, HEAD_LEN))
                    const perp = { x: -u.y, y: u.x }
                    const h1 = add(base, scale(perp, HEAD_HALF))
                    const h2 = sub(base, scale(perp, HEAD_HALF))
                    const lineEnd = add(base, scale(u, 3))
                    return (
                        <>
                            <motion.line
                                x1={from.x} y1={from.y} x2={lineEnd.x} y2={lineEnd.y}
                                stroke={HYPOTENUSE_COLOR} strokeWidth={3} strokeLinecap="round"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: HYP_ARROW_DRAW_S, delay: HYP_ARROW_DELAY_S, ease: 'easeOut' }}
                            />
                            <motion.polygon
                                points={`${tip.x},${tip.y} ${h1.x},${h1.y} ${h2.x},${h2.y}`}
                                fill={HYPOTENUSE_COLOR} stroke={HYPOTENUSE_COLOR} strokeWidth={2} strokeLinejoin="round"
                                // наконечник «выстреливает» с bounce в конце рывка стрелки
                                initial={{ opacity: 0, scale: 0.2 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', duration: 0.5, bounce: 0.65, delay: HYP_ARROW_DELAY_S + HYP_ARROW_DRAW_S - 0.05 }}
                            />
                        </>
                    )
                })()}
                <motion.g initial={false} animate={{ opacity: dimOthers ? DIMMED : 1 }} transition={{ duration: 0.5 }}>
                <motion.line
                    x1={P.x} y1={P.y} x2={Q.x} y2={Q.y}
                    stroke={HYPOTENUSE_COLOR} strokeWidth={11} strokeLinecap="round"
                    initial={instantBase && hypotenuseHighlighted ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: hypotenuseHighlighted ? 1 : 0, opacity: hypotenuseHighlighted ? 1 : 0 }}
                    transition={{ duration: SIDE_DRAW_DURATION, ease: 'easeOut', delay: hypotenuseArrow && hypotenuseHighlighted ? HYP_ARROW_TOTAL_S : 0 }}
                />
                <SideLabel
                    a={P} b={Q} labelPt={hypLabelPt}
                    active={hypotenuseLabelShown && !hypStretch} color={HYPOTENUSE_COLOR} text="гипотенуза" instant={instantBase}
                    delay={hypotenuseHighlighted && !stretched.current ? SIDE_DRAW_DURATION + (hypotenuseArrow ? HYP_ARROW_TOTAL_S : 0) : 0}
                    bounce={stretched.current ? 0.72 : 0.45}
                />
                </motion.g>

                {hypStretch && (
                    <g transform={`rotate(${angleAlongLine(P, Q)} ${hypLabelPt.x} ${hypLabelPt.y})`}>
                        <motion.g initial={{ scaleX: 0.55 }} animate={{ scaleX: [0.55, 1.5, 1.2, 1.4, 1.4, 0.35], opacity: [1, 1, 1, 1, 1, 0] }} transition={{ duration: 2.2, times: [0, 0.35, 0.48, 0.6, 0.86, 1], ease: 'easeInOut' }}>
                            <text x={hypLabelPt.x} y={hypLabelPt.y} textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-nunito), sans-serif" fontSize={17} fontWeight={800} fill={HYPOTENUSE_COLOR}>длиииииинная</text>
                        </motion.g>
                    </g>
                )}

                {/* Стрелка от α к противолежащему катету; гаснет, когда катет получает имя */}
                {alphaArrow && alphaArc && alphaVertex && (() => {
                    const mid = alphaVertex === 'P' ? legRQMid : legRPMid
                    const u = norm(sub(mid, alphaArc.labelPt))
                    const perp = { x: -u.y, y: u.x }
                    const from = add(alphaArc.labelPt, scale(u, 20))
                    const tip = sub(mid, scale(u, 12))
                    const base = sub(tip, scale(u, 11))
                    const h1 = add(base, scale(perp, 6.5))
                    const h2 = sub(base, scale(perp, 6.5))
                    const end = add(base, scale(u, 3))
                    return (
                        <motion.g initial={false} animate={{ opacity: oppositeLegLabelShown ? 0 : 1 }} transition={{ duration: 0.25 }}>
                            <motion.line x1={from.x} y1={from.y} x2={end.x} y2={end.y} stroke={alphaColor} strokeWidth={3.5} strokeLinecap="round"
                                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: 0.55, ease: 'easeOut' }} />
                            <motion.polygon points={`${tip.x},${tip.y} ${h1.x},${h1.y} ${h2.x},${h2.y}`}
                                fill={alphaColor} stroke={alphaColor} strokeWidth={2} strokeLinejoin="round"
                                initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: 'spring', duration: 0.5, bounce: 0.65, delay: 0.5 }} />
                        </motion.g>
                    )
                })()}

                <motion.line
                    x1={R.x} y1={R.y}
                    x2={alphaVertex === 'P' ? Q.x : P.x} y2={alphaVertex === 'P' ? Q.y : P.y}
                    stroke={LEG_COLOR} strokeWidth={11} strokeLinecap="round"
                    initial={instantLegs && effectiveOppositeLegHighlighted ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: effectiveOppositeLegHighlighted ? 1 : 0, opacity: effectiveOppositeLegHighlighted ? 1 : 0 }}
                    transition={{ duration: SIDE_DRAW_DURATION, ease: 'easeOut' }}
                />
                {/* Раньше золотая и мигающая — по прямой просьбе пользователя
                    убран этот акцент, "противолежащий катет" теперь в ТОМ ЖЕ
                    формате, что и обычный зелёный "катет" ниже (тот же цвет,
                    без pulse) — просто другой текст на той же стороне.
                    В 2 строки ("противолежащий"/"катет", см. SideLabel.lines)
                    с увеличенным отступом (legRQLabelPtWide/legRPLabelPtWide)
                    — по прямой просьбе пользователя, одной строкой слово не
                    помещалось вдоль катета. */}
                <SideLabel
                    a={R}
                    b={alphaVertex === 'P' ? Q : P}
                    labelPt={alphaVertex === 'P' ? legRQLabelPtWide : legRPLabelPtWide}
                    active={oppositeLegLabelShown && effectiveOppositeLegHighlighted}
                    color={LEG_COLOR}
                    lines={['противолежащий', 'катет']}
                    fontSize={15}
                    instant={instantLegs}
                    delay={effectiveOppositeLegHighlighted && !keepLegWord ? SIDE_DRAW_DURATION : 0}
                />

                {/* "Прилежащий катет" — второй катет, касающийся α — тот
                    же "стандарт подсветки стороны", что и у противолежащего
                    катета выше: толстая цветная линия поверх базовой +
                    2-строчная подпись. Появляется БЕЗ zoomFocus (просто по
                    adjacentLegHighlighted) — см. TypeSinWalk, подсветка
                    включается синхронно с моментом, когда в тексте
                    появляется стикер "прилежащий". */}
                <motion.line
                    x1={R.x} y1={R.y}
                    x2={alphaVertex === 'P' ? P.x : Q.x} y2={alphaVertex === 'P' ? P.y : Q.y}
                    stroke={ADJACENT_LEG_COLOR} strokeWidth={11} strokeLinecap="round"
                    initial={instantLegs && adjacentLegHighlighted ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: adjacentLegHighlighted ? 1 : 0, opacity: adjacentLegHighlighted ? 1 : 0 }}
                    transition={{ duration: SIDE_DRAW_DURATION, ease: 'easeOut' }}
                />
                <SideLabel
                    a={R}
                    b={alphaVertex === 'P' ? P : Q}
                    labelPt={alphaVertex === 'P' ? legRPLabelPtWide : legRQLabelPtWide}
                    active={adjacentLegLabelShown && adjacentLegHighlighted}
                    color={ADJACENT_LEG_COLOR}
                    lines={['прилежащий', 'катет']}
                    fontSize={15}
                    instant={instantLegs}
                    delay={adjacentLegHighlighted ? SIDE_DRAW_DURATION : 0}
                />

                {/* Общая зелёная подпись "катет" на КАЖДОЙ стороне-катете —
                    появляется ПОСЛЕ того, как камера полностью отдалилась
                    (не одновременно с зум-аутом — по прямой просьбе
                    пользователя), и на ДВУХ сторонах ПООЧЕРЁДНО (вторая с
                    задержкой LEGS_LABEL_STAGGER_S относительно первой), а
                    не одновременно. Когда одна из сторон "переименовывается"
                    в противолежащий катет (см. выше) — ИМЕННО на этой
                    стороне зелёная подпись гаснет РОВНО в тот же момент,
                    когда новая появляется — читается как один и тот же
                    ярлык, сменивший только текст. */}
                <motion.g initial={false} animate={{ opacity: dimOthers && !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRP') ? DIMMED : 1 }} transition={{ duration: 0.5 }}>
                <SideLabel
                    a={R} b={P} labelPt={legRPLabelPt}
                    active={legsLabelShown
                        && !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRP' && effectiveOppositeLegHighlighted && (!keepLegWord || oppositeLegLabelShown))
                        && !(alphaVertex && adjacentLegOf(alphaVertex) === 'legRP' && adjacentLegHighlighted)}
                    color={LEG_COLOR} text="катет" fontSize={16} instant={instantBase}
                    delay={legsBaseDelay}
                />
                </motion.g>
                <motion.g initial={false} animate={{ opacity: dimOthers && !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRQ') ? DIMMED : 1 }} transition={{ duration: 0.5 }}>
                <SideLabel
                    a={R} b={Q} labelPt={legRQLabelPt}
                    active={legsLabelShown
                        && !(alphaVertex && oppositeLegOf(alphaVertex) === 'legRQ' && effectiveOppositeLegHighlighted && (!keepLegWord || oppositeLegLabelShown))
                        && !(alphaVertex && adjacentLegOf(alphaVertex) === 'legRQ' && adjacentLegHighlighted)}
                    color={LEG_COLOR} text="катет" fontSize={16} instant={instantBase}
                    delay={legsBaseDelay + LEGS_LABEL_STAGGER_S}
                />
                </motion.g>

                {/* Числовые подписи сторон (sideNumberLabels, см. проп выше)
                    — bounce-появление (тот же numberBounce, что уже
                    используется для "α" выше), БЕЗ поворота вдоль стороны
                    (короткие цифры читаются надёжнее прямо). */}
                {sideNumberLabels && (['hyp', 'legRP', 'legRQ'] as SideId[]).map((side) => {
                    const value = sideNumberLabels[side]
                    if (value === undefined) return null
                    const labelPt = side === 'hyp' ? hypLabelPt : side === 'legRP' ? legRPLabelPt : legRQLabelPt
                    return (
                        <motion.text
                            key={side}
                            x={labelPt.x} y={labelPt.y}
                            textAnchor="middle" dominantBaseline="middle"
                            fontFamily="var(--font-nunito), sans-serif"
                            fontSize={19} fontWeight={800} fill={TEXT}
                            initial={numberBounce.initial}
                            animate={numberBounce.animate}
                            transition={numberBounce.transition}
                        >{value}</motion.text>
                    )
                })}

                {sideStickerLabels && (['hyp', 'legRP', 'legRQ'] as SideId[]).map((side) => {
                    const parts = sideStickerLabels[side]
                    if (!parts || parts.length === 0) return null
                    const c = stickerCenter(side, parts)
                    return <StickerRow key={`st-${side}-${parts.map((p) => p.text).join('|')}`} cx={c.x} cy={c.y} parts={parts} rotation={stickerRotation(side)} scale={sideStickerAlong.includes(side) ? STICKER_ALONG_SCALE : 1} instant={sideStickerInstant.includes(side)} />
                })}

                {/* «Фломастер» вокруг выбранных острых углов */}
                {angleMarkers.map((v) => {
                    const V = v === 'P' ? P : Q
                    const other = v === 'P' ? Q : P
                    const bis = norm(add(norm(sub(R, V)), norm(sub(other, V))))
                    const c = add(V, scale(bis, 14))
                    return (
                        <g key={`am-${v}`} transform={`translate(${c.x - ANGLE_MARKER_R} ${c.y - ANGLE_MARKER_R}) scale(${(ANGLE_MARKER_R * 2) / 100})`}>
                            <motion.path
                                d={MARKER_PATH}
                                fill="none" stroke={ANGLE_MARKER_COLOR} strokeWidth={4} strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                                initial={{ pathLength: 0, opacity: 1 }}
                                animate={{ pathLength: 1, opacity: angleMarkersHidden ? 0 : 1 }}
                                transition={{ pathLength: { duration: 0.7, ease: 'easeInOut' }, opacity: { duration: 0.15 } }}
                            />
                        </g>
                    )
                })}

                {hypSleep && (
                    <motion.g initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.6, bounce: 0.6 }}>
                        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 1.6, repeat: 2, ease: 'easeInOut' }}>
                            <text x={hypLabelPt.x} y={hypLabelPt.y} textAnchor="middle" dominantBaseline="middle" fontSize={26} aria-hidden>💤</text>
                        </motion.g>
                    </motion.g>
                )}

                {oppositeWave && alphaVertex && (() => {
                    // у конца катета, под коротким словом «катет»: близко к стороне и не наезжает на подпись
                    const pt = alphaVertex === 'P' ? legRQLabelPtWide : legRPLabelPtWide
                    const out = norm(sub(pt, alphaVertex === 'P' ? legRQMid : legRPMid))
                    const along = norm(sub(alphaVertex === 'P' ? Q : P, R))
                    const at = add(add(R, scale(out, 24)), scale(along, 8))
                    return (
                        <motion.g initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.5, bounce: 0.6 }}>
                            <motion.g style={{ originX: 0.6, originY: 0.9 }} animate={{ rotate: [0, 24, -14, 24, -14, 18, 0] }} transition={{ duration: 1.6, delay: 0.35, repeat: 2, repeatDelay: 0.8 }}>
                                <text x={at.x} y={at.y} textAnchor="middle" dominantBaseline="middle" fontSize={26} aria-hidden>👋</text>
                            </motion.g>
                        </motion.g>
                    )
                })()}

                {adjacentCat && alphaVertex && (() => {
                    // кот «приходит» от прямого угла и плюхается на катет перед α
                    const u = norm(sub(alphaVertex === 'P' ? P : Q, R))
                    const at = add(R, scale(u, 55))
                    const size = 54
                    return (
                        <motion.g initial={{ x: -u.x * 40, y: -u.y * 40 - 26, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ type: 'spring', duration: 0.9, bounce: 0.45 }}>
                            <motion.g style={{ originX: 0.5, originY: 1 }} animate={{ scaleY: [1, 1, 0.8, 1.06, 1] }} transition={{ duration: 1.3, times: [0, 0.45, 0.62, 0.8, 1] }}>
                                <image href="/diff-catdogs/easy-12.webp" x={at.x - size / 2} y={at.y - size - 3} width={size} height={size} preserveAspectRatio="xMidYMax meet" />
                            </motion.g>
                        </motion.g>
                    )
                })()}

                {/* Вершины — маленькие точки, чтобы стороны читались как
                    отрезки одной фигуры, а не как три отдельные линии. */}
                {[R, P, Q].map((v, i) => (
                    <circle key={i} cx={v.x} cy={v.y} r={4} fill={TEXT} />
                ))}
                </motion.g>
            </svg>
        </div>
    )
}
