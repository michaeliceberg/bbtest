import type { Scene } from '@/components/geometry/scene-engine'

// Задание тренировки: варианты — строки (можно с $...$ для KaTeX), answer — точно одна из них.
// level — «Сложность» (по умолчанию — по месту в серии).
// figure — рисунок задания (сложность тогда ставится крупно справа от него); noHint — без лампочки подсказки.
// hideTag — не показывать плашку темы (tag) над заданием.
// wide — широкий рисунок (график): встаёт на всю ширину под вопросом, а сложность — справа от вопроса.
// allCorrect — «десерт» в конце урока: любой вариант верный (answer — для порядка, на экране выбранный).
export type SceneTrial = { tag: string; text: string; options: string[]; answer: string; hint: string; allCorrect?: boolean; level?: 1 | 2 | 3; figure?: React.ReactNode; noHint?: boolean; hideTag?: boolean; wide?: boolean }
export type SceneLesson = {
    question: string        // t_challenges.question (по нему выбирается урок)
    mascot: string          // текст в облачке маскота
    scenes: Scene[]
    trials: SceneTrial[]
    last: string            // подпись кнопки после последнего задания
    dush?: boolean          // «Душная теория»: за прохождение выдаётся ачивка «Задушил»
    plainMath?: boolean     // простые формулы шрифтом урока, без KaTeX и без плашек «🎮 …»
}
