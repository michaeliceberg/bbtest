'use client'

// «Эпичный взрыв» на верный ответ и «эмоция» на неверный. Только тестовая страница /test-boom, в уроки пока не подключено.
// Верный: на заднем плане большой взрыв (opaque mp4, затемнение, только opacity), на переднем маленький милый персонаж.
// Неверный: короткая сочувствующая реакция (малыш/котики) по центру.
// Расширение: добавить строку в BOOMS / FRONTS / WRONGS; звук — поле sound (mp3/m4a в public, через lib/sound.ts).

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { playSound } from '@/lib/sound'

export type BoomDef = { id: string; title: string; src: string; sound?: string }
export type FrontDef = { id: string; title: string; kind: 'img' | 'video'; src: string }

export const BOOMS: BoomDef[] = [
    { id: 'boom1', title: 'Огненный гриб', src: '/boom/boom1.mp4' },
    { id: 'boom2', title: 'Жёлтая вспышка', src: '/boom/boom2.mp4' },
    { id: 'boom3', title: 'Взрыв и хомяк', src: '/boom/boom3.mp4' },
    { id: 'boom4', title: 'Атомный гриб в пустыне', src: '/boom/boom4.mp4' },
    { id: 'boom5', title: 'Гигантский гриб', src: '/boom/boom5.mp4' },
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
    { id: 'miguel', title: 'Мигель (скин гуся)', kind: 'img', src: '/miguel/miguel-base.webp' },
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
    def.kind === 'video'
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

// Один экземпляр на экране: родитель меняет key при каждом запуске. onDone — когда всё отыграло.
export const EpicBoom = ({ boom, front, sound, timing = 'boomFirst', onDone }: { boom: BoomDef; front: FrontDef; sound?: string; timing?: BoomTiming; onDone: () => void }) => {
    const bg = useRef<HTMLVideoElement>(null)
    const { char, boom: bt } = T[timing]
    const total = bt + BOOM_LEN
    useEffect(() => {
        const s = sound ?? boom.sound
        const t1 = setTimeout(() => { if (s) playSound(s); bg.current?.play().catch(() => {}) }, bt * 1000)
        const t2 = setTimeout(onDone, total * 1000)
        return () => { clearTimeout(t1); clearTimeout(t2) }
    }, [boom, sound, onDone, bt, total])
    const fadeIn = Math.min(0.3, total) / total
    const tremble = timing === 'charTremble'
    return (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: total, times: [0, fadeIn, 1 - 0.6 / total, 1] }}>
            <div className="absolute inset-0 bg-black/70" />
            <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12, delay: bt }}>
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
