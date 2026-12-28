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

// Один экземпляр на экране: родитель меняет key при каждом запуске. onDone — через ~3 с.
export const EpicBoom = ({ boom, front, sound, onDone }: { boom: BoomDef; front: FrontDef; sound?: string; onDone: () => void }) => {
    const bg = useRef<HTMLVideoElement>(null)
    useEffect(() => {
        const s = sound ?? boom.sound
        if (s) playSound(s)
        bg.current?.play().catch(() => {})
        const t = setTimeout(onDone, 3300)
        return () => clearTimeout(t)
    }, [boom, sound, onDone])
    return (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 3.3, times: [0, 0.08, 0.82, 1] }}>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video ref={bg} src={boom.src} muted playsInline disablePictureInPicture preload="auto" className="absolute inset-0 w-full h-full object-cover" />
            <motion.div className="relative" initial={{ scale: 0, y: 60 }} animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 13, delay: 0.5 }}>
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.2, delay: 1.2 }}>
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
