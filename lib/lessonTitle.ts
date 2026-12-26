// Название урока задачника без префикса «ЕГЭ 17:» — номер задания уже виден по разделу.
// В БД названия не меняем: по ним идемпотентные сиды находят уроки.
export const shortLessonTitle = (title: string) => {
    const s = title.replace(/^(ЕГЭ|ОГЭ)[\s\u00a0-]*\d+\s*[,:]\s*/, '')
    return s === title ? title : s.charAt(0).toUpperCase() + s.slice(1)
}
