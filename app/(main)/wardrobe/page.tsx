// app/(main)/wardrobe/page.tsx — гардероб и магазин вещей гуся.

import { redirect } from 'next/navigation'
import { Wardrobe } from '@/components/wardrobe'
import { getUserProgress } from '@/db/queries'
import { stageOf } from '@/lib/trophies'
import { getTrophyState } from '@/lib/trophyServer'
import { parseOutfitUrl } from '@/lib/wardrobe'
import { getOwnedItems, grantCareerItems, grantItems } from '@/lib/wardrobeServer'
import { getLevelInfo } from '@/lib/xp'

const WardrobePage = async () => {
    const me = await getUserProgress()
    if (!me) redirect('/')
    let owned = await getOwnedItems(me.userId)
    // принятые в дворники до появления гардероба: надетое на них — их
    if (me.janitorHiredAt && owned.length === 0) {
        const worn = Object.values(parseOutfitUrl(me.userImageSrc)?.outfit ?? {}).filter(Boolean) as string[]
        await grantItems(me.userId, worn, 'janitor')
        owned = worn
    }
    owned = await grantCareerItems(me.userId, getLevelInfo(me.xp).level, owned)
    const { growth } = await getTrophyState(me.userId)
    const stages = Object.fromEntries(Object.entries(growth).map(([id, n]) => [id, stageOf(n)]))
    return <Wardrobe avatar={me.userImageSrc} owned={owned} points={me.points} gems={me.gems} stages={stages} />
}

export default WardrobePage
