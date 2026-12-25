'use client'

// Тестовая страница: баунс угла, который растёт ТОЛЬКО в сторону дуги (от вершины), а не раздувается во все стороны.
// Чертёж — треугольник ALC (угол C), как в разборе. Только transform и opacity; масштабируем вокруг вершины.
// Выбранный вариант потом выносится в общий компонент «баунс угла».
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const A = { x: 30, y: 160 }, C = { x: 370, y: 160 }, L = { x: 200, y: 62 }
const BLUE = '#5AA9E6', PURPLE = '#B77DFF', DARK = '#10181C', WHITE = '#F2F7FB'
const R = 62

const unit = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const dx = to.x - from.x, dy = to.y - from.y, n = Math.hypot(dx, dy) || 1
    return { x: dx / n, y: dy / n }
}
// Сектор угла в вершине o между лучами к a и b, радиус r
const sector = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }, r: number) => {
    const ua = unit(o, a), ub = unit(o, b), cr = ua.x * ub.y - ua.y * ub.x
    const pa = { x: o.x + ua.x * r, y: o.y + ua.y * r }, pb = { x: o.x + ub.x * r, y: o.y + ub.y * r }
    const arc = `A ${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${pb.x} ${pb.y}`
    const bis = unit({ x: 0, y: 0 }, { x: ua.x + ub.x, y: ua.y + ub.y })
    return { fill: `M ${o.x} ${o.y} L ${pa.x} ${pa.y} ${arc} Z`, arc: `M ${pa.x} ${pa.y} ${arc}`, bis }
}
const SC = sector(C, A, L, R)
// Вершина C — точка роста. Framer для SVG сам ставит transform-box: fill-box, поэтому точку роста задаём долями габарита самой фигуры
const arcPoints = (() => {
    const ua = unit(C, A), ub = unit(C, L), a0 = Math.atan2(ua.y, ua.x)
    let d = Math.atan2(ub.y, ub.x) - a0
    while (d > Math.PI) d -= 2 * Math.PI
    while (d < -Math.PI) d += 2 * Math.PI
    return Array.from({ length: 41 }, (_, i) => ({ x: C.x + Math.cos(a0 + (d * i) / 40) * R, y: C.y + Math.sin(a0 + (d * i) / 40) * R }))
})()
const boxOf = (pts: { x: number; y: number }[]) => ({ x0: Math.min(...pts.map((q) => q.x)), x1: Math.max(...pts.map((q) => q.x)), y0: Math.min(...pts.map((q) => q.y)), y1: Math.max(...pts.map((q) => q.y)) })
const BOX_FILL = boxOf([C, ...arcPoints]), BOX_ARC = boxOf(arcPoints)
const Grow = ({ children, arcOnly, ...m }: { children: React.ReactNode; arcOnly?: boolean } & React.ComponentProps<typeof motion.g>) => {
    const b = arcOnly ? BOX_ARC : BOX_FILL
    return <motion.g style={{ originX: (C.x - b.x0) / (b.x1 - b.x0), originY: (C.y - b.y0) / (b.y1 - b.y0) }} {...m}>{children}</motion.g>
}

type Variant = { id: string; title: string; note: string; render: (k: number) => React.ReactNode; loop?: boolean }

const Label = ({ text, k, delay = 0, bounce = true }: { text: string; k: number; delay?: number; bounce?: boolean }) => (
    <motion.text key={`l${k}`} x={C.x + SC.bis.x * (R + 20)} y={C.y + SC.bis.y * (R + 20)} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={900} fill={BLUE} stroke={DARK} strokeWidth={4} paintOrder="stroke"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' } as React.CSSProperties}
        initial={{ scale: bounce ? 0.6 : 1 }} animate={{ scale: bounce ? [0.6, 1.5, 0.9, 1.15, 1] : 1 }} transition={{ duration: 0.9, delay }}>{text}</motion.text>
)
const Base = ({ opacity = 0.4 }: { opacity?: number }) => (
    <>
        <path d={SC.fill} fill={BLUE} opacity={opacity} />
        <path d={SC.arc} fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
    </>
)

const VARIANTS: Variant[] = [
    {
        id: 'A', title: 'A. Эхо вперёд', note: 'Сектор растёт от вершины в сторону дуги: больше, меньше, чуть больше, на место. Вниз и назад не раздувается.',
        render: (k) => (
            <>
                <Grow key={`a${k}`} initial={{ scale: 1 }} animate={{ scale: [1, 1.5, 0.92, 1.18, 1] }} transition={{ duration: 0.95, ease: 'easeOut' }}><Base /></Grow>
                <Label text="?" k={k} />
            </>
        ),
    },
    {
        id: 'B', title: 'B. Волны от вершины', note: 'Сектор стоит, от него по очереди расходятся три дуги и тают. Расходятся только внутри угла.',
        render: (k) => (
            <>
                <Base />
                {[0, 0.28, 0.56].map((d, i) => (
                    <Grow arcOnly key={`b${k}${i}`} initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 1.9], opacity: [0.9, 0] }} transition={{ duration: 0.95, delay: d, ease: 'easeOut' }}>
                        <path d={SC.arc} fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
                    </Grow>
                ))}
                <Label text="?" k={k} />
            </>
        ),
    },
    {
        id: 'C', title: 'C. Эхо-копии', note: 'Три полупрозрачные копии сектора по очереди вылетают от вершины в сторону дуги и растворяются.',
        render: (k) => (
            <>
                <Base />
                {[0, 0.25, 0.5].map((d, i) => (
                    <Grow key={`c${k}${i}`} initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 1.7], opacity: [0.8, 0] }} transition={{ duration: 0.9, delay: d, ease: 'easeOut' }}>
                        <path d={SC.fill} fill={BLUE} opacity={0.5} /><path d={SC.arc} fill="none" stroke={BLUE} strokeWidth={4} />
                    </Grow>
                ))}
                <Label text="?" k={k} />
            </>
        ),
    },
    {
        id: 'D', title: 'D. Вдох', note: 'Медленно дышит: растёт от вершины и возвращается, три раза с паузой. Подходит, пока ждём ответ.', loop: true,
        render: (k) => (
            <>
                <Grow key={`d${k}`} animate={{ scale: [1, 1.28, 1] }} transition={{ duration: 1.1, repeat: 2, repeatDelay: 0.35, ease: 'easeInOut' }}><Base /></Grow>
                <Label text="?" k={k} bounce={false} />
            </>
        ),
    },
    {
        id: 'E', title: 'E. Выстрел', note: 'Сектор появляется из вершины: из точки вылетает с перелётом и садится на место. Для первого показа угла.',
        render: (k) => (
            <>
                <Grow key={`e${k}`} initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.35, 0.92, 1.05, 1], opacity: [0, 1, 1, 1, 1] }} transition={{ duration: 0.9, ease: 'easeOut' }}><Base /></Grow>
                <Label text="α" k={k} delay={0.5} />
            </>
        ),
    },
    {
        id: 'F', title: 'F. Эхо вперёд и волна', note: 'Вариант A, а за ним одна волна: сначала сектор вырастает, потом от дуги уходит круг. Заметнее всех.',
        render: (k) => (
            <>
                <Grow key={`f${k}`} initial={{ scale: 1 }} animate={{ scale: [1, 1.45, 0.92, 1.12, 1] }} transition={{ duration: 0.9, ease: 'easeOut' }}><Base /></Grow>
                <Grow arcOnly key={`fw${k}`} initial={{ opacity: 0 }} animate={{ scale: [1, 2], opacity: [0.9, 0] }} transition={{ duration: 0.9, delay: 0.7, ease: 'easeOut' }}>
                    <path d={SC.arc} fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
                </Grow>
                <Label text="?" k={k} />
            </>
        ),
    },
]

const Card = ({ v, auto }: { v: Variant; auto: boolean }) => {
    const [k, setK] = useState(0)
    useEffect(() => { if (!auto) return; const t = setInterval(() => setK((n) => n + 1), v.loop ? 4800 : 3200); return () => clearInterval(t) }, [auto, v.loop])
    return (
        <section className="rounded-2xl border-2 border-[#2C3A41] bg-[#1B262C] p-3">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-black text-white">{v.title}</h2>
                <button type="button" onClick={() => setK((n) => n + 1)} className="rounded-xl border-2 border-b-4 border-[#2C3A41] bg-[#223038] px-3 py-1 text-sm font-black text-white active:border-b-2">Ещё раз</button>
            </div>
            <p className="mb-1 text-sm text-[#9FB2BD]">{v.note}</p>
            <svg viewBox="0 20 400 180" className="w-full select-none overflow-visible">
                {/* левый угол A — тот же α, стоит спокойно */}
                <path d={sector(A, C, L, R).fill} fill={BLUE} opacity={0.18} />
                <path d={`M ${A.x} ${A.y} L ${C.x} ${C.y} L ${L.x} ${L.y} Z`} fill="none" stroke="#C9D3D9" strokeWidth={3} strokeLinejoin="round" />
                {v.render(k)}
                {[['A', A, -16, 14], ['L', L, 0, -16], ['C', C, 16, 14]].map(([n, p, dx, dy]) => (
                    <text key={n as string} x={(p as typeof A).x + (dx as number)} y={(p as typeof A).y + (dy as number)} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={900} fill={WHITE} stroke={DARK} strokeWidth={4} paintOrder="stroke">{n as string}</text>
                ))}
                <circle cx={L.x} cy={L.y} r={5} fill={WHITE} stroke={DARK} strokeWidth={2} />
            </svg>
        </section>
    )
}

export default function TestAngleBounce() {
    const [auto, setAuto] = useState(true)
    return (
        <main className="mx-auto flex max-w-[480px] flex-col gap-4 bg-[#161F23] px-4 py-8">
            <h1 className="text-2xl font-black text-white">Баунс угла</h1>
            <p className="text-[#9FB2BD]">Угол C растёт только внутрь, в сторону дуги: масштаб вокруг вершины. Только transform и opacity.</p>
            <button type="button" onClick={() => setAuto((a) => !a)} className="self-start rounded-xl border-2 border-b-4 border-[#2C3A41] bg-[#223038] px-3 py-1.5 text-sm font-black text-white active:border-b-2">{auto ? 'Остановить повтор' : 'Повторять по кругу'}</button>
            {VARIANTS.map((v) => <Card key={v.id} v={v} auto={auto} />)}
        </main>
    )
}
