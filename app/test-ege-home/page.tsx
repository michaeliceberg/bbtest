'use client'
// Проверка настоящей стартовой страницы задачника (components/ege-home.tsx) на выдуманных данных, без входа.
import { useState } from 'react'
import { EgeHome, type CatMood, type HomeItem } from '@/components/ege-home'
import { slotOfTask } from '@/lib/egeNumbers'

const NAMES = ['Планиметрия', 'Векторы', 'Стереометрия', 'Вероятность', 'Сложная вероятность', 'Простейшие уравнения', 'Вычисления и преобразования', 'Производная и первообразная', 'Прикладные задачи', 'Текстовые задачи', 'Графики функций', 'Наибольшее и наименьшее значение', 'Уравнения', 'Стереометрия', 'Неравенства', 'Финансовая математика', 'Планиметрия', 'Задача с параметром', 'Числа и их свойства']
const items: HomeItem[] = NAMES.map((t, i) => {
    const n = i + 1
    return { num: slotOfTask(n), title: `${n}. ${t}`, state: n === 2 || n === 8 ? 'fixed' : 'broken', locked: n === 15,
        tasks: n === 18 ? { solved: 0, target: 0, full: 0 } : { solved: n === 2 ? 25 : (n * 7) % 20, target: 5, full: 25 },
        trainers: n === 16 ? [] : [{ title: t, percent: n === 2 ? 100 : 30, doneLessons: n === 2 ? 12 : (n * 5) % 12, totalLessons: 12 }] }
})
const GROUPS = [
    { title: 'Алгебра', topics: [{ id: 1, title: 'Степени и корни', percent: 100, doneLessons: 12, totalLessons: 12 }, { id: 2, title: 'Логарифмы', percent: 60, doneLessons: 8, totalLessons: 14 }, { id: 3, title: 'Теорема Виета', percent: 0, doneLessons: 0, totalLessons: 6 }] },
    { title: 'Функции', topics: [{ id: 4, title: 'Парабола', percent: 20, doneLessons: 2, totalLessons: 10 }, { id: 5, title: 'Производная', percent: 45, doneLessons: 7, totalLessons: 16 }] },
]
export default function Page() {
    const [mood, setMood] = useState<CatMood>('hungry')
    return (
        <div className="min-h-screen bg-[#161F23] px-4 py-5 text-white">
            <div className="mx-auto max-w-md">
                <div className="mb-3 flex flex-wrap gap-1.5">{(['hungry', 'raid', 'meow', 'happy', 'none'] as CatMood[]).map((m) => <button key={m} onClick={() => setMood(m)} className="rounded-lg bg-[#26333B] px-2.5 py-1 text-sm font-bold" style={mood === m ? { background: '#53ADEF', color: '#0F171B' } : undefined}>{m}</button>)}</div>
                <EgeHome items={items} mood={mood} cont={{ href: '/test-ege-home', label: 'Продолжить: №19', sub: 'Числа и их свойства' }} topicGroups={GROUPS} />
            </div>
        </div>
    )
}
