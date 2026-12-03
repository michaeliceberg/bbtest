// lib/wardrobeAchievements.ts
//
// Какие ачивки гардероба уже заслужены — считается по вещам и надетому. Без серверного кода: сервер выдаёт по базе
// (lib/wardrobeServer.ts, lib/achievements.ts), а превью /test-wardrobe показывает всплывашки по тому же правилу.

import { SLOT_TABS, WARDROBE, wardrobeItem, type Outfit } from '@/lib/wardrobe'

const gemsOf = (id: string) => { const p = wardrobeItem(id)?.price; return typeof p === 'object' && 'gems' in p ? p.gems : 0 }
const TOP_PRICE = Math.max(...WARDROBE.map((x) => gemsOf(x.id)))
const whole = (group: string, owned: Set<string>) => WARDROBE.filter((x) => x.id.startsWith(`${group}-`)).every((x) => owned.has(x.id))

export const wardrobeAchievementKeys = ({ bought, owned, outfit, hired }: { bought: string[]; owned: string[]; outfit: Outfit; hired: boolean }): string[] => {
    const mine = new Set(owned)
    const keys: string[] = []
    if (hired) keys.push('janitor_hired')
    if (outfit.clothes?.startsWith('apron-') && outfit.extra?.startsWith('broom-')) keys.push('janitor_shift')
    if (whole('apron', mine)) keys.push('apron_all')
    if (whole('broom', mine)) keys.push('broom_all')
    if (bought.length >= 1) keys.push('shop_first')
    if (bought.length >= 5) keys.push('shop_5')
    if (bought.length >= 15) keys.push('shop_15')
    if (bought.some((id) => gemsOf(id) === TOP_PRICE)) keys.push('shop_top')
    if (bought.some((id) => id.startsWith('bg-'))) keys.push('shop_backdrop')
    if (bought.some((id) => id.startsWith('sweater-'))) keys.push('shop_deer')
    if (SLOT_TABS.every((t) => t.slot === 'bg' || outfit[t.slot])) keys.push('shop_fullset')
    return keys
}

// «Потратил почти всё»: после покупки за монеты на счету меньше этого
export const BROKE_BELOW = 10
