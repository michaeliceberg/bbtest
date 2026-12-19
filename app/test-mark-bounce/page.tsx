'use client'

// Тестовая страница: способы «баунса» текстовыделения в условии задачи. Нажми «Повторить» у любого варианта.
import { useState } from 'react'
import { motion } from 'framer-motion'

const INK = '#10181C'
const COLOR = '#5CC99F'
const WORDS = ['В', 'параллелограмме', 'ABCD']
const REST = 'угол BAC вдвое больше угла CAD. Биссектриса угла BAC пересекает отрезок BC в точке L.'

type V = { id: string; title: string; note: string; render: (k: number) => React.ReactNode }

const Rest = () => <span className="opacity-90"> {REST}</span>

// общий каркас: маркер-фон на всём куске, внутри слова
const Mark = ({ children, bg, k }: { children: React.ReactNode; bg?: React.ReactNode; k: number }) => (
    <span key={k} className="relative rounded-[3px] px-[3px] font-bold" style={{ color: INK }}>
        {bg}
        <span className="relative">{children}</span>
    </span>
)
const flat = { position: 'absolute' as const, inset: 0, borderRadius: 3, background: COLOR }

const VARIANTS: V[] = [
    {
        id: 'A', title: 'A. Слова подпрыгивают по очереди (сейчас в уроке)', note: 'Маркер сразу, слова по одному «выпрыгивают» и садятся.',
        render: (k) => (
            <Mark k={k} bg={<span style={flat} />}>
                {WORDS.map((w, i) => (
                    <motion.span key={`${k}${i}`} className="inline-block" initial={{ scale: 1.35, y: -4 }} animate={{ scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 11, delay: i * 0.08 }}>{w}{i < WORDS.length - 1 ? ' ' : ''}</motion.span>
                ))}
            </Mark>
        ),
    },
    {
        id: 'B', title: 'B. Маркер «штампуется»', note: 'Плашка падает чуть больше и садится с отскоком, текст стоит на месте.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`b${k}`} style={flat} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 10 }} />}>
                {WORDS.join(' ')}
            </Mark>
        ),
    },
    {
        id: 'C', title: 'C. Маркер проводится слева направо + подпрыгивание', note: 'Как будто провели маркером, в конце плашка подпрыгивает один раз.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`c${k}`} style={{ ...flat, transformOrigin: 'left' }} initial={{ scaleX: 0 }} animate={{ scaleX: 1, scaleY: [1, 1, 1.35, 0.9, 1] }}
                transition={{ scaleX: { duration: 0.45, ease: 'easeOut' }, scaleY: { duration: 0.9, times: [0, 0.5, 0.65, 0.85, 1] } }} />}>
                {WORDS.join(' ')}
            </Mark>
        ),
    },
    {
        id: 'D', title: 'D. Волна: слова подпрыгивают, плашка пульсирует', note: 'Плашка один раз «вдыхает», слова прыгают волной выше, чем в A.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`d${k}`} style={flat} initial={{ scale: 1 }} animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 0.6 }} />}>
                {WORDS.map((w, i) => (
                    <motion.span key={`${k}${i}`} className="inline-block" animate={{ y: [0, -9, 0] }} transition={{ duration: 0.5, delay: 0.1 + i * 0.12, ease: 'easeOut' }}>{w}{i < WORDS.length - 1 ? ' ' : ''}</motion.span>
                ))}
            </Mark>
        ),
    },
    {
        id: 'E', title: 'E. Два мигания', note: 'Плашка два раза вспыхивает (как «внимание»), без движения.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`e${k}`} style={flat} initial={{ opacity: 0.25 }} animate={{ opacity: [0.25, 1, 0.3, 1] }} transition={{ duration: 0.9, times: [0, 0.3, 0.55, 1] }} />}>
                {WORDS.join(' ')}
            </Mark>
        ),
    },
    {
        id: 'F', title: 'F. Бесконечное дыхание (пока активен кусок)', note: 'Плашка мягко пульсирует по кругу, привлекая взгляд; хорошо для «смотри сюда», пока идёт вопрос.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`f${k}`} style={flat} animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} />}>
                {WORDS.join(' ')}
            </Mark>
        ),
    },
    {
        id: 'G', title: 'G. Штамп + слова + одно мигание в конце', note: 'Комбо: плашка садится с отскоком, слова подпрыгивают, в конце плашка мигает.',
        render: (k) => (
            <Mark k={k} bg={<motion.span key={`g${k}`} style={flat} initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: [0, 1, 1, 0.6, 1] }}
                transition={{ scale: { type: 'spring', stiffness: 380, damping: 10 }, opacity: { duration: 1.1, times: [0, 0.2, 0.6, 0.8, 1] } }} />}>
                {WORDS.map((w, i) => (
                    <motion.span key={`${k}${i}`} className="inline-block" initial={{ y: -6, scale: 1.2 }} animate={{ y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 11, delay: 0.15 + i * 0.07 }}>{w}{i < WORDS.length - 1 ? ' ' : ''}</motion.span>
                ))}
            </Mark>
        ),
    },
]

const Card = ({ v }: { v: V }) => {
    const [k, setK] = useState(0)
    return (
        <div className="rounded-2xl border-2 border-[#2B3B43] bg-[#1B262C] p-4">
            <div className="font-black text-white text-base">{v.title}</div>
            <div className="text-sm text-[#9FB3BD] mt-1">{v.note}</div>
            <div className="mt-3 text-[15px] leading-[1.5] text-[#F2F7FB] font-medium">
                {v.render(k)}<Rest />
            </div>
            <button type="button" onClick={() => setK((x) => x + 1)} className="mt-3 rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-2">Повторить</button>
        </div>
    )
}

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-4 flex flex-col gap-4 max-w-[420px] mx-auto">
            <h1 className="text-white font-black text-xl">Баунс текстовыделения</h1>
            <p className="text-[#9FB3BD] text-sm">Куски условия, на которых сейчас внимание. Нажми «Повторить» и выбери вариант (или сочетание).</p>
            {VARIANTS.map((v) => <Card key={v.id} v={v} />)}
        </div>
    )
}
