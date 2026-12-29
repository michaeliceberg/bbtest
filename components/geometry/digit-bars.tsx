'use client'

// Многозначное число = столько черт подряд, сколько в нём цифр (вариант A со страницы /test-digit-style, выбор пользователя 2026-12-30).
// Две черты — двузначное, три — трёхзначное. Цифра садится на свою черту; пустая черта — место для цифры.

import type { ReactNode } from 'react'

export const BAR_COLOR = '#8A97A0'

// Одна клетка-разряд: цифра (или пусто) над толстой чертой.
export const BarCell = ({ children, color, barColor = BAR_COLOR, size = 40, className = '' }: { children?: ReactNode; color?: string; barColor?: string; size?: number; className?: string }) => (
    <span className={`inline-flex flex-col items-center ${className}`} style={{ width: Math.round(size * 0.9) }}>
        <span className="inline-flex items-end justify-center font-extrabold tabular-nums" style={{ height: size * 1.15, fontSize: size, lineHeight: 1, color: color ?? '#F2F7FB' }}>{children}</span>
        <span className="block rounded-full" style={{ width: '88%', height: 5, background: barColor }} />
    </span>
)

// Число из n черт; digits — строка цифр (короче n — слева пусто), без digits — пустые черты.
export const DigitBars = ({ n, digits, color, size = 40, gap = 4 }: { n: number; digits?: string; color?: string; size?: number; gap?: number }) => (
    <span className="inline-flex items-end" style={{ gap }}>
        {Array.from({ length: n }, (_, i) => {
            const ch = digits ? digits[digits.length - n + i] : undefined
            return <BarCell key={i} color={color} size={size}>{ch && ch !== '_' ? ch : null}</BarCell>
        })}
    </span>
)
