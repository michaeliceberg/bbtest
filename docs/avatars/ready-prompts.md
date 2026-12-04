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


## Карьера и экспедиции (2026-12-04)
Те же настройки, что выше. Для `penguin` негатив тот же, что у совы. Для `robot` взять негатив совы и убрать из него `face`, если он там есть.

### Дворник: добавка к инвентарю

**shovel** (папка `extra`)
```
wide red snow shovel with a wooden handle, tilted, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**mop-bucket** (папка `extra`)
```
yellow cleaning bucket with soapy foam and a wooden mop standing in it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**broom-gold** (папка `extra`)
```
magnificent golden broom with a red ribbon tied on the handle, tilted, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Вахтёр

**guard** (папка `clothes`)
```
cozy brown knitted button vest over a checkered shirt, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**keys** (папка `extra`)
```
huge iron ring crowded with many old keys, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**kettle** (папка `extra`)
```
old shiny metal kettle with steam, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Лаборант

**labsmock** (папка `clothes`)
```
light blue laboratory smock with a black rubber apron and a pen in the pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**microscope** (папка `extra`)
```
black and brass school microscope, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**tubes** (папка `extra`)
```
wooden rack with three test tubes of orange, blue and purple liquid, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Инженер

**overalls** (папка `clothes`)
```
dark blue denim work overalls over a yellow shirt with tools in the chest pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**blueprints** (папка `extra`)
```
bundle of rolled blue engineering drawings tied with a cord, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**robot** (папка `extra`)
```
small friendly tin toy robot with an antenna, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**wrench** (папка `beak`)
```
steel wrench, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Учитель

**tweed** (папка `clothes`)
```
brown tweed jacket with a white shirt and a mustard knitted tie, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**globe** (папка `extra`)
```
school globe on a wooden stand, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**abacus** (папка `extra`)
```
wooden abacus with red and yellow beads, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**chalk** (папка `beak`)
```
thick stick of white chalk, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Профессор

**velvet** (папка `clothes`)
```
burgundy velvet jacket with a golden pocket watch chain and a dark bow tie, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**telescope** (папка `extra`)
```
brass telescope on a wooden tripod, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**fountain-pen** (папка `beak`)
```
black fountain pen with a golden nib, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Конструктор ракет

**leathercoat** (папка `clothes`)
```
dark brown leather coat with a wide collar over a grey sweater, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**rocket** (папка `extra`)
```
shiny model rocket with red fins on a small stand, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Космонавт

**spacesuit-orange** (папка `clothes`)
```
bright orange space suit with a wide metal neck ring, hoses and round patches, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**spacesuit-white** (папка `clothes`)
```
white space suit with a wide metal neck ring, a chest control panel and blue stripes, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**comm-cap** (папка `hat`)
```
white and brown soft cosmonaut communication cap with a small microphone, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**satellite** (папка `extra`)
```
small silver sphere satellite with four long thin antennas, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Академик

**tailcoat** (папка `clothes`)
```
elegant black tailcoat with a white shirt, a red sash and golden medals, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**laurel.epic** (папка `hat`)
```
golden green laurel wreath, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**medal.epic** (папка `extra`)
```
large golden award medal with a laurel relief on a velvet stand, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Экспедиция: Антарктида

**parka** (папка `clothes`)
```
puffy red polar expedition parka with a thick fur collar, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**penguin** (папка `extra`)
```
small cheerful penguin standing, front view, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Экспедиция: океан

**captain** (папка `hat`)
```
white sea captain cap with a black visor and a golden anchor badge, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**anchor** (папка `extra`)
```
old iron anchor wrapped with thick rope, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**aquarium** (папка `extra`)
```
round glass fish bowl with blue water and one orange fish, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Экспедиция: раскопки

**explorer** (папка `clothes`)
```
sandy khaki explorer shirt with many pockets and a leather strap, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**pith** (папка `hat`)
```
beige pith explorer helmet with a leather band, an empty hat floating, three-quarter view angled to the left, level flat bottom edge, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**amphora** (папка `extra`)
```
ancient orange clay amphora with black geometric ornament, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**dino-egg** (папка `extra`)
```
large speckled dinosaur egg with a small crack in a straw nest, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Экспедиция: горы

**backpack** (папка `extra`)
```
big stuffed hiking backpack with a rolled sleeping mat and an ice axe, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**compass** (папка `beak`)
```
round brass pocket compass on a short cord, side view, lying horizontally, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```
