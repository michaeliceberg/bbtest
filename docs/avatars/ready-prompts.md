# Готовые промпты Leonardo: копируй целиком

Каждая строка ниже — **полный промпт**, вставлять в Leonardo как есть. Референс (Image Guidance) **не нужен**, Prompt Enhance выключить, формат 1:1, 4 варианта.

Негатив один на все — вставить в поле Negative Prompt один раз:

```
sticker, die-cut, white border, white outline, white frame, border, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, beak, neck, skin, forehead, ears, text, letters, watermark, realistic, photo, 3d render, glossy vector icon
```

Что генерировать и как называть файл: имя перед двоеточием — имя файла (`.epic` = редкая деталь). Готовую картинку класть в `docs/avatars/raw/<слот>/<имя>.png` (или присылать мне), дальше `python3 docs/avatars/tools/fit_part.py <слот> <файл> [epic]`.

**Ракурс (важно):** голова гуся повёрнута влево. Шапки рисуем в **3/4 слева**. Очки — **строго анфас, только оправа без дужек** (дужек у гуся всё равно не видно, а сложенные дужки внутри линз выглядят криво). Причёски — **отдельным предметом**: никаких «как на голове/на лице» (от этих слов Leonardo рисует саму голову).

Фон везде зелёный (#00FF00). Если на картинке нарисованы лицо, голова или птица, это брак: перегенерировать.


## Шапки (папка `hat`)

**ushanka-snow**
```
winter ushanka fur hat with both ear flaps folded up and tied together on top of the hat and a small snowflake badge, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**wizard-stars**
```
tall pointed wizard hat, deep blue with golden stars and a slightly bent tip, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**graduate**
```
graduation mortarboard cap with a golden tassel, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**pilot**
```
vintage brown leather aviator flying cap, empty and hollow, with round goggles strapped around the outside of the cap on top, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**nightcap**
```
sleepy striped nightcap with a fluffy pom-pom, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**beret**
```
red artist beret, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**crown.epic**
```
golden royal crown with red and blue gems, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**halo.epic**
```
glowing golden double halo ring floating, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**helmet**
```
yellow construction hard hat, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**paper-hat**
```
folded newspaper tricorn hat, three-quarter side view as if worn on a head turned slightly to the left, hat only, nothing inside it, no head, flat straight bottom edge, no strings, no laces, no dangling parts, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Причёски (папка `hair`)

**ginger-tuft**
```
single ginger hair tuft swoosh, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**three-hairs**
```
three thin sticking-up black hairs, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**curls**
```
bouncy brown spring curls, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**mohawk**
```
green punk mohawk, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**bun**
```
small purple hair bun on top, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**slick**
```
slicked-back blond hair quiff, a detached hairpiece shape floating alone on the flat background like a wig on nothing, slightly angled front view, nothing else, no head, no face, no skin, no forehead, no bird, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Очки (папка `face`)

**round-glasses**
```
round thin black-frame glasses, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**aviators**
```
golden aviator sunglasses, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**monocle**
```
golden monocle with a thin chain, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**glasses-3d**
```
red and cyan 3D cinema glasses, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**welder**
```
round welder goggles with orange lenses, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**sunglasses**
```
black cool sunglasses, perfectly frontal flat view, only the front frame rims with both round lenses facing the camera symmetrically and the nose bridge, no temple arms at all, no folded arms, no side arms, completely clear transparent lenses showing the plain background, nothing else, no face, no head, no bird, no eyes, no beak, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Предмет в клюве (папка `beak`)

**pencil**
```
yellow pencil with pink eraser, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**twig**
```
small green twig with two leaves, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**wheat**
```
golden wheat ear, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**whistle**
```
silver sports whistle on a string, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**bubble-pipe**
```
wooden bubble pipe with a soap bubble, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**lollipop**
```
spiral rainbow lollipop on a stick, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**thermometer**
```
glass thermometer with red mercury, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**feather**
```
white quill feather, side view, horizontal, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Одежда (папка `clothes`)

**kitchel**
```
olive green military tunic with a golden GG badge, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**robe**
```
dark blue wizard robe with golden crest, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**labcoat**
```
white lab coat with a pocket and pens, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**apron**
```
orange janitor apron with a pocket, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**sweater**
```
cozy knitted sweater with reindeer pattern, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**scarf**
```
wide striped house scarf in red and gold, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**vest**
```
black vest with white shirt and red bow tie, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**striped**
```
blue and white striped sailor shirt, front view, only the garment, neckline open at the top, nobody wearing it, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Рядом с гусём (папка `extra`)

**broom**
```
classic wooden witch broom, tilted, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**owl**
```
small cute snowy owl sitting, front view, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**tea**
```
ceramic mug of hot tea with steam, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**books**
```
stack of three colorful books, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**potion**
```
round flask with glowing green potion, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```

**wand**
```
wooden magic wand with sparkles, object only, gritty hand-inked cartoon illustration, bold uneven black comic-book outlines, flat colors with simple dark shading, same art style as a comic goose commander mascot, drawn directly on a flat solid pure green background #00FF00 like a raw game asset, no text, no white outline, no border, no shadow
```


## Если красное или розовое
Косынка, красная звезда, леденец, красный берет: фон `#00FF00` уже зелёный, так что проблем нет. Если Leonardo всё равно рисует розовый фон, ничего страшного: скрипт берёт цвет фона из углов.


## Очки (face) — НЕ через Leonardo
Leonardo рисует гуся с очками или очки сложенными. Очки рисует скрипт `docs/avatars/tools/draw_glasses.py` (6 видов, анфас, по глазам тела student) → `public/avatar-parts/face/`. Промпты очков выше не использовать.
