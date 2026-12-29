'use client'

// «Эпичный взрыв» на верный ответ и «эмоция» на неверный. Только тестовая страница /test-boom, в уроки пока не подключено.
// Верный: на заднем плане большой взрыв (opaque mp4, затемнение, только opacity), на переднем маленький милый персонаж.
// Неверный: короткая сочувствующая реакция (малыш/котики) по центру.
// Расширение: добавить строку в BOOMS / FRONTS / WRONGS; звук — поле sound (mp3/m4a в public, через lib/sound.ts).

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { playSound, preloadSound } from '@/lib/sound'

// hit — секунда ролика, на которой вспышка/удар (найдена по скачку яркости кадров)
export type BoomDef = { id: string; title: string; src: string; hit: number }
// peak — секунда звука, на которой пик громкости (после обрезки тишины в начале)
export type SoundDef = { id: string; title: string; src: string; peak: number }
export const SOUNDS: SoundDef[] = [
    { id: 's1', title: 'Звук 1', src: '/boom/explosion-1.m4a', peak: 0.16 },
    { id: 's2', title: 'Звук 2', src: '/boom/explosion-2.m4a', peak: 0.03 },
    { id: 's3', title: 'Звук 3', src: '/boom/explosion-3.m4a', peak: 0.2 },
]
// crop: 'head' — увеличенная голова гуся, нижняя часть (ножки, свитер) обрезана
export type FrontDef = { id: string; title: string; kind: 'img' | 'video'; src: string; crop?: 'head' }

export const BOOMS: BoomDef[] = [
    { id: 'boom1', title: 'Огненный гриб', src: '/boom/boom1.mp4', hit: 0.4 },
    { id: 'boom2', title: 'Жёлтая вспышка', src: '/boom/boom2.mp4', hit: 0.7 },
    { id: 'boom3', title: 'Взрыв и хомяк', src: '/boom/boom3.mp4', hit: 0.25 },
    { id: 'boom4', title: 'Атомный гриб в пустыне', src: '/boom/boom4.mp4', hit: 0.3 },
    { id: 'boom5', title: 'Гигантский гриб', src: '/boom/boom5.mp4', hit: 0 },
]
export const FRONTS: FrontDef[] = [
    { id: 'jerry', title: 'Джерри', kind: 'img', src: '/boom/front1.webp' },
    { id: 'hamster', title: 'Хомячок', kind: 'img', src: '/boom/front2.webp' },
    { id: 'skate', title: 'Хомяк на скейте', kind: 'img', src: '/boom/front3.webp' },
    { id: 'bow', title: 'Хомяк с бантом', kind: 'img', src: '/boom/front4.webp' },
    { id: 'cat-pray', title: 'Котик молится', kind: 'img', src: '/boom/front5.webp' },
    { id: 'cat-white', title: 'Белый котик', kind: 'img', src: '/boom/front6.webp' },
    { id: 'raccoon', title: 'Енот', kind: 'video', src: '/boom/front-raccoon.mp4' },
    { id: 'baby', title: 'Малыш улыбается', kind: 'video', src: '/boom/front-smile.mp4' },
    { id: 'goose', title: 'Гусь (образ ученика)', kind: 'img', src: '/api/avatar/o-3', crop: 'head' },
]
export const WRONGS: FrontDef[] = [
    { id: 'baby', title: 'Малыш хмурится', kind: 'video', src: '/boom/wrong-baby.mp4' },
    { id: 'facepalm', title: 'Фейспалм', kind: 'video', src: '/boom/wrong-facepalm.mp4' },
    { id: 'bored', title: 'Малышка подпёрла голову', kind: 'video', src: '/boom/wrong-bored.mp4' },
    { id: 'cats', title: 'Котики разбираются', kind: 'video', src: '/boom/wrong-cats.mp4' },
    { id: 'sad', title: 'Грустные глазки', kind: 'video', src: '/boom/wrong-sad.mp4' },
    { id: 'still1', title: 'Малыш в адидасе', kind: 'img', src: '/boom/wrong-3.webp' },
    { id: 'still2', title: 'Рука на лбу', kind: 'img', src: '/boom/wrong-4.webp' },
    { id: 'still3', title: 'Чёрно-белая', kind: 'img', src: '/boom/wrong-6.webp' },
]

const Media = ({ def, className }: { def: FrontDef; className?: string }) =>
    def.crop === 'head'
        // eslint-disable-next-line @next/next/no-img-element
        ? <div className="w-44 h-44 overflow-hidden rounded-3xl border-4 border-white/80 shadow-[0_6px_14px_rgba(0,0,0,0.5)]"><img src={def.src} alt="" draggable={false} className="w-full h-full object-cover" style={{ transform: 'scale(1.9)', transformOrigin: '48% 27%' }} /></div>
        : def.kind === 'video'
        // eslint-disable-next-line jsx-a11y/media-has-caption
        ? <video src={def.src} autoPlay muted loop playsInline disablePictureInPicture className={className} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img src={def.src} alt="" draggable={false} className={className} />

export type BoomTiming = 'boomFirst' | 'together' | 'charFirst' | 'charTremble'
export const TIMINGS: { id: BoomTiming; title: string }[] = [
    { id: 'boomFirst', title: 'Сначала взрыв' },
    { id: 'together', title: 'Вместе' },
    { id: 'charFirst', title: 'Сначала персонаж' },
    { id: 'charTremble', title: 'Персонаж дрожит, потом взрыв' },
]
// секунды: когда вылетает персонаж, когда начинается взрыв
const T: Record<BoomTiming, { char: number; boom: number }> = {
    boomFirst: { char: 0.5, boom: 0 },
    together: { char: 0, boom: 0 },
    charFirst: { char: 0, boom: 1.1 },
    charTremble: { char: 0, boom: 2.2 },
}
const BOOM_LEN = 3.3

export const preloadBoomSounds = () => SOUNDS.forEach((x) => preloadSound(x.src))

// Один экземпляр на экране: родитель меняет key при каждом запуске. onDone — когда всё отыграло.
// Ручная поправка (выбор пользователя 2026-12-30): звук на 200 мс раньше расчётного
export const SOUND_SHIFT_MS = -200
export const EpicBoom = ({ boom, front, sound, shiftMs = SOUND_SHIFT_MS, timing = 'boomFirst', onDone }: { boom: BoomDef; front: FrontDef; sound?: SoundDef | null; shiftMs?: number; timing?: BoomTiming; onDone: () => void }) => {
    const bg = useRef<HTMLVideoElement>(null)
    const { char, boom: bt } = T[timing]
    // Звук должен достичь пика ровно в момент удара в ролике: задержка звука = удар - пик (+ ручной сдвиг).
    // Если она отрицательная, звук идёт сразу, а ролик ждёт.
    const d = sound ? boom.hit - sound.peak + shiftMs / 1000 : 0
    const videoAt = bt + Math.max(0, -d)
    const soundAt = bt + Math.max(0, d)
    const total = videoAt + BOOM_LEN
    useEffect(() => {
        const t0 = setTimeout(() => { bg.current?.play().catch(() => {}) }, videoAt * 1000)
        const t1 = sound ? setTimeout(() => playSound(sound.src), soundAt * 1000) : undefined
        const t2 = setTimeout(onDone, total * 1000)
        return () => { clearTimeout(t0); if (t1) clearTimeout(t1); clearTimeout(t2) }
    }, [sound, onDone, videoAt, soundAt, total])
    const fadeIn = Math.min(0.3, total) / total
    const tremble = timing === 'charTremble'
    return (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: total, times: [0, fadeIn, 1 - 0.6 / total, 1] }}>
            <div className="absolute inset-0 bg-black/70" />
            <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12, delay: videoAt }}>
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video ref={bg} src={boom.src} muted playsInline disablePictureInPicture preload="auto" className="w-full h-full object-cover" />
            </motion.div>
            <motion.div className="relative" initial={{ scale: 0, y: 60 }} animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 13, delay: char }}>
                <motion.div animate={tremble ? { x: [0, -5, 5, -6, 6, -4, 4, 0], y: 0, scale: [1, 1.05, 1] } : { y: [0, -8, 0] }}
                    transition={tremble ? { duration: 0.35, repeat: Infinity, delay: 0.9 } : { repeat: Infinity, duration: 1.2, delay: 1.2 }}>
                    <Media def={front} className="w-36 h-36 object-contain rounded-2xl drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]" />
                </motion.div>
            </motion.div>
        </motion.div>
    )
}

// Неверный ответ: сочувствующий кадр снизу, не закрывает экран.
export const WrongEmotion = ({ def, sound, onDone }: { def: FrontDef; sound?: string; onDone: () => void }) => {
    useEffect(() => {
        if (sound) playSound(sound)
        const t = setTimeout(onDone, 3000)
        return () => clearTimeout(t)
    }, [sound, onDone])
    return (
        <motion.div className="fixed inset-x-0 bottom-24 z-50 flex justify-center pointer-events-none"
            initial={{ opacity: 0, y: 80 }} animate={{ opacity: [0, 1, 1, 0], y: [80, 0, 0, 40] }} transition={{ duration: 3, times: [0, 0.15, 0.85, 1] }}>
            <Media def={def} className="w-44 h-44 object-cover rounded-3xl border-4 border-[#3A464E]" />
        </motion.div>
    )
}

// ---- Боевое подключение ----
// Слой стоит рядом с AnswerMemeLayer. Эффект запускает maybeEpicBoom() (редкий случай на верный ответ)
// или showEpicBoom() (финал длинной цепочки). Одновременно только один.
const EVENT = 'epic-boom'
export const EPIC_BOOM_CHANCE = 0.04
let busy = false
let myAvatar: string | null | undefined
const loadAvatar = async () => {
    if (myAvatar !== undefined) return myAvatar
    try { myAvatar = await (await import('@/actions/my-avatar')).getMyAvatarSrc() } catch { myAvatar = null }
    return myAvatar
}
export const showEpicBoom = () => { if (typeof window !== 'undefined' && !busy) window.dispatchEvent(new CustomEvent(EVENT)) }
export const maybeEpicBoom = (chance = EPIC_BOOM_CHANCE): boolean => {
    if (typeof window === 'undefined' || busy || Math.random() >= chance) return false
    showEpicBoom()
    return true
}
const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
type Run = { n: number; boom: BoomDef; front: FrontDef; sound: SoundDef }

export const EpicBoomLayer = () => {
    const [run, setRun] = useState<Run | null>(null)
    useEffect(() => {
        let n = 0
        const on = async () => {
            if (busy) return
            busy = true
            const pool = FRONTS.filter((f) => f.id !== 'goose')
            const av = await loadAvatar()
            // гусь ученика — один из персонажей в общем «рандоме»
            const front = av && Math.random() < 1 / (pool.length + 1) ? { ...FRONTS.find((f) => f.id === 'goose')!, src: av } : pickOne(pool)
            preloadBoomSounds()
            setRun({ n: ++n, boom: pickOne(BOOMS), front, sound: pickOne(SOUNDS) })
        }
        window.addEventListener(EVENT, on)
        return () => window.removeEventListener(EVENT, on)
    }, [])
    const done = useCallback(() => { busy = false; setRun(null) }, [])
    return run ? <EpicBoom key={run.n} boom={run.boom} front={run.front} sound={run.sound} onDone={done} /> : null
}
