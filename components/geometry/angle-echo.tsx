'use client'

// «Эхо угла» — единый баунс угла (выбор пользователя 2026-12-26, страница /test-angle-bounce, вариант A «Эхо вперёд»).
// Закрашенный сектор растёт от вершины только в сторону дуги: больше, меньше, чуть больше, на место. Вниз и назад не раздувается.
// Только transform и opacity. Использовать везде, где угол «зовёт взгляд»: спросили про угол, сравниваем углы, угол только что появился.
import { motion } from 'framer-motion'

export const ECHO_SCALE = [1, 1.5, 0.92, 1.18, 1]
export const ECHO_SECONDS = 0.95

type Props = {
    d: string                       // путь сектора (вершина — одна из точек пути)
    ox: number                      // вершина угла в координатах SVG
    oy: number
    color: string
    fillOpacity?: number
    strokeWidth?: number
    delay?: number
    loop?: boolean                  // крутить по кругу с паузой, пока угол в центре внимания
    pause?: number                  // пауза между повторами, с
}

export const EchoSector = ({ d, ox, oy, color, fillOpacity = 0.35, strokeWidth = 3, delay = 0, loop = false, pause = 0.9 }: Props) => (
    <motion.path
        d={d} fill={color} fillOpacity={fillOpacity} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round"
        style={{ transformBox: 'view-box', transformOrigin: `${ox}px ${oy}px` }}
        initial={{ scale: 1 }} animate={{ scale: ECHO_SCALE }}
        transition={{ duration: ECHO_SECONDS, ease: 'easeOut', delay, ...(loop ? { repeat: Infinity, repeatDelay: pause } : {}) }} />
)
