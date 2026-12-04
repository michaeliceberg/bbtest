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


## Лестница профессий (2026-12-04)

Настройки те же, что выше. Профессия открывается с уровнем. Для трофеев с пометкой «живое» брать негатив совы.
В промптах одежды ничего не менять: форма та же, что у уже посаженных вещей.

### Уровень 1. Дворник
Шутка: Фартук и метла уже в игре

### Уровень 2. Разносчик пиццы
Шутка: Одна пицца 40 см больше двух по 28. Проверь площадь

**pizza** (папка `clothes`)
```
red delivery jacket with a pizza slice patch, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**pizza-tower** (папка `extra`)
```
tall leaning tower of pizza delivery boxes, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 3. Мойщик окон
Шутка: Окно чистое: угол падения равен углу отражения

**windows** (папка `clothes`)
```
blue waterproof work jumpsuit with a belt holding a squeegee and sponges, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**giant-bubble** (папка `extra`)
```
huge shiny rainbow soap bubble above a small yellow bucket, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 4. Садовод
Шутка: Огурец стал солёным. Осмос не дремлет

**gardener** (папка `clothes`)
```
green garden overalls with a seed packet in the pocket over a checkered shirt, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**pickles** (папка `extra`)
```
big glass jar full of pickled cucumbers with dill, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 5. Мороженщик
Шутка: Седьмой шарик держится на центре масс и честном слове

**icecream** (папка `clothes`)
```
pink and white striped vendor jacket with a bow tie, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**icecream-tower** (папка `extra`)
```
impossibly tall wobbly waffle cone with seven colorful ice cream scoops, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 6. Пекарь
Шутка: У кренделя три дырки. Топологи плачут от счастья

**baker** (папка `clothes`)
```
white double-breasted baker jacket dusted with flour, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**pretzel** (папка `extra`)
```
gigantic golden pretzel sprinkled with salt, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 7. Рыбак
Шутка: Рыба кажется ближе, чем есть. Преломление, целься ниже

**fisher** (папка `clothes`)
```
yellow rubber fishing raincoat, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**big-fish** (папка `extra`, живое)
```
enormous surprised silver fish sitting in a small wooden tub, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 8. Парикмахер
Шутка: Ножницы это два рычага. Кактус доволен

**barber** (папка `clothes`)
```
black barber vest over a white shirt with scissors and a comb in the pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**cactus** (папка `extra`, живое)
```
potted cactus with a fancy curly hairstyle, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 9. Бариста
Шутка: Горячий кофе остывает быстрее тёплого. Торопись

**barista** (папка `clothes`)
```
brown leather barista apron over a black shirt, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**latte** (папка `extra`)
```
giant cup of coffee with a heart pattern in the milk foam, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 10. Пчеловод
Шутка: Соты шестиугольные: пчёлы экономят воск лучше тебя

**beekeeper** (папка `clothes`)
```
white padded beekeeper suit with a zipper, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**honey** (папка `extra`, живое)
```
big jar of golden honey with a wooden dipper and one happy bee, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 11. Таксист
Шутка: Резко тормознул. Пассажир продолжил по инерции

**taxi** (папка `clothes`)
```
brown leather driver jacket with a checkered stripe, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**taxi-car** (папка `extra`)
```
tiny chubby yellow taxi car, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 12. Пожарный
Шутка: Струя летит по параболе. Котик спасён по науке

**fireman** (папка `clothes`)
```
dark red firefighter coat with yellow reflective stripes, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**rescued-kitten** (папка `extra`, живое)
```
small ginger kitten sitting inside a red firefighter helmet, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 13. Сыровар
Шутка: Дырки надул углекислый газ. Сыр с воздушными замками

**cheese** (папка `clothes`)
```
cream linen work shirt with a brown leather apron, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**cheese-wheel** (папка `extra`)
```
huge wheel of yellow cheese with big round holes, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 14. Шоколатье
Шутка: Тает около тридцати четырёх градусов. Во рту, а не в кармане

**choco** (папка `clothes`)
```
chocolate brown chef jacket with golden buttons, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**choco-rabbit** (папка `extra`)
```
large glossy chocolate rabbit statue with a golden ribbon, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 15. Флорист
Шутка: Семечки закручены по числам Фибоначчи. Пересчитай

**florist** (папка `clothes`)
```
sage green florist apron with flowers in the pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**sunflower** (папка `extra`)
```
giant sunflower in a clay pot, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 16. Водолаз
Шутка: Десять метров вниз, и плюс одна атмосфера

**diver** (папка `clothes`)
```
vintage canvas diving suit with a heavy brass collar plate, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**octopus** (папка `extra`, живое)
```
cute purple octopus holding a pearl, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 17. Фокусник
Шутка: Угадать карту из 36: шанс один к тридцати шести. Или фокус

**magician** (папка `clothes`)
```
black magician tailcoat with a purple satin cape, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**rabbit-hat** (папка `extra`, живое)
```
black top hat with a white rabbit peeking out, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 18. Диджей
Шутка: Нота ля: 440 колебаний в секунду. Соседи считают

**dj** (папка `clothes`)
```
shiny silver bomber jacket with neon stripes, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**turntable** (папка `extra`)
```
dj turntable console with glowing colorful buttons, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 19. Балерина
Шутка: Прижала крылья и крутится быстрее. Момент импульса

**ballet** (папка `clothes`)
```
pale pink ballet bodice with a fluffy tulle tutu, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**music-box** (папка `extra`)
```
open golden music box with a pair of pink ballet shoes, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 20. Футболист
Шутка: Крученый гол. Спасибо эффекту Магнуса

**football** (папка `clothes`)
```
red and white football jersey, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**golden-boot** (папка `extra`)
```
golden football boot trophy on a stand with a ball, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 21. Сумоист
Шутка: Низкий центр тяжести. Сдвинуть невозможно

**sumo** (папка `clothes`)
```
wide dark blue japanese kimono robe with white wave pattern, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**ramen** (папка `extra`)
```
enormous bowl of ramen noodles with an egg and chopsticks, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 22. Каскадёр
Шутка: Дальше всего летят под сорок пять градусов. Без ветра

**stunt** (папка `clothes`)
```
black and orange stunt rider leather suit with stars, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**cannon** (папка `extra`)
```
red circus cannon with golden wheels, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 23. Рок-звезда
Шутка: Зажал струну посередине: нота на октаву выше

**rock** (папка `clothes`)
```
black leather jacket with metal studs and pins, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**guitar** (папка `extra`)
```
red lightning shaped electric guitar, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 24. Кинорежиссёр
Шутка: 24 кадра в секунду, и физика выглядит красиво

**director** (папка `clothes`)
```
dark turtleneck sweater with a mustard silk scarf, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**film-award** (папка `extra`)
```
golden film award statuette in the shape of a movie camera, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 25. Банкир
Шутка: Под десять процентов вклад удвоится лет за семь. Сложный процент

**banker** (папка `clothes`)
```
navy pinstripe three-piece suit with a golden watch chain, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**piggy** (папка `extra`)
```
giant golden piggy bank overflowing with coins, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 26. Ювелир
Шутка: Блестит из-за полного внутреннего отражения

**jeweler** (папка `clothes`)
```
deep purple velvet waistcoat with a magnifying lens on a chain, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**diamond** (папка `extra`)
```
huge sparkling blue diamond on a red cushion, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 27. Сотрудник коллайдера
Шутка: Разгоняю протоны почти до скорости света. Крышку не открывать

**collider** (папка `clothes`)
```
white engineer jumpsuit with an orange reflective vest and a badge, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**jar-blackhole** (папка `extra`)
```
tiny swirling black hole trapped inside a glass jar, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 28. Директор зоопарка
Шутка: Вырастет вдвое: вес в восемь раз, а кости крепче лишь в четыре

**zoo** (папка `clothes`)
```
sandy safari jacket with many pockets and animal badges, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**baby-giraffe** (папка `extra`, живое)
```
tiny cute baby giraffe, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

### Уровень 29. Капитан пиратов
Шутка: Корабль плывёт, пока Архимед не против

**pirate** (папка `clothes`)
```
long dark red pirate captain coat with golden trim, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**parrot-chest** (папка `extra`, живое)
```
colorful parrot sitting on an open treasure chest full of gold, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 30. Космонавт
Шутка: Невесомость это вечное падение мимо Земли

**spacesuit** (папка `clothes`)
```
bright orange space suit with a wide metal neck ring and round patches, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**space-potato** (папка `extra`)
```
potato plant growing in a silver space pod, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 31. Укротитель драконов
Шутка: Огонь это теплопередача. Стой с наветренной стороны

**dragon** (папка `clothes`)
```
green dragon scale leather armor with brass buckles, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**baby-dragon** (папка `extra`, живое)
```
small red baby dragon hatching from a cracked egg, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

### Уровень 32. Золотой дворник
Шутка: Прошёл всю лестницу и вернулся к метле. Теперь по любви

**gold-apron** (папка `clothes`)
```
luxurious golden work apron with diamonds on the pocket, empty clothing laid flat, symmetrical front view, round collar opening at the top, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**diamond-broom** (папка `extra`)
```
magnificent golden broom with a handle covered in diamonds, tilted, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```
