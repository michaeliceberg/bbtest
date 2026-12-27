'use client'
// Тестовая страница: верхняя строка стартовой страницы задачника — переключатель «ЕГЭ / Темы» слева и «Продолжить» на половину ширины справа.
// Ниже — вид «ЕГЭ» (карточки заданий, как сейчас) или «Темы» (вся теория списком, как в тренажёре). Данные выдуманные.
import { useState } from 'react'
import { Check, ChevronRight, Dumbbell, ListTree, Play, Target } from 'lucide-react'
import { MenuModeToggle, type ToggleStyle } from '@/components/ege-trail-menu'
import { EgeHome, type HomeItem } from '@/components/ege-home'
import { slotOfTask } from '@/lib/egeNumbers'

const NAMES = ['Планиметрия', 'Векторы', 'Стереометрия', 'Вероятность', 'Сложная вероятность', 'Простейшие уравнения', 'Вычисления и преобразования', 'Производная и первообразная', 'Прикладные задачи', 'Текстовые задачи', 'Графики функций', 'Наибольшее и наименьшее значение']
const items: HomeItem[] = NAMES.map((t, i) => { const n = i + 1; return { num: slotOfTask(n), title: `${n}. ${t}`, state: 'broken', tasks: { solved: (n * 7) % 20, target: 5, full: 25 }, trainers: [{ title: t, percent: 30, doneLessons: (n * 5) % 12, totalLessons: 12 }] } })

const GROUPS: { title: string; topics: [string, number, number][] }[] = [
    { title: 'Алгебра', topics: [['Степени и корни', 12, 100], ['Логарифмы', 14, 60], ['Теорема Виета', 6, 100], ['Квадратные уравнения', 9, 35]] },
    { title: 'Функции', topics: [['Линейная функция', 8, 100], ['Парабола', 10, 20], ['Гипербола', 7, 0], ['Производная', 16, 45]] },
    { title: 'Геометрия', topics: [['Треугольники', 15, 70], ['Окружность', 12, 10], ['Векторы', 8, 0]] },
    { title: 'Вероятность', topics: [['Классическая вероятность', 9, 100], ['Сложные события', 11, 25]] },
]

const Medal = ({ p }: { p: number }) => {
    const c = p >= 100 ? '#FFD84D' : p >= 50 ? '#C9D3D9' : p > 0 ? '#C8895A' : '#3A474E'
    return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-b-4 text-[#10181C]" style={{ background: c, borderBottomColor: 'rgba(0,0,0,.35)' }}>{p >= 100 ? <Check className="h-5 w-5" strokeWidth={4} /> : <span className="text-[12px] font-black">{p}%</span>}</span>
}

/** Вид «Темы»: A — группы со строками (как меню тренажёра), B — плитки по две в ряд */
function Topics({ v }: { v: 'A' | 'B' }) {
    return (
        <div className="space-y-4 pb-6">
            {GROUPS.map((g) => (
                <section key={g.title}>
                    <p className="mb-1.5 px-1 text-sm font-black text-[#F2C35B]">{g.title}</p>
                    {v === 'A' ? (
                        <div className="space-y-1.5">{g.topics.map(([t, n, p]) => (
                            <button key={t} className="flex w-full items-center gap-2.5 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2 text-left active:scale-[.99]">
                                <span className="min-w-0 flex-1"><span className="block text-[15px] font-black leading-tight text-[#F2F7FB]">{t}</span><span className="mt-0.5 block text-xs font-bold text-[#9AA7B0]">{n} уроков</span></span>
                                <Medal p={p} /><ChevronRight className="h-5 w-5 text-[#7E8F99]" />
                            </button>
                        ))}</div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">{g.topics.map(([t, n, p]) => (
                            <button key={t} className="flex flex-col items-start gap-2 rounded-xl border-2 border-[#2A363C] bg-[#1B252A] p-2.5 text-left active:scale-[.98]">
                                <span className="flex w-full items-start justify-between gap-1"><span className="text-[15px] font-black leading-tight text-[#F2F7FB]">{t}</span><Medal p={p} /></span>
                                <span className="text-xs font-bold text-[#9AA7B0]">{n} уроков</span>
                            </button>
                        ))}</div>
                    )}
                </section>
            ))}
        </div>
    )
}

type Top = 'slide' | 'arrows' | 'pill' | 'seg' | 'segIcon'
const TOPS: { id: Top; title: string }[] = [
    { id: 'slide', title: '1. Вертикальный ползунок, как в тренажёре' },
    { id: 'arrows', title: '2. Вертикальная кнопка со стрелками' },
    { id: 'pill', title: '3. Две вертикальные таблетки' },
    { id: 'seg', title: '4. Горизонтальный переключатель на половину ширины' },
    { id: 'segIcon', title: '5. Горизонтальный с иконками' },
]

function Seg({ byTopic, onChange, icons }: { byTopic: boolean; onChange: (b: boolean) => void; icons?: boolean }) {
    const b = (on: boolean, label: string, I: typeof Target) => (
        <button type="button" aria-pressed={on} onClick={() => onChange(label === 'Темы')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[11px] py-2.5 text-[15px] font-black transition-colors" style={on ? { background: '#F2F7FB', color: '#151F23' } : { color: '#9AA7B0' }}>
            {icons && <I className="h-4 w-4" />}{label}
        </button>
    )
    return <div role="group" className="flex flex-1 rounded-2xl bg-[#0E1518] p-1" style={{ boxShadow: 'inset 0 0 0 1.5px #2A363C' }}>{b(!byTopic, 'ЕГЭ', Target)}{b(byTopic, 'Темы', ListTree)}</div>
}

function TopRow({ t, byTopic, onChange }: { t: Top; byTopic: boolean; onChange: (b: boolean) => void }) {
    const cont = (
        <button className="flex flex-1 items-center justify-center gap-2 self-stretch rounded-xl border-b-4 border-[#60A12F] bg-[#78C93C] px-2 py-2.5 text-[15px] font-black leading-tight text-[#16240C] active:border-b-0">
            <Play className="h-4 w-4 shrink-0" fill="currentColor" /><span className="min-w-0">Продолжить: №1<span className="block text-xs font-bold opacity-80">Планиметрия</span></span>
        </button>
    )
    const left = t === 'seg' || t === 'segIcon' ? <Seg byTopic={byTopic} onChange={onChange} icons={t === 'segIcon'} /> : (
        <div className="flex flex-1 items-center justify-center"><MenuModeToggle byTopic={byTopic} onChange={onChange} styleName={t as ToggleStyle} /></div>
    )
    return <div className="flex items-center gap-3">{left}{cont}</div>
}

export default function Page() {
    const [t, setT] = useState<Top>('slide')
    const [byTopic, setByTopic] = useState(false)
    const [tv, setTv] = useState<'A' | 'B'>('A')
    const chip = (on: boolean) => ({ background: on ? '#53ADEF' : '#26333B', color: on ? '#0F171B' : '#C9D4DA' })
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md space-y-3">
                <h1 className="text-xl font-extrabold">Переключатель «ЕГЭ / Темы» и «Продолжить»</h1>
                <div className="flex flex-wrap gap-1.5">{TOPS.map((x) => <button key={x.id} onClick={() => setT(x.id)} className="rounded-lg px-2.5 py-1.5 text-sm font-bold" style={chip(t === x.id)}>{x.title.split('.')[0]}</button>)}</div>
                <p className="text-sm font-black text-[#F2C35B]">{TOPS.find((x) => x.id === t)?.title}</p>
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#9AA7B0]">Вид «Темы»:
                    <button onClick={() => setTv('A')} className="rounded-lg px-2.5 py-1" style={chip(tv === 'A')}>А. Список</button>
                    <button onClick={() => setTv('B')} className="rounded-lg px-2.5 py-1" style={chip(tv === 'B')}>Б. Плитки</button>
                </div>
                <EgeHome items={items} mood="happy" cont={null} mid={<TopRow t={t} byTopic={byTopic} onChange={setByTopic} />} hideList={byTopic} />
                {byTopic && <Topics v={tv} />}
                <p className="hidden"><Dumbbell /></p>
            </div>
        </div>
    )
}
