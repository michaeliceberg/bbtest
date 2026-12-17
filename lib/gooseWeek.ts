// lib/gooseWeek.ts
//
// «Гусь недели»: личный рейтинг за неделю по той же формуле, что битва банд (lib/gangWeek.ts):
// урок тренажёра 1 очко, квест дня 2. Неделя — по времени БД, с понедельника.
// Наружу отдаём только позывной, гуся из гардероба, уровень и котика: ни userId (там бывает телефон),
// ни userName (бывает настоящее имя), ни фото из соцсетей. Админы в рейтинг не входят (кроме себя самих).

import 'server-only'
import { sql, inArray } from 'drizzle-orm'
import db from '@/db/drizzle'
import { userProgress } from '@/db/schema'
import { GANG_WEEK_POINTS } from '@/lib/gangWeek'
import { getOrCreateInvite } from '@/lib/invite'
import { outfitUrl } from '@/lib/wardrobe'
import { DEFAULT_BACKDROP } from '@/lib/avatar-backdrops'
import { catFatStage, catThinLevel } from '@/lib/catFood'
import { getLevelInfo } from '@/lib/xp'
import type { GooseKid, GooseWeekData } from '@/components/goose-week'

export const getGooseWeek = async (viewerId: string): Promise<GooseWeekData> => {
    const scores = (await db.execute(sql`
        WITH l AS (SELECT user_id, count(*) * ${GANG_WEEK_POINTS.lesson} AS n FROM t_lesson_progress
                WHERE training_pts > 0 AND date_done >= date_trunc('week', now()) GROUP BY user_id),
            q AS (SELECT user_id, count(*) * ${GANG_WEEK_POINTS.quest} AS n FROM quest_points
                WHERE date >= date_trunc('week', now()) GROUP BY user_id),
            a AS (SELECT user_id, sum(n)::int AS score FROM (SELECT * FROM l UNION ALL SELECT * FROM q) x GROUP BY user_id)
        SELECT a.user_id, a.score FROM a JOIN user_progress u ON u.user_id = a.user_id
        WHERE u.is_admin <> 1 OR a.user_id = ${viewerId}
        ORDER BY a.score DESC, a.user_id`)) as unknown as { user_id: string; score: number }[]

    const mine = scores.findIndex((s) => s.user_id === viewerId)
    const me = mine < 0 ? scores.length : mine // без очков встаём в конец
    // тройка и соседи зрителя
    const wanted = new Set([0, 1, 2, me - 1, me, me + 1].filter((i) => i >= 0 && i < scores.length))
    const ids = Array.from(wanted, (i) => scores[i].user_id).concat(viewerId)
    const users = await db.query.userProgress.findMany({
        where: inArray(userProgress.userId, ids),
        columns: { userId: true, nickname: true, userImageSrc: true, xp: true, catStage: true, catFat: true, catFedAt: true },
    })

    const kid = async (userId: string, place: number | null, score: number): Promise<GooseKid> => {
        const u = users.find((x) => x.userId === userId)
        const fat = catFatStage(u?.catFat ?? 0)
        const thin = catThinLevel(u?.catFedAt?.toISOString())
        return {
            place,
            points: score,
            name: u?.nickname ?? (await getOrCreateInvite(userId))?.nickname ?? 'Тайный гусь',
            level: getLevelInfo(u?.xp ?? 0).level,
            avatar: u?.userImageSrc?.startsWith('/api/avatar/') ? u.userImageSrc : outfitUrl(DEFAULT_BACKDROP, {}),
            cat: (u?.catStage ?? 0) < 2 ? null : `/hangar/life/cat-sit${fat ? `-fat${fat}` : thin ? '-thin' : ''}.webp`,
            me: userId === viewerId,
        }
    }

    const kids = await Promise.all(Array.from(wanted).sort((a, b) => a - b).map((i) => kid(scores[i].user_id, i + 1, scores[i].score)))
    if (mine < 0) kids.push(await kid(viewerId, null, 0))
    return { kids }
}
