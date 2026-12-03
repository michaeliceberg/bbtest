# Готовые промпты Leonardo: копируй целиком

Каждый блок — **полный промпт**. Настройки: формат 1:1, 4 варианта, Prompt Enhance выключить, референс не нужен.

**Правило (2026-12-03):** в промпте описываем только то, что хотим увидеть. Никаких слов «goose», «head», «face» и никаких «no …»: генератор
читает их как просьбу нарисовать (так вместо очков получались головы гуся с белой обводкой). Новые промпты пишем так же.

Negative Prompt — в отдельное поле (если модель его поддерживает; у Flux поля нет, это нормально):

```
sticker, die-cut, white border, white outline, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, beak, neck, skin, text, letters, watermark, realistic, photo, 3d render
```

Только для совы (`owl`) негатив другой, без слов bird и face:

```
sticker, die-cut, white border, white outline, frame, drop shadow, cast shadow, floor shadow, duck, goose, person, hands, text, letters, watermark, realistic, photo, 3d render
```

Имя перед блоком — имя файла (`.epic` = редкая деталь). Картинку класть в `docs/avatars/raw/<папка>/<имя>.png` или присылать в чат,
дальше `python3 docs/avatars/tools/fit_part.py <папка> <файл> [epic]`. Фон однотонный: зелёный, а для зелёных вещей пурпурный
(он уже прописан в промпте). Если нарисовались голова или персонаж — брак, перегенерировать.

**Очки в Leonardo не делаем:** все 6 видов рисует скрипт `docs/avatars/tools/draw_glasses.py`.


## Одежда (папка `clothes`)

**kitchel**
```
olive green military tunic with a small golden badge and a red neckerchief, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**robe**
```
dark blue wizard robe with a golden crest, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**labcoat**
```
white lab coat with a chest pocket and two pens, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**apron**
```
orange work apron with a big front pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**sweater**
```
cozy knitted sweater with a reindeer pattern, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**scarf**
```
wide striped red and gold scarf tied in a loop with two hanging ends, symmetrical front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**vest**
```
black waistcoat over a white shirt with a red bow tie, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**striped**
```
blue and white striped sailor shirt, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```


## Предмет в клюве (папка `beak`)

**pencil**
```
yellow pencil with a pink eraser, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**twig**
```
small twig with two green leaves, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**wheat**
```
single golden wheat ear on a stalk, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**whistle**
```
silver sports whistle on a short cord, side view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**bubble-pipe**
```
wooden bubble pipe with one soap bubble, side view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**lollipop**
```
spiral rainbow lollipop on a white stick, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**thermometer**
```
glass thermometer with a red column, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**feather**
```
white quill feather, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```


## Причёски (папка `hair`)

**ginger-tuft**
```
one swooping tuft of ginger hair, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**three-hairs**
```
three thin black hairs sticking up from one point, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**curls**
```
bunch of bouncy brown spring curls, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**mohawk**
```
green punk mohawk crest, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**bun**
```
small round purple hair bun, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**slick**
```
slicked-back blond hair quiff, a loose cartoon hair shape floating, slightly angled front view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```


## Рядом с гусём (папка `extra`)

**broom**
```
classic wooden witch broom, tilted, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**owl**
```
small cute snowy owl sitting, front view, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**tea**
```
ceramic mug of hot tea with steam, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**books**
```
stack of three colorful hardcover books, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**potion**
```
round glass flask with glowing green liquid, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**wand**
```
wooden magic wand with golden sparkles, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```


## Шапки (уже есть 24 картинки, это для новых вариантов) (папка `hat`)

**ushanka-snow**
```
winter fur ushanka hat with ear flaps tied together on top and a snowflake badge, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**wizard-stars**
```
tall pointed deep blue wizard hat with golden stars and a bent tip, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**graduate**
```
graduation mortarboard cap with a golden tassel, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**pilot**
```
vintage brown leather flying cap with round goggles strapped on top, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**nightcap**
```
striped nightcap with a fluffy pom-pom, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**beret**
```
red artist beret, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**crown.epic**
```
golden royal crown with red and blue gems, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**halo.epic**
```
glowing golden double halo ring, floating, three-quarter view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**helmet**
```
yellow construction hard hat, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**paper-hat**
```
folded paper tricorn hat, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```
