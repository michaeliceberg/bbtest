# Промпт Leonardo с двумя референсами: котик ест из миски одной картинкой

Идея: вместо кадров «котик отдельно, миска отдельно» просим сразу **котика над миской с рыбкой** одной картинкой. Тогда голова, миска и рыбка согласованы, ничего не надо совмещать в коде.

Модель **FLUX.1 Kontext** (или Nano Banana / Gemini в Leonardo), в **Add Image** два референса:

1. **Референс 1, котик:** `docs/hangar/leonardo/cat-eat-down.jpg` (лицо, цвета, контуры, поза боком вправо).
2. **Референс 2, миска:** `docs/hangar/leonardo/cat-bowl.png` (металлическая миска; рыбку можно приложить третьей картинкой `public/hangar/life/cat-fish.webp`, если модель принимает три).

Сила референсов: 0.8–0.9 для котика, 0.7 для миски. Фон розовый, вырежу сам.

Negative / Avoid:

```
paws inside the bowl, paws on the bowl, tongue out, fish outside the bowl, fish floating, fish sticking out over the rim, text, letters, human, hands, clothes, collar, multiple cats, background scenery, floor, shadow on the ground, cropped ears, blurry, photo, realistic, 3D render, blood
```

## Вариант A: голова опущена, ест (`cat-eat-bowl-down.jpg`)

```
the small scruffy ginger tabby cat from reference image 1, exactly the same face, colours, white paws and outlines, eating from the metal pet bowl from reference image 2, exactly the same bowl; strict side view, cat facing right, sitting behind the bowl so the bowl is in front of its chest, head lowered right over the opening of the bowl, snout just above a whole grey fish lying fully inside the bowl, mouth closed and chewing, eyes half closed with a content look, both front paws standing flat on the ground to the left of the bowl, outside it, not touching it, the bowl stands completely on the ground in front of the cat, the whole fish lies inside the bowl below the rim, the same art style as the references: cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single group, full view, centered, isolated on a flat solid pure magenta background #FF00FF, no text, no shadow on the ground
```

## Вариант B: голова поднята, жуёт (`cat-eat-bowl-up.jpg`)

То же, но замените фразу про голову на: `head raised and level above the bowl, chewing happily with the mouth closed, eyes closed in bliss with a small smile, the fish with one bite taken out of it lies inside the bowl`.

## Вариант C: облизывается (`cat-eat-bowl-lick.jpg`)

То же, но: `head raised a little above the bowl, licking its lips with the tongue curled up to the nose, eyes happy, a fish skeleton with just a bit of meat lies inside the bowl`.

Сохранять в `docs/hangar/leonardo/`, пришлите картинки: вырежу фон и подключу вместо трёх кадров котика и отдельной миски (в коде тогда `MealBowl` для рыбки не нужна).
