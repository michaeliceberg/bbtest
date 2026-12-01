'use client'

// «Глазами ученика без подписки»: настоящий сайдбар + карта тренажёра, но данные выдуманные и ничего не сохраняется.
// Кнопка «Выполнено» у урока = ученик прошёл урок. Видно: какие уроки закрыты замком PRO (бесплатен первый урок темы),
// как открывается следующий урок, и когда после 3 пройденных уроков открывается Задачник (плюс праздничный экран).
// Переключатели: PRO куплен / админ. Правила — lib/pro.ts (isTLessonFree) и lib/learn-unlock.ts (3 любых урока).
import { useMemo, useState } from 'react'
import { SessionProvider } from 'next-auth/react'
import { Sidebar } from '@/components/sidebar'
import { StagePath, type SkillTopic } from '@/components/trainer-grade-tree'
import { LearnUnlockCelebration } from '@/components/learn-unlock-celebration'
import { GGEGE_PALETTE } from '@/src/constants/lessonButtonColors'

const LEARN_UNLOCK_LESSONS = 3
const TOPICS = [
    { id: 1, title: 'Логарифмы', lessons: ['Что такое логарифм?', 'Сумма логарифмов', 'Разность логарифмов', 'Степень в логарифме'] },
    { id: 2, title: 'Производная', lessons: ['Что такое производная?', 'Производная степени', 'Касательная', 'Экстремумы'] },
    { id: 3, title: 'Вероятность', lessons: ['Классическая вероятность', 'Сумма событий', 'Произведение событий'] },
]
const COURSES = [{ id: 11, title: 'ЕГЭ Математика', imageSrc: '/mascot.svg', isActive: true }]

export default function TestStudentView() {
    const [done, setDone] = useState<number[]>([])
    const [pro, setPro] = useState(false)
    const [admin, setAdmin] = useState(false)
    const [run, setRun] = useState(0)
    const unlocked = admin || done.length >= LEARN_UNLOCK_LESSONS
    const mark = (id: number) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))
    const reset = () => { setDone([]); setRun((n) => n + 1); try { localStorage.removeItem('learnUnlockSeen'); localStorage.removeItem('learnUnlockSeen:math') } catch {} }

    const topics = useMemo<SkillTopic[]>(() => TOPICS.map((t) => ({
        id: t.id, title: t.title, percentage: 0,
        stages: t.lessons.map((title, i) => {
            const id = t.id * 100 + i
            return { id, title, percentage: done.includes(id) ? 100 : 0, isStepByStep: i % 2 === 0, proLocked: !pro && !admin && i > 0 } as SkillTopic['stages'][number]
        }),
    })), [done, pro, admin])

    return (
        <SessionProvider session={null}>
            <div className="min-h-screen bg-[#131D22] text-white">
                <div className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b-2 border-[#2A363D] bg-[#161F23] px-4 py-2 text-sm font-bold">
                    <span>Пройдено уроков: <span className="tabular-nums">{done.length}</span>/{LEARN_UNLOCK_LESSONS}</span>
                    <span className="text-[#9AA7B0]">· Задачник: {unlocked ? 'открыт' : 'закрыт'}</span>
                    {[['PRO куплен', pro, setPro], ['Админ', admin, setAdmin]].map(([label, v, set]) => (
                        <button key={label as string} onClick={() => (set as (x: boolean) => void)(!(v as boolean))} className="rounded-lg border-2 px-3 py-1"
                            style={{ borderColor: v ? '#53ADEF' : '#3A464E' }}>{label as string}: {v ? 'да' : 'нет'}</button>
                    ))}
                    <button onClick={reset} className="rounded-lg border-2 border-[#3A464E] px-3 py-1">Сбросить</button>
                </div>
                <div className="flex">
                    <div className="hidden lg:flex h-[calc(100vh-49px)] w-[256px] shrink-0 sticky top-[49px]">
                        <Sidebar className="relative flex h-full w-full" courses={COURSES} activeCourseId={11} userName="Ученик" learnLocked={!unlocked} learnLeft={Math.max(0, LEARN_UNLOCK_LESSONS - done.length)} learnSubject="math" isAdmin={admin} isPro={pro} />
                    </div>
                    <div className="mx-auto w-full max-w-[480px] p-4 flex flex-col gap-8">
                        <p className="text-xs font-bold text-[#7E8F99]">Сайдбар виден на экране шире 1024px. «Выполнено» — как будто урок пройден (повторное нажатие отменяет).</p>
                        {topics.map((t) => (
                            <div key={`${t.id}-${run}`}>
                                <h2 className="mb-2 text-xl font-black">{t.title}</h2>
                                <StagePath topic={t} accent={GGEGE_PALETTE.blue} cozy={false} isAdmin={admin}
                                    frontierIdx={t.stages.findIndex((s) => s.percentage < 100)} stepNums={t.stages.map(() => null)}
                                    doneGradient="" doneBorder="" doneGlow="" pet={null} />
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {t.stages.map((s) => (
                                        <button key={s.id} onClick={() => mark(s.id)} className="rounded-lg border-2 px-2.5 py-1 text-xs font-black"
                                            style={{ borderColor: s.percentage >= 100 ? '#A1D151' : '#3A464E', color: s.percentage >= 100 ? '#A1D151' : '#C9D3D9' }}>
                                            {s.percentage >= 100 ? '✓ ' : ''}Выполнено: {s.title}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {unlocked && !admin && <LearnUnlockCelebration key={`c-${run}`} subject="math" />}
            </div>
        </SessionProvider>
    )
}
