// app/(main)/trophies/page.tsx — полка трофеев гуся: урожай, рост и кейсы за собранные пятёрки.

import { redirect } from 'next/navigation'
import { TrophyRoom } from '@/components/trophy-room'
import { getUserProgress } from '@/db/queries'
import { getTrophyState } from '@/lib/trophyServer'
import { getOwnedItems, grantCareerItems } from '@/lib/wardrobeServer'
import { getLevelInfo } from '@/lib/xp'

const TrophiesPage = async () => {
    const me = await getUserProgress()
    if (!me) redirect('/')
    await grantCareerItems(me.userId, getLevelInfo(me.xp).level, await getOwnedItems(me.userId))
    return <TrophyRoom avatar={me.userImageSrc} state={await getTrophyState(me.userId)} />
}

export default TrophiesPage
