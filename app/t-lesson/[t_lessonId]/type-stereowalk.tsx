// app/t-lesson/[t_lessonId]/type-stereowalk.tsx
//
// Тип STEREOWALK — стереометрия после ТТП. Режим — по тексту вопроса:
//   «Расстояние от точки до плоскости…» → type-linedist.tsx;
//   «Угол между прямой и плоскостью…»  → type-lineangle.tsx.
// Оба урока переделаны в стиле ТТП 2026-12-03.

'use client'

import type { QuestionType } from './page'
import { TypeLineAngle } from './type-lineangle'
import { TypeLineDist } from './type-linedist'

type Props = {
    question: QuestionType
    onAnswer: (answer: string) => void
    onComplete: (isCorrect: boolean) => void
    isAdmin?: boolean
}

export const TypeStereoWalk = (props: Props) =>
    props.question.question.startsWith('Расстояние') ? <TypeLineDist {...props} /> : <TypeLineAngle {...props} />
