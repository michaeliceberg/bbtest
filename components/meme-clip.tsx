'use client'

// Короткие ролики-мемы (public/meme-clips) — разбавляют разборы вместе со стикерами: у плашки «ЗАПОМНИ»,
// после удачного этапа, рядом с шуткой. Правила — в CLAUDE.md. Новый ролик: положить name.webm и кадр
// posters/name.webp (256×256), добавить строку в CLIPS с тем, куда смотрит герой.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Part } from '@/components/geometry/scene-engine'
import { cn } from '@/lib/utils'

type Face = 'left' | 'right' | 'center'   // куда смотрит герой на исходном ролике
type Mood = 'yay' | 'wow' | 'oops'

const CLIPS = {
    'bail': ['center', 'yay'],
    'bigbang': ['center', 'wow'],
    'blinking': ['left', 'wow'],
    'cillian-oppenheimer': ['center', 'yay'],
    'cillian-sitting': ['left', 'yay'],
    'clapping': ['center', 'yay'],
    'dance': ['center', 'yay'],
    'dancing-spiderman': ['center', 'yay'],
    'dicaprio-django': ['left', 'yay'],
    'dicaprio-glass': ['center', 'yay'],
    'dicaprio-whistle': ['left', 'wow'],
    'eating': ['center', 'wow'],
    'elon': ['center', 'yay'],
    'gosling-hand': ['left', 'yay'],
    'johnson': ['right', 'wow'],
    'junior-bang': ['center', 'yay'],
    'ronaldo': ['center', 'yay'],
    'saltbae': ['left', 'yay'],
    'scary-toy': ['right', 'oops'],
    'showspeed': ['left', 'wow'],
    'simpson': ['left', 'oops'],
    'sweating': ['right', 'oops'],
} as const satisfies Record<string, readonly [Face, Mood]>

export type ClipName = keyof typeof CLIPS
export const CLIP_NAMES = Object.keys(CLIPS) as ClipName[]

// «Запомни»: всё, кроме Симпсона, прячущегося в кустах
export const REMEMBER_CLIPS = CLIP_NAMES.filter((n) => n !== 'simpson')

let recent: ClipName[] = []
// Случайный ролик без недавних повторов. Вызывать только на клиенте (после монтирования).
export const pickMemeClip = (from: Mood | ClipName[] = CLIP_NAMES): ClipName => {
    const pool = Array.isArray(from) ? from : CLIP_NAMES.filter((n) => CLIPS[n][1] === from)
    const fresh = pool.filter((n) => !recent.includes(n))
    const list = fresh.length ? fresh : pool
    const name = list[Math.floor(Math.random() * list.length)]
    recent = [name, ...recent].slice(0, 8)
    return name
}

const PLAY_MS = 5000   // крутится около пяти секунд и замирает, чтобы не отвлекать; по тапу — ещё раз

// toward — где стоит то, на что должен смотреть герой (по умолчанию текст слева): смотрящих в другую сторону зеркалим.
export const MemeClip = ({ name, toward = 'left', className }: { name: ClipName; toward?: 'left' | 'right'; className?: string }) => {
    const face: Face = CLIPS[name][0]
    const flip = face !== 'center' && face !== toward
    const [failed, setFailed] = useState(false)
    const ref = useRef<HTMLVideoElement>(null)
    const started = useRef(0)
    useEffect(() => { started.current = Date.now() }, [name])
    const replay = () => { const v = ref.current; if (v) { v.currentTime = 0; v.play().catch(() => {}) } }
    const poster = `/meme-clips/posters/${name}.webp`
    return (
        <div className={cn('aspect-square shrink-0 overflow-hidden rounded-2xl border-2 border-[#3A464E]', className)} aria-hidden
            onClick={() => { started.current = Date.now(); replay() }}>
            <div className="w-full h-full" style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
                {failed
                    // старые iPhone не играют webm — показываем кадр
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={poster} alt="" draggable={false} className="w-full h-full object-cover select-none" />
                    : <video ref={ref} key={name} src={`/meme-clips/${name}.webm`} poster={poster} autoPlay muted playsInline disablePictureInPicture preload="auto"
                        className="w-full h-full object-cover pointer-events-none" onError={() => setFailed(true)}
                        onEnded={() => { if (Date.now() - started.current < PLAY_MS) replay() }} />}
            </div>
        </div>
    )
}

// Ролик отдельным шагом сцены SCENEWALK: выезжает после текста, следующий шаг ждёт.
const ClipStep = ({ name, onDone }: { name: ClipName; onDone: () => void }) => {
    useEffect(() => { const t = setTimeout(onDone, 1500); return () => clearTimeout(t) }, []) // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <motion.div initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.4 }}>
            <MemeClip name={name} className="w-32 h-32" />
        </motion.div>
    )
}
export const clipPart = (name: ClipName): Part => ({ t: 'custom', plain: true, render: (done) => <ClipStep name={name} onDone={done} /> })
