'use client'

// Тестовая страница: как оформить «фишку задачи» — действие, в котором весь секрет решения и которое ученик
// при первом решении не видит сам (пример: урок 627, «Основания надо поставить в одну линию. Сдвинем диагональ AC»).
// Нажми «Повторить» у любого варианта и выбери понравившийся (или сочетание).
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, Lock, LockOpen, Sparkles, Eye, Lightbulb } from 'lucide-react'
import { TrickCard, Gold } from '@/lib/scene-lessons/planKit'
import Lottie from '@/components/lottie-player'
import LArchimed from '@/public/LottieArchimed.json'
import LSparks from '@/public/LottieSelectSparks.json'
import LStars from '@/public/LottieSelectStars.json'
import LDiamond from '@/public/LottieSelectDiamond.json'
import LCrown from '@/public/LottieSelectCrown.json'
import LRainbow from '@/public/LottieSelectRainbow.json'

const INK = '#10181C'
const GOLD = '#F2C35B'
const VIOLET = '#B58CFF'
const TEAL = '#4FD1C5'
const PANEL = '#1B262C'

const Btn = ({ children, onClick, color = '#243239' }: { children: React.ReactNode; onClick: () => void; color?: string }) => (
    <button type="button" onClick={onClick} className="rounded-xl border-2 border-b-4 border-[#3A4F5A] px-4 py-2 text-sm font-black text-white active:border-b-0" style={{ background: color }}>{children}</button>
)

// Условие вокруг фишки: показывает, где в потоке разбора стоит строка
const Ctx = ({ children, dim }: { children: React.ReactNode; dim?: boolean }) => (
    <div className="text-[15px] leading-[1.5] text-[#F2F7FB]">
        <div className="text-[#9FB3BD]" style={{ opacity: dim ? 0.3 : 1, transition: 'opacity .5s' }}>Дана трапеция с диагоналями 6 и 8 и суммой оснований 10.</div>
        <div className="mt-2">{children}</div>
    </div>
)

const TrickText = ({ size = 'text-xl' }: { size?: string }) => (
    <div className={`${size} font-black leading-snug text-center text-white`}>
        Основания надо поставить <span style={{ color: GOLD }}>в одну линию</span>.<br />
        <span style={{ color: GOLD }}>Сдвинем</span> диагональ <i>AC</i>
    </div>
)

type V = { id: string; title: string; note: string; render: (k: number) => React.ReactNode }

// A. Золотая карточка «ФИШКА ЗАДАЧИ» с ключом
const A = (k: number) => (
    <Ctx dim>
        <motion.div key={k} initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            className="relative rounded-2xl border-[3px] px-4 pb-4 pt-6" style={{ borderColor: GOLD, background: '#241F10' }}>
            <div className="absolute -top-3.5 left-4 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-black tracking-wide" style={{ background: GOLD, color: INK }}>
                <KeyRound size={15} strokeWidth={3} /> ФИШКА ЗАДАЧИ
            </div>
            <TrickText />
        </motion.div>
    </Ctx>
)

// B. Секрет под замком: ученик сам нажимает «Открыть», замок щёлкает
const B = (k: number) => <BOpen key={k} />
const BOpen = () => {
    const [open, setOpen] = useState(false)
    return (
        <Ctx dim>
            <div className="rounded-2xl border-[3px] border-dashed px-4 py-5 text-center" style={{ borderColor: VIOLET, background: '#1E1830' }}>
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: VIOLET, color: INK }}>
                    <motion.div key={String(open)} initial={{ scale: 1.6, rotate: open ? -25 : 0 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 9 }}>
                        {open ? <LockOpen size={28} strokeWidth={3} /> : <Lock size={28} strokeWidth={3} />}
                    </motion.div>
                </div>
                {!open ? (
                    <>
                        <div className="text-lg font-black text-white">Тут спрятана фишка задачи</div>
                        <div className="mt-3"><Btn onClick={() => setOpen(true)} color="#5B3FA8">Открыть секрет</Btn></div>
                    </>
                ) : (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}><TrickText /></motion.div>
                )}
            </div>
        </Ctx>
    )
}

// C. Прожектор: всё остальное гаснет, строка в круге света
const C = (k: number) => (
    <div key={k} className="relative overflow-hidden rounded-2xl" style={{ background: '#0F161A' }}>
        <div className="px-4 pt-4 text-[15px] text-[#F2F7FB]" style={{ opacity: 0.18 }}>Дана трапеция с диагоналями 6 и 8 и суммой оснований 10.</div>
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.4 }}
            className="mx-3 my-4 rounded-2xl px-4 py-5" style={{ background: 'radial-gradient(ellipse at center, #3A3320 0%, #1D1A10 75%)', boxShadow: `0 0 0 2px ${GOLD}` }}>
            <div className="mb-2 flex items-center justify-center gap-1.5 text-[12px] font-black tracking-[0.18em]" style={{ color: GOLD }}><Sparkles size={14} strokeWidth={3} /> ФИШКА</div>
            <TrickText />
        </motion.div>
        <div className="px-4 pb-4 text-[15px] text-[#F2F7FB]" style={{ opacity: 0.18 }}>Дальше посчитаем длину BE.</div>
    </div>
)

// D. Сначала вопрос и время подумать, потом раскрытие
const D = (k: number) => <DThink key={k} />
const DThink = () => {
    const [n, setN] = useState(3)
    useEffect(() => { if (n <= 0) return; const t = setTimeout(() => setN(n - 1), 900); return () => clearTimeout(t) }, [n])
    return (
        <Ctx dim>
            <div className="rounded-2xl px-4 py-5 text-center" style={{ background: '#10262B', border: `3px solid ${TEAL}` }}>
                <div className="mb-3 flex items-center justify-center gap-1.5 text-[12px] font-black tracking-[0.18em]" style={{ color: TEAL }}><Lightbulb size={14} strokeWidth={3} /> ФИШКА ЗАДАЧИ</div>
                {n > 0 ? (
                    <>
                        <div className="text-lg font-black text-white">Как поставить BC и AD в одну линию?</div>
                        <div className="mt-3 flex justify-center">
                            <motion.div key={n} initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}
                                className="flex h-12 w-12 items-center justify-center rounded-full text-2xl font-black" style={{ background: TEAL, color: INK }}>{n}</motion.div>
                        </div>
                        <div className="mt-2 text-sm text-[#9FB3BD]">Подумай секунду</div>
                    </>
                ) : (
                    <motion.div initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 13 }}><TrickText /></motion.div>
                )}
            </div>
        </Ctx>
    )
}

// E. Штамп-ключ: ключ влетает и «вставляется» в строку, строка вспыхивает
const E = (k: number) => (
    <Ctx dim>
        <div key={k} className="relative rounded-2xl px-4 py-5" style={{ background: '#241F10', border: `3px solid ${GOLD}` }}>
            <motion.div className="absolute -right-2 -top-5 flex h-12 w-12 items-center justify-center rounded-full" style={{ background: GOLD, color: INK }}
                initial={{ x: 90, y: -50, rotate: 80, scale: 1.8, opacity: 0 }} animate={{ x: 0, y: 0, rotate: -15, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 10, delay: 0.5 }}>
                <KeyRound size={26} strokeWidth={3} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="mb-2 text-[12px] font-black tracking-[0.18em]" style={{ color: GOLD }}>КЛЮЧ К ЗАДАЧЕ</div>
                <TrickText />
            </motion.div>
        </div>
    </Ctx>
)

// F. Лента-подчёркивание прямо в тексте: фраза остаётся в потоке, но с ярлыком-стрелкой на полях
const F = (k: number) => (
    <Ctx>
        <div key={k} className="relative pl-4" >
            <motion.div className="absolute bottom-0 left-0 top-0 w-1.5 rounded-full" style={{ background: GOLD, transformOrigin: 'top' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5 }} />
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
                <div className="mb-1 flex items-center gap-1.5 text-[12px] font-black tracking-[0.18em]" style={{ color: GOLD }}><Eye size={14} strokeWidth={3} /> ЗАПОМНИ ЭТОТ ХОД</div>
                <div className="text-lg font-black leading-snug text-white">
                    Основания надо поставить <span style={{ color: GOLD }}>в одну линию</span>. <span style={{ color: GOLD }}>Сдвинем</span> диагональ <i>AC</i>
                </div>
            </motion.div>
        </div>
    </Ctx>
)

const VARIANTS: V[] = [
    { id: 'A', title: 'A. Золотая карточка «ФИШКА ЗАДАЧИ»', note: 'Ярлык с ключом на рамке, карточка выпрыгивает, остальное условие тускнеет.', render: A },
    { id: 'B', title: 'B. Секрет под замком', note: 'Ученик сам нажимает «Открыть секрет», замок щёлкает, фишка проявляется. Действие вместо чтения, интрига.', render: B },
    { id: 'C', title: 'C. Прожектор', note: 'Всё вокруг гаснет, фишка в тёплом круге света. Самый заметный вариант.', render: C },
    { id: 'D', title: 'D. Сначала подумай, потом фишка', note: 'Вопрос «Как поставить в одну линию?» и отсчёт 3-2-1, потом раскрытие. Ученик успевает сам догадаться.', render: D },
    { id: 'E', title: 'E. Ключ влетает в строку', note: 'Золотая рамка, ключ прилетает с отскоком в угол и «закрепляет» фишку.', render: E },
    { id: 'F', title: 'F. Полоса на полях', note: 'Спокойный вариант: строка остаётся в потоке, слева золотая полоса и подпись «Запомни этот ход».', render: F },
]

const Card = ({ v }: { v: V }) => {
    const [k, setK] = useState(0)
    return (
        <div className="rounded-2xl border-2 border-[#2B3B43] p-4" style={{ background: PANEL }}>
            <div className="text-base font-black text-white">{v.title}</div>
            <div className="mt-1 text-sm text-[#9FB3BD]">{v.note}</div>
            <div className="mt-3">{v.render(k)}</div>
            <div className="mt-3"><Btn onClick={() => setK((x) => x + 1)}>Повторить</Btn></div>
        </div>
    )
}

// Эмоция: карточка A с Lottie справа сверху (поверх рамки), «выпрыгивает» вместе с карточкой
const EMO = [
    { id: 'E1', name: 'Архимед (озарение)', data: LArchimed },
    { id: 'E2', name: 'Искры', data: LSparks },
    { id: 'E3', name: 'Звёзды', data: LStars },
    { id: 'E4', name: 'Бриллиант', data: LDiamond },
    { id: 'E5', name: 'Корона', data: LCrown },
    { id: 'E6', name: 'Радуга', data: LRainbow },
]
const EmoCard = ({ e }: { e: (typeof EMO)[number] }) => {
    const [k, setK] = useState(0)
    return (
        <div className="rounded-2xl border-2 border-[#2B3B43] p-4" style={{ background: PANEL }}>
            <div className="text-base font-black text-white">{e.id}. {e.name}</div>
            <div className="mt-4" key={k}>
                <motion.div initial={{ opacity: 0, y: 14, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                    className="relative rounded-2xl border-[3px] px-4 pb-4 pt-6" style={{ borderColor: GOLD, background: '#241F10' }}>
                    <div className="absolute -top-3.5 left-4 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-black tracking-wide" style={{ background: GOLD, color: INK }}>
                        <KeyRound size={15} strokeWidth={3} /> ФИШКА ЗАДАЧИ
                    </div>
                    <motion.div className="pointer-events-none absolute -right-3 -top-12 h-24 w-24" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 11, delay: 0.5 }}>
                        <Lottie animationData={e.data} loop className="h-full w-full" />
                    </motion.div>
                    <TrickText />
                </motion.div>
            </div>
            <div className="mt-3"><Btn onClick={() => setK((x) => x + 1)}>Повторить</Btn></div>
        </div>
    )
}

const StickerDemo = () => {
    const [k, setK] = useState(0)
    return (
        <div className="rounded-2xl border-2 border-[#2B3B43] p-4" style={{ background: PANEL }}>
            <div key={k}><TrickCard>Основания надо поставить <Gold>в одну линию</Gold>.<br /><Gold>Сдвинем</Gold> диагональ <i>AC</i></TrickCard></div>
            <div className="mt-3"><Btn onClick={() => setK((x) => x + 1)}>Повторить</Btn></div>
        </div>
    )
}

export default function Page() {
    return (
        <div className="mx-auto flex min-h-screen max-w-[420px] flex-col gap-4 bg-[#161F23] p-4">
            <h1 className="text-xl font-black text-white">Фишка задачи</h1>
            <p className="text-sm text-[#9FB3BD]">Ход, в котором весь секрет решения и который ученик не видит сам. Пример из урока 627: «Основания надо поставить в одну линию. Сдвинем диагональ AC». Нажми «Повторить» и выбери вариант или сочетание.</p>
            {VARIANTS.map((v) => <Card key={v.id} v={v} />)}
            <h2 className="mt-4 text-lg font-black text-white">Стикеры в карточке (как в уроке)</h2>
            <p className="text-sm text-[#9FB3BD]">Случайный стикер на случайной стороне, всегда лицом к тексту. Нажми «Повторить».</p>
            <StickerDemo />
            <h2 className="mt-4 text-lg font-black text-white">Эмоция в карточке A (Lottie)</h2>
            <p className="text-sm text-[#9FB3BD]">Анимация из тех, что уже лежат в проекте.</p>
            {EMO.map((e) => <EmoCard key={e.id} e={e} />)}
        </div>
    )
}
