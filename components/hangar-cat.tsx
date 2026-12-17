'use client'

// components/hangar-cat.tsx
//
// Рыжий котик в ангаре (user_progress.cat_stage).
// 1 — выглядывает из-за левой стойки ворот и мяукает «Мяу?». Нажали — «Погладить» или «Подманить колбаской»,
//     котик выходит, бежит по полу к картонке и садится там (сервер: bringCatHome, cat_stage 1 → 2).
// 2 — живёт на коробке: сидит и моргает, иногда мяукает или жмурится с улыбкой («котику хорошо»); ночью спит
//     клубком; по нажатию мурчит. Кадры моргания — Leonardo (kitten-closed-eyes-1/2), выровнены по cat-sit; у закрытых
//     глаз рот подменён ртом из cat-sit, вариант с улыбкой — эмоция happy.
// Картинки — public/hangar/life/cat-*.webp (Leonardo, исходники docs/hangar/leonardo/cat-*.png), все в одном масштабе:
// размер позы в сцене = исходный размер (CAT_PX) × масштаб глубины. Координаты сцены — 1024×1024, точка = низ по центру.

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CAT_DECOR, L, depthZIndex, place, placeStyle, type LayoutOverrides, type Place } from '@/lib/hangarModel'
import Lottie from '@/components/lottie-player'
import LottieGems from '@/public/Lottie/LottieGems.json'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { CatFridgeModal } from '@/components/cat-fridge-modal'
import { CatDreamModal } from '@/components/cat-dream-modal'
import { getCatDreamState, seeCatDream, type CatDreamState } from '@/actions/cat-dreams'
import { CAT_DREAMS, CAT_DREAM_BY_ID, CAT_DREAMS_OVER, CAT_DREAMS_PER_NIGHT, type CatDream } from '@/lib/catDreams'
import { reportAchievement } from '@/lib/achievementsClient'
import { CAT_FOOD, catThinLevel, catFatVisualScale, catFatStage, liveFeedStreak, moscowToday, satietyAt, type CatFood, type CatFoodStock, type CatThin } from '@/lib/catFood'
import { bringCatHome, fixCatFridge, getCatRating, setCatName } from '@/actions/cat'
import { CatRatingModal } from '@/components/cat-rating-modal'
import { checkCatName, CAT_NAME_MAX } from '@/lib/catName'
import { useAchievementUnlockStore } from '@/store/use-achievement-unlock-store'
import { playSound, playJustClick, preloadSound, CASE_PRIZE_SOUND, CAT_MEW_SOUNDS, CAT_PURR_SOUND, CAT_BITE_SOUNDS, FRIDGE_OPEN_SOUND, FRIDGE_OPEN_VOLUME } from '@/lib/sound'

const CAT_PURR_CHANCE = 0.75
type Pose = 'happy' | 'peek' | 'walk-1' | 'walk-2' | 'walk-3' | 'eat' | 'eat-up' | 'eat-lick' | 'jump' | 'land' | 'sun' | 'sun-wink' | 'meow' | 'pet' | 'sniff' | 'sleep' | 'sit' | 'sit-half' | 'sit-closed' | 'sit-shy' | 'sit-thin' | 'sit-fat1' | 'sit-fat2'

// Размер позы в исходных пикселях (обрезка по картинке, до уменьшения).
const CAT_PX: Record<Pose, [number, number]> = {
    peek: [536, 651], 'walk-1': [811, 689], 'walk-2': [811, 689], 'walk-3': [811, 689], eat: [721, 656], 'eat-up': [721, 656], 'eat-lick': [721, 656], jump: [750, 715], land: [825, 671], sun: [892, 581], 'sun-wink': [891, 640], meow: [648, 750], pet: [611, 764], sniff: [632, 727],
    sleep: [672, 453], happy: [626, 755], sit: [626, 755], 'sit-half': [626, 755], 'sit-closed': [626, 755], 'sit-shy': [627, 635], 'sit-thin': [540, 751], 'sit-fat1': [699, 778], 'sit-fat2': [836, 762],
}
// Ходьба — 3 кадра Leonardo (docs/hangar/leonardo/cat-walk2-*): лапа вперёд → широкий шаг → лапы собраны.
// Кадры выровнены по голове, поэтому голова не дёргается — двигаются только лапы.
const WALK_FRAMES: Pose[] = ['walk-1', 'walk-2', 'walk-3']
const src = (p: Pose) => `/hangar/life/cat-${p}.webp`

// Точки сцены: у правой стойки ворот (далеко — мельче; слева от ворот стоит бочка) и картонка на полу перед ракетой.
// Котик выглядывает из-за стойки справа и бежит к картонке влево — все картинки отражены (нарисованы «вправо»).
const GATE = { x: 660, y: 660, k: 0.13 }
const BED_K = 0.13
const DEFAULT_BED = { x: 548, y: 852, k: BED_K } // по умолчанию; настоящее место — от коробки (bedOf)
const PATH = [GATE, { x: 640, y: 710, k: 0.112 }, { x: 595, y: 780, k: 0.12 }, DEFAULT_BED]
const WALK_S = 3.4
// Днём котик иногда гуляет по ангару: уходит к одной из точек пола, сидит там и возвращается на коробку.
// (505, 958) убрана: там котик садился перед брезентом №3 — теперь он садится левее и выше, на штаны;
// на флаге (№2) — левее (было 702): номер «2» закрывал котику голову
const STROLL_SPOTS = [{ x: 440, y: 882 }, { x: 640, y: 890 }, { x: 612, y: 726 }, { x: 412, y: 862 }]
// Перспектива: размер котика растёт к зрителю (ниже на полу) и уменьшается вдаль — как у коробки (BED_K на y 852).
// Горизонт пола ~ y 470: размер ∝ (y − 470), смягчено наполовину, чтобы менялся «чуть-чуть».
const kAt = (y: number) => Math.min(0.175, Math.max(0.085, BED_K * (0.5 + (0.5 * (y - 470)) / (852 - 470))))
// Гуляющий котик выше всего на полу (хлам, штаны, банки, флаг) — ниже вентилятора (900). Под столом компьютера —
// столешница и передние ножки рисуются поверх котика (DESK_FRONT_Z), задняя ножка вырезана из этой картинки и остаётся сзади.
const CAT_TOP_Z = 880
// наклон верха лежащей бочки (05-before: верхний край идёт от (80,24) к (260,1) — ~7° вверх вправо)
const BARREL_TILT = -8
const DESK_FRONT_Z = 885
const STROLL_SPEED = 85 // точек сцены в секунду
// Кормление: котик крупнее обычного ест минуту из большой миски, еда видна и убывает, рядом с миской стоит пакет молока.
const CAT_EAT_MS = 60_000
const EAT_K = 1.3
const EAT_PHRASE_MS = 3500
// Едим кадрами (Leonardo, cat-eat*.webp): голова в миске → подняла, жуёт → снова в миску → подняла → облизнулась.
// Кадры нарисованы на одном холсте по лапам; хвост ниже лап, поэтому котика опускаем на EAT_DROP (доля высоты холста), чтобы лапы стояли на полу.
const EAT_CYCLE: [Pose, number][] = [['eat', 1900], ['eat-up', 1500], ['eat', 1500], ['eat-up', 1300], ['eat-lick', 900], ['eat-up', 700]]
const EAT_DROP = '8%'
const EAT_PHRASES: Record<CatFood, string[]> = {
    milk: ['Лак-лак-лак 🥛', 'Молочко — топ!', 'Мрр, вкусно…', 'Ещё капельку…', 'Спасибо! 😻'],
    sausage: ['Ням-ням! 😋', 'Чав-чав…', 'Колбаска — база!', 'Мрр, вкусно…', 'Спасибо! 😻'],
    sourcream: ['Лак-лак 😋', 'Сметанка — топ!', 'Мрр, жирненько…', 'Ещё ложечку…', 'Спасибо! 😻'],
    fish: ['Рыбка! 😻', 'Хрум-хрум…', 'Вот это улов!', 'Мрр, вкусно…', 'Спасибо! 😻'],
}
// Что в миске: жидкое убывает (цвет гладинки), твёрдое откусывается; side — упаковка рядом с миской (высота / ширина).
const MEAL_LOOK: Record<CatFood, { liquid?: string; side?: { src: string; ratio: number } }> = {
    milk: { liquid: '#FFFFFF', side: { src: '/hangar/life/cat-milk.webp', ratio: 320 / 211 } },
    sourcream: { liquid: '#FBF3DC', side: { src: '/hangar/life/cat-sourcream.webp', ratio: 390 / 320 } },
    sausage: {},
    fish: {},
}
type Meal = { kind: CatFood; x: number; y: number; k: number; side: 1 | -1; done?: boolean }
const pct = (v: number) => `${(v / 1024) * 100}%`

function box(pose: Pose, at: { x: number; y: number; k: number }) {
    const [w, h] = CAT_PX[pose]
    return { left: pct(at.x - (w * at.k) / 2), top: pct(at.y - h * at.k), width: pct(w * at.k), height: pct(h * at.k) }
}

/** Моргание сидящего котика: открыты → полуприкрыты → закрыты → обратно, раз в 3–6 с, иногда дважды. */
function useBlink(active: boolean): Pose {
    const [pose, setPose] = useState<Pose>('sit')
    useEffect(() => {
        if (!active) return
        let alive = true
        const timers: ReturnType<typeof setTimeout>[] = []
        const at = (ms: number, p: Pose) => timers.push(setTimeout(() => alive && setPose(p), ms))
        const loop = () => {
            const wait = 3000 + Math.random() * 3000
            const twice = Math.random() < 0.25
            at(wait, 'sit-half'); at(wait + 70, 'sit-closed'); at(wait + 160, 'sit-half'); at(wait + 230, 'sit')
            if (twice) { at(wait + 380, 'sit-half'); at(wait + 450, 'sit-closed'); at(wait + 540, 'sit-half'); at(wait + 610, 'sit') }
            timers.push(setTimeout(() => alive && loop(), wait + (twice ? 700 : 300)))
        }
        loop()
        return () => { alive = false; timers.forEach(clearTimeout) }
    }, [active])
    return pose
}

/** Все позы лежат друг на друге, видна одна — смена позы без загрузки и мигания. */
// Худоба котика (lib/catFood.ts catThinLevel): пока нет картинок худых котиков (промпты — docs/hangar/cat-thin-prompts.md),
// котик сплющивается по ширине: 1 — худенький, 2 — высушенный. Когда картинки будут — подменять src по уровню здесь.
const ThinCtx = createContext<CatThin>(0)
// уровень 1 — своя картинка худенького котика (cat-sit-thin.webp, Leonardo), уровень 2 — она же, ещё уже; остальные позы — обычные, сплющенные
const THIN_SX = [1, 0.84, 0.66]
const THIN_SIT_SX = [1, 1, 0.86]
function CatImg({ pose, poses, flip }: { pose: Pose; poses: Pose[]; flip?: boolean }) {
    const thin = useContext(ThinCtx)
    return (
        <>
            {poses.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p} src={src(p)} alt="" draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none"
                    style={{ opacity: p === pose ? 1 : 0, transform: flip || (p === 'sit-thin' ? THIN_SIT_SX : THIN_SX)[thin] !== 1 ? `scaleX(${(flip ? -1 : 1) * (p === 'sit-thin' ? THIN_SIT_SX : THIN_SX)[thin]})` : undefined }} />
            ))}
        </>
    )
}

/** Мягкая тень под лапками (низ картинки котика), не прыгает вместе с ним. */
const CatShadow = () => (
    <span className="pointer-events-none absolute left-[12%] w-[76%] rounded-[50%]"
        style={{ bottom: '-3%', height: '12%', background: 'radial-gradient(closest-side, rgba(20,10,8,0.45), transparent)' }} />
)

function Bubble({ x, y, children, wrap = false }: { x: number; y: number; children: React.ReactNode; wrap?: boolean }) {
    return (
        <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-full" style={{ left: pct(x), top: pct(y), zIndex: 1160 }}>
            <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }}
                className={`${wrap ? 'w-max max-w-[40cqw] text-center leading-tight' : 'whitespace-nowrap leading-none'} rounded-2xl border-2 border-[#5A3A22] bg-[#FFF6E4] px-2.5 py-1 text-[3.2cqw] font-black text-[#5A3A22] shadow-md sm:text-[2.6cqw]`}>
                {children}
            </motion.div>
        </div>
    )
}

// Фразы котика — только «мяу» и «мурр» с разной интонацией, без человеческих слов (выбираются в момент реакции, не на каждый рендер).
const PHRASES = {
    meow: ['Мяу!', 'Мяу?', 'Мя-я-яу!', 'Мяу-мяу!', 'Мр-мяу!', 'МЯУ!', 'мяу…', 'Мяяяу?!', 'Мя!'],
    pet: ['Мрр-мрр', 'Мур-мур', 'Мурр…', 'Мур-р-р-р', 'Мрр!', 'мрр…'],
    happy: ['Мррр…', 'Мур-мур-мур', 'Мур-р-р…', 'Мрр-мяу', 'Мурмяу~'],
    hungry: ['Мяу… мяу…', 'Мя-я-у?..', 'Мяяяу…'],
}
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]

/** На телефоне ангар шире экрана (листается вбок): окно поверх ангара сдвигаем внутрь видимой части экрана.
 *  Возвращает ref и сдвиг в px для translateX. */
function useFitInView() {
    const boxRef = useRef<HTMLDivElement>(null)
    const [shift, setShift] = useState(0)
    useLayoutEffect(() => {
        const fit = () => {
            const el = boxRef.current
            if (!el) return
            const r = el.getBoundingClientRect()
            const left = r.left - shift, right = r.right - shift, pad = 10
            let d = 0
            if (right > window.innerWidth - pad) d = window.innerWidth - pad - right
            if (left + d < pad) d = pad - left
            if (Math.abs(d - shift) > 1) setShift(d)
        }
        fit()
        const sc = boxRef.current?.closest('.hangar-frame')
        sc?.addEventListener('scroll', fit, { passive: true })
        window.addEventListener('resize', fit)
        return () => { sc?.removeEventListener('scroll', fit); window.removeEventListener('resize', fit) }
    })
    return [boxRef, shift] as const
}

/** Сон котика: облако-мысль с загадкой над спящим котиком. Висит, пока не нажмут крестик;
 *  «Отгадать» — окно с цифровой клавиатурой (components/cat-dream-modal.tsx). Загадки — lib/catDreams.ts. */
function Dream({ x, y, dream, solved, left, canNext, joke, onSolve, onNext, onClose }: {
    x: number; y: number; dream: CatDream | null; solved: boolean; left: number | null; canNext: boolean; joke: string
    onSolve: () => void; onNext: () => void; onClose: () => void
}) {
    const [boxRef, shift] = useFitInView()
    return (
        <div ref={boxRef} className="absolute w-[62%]" style={{ left: pct(Math.min(Math.max(x, 330), 694)), top: pct(y), zIndex: 1185, maxWidth: 'calc(100vw - 20px)', transform: `translate(calc(-50% + ${shift}px), -100%)` }}>
            <motion.div key={dream?.id ?? 'none'} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="relative rounded-[22px] border-2 border-[#6E7BC4] bg-[#1B2140]/95 px-3 py-2.5 text-left shadow-[0_0_24px_rgba(140,160,255,0.35)]"
                style={{ transformOrigin: '20% 100%' }}>
                <div className="flex items-center gap-2">
                    <span className="flex-1 text-[10px] font-black uppercase tracking-wide text-[#AEB8FF] sm:text-[11px]">Котику снится загадка</span>
                    {left !== null && <span className="text-[10px] font-black text-[#AEB8FF] sm:text-[11px]">Снов на сегодня осталось {left}.</span>}
                    <button type="button" aria-label="Закрыть сон" onClick={onClose} className="-mr-1 -mt-0.5 rounded-md px-1 text-base font-black leading-none text-[#AEB8FF] hover:text-white">✕</button>
                </div>
                {dream ? (
                    <>
                        <p className="mt-1 text-sm font-bold leading-snug text-[#EEF0FF] sm:text-[15px]">{dream.q}</p>
                        {solved && <p className="mt-1.5 text-sm font-black leading-snug text-[#9EE8B0]">Разгадано: {dream.a}</p>}
                        {solved && !canNext && left === 0 && <p className="mt-1.5 text-sm font-bold leading-snug text-[#C9D0FF]">{joke}</p>}
                        <div className="mt-2 flex gap-2">
                            {!solved && <button type="button" onClick={onSolve} className="rounded-lg border-b-4 border-[#3E4A8C] bg-[#5865C9] px-2.5 py-1 text-xs font-black text-white active:border-b-0">Отгадать</button>}
                            {canNext && <button type="button" onClick={onNext} className="rounded-lg border-b-4 border-[#262E55] bg-[#323B6E] px-2.5 py-1 text-xs font-black text-[#C9D0FF] active:border-b-0">Другой сон</button>}
                        </div>
                    </>
                ) : (
                    <p className="mt-1 text-sm font-bold leading-snug text-[#EEF0FF] sm:text-[15px]">{joke}</p>
                )}
            </motion.div>
        </div>
    )
}

/** «Пузырьки» мысли: от низа облачка вниз к голове спящего котика (координаты ангара, не облачка —
 *  облачко прижато к середине и над котиком не стоит). */
function DreamDots({ x, y }: { x: number; y: number }) {
    const dots = [{ dx: 22, dy: -44, s: 13 }, { dx: 12, dy: -26, s: 9 }, { dx: 4, dy: -12, s: 6 }]
    return (
        <>
            {dots.map((d, i) => (
                <span key={i} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#6E7BC4] bg-[#1B2140]"
                    style={{ left: pct(x + d.dx), top: pct(y + d.dy), width: d.s, height: d.s, zIndex: 1185 }} />
            ))}
        </>
    )
}

/** Сердечки поднимаются над котиком. */
function Hearts({ x, y }: { x: number; y: number }) {
    return (
        <div className="pointer-events-none absolute" style={{ left: pct(x), top: pct(y), zIndex: 1160 }}>
            {[0, 1, 2, 3].map((i) => (
                <motion.span key={i} className="absolute text-[3.4cqw]" style={{ left: `${(i - 1.5) * 2.2}cqw` }}
                    initial={{ y: 0, opacity: 0, scale: 0.5 }} animate={{ y: '-7cqw', opacity: [0, 1, 0], scale: 1.1 }}
                    transition={{ duration: 1.3, delay: i * 0.18, ease: 'easeOut' }}>❤️</motion.span>
            ))}
        </div>
    )
}

/** Коробка, на которой живёт котик (Leonardo, docs/hangar/leonardo/cat-cardboard.png): котик сидит на её крышке. */
// Место коробки и холодильника — из редактора /test-hangar-layout (CAT_DECOR в lib/hangarModel.ts); котик сидит на крышке.
// слой элемента в CSS (как placeStyle) и центр окошка, зажатый так, чтобы окошко (до ~50% ширины) не вылезало за край ангара
const zOf = (p: Place) => Math.round(p.z * 10) + 10
const panelX = (x: number) => Math.min(Math.max(x, 262), 762)
const bedOf = (b: Place) => ({ x: b.x - 6, y: b.y - 52, k: BED_K * (b.w / 150) })
// Где голова котика на картинке позы: [центр головы между ушами по ширине, кончики ушей по высоте] — доли картинки.
// Полоска сытости ставится по ним, а не по центру картинки (у сидящего котика хвост слева, голова правее середины).
const HEAD: Partial<Record<Pose, [number, number]>> = {
    sit: [0.57, 0], 'sit-half': [0.57, 0], 'sit-closed': [0.57, 0], happy: [0.57, 0], 'sit-shy': [0.6, 0], meow: [0.5, 0], pet: [0.58, 0],
    sniff: [0.52, 0], 'sit-thin': [0.59, 0], 'sit-fat1': [0.55, 0], 'sit-fat2': [0.52, 0], sun: [0.73, 0], 'sun-wink': [0.66, 0], land: [0.73, 0], eat: [0.879, 0.364], 'eat-up': [0.58, 0.027], 'eat-lick': [0.539, 0], sleep: [0.78, 0.05],
}
/** Точка над ушами котика в координатах сцены: поза, место (низ по центру), масштаб, отражение, наклон и сплющивание (на бочке). */
function headTop(pose: Pose, at: { x: number; y: number; k: number }, flip = false, tilt = 0, sy = 1) {
    const [w, h] = CAT_PX[pose]
    const [hx, hy] = HEAD[pose] ?? [0.5, 0]
    const dx = ((flip ? 1 - hx : hx) - 0.5) * w * at.k, dy = -(1 - hy) * h * at.k * sy
    const r = (tilt * Math.PI) / 180
    return { x: at.x + dx * Math.cos(r) - dy * Math.sin(r), y: at.y + dx * Math.sin(r) + dy * Math.cos(r) }
}
/** Маленькая полоска сытости над головой котика: всегда горизонтальная, зелёная → жёлтая → красная, голодный — мигает. */
function SatietyBar({ x, y, v }: { x: number; y: number; v: number }) {
    const color = v > 0.6 ? '#78C93C' : v > 0.35 ? '#F2C35B' : '#E5534B'
    return (
        <span className={`pointer-events-none absolute block overflow-hidden rounded-full border-[0.18cqw] border-[#2A1B12] bg-[#2A1B12]/80 ${v <= 0.35 ? 'animate-pulse' : ''}`}
            style={{ left: pct(x), top: pct(y - 6), width: '6cqw', height: '0.85cqw', zIndex: 1150, transform: 'translate(-50%, -100%)' }} title={`Сытость котика: ${Math.round(v * 100)}%`}>
            <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(6, v * 100)}%`, background: color }} />
        </span>
    )
}

function Cardboard({ p }: { p: Place }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/hangar/life/cat-cardboard.webp" alt="" draggable={false} className="pointer-events-none absolute select-none"
            // в тон соседнего хлама у стены: темнее и чуть менее рыжая
            // коробка лежит на полу плоско: слой — по её дальнему краю, чтобы котик, проходя за ней, всегда был поверх
            style={{ ...placeStyle(p), zIndex: depthZIndex(p.y - p.h), filter: 'sepia(0.35) brightness(0.62) saturate(0.95) contrast(0.95) drop-shadow(1px 3px 2px rgba(20,10,8,0.5))' }} />
    )
}

/** Мини-холодильник котика рядом с коробкой (Leonardo, cat-fridge). Сначала он сломан — чинится за FRIDGE_COST рубинов
 *  (actions/cat.ts fixCatFridge, user_progress.cat_fridge_fixed). Сломанный — cat-fridge-broken.webp. На пустой бумажке починенного — подпись кодом (потом имя котика).
 *  Бумажка на картинке: 66–92% по ширине, 37–56% по высоте. */
export const FRIDGE_COST = 25 // рубинов (gems) — на жёлтой кнопке розовый рубин читается лучше монет
function Fridge({ p, fixed, onClick, justFixed }: { p: Place; fixed: boolean; onClick?: () => void; justFixed?: boolean }) {
    return (
        <button type="button" disabled={!onClick} onClick={onClick} aria-label={fixed ? 'Холодильник котика' : 'Сломанный холодильник'}
            className={`absolute select-none ${onClick ? 'cursor-pointer' : 'pointer-events-none'}`}
            style={{ ...placeStyle(p), animation: justFixed ? 'hangar-pop .6s ease-out' : undefined }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fixed ? '/hangar/life/cat-fridge.webp' : '/hangar/life/cat-fridge-broken.webp'} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ filter: 'drop-shadow(1px 3px 2px rgba(20,10,8,0.5))' }} />
            {fixed && (
                // на бумажке — мордочка котика простым карандашом (как ребёнок нарисовал)
                <svg className="absolute" viewBox="0 0 40 30" style={{ left: '68%', top: '38.5%', width: '22%', height: '17%', rotate: '-4deg' }}
                    fill="none" stroke="#6A6A72" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 11 L12 4 L17 8 Q20 7 23 8 L28 4 L29 11 Q31 18 25 23 Q20 26 15 23 Q9 18 11 11 Z" />
                    <path d="M16 13.5 v1.2 M24 13.5 v1.2" strokeWidth="2" />
                    <path d="M19 17 L20 18 L21 17 M20 18 Q18.5 20 17 19 M20 18 Q21.5 20 23 19" strokeWidth="1.2" />
                    <path d="M9 16 L4 15 M9 18 L4 19.5 M31 16 L36 15 M31 18 L36 19.5" strokeWidth="1" />
                </svg>
            )}
        </button>
    )
}

/** Табличка с именем котика — стоит на крыше холодильника на двух ножках. Нет имени — «Назови котика ✏️». */
function NameSign({ fr, name, onClick, rank = null, onRank }: { fr: Place; name: string | null; onClick?: () => void; rank?: number | null; onRank?: () => void }) {
    return (
        <div className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center" style={{ left: pct(Math.min(Math.max(fr.x - 6, 105), 919)), top: pct(fr.y - fr.h + 12), zIndex: zOf(fr) + 1 }}>
            {/* место котика в рейтинге: маленькая кнопка над табличкой, нажал — таблица рейтинга */}
            {rank !== null && onRank && (
                <button type="button" onClick={onRank} aria-label={`Рейтинг котиков, место ${rank}`}
                    className="mb-[0.9cqw] flex shrink-0 cursor-pointer items-center gap-[0.4cqw] rounded-[0.8cqw] border-[0.35cqw] border-[#5A3A22] px-[1cqw] py-[0.3cqw] font-black leading-none text-[#5A3A22] active:translate-y-[0.5cqw] active:!shadow-none"
                    style={{ fontSize: '2.1cqw', background: 'linear-gradient(180deg,#FFF6E4,#EAD9B6)', boxShadow: '0 0.5cqw 0 #3B2412', rotate: '-2deg' }}>
                    <svg viewBox="0 0 24 24" className="h-[1.2em] w-[1.2em]" fill="#E3B95A" stroke="#5A3A22" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
                        <path d="M7 3h10v6a5 5 0 0 1-10 0z" />
                        <path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3" fill="none" />
                        <path d="M10.5 14h3v3h-3z" />
                        <rect x="7.5" y="17" width="9" height="3.5" rx="1" />
                    </svg>
                    {rank}
                </button>
            )}
            <button type="button" disabled={!onClick} onClick={onClick} aria-label={name ? `Котика зовут ${name}` : 'Назови котика'}
                className={`flex flex-col items-center ${onClick ? 'cursor-pointer' : 'pointer-events-none'}`}>
                <span className="whitespace-nowrap rounded-[0.8cqw] border-[0.35cqw] border-[#5A3A22] px-[1.2cqw] py-[0.35cqw] font-black leading-none shadow-md"
                    style={{ background: 'linear-gradient(180deg,#FFF6E4,#EAD9B6)', color: name ? '#5A3A22' : '#8C6A44', fontSize: name ? '2.1cqw' : '1.7cqw', rotate: '-2deg' }}>
                    {name ?? 'Назови котика ✏️'}
                </span>
                {/* две ножки-подпорки */}
                <span className="flex w-[60%] justify-between">
                    <span className="block h-[1.6cqw] w-[0.45cqw] rounded-b bg-[#5A3A22]" />
                    <span className="block h-[1.6cqw] w-[0.45cqw] rounded-b bg-[#5A3A22]" />
                </span>
            </button>
        </div>
    )
}

/** Окошко «Как назовём котика?»: поле ввода + «Готово». */
function NamePanel({ fr, initial, onSave, onClose }: { fr: Place; initial: string; onSave: (name: string) => Promise<string | null>; onClose: () => void }) {
    const [v, setV] = useState(initial)
    const [err, setErr] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const save = async () => {
        const c = checkCatName(v)
        if (!c.ok) { setErr(c.error); return }
        setBusy(true)
        const e = await onSave(c.name)
        setBusy(false)
        if (e) setErr(e)
    }
    const [boxRef, shift] = useFitInView()
    return (
        <div ref={boxRef} className="absolute" style={{ left: pct(panelX(fr.x - 60)), top: pct(fr.y - fr.h - 22), zIndex: 1185, transform: `translate(calc(-50% + ${shift}px), -100%)` }}>
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                className="w-[48cqw] rounded-2xl border-2 border-[#4A3A14] bg-[#151F23] p-[2cqw] text-center shadow-xl sm:w-[38cqw]">
                <div className="text-[3.2cqw] font-black text-[#F2C35B] sm:text-[2.6cqw]">Как назовём котика?</div>
                <input value={v} maxLength={CAT_NAME_MAX} autoFocus placeholder="Мурзик"
                    onChange={(e) => { setV(e.target.value); setErr(null) }}
                    onKeyDown={(e) => { if (e.key === 'Enter') void save() }}
                    className="mt-[1.2cqw] w-full rounded-xl border-2 border-[#2A363C] bg-[#0F171B] px-[1.6cqw] py-[1cqw] text-center text-[3.4cqw] font-black text-white outline-none focus:border-[#F2C35B] sm:text-[2.6cqw]" />
                {err && <div className="mt-[0.8cqw] text-[2.6cqw] font-bold text-[#FF8A80] sm:text-[2cqw]">{err}</div>}
                <div className="mt-[1.4cqw] flex gap-[1.2cqw]">
                    <button type="button" onClick={onClose}
                        className="flex-1 rounded-xl border-b-4 border-[#0E1418] bg-[#26333B] py-[1cqw] text-[2.8cqw] font-black text-[#C9D3D9] active:border-b-0 sm:text-[2.2cqw]">
                        Потом
                    </button>
                    <button type="button" onClick={() => void save()} disabled={busy}
                        className="flex-[1.4] rounded-xl border-b-4 border-[#B8862E] bg-[#FFE58A] py-[1cqw] text-[2.8cqw] font-black text-[#3A2A08] active:border-b-0 disabled:opacity-60 sm:text-[2.2cqw]">
                        Готово
                    </button>
                </div>
            </motion.div>
        </div>
    )
}

/** Окошко «Починить холодильник за 25 рубинов» над холодильником. */
function FridgePanel({ fr, pending, noCoins, onFix, onClose }: { fr: Place; pending: boolean; noCoins: boolean; onFix: () => void; onClose: () => void }) {
    return (
        <div className="absolute -translate-x-1/2 -translate-y-full" style={{ left: pct(panelX(fr.x - 40)), top: pct(fr.y - fr.h - 8), zIndex: 1185 }}>
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                className="w-[44cqw] rounded-2xl border-2 border-[#4A3A14] bg-[#151F23] p-[2cqw] text-center shadow-xl sm:w-[36cqw]">
                <div className="text-[3.2cqw] font-black text-[#F2C35B] sm:text-[2.6cqw]">Холодильник сломан</div>
                <div className="mt-[0.6cqw] text-[2.7cqw] font-bold leading-snug text-[#C9D3D9] sm:text-[2.2cqw]">
                    {noCoins ? 'Не хватает рубинов — реши ещё задач, амиго!' : 'Котику негде хранить молоко. Починим?'}
                </div>
                <div className="mt-[1.4cqw] flex gap-[1.2cqw]">
                    <button type="button" onClick={onClose}
                        className="flex-1 rounded-xl border-b-4 border-[#0E1418] bg-[#26333B] py-[0.8cqw] text-[2.8cqw] font-black text-[#C9D3D9] active:border-b-0 sm:text-[2.2cqw]">
                        Потом
                    </button>
                    <button type="button" onClick={onFix} disabled={pending}
                        className="flex flex-[1.4] flex-col items-center justify-center rounded-xl border-b-4 border-[#B8862E] bg-[#FFE58A] py-[0.8cqw] font-black leading-none text-[#3A2A08] active:border-b-0 disabled:opacity-60">
                        <span className="text-[2.8cqw] sm:text-[2.2cqw]">Починить</span>
                        <span className="flex items-center text-[3.2cqw] sm:text-[2.6cqw]">
                            {FRIDGE_COST}
                            {/* тот же рубин, что в шапке приложения (components/user-progress.tsx) */}
                            <Lottie animationData={LottieGems} className="-my-[1cqw] ml-[0.4cqw] h-[4.6cqw] w-[4.6cqw] sm:h-[3.8cqw] sm:w-[3.8cqw]" />
                        </span>
                    </button>
                </div>
            </motion.div>
        </div>
    )
}

/** Коробка Шрёдингера (Leonardo: docs/hangar/leonardo/cat-sbox-*): три кадра выровнены по коробке — открытая пустая,
 *  закрытая (котик внутри) и с выглядывающим котиком. Закрывается/открывается с отскоком. */
function SchrodingerBox({ p, state, onOpen }: { p: Place; state: 'idle' | 'closed' | 'peek' | 'sleep'; onOpen?: () => void }) {
    const src = state === 'closed' ? 'closed' : state === 'peek' ? 'peek' : 'open'
    return (
        <button type="button" disabled={!onOpen} onClick={onOpen} aria-label={onOpen ? 'Открыть коробку' : 'Коробка'}
            className={`absolute select-none ${onOpen ? 'cursor-pointer' : 'pointer-events-none'}`}
            // поверх хлама на полу (штаны, банки), как и сам котик
            style={{ ...placeStyle(p), zIndex: depthZIndex(p.y) }}>
            {(['open', 'closed', 'peek'] as const).map((k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <motion.img key={k} src={`/hangar/life/cat-sbox-${k}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full"
                    style={{ filter: 'drop-shadow(1px 3px 2px rgba(20,10,8,0.5))', transformOrigin: '50% 100%' }}
                    animate={{ opacity: src === k ? 1 : 0, scaleY: src === k ? [0.86, 1.06, 1] : 1 }}
                    transition={{ opacity: { duration: 0.08 }, scaleY: { duration: 0.35 } }} />
            ))}
            {onOpen && (
                // мигающий «?» — коробку можно открыть
                <span className="absolute left-1/2 top-[8%] -translate-x-1/2 animate-pulse rounded-full bg-[#FFE58A] px-[0.8cqw] text-[2.4cqw] font-black text-[#3A2A08] shadow">?</span>
            )}
        </button>
    )
}

// Передняя стенка миски (cat-bowl.webp): всё ниже нижней дуги овала отверстия (центр 50,5% / 31%, радиусы 38,3% / 26% картинки)
const BOWL_FRONT_CLIP = (() => {
    const pts: string[] = ['0% 31%']
    for (let a = 0; a <= 180; a += 10) {
        const r = (a * Math.PI) / 180
        pts.push(`${(50.5 + 38.3 * Math.cos(r)).toFixed(1)}% ${(31 + 26 * Math.sin(r)).toFixed(1)}%`)
    }
    pts.push('100% 31%', '100% 100%', '0% 100%')
    return `polygon(${pts.join(',')})`
})()

/** Миска перед мордочкой котика: еда убывает за CAT_EAT_MS, у молока рядом стоит пакет. */
function MealBowl({ meal }: { meal: Meal }) {
    const catW = CAT_PX.eat[0] * meal.k
    const w = catW * 0.5
    const h = w * (199 / 320)
    const cx = meal.x + meal.side * catW * 0.47
    const top = meal.y + 8 - h
    const anim = { animationDuration: `${CAT_EAT_MS}ms` }
    const look = MEAL_LOOK[meal.kind]
    const fade = { initial: { opacity: 0 }, animate: { opacity: meal.done ? 0 : 1 }, transition: { duration: meal.done ? 1.2 : 0.3, delay: meal.done ? 1.2 : 0 } }
    const bowlBox = { left: pct(cx - w / 2), top: pct(top), width: pct(w), height: pct(h) }
    return (
        <>
            {/* задняя половина миски, еда и пакет — позади котика: голова лежит поверх них, внутри миски */}
            <motion.div className="pointer-events-none absolute inset-0" style={{ zIndex: CAT_TOP_Z - 1 }} {...fade}>
                {look.side && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={look.side.src} alt="" draggable={false} className="absolute select-none"
                        style={{ left: pct(cx + meal.side * w * 0.72 - w * 0.26), top: pct(top + h * 0.62 - w * 0.52 * look.side.ratio), width: pct(w * 0.52) }} />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hangar/life/cat-bowl.webp" alt="" draggable={false} className="absolute select-none" style={bowlBox} />
                {look.liquid ? (
                    <span className="cat-milk-sip absolute rounded-[50%] border border-[#D9D2C0]"
                        style={{ ...anim, left: pct(cx - w * 0.33), top: pct(top + h * 0.21), width: pct(w * 0.66), height: pct(h * 0.42), background: `radial-gradient(closest-side, ${look.liquid} 40%, #F4EEDD)` }} />
                ) : (
                    // твёрдая еда лежит на дне миски: обрезана по овалу отверстия, наружу не вылезает; котик откусывает со стороны мордочки
                    <span className="absolute overflow-hidden rounded-[50%]" style={{ left: pct(cx - w * 0.34), top: pct(top + h * 0.15), width: pct(w * 0.68), height: pct(h * 0.42) }}>
                        <span className="absolute block" style={{ left: '12%', top: '22%', width: '76%', transform: `scaleX(${meal.side}) rotate(-6deg)` }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={CAT_FOOD[meal.kind].src} alt="" draggable={false} className="cat-sausage-bite block w-full select-none" style={anim} />
                        </span>
                    </span>
                )}
            </motion.div>
            {/* передняя стенка миски (всё ниже нижнего края отверстия) — перед котиком: мордочка выглядывает над ней */}
            <motion.div className="pointer-events-none absolute inset-0" style={{ zIndex: CAT_TOP_Z + 1 }} {...fade}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hangar/life/cat-bowl.webp" alt="" draggable={false} className="absolute select-none" style={{ ...bowlBox, clipPath: BOWL_FRONT_CLIP }} />
            </motion.div>
        </>
    )
}

/** Колбаска (Leonardo, cat-sausage). */
const Sausage = ({ size = 9 }: { size?: number }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/hangar/life/cat-sausage.webp" alt="" draggable={false} className="block select-none" style={{ width: `${size}cqw` }} />
)

export function HangarCat({ stage, bare, night, onHome, fridgeFixed = false, catName = null, layout, desk, barrel, catFood, demo, sboxDone = false, asleep = false, away = false, fedAt = null, returnFrom = null }: {
    stage: number
    /** Мыши грабят сундук: котик спит (днём тоже), холодильник закрыт до конца сцены. */
    asleep?: boolean
    /** Котик сидит с пойманной мышкой в другом месте (components/hangar-mice.tsx): на коробке его нет, не гуляет. */
    away?: boolean
    /** Откуда котик идёт к коробке, когда отпустил мышку (место, где он сидел с ней): идёт пешком, а не телепортируется. */
    returnFrom?: { x: number; y: number } | null
    /** Когда кормили последний раз (сытость над котиком убывает за сутки). */
    fedAt?: string | null
    /** Ачивка «Кот Шрёдингера» уже получена: коробки больше нет, котик в неё не ходит (сцена — один раз). */
    sboxDone?: boolean
    /** Тестовые страницы: котик сразу и по кругу запрыгивает на бочку (/test-cat-barrel) или в коробку Шрёдингера (/test-cat-sbox). */
    demo?: 'barrel' | 'sbox'
    /** Лежащая бочка (№13, пока не починена) — любимое место: котик запрыгивает на неё и греется на солнце. */
    barrel?: Place | null
    /** Еда в холодильнике (user_progress.cat_milk / cat_sausage / cat_sourcream / cat_fish). */
    catFood?: CatFoodStock
    /** Стол с компьютером (№7): место и картинка без задней ножки — котик любит лежать под ним. */
    desk?: { src: string; p: Place } | null
    /** Расстановка из редактора (коробка и холодильник котика). */
    layout?: LayoutOverrides | null
    /** Имя котика (user_progress.cat_name). */
    catName?: string | null
    /** Холодильник котика починен (user_progress.cat_fridge_fixed). */
    fridgeFixed?: boolean
    /** Превью на плитке: без нажатий и облачков. */
    bare?: boolean
    night?: boolean
    /** Тестовая страница: без сервера. */
    onHome?: () => void
}) {
    // фаза на клиенте: stage с сервера → peek / home; в момент «приручения» — choice → lure → walk → home
    const [phase, setPhase] = useState<'peek' | 'choice' | 'lure' | 'walk' | 'home'>(stage >= 2 ? 'home' : 'peek')
    const [lure, setLure] = useState<'pet' | 'sausage'>('pet')
    const [step, setStep] = useState(0)
    // ky — по какой глубине пола считать размер (котик на бочке стоит выше пола, но размер — как у бочки),
    // perch — сидит на бочке и греется, jump — сейчас прыгает (вверх на бочку или вниз)
    const [stroll, setStroll] = useState<{ x: number; y: number; walking: boolean; flip: boolean; dur: number; under?: boolean; ky?: number; k?: number; eat?: boolean; perch?: boolean; jump?: boolean; crouch?: boolean; land?: boolean } | null>(null)
    const [wink, setWink] = useState(false)
    const strollingRef = useRef(false)
    // стол — через ref: объект desk новый на каждой перерисовке ангара, в зависимостях эффекта прогулки он сбрасывал
    // таймеры, и котик оставался в позе ходьбы («ходил на месте»)
    const deskRef = useRef(desk)
    deskRef.current = desk
    const barrelRef = useRef(barrel)
    barrelRef.current = barrel
    const bedRef = useRef<{ x: number; y: number; k: number; floorY: number } | null>(null)
    // Коробка Шрёдингера: idle — открыта и пуста; closed — котик внутри, закрыта («спит или нет?»);
    // peek — открыли, котик выглядывает; sleep — открыли, котик спит внутри (Zzz), потом выглядывает.
    const [sbox, setSbox] = useState<'idle' | 'closed' | 'peek' | 'sleep'>('idle')
    const sboxStateRef = useRef(sbox) // котик в коробке: домик пуст, мурлыкать там некому
    sboxStateRef.current = sbox
    const [sboxSay, setSboxSay] = useState<string | null>(null)
    const returnFromRef = useRef(returnFrom)
    returnFromRef.current = returnFrom
    const wasAway = useRef(false)
    const [lockSay, setLockSay] = useState<string | null>(null)
    // сытость считаем только в браузере (время клиента) и раз в минуту обновляем
    const [satiety, setSatiety] = useState<number | null>(null)
    const [thin, setThin] = useState<CatThin>(0)
    const thinRef = useRef<CatThin>(0)
    thinRef.current = thin
    const fatStageRef = useRef(0) // толстый котик не гуляет (слишком тяжёлый), только сидит на коробке
    useEffect(() => {
        if (stage < 2) return
        const upd = () => { setSatiety(satietyAt(fedAt)); setThin(catThinLevel(fedAt)) }
        upd()
        const t = setInterval(upd, 60_000)
        return () => clearInterval(t)
    }, [fedAt, stage])
    // покормили — полоска не прыгает сразу: стоит на прежнем значении, пока котик не начнёт есть, и за CAT_EAT_MS поднимается до нового (from → to)
    const [fill, setFill] = useState<{ from: number; to: number; start: number | null } | null>(null)
    const [, setTick] = useState(0)
    // коробка Шрёдингера — один раз: открыли сами (ачивка «Кот Шрёдингера») — котик выпрыгнул, коробка исчезла навсегда
    const [sboxGone, setSboxGone] = useState(sboxDone)
    const sboxGoneRef = useRef(sboxGone)
    sboxGoneRef.current = sboxGone
    const sboxOpenedByUser = useRef(false)
    const sboxRef = useRef<Place | null>(null)
    const sboxResume = useRef<(() => void) | null>(null) // продолжение прогулки после открытия: выпрыгнуть и домой
    // покормили — котик спрыгивает с коробки, ест из миски и возвращается (задаётся в эффекте прогулки)
    const eatNowRef = useRef<(() => void) | null>(null)
    // чем кормим; если котик сейчас гуляет — поест, как только вернётся на коробку
    const eatKindRef = useRef<CatFood | null>(null)
    const [meal, setMeal] = useState<Meal | null>(null)
    const [eatPose, setEatPose] = useState<Pose>('eat')
    const eating = !!stroll?.eat
    useEffect(() => {
        if (!eating) return
        let i = 0, t: ReturnType<typeof setTimeout>
        CAT_BITE_SOUNDS.forEach(preloadSound)
        // тихий кусочек записи на каждый кадр с едой: голова в миске и жуёт (не на облизывании)
        const tick = () => {
            const pose = EAT_CYCLE[i][0]
            setEatPose(pose)
            if (pose !== 'eat-lick' && i < 4) playSound(CAT_BITE_SOUNDS[Math.floor(Math.random() * CAT_BITE_SOUNDS.length)], 0.18)
            t = setTimeout(() => { i = (i + 1) % EAT_CYCLE.length; tick() }, EAT_CYCLE[i][1])
        }
        tick()
        return () => clearTimeout(t)
    }, [eating])
    useEffect(() => {
        if (!fill) return
        if (meal && !meal.done && fill.start === null) { setFill({ ...fill, start: Date.now() }); return }
        if (!meal && fill.start !== null) { setFill(null); return }
        if (fill.start === null) { const t = setTimeout(() => setFill(null), 90_000); return () => clearTimeout(t) } // котик так и не поел — не держим
        const t = setInterval(() => setTick((n) => n + 1), 400)
        return () => clearInterval(t)
    }, [fill, meal])
    const shownSatiety = fill ? (fill.start === null ? fill.from : fill.from + (fill.to - fill.from) * Math.min(1, (Date.now() - fill.start) / CAT_EAT_MS)) : satiety
    const busyRef = useRef(false) // котик занят едой — новую прогулку не начинать
    strollingRef.current = !!stroll?.walking
    const [react, setReact] = useState<'pet' | 'meow' | 'happy' | null>(null)
    // ночью: тап по спящему котику — ему снится загадка (не исчезает сама). За ночь — не больше 5 разных загадок.
    const [dreamOn, setDreamOn] = useState(false)
    const [dreamId, setDreamId] = useState<number | null>(null)
    const [dreamSt, setDreamSt] = useState<CatDreamState | null>(null)
    const [dreamModal, setDreamModal] = useState(false)
    const [dreamJoke, setDreamJoke] = useState(CAT_DREAMS_OVER[0])
    // какие загадки могут присниться: неразгаданные; если сны этой ночи кончились — только уже показанные сегодня
    const dreamPool = (st: CatDreamState | null) => {
        const solved = new Set(st?.solved ?? [])
        const tonight = new Set(st?.tonight ?? [])
        const limit = st ? st.left <= 0 : false
        const ok = (id: number) => !limit || tonight.has(id)
        let ids = CAT_DREAMS.map((d) => d.id).filter((id) => !solved.has(id) && ok(id))
        if (!ids.length && !limit) ids = CAT_DREAMS.map((d) => d.id) // всё разгадано — снится что угодно
        return ids
    }
    const showDream = async (st: CatDreamState | null, cur: number | null) => {
        setDreamJoke(CAT_DREAMS_OVER[Math.floor(Math.random() * CAT_DREAMS_OVER.length)])
        const ids = dreamPool(st).filter((id) => id !== cur)
        const id = ids.length ? ids[Math.floor(Math.random() * ids.length)] : null
        if (id === null) { setDreamId(cur !== null && dreamPool(st).includes(cur) ? cur : null); return }
        if (onHome) { // демо-ангар: без сервера, счётчик ночи — здесь
            const base = st ?? { solved: [], tonight: [], left: CAT_DREAMS_PER_NIGHT }
            const tonight = base.tonight.includes(id) ? base.tonight : [...base.tonight, id]
            setDreamSt({ ...base, tonight, left: Math.max(0, CAT_DREAMS_PER_NIGHT - tonight.length) })
            setDreamId(id)
            return
        }
        const r = await seeCatDream(id).catch(() => ({ ok: false, state: st }))
        if (r.state) setDreamSt(r.state)
        setDreamId(r.ok ? id : null)
    }
    const openDream = async () => {
        setDreamOn(true)
        let st = dreamSt
        if (!st && !onHome) { st = await getCatDreamState().catch(() => null); setDreamSt(st) }
        await showDream(st, null)
    }
    const nextDream = () => { void showDream(dreamSt, dreamId) }
    const setDreamIdx = (v: null) => { setDreamOn(false); setDreamId(v) }
    useEffect(() => { if (!night) setDreamIdx(null) }, [night])
    const [meowShown, setMeowShown] = useState(true)
    const reactKey = useRef(0)
    const [say, setSay] = useState('')
    const router = useRouter()
    const [fridgeOk, setFridgeOk] = useState(fridgeFixed)
    const st = fridgeOk ? 'a' : 'b'
    const boxP = place(layout, st, 'cat-box', CAT_DECOR[1][st])
    const frP = place(layout, st, 'cat-fridge', CAT_DECOR[0][st])
    // Коробка Шрёдингера не ломается — в редакторе её могли сдвинуть на любой вкладке («Сломано» или «Починено»):
    // берём ту, где место отличается от исходного (сначала вкладку текущего состояния холодильника).
    const sbP = (() => {
        const def = CAT_DECOR[2].a
        const moved = (q: Place) => q.x !== def.x || q.y !== def.y || q.w !== def.w || q.h !== def.h || (q.rot ?? 0) !== 0
        const mine = place(layout, st, 'cat-sbox', def)
        if (moved(mine)) return mine
        const other = place(layout, st === 'a' ? 'b' : 'a', 'cat-sbox', def)
        return moved(other) ? other : mine
    })()
    const BED = bedOf(boxP)
    bedRef.current = { ...BED, floorY: boxP.y }
    sboxRef.current = sbP
    // Котик всегда поверх проводов (предмет 5): над ними он идёт по слою не ниже слоя проводов, пока стоит над ними по горизонтали
    const wiresPl = [place(layout, 'b', '5', L['5'].b), place(layout, 'a', '5', L['5'].a)]
    const wiresOver = (cx: number) => {
        let z = 0
        for (const w of wiresPl) if (Math.abs(cx - w.x) <= w.w / 2 + 40) z = Math.max(z, zOf(w) + 1)
        return z
    }
    const catZ = Math.max(zOf(boxP), zOf(frP), wiresOver(boxP.x)) + 1 // котик на коробке — всегда впереди неё, холодильника и проводов (объект 5)
    // реакция + фраза одним махом; голодный котик (холодильник сломан) иногда просит молока
    const doReact = (r: 'pet' | 'meow' | 'happy') => {
        reactKey.current++
        setSay(r === 'meow' && !fridgeOk && Math.random() < 0.4 ? pick(PHRASES.hungry) : pick(PHRASES[r]))
        setReact(r)
    }
    // Нажали на котика: чаще мурчит, иногда мяукает; подпись и звук совпадают
    const petCat = () => {
        const purr = Math.random() < CAT_PURR_CHANCE
        doReact(purr ? (Math.random() < 0.5 ? 'pet' : 'happy') : 'meow')
        playSound(purr ? CAT_PURR_SOUND : pick(CAT_MEW_SOUNDS))
    }
    useEffect(() => {
        if (bare || stage < 1) return
        ;[CAT_PURR_SOUND, ...CAT_MEW_SOUNDS, FRIDGE_OPEN_SOUND].forEach((s) => preloadSound(s))
    }, [bare, stage])
    const [fridgeOpen, setFridgeOpen] = useState(false)
    const [fridgeBusy, setFridgeBusy] = useState(false)
    const [noCoins, setNoCoins] = useState(false)
    const [fridgeJust, setFridgeJust] = useState(false)
    // открытый холодильник (окно с полками) и сколько еды куплено
    const [shopOpen, setShopOpen] = useState(false)
    const [food, setFood] = useState<CatFoodStock>(catFood ?? { milk: 0, sausage: 0, sourcream: 0, fish: 0 })
    useEffect(() => { if (catFood) setFood(catFood) }, [catFood?.milk, catFood?.sausage, catFood?.fedDate, catFood?.streak, catFood?.fat])
    useEffect(() => { if (fridgeFixed) setFridgeOk(true) }, [fridgeFixed])
    const [name, setName] = useState<string | null>(catName)
    // рейтинг котиков: место показываем плашкой рядом с холодильником, нажал — таблица (не на тестовых страницах)
    const [rank, setRank] = useState<{ place: number; total: number } | null>(null)
    const [ratingOpen, setRatingOpen] = useState(false)
    useEffect(() => {
        if (bare || onHome || stage < 2) return
        getCatRating().then((r) => { if (r.myPlace !== null) setRank({ place: r.myPlace, total: r.total }) }).catch(() => {})
    }, [bare, onHome, stage, food.fat])
    const [nameOpen, setNameOpen] = useState(false)
    useEffect(() => { if (catName) setName(catName) }, [catName])
    const saveName = async (n: string): Promise<string | null> => {
        const r = onHome ? { ok: true, name: n, error: undefined } : await setCatName(n)
        if (!r.ok) return r.error ?? 'Не получилось'
        setName(r.name ?? n); setNameOpen(false); playSound(CASE_PRIZE_SOUND)
        doReact('happy')
        if (!onHome) router.refresh()
        return null
    }
    const fixFridge = async () => {
        playJustClick()
        setFridgeBusy(true)
        const r = onHome ? { ok: true } : await fixCatFridge()
        setFridgeBusy(false)
        if (!r.ok) { setNoCoins(true); return }
        setFridgeOk(true); setFridgeOpen(false); setFridgeJust(true); playSound(CASE_PRIZE_SOUND)
        setTimeout(() => setFridgeJust(false), 1500)
        if (!onHome) router.refresh()
    }

    useEffect(() => { if (stage >= 2) setPhase((p) => (p === 'peek' ? 'home' : p)) }, [stage])

    // у входа «Мяу?» то появляется, то пропадает — каждый раз немного по-разному
    const PEEK = ['Мяу?', 'Мяу…', 'Мя?', 'Мяу-мяу?', 'Мя-я-у?']
    const [peekSay, setPeekSay] = useState('Мяу?')
    useEffect(() => { if (meowShown) setPeekSay((p) => (Math.random() < 0.5 ? 'Мяу?' : PEEK[Math.floor(Math.random() * PEEK.length)] || p)) }, [meowShown])
    useEffect(() => {
        if (phase !== 'peek') return
        const t = setInterval(() => setMeowShown((v) => !v), 2600)
        return () => clearInterval(t)
    }, [phase])

    // кадры ходьбы
    useEffect(() => {
        if (phase !== 'walk' && !stroll?.walking) return
        const t = setInterval(() => setStep((s) => (s + 1) % 3), 150)
        return () => clearInterval(t)
    }, [phase, stroll?.walking])

    // Слой гуляющего котика — по глубине, как у предметов (depthZIndex по низу на полу): за тем, что стоит ближе к
    // зрителю, котик прячется. Пока идёт — глубина по тому, где сейчас его лапы (читаем из DOM на каждом кадре ходьбы).
    const strollElRef = useRef<HTMLDivElement>(null)
    const [liveY, setLiveY] = useState<number | null>(null)
    useEffect(() => {
        const el = strollElRef.current
        const parent = el?.parentElement
        if (!el || !parent || !stroll?.walking) { setLiveY(null); return }
        const r = el.getBoundingClientRect(), pr = parent.getBoundingClientRect()
        if (pr.height > 0) setLiveY(((r.bottom - pr.top) / pr.height) * 1024)
    }, [step, stroll?.walking]) // eslint-disable-line react-hooks/exhaustive-deps

    // дома иногда мяукает сам
    useEffect(() => {
        if (phase !== 'home' || bare || night || asleep || away) return
        // иногда сам мяукает, иногда жмурится от удовольствия («котику хорошо»)
        // на ходу не мяукает (облачко не успевало бы за котиком)
        const t = setInterval(() => { if (strollingRef.current || sboxStateRef.current !== 'idle') return; const r = Math.random(); if (r < 0.3) doReact('meow'); else if (r < 0.6) doReact('happy') }, 12000)
        return () => clearInterval(t)
    }, [phase, bare, night, asleep, away])
    useEffect(() => {
        if (!react) return
        const t = setTimeout(() => setReact(null), react === 'meow' ? 2000 : react === 'happy' ? 2800 : 2200)
        return () => clearTimeout(t)
    }, [react])

    // греется на бочке — изредка подмигивает
    const basking = !!stroll?.perch && !stroll.jump && !stroll.land
    useEffect(() => {
        if (!basking) { setWink(false); return }
        const t = setInterval(() => { setWink(true); setTimeout(() => setWink(false), 700) }, 5200)
        return () => clearInterval(t)
    }, [basking])

    // Открыть коробку: пополам — котик выглядывает («Не спит!») или спит внутри, потом выпрыгивает.
    const openSboxRef = useRef<((self?: boolean) => void) | null>(null)
    openSboxRef.current = (self = false) => {
        if (sbox !== 'closed') return
        if (!self) { playJustClick(); sboxOpenedByUser.current = true; if (!onHome) reportAchievement('schrodinger') }
        const asleep = !self && Math.random() < 0.5
        setSbox(asleep ? 'sleep' : 'peek')
        setSboxSay(asleep ? 'Спит без задних лап 😴' : self ? 'Мяу! Надоело ждать 😼' : 'Мяу! Не спит! 😺')
        const wait = asleep ? 3200 : 2600
        if (asleep) setTimeout(() => { setSbox((v) => (v === 'sleep' ? 'peek' : v)); setSboxSay('Мяу? Уже утро? 😺') }, 2400)
        setTimeout(() => sboxResume.current?.(), wait + (asleep ? 1600 : 0))
    }

    const blink = useBlink(phase === 'home' && !react && !night && !asleep)

    // прогулка днём: { куда, идёт ли сейчас, смотрит ли влево, сколько секунд идти }
    useEffect(() => {
        if (phase !== 'home' || bare || night || asleep || away) { if (away) wasAway.current = true; setStroll(null); setSbox('idle'); sboxResume.current = null; setMeal(null); busyRef.current = false; return }
        const retFrom = wasAway.current ? returnFromRef.current : null
        wasAway.current = false
        let alive = true
        const timers: ReturnType<typeof setTimeout>[] = []
        const later = (ms: number, f: () => void) => timers.push(setTimeout(() => alive && f(), ms))
        const durTo = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.min(3.6, Math.max(1.4, Math.hypot(a.x - b.x, a.y - b.y) / STROLL_SPEED))
        // Прогулка по шагам на одной шкале времени: t — когда начать следующий шаг (мс от начала прогулки).
        const go = (eatOnly = false, resume = false, from: { x: number; y: number } | null = null) => {
            // есть бочка — котик почти всегда идёт гулять (к ней), иначе через раз остаётся дома
            if (!from && !eatOnly && (thinRef.current > 0 || fatStageRef.current > 0 || busyRef.current || (!demo && Math.random() < (barrelRef.current ? 0.15 : 0.5)))) { later(20000 + Math.random() * 15000, () => go()); return }
            const bed = bedRef.current
            if (!bed) return
            const BEDp = { x: bed.x, y: bed.y }
            const boxFloor = { x: Math.round(bed.x + 18), y: Math.round(bed.floorY + 8) } // на полу перед коробкой
            let t = 0
            const at = (f: () => void) => later(t, f)
            // прыжок дугой from → to: присел, полёт, приземлился (k — размер на «верхней» точке)
            const jump = (from: { x: number; y: number }, to: { x: number; y: number }, flip: boolean, kFrom: { k?: number; ky?: number }, kTo: { k?: number; ky?: number }, extra: { perch?: boolean } = {}) => {
                at(() => setStroll({ ...from, walking: false, flip, dur: 0, crouch: true, ...kFrom }))
                t += 350
                at(() => setStroll({ ...to, walking: false, flip, dur: 0.5, jump: true, ...kTo, ...extra }))
                t += 500
                at(() => setStroll({ ...to, walking: false, flip, dur: 0, land: true, ...kTo, ...extra }))
                t += 300
            }
            const walk = (from: { x: number; y: number }, to: { x: number; y: number }) => {
                const d = durTo(from, to)
                at(() => setStroll({ ...to, walking: true, flip: to.x < from.x, dur: d }))
                t += d * 1000
            }
            // спрыгнул с коробки → …прогулка… → вернулся к коробке, запрыгнул и сел дома
            const leaveBox = (toward: { x: number }) => jump(BEDp, boxFloor, toward.x < BEDp.x, { k: bed.k }, {})
            const comeHome = (from: { x: number; y: number }) => {
                walk(from, boxFloor)
                jump(boxFloor, BEDp, BEDp.x < boxFloor.x, {}, { k: bed.k })
                at(() => {
                    setStroll(null)
                    if (eatKindRef.current) go(true, true)
                    else later(demo ? 1500 : 25000 + Math.random() * 20000, () => go())
                })
            }
            // отпустил мышку: от места поимки спокойно идёт к коробке и запрыгивает
            if (from) {
                at(() => setStroll({ ...from, walking: false, flip: boxFloor.x < from.x, dur: 0 }))
                t += 60
                comeHome(from)
                return
            }
            if (eatOnly) {
                // поесть: спрыгнул, минуту ест из большой миски перед коробкой, запрыгнул обратно
                const kind = eatKindRef.current ?? 'milk'
                eatKindRef.current = null
                busyRef.current = true
                const side: 1 | -1 = boxFloor.x > 760 ? -1 : 1 // у правого края миска слева, иначе не влезет
                const k = kAt(boxFloor.y) * EAT_K
                leaveBox({ x: boxFloor.x + side })
                at(() => { setStroll({ ...boxFloor, walking: false, flip: side < 0, dur: 0, eat: true, k }); setMeal({ kind, ...boxFloor, k, side }) })
                const start = t
                EAT_PHRASES[kind].forEach((phrase, i, all) => {
                    t = start + (i * (CAT_EAT_MS - EAT_PHRASE_MS)) / (all.length - 1)
                    at(() => { reactKey.current++; setSay(phrase); setReact('happy') })
                    t += EAT_PHRASE_MS
                    at(() => setReact(null))
                })
                t = start + CAT_EAT_MS
                at(() => setMeal((m) => m && { ...m, done: true }))
                jump(boxFloor, BEDp, boxFloor.x > BEDp.x, {}, { k: bed.k })
                at(() => { setStroll(null); busyRef.current = false })
                t += 2000
                at(() => setMeal(null))
                if (resume) { t += 25000; at(() => go()) }
                return
            }

            // коробка Шрёдингера: запрыгнул внутрь → коробка закрылась → ждём, пока откроют (или сам через минуту)
            const sb = sboxRef.current
            if (sb && !sboxGoneRef.current && demo !== 'barrel' && (demo === 'sbox' || Math.random() < 0.25)) {
                const front = { x: Math.round(sb.x + sb.w * 0.42), y: Math.round(sb.y + 8) } // на полу справа-спереди
                const top = { x: Math.round(sb.x), y: Math.round(sb.y - sb.h * 0.55) } // над открытой коробкой
                leaveBox(front)
                walk(boxFloor, front)
                jump(front, top, front.x > top.x, {}, { ky: sb.y })
                at(() => { setStroll(null); setReact(null); setSbox('closed'); setSboxSay('Котик спит или нет? 🤔') })
                const opened = t
                // продолжение: котик выглядывает, выпрыгивает и идёт домой
                sboxResume.current = () => {
                    sboxResume.current = null
                    t = 0
                    at(() => { setSbox('idle'); setSboxSay(null) })
                    jump(top, front, false, { ky: sb.y }, {})
                    // открыли сами — сцена была, коробка пропадает (на тестовой странице — остаётся, чтобы смотреть по кругу)
                    at(() => { if (sboxOpenedByUser.current && demo !== 'sbox') setSboxGone(true) })
                    comeHome(front)
                }
                // никто не открыл за минуту — котику надоело, выглядывает сам
                later(opened + (demo ? 15000 : 60000), () => { if (sboxResume.current) openSboxRef.current?.(true) })
                return
            }
            // самое любимое днём — лежащая бочка: запрыгивает, греется на солнце и мурчит, потом спрыгивает
            const br = barrelRef.current
            // днём котик большую часть времени загорает на бочке (№13, пока не починена)
            if (br && (demo === 'barrel' || Math.random() < 0.8)) {
                const floor = { x: Math.round(br.x + br.w * 0.12), y: Math.round(br.y + 6) } // перед бочкой на полу
                const top = { x: Math.round(br.x + br.w * 0.1), y: Math.round(br.y - br.h * 0.86) } // на верху бочки
                const flip = floor.x < boxFloor.x
                leaveBox(floor)
                walk(boxFloor, floor)
                jump(floor, top, flip, {}, { ky: br.y }, { perch: true })
                at(() => { setStroll((st) => st && { ...st, land: false }); doReact('happy') })
                const stay = demo ? 7000 : 45000 + Math.random() * 30000
                later(t + stay / 2, () => doReact('happy'))
                t += stay
                jump(top, floor, !flip, { ky: br.y }, {}, {})
                comeHome(floor)
                return
            }
            // любимое место — под столом с компьютером (лежит там подольше); иначе — одна из точек пола
            const dk = deskRef.current
            const under = !!dk && Math.random() < 0.4
            const spot = under && dk ? { x: Math.round(dk.p.x - dk.p.w * 0.13), y: Math.round(dk.p.y - dk.p.h * 0.11) } : STROLL_SPOTS[Math.floor(Math.random() * STROLL_SPOTS.length)]
            leaveBox(spot)
            const d = durTo(boxFloor, spot)
            at(() => setStroll({ ...spot, walking: true, flip: spot.x < boxFloor.x, dur: d, under }))
            t += d * 1000
            at(() => setStroll((st) => st && { ...st, walking: false }))
            t += under ? 12000 + Math.random() * 8000 : 5000 + Math.random() * 4000
            const back = durTo(spot, boxFloor)
            at(() => setStroll({ ...boxFloor, walking: true, flip: boxFloor.x < spot.x, dur: back, under }))
            t += back * 1000
            jump(boxFloor, BEDp, BEDp.x < boxFloor.x, {}, { k: bed.k })
            at(() => { setStroll(null); later(demo ? 1500 : 25000 + Math.random() * 20000, () => go()) })
        }
        later(retFrom ? 50 : demo ? 800 : 15000 + Math.random() * 15000, () => go(false, false, retFrom))
        eatNowRef.current = () => { if (!busyRef.current) go(true) }
        return () => { alive = false; timers.forEach(clearTimeout) }
    }, [phase, bare, night, demo, asleep, away])

    if (stage < 1) return null

    const choose = (how: 'pet' | 'sausage') => {
        playJustClick()
        setLure(how)
        setPhase('lure')
        if (onHome) onHome()
        else void bringCatHome()
        setTimeout(() => setPhase('walk'), 1500)
        setTimeout(() => {
            setPhase('home'); playSound(CASE_PRIZE_SOUND)
            // котик дома: ачивка «Кот в ангаре», плитка на /learn перестаёт писать «Кто-то мяучит!»
            if (!onHome) { useAchievementUnlockStore.getState().check(); router.refresh() }
        }, 1500 + WALK_S * 1000)
    }

    // --- у входа ---
    if (phase === 'peek' || phase === 'choice') {
        const b = box('peek', GATE)
        return (
            <>
                <div className="pointer-events-none absolute animate-[cat-peek_2.6s_ease-in-out_infinite]"
                    style={{ ...b, zIndex: 215, transformOrigin: '100% 100%' }}>
                    <CatImg pose="peek" poses={['peek']} flip />
                </div>
                {/* Котик маленький и прячется за воротами — рядом ракета (№14) и компьютер (№7), по ним легко промахнуться.
                    Поэтому зона нажатия — невидимая, с запасом вокруг котика и ПОВЕРХ предметов и их номеров. */}
                {!bare && (
                    <button type="button" aria-label="Котик" className="absolute cursor-pointer"
                        style={{ left: pct(GATE.x - 70), top: pct(GATE.y - 115), width: pct(130), height: pct(135), zIndex: 1160 }}
                        onClick={() => { playJustClick(); setPhase((p) => (p === 'choice' ? 'peek' : 'choice')) }} />
                )}
                <style>{`@keyframes cat-peek{0%,100%{transform:rotate(0)}50%{transform:rotate(4deg)}}`}</style>
                {!bare && meowShown && phase === 'peek' && <Bubble x={GATE.x - 18} y={GATE.y - 72}>{peekSay}</Bubble>}
                {!bare && phase === 'choice' && (
                    <div className="absolute flex -translate-x-1/2 flex-col gap-[1cqw]" style={{ left: pct(GATE.x - 30), top: pct(GATE.y - 30), zIndex: 1185 }}>
                        <button type="button" onClick={() => choose('pet')}
                            className="whitespace-nowrap rounded-xl border-b-4 border-[#B8862E] bg-[#FFE58A] px-[2.4cqw] py-[1.2cqw] text-[3cqw] font-black text-[#3A2A08] shadow-lg active:border-b-0 sm:text-[2.4cqw]">
                            Погладить
                        </button>
                        <button type="button" onClick={() => choose('sausage')}
                            className="whitespace-nowrap rounded-xl border-b-4 border-[#B05868] bg-[#F7A7B4] px-[2.4cqw] py-[1.2cqw] text-[3cqw] font-black text-[#4A1A24] shadow-lg active:border-b-0 sm:text-[2.4cqw]">
                            Подманить колбаской
                        </button>
                    </div>
                )}
            </>
        )
    }

    // --- выманили: котик выходит из-за ворот (погладили — мурчит, колбаска — нюхает) ---
    if (phase === 'lure') {
        const pose: Pose = lure === 'pet' ? 'pet' : 'sniff'
        const at = { ...GATE, x: GATE.x - 20 }
        return (
            <>
                <motion.div className="pointer-events-none absolute" style={{ ...box(pose, at), zIndex: 215 }}
                    initial={{ opacity: 0, x: '30%' }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
                    <CatImg pose={pose} poses={[pose]} flip />
                </motion.div>
                {lure === 'pet'
                    ? <><Hearts x={at.x} y={at.y - 70} /><Bubble x={at.x} y={at.y - 72}>Мрр…</Bubble></>
                    : <motion.span className="pointer-events-none absolute text-[5cqw]" style={{ left: pct(at.x - 100), top: pct(at.y - 40), zIndex: 1160 }}
                        initial={{ rotate: -20, scale: 0.5 }} animate={{ rotate: 10, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 9 }}><Sausage /></motion.span>}
            </>
        )
    }

    // --- бежит к картонке ---
    if (phase === 'walk') {
        const pose: Pose = WALK_FRAMES[step]
        const frames = [...PATH.slice(0, -1), BED].map((p) => box('walk-1', p))
        return (
            <>
                <Cardboard p={boxP} />
                <motion.div className="pointer-events-none absolute" style={{ zIndex: catZ }}
                    initial={frames[0]}
                    animate={{ left: frames.map((f) => f.left), top: frames.map((f) => f.top), width: frames.map((f) => f.width), height: frames.map((f) => f.height) }}
                    transition={{ duration: WALK_S, ease: 'linear', times: [0, 0.3, 0.65, 1] }}>
                    <CatShadow />
                    <motion.div className="absolute inset-0" animate={{ y: ['0%', '-1.5%', '0%'] }} transition={{ duration: 0.3, repeat: Infinity }}>
                        <CatImg pose={pose} poses={WALK_FRAMES} flip />
                    </motion.div>
                </motion.div>
                {lure === 'sausage' && (
                    <motion.span className="pointer-events-none absolute text-[4cqw]" style={{ zIndex: 1160 }}
                        initial={{ left: pct(GATE.x - 110), top: pct(GATE.y - 40) }} animate={{ left: pct(BED.x - 90), top: pct(BED.y - 50) }}
                        transition={{ duration: WALK_S - 0.4, ease: 'easeInOut' }}><Sausage size={7} /></motion.span>
                )}
            </>
        )
    }

    // --- дома, на картонке ---
    const pose: Pose = night || asleep ? 'sleep' : react ?? blink
    // где говорит котик: над коробкой или над точкой прогулки (верх его картинки)
    // поза на прогулке: идёт / прыгает (кадр широкого шага) / лежит под столом / греется на бочке / сидит
    const strollPose: Pose = !stroll ? 'sit' : stroll.walking ? WALK_FRAMES[step] : stroll.eat ? eatPose : stroll.crouch ? 'walk-3' : stroll.jump ? 'jump' : stroll.land ? 'land'
        : stroll.under ? 'sleep' : stroll.perch ? (wink ? 'sun-wink' : 'sun') : 'sit-shy'
    const strollBox: Pose = !stroll ? 'sit' : stroll.walking ? 'walk-1' : strollPose
    // размер котика растёт от зелий толстости (food.fat): масштаб — в коэффициент картинки, низ по центру остаётся на месте
    const fatK = catFatVisualScale(food.fat ?? 0)
    const BEDF = { ...BED, k: BED.k * fatK }
    const strollK = (stroll ? stroll.k ?? kAt(stroll.ky ?? stroll.y) : BED_K) * fatK
    const talkAt = stroll ? { x: stroll.x, y: stroll.y - CAT_PX[strollBox][1] * strollK - 6 } : { x: BED.x, y: BED.y - 96 * fatK }
    const allSit: Pose[] = ['sit', 'sit-half', 'sit-closed', 'happy', 'pet', 'meow', 'sleep', 'sit-thin', 'sit-fat1', 'sit-fat2']
    // худой котик (не ел 3+ суток) на коробке: вместо сидячих поз — его картинка
    // толстый (10+ зелий — пухлый, 30+ — шарик): тоже свои картинки сидячей позы; голодный худой важнее
    const fatStage = catFatStage(food.fat ?? 0)
    fatStageRef.current = fatStage
    const sitLike = ['sit', 'sit-half', 'sit-closed', 'happy', 'pet', 'meow'].includes(pose)
    const bedPose: Pose = sitLike ? (thin > 0 ? 'sit-thin' : fatStage === 2 ? 'sit-fat2' : fatStage === 1 ? 'sit-fat1' : pose) : pose
    return (
        <ThinCtx.Provider value={stage >= 2 ? thin : 0}>
            <Fridge p={frP} fixed={fridgeOk} justFixed={fridgeJust} onClick={bare ? undefined : asleep || away ? () => { playJustClick(); setLockSay(away ? 'Котик поймал мышку! Сначала порадуйся за него' : 'Тсс! Мыши в деле — подожди'); setTimeout(() => setLockSay(null), 2600) } : !fridgeOk ? () => { playJustClick(); setNoCoins(false); setNameOpen(false); setFridgeOpen((v) => !v) } : () => { playSound(FRIDGE_OPEN_SOUND, FRIDGE_OPEN_VOLUME); setNameOpen(false); setShopOpen(true) }} />
            {/* пока мыши грабят или котик держит пойманную мышку — кормить нельзя: досмотри сцену / нажми на котика */}
            {!bare && lockSay && <Bubble wrap x={Math.min(Math.max(frP.x, 230), 800)} y={frP.y - frP.h - 4}>{lockSay}</Bubble>}
            {shopOpen && typeof document !== 'undefined' && createPortal(
                <CatFridgeModal stock={food} catName={name} offline={!!onHome} onClose={() => setShopOpen(false)}
                    satiety={satiety ?? 0} feedStreak={liveFeedStreak(food.fedDate, food.streak)}
                    onFed={(k: CatFood, left: number, streak: number, sat: number) => {
                        setFood((f) => ({ ...f, [k]: left, fedDate: moscowToday(), streak })); setShopOpen(false)
                        eatKindRef.current = night ? null : k
                        if (!night) setFill({ from: shownSatiety ?? 0, to: sat, start: null })
                        setTimeout(() => { if (night) doReact('happy'); else if (eatNowRef.current && !stroll && sbox === 'idle') eatNowRef.current(); else doReact('happy') }, 400)
                        if (!onHome) { useAchievementUnlockStore.getState().check(); router.refresh() }
                    }}
                    onBought={(k, n) => { setFood((f) => ({ ...f, [k]: n })); if (!onHome) router.refresh() }}
                    onPotion={(n) => { setFood((f) => ({ ...f, fat: n })); if (!onHome) router.refresh() }} />, document.body)}
            {ratingOpen && createPortal(<CatRatingModal onClose={() => setRatingOpen(false)} />, document.body)}
            <NameSign fr={frP} name={name} rank={!bare && fridgeOk && rank ? rank.place : null} onRank={() => { playJustClick(); setRatingOpen(true) }} onClick={!bare ? () => { playJustClick(); setFridgeOpen(false); setNameOpen((v) => !v) } : undefined} />
            {!bare && nameOpen && <NamePanel fr={frP} initial={name ?? ''} onSave={saveName} onClose={() => setNameOpen(false)} />}
            {!bare && !fridgeOk && fridgeOpen && <FridgePanel fr={frP} pending={fridgeBusy} noCoins={noCoins} onFix={fixFridge} onClose={() => setFridgeOpen(false)} />}
            <Cardboard p={boxP} />
            {!(sboxGone && sbox === 'idle') && <SchrodingerBox p={sbP} state={sbox} onOpen={!bare && sbox === 'closed' ? () => openSboxRef.current?.() : undefined} />}
            {!bare && sboxSay && <Bubble x={sbP.x} y={sbP.y - sbP.h * (sbox === 'peek' ? 0.98 : 0.86)}>{sboxSay}</Bubble>}
            {!bare && sbox === 'closed' && (
                <div className="pointer-events-none absolute w-[34%] -translate-x-1/2 rounded-xl border-2 border-[#5A3A22] bg-[#FFF6E4]/95 px-2 py-1 text-center text-[2.1cqw] font-bold leading-tight text-[#5A3A22] shadow-md sm:text-[1.7cqw]"
                    style={{ left: pct(Math.min(Math.max(sbP.x, 180), 844)), top: pct(sbP.y + 8), zIndex: 1160 }}>
                    Пока коробка закрыта, котик и спит, и не спит сразу. Это суперпозиция 🤓 Нажми, чтобы узнать!
                </div>
            )}
            {sbox === 'sleep' && (
                <motion.span className="pointer-events-none absolute font-black text-[#5A6ACF]" style={{ left: pct(sbP.x + 10), top: pct(sbP.y - sbP.h * 0.8), zIndex: 1160, fontSize: '2.6cqw' }}
                    animate={{ y: ['0cqw', '-2.5cqw'], opacity: [0, 1, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>Zzz</motion.span>
            )}
            {/* гуляет: слой по глубине точки, где сидит (что стоит ниже на полу — перед ним); пока идёт — не ниже своей коробки */}
            {stroll ? (
                // гуляет: идёт (кадры ходьбы, отражены, если влево) или сидит в точке и смотрит по сторонам; под столом — лежит.
                // Слой — поверх всего на полу (CAT_TOP_Z), размер — по глубине точки (kAt).
                // слой: прыжки, бочка, еда, под столом, коробка Шрёдингера — поверх всего на полу (CAT_TOP_Z, как раньше);
                // обычная прогулка — по глубине лап
                <motion.div ref={strollElRef} className={`absolute ${stroll.walking ? 'pointer-events-none' : 'cursor-pointer'}`}
                    style={{ zIndex: stroll.jump || stroll.crouch || stroll.land || stroll.perch || stroll.eat || stroll.under || stroll.ky !== undefined || sbox !== 'idle'
                        ? CAT_TOP_Z : Math.max(depthZIndex((stroll.walking && liveY !== null ? liveY : stroll.y) + 4), wiresOver(stroll.x)), transformOrigin: '50% 100%' }}
                    // старт прогулки — от коробки (раньше initial={false}: котик сразу оказывался в точке прогулки, «телепортировался»)
                    initial={box('walk-1', { x: BED.x, y: BED.y, k: kAt(BED.y) })}
                    // на бочке котик лежит вдоль её верха: бочка лежит наискосок (верх уходит вверх-вправо ~8°), поэтому котик
                    // наклонён так же и чуть сплющен по высоте — смотрим на него сверху, как на бочку
                    animate={{ ...box(strollBox, { x: stroll.x, y: stroll.y, k: strollK }),
                        rotate: stroll.perch && !stroll.jump ? BARREL_TILT : 0, scaleY: stroll.perch && !stroll.jump && !stroll.land ? 0.9 : 1 }}
                    transition={{ duration: stroll.walking || stroll.jump ? stroll.dur : 0, ease: stroll.jump ? [0.3, 0, 0.4, 1] : 'linear' }}
                    onClick={stroll.walking || bare ? undefined : petCat}>
                    {!stroll.perch && !stroll.jump && <CatShadow />}
                    {/* прыжок — дугой: кроме перелёта к точке, картинка подлетает вверх и опускается */}
                    <motion.div className="absolute inset-0"
                        animate={{ y: stroll.eat ? EAT_DROP : stroll.walking ? ['0%', '-1.5%', '0%'] : stroll.jump ? ['0%', '-45%', '0%'] : '0%' }}
                        transition={stroll.jump ? { duration: stroll.dur, ease: 'easeOut' } : stroll.eat ? { duration: 0 } : { duration: 0.3, repeat: stroll.walking ? Infinity : 0 }}>
                        <CatImg pose={strollPose} poses={[...WALK_FRAMES, 'jump', 'land', 'sun', 'sun-wink', 'sit-shy', 'sleep', 'eat', 'eat-up', 'eat-lick']} flip={stroll.flip} />
                    </motion.div>
                </motion.div>
            ) : sbox !== 'idle' || away ? null : (
            <button type="button" aria-label="Котик" disabled={bare}
                className="absolute cursor-pointer disabled:cursor-default"
                style={{ ...box(bedPose, BEDF), zIndex: catZ }}
                onClick={() => { if (night) { playJustClick(); if (dreamOn) nextDream(); else openDream(); return } if (asleep) return; petCat() }}>
                <CatImg pose={bedPose} poses={allSit} />
            </button>
            )}
            {meal && <MealBowl meal={meal} />}
            {/* сытость — над ушами котика, где бы он ни сидел; на ходу, в прыжке и под столом не показываем */}
            {!bare && shownSatiety !== null && (stroll
                ? !stroll.walking && !stroll.jump && !stroll.crouch && !stroll.under && (() => {
                    const perch = !!stroll.perch && !stroll.land
                    const t = headTop(strollPose, { x: stroll.x, y: stroll.y, k: strollK }, stroll.flip, perch ? BARREL_TILT : 0, perch ? 0.9 : 1)
                    return <SatietyBar x={t.x} y={t.y} v={shownSatiety} />
                })()
                
                : sbox === 'idle' && !away && (() => { const t = headTop(bedPose, BEDF); return <SatietyBar x={t.x} y={t.y} v={shownSatiety} /> })())}
            {stroll?.perch && !stroll.jump && (
                // котик на бочке греется: тёплое пятно солнца на нём
                <div className="pointer-events-none absolute rounded-full" style={{ left: pct(stroll.x - 70), top: pct(stroll.y - 120), width: pct(140), height: pct(150),
                    background: 'radial-gradient(closest-side, rgba(255,214,120,0.35), rgba(255,200,90,0.1) 60%, transparent)', zIndex: CAT_TOP_Z + 1, animation: 'cat-sun 4s ease-in-out infinite' }}>
                    <style>{`@keyframes cat-sun{0%,100%{opacity:.75}50%{opacity:1}}`}</style>
                </div>
            )}
            {stroll?.under && desk && (
                // столешница и передние ножки — поверх котика, пока он идёт под стол, лежит там и уходит
                // eslint-disable-next-line @next/next/no-img-element
                <img src={desk.src} alt="" draggable={false} className="pointer-events-none absolute select-none" style={{ ...placeStyle(desk.p), zIndex: DESK_FRONT_Z }} />
            )}
            {/* облачко и сердечки — над котиком там, где он сейчас (на коробке или в точке прогулки) */}
            {!bare && !stroll?.walking && (react === 'pet' || react === 'happy') && <><Hearts key={reactKey.current} x={talkAt.x} y={talkAt.y + 1} /><Bubble x={talkAt.x + 30} y={talkAt.y}>{say}</Bubble></>}
            {!bare && !stroll?.walking && react === 'meow' && <Bubble key={reactKey.current} x={talkAt.x + 34} y={talkAt.y}>{say}</Bubble>}
            {!bare && night && dreamOn && (
                <>
                    <Dream x={BED.x + 40} y={BED.y - 100} dream={dreamId !== null ? CAT_DREAM_BY_ID.get(dreamId) ?? null : null}
                        solved={dreamId !== null && !!dreamSt?.solved.includes(dreamId)} left={dreamSt ? dreamSt.left : null}
                        canNext={dreamPool(dreamSt).filter((id) => id !== dreamId).length > 0} joke={dreamJoke}
                        onSolve={() => { playJustClick(); setDreamModal(true) }} onNext={nextDream} onClose={() => setDreamIdx(null)} />
                    {dreamModal && dreamId !== null && (
                        <CatDreamModal dream={CAT_DREAM_BY_ID.get(dreamId)!} offline={!!onHome} onClose={() => setDreamModal(false)} onState={setDreamSt}
                            onSolved={(st) => setDreamSt((cur) => st ?? (cur ? { ...cur, solved: [...cur.solved, dreamId] } : cur))}
                            onLimit={() => { setDreamModal(false); setDreamSt((st) => st ? { ...st, left: 0 } : st); setDreamId(null) }} />
                    )}
                    <DreamDots x={BED.x} y={BED.y - 50} />
                </>
            )}
            {(night || asleep) && !away && (
                <motion.span className="pointer-events-none absolute font-black text-[#C9D3FF]" style={{ left: pct(BED.x + 30), top: pct(BED.y - 80), zIndex: 1160, fontSize: '3cqw' }}
                    animate={{ y: ['0cqw', '-3cqw'], opacity: [0, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>Zzz</motion.span>
            )}
        </ThinCtx.Provider>
    )
}
