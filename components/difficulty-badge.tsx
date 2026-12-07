'use client'

// «Сложность» задания (1 — легко, 2 — средне, 3 — тяжело). Несколько вариантов дизайна,
// сравнить их можно на /test-difficulty. Картинки — public/diff-catdogs/{easy,norm,hard}-N.webp.

import { HintLamp } from '@/components/hint-button'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Skull } from 'lucide-react'
import { hexToRgba } from '@/src/constants/lessonButtonColors'
import { cn } from '@/lib/utils'

export type DifficultyLevel = 1 | 2 | 3
export type DifficultyVariant = 'squares' | 'skulls' | 'flames' | 'meter' | 'pill' | 'bars'

export const DIFF_COLORS = { 1: '#78C93C', 2: '#F2C35B', 3: '#DC605B' } as const
const DIFF_WORDS = { 1: 'Изи', 2: 'Норм', 3: 'Хард' } as const
const DIFF_PICS = { 1: { name: 'easy', count: 13 }, 2: { name: 'norm', count: 15 }, 3: { name: 'hard', count: 15 } } as const

// Картинка выбирается после монтирования — без рассинхрона сервера и браузера.
const usePic = (level: DifficultyLevel) => {
    const [pic, setPic] = useState<string | null>(null)
    useEffect(() => {
        const d = DIFF_PICS[level]
        setPic(`/diff-catdogs/${d.name}-${1 + Math.floor(Math.random() * d.count)}.webp`)
    }, [level])
    return pic
}

const Pic = ({ level, size = 'w-12 h-12' }: { level: DifficultyLevel; size?: string }) => {
    const pic = usePic(level)
    return (
        <div className={size}>
            {pic && <motion.img key={pic} src={pic} alt="" className="w-full h-full object-contain"
                initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 12 }} />}
        </div>
    )
}

const Label = () => <span className="text-[9px] font-black uppercase text-[#9AA7B0]">сложность</span>

const Frame = ({ level, children }: { level: DifficultyLevel; children: React.ReactNode }) => (
    <div className="shrink-0 flex flex-col items-center gap-1 px-1.5 py-1.5 rounded-xl border-2 bg-[#161F23]"
        style={{ borderColor: hexToRgba(DIFF_COLORS[level], 0.45) }}>
        {children}
    </div>
)

// Три значка: заполненные — цветом уровня (появляются по очереди с отскоком), пустые — серые.
const Icons = ({ level, icon }: { level: DifficultyLevel; icon: 'skull' | 'flame' }) => {
    const color = DIFF_COLORS[level]
    const Icon = icon === 'skull' ? Skull : Flame
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3].map((i) => {
                const on = i <= level
                return (
                    <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 10, delay: 0.15 + i * 0.12 }}>
                        <Icon className="w-4 h-4" strokeWidth={2.4} color={on ? color : '#3A464E'}
                            fill={on ? hexToRgba(color, 0.35) : 'transparent'} />
                    </motion.span>
                )
            })}
        </div>
    )
}

// Полукруглая шкала со стрелкой (как спидометр).
const Meter = ({ level }: { level: DifficultyLevel }) => {
    const color = DIFF_COLORS[level]
    const angle = { 1: -60, 2: 0, 3: 60 }[level]
    const seg = (a0: number, a1: number) => {
        const r = 20, cx = 26, cy = 26
        const p = (a: number) => [cx + r * Math.cos(((a - 90) * Math.PI) / 180), cy + r * Math.sin(((a - 90) * Math.PI) / 180)]
        const [x0, y0] = p(a0), [x1, y1] = p(a1)
        return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`
    }
    return (
        <svg viewBox="0 0 52 32" className="w-14 h-9">
            <path d={seg(-88, -32)} stroke={DIFF_COLORS[1]} strokeWidth={5} fill="none" strokeLinecap="round" opacity={level === 1 ? 1 : 0.3} />
            <path d={seg(-26, 26)} stroke={DIFF_COLORS[2]} strokeWidth={5} fill="none" strokeLinecap="round" opacity={level === 2 ? 1 : 0.3} />
            <path d={seg(32, 88)} stroke={DIFF_COLORS[3]} strokeWidth={5} fill="none" strokeLinecap="round" opacity={level === 3 ? 1 : 0.3} />
            <motion.g style={{ originX: '26px', originY: '26px' }} initial={{ rotate: -90 }} animate={{ rotate: angle }}
                transition={{ type: 'spring', stiffness: 140, damping: 8, delay: 0.2 }}>
                <line x1={26} y1={26} x2={26} y2={10} stroke="#F2F7FB" strokeWidth={2.5} strokeLinecap="round" />
            </motion.g>
            <circle cx={26} cy={26} r={3.2} fill={color} />
        </svg>
    )
}

// «Уровень сигнала»: три столбика растущей высоты. Пустые стоят сразу, цветные выпрыгивают по очереди (play),
// а третий у сложного задания ещё и дрожит.
const BAR_STEP = 0.35
const Bars = ({ level, big, play = true }: { level: DifficultyLevel; big?: boolean; play?: boolean }) => {
    const color = DIFF_COLORS[level]
    return (
        <div className={big ? 'flex items-end gap-1.5 h-9' : 'flex items-end gap-1 h-5'}>
            {[1, 2, 3].map((i) => {
                const on = i <= level, shake = level === 3 && i === 3
                const delay = 0.2 + (i - 1) * BAR_STEP
                return (
                    <motion.span key={i} className={cn('relative block', big ? 'w-4' : 'w-2.5')} style={{ height: `${i * 33}%`, originY: 1 }}
                        animate={play && shake ? { rotate: [0, -16, 15, -13, 12, -8, 7, -3, 0], scale: [1, 1.18, 1.18, 1.14, 1.14, 1.08, 1.06, 1.02, 1] } : { rotate: 0, scale: 1 }}
                        transition={{ delay: delay + 0.35, duration: 0.9, repeat: play && shake ? 1 : 0, repeatDelay: 0.5 }}>
                        <span className={cn('absolute inset-0 bg-[#2A363D]', big ? 'rounded' : 'rounded-sm')} />
                        {on && (
                            <motion.span className={cn('absolute inset-0 origin-bottom', big ? 'rounded' : 'rounded-sm')} style={{ backgroundColor: color, originY: 1 }}
                                initial={{ scaleY: 0 }} animate={{ scaleY: play ? 1 : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 9, delay }} />
                        )}
                    </motion.span>
                )
            })}
        </div>
    )
}

export const DifficultyBadge = ({ level, variant = 'squares', play, big }: { level: DifficultyLevel; variant?: DifficultyVariant; play?: boolean; big?: boolean }) => {
    const color = DIFF_COLORS[level]
    if (variant === 'pill') {
        // Компактно в одну строку: слово + черепки, без картинки.
        return (
            <div className="shrink-0 flex items-center gap-1.5 pl-2.5 pr-2 py-1 rounded-full border-2"
                style={{ borderColor: hexToRgba(color, 0.55), backgroundColor: hexToRgba(color, 0.12) }}>
                <span className="text-xs font-black uppercase" style={{ color }}>{DIFF_WORDS[level]}</span>
                <Icons level={level} icon="skull" />
            </div>
        )
    }
    if (variant === 'bars') {
        // Без рамки и разделителя: «Сложность» → стикер → столбики. Стоит справа сверху (absolute), условие не сдвигает.
        return (
            <div className={cn('shrink-0 flex flex-col items-center gap-1.5', big ? 'w-[104px] md:w-[136px]' : 'w-[64px] md:w-[104px]')}>
                <span className={cn('font-black uppercase text-[#9AA7B0]', big ? 'text-[11px] md:text-xs' : 'text-[9px] md:text-xs')}>Сложность</span>
                <Pic level={level} size={big ? 'w-[104px] h-[104px] md:w-32 md:h-32' : 'w-14 h-14 md:w-24 md:h-24'} />
                <Bars level={level} big play={play} />
            </div>
        )
    }
    return (
        <Frame level={level}>
            <Label />
            <Pic level={level} />
            {variant === 'squares' && (
                <div className="flex gap-1">
                    {[1, 2, 3].map((i) => (
                        <span key={i} className="w-3.5 h-3.5 rounded-[4px] border"
                            style={i <= level ? { backgroundColor: color, borderColor: color } : { backgroundColor: 'transparent', borderColor: '#3A464E' }} />
                    ))}
                </div>
            )}
            {variant === 'skulls' && <Icons level={level} icon="skull" />}
            {variant === 'flames' && <Icons level={level} icon="flame" />}
            {variant === 'meter' && <Meter level={level} />}
        </Frame>
    )
}

// Неразрывная формула шире колонки слева от котика — уменьшаем целиком, чтобы не вылезала
const FitBox = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    const box = useRef<HTMLDivElement>(null)
    const inner = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const b = box.current, el = inner.current
        if (!b || !el) return
        const fit = () => {
            el.style.setProperty('zoom', '1')
            // по самому широкому элементу: отцентрованное вылезает в обе стороны, и scrollWidth колонки это не видит
            let need = el.scrollWidth
            el.querySelectorAll<HTMLElement>('*').forEach((n) => {
                // скрытая MathML-копия формулы KaTeX широкая, но её не видно
                if (!n.closest('.katex-mathml')) need = Math.max(need, n.offsetWidth || 0, n.scrollWidth || 0)
            })
            const have = b.clientWidth
            if (need > have + 1 && have > 0) el.style.setProperty('zoom', String(have / need))
        }
        fit()
        // содержимое печатается и меняется — следим и за ним, и за шириной колонки
        const ro = new ResizeObserver(fit)
        ro.observe(b)
        const mo = new MutationObserver(fit)
        mo.observe(el, { childList: true, subtree: true, characterData: true })
        return () => { ro.disconnect(); mo.disconnect() }
    }, [])
    return <div ref={box} className={cn('min-w-0', className)}><div ref={inner} className="w-full">{children}</div></div>
}

// Уровень по месту задания в серии (серии идут от простого к сложному): начало — изи, середина — норм, конец — хард.
export const trialLevel = (n: number, total: number): DifficultyLevel =>
    Math.min(3, Math.max(1, 1 + Math.floor(((n - 1) * 3) / Math.max(1, total)))) as DifficultyLevel

// Компактно, в одну строку со счётчиком: стикер, рядом «Сложность» и столбики.
const CompactBadge = ({ level, play }: { level: DifficultyLevel; play: boolean }) => (
    <div className="shrink-0 flex items-center gap-1.5">
        <Pic level={level} size="w-12 h-12 md:w-16 md:h-16" />
        <div className="flex flex-col items-center gap-1">
            <span className="text-[9px] md:text-[11px] font-black uppercase leading-none text-[#9AA7B0]">Сложность</span>
            <Bars level={level} play={play} />
        </div>
    </div>
)

// Выход «сложности»: сначала задание встаёт на экран само, потом котик прилетает справа. start — задание готово
// (однажды выехав, назад не уезжает). Только transform/opacity.
const useEntrance = (start: boolean, delay: number) => {
    const [entered, setEntered] = useState(false)
    useEffect(() => {
        if (!start || entered) return
        const t = setTimeout(() => setEntered(true), delay)
        return () => clearTimeout(t)
    }, [start, entered, delay])
    return entered
}

export const FlyIn = ({ entered, children, className }: { entered: boolean; children: React.ReactNode; className?: string }) => (
    <motion.div className={className} initial={{ x: 90, opacity: 0, rotate: 16, scale: 0.7 }}
        animate={entered ? { x: 0, opacity: 1, rotate: 0, scale: 1 } : { x: 90, opacity: 0, rotate: 16, scale: 0.7 }}
        transition={{ type: 'spring', stiffness: 230, damping: 15 }}>
        {children}
    </motion.div>
)

// Новое задание в той же серии: значок не меняется скачком, а отскакивает (и столбики выпрыгивают заново)
const Swap = ({ n, level, children }: { n: number; level: DifficultyLevel; children: React.ReactNode }) => {
    const first = useRef(`${n}-${level}`)
    const key = `${n}-${level}`
    return (
        <motion.div key={key} initial={key === first.current ? false : { scale: 0.5, rotate: -12, y: -10 }} animate={{ scale: 1, rotate: 0, y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 9 }}>
            {children}
        </motion.div>
    )
}

// То же для значка, поставленного вручную поверх задания
export const FlyingDifficulty = ({ level }: { level: DifficultyLevel }) => {
    const entered = useEntrance(true, 700)
    return <FlyIn entered={entered}><Swap n={0} level={level}><DifficultyBadge level={level} variant="bars" play={entered} /></Swap></FlyIn>
}

// Где стоит сложность у задания с рисунком (примерка — /test-difficulty-layout):
// top — вверху справа; center — по середине высоты рисунка; overlay — счётчик поверх пустого верха рисунка,
// сложность по середине; header — одной строкой со счётчиком, рисунок во всю ширину под ней.
export type DifficultyLayout = 'top' | 'center' | 'overlay' | 'header'
// Выбран третий вариант: на кубах — overlay (сверху в рисунке есть пустое место), у остальных чертежей — center,
// чтобы счётчик не наехал на линии.
const DEFAULT_LAYOUT: DifficultyLayout = 'center'

// «Сложность» у задания тренировки. children — счётчик (и всё, что должно стоять в одной строке со сложностью);
// figure — рисунок задания: тогда счётчик над рисунком слева, а сложность столбиком справа от него.
// n — номер задания с 1; level задаёт уровень вручную; dessert — последний вопрос-десерт урока, всегда изи;
// show=false — сложность скрыта, но место за ней остаётся (рисунок не прыгает).
export const TrialDifficulty = ({ n, total, level, dessert, children, figure, show = true, layout = DEFAULT_LAYOUT, noLamp = false, big = false }: {
    n: number; total: number; level?: DifficultyLevel; dessert?: boolean; children?: React.ReactNode; figure?: React.ReactNode; show?: boolean; layout?: DifficultyLayout; noLamp?: boolean; big?: boolean
}) => {
    const value = level ?? (dessert ? 1 : trialLevel(n, total))
    const hidden = show ? undefined : 'invisible'
    const withFigure = figure !== undefined
    // рисунку даём нарисоваться по центру, строке-счётчику столько времени не нужно
    const entered = useEntrance(show, withFigure ? 1100 : 450)
    // крупный котик столбиком справа от задания (финальная тренировка разборов)
    if (!withFigure && big) return (
        <div className="w-full grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2">
            <FitBox>{children}</FitBox>
            <div className="flex flex-col items-end gap-2">
                {!noLamp && <HintLamp className={hidden} />}
                <FlyIn entered={entered} className={hidden}><Swap n={n} level={value}><DifficultyBadge level={value} variant="bars" play={entered} big /></Swap></FlyIn>
            </div>
        </div>
    )
    if (!withFigure) return (
        <div className="w-full flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">{children}</div>
            <FlyIn entered={entered} className={hidden}><Swap n={n} level={value}><CompactBadge level={value} play={entered} /></Swap></FlyIn>
            {!noLamp && <HintLamp className={hidden} />}
        </div>
    )
    const counter = <div className={cn('transition-opacity duration-500', !entered && 'opacity-0', hidden)}>{children}</div>
    // лампочка — у правого края, над столбиком сложности, на уровне счётчика
    const lamp = noLamp ? null : <HintLamp className={hidden} />
    const badge = <FlyIn entered={entered} className={hidden}><Swap n={n} level={value}><DifficultyBadge level={value} variant="bars" play={entered} big={big} /></Swap></FlyIn>
    // пока сложности нет, рисунок стоит посередине (сдвиг на полширины значка), потом уезжает влево
    const drawing = (
        <div className={cn('origin-top transition-transform duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)]', !entered && (big ? 'translate-x-[56px] md:translate-x-[72px]' : 'translate-x-[36px] scale-[1.07] md:translate-x-[56px]'))}>
            {big ? <FitBox>{figure}</FitBox> : figure}
        </div>
    )
    if (layout === 'header') return (
        <div className="w-full flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">{children}</div>
                <FlyIn entered={entered} className={hidden}><Swap n={n} level={value}><CompactBadge level={value} play={entered} /></Swap></FlyIn>
                {lamp}
            </div>
            {figure}
        </div>
    )
    if (layout === 'center' || layout === 'overlay') return (
        <div className="w-full grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2">
            <div className={layout === 'center' ? 'col-start-1 row-start-1 mb-1' : 'col-start-1 row-start-2 z-10 self-start justify-self-start'}>{counter}</div>
            <div className="col-start-1 row-start-2 min-w-0">{drawing}</div>
            {layout === 'center' ? (
                <>
                    <div className="col-start-2 row-start-1 justify-self-end empty:hidden">{lamp}</div>
                    <div className="col-start-2 row-start-2">{badge}</div>
                </>
            ) : (
                // overlay: счётчик лежит поверх рисунка, поэтому лампочка и сложность — в одной колонке, не налезая друг на друга
                <div className="col-start-2 row-start-2 flex flex-col items-end gap-2 self-stretch">
                    {lamp}
                    <div className="my-auto">{badge}</div>
                </div>
            )}
        </div>
    )
    return (
        <div className="w-full flex items-start gap-2">
            <div className="min-w-0 flex-1 flex flex-col gap-2">
                {counter}
                {drawing}
            </div>
            <div className="flex flex-col items-end gap-2">
                {lamp}
                {badge}
            </div>
        </div>
    )
}
