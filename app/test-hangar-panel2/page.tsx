'use client'
// Тестовая страница: варианты большой плашки ангара с картинкой темы (график, касательная, экстремумы, треугольник).
// Данные выдуманные, без входа.
import { useState } from 'react'
import { X } from 'lucide-react'
import { HangarTopicArt } from '@/components/hangar-topic-art'

const TOPICS = [
    { task: 11, name: 'Графики', joke: 'Графики пересеклись ровно там, где мы с отличником одинаково не готовы.', lessons: [7, 18], tasks: [9, 25] },
    { task: 12, name: 'Наибольшее и наименьшее значение', joke: 'Максимум: сколько влезает в голову за ночь перед зачётом.', lessons: [3, 12], tasks: [0, 20] },
    { task: 8, name: 'Производная', joke: 'Касательная: когда коснулся темы, но не вник.', lessons: [12, 12], tasks: [14, 30] },
    { task: 1, name: 'Планиметрия', joke: 'Чертёж есть, угол есть, а вот идей нет.', lessons: [5, 20], tasks: [2, 25] },
] as const
type T = (typeof TOPICS)[number]
const VARIANTS = [
    { id: 'A', title: 'А. Картинка баннером под названием, кольца внизу' },
    { id: 'B', title: 'Б. Картинка слева, справа два счётчика полосками' },
    { id: 'C', title: 'В. Картинка фоном шапки, счётчики точками-плитками' },
] as const

const Num = ({ n }: { n: number }) => <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-[9px] px-1.5 text-xl font-black" style={{ background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 3px 0 #B8862E' }}>{n}</span>
const Ring = ({ p, color, label, sub }: { p: number; color: string; label: string; sub: string }) => {
    const r = 33
    return (
        <div className="flex flex-col items-center gap-1">
            <span className="relative inline-flex h-[92px] w-[92px] items-center justify-center">
                <svg width={92} height={92} className="-rotate-90"><circle cx={46} cy={46} r={r} fill="none" stroke="#0A1013" strokeWidth={9} /><circle cx={46} cy={46} r={r} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, p)} 1`} /></svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-black text-[#F2F7FB]">{label}</span>
            </span>
            <span className="text-sm font-black text-[#C9D3D9]">{sub}</span>
        </div>
    )
}
const Bar = ({ p, color, label, sub }: { p: number; color: string; label: string; sub: string }) => (
    <div>
        <div className="flex items-baseline justify-between text-sm font-black text-[#C9D3D9]"><span>{sub}</span><span className="text-[#F2F7FB]">{label}</span></div>
        <span className="mt-1 block h-3 overflow-hidden rounded-full bg-[#0A1013]"><span className="block h-full rounded-full" style={{ width: `${p * 100}%`, background: color }} /></span>
    </div>
)
const Tiles = ({ done, total, color }: { done: number; total: number; color: string }) => (
    <span className="flex flex-wrap gap-1">{Array.from({ length: Math.min(total, 24) }, (_, k) => <span key={k} className="h-3 w-3 rounded-[3px]" style={{ background: k < Math.round((done / total) * Math.min(total, 24)) ? color : '#0A1013' }} />)}</span>
)
const Btn = ({ color, edge, children }: { color: string; edge: string; children: React.ReactNode }) => <span className="flex w-full items-center justify-center rounded-xl border-b-4 px-2 py-2.5 text-[14px] font-black text-[#0F171B]" style={{ background: color, borderBottomColor: edge }}>{children}</span>

function Panel({ v, t }: { v: string; t: T }) {
    const [l0, l1] = t.lessons, [k0, k1] = t.tasks
    const Head = (
        <div className="flex items-center gap-2.5"><Num n={t.task} /><span className="min-w-0 flex-1 text-xl font-black leading-tight text-[#F2F7FB]">{t.name}</span><X className="h-5 w-5 text-[#9AA7B0]" /></div>
    )
    return (
        <div className="rounded-2xl border-2 border-[#4A3A14] bg-[#151F23] p-3.5 shadow-xl">
            {v === 'A' && (<>
                {Head}
                <div className="mt-2.5 rounded-xl bg-[#0F171B] px-2 py-1.5"><HangarTopicArt task={t.task} className="mx-auto max-w-[260px]" /></div>
                <p className="mt-2 text-base font-bold leading-snug text-[#E8D9B8]">{t.joke}</p>
                <div className="mt-4 flex justify-center gap-6"><Ring p={l0 / l1} color="#78C93C" label={`${l0}/${l1}`} sub="Тренажёры" /><Ring p={k0 / k1} color="#53ADEF" label={`${k0}/${k1}`} sub="Задачи" /></div>
                <div className="mt-3 grid grid-cols-2 gap-2"><Btn color="#78C93C" edge="#60A12F">Продолжить</Btn><Btn color="#53ADEF" edge="#3A85BC">В задачник</Btn></div>
            </>)}
            {v === 'B' && (<>
                {Head}
                <div className="mt-3 flex items-center gap-3">
                    <div className="w-[46%] shrink-0 rounded-xl bg-[#0F171B] p-1.5"><HangarTopicArt task={t.task} /></div>
                    <div className="min-w-0 flex-1 space-y-3"><Bar p={l0 / l1} color="#78C93C" label={`${l0}/${l1}`} sub="Тренажёры" /><Bar p={k0 / k1} color="#53ADEF" label={`${k0}/${k1}`} sub="Задачи" /></div>
                </div>
                <p className="mt-2.5 text-base font-bold leading-snug text-[#E8D9B8]">{t.joke}</p>
                <div className="mt-3 grid grid-cols-2 gap-2"><Btn color="#78C93C" edge="#60A12F">Продолжить</Btn><Btn color="#53ADEF" edge="#3A85BC">В задачник</Btn></div>
            </>)}
            {v === 'C' && (<>
                <div className="relative -mx-3.5 -mt-3.5 overflow-hidden rounded-t-[14px] bg-[#0F171B] px-3.5 pb-2 pt-3.5">
                    <div className="pointer-events-none absolute inset-0 opacity-45"><HangarTopicArt task={t.task} className="h-full" /></div>
                    <div className="relative">{Head}</div>
                    <p className="relative mt-6 text-base font-bold leading-snug text-[#E8D9B8]">{t.joke}</p>
                </div>
                <div className="mt-3 space-y-3">
                    <div><div className="mb-1 flex justify-between text-sm font-black text-[#C9D3D9]"><span>Тренажёры</span><span className="text-[#F2F7FB]">{l0}/{l1}</span></div><Tiles done={l0} total={l1} color="#78C93C" /></div>
                    <div><div className="mb-1 flex justify-between text-sm font-black text-[#C9D3D9]"><span>Задачи</span><span className="text-[#F2F7FB]">{k0}/{k1}</span></div><Tiles done={k0} total={k1} color="#53ADEF" /></div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2"><Btn color="#78C93C" edge="#60A12F">Продолжить</Btn><Btn color="#53ADEF" edge="#3A85BC">В задачник</Btn></div>
            </>)}
        </div>
    )
}

export default function Page() {
    const [i, setI] = useState(0)
    return (
        <div className="min-h-screen bg-[#0F171B] px-4 py-5 text-white">
            <div className="mx-auto max-w-md">
                <h1 className="text-xl font-extrabold">Плашка ангара: варианты</h1>
                <div className="my-3 flex flex-wrap gap-2">{TOPICS.map((t, k) => <button key={t.task} onClick={() => setI(k)} className="rounded-lg px-3 py-1.5 text-sm font-bold" style={{ background: i === k ? '#53ADEF' : '#26333B', color: i === k ? '#0F171B' : '#C9D4DA' }}>{t.task}. {t.name.split(' ')[0]}</button>)}</div>
                <div className="space-y-6">{VARIANTS.map((v) => <div key={v.id}><p className="mb-2 text-sm font-black text-[#F2C35B]">{v.title}</p><Panel v={v.id} t={TOPICS[i]} /></div>)}</div>
            </div>
        </div>
    )
}
