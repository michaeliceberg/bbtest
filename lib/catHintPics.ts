// Картинки котика в окне «Вспомнить подсказку» (components/hint-button.tsx).
// Промпты: docs/hangar/cat-hint-prompts.md. line — реплика под картинкой костюма; без неё берётся шутка из lib/catHintJokes.ts.

import type { CatFatStage } from '@/lib/catFood'

export type CatHintScene = 'ready' | 'told' | 'poor' | 'hungry' | 'used'
type Pic = { id: string; line?: string }

const SCENES: Record<CatHintScene, Pic[]> = {
    ready: [
        { id: 'radio', line: '{name}: приём! Ловлю правильные ответы' },
        { id: 'wizard', line: '{name}: следи за лапой, сейчас появится икс' },
        { id: 'scientist', line: '{name}: получилось! Кажется. Спрашивай' },
        { id: 'captain', line: '{name}: курс на сто баллов' },
        { id: 'pilot', line: '{name}: доставка формул с воздуха' },
    ],
    told: [{ id: 'burglar', line: '{name} стащил это прямо из сейфа составителей' }],
    poor: [{ id: 'dealer', line: '{name}: есть отличная тема. Недорого' }],
    hungry: [{ id: 'hungry' }],
    used: [{ id: 'used' }],
}

/** Костюмы, для которых уже есть картинки толстого котика: '<id>-fat1' (пухлый), '<id>-fat2' (шарик). */
const FAT_PICS = new Set<string>(['radio-fat1', 'wizard-fat1', 'scientist-fat1', 'pilot-fat1', 'burglar-fat1', 'dealer-fat1', 'hungry-fat1', 'used-fat1',
    'radio-fat2', 'wizard-fat2', 'scientist-fat2', 'captain-fat2', 'pilot-fat2', 'burglar-fat2', 'dealer-fat2', 'hungry-fat2', 'used-fat2'])

/** Толстому котику, у которого костюма ещё нет, показываем его обычную сидячую картинку, а не худого в костюме. */
export function catHintPic(wanted: CatHintScene, fat: CatFatStage, name: string, seed: number): { src: string; fx: string; line: string | null } {
    // обычный торговец нарисован с лишней парой лап — до новой картинки (docs/hangar/cat-hint-prompts.md) его не показываем
    const scene = wanted === 'poor' && !fat ? 'used' : wanted
    const list = SCENES[scene].map((p) => ({ ...p, fx: p.id, id: fat ? `${p.id}-fat${fat}` : p.id })).filter((p) => !fat || FAT_PICS.has(p.id))
    if (!list.length) return { src: `/hangar/life/cat-sit-fat${fat}.webp`, fx: 'sit', line: null }
    const p = list[Math.floor(seed * list.length) % list.length]
    return { src: `/hangar/life/cat-hint-${p.id}.webp`, fx: p.fx, line: p.line?.replaceAll('{name}', name) ?? null }
}
