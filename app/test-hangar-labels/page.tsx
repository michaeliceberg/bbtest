'use client'
// Тестовая страница: подписи к номерам заданий на ангаре (выбирает пользователь). Данные выдуманные, без входа.
import { useState } from 'react'
import { SHORT } from '@/components/ege-ruler'

const POS: Record<number, [number, number]> = {
    1: [22, 80], 2: [34, 14], 3: [20, 50], 4: [50, 46], 5: [64, 84], 6: [78, 26],
    7: [72, 62], 8: [20, 22], 9: [82, 84], 10: [56, 16], 11: [42, 74], 12: [80, 44],
}
const NUMS = Object.keys(POS).map(Number)
const GOLD = { background: 'linear-gradient(180deg,#FFE58A,#F2C35B)', color: '#3A2A08', boxShadow: '0 2px 0 #B8862E, 0 2px 6px rgba(0,0,0,.45)' }
const TAG = 'rounded-md bg-[#0F171B]/85 font-black text-[#F2F7FB] shadow-[0_2px_6px_rgba(0,0,0,.5)]'
type V = 'A' | 'B' | 'C' | 'D' | 'E'
const VARIANTS: { id: V; title: string; note: string }[] = [
    { id: 'A', title: 'A. Ярлычок под значком', note: 'всегда видно, номер остаётся прежним' },
    { id: 'B', title: 'B. Номер и название в одной жёлтой плашке', note: '«10 · Текстовые»' },
    { id: 'C', title: 'C. Название только у нажатого', note: 'в покое чистый ангар; нажми на любой номер' },
    { id: 'D', title: 'D. Табличка справа от номера', note: 'тёмная бирка рядом' },
    { id: 'E', title: 'E. Название внутри значка', note: 'номер крупно, слово мелко под ним (как «Снять брезент»)' },
]

function Badge({ v, n, picked, onPick }: { v: V; n: number; picked: number | null; onPick: (n: number) => void }) {
    const [x, y] = POS[n]
    const name = SHORT[n] ?? ''
    const num = 'flex min-h-[24px] min-w-[24px] items-center justify-center rounded-[7px] px-1 text-[14px] font-black leading-none active:scale-90 transition-transform'
    let inner: React.ReactNode
    if (v === 'A') inner = (
        <span className="flex flex-col items-center gap-0.5">
            <span className={num} style={GOLD}>{n}</span>
            <span className={`${TAG} px-1.5 py-[1px] text-[9px] leading-tight`}>{name}</span>
        </span>
    )
    else if (v === 'B') inner = (
        <span className="flex min-h-[24px] items-center gap-1 rounded-[8px] px-1.5 text-[12px] font-black leading-none" style={GOLD}>
            <span className="text-[14px]">{n}</span><span className="opacity-60">·</span><span>{name}</span>
        </span>
    )
    else if (v === 'C') inner = (
        <span className="flex flex-col items-center gap-0.5">
            <span className={num} style={picked === n ? { ...GOLD, boxShadow: '0 2px 0 #B8862E, 0 0 0 2px #FFF4C2, 0 0 10px 2px rgba(242,195,91,.8)' } : GOLD}>{n}</span>
            {picked === n && <span className={`${TAG} px-2 py-0.5 text-[11px]`} style={{ animation: 'hangar-pop .3s ease-out' }}>{name}</span>}
        </span>
    )
    else if (v === 'D') inner = (
        <span className="flex items-center">
            <span className={num} style={GOLD}>{n}</span>
            <span className={`${TAG} -ml-1 rounded-l-none py-[3px] pl-2.5 pr-1.5 text-[10px] leading-tight`}>{name}</span>
        </span>
    )
    else inner = (
        <span className="flex min-w-[40px] flex-col items-center rounded-[7px] px-1.5 py-1 font-black leading-none" style={GOLD}>
            <span className="text-[15px]">{n}</span>
            <span className="mt-0.5 text-[8px] leading-[1.05]">{name}</span>
        </span>
    )
    return (
        <button type="button" onClick={() => onPick(n)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%`, zIndex: picked === n ? 5 : 1 }}>
            {inner}
        </button>
    )
}

function Frame({ v }: { v: V }) {
    const [picked, setPicked] = useState<number | null>(null)
    return (
        <div className="relative h-[300px] w-[375px] overflow-hidden rounded-2xl border-2 border-[#2A363C] bg-[#0F171B]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hangar/bg.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-70" />
            {NUMS.map((n) => <Badge key={n} v={v} n={n} picked={picked} onPick={(k) => setPicked(picked === k ? null : k)} />)}
        </div>
    )
}

export default function TestHangarLabelsPage() {
    return (
        <div className="min-h-screen bg-[#0E1518] p-6 text-white">
            <style>{`@keyframes hangar-pop{0%{transform:scale(.8);opacity:0}100%{transform:scale(1);opacity:1}}`}</style>
            <h1 className="mb-1 text-2xl font-black">Ангар: подписи к номерам заданий</h1>
            <p className="mb-6 text-sm text-[#9FB0BA]">Номера 1–12 рассыпаны по фону ангара (положение выдумано). Подпись — название темы номера: планиметрия, векторы, текстовые задачи, графики…</p>
            <div className="flex flex-wrap gap-8">
                {VARIANTS.map((v) => (
                    <div key={v.id} className="flex flex-col gap-2">
                        <div>
                            <p className="text-base font-black">{v.title}</p>
                            <p className="text-xs text-[#8596A0]">{v.note}</p>
                        </div>
                        <Frame v={v.id} />
                    </div>
                ))}
            </div>
        </div>
    )
}
