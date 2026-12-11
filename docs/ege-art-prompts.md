# Промпты Leonardo: картинки под задания ЕГЭ в стиле предметов профессий (2026-12-12)

Без Мигеля и без персонажей: **один предмет** (или компактная композиция) по теме номера, как вещи уровней в `docs/avatars/ready-prompts.md`.
Для карточки условия «Стекло с номером» (`/test-ege-card`). Настройки: 1:1, 4 варианта, Prompt Enhance выключен, референс не нужен.
Содержание номеров — по `lib/egeHandbook.ts`. **Без метафор** (весов, санок и т.п.): на картинке сами уравнения, графики, фигуры, таблицы.

**Про текст.** Leonardo пишет формулы «псевдознаками»: похоже на мел или рукопись, но не точно. Для карточки это нормально (читается как «уравнения на доске»); если нужна точная формула, дорисуем поверх сами. Поэтому в Negative слов `text, letters` нет.

Negative Prompt:

```
sticker, die-cut, white border, white outline, frame, drop shadow, cast shadow, floor shadow, face, head, eyes, bird, duck, goose, character, person, mannequin, hands, body, beak, neck, skin, watermark, logo, realistic, photo, 3d render
```

Фон зелёный; если предмет получается зелёным (доска!), замените хвост промпта на `bright magenta #FF00FF background`. Доски лучше всегда делать на пурпурном. Для №14 и №18 генерируйте по 8 вариантов и берите самый чистый.

**triangle-circle** (№1: Планиметрия)
```
sheet of squared notebook paper with a large triangle, a small square mark at its right angle, arcs marking angles, and a circle with an inscribed triangle next to it, a ruler and a protractor lying on the sheet, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**vectors-grid** (№2: Векторы)
```
squared grid with two bold arrows starting from one point, one pointing right and up, the other pointing up, a dashed parallelogram completing them, small square mark between the arrows, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**solids** (№3: Стереометрия)
```
cube, cylinder, cone, pyramid and sphere standing in a row, with dashed height lines, a right-angle mark at each base and thin dimension arrows along the edges, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**dice-coin-cards** (№4: Вероятность)
```
two white dice, a gold coin standing on its edge, three playing cards fanned out and a small bag of colored marbles, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**prob-tree** (№5: Вероятность сложных событий)
```
dark green school chalkboard with a wooden frame with a chalk drawing of a probability tree: two levels of branches, fractions written on every branch, small circles at the ends, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**equations-board** (№6: Уравнения)
```
dark green school chalkboard with a wooden frame with several handwritten chalk equations in a column: a quadratic equation with a square, an equation with a power of two, an equation with a logarithm, an equation with sine, a square root equation, a chalk box and a duster on the ledge, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**expressions-board** (№7: Вычисления и преобразования)
```
dark green school chalkboard with a wooden frame with handwritten chalk expressions: a big square root, a fraction, a power with a negative exponent, a logarithm with a base, a sine of an angle in pi, the equals sign and a number at the end, chalk and a duster on the ledge, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**tangent-graph** (№8: Производная)
```
white squared notebook page with a hand-drawn coordinate graph: a smooth curve shaped like a gentle hill rising from left to right, one straight line that only touches the curve at a single marked dot and then moves away from it on both sides, a dashed right triangle under that straight line with a short horizontal side and a vertical side, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**formula-sheet** (№9: Прикладные задачи)
```
notebook sheet with a handwritten physics formula in a frame, a column of given values below it and a number substituted in, a pocket calculator and a pencil lying on the sheet, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**word-problem-sheet** (№10: Текстовые задачи)
```
notebook sheet with a hand-drawn table of three columns and two rows, and above it a diagram of a straight road with two arrows moving towards each other from both ends, a stopwatch lying on the sheet, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**function-graphs** (№11: Графики функций)
```
squared graph with three curves crossing it: a straight line, a parabola opening upward and a hyperbola with two branches, bold dots on the grid nodes, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**max-min-curve** (№12: Наибольшее и наименьшее значение)
```
squared graph with a smooth curve having one hill and one valley on a marked segment, a red dot on the highest point, a blue dot on the lowest point, two short vertical bars marking the ends of the segment, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**trig-circle-roots** (№13: Уравнение с отбором корней)
```
dark green school chalkboard with a wooden frame with a big chalk unit circle, a bold arc of the circle marked, colored dots on the circle at chosen angles, a handwritten trigonometric equation above it, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**section-pyramid** (№14: Стереометрия: сечение, угол, расстояние)
```
glass pyramid with a square base and visible edges, a translucent colored plane cutting it into a triangle section, a dashed height line and a right-angle mark at the base, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**inequality-line** (№15: Неравенства)
```
dark green school chalkboard with a wooden frame with a handwritten inequality with a logarithm, below it a number line with filled and open dots and shaded intervals, arcs of plus and minus signs above the line, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

**credit-table** (№16: Финансовая задача)
```
notebook sheet with a hand-drawn table of three columns and many rows where the numbers in the first column descend row by row, a growing stack of gold coins on one side, a calendar and a pocket calculator lying on the sheet, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**circles-triangle** (№17: Планиметрия: окружности и треугольники)
```
two intersecting circles with a triangle inscribed in one of them and a quadrilateral in the other, segments drawn inside, a compass and a ruler beside the drawing, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**param-graph** (№18: Задача с параметром)
```
white squared notebook page with a hand-drawn coordinate graph: one circle centered at the crossing of the two axes, and three straight diagonal parallel lines at the same slope, the middle line crossing the circle at two points, the upper line touching the circle at exactly one point, the lower line far outside the circle, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright green #00FF00 background
```

**numbers-board** (№19: Теория чисел)
```
dark green school chalkboard with a wooden frame with a chalk row of numbers forming a progression, the words of divisibility drawn as small arrows between numbers, a column of numbers added up with a line beneath, chalk and a duster on the ledge, full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright magenta #FF00FF background
```

