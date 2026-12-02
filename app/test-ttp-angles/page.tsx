'use client'

// Подбор вида углов («?» и прямой 90°) в уроке ТТП (497). Без входа в аккаунт.
import { useState } from 'react'
import { Figure, ANGLE_DEFAULT, type AngleCfg } from '@/app/t-lesson/[t_lessonId]/type-ttpwalk'

const COLORS: { id: string; hex: string }[] = [
    { id: 'белый', hex: '#F2F7FB' }, { id: 'голубой', hex: '#7dd3fc' }, { id: 'жёлтый', hex: '#FFE27A' },
    { id: 'оранжевый', hex: '#F5821F' }, { id: 'розовый', hex: '#FF6FB5' }, { id: 'зелёный', hex: '#A1D151' },
]
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex flex-wrap items-center gap-2 text-sm text-[#F2F7FB]"><span className="w-28 text-[#9AA7B0]">{label}</span>{children}</div>
)

export default function Page() {
    const [cfg, setCfg] = useState<AngleCfg>(ANGLE_DEFAULT)
    const [nonce, setNonce] = useState(0)
    const set = (p: Partial<AngleCfg>) => { setCfg((c) => ({ ...c, ...p })); setNonce((n) => n + 1) }
    const btn = (on: boolean) => `rounded-lg border-2 px-2 py-1 font-bold ${on ? 'border-[#F2F7FB] bg-[#2B3840]' : 'border-[#3A464E]'}`
    return (
        <div className="min-h-screen bg-[#161F23] p-3 flex flex-col gap-3 max-w-md mx-auto">
            <div className="flex flex-col gap-2">
                <Row label="Цвет">{COLORS.map((c) => <button key={c.id} type="button" onClick={() => set({ color: c.hex })} className={btn(cfg.color === c.hex)} style={{ color: c.hex }}>{c.id}</button>)}</Row>
                <Row label="Дуга">{[1.2, 1.7, 2.2, 2.8].map((v) => <button key={v} type="button" onClick={() => set({ arcR: v })} className={btn(cfg.arcR === v)}>{v}</button>)}</Row>
                <Row label="Прямой угол">{[1.0, 1.5, 2.0, 2.5].map((v) => <button key={v} type="button" onClick={() => set({ rightSize: v })} className={btn(cfg.rightSize === v)}>{v}</button>)}</Row>
                <Row label="Толщина">{[2.6, 3.8, 5, 6.5].map((v) => <button key={v} type="button" onClick={() => set({ w: v })} className={btn(cfg.w === v)}>{v}</button>)}</Row>
                <Row label="Знак «?»">{[20, 28, 36].map((v) => <button key={v} type="button" onClick={() => set({ qSize: v })} className={btn(cfg.qSize === v)}>{v}</button>)}</Row>
                <Row label="Отскок">{[2.5, 4.6, 6.5].map((v) => <button key={v} type="button" onClick={() => set({ bounce: v })} className={btn(cfg.bounce === v)}>×{v}</button>)}</Row>
                <Row label="Тёмный контур">{[true, false].map((v) => <button key={String(v)} type="button" onClick={() => set({ halo: v })} className={btn(cfg.halo === v)}>{v ? 'да' : 'нет'}</button>)}</Row>
                <button type="button" onClick={() => setNonce((n) => n + 1)} className="rounded-xl bg-[#A1D151] py-2 font-black text-[#10181C]">Переиграть</button>
            </div>
            <div className="text-xs text-[#9AA7B0]">Дуга «?» (потом прямой угол с отскоком)</div>
            <div key={`q${nonce}`}><Figure scene={4} pick={5.6} beat={3} phi={0} forceLine lineFresh={false} fly={false} spearOn qArrow qShadow ang={cfg} /></div>
            <div key={`r${nonce}`}><Figure scene={4} pick={5.6} beat={3} phi={0} forceLine lineFresh={false} fly={false} spearOn raArrow raShadow ang={cfg} /></div>
        </div>
    )
}
