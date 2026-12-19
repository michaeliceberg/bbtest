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

// ===== Единая плашка на всю фразу (переносится по строкам, одной высоты) =====
// Плашка — фон самого inline-элемента с box-decoration-break: clone: на каждой строке один сплошной прямоугольник,
// высота одинаковая (не зависит от заглавных/курсива внутри). Вертикальные отступы inline-элемента не меняют вёрстку.
const CSS = `
.mk{--c:${COLOR};background:var(--c);color:${INK};font-weight:700;padding:1px 4px;border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
@keyframes mkPad{0%,100%{padding-top:1px;padding-bottom:1px}50%{padding-top:4px;padding-bottom:4px}}
@keyframes mkGlow{0%,100%{background-color:var(--c)}50%{background-color:#A8EBD2}}
@keyframes mkSweep{0%{background-position:130% 0}100%{background-position:-30% 0}}
@keyframes mkEdge{0%,100%{box-shadow:inset 0 0 0 0 rgba(255,255,255,0)}50%{box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}}
.mk-pad{animation:mkPad 1.4s ease-in-out infinite}
.mk-glow{animation:mkGlow 1.4s ease-in-out infinite}
.mk-sweep{background:linear-gradient(100deg,var(--c) 0 38%,#B9F1DC 50%,var(--c) 62% 100%);background-size:260% 100%;animation:mkSweep 2.2s ease-in-out infinite}
.mk-edge{animation:mkEdge 1.4s ease-in-out infinite}
.mk-padglow{animation:mkPad 1.4s ease-in-out infinite,mkGlow 1.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.mk-pad,.mk-glow,.mk-sweep,.mk-edge,.mk-padglow{animation:none}}
`
const Big = ({ c }: { c: string }) => <span style={{ fontStyle: 'italic', fontWeight: 500, fontSize: '1.14em' }}>{c}</span>
const PHRASE = <>угол <Big c="BAC" /> вдвое больше угла <Big c="CAD" /></>
type U = { id: string; title: string; note: string; cls: string }
const UNITED: U[] = [
    { id: 'Сейчас', title: 'Сейчас в уроке (для сравнения): плашка у каждого слова', note: 'Видно: у слов с заглавными и курсивом плашка выше, по краям стыки.', cls: '' },
    { id: 'H', title: 'H. Одна плашка, дышит высотой', note: 'Единый прямоугольник на всю фразу. Дыхание: плашка мягко «раздувается» вверх и вниз на 3 px, буквы стоят на месте, вёрстка не двигается.', cls: 'mk mk-pad' },
    { id: 'I', title: 'I. Одна плашка, дышит яркостью', note: 'Размер не меняется, цвет плавно светлеет и возвращается. Самый спокойный вариант.', cls: 'mk mk-glow' },
    { id: 'J', title: 'J. Одна плашка, по ней бежит блик', note: 'Светлая полоса медленно проходит по плашке слева направо, как бегущий маркер.', cls: 'mk mk-sweep' },
    { id: 'K', title: 'K. Одна плашка, дышит высотой и яркостью', note: 'H и I вместе: вдох — плашка шире и светлее.', cls: 'mk mk-padglow' },
    { id: 'L', title: 'L. Одна плашка, светлая окантовка пульсирует', note: 'Размер и цвет те же, по внутреннему краю мягко проступает светлая рамка.', cls: 'mk mk-edge' },
]
const UCard = ({ u }: { u: U }) => {
    const [k, setK] = useState(0)
    return (
        <div className="rounded-2xl border-2 border-[#2B3B43] bg-[#1B262C] p-4">
            <div className="font-black text-white text-base">{u.title}</div>
            <div className="text-sm text-[#9FB3BD] mt-1">{u.note}</div>
            <div className="mt-3 text-[15px] leading-[1.6] text-[#F2F7FB] font-medium">
                В параллелограмме <i>ABCD</i>{' '}
                {u.cls ? <span key={k} className={u.cls}>{PHRASE}</span>
                    : <span key={k}>{['угол', 'BAC', 'вдвое', 'больше', 'угла', 'CAD'].map((w, i) => (
                        <span key={i} className="rounded-[3px] px-[3px] font-bold" style={{ background: COLOR, color: INK, fontSize: /[A-Z]{3}/.test(w) ? '1.14em' : undefined, fontStyle: /[A-Z]{3}/.test(w) ? 'italic' : undefined }}>{w}</span>
                    )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}</span>}
                . Биссектриса угла <i>BAC</i> пересекает отрезок <i>BC</i> в точке <i>L</i>.
            </div>
            <button type="button" onClick={() => setK((x) => x + 1)} className="mt-3 rounded-xl border-2 border-b-4 border-[#3A4F5A] bg-[#243239] px-4 py-2 text-sm font-black text-white active:border-b-2">Перезапустить</button>
        </div>
    )
}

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
            <style>{CSS}</style>
            <h2 className="text-white font-black text-lg mt-2">Единая плашка на всю фразу (фраза переносится на две строки)</h2>
            {UNITED.map((u) => <UCard key={u.id} u={u} />)}
            <h2 className="text-white font-black text-lg mt-4">Прежние варианты (на коротком куске)</h2>
            {VARIANTS.map((v) => <Card key={v.id} v={v} />)}
        </div>
    )
}
