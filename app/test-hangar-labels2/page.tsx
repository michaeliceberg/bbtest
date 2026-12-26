'use client'
// Тестовая страница 2: подписи к номерам в ангаре без мелкого шрифта (выбирает пользователь). Данные выдуманные, без входа.
import { useState } from 'react'

const POS: Record<number, [number, number]> = {
    1: [22, 80], 2: [34, 14], 3: [20, 50], 4: [50, 46], 5: [64, 84], 6: [78, 26],
    7: [72, 62], 8: [20, 22], 9: [82, 84], 10: [56, 16], 11: [42, 74], 12: [80, 44],
}
const NAME: Record<number, string> = {
    1: 'Планиметрия', 2: 'Векторы', 3: 'Стереометрия', 4: 'Вероятность', 5: 'Сложная вероятность', 6: 'Уравнения',
    7: 'Выражения', 8: 'Производная', 9: 'Прикладные', 10: 'Текстовые', 11: 'Графики', 12: 'Экстремумы',
}
const NUMS = Object.keys(POS).map(Number)
const DONE = new Set([1, 2, 5, 8])
const NEXT = new Set([4, 9])
const GOLD = { background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E, 0 2px 6px rgba(0,0,0,.45)' }
const GREEN = { background: 'linear-gradient(180deg,#B5EC80,#78C93C)', color: '#142A08', boxShadow: '0 2px 0 #4E8B22, 0 2px 6px rgba(0,0,0,.45)' }
const look = (n: number) => (DONE.has(n) ? GREEN : GOLD)
const NUM = 'flex min-h-[26px] min-w-[26px] items-center justify-center rounded-[7px] px-1 text-[15px] font-black leading-none active:scale-90 transition-transform'

type V = 'F' | 'G' | 'H' | 'I' | 'J'
const VARIANTS: { id: V; title: string; note: string }[] = [
    { id: 'F', title: 'F. Лента под ангаром', note: 'на ангаре только номера; под ним лента крупных плашек «9 Прикладные», листается вбок, нажал и открылся предмет' },
    { id: 'G', title: 'G. Список под ангаром', note: 'все темы сразу, в два столбца, шрифт 15; видно, что сделано (зелёные) и что следующее' },
    { id: 'H', title: 'H. Крупное название у нажатого', note: 'в покое чистый ангар; нажал номер, и рядом выезжает название шрифтом 17' },
    { id: 'I', title: 'I. Название только у «следующих»', note: 'крупная подпись (14) у тех, кого пора делать; остальные номера без слов' },
    { id: 'J', title: 'J. Большая подпись сверху сцены', note: 'одна строка сверху шрифтом 18, показывает тему того номера, на который нажал или навёл' },
]

function Frame({ v }: { v: V }) {
    const [picked, setPicked] = useState<number | null>(null)
    const pick = (n: number) => setPicked(picked === n ? null : n)
    const scene = (
        <div className="relative h-[300px] w-[375px] overflow-hidden rounded-2xl border-2 border-[#2A363C] bg-[#0F171B]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hangar/bg.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-70" />
            {v === 'J' && (
                <div className="absolute inset-x-0 top-0 z-10 flex h-11 items-center justify-center bg-[#0F171B]/80 px-3 text-center text-lg font-black text-[#F2F7FB]">
                    {picked ? <><span className="mr-2 flex h-7 min-w-7 items-center justify-center rounded-[8px] px-1.5 text-base" style={look(picked)}>{picked}</span>{NAME[picked]}</> : <span className="text-base text-[#8596A0]">Нажми на номер</span>}
                </div>
            )}
            {NUMS.map((n) => {
                const [x, y] = POS[n]
                const on = picked === n
                return (
                    <button key={n} type="button" onClick={() => pick(n)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%`, zIndex: on ? 5 : 1 }}>
                        <span className="flex flex-col items-center gap-1">
                            <span className={NUM} style={on ? { ...look(n), boxShadow: '0 2px 0 #B8862E, 0 0 0 2px #FFF4C2, 0 0 10px 2px rgba(242,195,91,.8)' } : look(n)}>{n}</span>
                            {v === 'H' && on && (
                                <span className="whitespace-nowrap rounded-lg bg-[#0F171B]/90 px-2.5 py-1 text-[17px] font-black leading-tight text-[#F2F7FB] shadow-[0_2px_8px_rgba(0,0,0,.6)]" style={{ animation: 'hangar-pop .3s ease-out' }}>{NAME[n]}</span>
                            )}
                            {v === 'I' && NEXT.has(n) && (
                                <span className="whitespace-nowrap rounded-lg bg-[#0F171B]/90 px-2 py-0.5 text-[14px] font-black leading-tight text-[#F2F7FB] shadow-[0_2px_8px_rgba(0,0,0,.6)]">{NAME[n]}</span>
                            )}
                        </span>
                    </button>
                )
            })}
        </div>
    )
    if (v === 'F') return (
        <div className="w-[375px]">
            {scene}
            <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                {NUMS.map((n) => (
                    <button key={n} type="button" onClick={() => pick(n)} className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-b-4 border-[#1E2629] bg-[#26333B] py-2 pl-2 pr-3 active:border-b-0"
                        style={picked === n ? { borderColor: '#F2C35B' } : undefined}>
                        <span className="flex h-7 min-w-7 items-center justify-center rounded-[8px] px-1.5 text-base font-black" style={look(n)}>{n}</span>
                        <span className="whitespace-nowrap text-[16px] font-black text-[#F2F7FB]">{NAME[n]}</span>
                    </button>
                ))}
            </div>
        </div>
    )
    if (v === 'G') return (
        <div className="w-[375px]">
            {scene}
            <div className="mt-2 grid grid-cols-2 gap-2">
                {NUMS.map((n) => (
                    <button key={n} type="button" onClick={() => pick(n)} className="flex items-center gap-2 rounded-xl border-2 border-b-4 border-[#1E2629] bg-[#26333B] px-2 py-2 text-left active:border-b-0"
                        style={picked === n ? { borderColor: '#F2C35B' } : NEXT.has(n) ? { borderColor: '#3A85BC' } : undefined}>
                        <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-[8px] px-1.5 text-base font-black" style={look(n)}>{n}</span>
                        <span className="text-[15px] font-black leading-tight text-[#F2F7FB]">{NAME[n]}</span>
                    </button>
                ))}
            </div>
        </div>
    )
    return scene
}

export default function TestHangarLabels2Page() {
    return (
        <div className="min-h-screen bg-[#0E1518] p-6 text-white">
            <style>{`@keyframes hangar-pop{0%{transform:scale(.8);opacity:0}100%{transform:scale(1);opacity:1}}`}</style>
            <h1 className="mb-1 text-2xl font-black">Ангар: названия без мелкого шрифта</h1>
            <p className="mb-6 text-sm text-[#9FB0BA]">Зелёный номер: раздел уже починен. Синяя рамка: следующий по очереди. Шрифт везде от 14.</p>
            <div className="flex flex-wrap gap-8">
                {VARIANTS.map((v) => (
                    <div key={v.id} className="flex flex-col gap-2">
                        <div>
                            <p className="text-base font-black">{v.title}</p>
                            <p className="max-w-[375px] text-xs text-[#8596A0]">{v.note}</p>
                        </div>
                        <Frame v={v.id} />
                    </div>
                ))}
            </div>
        </div>
    )
}
