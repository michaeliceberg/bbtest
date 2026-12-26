// lib/egeSections.ts — часть ЕГЭ по номеру задания в названии юнита задачника («13. Уравнения»).
// Только для курсов «ЕГЭ Математика…». Вторая часть (13–19) — по подписке PRO (lib/pro.ts).
export type EgeSection = 'part1' | 'part2' | 'extra'

export function egeSectionOf(courseTitle: string, unitTitle: string): EgeSection | null {
  if (!courseTitle.startsWith('ЕГЭ Математика')) return null
  const m = unitTitle.match(/^(?:Банк\s+)?(\d+)\./)
  if (!m) return 'extra'
  return Number(m[1]) >= 13 ? 'part2' : 'part1'
}

export const isLearnUnitPro = (courseTitle: string, unitTitle: string) => egeSectionOf(courseTitle, unitTitle) === 'part2'
