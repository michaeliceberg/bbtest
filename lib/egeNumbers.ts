// Номера заданий ЕГЭ (профильная математика): 19 заданий, 1–12 — краткий ответ, 13–19 — развёрнутый.
//
// «Ангар» живёт на своих идентификаторах предметов (slot 1–20 из прежней нумерации на 20 заданий): к ним привязаны
// картинки, раскладка, шутки и таблицы hangar_fixed / hangar_unveiled / case_keys source='hangar_gold'.
// Предмет 6 (ключи) выведен из игры; дальше slot на единицу больше номера задания. Ученику показываем только номер задания.

export const EGE_TASKS_COUNT = 19
export const EGE_PART2_FROM = 13

export const taskOfSlot = (slot: number) => (slot >= 7 ? slot - 1 : slot)
export const slotOfTask = (task: number) => (task >= 6 ? task + 1 : task)
