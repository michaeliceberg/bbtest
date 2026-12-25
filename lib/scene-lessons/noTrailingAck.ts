import type { SceneLesson } from './types'
import { deck, type DeckCond, type DStep, type FSpec } from './planKit'

// Правило «две кнопки подряд запрещены»: если сцена кончается кнопкой-подтверждением (`ack`), а внизу и так стоит кнопка сцены (`next`),
// последний `ack` убираем: остаётся одна кнопка-тезис. Касается и колод планиметрии (последний шаг `ack` в `deck`).
type DeckPart = { t: string; __deck?: { spec: FSpec; steps: DStep[]; max?: number; cond?: DeckCond } }
export const noTrailingAck = (l: SceneLesson): SceneLesson => ({
    ...l,
    scenes: l.scenes.map((sc) => {
        if (!sc.next || !sc.parts.length) return sc
        const parts = [...sc.parts]
        const last = parts[parts.length - 1] as unknown as DeckPart
        if (last.t === 'ack') { parts.pop(); return { ...sc, parts } }
        const d = last.__deck
        if (d && d.steps.length && d.steps[d.steps.length - 1].k === 'ack') {
            parts[parts.length - 1] = deck(d.spec, d.steps.slice(0, -1), d.max, d.cond) as unknown as (typeof parts)[number]
            return { ...sc, parts }
        }
        return sc
    }),
})
