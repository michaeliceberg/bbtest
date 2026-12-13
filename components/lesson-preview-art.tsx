// components/lesson-preview-art.tsx — маленькие движущиеся рисунки для названий уроков на карте тренажёра.
// Рисуются цветом темы (currentColor), двигаются только transform/opacity (классы lp-* в app/globals.css);
// вне экрана анимации стоят на паузе (LessonLabelPreview).

import type { CSSProperties, ReactNode } from 'react'

const ACCENT = '#FFD66B' // то, на что смотреть

const Svg = ({ children, w = 56 }: { children: ReactNode; w?: number }) => (
    <svg width={w} height={44} viewBox={`0 0 ${w} 44`} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0 overflow-visible">
        {children}
    </svg>
)
const at = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` })
const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` })
const Dot = ({ x, y, r = 3.5, className, style }: { x: number; y: number; r?: number; className?: string; style?: CSSProperties }) => (
    <circle cx={x} cy={y} r={r} fill={ACCENT} stroke="none" className={className} style={style} />
)
const Txt = ({ x, y, children, className, style, size = 15 }: { x: number; y: number; children: string; className?: string; style?: CSSProperties; size?: number }) => (
    <text x={x} y={y} fill="currentColor" stroke="none" fontSize={size} fontWeight={900} textAnchor="middle" className={className} style={style}>{children}</text>
)
// прямоугольный треугольник: катеты и гипотенуза по очереди вспыхивают
const Tri = ({ first, second, third }: { first: string; second: string; third?: string }) => (
    <>
        <path d="M6 38H50V8Z" opacity={0.55} />
        <path d={first} stroke={ACCENT} strokeWidth={4} className="lp-blink" />
        <path d={second} stroke={ACCENT} strokeWidth={4} className="lp-blink" style={delay(1)} />
        {third && <path d={third} stroke={ACCENT} strokeWidth={4} className="lp-blink" style={delay(2)} />}
        <path d="M44 38v-6h6" strokeWidth={2} />
    </>
)
const Cube = () => <path d="M6 14h26v26H6zM6 14l12-10h26L32 14M44 4v26L32 40" opacity={0.7} />

const ARTS = {
    circle: () => (
        <Svg w={46}>
            <circle cx={23} cy={22} r={18} opacity={0.55} />
            <path d="M5 22h36M23 4v36" strokeWidth={1.5} opacity={0.35} />
            <g className="lp-spin" style={at(23, 22)}><path d="M23 22h18" stroke={ACCENT} /><Dot x={41} y={22} /></g>
        </Svg>
    ),
    sector: () => (
        <Svg w={46}>
            <circle cx={23} cy={22} r={18} opacity={0.55} />
            {[0, 1, 2, 3].map((i) => (
                <path key={i} d="M23 22h18a18 18 0 0 0-18-18Z" fill={ACCENT} stroke="none" className="lp-step4" style={{ ...at(23, 22), rotate: `${-90 * i}deg`, animationDelay: `${i}s` }} />
            ))}
        </Svg>
    ),
    triangle: () => <Svg><Tri first="M50 38V8" second="M6 38L50 8" third="M6 38H50" /></Svg>,
    legs: () => <Svg><Tri first="M6 38H50" second="M50 38V8" /></Svg>,
    similar: () => (
        <Svg w={62}>
            <path d="M2 38h20L12 20Z" />
            <path d="M28 38h32L44 9Z" stroke={ACCENT} className="lp-grow" style={at(28, 38)} />
        </Svg>
    ),
    height: () => (
        <Svg>
            <path d="M4 38h48L36 6Z" />
            <path d="M36 6v32" stroke={ACCENT} className="lp-draw-y" style={at(36, 6)} />
            <Dot x={36} y={6} />
        </Svg>
    ),
    incircle: () => (
        <Svg>
            <path d="M4 40h48L28 2Z" />
            <circle cx={28} cy={27} r={12} stroke={ACCENT} className="lp-pulse" style={at(28, 27)} />
        </Svg>
    ),
    menelaus: () => (
        <Svg w={64}>
            <path d="M4 38h40L22 6Z" />
            <path d="M8 18L60 38" stroke={ACCENT} />
            <path d="M44 38h16" strokeDasharray="3 4" opacity={0.6} />
            <Dot x={13} y={20} className="lp-blink" /><Dot x={32} y={27} className="lp-blink" style={delay(1)} /><Dot x={60} y={38} className="lp-blink" style={delay(2)} />
        </Svg>
    ),
    inscribed: () => (
        <Svg w={46}>
            <circle cx={23} cy={22} r={18} opacity={0.55} />
            <path d="M8 32L23 22l15 10" stroke={ACCENT} className="lp-blink" />
            <path d="M8 32L23 4l15 28" className="lp-blink" style={delay(1.5)} />
        </Svg>
    ),
    line: () => (
        <Svg w={46}>
            <path d="M4 38h38M8 42V4" strokeWidth={1.5} opacity={0.45} />
            <path d="M6 22h36" stroke={ACCENT} strokeWidth={3} className="lp-tilt" style={at(24, 22)} />
        </Svg>
    ),
    parabola: () => (
        <Svg w={46}>
            <path d="M4 38h38M23 42V4" strokeWidth={1.5} opacity={0.45} />
            <path d="M8 8C16 46 30 46 38 8" stroke={ACCENT} strokeWidth={3} />
            <Dot x={23} y={36} className="lp-blink" />
        </Svg>
    ),
    hyperbola: () => (
        <Svg w={46}>
            <path d="M4 23h38M23 4v38" strokeWidth={1.5} opacity={0.45} />
            <path d="M27 5C28 17 31 20 42 20" stroke={ACCENT} strokeWidth={3} />
            <path d="M4 26C15 26 18 29 19 41" stroke={ACCENT} strokeWidth={3} />
            <Dot x={31} y={16} className="lp-blink" />
        </Svg>
    ),
    tangent: () => (
        <Svg w={64}>
            <path d="M4 40C14 40 20 10 32 10s18 30 28 30" opacity={0.7} />
            <g className="lp-ride"><path d="M20 10h24" stroke={ACCENT} strokeWidth={3} /><Dot x={32} y={10} /></g>
        </Svg>
    ),
    cube: () => (
        <Svg w={48}>
            <Cube />
            <path d="M6 28L32 14 44 18 18 34Z" fill={ACCENT} stroke={ACCENT} fillOpacity={0.4} className="lp-fade" />
        </Svg>
    ),
    pyramid: () => (
        <Svg w={50}>
            <path d="M25 3L4 34l24 8 18-12ZM25 3l3 39" opacity={0.7} />
            <path d="M14 20l13 6 9-9Z" fill={ACCENT} stroke={ACCENT} fillOpacity={0.4} className="lp-fade" />
        </Svg>
    ),
    ttp: () => (
        <Svg w={60}>
            <path d="M2 40l12-14h44L46 40Z" opacity={0.55} />
            <path d="M22 4v30" stroke={ACCENT} className="lp-draw-y" style={at(22, 4)} />
            <path d="M22 4l24 30" className="lp-blink" /><path d="M22 34h24" className="lp-blink" style={delay(1)} />
        </Svg>
    ),
    lineplane: () => (
        <Svg w={56}>
            <path d="M2 40l10-12h42L44 40Z" opacity={0.5} />
            <path d="M10 34h34" strokeDasharray="3 4" />
            <path d="M10 34L42 6" stroke={ACCENT} className="lp-swing" style={at(10, 34)} />
        </Svg>
    ),
    distance: () => (
        <Svg w={52}>
            <path d="M2 40l10-12h38L40 40Z" opacity={0.55} />
            <path d="M28 7v27" stroke={ACCENT} strokeDasharray="4 4" className="lp-draw-y" style={at(28, 7)} />
            <Dot x={28} y={6} r={4.5} className="lp-bob" />
        </Svg>
    ),
    skew: () => (
        <Svg w={52}>
            <path d="M4 10h40" /><path d="M10 42L46 26" />
            <path d="M26 10v25" stroke={ACCENT} strokeDasharray="4 4" className="lp-draw-y" style={at(26, 10)} />
        </Svg>
    ),
    // a/b = c/d: буква b по дуге переезжает из-под черты слева наверх направо и обратно
    juggle: () => (
        <Svg w={96}>
            <Txt x={14} y={14} size={18}>a</Txt><path d="M4 22h20" /><Txt x={48} y={28} size={18}>=</Txt>
            <path d="M68 22h24" /><Txt x={86} y={14} size={18}>c</Txt><Txt x={80} y={40} size={18}>d</Txt>
            <g className="lp-juggle"><text x={14} y={40} fill={ACCENT} stroke="none" fontSize={19} fontWeight={900} textAnchor="middle">b</text></g>
        </Svg>
    ),
    dice: () => (
        <Svg w={40}>
            <g className="lp-roll" style={at(20, 22)}>
                <rect x={6} y={8} width={28} height={28} rx={6} />
                <Dot x={13} y={15} r={2.8} /><Dot x={20} y={22} r={2.8} /><Dot x={27} y={29} r={2.8} />
            </g>
        </Svg>
    ),
    coin: () => (
        <Svg w={40}>
            <g className="lp-flip" style={at(20, 22)}><circle cx={20} cy={22} r={15} stroke={ACCENT} /><Txt x={20} y={28} size={17}>₽</Txt></g>
        </Svg>
    ),
    coins: () => (
        <Svg w={40}>
            {[36, 29, 22, 15].map((y, i) => <ellipse key={y} cx={20} cy={y} rx={15} ry={5} stroke={ACCENT} fill="#161F23" className="lp-stack" style={delay(i * 0.35)} />)}
        </Svg>
    ),
    field: () => (
        <Svg w={48}>
            <circle cx={14} cy={22} r={11} /><Dot x={14} y={22} r={4} className="lp-blink" />
            <g className="lp-blink" style={delay(1)}><circle cx={38} cy={22} r={9} /><path d="M32 16l12 12M44 16L32 28" stroke={ACCENT} /></g>
        </Svg>
    ),
    magnet: () => (
        <Svg w={66}>
            {[38, 47, 56].map((x) => <ellipse key={x} cx={x} cy={22} rx={5} ry={17} opacity={0.8} />)}
            <g className="lp-push"><rect x={2} y={16} width={14} height={12} fill="#DC605B" stroke="none" /><rect x={16} y={16} width={14} height={12} fill="#53ADEF" stroke="none" /></g>
        </Svg>
    ),
    projectile: () => (
        <Svg w={64}>
            <path d="M4 40Q32 -22 60 40" strokeDasharray="3 5" opacity={0.7} /><path d="M2 42h60" opacity={0.5} />
            <g className="lp-fly-x"><g className="lp-fly-y"><Dot x={4} y={40} r={4.5} /></g></g>
        </Svg>
    ),
    orbit: () => (
        <Svg w={46}>
            <circle cx={23} cy={22} r={17} strokeDasharray="3 5" opacity={0.7} /><circle cx={23} cy={22} r={3} fill="currentColor" />
            <g className="lp-spin" style={at(23, 22)}><Dot x={40} y={22} r={5} /></g>
        </Svg>
    ),
    spring: () => (
        <Svg w={36}>
            <path d="M6 3h24" />
            <g className="lp-spring" style={at(18, 3)}><path d="M18 3v4l-8 3 16 5-16 5 16 5-8 3v4" /><rect x={10} y={32} width={16} height={10} rx={2} fill={ACCENT} stroke="none" /></g>
        </Svg>
    ),
    gas: () => (
        <Svg w={44}>
            <rect x={3} y={5} width={38} height={36} rx={4} opacity={0.6} />
            <Dot x={12} y={14} className="lp-gas-a" /><Dot x={28} y={30} className="lp-gas-b" /><Dot x={30} y={14} className="lp-gas-c" /><Dot x={14} y={31} className="lp-gas-a" style={delay(0.7)} />
        </Svg>
    ),
    flame: () => (
        <Svg w={36}>
            <path d="M18 3c2 11 12 13 12 25a12 12 0 0 1-24 0c0-8 5-10 6-16 3 3 4 6 4 8 3-4 4-9 2-17Z" stroke={ACCENT} fill={ACCENT} fillOpacity={0.35} className="lp-flicker" style={at(18, 40)} />
        </Svg>
    ),
    charges: () => (
        <Svg w={60}>
            <g className="lp-attract-l"><circle cx={11} cy={22} r={10} stroke="#DC605B" /><path d="M6 22h10M11 17v10" stroke="#DC605B" /></g>
            <g className="lp-attract-r"><circle cx={49} cy={22} r={10} stroke="#53ADEF" /><path d="M44 22h10" stroke="#53ADEF" /></g>
        </Svg>
    ),
    lens: () => (
        <Svg w={60}>
            <path d="M30 3q10 19 0 38q-10-19 0-38Z" />
            <path d="M2 10h28l26 22M2 34h28l26-22" stroke={ACCENT} className="lp-fade" />
        </Svg>
    ),
    prism: () => (
        <Svg w={60}>
            <path d="M16 40L30 6l14 34Z" />
            <path d="M2 28l21-5" stroke="#F2F7FB" />
            {['#DC605B', '#FFD66B', '#A1D151', '#53ADEF'].map((c, i) => <path key={c} d={`M37 23l21 ${-3 + i * 6}`} stroke={c} className="lp-blink" style={delay(i * 0.3)} />)}
        </Svg>
    ),
    atom: () => (
        <Svg w={48}>
            <ellipse cx={24} cy={22} rx={21} ry={9} transform="rotate(35 24 22)" opacity={0.7} />
            <ellipse cx={24} cy={22} rx={21} ry={9} transform="rotate(-35 24 22)" opacity={0.7} />
            <Dot x={24} y={22} r={5} className="lp-pulse" style={at(24, 22)} />
            <g className="lp-spin" style={at(24, 22)}><circle cx={44} cy={22} r={3.5} fill="#F2F7FB" stroke="none" /></g>
        </Svg>
    ),
}

export type ArtKind = keyof typeof ARTS
export const PreviewArt = ({ kind }: { kind: ArtKind }) => ARTS[kind]()
