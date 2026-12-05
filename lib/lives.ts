// Жизни задачника (user_progress.hearts): за каждую ошибку минус 1, докупаются за гемы в любой момент.

export const MAX_LIVES = 100

export const LIFE_PACKS = [
    { lives: 1, price: 1 },
    { lives: 10, price: 8 },
    { lives: 50, price: 35 },
] as const
