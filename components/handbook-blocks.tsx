// Блоки справочника (lib/egeHandbook.ts): правила, напоминалки, лайфхаки. Общий вид для /reference и подсказки в уроке.

'use client'

import Latex from 'react-latex-next'
import 'katex/dist/katex.min.css'
import { BookOpen, Pin, Zap } from 'lucide-react'
import type { HandbookBlock } from '@/lib/egeHandbook'

const SECTIONS = [
    { key: 'rules', title: 'Правила', color: '#53ADEF', Icon: BookOpen },
    { key: 'remember', title: 'Не забудь', color: '#F09B38', Icon: Pin },
    { key: 'hacks', title: 'Лайфхаки', color: '#A1D151', Icon: Zap },
] as const

export const HandbookBlocks = ({ blocks }: { blocks: HandbookBlock[] }) => (
    <div className="flex flex-col gap-3">
        {blocks.map((b) => (
            <div key={b.title} className="rounded-xl border-2 border-[#3A464E] bg-[#161F23] p-3">
                <div className="mb-2 text-base font-black text-[#F2F7FB]">{b.title}</div>
                <div className="flex flex-col gap-3">
                    {SECTIONS.map(({ key, title, color, Icon }) => b[key]?.length ? (
                        <div key={key}>
                            <div className="mb-1 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide" style={{ color }}>
                                <Icon className="h-3.5 w-3.5" />{title}
                            </div>
                            <ul className="flex flex-col gap-1.5">
                                {b[key]!.map((line) => (
                                    <li key={line} className="rounded-lg border-l-4 bg-[#1A252B] px-2.5 py-1.5 text-sm font-semibold leading-relaxed text-[#F2F7FB] [overflow-wrap:anywhere]" style={{ borderColor: color }}>
                                        <Latex>{line}</Latex>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null)}
                </div>
            </div>
        ))}
    </div>
)
