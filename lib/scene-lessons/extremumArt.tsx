'use client'

// Чертёж к уроку «Максимум и минимум» (lib/scene-lessons/extremum.tsx): кривая x³ с горкой и ямой.
// Ученик сначала нажимает вершину горки, потом дно ямы; в этих точках появляется горизонтальная касательная.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plot, PlotPoint, Tangent, type Curve } from '@/components/geometry/plot-kit'
import { playJustClick, playSound, WRONG_ANSWER_SOUND } from '@/lib/sound'

const CURVE: Curve = {
    f: (x) => 0.3 + 1.4 * (x ** 3 / 3 - 2.05 * x ** 2 + 3.3 * x),
    df: (x) => 1.4 * (x - 1.1) * (x - 3),
    from: 0.1, to: 4,
}
const SPOTS = [{ x: 0.5, label: 'А' }, { x: 1.1, label: 'Б' }, { x: 2.05, label: 'В' }, { x: 3, label: 'Г' }]
const ASKS = [{ text: 'Нажми на вершину горки', at: 1 }, { text: 'Теперь дно ямы', at: 3 }]

export const HillAndPit = ({ onDone }: { onDone: () => void }) => {
    const [step, setStep] = useState(0)
    const [miss, setMiss] = useState<number | null>(null)
    const pick = (i: number) => {
        if (step >= 2) return
        if (i !== ASKS[step].at) { setMiss(i); playSound(WRONG_ANSWER_SOUND); return }
        playJustClick(); setMiss(null); setStep(step + 1)
        if (step === 1) setTimeout(onDone, 1400)
    }
    const found = [step >= 1, step >= 2]
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <div className="h-7 text-center text-lg font-black text-[#F2F7FB]">
                {step < 2 ? ASKS[step].text : 'Горка и яма найдены'}
            </div>
            <Plot curve={CURVE} dim={step > 0}>
                {found[0] && <Tangent curve={CURVE} x={1.1} />}
                {found[1] && <Tangent curve={CURVE} x={3} />}
                {SPOTS.map((s, i) => (
                    <PlotPoint key={s.label} curve={CURVE} x={s.x} label={s.label} pulse={step < 2} delay={i * 0.1}
                        onClick={() => pick(i)} ring={miss === i ? '#DC605B' : (i === 1 && found[0]) || (i === 3 && found[1]) ? '#A1D151' : undefined} />
                ))}
            </Plot>
            <AnimatePresence>
                {step >= 2 && (
                    <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center text-base font-bold text-[#C385F7]">
                        Касательная там лежит ровно
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
