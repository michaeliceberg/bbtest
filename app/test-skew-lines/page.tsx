'use client'

// Урок «Расстояние между скрещивающимися прямыми» целиком, с картой этапов, без входа в аккаунт.
import { TypeSceneWalk } from '@/app/t-lesson/[t_lessonId]/type-scenewalk'
import type { QuestionType } from '@/app/t-lesson/[t_lessonId]/page'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#161F23] p-3">
            <TypeSceneWalk isAdmin question={{ question: 'Расстояние между скрещивающимися прямыми' } as QuestionType} onAnswer={() => {}} onComplete={() => {}} />
        </div>
    )
}
