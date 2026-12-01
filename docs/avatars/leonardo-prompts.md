# Промпты для Leonardo: детали аватарок-гусей

> **Копировать надо отсюда: [ready-prompts.md](ready-prompts.md)** (там каждый промпт уже полностью собран). Этот файл — справка про стиль и решения.

**Версия 2 (2026-12-01):** первая версия хвоста рисовала белую рамку, тень и лица внутри шапок. Хвост и негатив ниже исправлены.

Каждый промпт = строка ниже + общий хвост (вставляется в конец). Генерировать **по одной детали**, 1:1, без референса гуся.
Результат класть в `docs/avatars/raw/<слот>/<имя>.png`, потом `python3 docs/avatars/tools/fit_part.py <слот> <файл> [rare|epic]`.

## Общий хвост (в конец каждого промпта) — версия 2 (2026-12-01)
Слово **sticker** убрано: Leonardo понимает его как вырезанную наклейку и сам рисует белую рамку и тень (так было у первых трёх шапок).
Стиль — как у Мигеля и ангара: грубоватая комиксовая «чернильная» графика, неровный чёрный контур, плоские цвета с тёмной тенью.
```
, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, olive green and red military palette, same art style as a comic goose commander mascot, the object alone and nothing else, floating, empty, centered, flat solid pure green background #00FF00, no text, no white outline, no border, no shadow
```
**Негатив (обязательно):**
```
sticker, die-cut, white border, white outline, white frame, border, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, text, letters, watermark, realistic, photo, 3d render, glossy vector icon
```
- Фон: **зелёный #00FF00** для всего, что содержит розовый или красный цвет (косынка, красная звезда, леденец, красный берет). Для остального можно пурпурный #FF00FF.
  Точный оттенок не важен: скрипт берёт цвет фона из углов картинки и срезает его с допуском, а белую рамку и тень, если они всё же нарисуются, срезает сам.
- Если на картинке всё равно нарисованы лицо, голова или птица — это брак, перегенерировать (негатив не всегда срабатывает):
  в начале промпта добавить `hat only, empty hollow hat, nothing inside it, no head`.

## Тело: гусь-ученик (а не командант)
Решение 2026-12-01: голова ученика **не копия Мигеля**. Мигель — суровый командант (тяжёлые брови, прищур, карандаш в зубах), ученик — его
бравый, послушный, исполнительный боец: тот же стиль и тот же белый гусь с оранжевым клювом, но другой характер. Иначе все аватарки
будут похожи на командира. Карандаша в клюве у ученика нет: предметы в клюве — отдельный слот `beak`.
Голова без фуражки с карандашом, которую вы уже сгенерировали (суровая), остаётся как редкий скин «командант» (`.epic`).

Генерация: Image Guidance → `docs/miguel/miguel-base-leonardo.jpg`, сила **0.4**, 1:1, 4 варианта.

**Версия 2 (после первых двух результатов):** вышло слишком «мило/женственно». Причины: длинные изогнутые ресницы, тонкие дугой брови, широкая
улыбка до уха. Теперь: прямые густые брови (чуть опущены внутрь: усилие), закрытый серьёзный клюв, капелька пота, никаких ресниц.
Взгляд — прямо в камеру: у выбранной головы зрачки смотрят вправо, а нужно **в центр глаз, на зрителя** (так сильнее связь с учеником).
Поэтому голова повёрнута лишь слегка, зрачки по центру. Если зрачки снова уходят вбок, добавить в негатив `looking sideways, looking away, looking right, looking left`.

Основа (вставлять целиком, потом одну из трёх «эмоций» ниже):
```
Cartoon goose recruit, same art style and same species as the reference image but a different personality, determined hardworking young soldier who is trying his best, head turned only slightly, almost facing the viewer, both eyes fully visible, pupils placed in the center of the eyes looking directly at the viewer, strong eye contact with the camera, big round open eyes with thick black pupils and no eyelashes, thick straight dark eyebrows, bare head with no cap and no hat, smooth white feathers on top with a single small feather tuft, long S-curved white neck, long orange beak completely empty with nothing in it, plain light blue neckerchief with a small golden "GG" emblem, simple olive green recruit jacket collar, only head neck and shoulders, gritty hand-inked cartoon illustration, bold uneven black outlines, flat colors with simple shading, flat solid pure magenta background #FF00FF, no text, no white outline, no border, no shadow,
```
Эмоции (дописать одну в конец):
- **А. Старается:** `eyebrows slightly lowered toward the center showing effort, beak closed in a firm straight line, a single small sweat drop on the forehead, focused and a little tense`
- **Б. Сосредоточенный отличник:** `eyebrows level and steady, lips of the beak pressed together with a tiny confident smirk on one side only, eyes wide and attentive, serious studious look`
- **В. Бравый:** `chin slightly raised, eyebrows straight and strong, beak closed with a small proud almost-smile, eyes wide and bright, ready-for-duty look`

Негатив — как у Мигеля из `docs/miguel/miguel.md` + `cap, hat, helmet, beret, pencil, cigarette, eyelashes, long eyelashes, makeup, blush, girly, cute, kawaii, big smile, open mouth, thin curved eyebrows, sticker, white border, white outline, drop shadow`.

Если выходит слишком похож на командира — поднять «eager / cheerful», опустить силу референса до 0.3. Если слишком далёк от стиля — до 0.5.
Свой цвет косынки у ученика (голубая, не красная) — чтобы с первого взгляда отличать от командира. Знак GG оставляем.
Фуражку Мигеля потом добавим как обычную шапку в слот `hat`.

## hat (шапки, вид спереди)
- `ushanka-snow`: winter ushanka fur hat with the ear flaps tied up on top and a small snowflake badge, hat only, empty hollow hat, front view
- `wizard-stars`: tall pointed wizard hat, deep blue with golden stars and a slightly bent tip, front view
- `graduate`: graduation mortarboard cap with a golden tassel, hat only, empty, front view
- `pilot`: vintage aviator leather cap with goggles pushed up on the forehead, front view
- `nightcap`: sleepy striped nightcap with a fluffy pom-pom, front view
- `beret`: red artist beret, front view
- `crown.epic`: golden royal crown with red and blue gems, front view
- `halo.epic`: glowing golden double halo ring floating, front view
- `helmet`: yellow construction hard hat, front view
- `paper-hat`: folded newspaper tricorn hat, front view

## hair (причёски, вид спереди, только волосы)
- `ginger-tuft`: single ginger hair tuft swoosh, front view
- `three-hairs`: three thin sticking-up black hairs, front view
- `curls`: bouncy brown spring curls, front view
- `mohawk`: green punk mohawk, front view
- `bun`: small purple hair bun on top, front view
- `slick`: slicked-back blond hair quiff, front view

## face (очки, вид спереди, ширина 2 линзы)
- `round-glasses`: round thin black-frame glasses, front view
- `aviators`: golden aviator sunglasses, front view
- `monocle`: golden monocle with a thin chain, front view
- `glasses-3d`: red and cyan 3D cinema glasses, front view
- `welder`: round welder goggles with orange lenses, front view
- `sunglasses`: black cool sunglasses, front view

## beak (предмет в клюве, вид сбоку, горизонтально)
- `pencil`: yellow pencil with pink eraser, side view, horizontal
- `twig`: small green twig with two leaves, side view, horizontal
- `wheat`: golden wheat ear, side view, horizontal
- `whistle`: silver sports whistle on a string, side view
- `bubble-pipe`: wooden bubble pipe with a soap bubble, side view
- `lollipop`: spiral rainbow lollipop on a stick, side view, horizontal
- `thermometer`: glass thermometer with red mercury, side view, horizontal
- `feather`: white quill feather, side view, horizontal

## clothes (одежда, только вещь, вид спереди, вырез сверху, как на птице с длинной шеей)
- `kitchel`: olive green military tunic with a red scarf and golden GG badge, front view, only the garment
- `robe`: dark blue wizard robe with golden crest, front view, only the garment
- `labcoat`: white lab coat with a pocket and pens, front view, only the garment
- `apron`: orange janitor apron with a pocket, front view, only the garment
- `sweater`: cozy knitted sweater with reindeer pattern, front view, only the garment
- `scarf`: wide striped house scarf in red and gold wrapped around the neck, front view, only the garment
- `vest`: black vest with white shirt and red bow tie, front view, only the garment
- `striped`: blue and white striped sailor shirt, front view, only the garment

## extra (рядом, внизу справа)
- `broom`: classic wooden witch broom, tilted
- `owl`: small cute snowy owl sitting, front view
- `tea`: ceramic mug of hot tea with steam
- `books`: stack of three colorful books
- `potion`: round flask with glowing green potion
- `wand`: wooden magic wand with sparkles

## Про референс
Для деталей референс гуся **не нужен**: они рисуются как отдельные предметы, а на голову их ставит `fit_part.py` по якорям. Исключение —
тело без фуражки (выше) и, возможно, одежда: если Leonardo рисует её не под птичью шею, включить Image Guidance с `miguel-base-leonardo.jpg`
и добавить «worn by a long-necked goose».
