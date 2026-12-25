'use client'

// Где чертёж упирается в рамки: настоящий SolidFig урока 801 в колонках разной ширины, с обводкой и замерами в пикселях.
import { useEffect, useRef, useState } from 'react'
import { SolidFig, pyramid, C_FIRST } from '@/lib/scene-lessons/stereoKit'

const PYR = pyramid(4 / 6, 150)
const WIDTHS = [375, 460, 600, 800]

const Frame = ({ w }: { w: number }) => {
    const col = useRef<HTMLDivElement>(null)
    const [m, setM] = useState<{ col: number; svg: number; fig: number; h: number; vb: string } | null>(null)
    useEffect(() => {
        const t = setTimeout(() => {
            const c = col.current, svg = c?.querySelector('svg')
            if (!c || !svg) return
            const sr = svg.getBoundingClientRect(), cr = c.getBoundingClientRect()
            const g = [...svg.querySelectorAll('path,line,text')].map((e) => e.getBoundingClientRect())
            const l = Math.min(...g.map((r) => r.left)), r = Math.max(...g.map((x) => x.right))
            setM({ col: Math.round(cr.width), svg: Math.round(sr.width), fig: Math.round(r - l), h: Math.round(sr.height), vb: svg.getAttribute('viewBox') ?? '' })
        }, 1500)
        return () => clearTimeout(t)
    }, [w])
    return (
        <section className="mb-8">
            <h2 className="mb-1 text-lg font-black text-white">Экран {w} px</h2>
            <div style={{ width: w }} className="max-w-full overflow-hidden border-2 border-dashed border-[#7dd3fc] bg-[#161F23] p-0">
                <div className="px-4 py-3" style={{ outline: '2px dashed #F5A442', outlineOffset: -2 }}>
                    <div ref={col} className="flex w-full justify-center" style={{ outline: '2px solid #58A700', outlineOffset: -2 }}>
                        <div className="w-full [&_svg]:outline [&_svg]:outline-2 [&_svg]:outline-[#DC605B] [&_svg]:-outline-offset-2 flex justify-center">
                            <SolidFig solid={PYR} letters={['A', 'B', 'C', 'D', 'S', 'O']} extra={{ O: [0.5, 0.5, 0] }} segs={[{ a: 'S', b: 'A', color: C_FIRST }]} />
                        </div>
                    </div>
                </div>
            </div>
            <ul className="mt-1 text-sm text-[#9FB2BD]">
                <li><span className="text-[#7dd3fc]">Голубая рамка</span>: экран, {w} px</li>
                <li><span className="text-[#F5A442]">Оранжевая</span>: поля урока слева и справа по 16 px, остаётся {w - 32} px</li>
                <li><span className="text-[#58A700]">Зелёная</span>: колонка чертежа{m ? `, ${m.col} px` : ''}</li>
                <li><span className="text-[#DC605B]">Красная</span>: сам рисунок (svg){m ? `, ${m.svg} × ${m.h} px, внутри него поле ${m.svg - m.fig} px` : ''}</li>
                {m && <li>Сама фигура с буквами: {m.fig} px, то есть {Math.round((m.fig / m.col) * 100)}% колонки</li>}
            </ul>
        </section>
    )
}

export default function Page() {
    return (
        <main className="mx-auto max-w-[900px] bg-[#10181C] p-3">
            <h1 className="mb-2 text-2xl font-black text-white">Куда упирается чертёж</h1>
            <p className="mb-4 text-[#9FB2BD]">Настоящий чертёж урока 801 в колонках разной ширины. Рамки показывают, где кончается экран, поля урока, колонка и сам рисунок.</p>
            {WIDTHS.map((w) => <Frame key={w} w={w} />)}
        </main>
    )
}
