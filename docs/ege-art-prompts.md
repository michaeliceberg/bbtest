# Промпты Leonardo: картинки под задания ЕГЭ в стиле предметов профессий (2026-12-12)

Без Мигеля и без персонажей: **один предмет** (или компактная композиция предметов) по теме номера, как вещи уровней в `docs/avatars/ready-prompts.md`.
Для карточки условия «Стекло с номером» (`/test-ege-card`). Настройки как у предметов: 1:1, 4 варианта, Prompt Enhance выключен, референс не нужен.
Темы взяты из справочника заданий (`lib/egeHandbook.ts`, 19 заданий), на картинке то, что реально встречается в задаче этого номера.
Правило из ready-prompts: описываем только то, что хотим увидеть; слов «goose», «head», «face» и «no …» нет.

Negative Prompt (тот же, что у предметов):

```
sticker, die-cut, white border, white outline, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, beak, neck, skin, text, letters, watermark, realistic, photo, 3d render
```

Цифр и букв на предметах Leonardo рисует плохо, поэтому их в промптах нет; нужные знаки дорисуем сами. Фон зелёный; если предмет получается зелёным, замените хвост промпта на `bright magenta #FF00FF background`. Сложные композиции (13, 14, 18) могут сыпаться: генерируйте по 8 вариантов и берите самый чистый, либо упрощайте до одного предмета.

**triangle-circle** (№1: Планиметрия: треугольник, прямоугольный треугольник, окружность)
```
sheet of squared notebook paper with a large triangle drawn on it, a small right-angle square mark in one corner, a circle with an inscribed angle drawn next to it, a pencil, a ruler and a protractor lying on top, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**vectors-grid** (№2: Векторы в координатах)
```
squared grid with two bold arrows starting from one point, one pointing right and up, the other pointing up, a dashed parallelogram completing them, and a small right-angle mark between the arrows, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**solids-water** (№3: Стереометрия: объёмы и площади)
```
tall glass jar with water and a metal cube lowered into it, a water level mark rising, next to a cone and a sphere standing side by side, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**dice-coin-cards** (№4: Вероятность)
```
two white dice, a gold coin standing on its edge and three playing cards fanned out, a small bag of colored marbles beside them, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**prob-tree-switch** (№5: Вероятность сложных событий)
```
small wooden probability tree with two levels of branches, a coin at the first fork, a lightbulb and a toggle switch at the ends, as an electrical circuit with two parallel branches, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**equation-tools** (№6: Уравнения: квадратные, показательные, логарифмические, тригонометрические)
```
brass balance scale with a crate on each pan, a parabola-shaped arch above it, and a small unit circle disc leaning against the stand, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**formula-cards** (№7: Вычисления и преобразования: степени, логарифмы, тригонометрия)
```
three parchment cards arranged in a fan: one with a root sign and a fraction, one with a logarithm-shaped curl, one with a unit circle, a magnifying glass lying on the cards, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**tangent-graph** (№8: Производная: касательная и график)
```
squared graph with a smooth curve, a straight tangent line touching the curve at one dot, a dashed right triangle under the tangent showing rise and run, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**formula-machine** (№9: Прикладные задачи с формулой)
```
small cartoon machine with a gauge, a pressure dial and a spring on one side, a thermometer and a stopwatch hanging on its side, a clipboard with a blank formula sheet leaning on it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**rail-river-mix** (№10: Текстовые задачи: движение, работа, смеси)
```
toy boat on a wavy river with a current arrow, a toy train on a short track behind it, a beaker with two colored liquids being mixed, a stopwatch in front, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**function-graphs** (№11: Графики функций: прямая, парабола, гипербола)
```
squared graph with three curves crossing it: a straight line, a parabola opening upward and a hyperbola with two branches, with dots on the grid nodes, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**max-min-curve** (№12: Наибольшее и наименьшее значение функции)
```
squared graph with a smooth curve having one hill and one valley on a marked segment, a red dot on the highest point and a blue dot on the lowest point, two short vertical bars marking the ends of the segment, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**trig-circle-roots** (№13: Уравнение с отбором корней)
```
large unit circle with a bold arc marking a segment of the circle, several colored dots on the circle at selected angles, a long number-line strip below it with the same dots, a magnifying glass over one dot, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**section-pyramid** (№14: Стереометрия: сечение, угол, расстояние)
```
glass pyramid with a square base and visible edges, a translucent colored plane cutting through it forming a triangle section, dashed height line and a right-angle mark at the base, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**interval-line** (№15: Неравенства: показательные, логарифмические, дробно-рациональные)
```
long number line with several dots, some filled and some open, shaded intervals in different colors between them, arcs of signs plus and minus drawn above the line as little hills and valleys, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**bank-credit** (№16: Финансовая задача: кредит и вклад)
```
classic bank building with columns, a stack of gold coins growing step by step into a tower of ascending height in front of it, a small calendar and a calculator beside the stack, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**circles-triangle** (№17: Планиметрия: окружности, треугольник, четырёхугольник)
```
two intersecting circles with a triangle inscribed in one of them and a quadrilateral in the other, a few segments drawn inside, a compass and a ruler resting beside the drawing, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**param-graph** (№18: Задача с параметром)
```
coordinate plane with a circle and several parallel straight lines sliding across it, one line touching the circle at a single point, and a hand lever with a slider next to the plane, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**numbers-board** (№19: Теория чисел: делимость, прогрессии, числа на доске)
```
small chalkboard on legs with a row of colored number cubes in front of it growing in size, a stack of cards with different digits, and a simple staircase of cubes showing a progression, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

