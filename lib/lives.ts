// Жизни задачника (user_progress.hearts): за каждую ошибку минус 1, докупаются за гемы в любой момент.
// При нуле новые задачи не принимаются; утром (по Москве) у кого меньше DAILY_LIVES — становится DAILY_LIVES (lib/livesRefill.ts).

export const MAX_LIVES = 100
export const DAILY_LIVES = 50

export const LIFE_PACKS = [
    { lives: 1, price: 1 },
    { lives: 10, price: 8 },
    { lives: 50, price: 35 },
] as const
