'use client'

// «Дано» для задач из ЕГЭ в разборах: значения из условия СПУСКАЕМ вниз в ячейки (правило — в CLAUDE.md,
// «Задача ЕГЭ → Дано»). Читаем условие, кусок выделился маркером → буква или число из этого куска летит вниз по дуге
// в свою ячейку, а недостающее (буква величины, «?») появляется баунсом. Использовать и в физике, и в других задачах.
//
// Состав:
//   useFlights()  — ref контейнера, список летящих копий и функция fly(...)
//   FlightLayer   — слой с летящими копиями (кладётся внутрь контейнера)
//   wordRect()    — прямоугольник слова/цифры внутри карточки условия (EgeTaskCard в режиме lit)
//   slotRect()    — прямоугольник места в ячейке («val» — значение, «sym» — буква величины)
//   GivenCell     — ячейка: сверху буква величины с единицей, снизу значение, между ними — свой слой вычисления

import { useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { hexToRgba } from '@/src/constants/lessonButtonColors'
import { Nu } from '@/components/geometry/formula-reveal'

export type GivenItem = { key: string; color: string; sym: string; unit?: string }
export type GivenState = { box: boolean; sym: boolean; val: boolean }
export const EMPTY_GIVEN: GivenState = { box: false, sym: false, val: false }

type Flight = { id: number; text: string; x0: number; y0: number; dx: number; dy: number; scale: number; italic: boolean; ms: number; color?: string }

export const useFlights = () => {
    const ref = useRef<HTMLDivElement>(null)
    const [flights, setFlights] = useState<Flight[]>([])
    const idRef = useRef(0)
    // from — где слово на экране, to — куда прилетает; onArrive — когда копия долетела (и исчезла)
    const fly = (from: DOMRect, to: DOMRect, text: string, opts: { scale?: number; italic?: boolean; ms?: number; color?: string; onArrive?: () => void } = {}) => {
        const box = ref.current?.getBoundingClientRect()
        if (!box) { opts.onArrive?.(); return }
        const ms = opts.ms ?? 950
        const id = ++idRef.current
        const x0 = from.left + from.width / 2 - box.left, y0 = from.top + from.height / 2 - box.top
        const dx = to.left + to.width / 2 - box.left - x0, dy = to.top + to.height / 2 - box.top - y0
        setFlights((f) => [...f, { id, text, x0, y0, dx, dy, scale: opts.scale ?? 1.4, italic: !!opts.italic, ms, color: opts.color }])
        setTimeout(() => { setFlights((f) => f.filter((x) => x.id !== id)); opts.onArrive?.() }, ms)
    }
    return { ref, flights, fly }
}

// Копия летит по дуге: по x — замедляясь, по y — разгоняясь; число белое (летящие числа не перекрашиваем).
export const FlightLayer = ({ flights }: { flights: Flight[] }) => (
    <div className="pointer-events-none absolute inset-0 z-30">
        {flights.map((f) => (
            <motion.div key={f.id} className="absolute" style={{ left: f.x0, top: f.y0, width: 0, height: 0 }}
                initial={{ x: 0, y: 0, scale: 1 }} animate={{ x: f.dx, y: f.dy, scale: f.scale }}
                transition={{ x: { duration: f.ms / 1000, ease: 'easeOut' }, y: { duration: f.ms / 1000, ease: 'easeIn' }, scale: { duration: f.ms / 1000 } }}>
                <span style={f.color ? { color: f.color } : undefined} className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[17px] font-black text-[#F2F7FB] drop-shadow-[0_0_4px_#10181C] ${f.italic ? 'font-serif italic' : ''}`}>{f.text}</span>
            </motion.div>
        ))}
    </div>
)

// Слово (атрибуты data-key / data-word ставит EgeTaskCard в режиме lit). first — только первый символ («3» из «3%»).
export const wordRect = (root: HTMLElement | null, key: string, word: string, first?: boolean): DOMRect | null => {
    const el = root?.querySelector<HTMLElement>(`[data-key="${key}"][data-word="${word}"]`)
    if (!el) return null
    if (first) {
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        const n = w.nextNode()
        if (n && n.textContent) { const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 1); return r.getBoundingClientRect() }
    }
    return el.getBoundingClientRect()
}
export const slotRect = (root: HTMLElement | null, key: string, slot: string): DOMRect | null =>
    root?.querySelector<HTMLElement>(`[data-slot="${key}-${slot}"]`)?.getBoundingClientRect() ?? null

const bounce = { type: 'spring', stiffness: 420, damping: 11 } as const

// «→a» в букве величины — вектор: рисуем букву со стрелкой над ней
const withArrows = (s: string) => s.split(/(→\w)/).map((p, i) => (p.startsWith('→')
    ? <span key={i} className="relative inline-block">{p[1]}<span className="absolute inset-x-0 -top-[0.45em] text-center text-[0.55em] not-italic leading-none">→</span></span>
    : p))

export const GivenCell = ({ item, st, value, calc, valueY = 0 }: { item: GivenItem; st: GivenState; value: ReactNode; calc?: ReactNode; valueY?: number }) => (
    <motion.div initial={false} className="relative h-[70px] rounded-xl border-2" style={{ borderColor: item.color, backgroundColor: hexToRgba(item.color, 0.1) }}
        animate={st.box ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -14, scale: 0.7 }}
        transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
        <div data-slot={`${item.key}-sym`} className="absolute inset-x-0 top-1.5 flex h-[30px] items-center justify-center gap-1">
            {st.sym && (
                <motion.span className="flex items-baseline gap-1" initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bounce}>
                    <span className="font-serif text-3xl italic leading-none" style={{ color: item.color }}>{item.sym === 'ν' ? <Nu size="0.8em" /> : withArrows(item.sym)}</span>
                    {item.unit && <span className="text-xs font-bold leading-none text-[#8A99A3]">{item.unit}</span>}
                </motion.span>
            )}
        </div>
        {calc && <div className="absolute inset-0 flex items-center justify-center">{calc}</div>}
        <div data-slot={`${item.key}-val`} className="absolute inset-x-0 bottom-1.5 flex h-[28px] items-center justify-center">
            {st.val && (
                <motion.span className="text-2xl font-black leading-none text-[#F2F7FB]"
                    initial={{ scale: 0.3, opacity: 0, y: valueY }} animate={{ scale: 1, opacity: 1, y: valueY }} transition={bounce}>
                    {value}
                </motion.span>
            )}
        </div>
    </motion.div>
)
