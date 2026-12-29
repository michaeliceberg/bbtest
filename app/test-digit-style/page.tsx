'use client'

// Как рисуем многозначные числа (двузначное, трёхзначное…) и сложение/вычитание в столбик во всех уроках.
// Идея: число = несколько черт-«клеток» подряд; сколько черт — столько цифр. Выбери стиль, ниже он применится к столбикам.

import { useState } from 'react'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

type StyleId = 'bar' | 'thin' | 'under' | 'tile' | 'label' | 'place'
const STYLES: { id: StyleId; name: string; hint: string }[] = [
    { id: 'bar', name: 'A. Толстые черты', hint: 'две черты = двузначное; цифра садится на черту' },
    { id: 'thin', name: 'B. Тонкие черты', hint: 'как в тетради: цифра на тонкой линии' },
    { id: 'under', name: 'C. Нижнее подчёркивание', hint: 'просто «_ _», как печатный текст' },
    { id: 'tile', name: 'D. Мягкие плитки', hint: 'тёмная плитка без рамки, цифра внутри' },
    { id: 'label', name: 'E. Черты + подписи разрядов', hint: 'под чертой мелко: д, е (сотни, десятки, единицы)' },
    { id: 'place', name: 'F. Черты цветом разряда', hint: 'единицы, десятки, сотни — свой цвет черты' },
]

const P = GGEGE_PALETTE
const PLACE_COLORS = [P.blue.button, P.orange.button, P.purple.button, P.teal.button] // единицы, десятки, сотни, тысячи
const PLACE_NAMES = ['е', 'д', 'с', 'т']
const INK = '#F2F7FB'
const MUTED = '#8A97A0'

// Одна клетка-разряд. digit = null — пустое место; place = номер разряда справа (0 — единицы).
const Cell = ({ digit, style, place, color = INK, size = 40 }: { digit: string | null; style: StyleId; place: number; color?: string; size?: number }) => {
    const w = Math.round(size * 0.9)
    const fs = size
    const common = { width: w, fontSize: fs, lineHeight: 1.1 } as const
    const txt = <span className="font-extrabold tabular-nums" style={{ color, opacity: digit == null ? 0 : 1 }}>{digit ?? '0'}</span>
    if (style === 'under') {
        return (
            <span className="inline-flex justify-center font-extrabold" style={{ ...common, color }}>
                {digit ?? <span style={{ color: MUTED }}>_</span>}
                {digit != null && <span className="sr-only">{digit}</span>}
            </span>
        )
    }
    if (style === 'tile') {
        return (
            <span className="inline-flex items-center justify-center rounded-lg" style={{ ...common, height: fs * 1.35, background: '#1F2B31' }}>{txt}</span>
        )
    }
    const barColor = style === 'place' ? PLACE_COLORS[place] ?? INK : MUTED
    const bar = style === 'thin' ? 2 : 5
    return (
        <span className="inline-flex flex-col items-center" style={{ width: w }}>
            <span className="inline-flex items-end justify-center" style={{ height: fs * 1.15, fontSize: fs, lineHeight: 1 }}>{txt}</span>
            <span className="block rounded-full" style={{ width: '88%', height: bar, background: barColor }} />
            {style === 'label' && <span className="mt-0.5 text-sm font-bold" style={{ color: MUTED }}>{PLACE_NAMES[place]}</span>}
        </span>
    )
}

// Число из n клеток; digits — строка цифр или '' / '?' для пустых.
const Num = ({ digits, n, style, color, size, gap = 4 }: { digits?: string; n: number; style: StyleId; color?: string; size?: number; gap?: number }) => {
    const arr: (string | null)[] = Array.from({ length: n }, (_, i) => {
        const ch = digits ? digits[digits.length - n + i] : undefined
        return ch && ch !== '_' ? ch : null
    })
    return (
        <span className="inline-flex items-end" style={{ gap }}>
            {arr.map((d, i) => <Cell key={i} digit={d} style={style} place={n - 1 - i} color={color} size={size} />)}
        </span>
    )
}

// Столбик: строки = {sign, digits, color}; последняя строка под чертой — результат.
type Row = { sign?: string; digits: string; color?: string }
const Column = ({ rows, result, style, n, size = 40 }: { rows: Row[]; result: Row; style: StyleId; n: number; size?: number }) => (
    <div className="inline-flex flex-col items-end gap-1 rounded-2xl bg-[#161F23] p-4">
        {rows.map((r, i) => (
            <div key={i} className="flex items-end gap-2">
                <span className="w-8 text-center font-extrabold" style={{ fontSize: size, color: r.color ?? INK, lineHeight: 1.2 }}>{r.sign ?? ''}</span>
                <Num digits={r.digits} n={n} style={style} color={r.color} size={size} />
            </div>
        ))}
        <div className="my-1 h-[3px] w-full rounded-full" style={{ background: INK }} />
        <div className="flex items-end gap-2">
            <span className="w-8" />
            <Num digits={result.digits} n={n} style={style} color={result.color} size={size} />
        </div>
    </div>
)

const Picker = ({ style, setStyle }: { style: StyleId; setStyle: (s: StyleId) => void }) => (
    <div className="sticky top-0 z-10 mt-3 w-full max-w-full overflow-hidden bg-[#0F171A] py-2">
        <div className="grid grid-cols-6 gap-1">
            {STYLES.map(s => (
                <button key={s.id} onClick={() => setStyle(s.id)}
                    className={`min-w-0 rounded-lg border-2 border-b-4 py-1.5 text-lg font-extrabold active:border-b-2 ${style === s.id ? 'border-[#84D8FF] bg-[#1B2A33]' : 'border-[#2B3A42] bg-[#161F23] text-[#8A97A0]'}`}>
                    {s.name[0]}
                </button>
            ))}
        </div>
        <div className="mt-1 text-sm text-[#8A97A0]">{STYLES.find(s => s.id === style)?.name}: {STYLES.find(s => s.id === style)?.hint}</div>
    </div>
)

export default function Page() {
    const [style, setStyle] = useState<StyleId>('bar')
    return (
        <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#0F171A] px-3 pb-24 pt-4 text-[#F2F7FB]">
            <h1 className="text-2xl font-extrabold">Многозначные числа и столбик</h1>
            <p className="mt-1 text-base text-[#8A97A0]">Сколько черт, столько цифр. В разделах 2–5 переключатель стиля стоит прямо над примерами и остаётся на экране при прокрутке.</p>

            <h2 className="mt-8 text-xl font-extrabold">1. Все стили: пустые и с цифрами</h2>
            <div className="mt-3 space-y-4">
                {STYLES.map(s => (
                    <div key={s.id} className="rounded-2xl bg-[#161F23] p-3">
                        <div className="mb-2 text-sm font-bold text-[#8A97A0]">{s.name}</div>
                        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                            <Num n={1} style={s.id} size={34} />
                            <Num n={2} style={s.id} size={34} />
                            <Num n={3} style={s.id} size={34} />
                            <Num n={4} style={s.id} size={34} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
                            <Num n={1} digits="7" style={s.id} size={34} />
                            <Num n={2} digits="47" style={s.id} size={34} />
                            <Num n={3} digits="458" style={s.id} size={34} />
                            <Num n={4} digits="1105" style={s.id} size={34} />
                        </div>
                    </div>
                ))}
            </div>

            <h2 className="mt-8 text-xl font-extrabold">2. В тексте и в условии</h2>
            <Picker style={style} setStyle={setStyle} />
            <div className="mt-3 rounded-2xl bg-[#161F23] p-3 text-2xl font-bold leading-[2.6rem]">
                Возьмём двузначное число <Num n={2} style={style} size={26} gap={3} />, а потом трёхзначное <Num n={3} style={style} size={26} gap={3} />.
            </div>

            <h2 className="mt-8 text-xl font-extrabold">3. Сложение в столбик</h2>
            <Picker style={style} setStyle={setStyle} />
            <p className="mt-1 text-base text-[#8A97A0]">Прибавляем снизу двузначное число. Разряды стоят строго друг под другом.</p>
            <div className="mt-3 flex flex-wrap gap-4">
                <Column style={style} n={2} rows={[{ digits: '47' }, { sign: '+', digits: '25', color: P.blue.button }]} result={{ digits: '72' }} />
                <Column style={style} n={3} rows={[{ digits: '458' }, { sign: '+', digits: '25', color: P.blue.button }]} result={{ digits: '483' }} />
            </div>
            <p className="mt-4 text-base text-[#8A97A0]">Неизвестное слагаемое: ученик ищет число, чтобы вышло 72.</p>
            <div className="mt-3">
                <Column style={style} n={2} rows={[{ digits: '47' }, { sign: '+', digits: '__', color: P.purple.button }]} result={{ digits: '72' }} />
            </div>

            <h2 className="mt-8 text-xl font-extrabold">4. Вычитание в столбик</h2>
            <Picker style={style} setStyle={setStyle} />
            <p className="mt-1 text-base text-[#8A97A0]">Отнимаем однозначное: оно стоит под единицами, десятки остаются пустыми.</p>
            <div className="mt-3 flex flex-wrap gap-4">
                <Column style={style} n={2} rows={[{ digits: '82' }, { sign: '−', digits: '5', color: P.raspberry.button }]} result={{ digits: '77' }} />
                <Column style={style} n={2} rows={[{ digits: '47' }, { sign: '−', digits: '5', color: P.raspberry.button }]} result={{ digits: '42' }} />
            </div>

            <h2 className="mt-8 text-xl font-extrabold">5. Операции из урока: +2 над десятками, −5 над единицами</h2>
            <Picker style={style} setStyle={setStyle} />
            <p className="mt-1 text-base text-[#8A97A0]">Каждая цифра получает свою операцию в своём разряде, итог под чертой.</p>
            <div className="mt-3">
                <div className="inline-flex flex-col items-end gap-1 rounded-2xl bg-[#161F23] p-4">
                    <div className="flex items-end gap-2">
                        <span className="w-8" />
                        <Num n={2} digits="47" style={style} size={40} />
                    </div>
                    <div className="flex items-end gap-2">
                        <span className="w-8" />
                        <span className="inline-flex" style={{ gap: 4 }}>
                            <span className="text-center text-3xl font-extrabold" style={{ width: 36, color: P.green.button }}>+2</span>
                            <span className="text-center text-3xl font-extrabold" style={{ width: 36, color: P.raspberry.button }}>−5</span>
                        </span>
                    </div>
                    <div className="my-1 h-[3px] w-full rounded-full" style={{ background: INK }} />
                    <div className="flex items-end gap-2">
                        <span className="w-8" />
                        <Num n={2} digits="62" style={style} size={40} />
                    </div>
                </div>
            </div>
        </div>
    )
}
