'use client'

// Урок 506 «Расстояние до плоскости» целиком, с картой этапов, без входа в аккаунт.
import { TypeLineDist } from '@/app/t-lesson/[t_lessonId]/type-linedist'
import type { QuestionType } from '@/app/t-lesson/[t_lessonId]/page'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-3">
            <TypeLineDist isAdmin question={{} as QuestionType} onAnswer={() => {}} onComplete={() => {}} />
        </div>
    )
}
