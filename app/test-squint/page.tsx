'use client'

// Тестовая страница: как оформить плашку «Давай кое-что заметим» (урок 627: 6² + 8² = 10²) и как играют ролики-прищуры.
// Ролик крутится по кругу, пока не нажата «К следующей сцене» (тогда встаёт на паузу). Ролики 3, 5 и 6 выпадают чаще.
import { useState } from 'react'
import { SQUINT_CLIPS, SquintPlate, pickSquint, type SquintClip, type SquintVariant } from '@/components/squint-plate'

const VARIANTS: { id: SquintVariant; title: string; note: string }[] = [
    { id: 'frame', title: 'A. Голубая рамка, ролик справа', note: 'Как «ЗАПОМНИ», но голубая: спокойная, не спорит с золотыми плашками' },
    { id: 'pill', title: 'B. Карточка с ярлыком, ролик торчит сверху', note: 'Родня «ФИШКИ ЗАДАЧИ», но голубая; внутри место под подсказку' },
    { id: 'bubble', title: 'C. Круглый ролик и облачко', note: 'Герой «говорит» заголовок, больше похоже на реплику' },
    { id: 'banner', title: 'D. Золотой баннер с блеском', note: 'Самая заметная, как кнопка «Урок»; ролик выглядывает из края' },
]

const Case = ({ v }: { v: (typeof VARIANTS)[number] }) => {
    const [k, setK] = useState(0)
    const [stopped, setStopped] = useState(false)
    return (
        <section className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
            <div className="mb-1 text-lg font-black text-white">{v.title}</div>
            <div className="mb-4 text-sm text-[#9FB3BD]">{v.note}</div>
            <div className="mx-auto w-full max-w-[420px]">
                <SquintPlate key={k} variant={v.id} stopped={stopped}>
                    {v.id === 'banner' || v.id === 'pill' || v.id === 'bubble' ? <>6² + 8² и 10²: что видишь?</> : <>Сравни 6² + 8² и 10²</>}
                </SquintPlate>
            </div>
            <div className="mt-4 flex gap-2">
                <button type="button" className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-0" onClick={() => { setStopped(false); setK(k + 1) }}>Повторить</button>
                <button type="button" className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-0" onClick={() => setStopped(!stopped)}>{stopped ? 'Запустить' : 'К следующей сцене (стоп)'}</button>
            </div>
        </section>
    )
}

export default function TestSquintPage() {
    const [picked, setPicked] = useState<SquintClip[]>([])
    const [fixed, setFixed] = useState<SquintClip | null>(null)
    return (
        <main className="mx-auto flex max-w-[480px] flex-col gap-6 bg-[#161F23] px-4 py-8">
            <h1 className="text-2xl font-black text-white">Плашка «Давай кое-что заметим»</h1>
            {VARIANTS.map((v) => <Case key={v.id} v={v} />)}
            <section className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
                <div className="mb-1 text-lg font-black text-white">Ролики: все шесть</div>
                <div className="mb-3 text-sm text-[#9FB3BD]">Нажми на номер, чтобы увидеть плашку с этим роликом. Ролики 3, 5 и 6 выпадают втрое чаще.</div>
                <div className="mb-4 flex flex-wrap gap-2">
                    {SQUINT_CLIPS.map((n) => (
                        <button key={n} type="button" onClick={() => setFixed(n)} className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-0" style={{ outline: fixed === n ? '2px solid #7DD3FC' : undefined }}>{n}</button>
                    ))}
                </div>
                {fixed && <div className="mx-auto mb-4 w-full max-w-[420px]"><SquintPlate key={fixed} variant="frame" clip={fixed}>Сравни 6² + 8² и 10²</SquintPlate></div>}
                <button type="button" className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-0"
                    onClick={() => setPicked((p) => [...Array.from({ length: 20 }, () => pickSquint()), ...p].slice(0, 60))}>Выбрать 20 раз</button>
                <div className="mt-3 flex flex-wrap gap-1 text-sm font-black text-[#7DD3FC]">{picked.map((n, i) => <span key={i}>{n}</span>)}</div>
                {picked.length > 0 && <div className="mt-2 text-sm text-[#9FB3BD]">{SQUINT_CLIPS.map((n) => `${n}: ${picked.filter((x) => x === n).length}`).join('  ')}</div>}
            </section>
        </main>
    )
}
