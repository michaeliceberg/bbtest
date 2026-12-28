'use client'
// Стартовая страница задачника «ЕГЭ Математика» (/learn без ?task): плашка котика (нажатие — в ангар), «Продолжить»
// и карточки заданий 1–19 с кнопками «Теория» (тренажёр) и «Задачи» (задачник), прогресс — рамка вокруг кнопки.
// Выбор пользователя 2026-12-28 (/test-ege-nav5, /test-ege-nav6): приглушённые цвета 50%, ровный список, выезд карточек,
// открытки и идущий кот между карточками, метка «Сейчас» (рамка и кот с фразой) и автоскролл к ней.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { ChevronRight, Check, Dumbbell, Lock, Play, Star, Swords } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { GGEGE_PALETTE, LOCKED_BUTTON_BOTTOM_COLOR, LOCKED_BUTTON_COLOR } from '@/src/constants/lessonButtonColors'
import { taskOfSlot } from '@/lib/egeNumbers'

export type HomeItem = {
    num: number // id предмета; номер задания — taskOfSlot(num)
    title: string
    state: 'broken' | 'ready' | 'fixed'
    locked?: boolean
    tasks?: { solved: number; target: number; full: number }
    trainers?: { title: string; percent: number; doneLessons: number; totalLessons: number }[]
}
export type TopicGroup = { title: string; topics: { id: number; title: string; percent: number; doneLessons: number; totalLessons: number }[] }
export type CatMood = 'hungry' | 'raid' | 'happy' | 'none' | 'meow'

const MOOD: Record<CatMood, { img: string | null; text: string; color: string }> = {
    hungry: { img: '/hangar/life/cat-meow.webp', text: 'Котик голоден · Покормить', color: '#F2C35B' },
    raid: { img: '/hangar/life/cat-meow.webp', text: 'Мыши лезут в ангар!', color: '#FF9A8A' },
    meow: { img: '/hangar/life/cat-meow.webp', text: 'Кто-то мяучит!', color: '#F2C35B' },
    happy: { img: '/hangar/life/cat-happy.webp', text: 'Котик доволен', color: '#9BE15D' },
    none: { img: null, text: 'Чини предметы и зови котика', color: '#C9D3D9' },
}

const stripNum = (t: string) => t.replace(/^\d+\.\s*/, '')

/** Приглушение цвета (выбор пользователя 2026-12-28: насыщенность 50%): множим S в HSL, чуть темним. */
function mute(hex: string, k = 0.5, dark = 0): string {
    const n = parseInt(hex.slice(1), 16)
    const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
    let h = 0, sat = 0
    const l = (mx + mn) / 2
    if (mx !== mn) {
        const d = mx - mn
        sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
        h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
        h *= 60
    }
    return `hsl(${h.toFixed(0)} ${(sat * k * 100).toFixed(0)}% ${(Math.max(0, l - dark) * 100).toFixed(0)}%)`
}
const MG = { button: mute(GGEGE_PALETTE.green.button, 0.5, 0.02), bottom: mute(GGEGE_PALETTE.green.bottom, 0.5, 0.02) }
const MB = { button: mute(GGEGE_PALETTE.blue.button, 0.5, 0.02), bottom: mute(GGEGE_PALETTE.blue.bottom, 0.5, 0.02) }
const GOLD = '#E0BE55'

/** Кнопка со словом; прогресс — рамка вокруг неё: серая дорожка и цветная дуга от верхней середины по часовой. Размер рамки измеряем.
 *  Нажатие — тёмная нижняя грань исчезает, высота не меняется. */
function FramedBtn({ p, color, word, href, locked, pulse }: { p: number; color: { button: string; bottom: string }; word: string; href: string | null; locked?: boolean; pulse?: boolean }) {
    const ref = useRef<HTMLSpanElement>(null)
    const [s, setS] = useState({ w: 0, h: 0 })
    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setS({ w: el.offsetWidth, h: el.offsetHeight }))
        ro.observe(el)
        setS({ w: el.offsetWidth, h: el.offsetHeight })
        return () => ro.disconnect()
    }, [])
    const disabled = !href || !!locked
    const done = !disabled && p >= 1
    const sw = 3, pad = 3 + sw
    const W = s.w + pad * 2, H = s.h + pad * 2
    const r = 16 + pad - 8
    const x0 = sw / 2, y0 = sw / 2, w = W - sw, h = H - sw
    const d = `M ${x0 + w / 2} ${y0} H ${x0 + w - r} A ${r} ${r} 0 0 1 ${x0 + w} ${y0 + r} V ${y0 + h - r} A ${r} ${r} 0 0 1 ${x0 + w - r} ${y0 + h} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y0 + h - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    const c = disabled ? { button: LOCKED_BUTTON_COLOR, bottom: LOCKED_BUTTON_BOTTOM_COLOR } : color
    const face = (
        <span ref={ref} className="relative flex items-center justify-center gap-1.5 rounded-xl border-b-4 px-3 py-2 font-black group-active:border-b-0"
            style={{ background: disabled ? c.button : `linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,0) 50%), ${c.button}`, borderBottomColor: c.bottom, color: disabled ? '#72838D' : '#fff' }}>
            {done ? <Check className="h-5 w-5" strokeWidth={4} /> : locked && <Lock className="h-4 w-4" />}
            <span className="text-sm leading-tight">{word}</span>
        </span>
    )
    const inner = (
        <>
            {s.w > 0 && !disabled && (
                <svg width={W} height={H} className="pointer-events-none absolute left-0 top-0" aria-hidden>
                    <path d={d} fill="none" stroke="#26333B" strokeWidth={sw} />
                    <path d={d} fill="none" stroke={done ? GOLD : c.button} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, Math.min(1, p))} 1`} />
                </svg>
            )}
            {face}
        </>
    )
    const cls = 'group relative inline-flex'
    const style = { padding: pad }
    return (
        <motion.span className="inline-flex" animate={pulse ? { scale: [1, 1.07, 1] } : { scale: 1 }} transition={pulse ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}>
            {disabled ? <span aria-disabled className={cls} style={style}>{inner}</span> : <Link href={href} className={cls} style={style}>{inner}</Link>}
        </motion.span>
    )
}

const Num = ({ n }: { n: number }) => (
    <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-[7px] px-1 text-base font-black" style={{ background: `linear-gradient(180deg,${mute('#FFE58A')},${mute('#F2C35B')})`, color: '#3A2A08', boxShadow: `0 2px 0 ${mute('#B8862E')}` }}>{n}</span>
)

/** Следующий шаг: какое задание и что именно (теория или задачи). */
export type NextStep = { n: number; kind: 't' | 'z'; phrase: string }

const PHRASES = {
    tNew: ['Начни здесь теорию', 'Загляни сюда в теорию', 'Качаем теорию отсюда'],
    tGo: ['Дожми здесь теорию', 'Теория ждёт, ты почти там'],
    zNew: ['Пора тут практику', 'Время решать задачи', 'Разомни мозги здесь'],
    zGo: ['Добей эти задачи', 'Ещё чуть-чуть задач'],
}

/** Что делать дальше. Берём задание, где остановился ученик (cont), иначе первое незаконченное; теория, пока она меньше половины, потом задачи. */
export function pickNextStep(items: HomeItem[], contTask: number | null): NextStep | null {
    const info = (it: HomeItem) => {
        const tr = it.trainers ?? []
        const tT = tr.reduce((x, t) => x + t.totalLessons, 0)
        const tD = tr.reduce((x, t) => x + t.doneLessons, 0)
        const full = it.tasks?.full ?? 0
        const solved = Math.min(it.tasks?.solved ?? 0, full)
        const tp = tT > 0 ? tD / tT : 1, zp = full > 0 ? solved / full : 1
        const tOpen = tT > 0 && tp < 1
        const zOpen = full > 0 && zp < 1 && !it.locked
        return { n: taskOfSlot(it.num), tp, zp, tOpen, zOpen }
    }
    const all = items.map(info).sort((a, b) => a.n - b.n)
    const open = all.filter((x) => x.tOpen || x.zOpen)
    const x = open.find((o) => o.n === contTask) ?? open[0]
    if (!x) return null
    const kind: 't' | 'z' = x.tOpen && (x.tp < 0.5 || !x.zOpen) ? 't' : 'z'
    const p = kind === 't' ? x.tp : x.zp
    const list = kind === 't' ? (p > 0 ? PHRASES.tGo : PHRASES.tNew) : (p > 0 ? PHRASES.zGo : PHRASES.zNew)
    return { n: x.n, kind, phrase: list[x.n % list.length] }
}

function Row({ it, next, enterFrom }: { it: HomeItem; next: NextStep | null; enterFrom: -1 | 1 }) {
    const n = taskOfSlot(it.num)
    const trainers = it.trainers ?? []
    const tDone = trainers.reduce((s, t) => s + t.doneLessons, 0)
    const tTotal = trainers.reduce((s, t) => s + t.totalLessons, 0)
    const nextTr = trainers.find((t) => t.percent < 50) ?? trainers[0]
    const full = it.tasks?.full ?? 0
    const solved = Math.min(it.tasks?.solved ?? 0, full)
    const isCur = next?.n === n
    return (
        <motion.div className={isCur ? 'pt-14' : ''} data-next-step={isCur ? '' : undefined}
            initial={{ x: enterFrom * 50, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: 'spring', stiffness: 170, damping: 18 }}>
            <div className="relative">
                {isCur && next && (
                    <motion.div className="absolute bottom-full right-2 z-10 -mb-1 flex items-end gap-1" animate={{ y: [0, -3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
                        <span className="mb-3 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold" style={{ borderColor: GOLD, background: '#1B252A', color: GOLD }}>{next.phrase}</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/hangar/life/cat-meow.webp" alt="" width={46} draggable={false} />
                    </motion.div>
                )}
                <motion.div className="relative flex items-center rounded-xl border-2 bg-[#1B252A] py-1 pl-2 pr-1.5" style={{ borderColor: isCur ? GOLD : '#2A363C' }}
                    animate={isCur ? { scale: [1, 1.02, 1] } : { scale: 1 }} transition={isCur ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}>
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                        <Num n={n} />
                        <span className="min-w-0 text-sm font-black leading-tight text-[#F2F7FB]" style={{ overflowWrap: 'anywhere' }}>{stripNum(it.title)}</span>
                    </div>
                    <FramedBtn p={tTotal > 0 ? tDone / tTotal : 0} color={MG} word="Теория" href={nextTr ? `/trainer?topic=${encodeURIComponent(nextTr.title)}` : null} pulse={isCur && next?.kind === 't'} />
                    <FramedBtn p={full > 0 ? solved / full : 0} color={MB} word="Задачи" href={full > 0 ? `/learn?task=${n}` : null} locked={it.locked} pulse={isCur && next?.kind === 'z'} />
                </motion.div>
            </div>
        </motion.div>
    )
}

const ART = [
    { img: '/hangar/life/cat-sourcream.webp', w: 62, say: 'Сметанка за разбор' },
    { img: '/hangar/life/cat-milk.webp', w: 46, say: 'Молочко за три задачи' },
    { img: '/hangar/life/cat-fish.webp', w: 84, say: 'Рыбка ждёт на 19-м' },
    { img: '/hangar/life/mouse-peek.webp', w: 84, say: 'Мышь подглядывает' },
    { img: '/hangar/life/cat-sleep.webp', w: 78, say: 'Тсс, кот спит' },
    { img: '/hangar/life/cat-bowl.webp', w: 80, say: 'Миска пока пустая' },
]

/** Артефакт выезжает сбоку, как открытка (пружина, наклон). Только transform и opacity. */
function SlideArt({ i, side }: { i: number; side: 'l' | 'r' }) {
    const a = ART[i % ART.length]
    const dir = side === 'l' ? -1 : 1
    return (
        <motion.div className={`relative flex h-[76px] items-center ${side === 'l' ? 'flex-row' : 'flex-row-reverse'}`} initial="hide" whileInView="show" viewport={{ once: false, amount: 0.6 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img src={a.img} alt="" width={a.w} draggable={false} className="shrink-0 select-none"
                variants={{ hide: { x: dir * 160, rotate: dir * 18, opacity: 0 }, show: { x: 0, rotate: dir * -4, opacity: 1 } }}
                transition={{ type: 'spring', stiffness: 150, damping: 12 }} />
            <motion.div className="mx-3 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] px-3 py-1.5 text-sm font-extrabold text-[#C9D4DA]"
                variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { delay: 0.35, duration: 0.3 } } }}>{a.say}</motion.div>
        </motion.div>
    )
}

/** Кот идёт поперёк меню: положение привязано к прокрутке, кадры шагов меняются сами. */
function WalkCat({ flip }: { flip: boolean }) {
    const ref = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
    const x = useTransform(scrollYProgress, [0.1, 0.9], flip ? ['calc(100% - 64px)', '0%'] : ['0%', 'calc(100% - 64px)'])
    const [f, setF] = useState(0)
    useMotionValueEvent(scrollYProgress, 'change', (v) => setF(Math.floor(v * 22) % 3))
    return (
        <div ref={ref} className="relative h-[60px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img src={`/hangar/life/cat-walk-${f + 1}.webp`} alt="" width={64} draggable={false} className="absolute left-0 top-0 select-none" style={{ x, scaleX: flip ? -1 : 1 }} />
            <div className="absolute inset-x-2 bottom-1 h-[2px] rounded-full bg-[#26333B]" />
        </div>
    )
}

/** Список заданий: каждые три карточки — «открытка» (сметана, молоко…) или идущий кот; прямо над «Сейчас» вставку не ставим. */
function Group({ title, items, next, offset }: { title: string; items: HomeItem[]; next: NextStep | null; offset: number }) {
    if (items.length === 0) return null
    const out: React.ReactNode[] = []
    items.forEach((it, i) => {
        out.push(<Row key={it.num} it={it} next={next} enterFrom={(offset + i) % 2 === 0 ? -1 : 1} />)
        const g = offset + i + 1
        const after = items[i + 1]
        if (g % 3 === 0 && after && taskOfSlot(after.num) !== next?.n) {
            const j = Math.floor(g / 3) - 1
            out.push(j % 2 === 1 ? <WalkCat key={`w${g}`} flip={j % 4 === 3} /> : <SlideArt key={`s${g}`} i={Math.floor(j / 2)} side={j % 4 === 0 ? 'r' : 'l'} />)
        }
    })
    return (
        <section>
            <div className="mb-1.5 px-2.5"><p className="text-sm font-black text-[#F2C35B]">{title}</p></div>
            <div className="space-y-2">{out}</div>
        </section>
    )
}

const MODE_KEY = 'learn-home-mode'

const TG_GREEN = { a: '#4E8F2A', b: '#8BD64F', c: '#D7FFA0', edge: '#3F7A22', glow: 'rgba(139,214,79,.55)', star: '#F4FFD0' }
const TG_BLUE = { a: '#2F6FB5', b: '#5FB2FF', c: '#C6E8FF', edge: '#295E99', glow: 'rgba(95,178,255,.55)', star: '#E6F5FF' }
const TgStar = ({ s, c }: { s: number; c: string }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><path d="M12 1 14.6 9.4 23 12 14.6 14.6 12 23 9.4 14.6 1 12 9.4 9.4Z" fill={c} /></svg>
const TgDiamond = ({ s, c }: { s: number; c: string }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><path d="M12 1 21 12 12 23 3 12Z" fill={c} /></svg>

/** Переливы ползунка (выбор пользователя 2026-12-28, вариант Г): лента, блик, взлетающие звёздочки (синие: ромбики). Только transform и opacity, классы tg-* в globals.css. */
function ToggleFx({ byTopic }: { byTopic: boolean }) {
    const c = byTopic ? TG_GREEN : TG_BLUE
    return (
        <>
            <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[11px]">
                <span className="tg-flow absolute inset-y-0 left-0 block w-[200%]" style={{ background: `linear-gradient(110deg, ${c.a}, ${c.b}, ${c.c}, ${c.b}, ${c.a}, ${c.b}, ${c.c}, ${c.b}, ${c.a})` }} />
                <span className="tg-sweep absolute inset-y-0 left-0 block w-[30%]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.65), transparent)' }} />
            </span>
            <span aria-hidden className="pointer-events-none absolute inset-0">
                {[12, 28, 44, 60, 76, 90].map((x, i) => (
                    <span key={i} className="tg-rise absolute bottom-1" style={{ left: `${x}%`, animationDelay: `${i * 0.37}s`, animationDuration: `${1.9 + (i % 3) * 0.4}s` }}>
                        {byTopic ? <TgStar s={i % 2 ? 9 : 12} c={c.star} /> : <TgDiamond s={i % 2 ? 7 : 9} c={c.star} />}
                    </span>
                ))}
            </span>
        </>
    )
}

/** Переключатель «Темы | ЕГЭ»: ползунок едет с разгоном и затуханием (пружина), в пути чуть растягивается; зелёный со звёздочками — тренажёр, синий с искрами — практика. */
function ModeToggle({ byTopic, onChange }: { byTopic: boolean; onChange: (b: boolean) => void }) {
    const c = byTopic ? TG_GREEN : TG_BLUE
    const label = (on: boolean, text: string, I: LucideIcon) => (
        <button type="button" aria-pressed={on} onClick={() => onChange(text === 'По темам')}
            className="relative z-10 flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[15px] font-black transition-colors duration-200" style={{ color: on ? '#0F1A0B' : '#9AA7B0', textShadow: on ? '0 1px 0 rgba(255,255,255,.35)' : 'none' }}>
            <I className="h-4 w-4" strokeWidth={2.8} />{text}
        </button>
    )
    return (
        <div role="group" aria-label="Вид списка" className="relative flex flex-1 rounded-2xl bg-[#0E1518] p-1" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>
            <motion.span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[11px] border-b-4"
                initial={false}
                animate={{ x: byTopic ? '0%' : '100%', scaleX: [1, 1.22, 1], scaleY: [1, 0.9, 1], borderBottomColor: c.edge }}
                transition={{ x: { type: 'spring', stiffness: 380, damping: 24, mass: 0.9 }, scaleX: { duration: 0.45, ease: 'easeInOut' }, scaleY: { duration: 0.45, ease: 'easeInOut' }, borderBottomColor: { duration: 0.3 } }}
                style={{ boxShadow: `0 0 14px 2px ${c.glow}` }}>
                <ToggleFx byTopic={byTopic} />
            </motion.span>
            {label(byTopic, 'По темам', Dumbbell)}
            {label(!byTopic, 'ЕГЭ', Swords)}
        </div>
    )
}

/** Цвета и пороги — те же, что у медалей тренажёра (`medalFor` в nav-sheet-ui): бронза от первого шага, серебро с 50%, золото на 100%. */
const MEDAL_COLORS = { bronze: '#B9784F', silver: '#3F9FE0', gold: '#F0A818' }
const pctColor = (p: number) => (p >= 100 ? MEDAL_COLORS.gold : p >= 50 ? MEDAL_COLORS.silver : p > 0 ? MEDAL_COLORS.bronze : '#3A474E')

/** Три звезды-медали: левая бронзовая (начато), правая серебряная (больше половины), большая центральная золотая (всё пройдено). Под карточкой тонкая полоса процента того же цвета. */
function TopicStars({ p }: { p: number }) {
    const on = [p > 0, p >= 100, p >= 50] // левая, центр, правая
    const col = [MEDAL_COLORS.bronze, MEDAL_COLORS.gold, MEDAL_COLORS.silver]
    const size = ['h-5 w-5', 'h-8 w-8', 'h-[26px] w-[26px]']
    return (
        <span className="flex shrink-0 items-end gap-0.5" aria-label={`${p}%`}>
            {[0, 1, 2].map((i) => (
                <Star key={i} className={size[i]} strokeWidth={2} style={{ color: on[i] ? col[i] : '#34434B', fill: on[i] ? col[i] : 'transparent', marginBottom: i === 1 ? 4 : 0 }} />
            ))}
        </span>
    )
}

function TopicList({ groups }: { groups: TopicGroup[] }) {
    return (
        <div className="space-y-4">
            <p className="px-1 text-lg font-black text-[#F2F7FB]">Теория по темам</p>
            {groups.map((g) => (
                <section key={g.title}>
                    <div className="mb-1.5 px-2.5"><p className="text-sm font-black text-[#F2C35B]">{g.title}</p></div>
                    <div className="space-y-2">
                        {g.topics.map((t) => (
                            <Link key={t.id} href={`/trainer?topic=${encodeURIComponent(t.title)}`} className="block overflow-hidden rounded-xl border-2 border-[#2A363C] bg-[#1B252A] text-left active:scale-[.99]">
                                <span className="flex items-center gap-2.5 p-2">
                                    <span className="min-w-0 flex-1 pl-1"><span className="block text-[15px] font-black leading-tight text-[#F2F7FB]">{t.title}</span><span className="mt-0.5 block text-xs font-bold text-[#9AA7B0]">{t.doneLessons} из {t.totalLessons} уроков</span></span>
                                    <TopicStars p={t.percent} />
                                    <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" />
                                </span>
                                <span className="block h-1.5 w-full bg-[#26333B]"><span className="block h-full" style={{ width: `${Math.min(100, t.percent)}%`, background: pctColor(t.percent) }} /></span>
                            </Link>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    )
}

export function EgeHome({ items, mood, cont, top, mid, hideList, topicGroups }: { items: HomeItem[]; mood: CatMood; cont: { href: string; label: string; sub?: string } | null; top?: React.ReactNode; mid?: React.ReactNode; hideList?: boolean; topicGroups?: TopicGroup[] }) {
    const [byTopic, setByTopic] = useState(false)
    useEffect(() => { try { if (localStorage.getItem(MODE_KEY) === 'topics') setByTopic(true) } catch { /* не критично */ } }, [])
    const change = (v: boolean) => { setByTopic(v); try { localStorage.setItem(MODE_KEY, v ? 'topics' : 'ege') } catch { /* не критично */ } }
    const m = MOOD[mood]
    const fixed = items.filter((i) => i.state === 'fixed').length
    const sorted = [...items].sort((a, b) => taskOfSlot(a.num) - taskOfSlot(b.num))
    const contTask = (() => { const m = cont?.href.match(/task=(\d+)/); return m ? Number(m[1]) : null })()
    const next = pickNextStep(items, contTask)
    const base = sorted.filter((i) => taskOfSlot(i.num) <= 12)
    // как «последний активный урок» в тренажёре: один раз плавно подводим «Сейчас» к центру, если ученик ещё не листал
    useEffect(() => {
        if (byTopic || !next) return
        const t = setTimeout(() => {
            if (window.scrollY > 60) return
            document.querySelector('[data-next-step]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 900)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [next?.n, next?.kind])
    return (
        <div className="space-y-3 pb-6">
            {top}
            <Link href="/learn?hangar=1" className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#2A363C] bg-[#1B252A] p-2 text-left active:scale-[.99]">
                <span className="flex h-16 w-16 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-[#0F171B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.img ? <img src={m.img} alt="" className="h-[92%] w-auto object-contain" draggable={false} /> : <img src="/hangar/bg.webp" alt="" className="h-full w-full object-cover" style={{ objectPosition: '50% 80%' }} draggable={false} />}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-black text-[#F2F7FB]">Ангар · {fixed}/{items.length} починено</span>
                    <span className="block text-sm font-black" style={{ color: m.color }}>{m.text}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" />
            </Link>
            {mid}
            {!mid && topicGroups && (
                <div className="flex items-stretch gap-3">
                    <ModeToggle byTopic={byTopic} onChange={change} />
                    {cont ? (
                        <Link href={cont.href} className="flex flex-1 items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] px-2 py-2 text-[15px] font-black leading-tight text-[#16240C] active:border-b-0">
                            <Play className="h-4 w-4 shrink-0" fill="currentColor" /><span className="min-w-0 text-left">{cont.label}{cont.sub && <span className="block text-xs font-bold opacity-80">{cont.sub}</span>}</span>
                        </Link>
                    ) : <span className="flex-1" />}
                </div>
            )}
            {!mid && !topicGroups && cont && (
                <Link href={cont.href} className="flex w-full items-center justify-center gap-2 rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] py-2.5 text-[15px] font-black text-[#16240C] active:border-b-0">
                    <Play className="h-4 w-4" fill="currentColor" />{cont.label}
                </Link>
            )}
            {topicGroups ? (
                // оба вида лежат друг на друге в одной ячейке: высота страницы не меняется и ничего не прыгает, меняется только прозрачность
                <div className="grid">
                    <div className="space-y-3 transition-[opacity,transform] duration-300" style={{ gridArea: '1 / 1', opacity: byTopic ? 0 : 1, transform: byTopic ? 'translateY(8px)' : 'none', visibility: byTopic ? 'hidden' : 'visible' }} aria-hidden={byTopic}>
                        <Group title="Базовая часть" items={base} next={next} offset={0} />
                        <Group title="Вторая часть" items={sorted.filter((i) => taskOfSlot(i.num) > 12)} next={next} offset={base.length} />
                    </div>
                    <div className="transition-[opacity,transform] duration-300" style={{ gridArea: '1 / 1', opacity: byTopic ? 1 : 0, transform: byTopic ? 'none' : 'translateY(8px)', visibility: byTopic ? 'visible' : 'hidden', alignSelf: 'start' }} aria-hidden={!byTopic}>
                        <TopicList groups={topicGroups} />
                    </div>
                </div>
            ) : (<>
            {!hideList && <Group title="Базовая часть" items={base} next={next} offset={0} />}
            {!hideList && <Group title="Вторая часть" items={sorted.filter((i) => taskOfSlot(i.num) > 12)} next={next} offset={base.length} />}
            </>)}
        </div>
    )
}
