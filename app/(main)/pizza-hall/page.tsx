import { redirect } from 'next/navigation'
import { PizzaHall } from '@/components/pizza-hall'
import { getUserProgress } from '@/db/queries'
import { MAX_PIZZA_SLICES } from '@/lib/caseRewards'
import { getLegends, getMyLegend } from '@/lib/pizzaLegends'
import { auth } from '@/lib/server-auth'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Зал славы пиццы' }

export default async function PizzaHallPage() {
    const userId = (await auth())?.user?.id
    const progress = userId ? await getUserProgress() : null
    if (!userId || !progress) redirect('/')

    const mine = await getMyLegend(userId, progress.dodoPromoCode)
    // в браузер не отдаём userId и чужие коды
    const cards = (await getLegends()).map(({ id, number, name, avatar, wonAt, photoStatus, photoVersion, userId: owner }) =>
        ({ id, number, name, avatar, wonAt, photoStatus, photoVersion, mine: owner === userId }))

    return (
        <PizzaHall cards={cards} slices={progress.pizzaSlices} max={MAX_PIZZA_SLICES}
            my={mine && progress.dodoPromoCode ? { code: progress.dodoPromoCode, validUntil: mine.validUntil } : null} />
    )
}
