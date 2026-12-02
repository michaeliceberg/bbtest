'use client'

// Урок 505 «Угол прямой и плоскости» целиком, с картой этапов, без входа в аккаунт.
import { TypeLineAngle } from '@/app/t-lesson/[t_lessonId]/type-lineangle'
import type { QuestionType } from '@/app/t-lesson/[t_lessonId]/page'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-3">
            <TypeLineAngle isAdmin question={{} as QuestionType} onAnswer={() => {}} onComplete={() => {}} />
        </div>
    )
}
