// Тестовая страница: как показывать число уроков юнита в сайдбаре тренажёра (выбирает пользователь).
// Данные выдуманные, без входа в аккаунт.
import { ChevronRight } from 'lucide-react'
import { NavMedal, NAV_ITEM_PRESS } from '@/components/nav-sheet-ui'

const lessonsWord = (n: number) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'урок' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'урока' : 'уроков' }

type V = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
const VARIANTS: { id: V; title: string; note: string }[] = [
    { id: 'A', title: 'A. Просто «8 уроков» серым', note: 'как сейчас, но без рамки' },
    { id: 'B', title: 'B. «2/8» серым под названием', note: 'сделано из сколько, без слов' },
    { id: 'C', title: 'C. «2/8» справа, рядом с медалью', note: 'название не делится на строки' },
    { id: 'D', title: 'D. «2 из 8 уроков» + тонкая полоска', note: 'полоска под названием' },
    { id: 'E', title: 'E. Через точку в одной строке', note: '«Пропорция · 2/8»' },
    { id: 'F', title: 'F. Деления по числу уроков', note: 'у длинных юнитов — сплошная полоска' },
    { id: 'G', title: 'G. «2/8», а у нетронутых — «8 уроков»', note: 'не начато: сколько всего; начато: прогресс' },
]

const Segs = ({ done, total }: { done: number; total: number }) => total > 14
    ? (
        <span className="mt-1.5 block h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-[#0E1518]">
            <span className="block h-full rounded-full bg-[linear-gradient(90deg,#9FB0BA,#F2F7FB)]" style={{ width: `${(done / total) * 100}%` }} />
        </span>
    )
    : (
        <span className="mt-1.5 flex max-w-[140px] gap-[3px]">
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < done ? '#DCE6EC' : '#0E1518' }} />
            ))}
        </span>
    )

const Bar = ({ done, total }: { done: number; total: number }) => (
    <span className="mt-1.5 block h-1 w-full max-w-[140px] overflow-hidden rounded-full bg-[#0E1518]">
        <span className="block h-full rounded-full bg-[linear-gradient(90deg,#9FB0BA,#F2F7FB)]" style={{ width: `${(done / total) * 100}%` }} />
    </span>
)

// строка под названием (и/или справа) для данного варианта
const Under = ({ v, done, total }: { v: V; done: number; total: number }) => {
    const g = 'text-[12px] font-extrabold text-[#8596A0]'
    if (v === 'A') return <span className={`mt-0.5 block ${g}`}>{total} {lessonsWord(total)}</span>
    if (v === 'B') return <span className={`mt-0.5 block ${g}`}>{done}/{total}</span>
    if (v === 'D') return <><span className={`mt-0.5 block ${g}`}>{done} из {total} уроков</span><Bar done={done} total={total} /></>
    if (v === 'F') return <Segs done={done} total={total} />
    if (v === 'G') return <span className={`mt-0.5 block ${g}`}>{done > 0 ? `${done}/${total}` : `${total} ${lessonsWord(total)}`}</span>
    return null
}

const Name = ({ v, title, done, total, size }: { v: V; title: string; done: number; total: number; size: 'big' | 'small' }) => (
    <span className="min-w-0 flex-1">
        <span className={size === 'big' ? 'text-[17px] font-black leading-tight tracking-wide text-white' : 'text-[14px] font-extrabold leading-tight text-[#D5DEE4]'}>
            {title}
            {v === 'E' && <span className="ml-1.5 text-[12px] font-extrabold tracking-normal text-[#8596A0]">· {done}/{total}</span>}
        </span>
        <Under v={v} done={done} total={total} />
    </span>
)

const Right = ({ v, done, total, percent }: { v: V; done: number; total: number; percent: number }) => (
    <>
        {v === 'C' && <span className="flex-shrink-0 text-[12px] font-black text-[#AEBCC5]">{done}/{total}</span>}
        <NavMedal percent={percent} />
    </>
)

const Sample = ({ v }: { v: V }) => (
    <div className="flex w-[300px] flex-col gap-4 rounded-2xl bg-[#151F23] p-4">
        {/* блок с одним юнитом другого названия */}
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: 'linear-gradient(180deg, #2B3941 0%, #222E35 100%)', boxShadow: 'inset 0 0 0 2px #3A4952, 0 5px 0 #0A0F12' }}>
                <span className="flex-1 text-[17px] font-black tracking-wide text-white">Алгебра</span>
                <ChevronRight className="h-5 w-5 text-[#9FB0BA]" />
            </div>
            {([['Пропорция', 0, 2], ['Проценты', 2, 8], ['Прогрессии', 8, 8]] as const).map(([t, d, n]) => (
                <div key={t} className={`ml-2 flex items-center gap-2 rounded-2xl bg-white/[0.03] py-1 pl-3 pr-1.5 ${NAV_ITEM_PRESS}`}>
                    <Name v={v} title={t} done={d} total={n} size="small" />
                    <Right v={v} done={d} total={n} percent={Math.round((d / n) * 100)} />
                </div>
            ))}
        </div>
        {/* блок = одному юниту, длинный и короткий */}
        {([['Степени и корни', 2, 5], ['Базовая планиметрия', 7, 30]] as const).map(([t, d, n]) => (
            <div key={t} className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: 'linear-gradient(180deg, #2B3941 0%, #222E35 100%)', boxShadow: 'inset 0 0 0 2px #3A4952, 0 5px 0 #0A0F12' }}>
                <Name v={v} title={t} done={d} total={n} size="big" />
                {v === 'C' && <span className="flex-shrink-0 text-[13px] font-black text-[#AEBCC5]">{d}/{n}</span>}
                <ChevronRight className="h-5 w-5 flex-shrink-0 text-[#9FB0BA]" />
            </div>
        ))}
    </div>
)

// ── Унификация: медаль у каждого блока, даже если название блока совпадает с названием юнита ──
type Unit = { t: string; d: number; n: number }
type Block = { title: string; units: Unit[] }
const BLOCKS: Block[] = [
    { title: 'Алгебра', units: [{ t: 'Пропорция', d: 0, n: 2 }] },
    { title: 'Степени и корни', units: [{ t: 'Степени и корни', d: 2, n: 5 }] },
    { title: 'Геометрия', units: [{ t: 'Углы', d: 5, n: 6 }, { t: 'Треугольники', d: 1, n: 9 }] },
    { title: 'Базовая планиметрия', units: [{ t: 'Базовая планиметрия', d: 7, n: 30 }] },
]
const UNI: { id: 'X' | 'Y' | 'Z'; title: string; note: string }[] = [
    { id: 'X', title: 'X. Всегда вложенность', note: 'заголовок блока + строка юнита, даже если названия совпали (название дважды)' },
    { id: 'Y', title: 'Y. Медаль на каждом заголовке блока', note: 'у блока — общая медаль; строки юнитов под ним только если юнит с другим названием или их несколько' },
    { id: 'Z', title: 'Z. Медаль там, где юнит', note: 'совпали названия — карточка сама и есть юнит: медаль вместо стрелки; у блока из нескольких юнитов медали на строках' },
]
const HEAD = { background: 'linear-gradient(180deg, #2B3941 0%, #222E35 100%)', boxShadow: 'inset 0 0 0 2px #3A4952, 0 5px 0 #0A0F12' }
const pct = (d: number, n: number) => Math.round((d / n) * 100)

const UnitRow = ({ u }: { u: Unit }) => (
    <div className={`ml-2 flex items-center gap-2 rounded-2xl bg-white/[0.03] py-1 pl-3 pr-1.5 ${NAV_ITEM_PRESS}`}>
        <Name v="G" title={u.t} done={u.d} total={u.n} size="small" />
        <NavMedal percent={pct(u.d, u.n)} />
    </div>
)

const Head = ({ b, medal, chevron }: { b: Block; medal: boolean; chevron: boolean }) => {
    const d = b.units.reduce((a, u) => a + u.d, 0), n = b.units.reduce((a, u) => a + u.n, 0)
    return (
        <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={HEAD}>
            <Name v="G" title={b.title} done={d} total={n} size="big" />
            {medal && <NavMedal percent={pct(d, n)} />}
            {chevron && <ChevronRight className="h-5 w-5 flex-shrink-0 text-[#9FB0BA]" />}
        </div>
    )
}

const UniSample = ({ mode }: { mode: 'X' | 'Y' | 'Z' }) => (
    <div className="flex w-[300px] flex-col gap-4 rounded-2xl bg-[#151F23] p-4">
        {BLOCKS.map((b) => {
            const same = b.units.length === 1 && b.units[0].t === b.title
            return (
                <div key={b.title} className="flex flex-col gap-2">
                    {mode === 'X' && <><Head b={b} medal={false} chevron /> {b.units.map((u) => <UnitRow key={u.t} u={u} />)}</>}
                    {mode === 'Y' && <><Head b={b} medal chevron={false} />{!same && b.units.map((u) => <UnitRow key={u.t} u={u} />)}</>}
                    {mode === 'Z' && (same
                        ? <Head b={b} medal chevron={false} />
                        : <><Head b={b} medal={false} chevron />{b.units.map((u) => <UnitRow key={u.t} u={u} />)}</>)}
                </div>
            )
        })}
    </div>
)

export default function TestSidebarLessonsPage() {
    return (
        <div className="min-h-screen bg-[#0E1518] p-6 text-white">
            <h1 className="mb-1 text-2xl font-black">Сайдбар: число уроков юнита</h1>
            <p className="mb-6 text-sm text-[#9FB0BA]">В каждом варианте: юниты внутри блока «Алгебра» (не начат / в процессе / пройден) и два блока из одного юнита (короткий и на 30 уроков).</p>
            <div className="flex flex-wrap gap-8">
                {VARIANTS.map((v) => (
                    <div key={v.id} className="flex flex-col gap-2">
                        <div>
                            <p className="text-base font-black">{v.title}</p>
                            <p className="text-xs text-[#8596A0]">{v.note}</p>
                        </div>
                        <Sample v={v.id} />
                    </div>
                ))}
            </div>
            <h2 className="mb-1 mt-12 text-2xl font-black">Единый вид: медаль у каждого блока</h2>
            <p className="mb-6 text-sm text-[#9FB0BA]">Подпись уроков — вариант G. Блоки: «Алгебра» (юнит другого названия), «Степени и корни» и «Базовая планиметрия» (название блока = названию юнита), «Геометрия» (два юнита).</p>
            <div className="flex flex-wrap gap-8">
                {UNI.map((u) => (
                    <div key={u.id} className="flex max-w-[300px] flex-col gap-2">
                        <div>
                            <p className="text-base font-black">{u.title}</p>
                            <p className="text-xs text-[#8596A0]">{u.note}</p>
                        </div>
                        <UniSample mode={u.id} />
                    </div>
                ))}
            </div>
        </div>
    )
}
