'use client'

// Примерка оформления условия задачи ЕГЭ (вместо карты с маленьким Мигелем) — без входа в аккаунт.
// Одно и то же условие в 7 видах: карточка, тетрадь, бланк, речь Мигеля, стекло, без карточки, светлая плашка.
// Маркеры: сплошной цвет роли, тёмные буквы (текстовыделение 2.0); показаны в «телефонной» ширине 343 px.

import 'katex/dist/katex.min.css'
import { Fragment, useState } from 'react'
import { MathText } from '@/components/geometry/plain-math'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const COL: Record<string, string> = { a: GGEGE_PALETTE.purple.button, n: GGEGE_PALETTE.blue.button, r: GGEGE_PALETTE.orange.button, s: GGEGE_PALETTE.green.button }
const TEXT =
    '15 декабря 2026 года планируется взять кредит размером {{a|$A$ миллионов рублей}} на {{n|24 месяца}}. Условия возврата кредита таковы:\n' +
    '— 1-го числа каждого месяца сумма долга {{r|возрастает на 3%}} по сравнению с концом предыдущего месяца;\n' +
    '— со 2-го по 14-е число каждого месяца необходимо выплатить одним платежом часть долга;\n' +
    '— 15-го числа каждого месяца долг должен быть на одну и ту же величину меньше долга на 15-е число предыдущего месяца;\n' +
    '— к 15 декабря 2028 года долг должен быть полностью погашен.\n' +
    'Чему равно $A$, если {{s|общая сумма платежей составит 41 250 тысяч рублей}}?'

type Seg = { key: string | null; text: string }
const segs = (text: string): Seg[] => {
    const out: Seg[] = []
    const re = /\{\{([^|}]+)\|([^}]+)\}\}/g
    let last = 0, m: RegExpExecArray | null
    while ((m = re.exec(text))) {
        if (m.index > last) out.push({ key: null, text: text.slice(last, m.index) })
        out.push({ key: m[1], text: m[2] })
        last = m.index + m[0].length
    }
    if (last < text.length) out.push({ key: null, text: text.slice(last) })
    return out
}
const Cond = ({ className = '', style }: { className?: string; style?: React.CSSProperties }) => (
    <div className={`whitespace-pre-line ${className}`} style={style}>
        {segs(TEXT).map((s, i) => s.key
            ? <span key={i} className="rounded-[3px] px-[3px] font-bold" style={{ background: COL[s.key], color: '#10181C', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}><MathText>{s.text}</MathText></span>
            : <Fragment key={i}><MathText>{s.text}</MathText></Fragment>)}
    </div>
)
const Miguel = ({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/miguel/${src}.webp`} alt="" draggable={false} className={`pointer-events-none select-none ${className ?? ''}`} style={style} />
)

const Frame = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
    <section className="mx-auto mb-12 w-full" style={{ maxWidth: 375 }}>
        <div className="mb-1 text-lg font-black text-[#F2F7FB]">{title}</div>
        <div className="mb-4 text-sm font-bold text-[#8A99A3]">{hint}</div>
        <div className="px-4">{children}</div>
    </section>
)

const ART = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]

export default function Page() {
    const [n, setN] = useState(16)
    return (
        <main className="min-h-screen bg-[#161F23] py-8 text-[#F2F7FB]">
            <h1 className="mb-8 px-4 text-center text-2xl font-black">Условие задачи ЕГЭ: 7 видов</h1>

            <Frame title="1. Чистая тёмная карточка" hint="без картинок; номер плашкой; только условие и маркеры">
                <div className="rounded-2xl border-2 border-[#2E3B42] bg-[#1B262B] p-4">
                    <div className="mb-3 flex items-center gap-2">
                        <span className="rounded-md border-2 border-[#C385F7] px-2 py-[1px] text-sm font-black text-[#C385F7]">ЕГЭ №16</span>
                        <span className="text-sm font-bold text-[#8A99A3]">Экономическая задача</span>
                    </div>
                    <Cond className="text-[17px] leading-[1.55]" />
                </div>
            </Frame>

            <Frame title="2. Тетрадь в клетку" hint="светлый лист, красное поле; Мигель выглядывает над краем">
                <div className="relative pt-9">
                    <Miguel src="miguel-point" className="absolute -top-3 right-2 z-10 h-24 w-24" />
                    <div className="relative rounded-xl p-4 pl-9 text-[#23282B]" style={{
                        backgroundColor: '#F7F2E4',
                        backgroundImage: 'linear-gradient(#C9D6E3 1px, transparent 1px), linear-gradient(90deg, #C9D6E3 1px, transparent 1px)',
                        backgroundSize: '22px 22px', boxShadow: '0 6px 0 0 #0F171B',
                    }}>
                        <div className="absolute inset-y-0 left-6 w-[2px] bg-[#E0736B]" />
                        <div className="mb-3 text-base font-black text-[#B23A2E]">Задание 16</div>
                        <Cond className="text-[17px] leading-[22px]" />
                    </div>
                </div>
            </Frame>

            <Frame title="3. Бланк ЕГЭ" hint="как на реальном сайте: номер в рамке, серифный шрифт; Мигель стоит у нижнего края">
                <div className="relative pb-10">
                    <div className="rounded-lg bg-white p-4 text-[#111]" style={{ boxShadow: '0 6px 0 0 #0F171B' }}>
                        <div className="mb-3 flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded border-2 border-black text-xl font-black">16</span>
                            <span className="text-lg font-black">Тип 16</span>
                        </div>
                        <Cond className="font-serif text-[18px] leading-[1.5]" />
                    </div>
                    <Miguel src="miguel-calm" className="absolute -bottom-2 -right-2 h-28 w-28" />
                </div>
            </Frame>

            <Frame title="4. Мигель читает условие" hint="Мигель слева, условие в облачке с хвостиком">
                <div className="flex items-start gap-2">
                    <Miguel src="miguel-book" className="mt-2 h-20 w-20 shrink-0" />
                    <div className="relative flex-1 rounded-2xl border-2 border-[#3A464E] bg-[#1F2B31] p-3">
                        <div className="absolute -left-[9px] top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-[#3A464E] bg-[#1F2B31]" />
                        <div className="mb-2 text-xs font-black uppercase tracking-widest text-[#C385F7]">ЕГЭ №16</div>
                        <Cond className="text-[15px] leading-[1.5]" />
                    </div>
                </div>
            </Frame>

            <Frame title="5. Стекло с номером + картинка по теме" hint="выбранный вариант: вместо Мигеля предмет задания; переключай номер">
                <div className="mb-3 flex flex-wrap gap-1">
                    {ART.map((k) => (
                        <button key={k} onClick={() => setN(k)} className={`h-8 min-w-8 rounded-lg border-2 px-2 text-sm font-black ${n === k ? 'border-[#C385F7] bg-[#C385F7] text-[#10181C]' : 'border-[#3A464E] text-[#F2F7FB]'}`}>{k}</button>
                    ))}
                </div>
                <div className="relative pt-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/ege-art/ege-${String(n).padStart(2, '0')}.webp`} alt="" draggable={false} className="pointer-events-none absolute right-0 top-[-34px] z-10 h-32 w-32 select-none object-contain" />
                    <div className="relative rounded-3xl border border-[#4B3A6B] p-4 pt-7" style={{ background: 'linear-gradient(135deg, #25303A 0%, #171F25 100%)' }}>
                        <div className="absolute -top-4 left-4 flex items-baseline gap-1 rounded-xl bg-[#C385F7] px-3 py-1 text-[#10181C]">
                            <span className="text-xs font-black uppercase tracking-widest">ЕГЭ</span>
                            <span className="text-2xl font-black leading-none">{n}</span>
                        </div>
                        <Cond className="text-[17px] leading-[1.55]" />
                    </div>
                </div>
            </Frame>

            <Frame title="6. Без карточки" hint="только вертикальная полоса слева и номер над текстом; меньше всего лишнего">
                <div className="mb-3 flex items-center gap-3">
                    <span className="rounded-lg bg-[#C385F7] px-2.5 py-0.5 text-lg font-black text-[#10181C]">16</span>
                    <span className="text-sm font-black uppercase tracking-widest text-[#8A99A3]">Задача из ЕГЭ</span>
                    <Miguel src="miguel-glass-fist" className="ml-auto h-12 w-12" />
                </div>
                <div className="border-l-4 border-[#C385F7] pl-4">
                    <Cond className="text-[17px] leading-[1.6]" />
                </div>
            </Frame>

            <Frame title="7. Светлая плашка с тёмной шапкой" hint="светло-серый лист, шапка в цвет приложения; Мигель сидит на шапке">
                <div className="overflow-visible rounded-2xl bg-[#EDF1F3] text-[#1A2328]" style={{ boxShadow: '0 6px 0 0 #0F171B' }}>
                    <div className="relative flex items-center gap-2 rounded-t-2xl bg-[#0F171B] px-4 py-2.5">
                        <span className="text-sm font-black uppercase tracking-widest text-[#F2F7FB]">Задача из ЕГЭ</span>
                        <span className="rounded-md bg-[#C385F7] px-2 py-[1px] text-sm font-black text-[#10181C]">№16</span>
                        <Miguel src="miguel-point" className="absolute -top-9 right-3 h-16 w-16" />
                    </div>
                    <div className="p-4">
                        <Cond className="text-[17px] leading-[1.55]" />
                    </div>
                </div>
            </Frame>
        </main>
    )
}
