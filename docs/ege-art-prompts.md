# Промпты Leonardo: картинки под задания ЕГЭ в стиле предметов профессий (2026-12-12)

Без Мигеля и без персонажей: **один предмет** (или маленькая композиция предметов) по теме номера, как вещи уровней в `docs/avatars/ready-prompts.md`.
Для карточки условия «Стекло с номером» (`/test-ege-card`). Настройки как у предметов: 1:1, 4 варианта, Prompt Enhance выключен, референс не нужен.
Правило из ready-prompts: описываем только то, что хотим увидеть; слов «goose», «head», «face» и «no …» в промпте нет.

Negative Prompt (тот же, что у предметов):

```
sticker, die-cut, white border, white outline, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, beak, neck, skin, text, letters, watermark, realistic, photo, 3d render
```

Цифры и буквы на предметах Leonardo рисует плохо, поэтому в промптах их нет; нужные знаки (знак вопроса, цифры на кубиках) дорисуем сами. Фон зелёный, для зелёных предметов смените на пурпурный (замените хвост промпта на `... bright magenta #FF00FF background`). Файлы: `docs/ege-art/raw/<имя>.png`.

**geo-triangle** (№1, Планиметрия (база))
```
wooden protractor and a ruler crossed over a bright blue triangle with a marked angle arc, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**vectors** (№2, Векторы)
```
two thick glowing arrows meeting at a point with a dashed parallelogram between them, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**solids** (№3, Стереометрия (база))
```
wooden cube stacked next to a yellow pyramid and a small cylinder, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**dice-coin** (№4, Вероятность)
```
big white die with a gold coin leaning on it and two playing cards fanned out, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**prob-tree** (№5, Вероятность, сложная)
```
small wooden probability tree with three branches ending in a coin, a die and a card, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**balance-scale** (№6, Уравнения)
```
brass balance scale with a wooden crate with a question mark on each pan, slightly tilted, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**magnifier-formula** (№7, Вычисления и преобразования)
```
jeweler magnifying glass held over a parchment card with a simple fraction and a root sign, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**tangent-hill** (№8, Производная и график)
```
smooth curved hill line with a straight tangent line touching it at one dot, small toboggan on the slope, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**gear-gauge** (№9, Прикладная задача, формулы)
```
brass pressure gauge with a needle next to two interlocked gears and a wrench, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**train-stopwatch** (№10, Текстовая задача)
```
toy steam train with a big stopwatch beside it and a small toy boat, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**wave-axes** (№11, Графики функций)
```
coordinate axes with a smooth bright wave curve and a parabola crossing it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**peak-flag** (№12, Максимумы и минимумы)
```
mountain-shaped curve with a small red flag planted on the top peak and a valley dip beside it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**detective-scroll** (№13, Уравнение (часть 2))
```
huge magnifying glass lying on an unrolled scroll with a long equation, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**glass-cube** (№14, Стереометрия (часть 2))
```
transparent glass cube with visible edges and a diagonal, a pencil compass leaning on it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**number-line** (№15, Неравенства)
```
wooden number line made of planks with a dot, an open circle and a long arrow pointing right, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**bank-gold** (№16, Финансовая (кредиты, вклады))
```
small classic bank building with columns behind a heap of gold coins and a top hat on the pile, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**compass-circle** (№17, Планиметрия (часть 2))
```
big drawing compass above a circle with an inscribed triangle, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**control-panel** (№18, Параметр)
```
retro control panel with a big knob, three sliders and a small screen showing a graph, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**digit-cubes** (№19, Числа и их свойства)
```
tall wobbly stack of wooden cubes with different digits on them and one more cube on top, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

