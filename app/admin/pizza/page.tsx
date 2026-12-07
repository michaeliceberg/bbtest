// Проверка фото легенд пиццы. Доступ — только админам (app/admin/layout.tsx).
import { moderatePizzaPhoto } from '@/actions/pizza-legend'
import { getLegends } from '@/lib/pizzaLegends'

export const dynamic = 'force-dynamic'

const STATUS = { none: 'фото нет', pending: 'ждёт проверки', approved: 'в зале славы', rejected: 'отклонено' }

export default async function AdminPizzaPage() {
    const legends = await getLegends()
    return (
        <div className="mx-auto flex max-w-md flex-col gap-4 text-white">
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
