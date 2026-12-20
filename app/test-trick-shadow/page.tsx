'use client'

// Тестовая страница: тень под футболистом в «ФИШКЕ ЗАДАЧИ», чтобы его лучше было видно на тёмном фоне.
// A — как сейчас (без тени); B — тень запечена в картинку (public/trick-stickers/shadow, как у гуся Мигеля);
// C — CSS drop-shadow (статичная картинка, без анимации тени); D — запечённая тень и пятно-тень на земле под ногами.
import { KeyRound } from 'lucide-react'

const GOLD = '#F2C35B'

type V = { id: string; title: string; note: string; src: (n: number) => string; style?: React.CSSProperties; ground?: boolean }
const VARIANTS: V[] = [
    { id: 'A', title: 'A. Как сейчас', note: 'Без тени: на тёмном фоне сливается', src: (n) => `/trick-stickers/${n}.webp` },
    { id: 'B', title: 'B. Тень запечена в картинку', note: 'Как у гуся на /trainer: мягкая широкая тень и плотная у края, процессор телефона не тратится', src: (n) => `/trick-stickers/shadow/${n}.webp` },
    { id: 'C', title: 'C. CSS-тень', note: 'drop-shadow по силуэту; дешевле по файлам, но тень считает телефон', src: (n) => `/trick-stickers/${n}.webp`, style: { filter: 'drop-shadow(0 5px 6px rgba(0,0,0,0.65))' } },
    { id: 'D', title: 'D. Тень и пятно под ногами', note: 'Запечённая тень и тёмный овал под фигурой, как будто стоит на рамке', src: (n) => `/trick-stickers/shadow/${n}.webp`, ground: true },
]

const Card = ({ v, n, side }: { v: V; n: number; side: 'left' | 'right' }) => (
    <div className="relative mt-24 w-full rounded-2xl border-[3px] px-4 pb-4 pt-6 text-center text-xl font-black leading-snug text-white" style={{ borderColor: GOLD, background: '#241F10' }}>
        <div className={`absolute -top-3.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-black tracking-wide ${side === 'left' ? 'right-4' : 'left-4'}`} style={{ background: GOLD, color: '#10181C' }}>
            <KeyRound size={15} strokeWidth={3} /> ФИШКА ЗАДАЧИ
        </div>
        <div className={`pointer-events-none absolute -top-[100px] h-[124px] w-[124px] ${side === 'left' ? 'left-1' : 'right-1'}`}>
            {v.ground && <div className="absolute bottom-1 left-1/2 h-4 w-24 -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)' }} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v.src(n)} alt="" draggable={false} className="relative h-full w-full select-none" style={v.style} />
        </div>
        Основания надо поставить <span style={{ color: GOLD }}>в одну линию</span>.<br /><span style={{ color: GOLD }}>Сдвинем</span> диагональ <i>AC</i>
    </div>
)

export default function TestTrickShadowPage() {
    return (
        <main className="mx-auto flex max-w-[480px] flex-col gap-4 bg-[#161F23] px-4 py-8">
            <h1 className="text-2xl font-black text-white">Тень у футболиста</h1>
            {VARIANTS.map((v, i) => (
                <section key={v.id} className="rounded-2xl border border-[#2C3B44] bg-[#10181C] p-4">
                    <div className="text-lg font-black text-white">{v.title}</div>
                    <div className="mb-2 text-sm text-[#9FB3BD]">{v.note}</div>
                    <Card v={v} n={[3, 1, 5, 6][i]} side={i % 2 ? 'right' : 'left'} />
                </section>
            ))}
        </main>
    )
}
