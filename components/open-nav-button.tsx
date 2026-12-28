'use client'

import type { CSSProperties, ReactNode } from 'react'
import { useTrainerNavStore } from '@/store/use-trainer-nav-store'

/** Баннер юнита на /learn: нажатие открывает меню разделов слева (то же, что на карте тренажёра). Меню регистрирует LearnUnitNav. */
export function OpenNavButton({ children, className, style, ...rest }: { children: ReactNode; className?: string; style?: CSSProperties; [k: `data-${string}`]: string | undefined }) {
    const open = useTrainerNavStore((s) => s.open)
    return (
        <div role="button" tabIndex={0} aria-label="Открыть меню разделов" className={`cursor-pointer ${className ?? ''}`} style={style} {...rest}
            onClick={() => open?.()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open?.() } }}>
            {children}
        </div>
    )
}
