// lib/careerGear.ts
//
// Вещи профессий (lib/professions.ts): на уровне открываются одежда и трофей, бесплатно и насовсем. Их не купить, и
// случайным гусям они не достаются. Имя вещи = имя файла в public/avatar-parts. Пока картинки есть для уровней 2–14;
// новый уровень: raw-картинки в docs/avatars/raw, запись в build_clothes.py и build_extra.py и строка здесь.

type Gear = [id: string, name: string, joke: string]
export type CareerGear = { level: number; clothes: Gear; extra: Gear }

export const CAREER_GEAR: CareerGear[] = [
    { level: 2, clothes: ['pizza', 'Куртка доставщика', 'Куртка греет, пицца тоже. Теплообмен идёт'], extra: ['pizza-tower', 'Башня из пицц', 'Центр масс пока над опорой. Пока'] },
    { level: 3, clothes: ['windows', 'Комбинезон мойщика', 'Карманы полны губок. Капиллярность на службе'], extra: ['giant-bubble', 'Пузырь-гигант', 'Шар: самая маленькая поверхность при том же объёме'] },
    { level: 4, clothes: ['gardener', 'Комбинезон садовода', 'Клетчатая рубашка. Почти декартовы координаты'], extra: ['pickles', 'Банка огурцов', 'Рассол вытянул воду. Огурец не жалуется'] },
    { level: 5, clothes: ['icecream', 'Пиджак мороженщика', 'Полоски параллельны и не пересекаются. Как обещали'], extra: ['icecream-tower', 'Рожок-небоскрёб', 'Не чихать. Равновесие неустойчивое'] },
    { level: 6, clothes: ['baker', 'Китель пекаря', 'Мука везде: броуновское движение удалось'], extra: ['pretzel', 'Крендель', 'Три дырки и ноль сомнений'] },
    { level: 7, clothes: ['fisher', 'Дождевик рыбака', 'Жёлтый видно в тумане. Рыбы тоже так считают'], extra: ['big-fish', 'Удивлённая рыба', 'Рыба в шоке: увидела твой прогресс'] },
    { level: 8, clothes: ['barber', 'Жилет парикмахера', 'Ножницы в кармане, угол раствора под контролем'], extra: ['cactus', 'Модный кактус', 'Спиральная укладка. Колючая математика'] },
    { level: 9, clothes: ['barista', 'Фартук бариста', 'Пятно от кофе почти идеальный круг. Считай площадь'], extra: ['latte', 'Кофе с сердечком', 'Пенка легче кофе, вот и плавает'] },
    { level: 10, clothes: ['beekeeper', 'Костюм пчеловода', 'Защита от пчёл и от внезапной контрольной'], extra: ['honey', 'Мёд с пчелой', 'Мёд тягучий: вязкость на максимуме'] },
    { level: 11, clothes: ['taxi', 'Куртка таксиста', 'Шашечки чередуются. Чётность в моде'], extra: ['taxi-car', 'Такси', 'Скорость на время даёт путь. Счётчик помнит'] },
    { level: 12, clothes: ['fireman', 'Куртка пожарного', 'Полоски отражают свет прямо обратно'], extra: ['rescued-kitten', 'Спасённый котик', 'Котик в каске. Операция прошла успешно'] },
    { level: 13, clothes: ['cheese', 'Фартук сыровара', 'Фартук пахнет сыром. Диффузия не врёт'], extra: ['cheese-wheel', 'Головка сыра', 'Объём цилиндра минус дырки. Задача со звёздочкой'] },
    { level: 14, clothes: ['choco', 'Китель шоколатье', 'Золотые пуговицы, шоколадная ответственность'], extra: ['choco-rabbit', 'Шоколадный кролик', 'Стоит и не тает. Пока в комнате прохладно'] },
]

export const CAREER_ITEM_IDS: Set<string> = new Set(CAREER_GEAR.flatMap((g) => [g.clothes[0], g.extra[0]]))
export const careerGearAt = (level: number): CareerGear | undefined => CAREER_GEAR.find((g) => g.level === level)
export const careerItemsUpTo = (level: number): string[] => CAREER_GEAR.filter((g) => g.level <= level).flatMap((g) => [g.clothes[0], g.extra[0]])
