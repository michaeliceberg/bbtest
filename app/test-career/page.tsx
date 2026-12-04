// Тест карьеры гуся (lib/professions.ts) без аккаунта: карточка из аккаунта и карточки уровня на разных ступенях.

import { CareerCard } from '@/components/career-card'
import { LevelCard } from '@/components/level-card'
import { xpToPassLevel } from '@/lib/xp'

const xpFor = (level: number) => Array.from({ length: level - 1 }, (_, i) => xpToPassLevel(i + 1)).reduce((a, b) => a + b, 40)

export default function TestCareerPage() {
    return (
        <div className="mx-auto flex min-h-screen max-w-[600px] flex-col gap-4 bg-[#131D22] p-4">
            <CareerCard level={3} />
            <div className="grid grid-cols-2 gap-2">
                <LevelCard xp={xpFor(27)} lvlLottieCount={5} variant="half" />
                <LevelCard xp={xpFor(4)} lvlLottieCount={5} variant="half" />
            </div>
            <LevelCard xp={xpFor(27)} lvlLottieCount={5} />
            <CareerCard level={27} />
            <CareerCard level={32} />
        </div>
    )
}
