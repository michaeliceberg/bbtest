# Промпты для Leonardo: детали аватарок-гусей

Каждый промпт = строка ниже + общий хвост (вставляется в конец). Генерировать **по одной детали**, 1:1, без референса гуся.
Результат класть в `docs/avatars/raw/<слот>/<имя>.png`, потом `python3 docs/avatars/tools/fit_part.py <слот> <файл> [rare|epic]`.

## Общий хвост (в конец каждого промпта)
```
, cartoon game sticker, single object centered, thick clean black outline, flat cel shading with one soft highlight, bold saturated colors, kid-friendly mobile game style, flat solid pure magenta background #FF00FF, no text, no characters, no hands, no shadow
```
Важно: в самой детали не должно быть пурпурного/розового цвета (скрипт его вырезает). Негативный промпт: `magenta, pink, bird, body, face, text, watermark`.

## hat (шапки, вид спереди)
- `ushanka-snow`: winter ushanka fur hat with ear flaps and a small snowflake badge, front view
- `wizard-stars`: tall pointed wizard hat, deep blue with golden stars and a slightly bent tip, front view
- `graduate`: graduation mortarboard cap with a golden tassel, front view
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
Референс гуся (`docs/miguel/miguel-base-leonardo.jpg`) для деталей **не нужен**: они рисуются как отдельные предметы. Скрипт сам ставит их
на голову по якорю. Референс пригодится только для одежды, если Leonardo рисует её не под птичью шею: тогда включить Image Guidance
с этим файлом и подчеркнуть в промпте «worn by a long-necked goose».
