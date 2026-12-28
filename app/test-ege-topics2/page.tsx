'use client'
// Тест: как показать прогресс в режиме «Темы» (вместо круга с процентом). Данные выдуманные.
import { useLayoutEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Star } from 'lucide-react'

type T = { title: string; done: number; total: number }
const GROUPS: { title: string; topics: T[] }[] = [
    { title: 'Алгебра', topics: [{ title: 'Степени и корни', done: 12, total: 12 }, { title: 'Логарифмы', done: 8, total: 14 }, { title: 'Теорема Виета', done: 0, total: 6 }] },
    { title: 'Функции', topics: [{ title: 'Парабола', done: 2, total: 10 }, { title: 'Производная', done: 7, total: 16 }, { title: 'Графики', done: 15, total: 16 }] },
    { title: 'Вероятность', topics: [{ title: 'Классическая вероятность', done: 4, total: 5 }, { title: 'Формула Бернулли', done: 1, total: 9 }] },
]
const pct = (t: T) => Math.round((t.done / t.total) * 100)
/** Цвет прогресса: чем дальше, тем «теплее» к золоту; 0 — серый. Приглушённый, как на главной. */
const lvl = (p: number) => (p >= 100 ? '#E0BE55' : p >= 66 ? '#7DB35B' : p >= 33 ? '#6C9FC9' : p > 0 ? '#B98F63' : '#3A474E')

const Wrap = ({ children, extra }: { children: React.ReactNode; extra?: React.CSSProperties }) => (
    <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2 text-left" style={extra}>{children}</div>
)
const Title = ({ t }: { t: T }) => (
    <span className="min-w-0 flex-1 pl-1"><span className="block text-[15px] font-black leading-tight text-[#F2F7FB]">{t.title}</span><span className="mt-0.5 block text-xs font-bold text-[#9AA7B0]">{t.done} из {t.total} уроков</span></span>
)

/* А. Кольцо с процентом: цвет по уровню, дуга с градиентной «головкой» */
function Ring({ t }: { t: T }) {
    const p = pct(t), c = lvl(p), size = 46, sw = 5, r = (size - sw) / 2
    return (
        <Wrap>
            <Title t={t} />
            <span className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="absolute inset-0 -rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#26333B" strokeWidth={sw} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p / 100)} 1`} /></svg>
                {p >= 100 ? <Check className="h-5 w-5" strokeWidth={4} style={{ color: c }} /> : <span className="text-[13px] font-black" style={{ color: p ? '#F2F7FB' : '#5C6B73' }}>{p}%</span>}
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" />
        </Wrap>
    )
}

/* Б. Сегменты: по чёрточке на каждый урок, пройденные закрашены */
function Segs({ t }: { t: T }) {
    const p = pct(t), c = lvl(p)
    return (
        <div className="rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2.5">
            <div className="flex items-center gap-2"><span className="min-w-0 flex-1 text-[15px] font-black leading-tight text-[#F2F7FB]">{t.title}</span>
                <span className="text-xs font-black" style={{ color: p ? c : '#5C6B73' }}>{p >= 100 ? 'Пройдено' : `${t.done}/${t.total}`}</span><ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" /></div>
            <div className="mt-2 flex gap-[3px]">{Array.from({ length: t.total }, (_, i) => <span key={i} className="h-2.5 flex-1 rounded-[3px]" style={{ background: i < t.done ? c : '#26333B' }} />)}</div>
        </div>
    )
}

/* В. Рамка вокруг карточки (тот же язык, что у кнопок в ЕГЭ) и процент плашкой */
function FrameCard({ t }: { t: T }) {
    const ref = useRef<HTMLDivElement>(null)
    const [s, setS] = useState({ w: 0, h: 0 })
    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setS({ w: el.offsetWidth, h: el.offsetHeight }))
        ro.observe(el); setS({ w: el.offsetWidth, h: el.offsetHeight })
        return () => ro.disconnect()
    }, [])
    const p = pct(t), c = lvl(p), sw = 3, r = 14
    const W = s.w, H = s.h, x0 = sw / 2, y0 = sw / 2, w = W - sw, h = H - sw
    const d = `M ${x0 + w / 2} ${y0} H ${x0 + w - r} A ${r} ${r} 0 0 1 ${x0 + w} ${y0 + r} V ${y0 + h - r} A ${r} ${r} 0 0 1 ${x0 + w - r} ${y0 + h} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y0 + h - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`
    return (
        <div ref={ref} className="relative flex items-center gap-2.5 rounded-xl bg-[#1B252A] p-2.5">
            {s.w > 0 && <svg width={W} height={H} className="pointer-events-none absolute left-0 top-0"><path d={d} fill="none" stroke="#26333B" strokeWidth={sw} /><path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p / 100)} 1`} /></svg>}
            <Title t={t} />
            <span className="rounded-lg px-2 py-1 text-xs font-black text-[#10181C]" style={{ background: p ? c : '#26333B', color: p ? '#10181C' : '#5C6B73' }}>{p >= 100 ? 'ГОТОВО' : `${p}%`}</span>
        </div>
    )
}

/* Г. Круг-«стакан»: заливка поднимается снизу, проценты внутри */
function Glass({ t }: { t: T }) {
    const p = pct(t), c = lvl(p)
    return (
        <Wrap>
            <Title t={t} />
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2" style={{ borderColor: p ? c : '#2A363C', background: '#10181C' }}>
                <span className="absolute inset-x-0 bottom-0" style={{ height: `${p}%`, background: `linear-gradient(180deg, ${c}, ${c}AA)` }} />
                <span className="relative text-[13px] font-black" style={{ color: p > 55 ? '#10181C' : p ? '#F2F7FB' : '#5C6B73', textShadow: p > 55 ? 'none' : '0 1px 2px rgba(0,0,0,.6)' }}>{p >= 100 ? <Check className="h-5 w-5" strokeWidth={4} /> : `${p}%`}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" />
        </Wrap>
    )
}

/* Д. Три звезды как медаль: 1/3/всё; сверху тонкая линия процента */
function Stars({ t }: { t: T }) {
    const p = pct(t), n = p >= 100 ? 3 : p >= 66 ? 2 : p >= 33 ? 1 : 0
    return (
        <div className="relative overflow-hidden rounded-xl border-2 border-[#2A363C] bg-[#1B252A]">
            <div className="flex items-center gap-2.5 p-2"><Title t={t} />
                <span className="flex shrink-0 items-end gap-0.5">{[0, 1, 2].map((i) => <Star key={i} className={i === 1 ? 'h-7 w-7' : 'h-5 w-5'} strokeWidth={2} style={{ color: i < n ? '#E0BE55' : '#34434B', fill: i < n ? '#E0BE55' : 'transparent', marginBottom: i === 1 ? 4 : 0 }} />)}</span>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#7E8F99]" /></div>
            <div className="h-1.5 w-full bg-[#26333B]"><div className="h-full" style={{ width: `${p}%`, background: lvl(p) }} /></div>
        </div>
    )
}

const VARS: { id: string; t: string; C: (p: { t: T }) => React.ReactElement }[] = [
    { id: 'А', t: 'А. Кольцо с процентом, цвет по уровню (серый, бронза, синий, зелёный, золото)', C: Ring },
    { id: 'Б', t: 'Б. Сегменты: чёрточка на каждый урок, видно «сколько уроков осталось»', C: Segs },
    { id: 'В', t: 'В. Рамка вокруг карточки: тот же язык, что у кнопок в «ЕГЭ»', C: FrameCard },
    { id: 'Г', t: 'Г. Круг-«стакан»: заливка поднимается снизу', C: Glass },
    { id: 'Д', t: 'Д. Три звезды-медали и тонкая полоса процента', C: Stars },
]

export default function Page() {
    const [v, setV] = useState(1)
    const V = VARS[v]
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Режим «Темы»: прогресс</h1>
                <div className="flex flex-wrap gap-1.5">{VARS.map((x, k) => <button key={x.id} onClick={() => setV(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: v === k ? '#6FA6D1' : '#26333B', color: v === k ? '#0F171B' : '#C9D4DA' }}>{x.id}</button>)}</div>
                <p className="text-sm font-black text-[#F2C35B]">{V.t}</p>
                {GROUPS.map((g) => (
                    <section key={g.title}>
                        <p className="mb-1.5 px-2.5 text-sm font-black text-[#F2C35B]">{g.title}</p>
                        <div className="space-y-2">{g.topics.map((t) => <V.C key={t.title} t={t} />)}</div>
                    </section>
                ))}
            </div>
        </div>
    )
}
