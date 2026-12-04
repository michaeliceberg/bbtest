// lib/avatar-backdrops.ts
//
// Фоны аватарки-гуся (холст 512×512, голова гуся около точки 256,200). Покупные — чистые SVG-строки без внешних файлов,
// фоны профессий (lib/careerGear.ts) — картинки из public/avatar-bg:
// ими пользуются и сервер (lib/avatar-parts.ts), и витрина гардероба (картинка плитки — тот же SVG в data-URI).
// Ключ попадает в адрес аватарки как g-<ключ>, поэтому в нём только буквы, цифры и дефис. «0»…«7» — старые цветные лучи.

import { CAREER_GEAR } from '@/lib/careerGear'

export type BackdropPrice = 'free' | { coins: number } | { gems: number } | { level: number }
// image — путь картинки в public; сервер вшивает её в аватарку как data-URI (lib/avatar-parts.ts)
export type Backdrop = { key: string; name: string; price: BackdropPrice; svg: () => string; image?: string }

const careerBackdrops: Backdrop[] = CAREER_GEAR.flatMap((g) => {
    if (!g.bg) return []
    const key = g.bg[0].slice(3), image = `/avatar-bg/${key.slice(4)}.webp`
    return [{ key, name: g.bg[1], price: { level: g.level }, image, svg: () => `<image href="${image}" width="512" height="512"/>` }]
})

const CX = 256, CY = 200
const n1 = (v: number) => v.toFixed(1)
const rect = (fill: string) => `<rect width="512" height="512" fill="${fill}"/>`
// ровное «случайное» без Math.random: сервер и браузер рисуют одно и то же
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const glow = (id: string, color: string, r: number, o = 1) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${CX}" cy="${CY}" r="${r}"><stop offset="0" stop-color="${color}" stop-opacity="${o}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><rect width="512" height="512" fill="url(#${id})"/>`
const vertical = (id: string, stops: [number, string][]) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="512" height="512" fill="url(#${id})"/>`

const rays = (c1: string, c2: string) => () => {
    const n = 14
    let d = rect(c1)
    for (let i = 0; i < n; i++) {
        const a0 = (2 * Math.PI * i) / n, a1 = a0 + Math.PI / n
        d += `<polygon points="${CX},${CY} ${n1(CX + 900 * Math.cos(a0))},${n1(CY + 900 * Math.sin(a0))} ${n1(CX + 900 * Math.cos(a1))},${n1(CY + 900 * Math.sin(a1))}" fill="${c2}"/>`
    }
    return d
}

const dots = () => {
    let d = rect('#F2B33D')
    for (let row = 0; row < 11; row++) for (let col = 0; col < 11; col++)
        d += `<circle cx="${col * 56 + (row % 2 ? 28 : 0) - 8}" cy="${row * 50 + 6}" r="13" fill="#FFD37A"/>`
    return d
}

const waves = () => {
    const colors = ['#8FD8F7', '#62C3F0', '#3FA8E2', '#2A8BC9', '#1E6EA8', '#175684']
    let d = rect('#BDEBFF') + `<circle cx="404" cy="96" r="46" fill="#FFF3B0"/>`
    colors.forEach((c, i) => {
        const y = 150 + i * 66, shift = i % 2 ? -64 : 0
        let p = `M${shift - 64} ${y}`
        for (let k = 0; k < 6; k++) p += `q32 -34 64 0t64 0`
        d += `<path d="${p}V640H${shift - 64}Z" fill="${c}"/>`
    })
    return d
}

const hexes = () => {
    const r = 38, w = Math.sqrt(3) * r
    let d = rect('#C9831C')
    for (let row = 0; row < 10; row++) for (let col = 0; col < 9; col++) {
        const x = col * w + (row % 2 ? w / 2 : 0), y = row * r * 1.5
        const pts = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 180 * (60 * k - 90); return `${n1(x + (r - 4) * Math.cos(a))},${n1(y + (r - 4) * Math.sin(a))}` }).join(' ')
        const t = rnd(row * 13 + col)
        d += `<polygon points="${pts}" fill="${t > 0.8 ? '#FFD45E' : t > 0.4 ? '#F5B23A' : '#EAA22C'}"/>`
    }
    return d
}

const triangles = () => {
    const s = 88, h = 76
    const palette = ['#2E2A6B', '#393387', '#4741A6', '#5A4FC4', '#6F62DA']
    let d = rect('#2E2A6B')
    for (let row = 0; row < 8; row++) for (let col = -1; col < 13; col++) {
        const x = col * (s / 2) + (row % 2 ? s / 2 : 0), y = row * h, up = (col + 1) % 2 === 0
        const pts = up ? `${x},${y + h} ${x + s / 2},${y} ${x + s},${y + h}` : `${x},${y} ${x + s},${y} ${x + s / 2},${y + h}`
        d += `<polygon points="${pts}" fill="${palette[Math.floor(rnd(row * 31 + col * 7) * palette.length)]}"/>`
    }
    return d + glow('tg', '#B9AEFF', 280, 0.45)
}

const blueprint = () => {
    let d = rect('#1D5FA8') + glow('bg', '#3C8AD8', 330)
    for (let i = 0; i <= 512; i += 32) d += `<path d="M${i} 0V512M0 ${i}H512" stroke="#FFFFFF" stroke-opacity="${i % 128 ? 0.14 : 0.3}" stroke-width="2"/>`
    const ink = 'stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="4" fill="none" stroke-linecap="round"'
    // оси, парабола, синусоида и треугольник с прямым углом
    d += `<path d="M24 160H168M64 232V40M168 160l-14 -8m14 8l-14 8M64 40l-8 14m8 -14l8 14" ${ink}/>`
    d += `<path d="M30 56Q96 280 160 56" ${ink}/>`
    d += `<path d="M352 96q20 -40 40 0t40 0t40 0t40 0" ${ink}/>`
    d += `<path d="M380 330H488L380 190Z M380 312h18v18" ${ink}/>`
    d += `<circle cx="84" cy="352" r="48" ${ink}/><path d="M84 352L118 318" ${ink}/>`
    return d
}

const stars = () => {
    let d = vertical('sv', [[0, '#120B33'], [0.6, '#2B1660'], [1, '#4B2380']])
    for (let i = 0; i < 70; i++) d += `<circle cx="${n1(rnd(i) * 512)}" cy="${n1(rnd(i + 91) * 512)}" r="${n1(1.2 + rnd(i + 7) * 2.4)}" fill="#FFFFFF" opacity="${n1(0.4 + rnd(i + 3) * 0.6)}"/>`
    const spark = (x: number, y: number, r: number) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#FFE9A8"/>`
    d += spark(70, 150, 22) + spark(440, 260, 18) + spark(180, 52, 13)
    d += `<circle cx="420" cy="104" r="40" fill="#F08A5D"/><path d="M386 90q34 14 70 4" stroke="#C85F3C" stroke-width="9" fill="none"/><ellipse cx="420" cy="106" rx="74" ry="18" transform="rotate(-18 420 106)" stroke="#FFD08A" stroke-width="7" fill="none"/>`
    return d
}

const atom = () => {
    let d = rect('#0E2A33') + glow('at', '#2BD9C5', 300, 0.55)
    for (const [angle, color] of [[0, '#7DF9E6'], [60, '#FFD45E'], [120, '#FF8FB8']] as const) {
        d += `<g transform="rotate(${angle} ${CX} 236)"><ellipse cx="${CX}" cy="236" rx="236" ry="86" fill="none" stroke="${color}" stroke-width="6" stroke-opacity="0.85"/><circle cx="${CX + 236}" cy="236" r="15" fill="${color}"/><circle cx="${CX + 236}" cy="236" r="28" fill="${color}" opacity="0.25"/></g>`
    }
    return d
}

const interference = () => {
    let d = rect('#102A5C')
    for (const x of [40, 472]) for (let r = 26; r < 620; r += 34) d += `<circle cx="${x}" cy="200" r="${r}" fill="none" stroke="${x < CX ? '#5BC8FF' : '#C79BFF'}" stroke-width="9" stroke-opacity="0.38"/>`
    return d + `<circle cx="40" cy="200" r="13" fill="#BDEBFF"/><circle cx="472" cy="200" r="13" fill="#E6D2FF"/>`
}

const magnet = () => {
    let d = rect('#2A1030') + glow('mg', '#8E3B8F', 340, 0.7)
    // силовые линии между северным (слева) и южным (справа) полюсами
    for (const k of [0, 62, 130, 210, 300, 400]) {
        d += `<path d="M44 300C110 ${n1(300 - k * 1.3)} 402 ${n1(300 - k * 1.3)} 468 300" fill="none" stroke="#FF9AD5" stroke-opacity="0.6" stroke-width="5"/>`
        if (k) d += `<path d="M44 300C110 ${n1(300 + k * 1.3)} 402 ${n1(300 + k * 1.3)} 468 300" fill="none" stroke="#8FD0FF" stroke-opacity="0.6" stroke-width="5"/>`
    }
    d += `<circle cx="44" cy="300" r="40" fill="#E0453F"/><circle cx="468" cy="300" r="40" fill="#3F7BE0"/>`
    return d + `<path d="M32 318V282l24 36V282" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M480 286q-24 -10 -24 6t12 12t12 12t-24 4" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linecap="round"/>`
}

const synthwave = () => {
    let d = vertical('sw', [[0, '#1B0B3B'], [0.45, '#7A1F7A'], [0.66, '#F2577A'], [0.661, '#180A33'], [1, '#0B0620']])
    d += `<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45E"/><stop offset="1" stop-color="#FF4F8B"/></linearGradient><clipPath id="sky"><rect width="512" height="338"/></clipPath><circle cx="${CX}" cy="230" r="150" fill="url(#sun)" clip-path="url(#sky)"/>`
    for (const [y, h] of [[252, 6], [274, 9], [298, 12], [322, 16]]) d += `<rect x="90" y="${y}" width="332" height="${h}" fill="#9A2A7A"/>`
    for (const y of [338, 352, 372, 400, 440, 494]) d += `<path d="M0 ${y}H512" stroke="#38E8FF" stroke-width="3"/>`
    for (let i = -6; i <= 6; i++) d += `<path d="M${CX + i * 26} 338L${CX + i * 120} 512" stroke="#38E8FF" stroke-width="3"/>`
    return d
}

const radiation = () => {
    let d = rect('#F6C915') + glow('rd', '#FFF2A8', 320)
    const blade = (a: number) => {
        const p = (r: number, deg: number) => `${n1(CX + r * Math.cos(deg * Math.PI / 180))} ${n1(236 + r * Math.sin(deg * Math.PI / 180))}`
        return `<path d="M${p(76, a - 30)}L${p(246, a - 30)}A246 246 0 0 1 ${p(246, a + 30)}L${p(76, a + 30)}A76 76 0 0 0 ${p(76, a - 30)}Z" fill="#252017"/>`
    }
    d += blade(-90) + blade(30) + blade(150)
    d += `<circle cx="${CX}" cy="236" r="50" fill="#252017"/>`
    return d + `<g opacity="0.9">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 48 - 80} 512l40 -40h24l-40 40z" fill="#252017"/>`).join('')}</g>`
}

const vortex = () => {
    let d = rect('#3B0F6B')
    const colors = ['#FF5FA2', '#7C3AED', '#22D3EE', '#5B21B6']
    const n = 16
    for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n
        const p = (r: number, t: number) => `${n1(CX + r * Math.cos(t))} ${n1(CY + r * Math.sin(t))}`
        d += `<path d="M${CX} ${CY}Q${p(200, a + 0.9)} ${p(560, a + 1.7)}L${p(560, a + 1.7 + (2 * Math.PI) / n)}Q${p(200, a + 0.9 + (2 * Math.PI) / n)} ${CX} ${CY}Z" fill="${colors[i % 4]}"/>`
    }
    return d + glow('vx', '#FFFFFF', 190, 0.7)
}

const blackhole = () => {
    let d = rect('#07060F')
    for (let i = 0; i < 60; i++) d += `<circle cx="${n1(rnd(i + 400) * 512)}" cy="${n1(rnd(i + 517) * 512)}" r="${n1(1 + rnd(i + 5) * 2)}" fill="#FFFFFF" opacity="${n1(0.35 + rnd(i) * 0.6)}"/>`
    d += glow('bh', '#FF8A2A', 330, 0.75)
    const ring = (rx: number, ry: number, c: string, w: number, o: number) => `<ellipse cx="${CX}" cy="236" rx="${rx}" ry="${ry}" transform="rotate(-14 ${CX} 236)" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"/>`
    d += ring(300, 96, '#FF6A1F', 30, 0.55) + ring(262, 78, '#FFB03A', 18, 0.85) + ring(226, 62, '#FFE9A8', 8, 1)
    d += `<circle cx="${CX}" cy="196" r="158" fill="#05040A" stroke="#FFC266" stroke-width="9"/>`
    return d
}

const RAY_COLORS: [string, string, string][] = [
    ['Лучи: небо', '#78C4FA', '#96D6FF'], ['Лучи: мандарин', '#FFAA28', '#FFC450'], ['Лучи: вишня', '#E0323A', '#E84A50'], ['Лучи: трава', '#4A9A32', '#5BB43C'],
    ['Лучи: черника', '#8E5BD6', '#A478E6'], ['Лучи: мята', '#1FA9A0', '#3CC2B8'], ['Лучи: ночь', '#1B262C', '#24323A'], ['Лучи: малина', '#E0558F', '#EA73A6'],
]

export const BACKDROPS: Backdrop[] = [
    ...careerBackdrops,
    ...RAY_COLORS.map(([name, a, b], i): Backdrop => ({ key: String(i), name, price: 'free', svg: rays(a, b) })),
    { key: 'dots', name: 'Горошек', price: { coins: 200 }, svg: dots },
    { key: 'waves', name: 'Волны', price: { coins: 250 }, svg: waves },
    { key: 'hexes', name: 'Соты', price: { coins: 300 }, svg: hexes },
    { key: 'triangles', name: 'Треугольники', price: { coins: 300 }, svg: triangles },
    { key: 'blueprint', name: 'Чертёж', price: { coins: 400 }, svg: blueprint },
    { key: 'stars', name: 'Космос', price: { coins: 500 }, svg: stars },
    { key: 'atom', name: 'Атом', price: { coins: 600 }, svg: atom },
    { key: 'interference', name: 'Интерференция', price: { coins: 600 }, svg: interference },
    { key: 'magnet', name: 'Магнитное поле', price: { coins: 700 }, svg: magnet },
    { key: 'synthwave', name: 'Закат из 80-х', price: { gems: 40 }, svg: synthwave },
    { key: 'radiation', name: 'Радиация', price: { gems: 50 }, svg: radiation },
    { key: 'vortex', name: 'Гипноз', price: { gems: 60 }, svg: vortex },
    { key: 'blackhole', name: 'Чёрная дыра', price: { gems: 100 }, svg: blackhole },
]

export const DEFAULT_BACKDROP = '3'
export const backdropByKey = (key: string): Backdrop | undefined => BACKDROPS.find((b) => b.key === key)
// картинка фона для <img>: у фонов-картинок это сам файл (внутри SVG-data-URI внешние картинки не грузятся)
export const backdropDataUri = (key: string): string =>
    backdropByKey(key)?.image ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${backdropByKey(key)?.svg() ?? ''}</svg>`)}`
