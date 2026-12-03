# Leonardo: решения по аватаркам-гусям (справка)

> **Все промпты деталей — только в [ready-prompts.md](ready-prompts.md).** Старый общий хвост удалён: слово «goose» и отрицания «no …»
> внутри промпта заставляли Leonardo рисовать головы гуся и белую обводку. Ниже — история про тело гуся-ученика (оно уже готово).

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

## Про референс
Для деталей референс **не нужен**: они рисуются как отдельные предметы, а на гуся их ставит `fit_part.py` по якорям.
