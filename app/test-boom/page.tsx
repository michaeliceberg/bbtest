'use client'

// Тестовая страница: «эпичный взрыв» на верный ответ и эмоции на неверный. Без входа в аккаунт.
import { useCallback, useEffect, useState } from 'react'
import { BOOMS, FRONTS, WRONGS, TIMINGS, SOUNDS, SOUND_SHIFT_MS, preloadBoomSounds, EpicBoom, WrongEmotion, type BoomTiming } from '@/components/epic-boom'

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const chip = (on: boolean) => `rounded-xl border-b-4 px-3 py-2 text-sm font-black active:border-b-0 ${on ? 'border-[#6B3FB8] bg-[#A06BFF] text-white' : 'border-[#0B1114] bg-[#243239] text-[#C9D3D9]'}`

export default function Page() {
    const [tab, setTab] = useState<'right' | 'wrong'>('right')
    const [boom, setBoom] = useState(BOOMS[0].id)
    const [front, setFront] = useState(FRONTS[0].id)
    const [wrong, setWrong] = useState(WRONGS[0].id)
    const [timing, setTiming] = useState<BoomTiming>('boomFirst')
    const [snd, setSnd] = useState<string>('rand')
    const [shift, setShift] = useState(SOUND_SHIFT_MS)
    useEffect(() => { preloadBoomSounds() }, [])
    const [chance, setChance] = useState(20)
    const [run, setRun] = useState<{ n: number; kind: 'right' | 'wrong'; boom: string; front: string; snd: string } | null>(null)
    const [log, setLog] = useState<string[]>([])
    const done = useCallback(() => setRun(null), [])
    const fire = (kind: 'right' | 'wrong', b: string, f: string) => setRun((r) => ({ n: (r?.n ?? 0) + 1, kind, boom: b, front: f, snd: snd === 'rand' ? pick(SOUNDS).id : snd }))
    const rare = () => {
        const hit = Math.random() * 100 < chance
        setLog((l) => [`${hit ? 'взрыв' : 'обычный ответ'} (шанс ${chance}%)`, ...l].slice(0, 6))
        if (hit) fire('right', pick(BOOMS).id, pick(FRONTS).id)
    }
    const b = BOOMS.find((x) => x.id === run?.boom) ?? BOOMS[0]
    const fr = (run?.kind === 'wrong' ? WRONGS : FRONTS).find((x) => x.id === run?.front) ?? FRONTS[0]
    return (
        <div className="min-h-screen bg-[#161F23] p-4 text-white">
            <div className="mx-auto max-w-md">
                <h1 className="text-xl font-black">Эпичный взрыв</h1>
                <div className="mt-3 flex gap-2">
                    <button className={chip(tab === 'right')} onClick={() => setTab('right')}>Верный ответ</button>
                    <button className={chip(tab === 'wrong')} onClick={() => setTab('wrong')}>Неверный ответ</button>
                </div>
                {tab === 'right' ? (<>
                    <h2 className="mt-4 font-black">Взрыв на заднем плане</h2>
                    <div className="mt-2 flex flex-wrap gap-2">{BOOMS.map((x) => <button key={x.id} className={chip(boom === x.id)} onClick={() => setBoom(x.id)}>{x.title}</button>)}</div>
                    <h2 className="mt-4 font-black">Тайминг</h2>
                    <div className="mt-2 flex flex-wrap gap-2">{TIMINGS.map((x) => <button key={x.id} className={chip(timing === x.id)} onClick={() => setTiming(x.id)}>{x.title}</button>)}</div>
                    <h2 className="mt-4 font-black">Звук взрыва</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {[{ id: 'rand', title: 'Случайный' }, ...SOUNDS, { id: 'off', title: 'Без звука' }].map((x) => <button key={x.id} className={chip(snd === x.id)} onClick={() => setSnd(x.id)}>{x.title}</button>)}
                    </div>
                    <p className="mt-2 text-sm text-[#9AA7B0]">Пик звука сам совпадает с ударом в ролике. Сдвиг для ручной подстройки (плюс: звук позже):</p>
                    <div className="mt-1 flex items-center gap-3">
                        <input type="range" min={-400} max={400} step={10} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="flex-1" />
                        <span className="w-20 text-right font-black">{shift} мс</span>
                    </div>
                    <h2 className="mt-4 font-black">Персонаж на переднем плане</h2>
                    <div className="mt-2 flex flex-wrap gap-2">{FRONTS.map((x) => <button key={x.id} className={chip(front === x.id)} onClick={() => setFront(x.id)}>{x.title}</button>)}</div>
                    <button className="mt-5 w-full rounded-2xl border-b-4 border-[#2E8F2E] bg-[#58CC02] py-3 text-lg font-black text-[#10230A] active:border-b-0" onClick={() => fire('right', boom, front)}>Верный ответ</button>
                    <button className="mt-2 w-full rounded-2xl border-b-4 border-[#B8862E] bg-[#FFE58A] py-3 font-black text-[#3A2A08] active:border-b-0" onClick={() => fire('right', pick(BOOMS).id, pick(FRONTS).id)}>Случайная пара</button>
                    <h2 className="mt-6 font-black">Редкий рандом</h2>
                    <p className="text-sm text-[#9AA7B0]">Как в обычном упражнении: взрыв случается только с некоторым шансом.</p>
                    <div className="mt-2 flex items-center gap-3">
                        <input type="range" min={1} max={100} value={chance} onChange={(e) => setChance(Number(e.target.value))} className="flex-1" />
                        <span className="w-12 text-right font-black">{chance}%</span>
                    </div>
                    <button className="mt-2 w-full rounded-2xl border-b-4 border-[#0B1114] bg-[#243239] py-3 font-black active:border-b-0" onClick={rare}>Верный ответ в тренировке</button>
                    <ul className="mt-2 text-sm text-[#9AA7B0]">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
                    
                </>) : (<>
                    <h2 className="mt-4 font-black">Эмоция на ошибку</h2>
                    <div className="mt-2 flex flex-wrap gap-2">{WRONGS.map((x) => <button key={x.id} className={chip(wrong === x.id)} onClick={() => setWrong(x.id)}>{x.title}</button>)}</div>
                    <button className="mt-5 w-full rounded-2xl border-b-4 border-[#8A2B3A] bg-[#FF5A72] py-3 text-lg font-black text-white active:border-b-0" onClick={() => fire('wrong', '', wrong)}>Неверный ответ</button>
                    <button className="mt-2 w-full rounded-2xl border-b-4 border-[#B8862E] bg-[#FFE58A] py-3 font-black text-[#3A2A08] active:border-b-0" onClick={() => fire('wrong', '', pick(WRONGS).id)}>Случайная эмоция</button>
                    <h2 className="mt-6 font-black">Когда показывать</h2>
                    <ul className="mt-1 list-disc pl-5 text-sm text-[#C9D3D9]">
                        <li>Редко и случайно вместо обычной красной вспышки.</li>
                        <li>После 2–3 ошибок подряд: подбодрить.</li>
                        <li>Ошибка на последнем шаге длинной цепочки а), б), в).</li>
                        <li>Возврат к теме после долгого перерыва.</li>
                    </ul>
                </>)}
            </div>
            {run && (run.kind === 'right'
                ? <EpicBoom key={run.n} boom={b} front={fr} timing={timing} sound={SOUNDS.find((x) => x.id === run.snd) ?? null} shiftMs={shift} onDone={done} />
                : <WrongEmotion key={run.n} def={fr} onDone={done} />)}
        </div>
    )
}
