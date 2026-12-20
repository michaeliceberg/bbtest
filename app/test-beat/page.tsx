'use client'

// Тестовая страница: как «бить» углы и стороны на чертеже, пока ученик их сравнивает (урок 627: ∠BDE и ∠BOC, AC и DE).
// Четыре варианта: A — квадратик/сектор вздувается, B — мягкое свечение, C — волны от угла, D — двойной удар сердца.
// Только transform и opacity. Выбранный вариант записывается в BEAT_STYLE (lib/scene-lessons/planKit.tsx).
import { useState } from 'react'
import { Fig, C, GOLD, type FSpec, type P2, type BeatStyle } from '@/lib/scene-lessons/planKit'
import { ix } from '@/lib/scene-lessons/plan17kit'

const A: P2 = [20, 164], B: P2 = [38, 20], Cc: P2 = [128, 20], D: P2 = [230, 164], E: P2 = [338, 20]
const O = ix(A, Cc, B, D)
const base: FSpec = {
    vb: [360, 200], pts: { A, B, C: Cc, D, E, O },
    segs: [
        { a: 'A', b: 'B', id: 'ab' }, { a: 'B', b: 'C', id: 'bc' }, { a: 'C', b: 'D', id: 'cd' }, { a: 'A', b: 'D', id: 'ad' },
        { a: 'A', b: 'C', id: 'ac', c: C.blue, w: 4 }, { a: 'B', b: 'D', id: 'bd', c: C.green, w: 4 }, { a: 'D', b: 'E', id: 'de', c: C.blue, w: 4 }, { a: 'B', b: 'E', id: 'be', c: C.orange, w: 4 },
    ],
    angs: [
        { at: 'D', a: 'B', b: 'E', c: GOLD, right: true, id: 'bde' },
        { at: 'O', a: 'B', b: 'C', c: '#8FA3AF', r: 22, lr: 30, label: '?', id: 'boc' },
    ],
    texts: [{ x: 100, y: 140, t: '6', c: C.blue, size: 18 }, { x: 300, y: 80, t: '6', c: C.blue, size: 18 }],
    dots: [{ p: 'O' }],
    names: { O: [0, 27] },
    still: ['ab', 'bc', 'cd', 'ad', 'ac', 'bd', 'de', 'be', 'A', 'B', 'C', 'D', 'E', 'O', 'bde', 'boc'],
    lbl: 0.15,
}

const STYLES: { id: BeatStyle; title: string; note: string }[] = [
    { id: 'scale', title: 'A. Вздувается', note: 'Угол раздувается от вершины и сжимается; сторона вспыхивает и чуть тянется' },
    { id: 'halo', title: 'B. Свечение', note: 'Угол чуть больше и мягко мерцает; у стороны широкий ореол' },
    { id: 'sonar', title: 'C. Волны', note: 'От угла и стороны расходятся круги, как сонар' },
    { id: 'heart', title: 'D. Двойной удар', note: 'Два удара подряд и пауза, как сердце: сильнее всего цепляет взгляд' },
]

export default function TestBeatPage() {
    const [mode, setMode] = useState<'angles' | 'sides' | 'none'>('angles')
    const ids = mode === 'angles' ? ['bde', 'boc'] : mode === 'sides' ? ['ac', 'de'] : []
    return (
        <main className="mx-auto flex max-w-[480px] flex-col gap-5 bg-[#161F23] px-4 py-8">
            <h1 className="text-2xl font-black text-white">Пульс углов и сторон</h1>
            <div className="flex gap-2">
                {([['angles', 'Углы BDE и BOC'], ['sides', 'Стороны AC и DE'], ['none', 'Без пульса']] as const).map(([k, t]) => (
                    <button key={k} type="button" onClick={() => setMode(k)} className="rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-3 py-2 text-sm font-black text-white active:border-b-0" style={{ outline: mode === k ? '2px solid #7DD3FC' : undefined }}>{t}</button>
                ))}
            </div>
            {STYLES.map((v) => (
                <section key={v.id} className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
                    <div className="text-lg font-black text-white">{v.title}</div>
                    <div className="mb-2 text-sm text-[#9FB3BD]">{v.note}</div>
                    <Fig spec={{ ...base, beat: ids, beatStyle: v.id }} max={360} />
                </section>
            ))}
        </main>
    )
}
