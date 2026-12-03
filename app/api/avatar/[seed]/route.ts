// SVG-аватарка по ключу: гусь-конструктор из слоёв (lib/avatar-parts.ts), пока слоёв нет — Multiavatar.
// Кэш короткий: набор деталей пополняется, и по тому же ключу гусь может переодеться.

import multiavatar from '@multiavatar/multiavatar'
import { isValidAvatarSeed } from '@/lib/avatar'
import { renderLayeredAvatar } from '@/lib/avatar-parts'

export async function GET(_req: Request, { params }: { params: { seed: string } }) {
    const seed = decodeURIComponent(params.seed)
    if (!isValidAvatarSeed(seed)) return new Response('bad seed', { status: 400 })
    const svg = renderLayeredAvatar(seed) ?? multiavatar(seed)
    return new Response(svg, {
        headers: {
            'Content-Type': 'image/svg+xml',
            'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        },
    })
}
