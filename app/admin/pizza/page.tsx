// Выдача сертификатов и проверка фото легенд пиццы. Доступ — только админам (app/admin/layout.tsx).
import { sql } from 'drizzle-orm'
import { issuePizzaCertificate, moderatePizzaPhoto } from '@/actions/pizza-legend'
import db from '@/db/drizzle'
import { MAX_PIZZA_SLICES } from '@/lib/caseRewards'
import { getLegends } from '@/lib/pizzaLegends'

export const dynamic = 'force-dynamic'

const STATUS = { none: 'фото нет', pending: 'ждёт проверки', approved: 'в зале славы', rejected: 'отклонено' }

const RESULT: Record<string, string> = {
    ok: 'Готово: код записан, 8 кусочков списаны.',
    not_enough: 'Не выдано: у ученика меньше 8 кусочков.',
    code_used: 'Не выдано: этот код уже кому-то записан.',
    bad_input: 'Не выдано: проверьте код (не заглушка DODO-) и дату.',
}

const INPUT = 'w-full rounded-lg border border-[#3A464E] bg-[#161F23] px-3 py-2 text-white'

export default async function AdminPizzaPage({ searchParams }: { searchParams: { result?: string } }) {
    const legends = await getLegends()
    const ready = (await db.execute(sql`
        SELECT user_id, user_name, pizza_slices, dodo_promo_code FROM user_progress
        WHERE pizza_slices >= ${MAX_PIZZA_SLICES} ORDER BY pizza_slices DESC`)) as unknown as
        { user_id: string; user_name: string; pizza_slices: number; dodo_promo_code: string | null }[]
    const message = searchParams.result ? RESULT[searchParams.result] : null
    return (
        <div className="mx-auto flex max-w-md flex-col gap-4 text-white">
            <h2 className="text-xl font-black">Выдать сертификат</h2>
            {message && <p role="status" className="rounded-lg bg-[#232F34] p-3 font-bold">{message}</p>}
            {ready.length === 0 && <p className="text-[#9AA7B0]">Никто пока не собрал 8 кусочков.</p>}
            {ready.map((u) => (
                <form key={u.user_id} action={issuePizzaCertificate} className="flex flex-col gap-2 rounded-xl border border-[#3A464E] p-3">
                    <p className="font-bold">{u.user_name}: кусочков {u.pizza_slices}</p>
                    {u.dodo_promo_code && <p className="text-sm text-[#9AA7B0]">Последний код: {u.dodo_promo_code}</p>}
                    <input type="hidden" name="userId" value={u.user_id} />
                    <input name="code" required maxLength={100} autoComplete="off" placeholder="Код сертификата" className={INPUT} />
                    <label className="text-sm text-[#9AA7B0]">Действует до
                        <input type="date" name="validUntil" className={INPUT} />
                    </label>
                    <button className="rounded-lg bg-[#78C93C] py-2 font-black text-[#10181C]">Выдать и списать 8 кусочков</button>
                </form>
            ))}
            <h2 className="text-xl font-black">Легенды пиццы</h2>
            {legends.length === 0 && <p className="text-[#9AA7B0]">Пока никого.</p>}
            {legends.map((l) => (
                <div key={l.id} className="rounded-xl border border-[#3A464E] p-3">
                    <p className="font-bold">№{l.number} {l.name}: {STATUS[l.photoStatus]}</p>
                    {(l.photoStatus === 'pending' || l.photoStatus === 'approved') && (
                        <form action={moderatePizzaPhoto} className="mt-2 flex flex-col gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/api/pizza-photo/${l.id}?v=${l.photoVersion}`} alt="" className="w-full rounded-lg" />
                            <input type="hidden" name="id" value={l.id} />
                            {l.photoStatus === 'pending' && <button name="verdict" value="approve" className="rounded-lg bg-[#78C93C] py-2 font-black text-[#10181C]">Опубликовать</button>}
                            <button name="verdict" value="reject" className="rounded-lg bg-[#2E3C43] py-2 font-bold">Удалить фото</button>
                        </form>
                    )}
                </div>
            ))}
        </div>
    )
}
