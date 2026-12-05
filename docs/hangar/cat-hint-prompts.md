# Промпты Leonardo: котик-подсказчик

Каждый блок — **полный промпт**, копируй целиком. Настройки: модель **FLUX.1 Kontext**, **Add Image =
`docs/hangar/leonardo/cat-sit.webp`**, сила 0.7–0.8 (котик тот же, а поза и реквизит новые), формат 1:1, 4 варианта,
Prompt Enhance выключить. Фон розовый, вырезаю сам. Сохранять в `docs/hangar/leonardo/<имя>.jpg` или присылать в чат.

Negative Prompt (если у модели есть поле):

```
text, letters, numbers, watermark, speech bubble, human, multiple cats, realistic photo, 3D render, background scenery, cropped ears, white border, drop shadow, scary
```

Если котик вышел другим (цвет, уши) — поднять силу. Если поза не меняется и реквизит не появляется — опустить до 0.6.

## Переделать: обычный торговец (2026-12-06)

На прежней картинке у котика две передние лапы на полу и ещё две руки в пальто. Add Image = `cat-sit.webp`, сила 0.7,
в Negative Prompt добавить `extra limbs, five legs, extra paws`. Файл `cat-hint-dealer`.

```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, standing upright on two hind legs like a person, exactly two arms and two legs, wearing an oversized brown trench coat and a small hat, one paw in the pocket, the other paw holding one side of the coat open to show neat rolled paper scrolls inside, one eyebrow raised, charming sly half smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

## Костюмы для толстого котика (2026-12-05)

Настройки как в версии 3, но **Add Image = толстый котик**, сила 0.7:
пухлый (`-fat1`) — `docs/hangar/leonardo/cat-sit-fat1.jpg`, шарик (`-fat2`) — `docs/hangar/leonardo/cat-sit-fat2.jpg`.
Negative Prompt тот же плюс `thin, slim, skinny`. Файл: `cat-hint-<костюм>-fat1` / `-fat2`.
Готовые картинки вносятся в `FAT_PICS` в `lib/catHintPics.ts`; пока их нет, толстый котик показывается в обычной сидячей позе.

**cat-hint-radio-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, sitting next to a small old field radio, big headphones on, one paw holding a headphone to the ear, the other paw tapping a morse key, excited happy eyes, small open smile, little curved signal lines above the antenna, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-radio-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, sitting next to a small old field radio, big headphones on, one paw holding a headphone to the ear, the other paw tapping a morse key, excited happy eyes, small open smile, little curved signal lines above the antenna, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-wizard-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, wearing a tiny top hat and a short purple cape, pulling a paper scroll out of a second hat with a flourish, proud wink, a few tiny sparkles, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-wizard-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, wearing a tiny top hat and a short purple cape, pulling a paper scroll out of a second hat with a flourish, proud wink, a few tiny sparkles, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-scientist-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, holding a small bubbling flask with both paws, a puff of green smoke, soot spot on the nose, amazed eyes, delighted open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-scientist-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, holding a small bubbling flask with both paws, a puff of green smoke, soot spot on the nose, amazed eyes, delighted open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-captain-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, squeezed into a small cardboard box as in a ship, the box bulging at the sides, small captain cap, looking through a paper spyglass, confident happy grin, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-captain-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, squeezed into a small cardboard box as in a ship, the box bulging at the sides, small captain cap, looking through a paper spyglass, confident happy grin, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-burglar-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, sneaking on tiptoes, soft black eye mask and a little black beanie, a small sack full of paper scrolls over the shoulder, one paw raised to the lips asking to keep quiet, playful wink, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-burglar-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, sneaking on tiptoes, soft black eye mask and a little black beanie, a small sack full of paper scrolls over the shoulder, one paw raised to the lips asking to keep quiet, playful wink, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-dealer-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, wearing a brown trench coat that barely closes around the belly and a small hat, holding one side of the coat open to show neat rolled paper scrolls inside, charming sly half smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-dealer-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, wearing a brown trench coat that barely closes around the belly and a small hat, holding one side of the coat open to show neat rolled paper scrolls inside, charming sly half smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-hungry-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, sitting with a fork in one paw and an empty food bowl in front, hopeful pleading eyes, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-hungry-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, sitting with a fork in one paw and an empty food bowl in front, hopeful pleading eyes, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-used-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, lying asleep on a thick closed book, wearing a soft striped night cap, peaceful smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-used-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, lying asleep on a thick closed book, wearing a soft striped night cap, peaceful smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-pilot-fat1**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, chubby cat, squeezed into a tiny patched cardboard airplane that sags under the weight, leather flight cap and goggles, short scarf fluttering, one paw saluting, joyful open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-pilot-fat2**
```
the same ginger tabby cat with big green eyes, white paws and white chest, same face, same body shape and same fatness as in the reference image, extremely round, ball shaped cat, squeezed into a tiny patched cardboard airplane that sags under the weight, leather flight cap and goggles, short scarf fluttering, one paw saluting, joyful open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

## Версия 3: наш котик, но с характером (2026-12-05)

Версия 2 отклонена: коты вышли злыми и перестали быть нашим котиком. Принятые «миска» и «ночная шапочка» делались так, этого и держимся:
**FLUX.1 Kontext, Add Image = `docs/hangar/leonardo/cat-sit.webp`, сила 0.7**. Характер даём хитростью и действием (прищур, подмигивание, затея), без оскала.

Negative Prompt: `angry, aggressive, fangs, sharp teeth, shouting, attack, realistic fur, gritty, dark shading, text, letters, numbers, watermark, speech bubble, human, multiple cats, realistic photo, 3D render, background scenery, white border`

| Файл | Кто | Куда | Реплика |
|---|---|---|---|
| `cat-fun-radio` | радист | сыт, готов подсказать | «Приём! Ловлю правильные ответы» |
| `cat-fun-burglar` | грабитель | подсказку открыли | «Стащил прямо из сейфа составителей» |
| `cat-fun-rope` | агент на верёвочке | сыт, второй вариант | «Миссия выполнима. Только тихо» |
| `cat-fun-dealer` | торговец шпорами | не хватает гемов | «Есть отличная тема. Недорого» |
| `cat-fun-captain` | капитан | про запас | «Курс на пятёрку» |
| `cat-fun-scientist` | учёный | про запас | «Получилось! Кажется» |
| `cat-fun-wizard` | фокусник | про запас | «Следите за лапой: сейчас появится икс» |
| `cat-fun-pilot` | лётчик | про запас | «Доставка формул с воздуха» |

**cat-fun-radio**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, sitting next to a small old field radio, big headphones on, one paw holding a headphone to the ear, the other paw gently tapping a morse key, eyes wide with excitement as if just caught a secret message, small open smile, tip of the tongue out, three little curved signal lines above the antenna, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-burglar**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, sneaking on tiptoes, soft black eye mask and a little black beanie, a small sack full of paper scrolls over the shoulder, one paw raised to the lips asking to keep quiet, playful wink, sly closed smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-rope**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, hanging in a snug climbing harness around the belly and hips, the rope attached to the harness on the back, no rope anywhere near the neck or head, paws dangling in the air, little goggles on the forehead, a paper scroll held gently in the mouth, round surprised eyes, one small sweat drop, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-dealer**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, wearing an oversized brown trench coat and a small hat, holding one side of the coat open to show neat rolled paper scrolls inside, one eyebrow raised, charming sly half smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-captain**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, standing in a small cardboard box as in a ship, paper captain hat, looking through a rolled paper spyglass, one paw on the hip, confident happy grin, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-scientist**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, holding a small bubbling flask with both paws, a puff of green smoke, soot spot on the nose, fur slightly fluffed up on the head, round amazed eyes, delighted open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-wizard**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, wearing a small top hat and a short purple cape, pulling a paper scroll out of a second hat with a flourish, proud wink, a few tiny sparkles, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-fun-pilot**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws, white chest and one bent ear, same face and same proportions as in the reference image, sitting in a tiny patched cardboard airplane, leather flight cap and goggles, short scarf fluttering, one paw saluting, joyful open smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

---

Ниже — первая, спокойная партия.

## Окно «Вспомнить подсказку»: по состояниям

| Файл | Когда показывается | Реплика под картинкой |
|---|---|---|
| `cat-hint-ready` | сыт, готов подсказать | «Пс-с. Есть одна тема. Только преподу ни мяу» |
| `cat-hint-tell` | подсказку открыли | «Записывай, пока я добрый» |
| `cat-hint-hungry` | голодный | «Формулы вижу. Колбаску не вижу» |
| `cat-hint-used` | сегодня уже подсказал | «Профсоюз котов: одна подсказка в день» |
| `cat-hint-poor` | не хватает гемов | «Бесплатно только мурчу» |

**cat-hint-ready** (шепчет секрет)
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, leaning forward with one paw raised beside its mouth as if whispering a big secret, sly side glance, tiny round glasses slipped down to the tip of the nose, a rolled paper cheat sheet tucked under the tail, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-tell** (диктует с видом профессора)
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, standing on two hind legs on a stack of three old books, holding a long wooden pointer stick, oversized black square academic cap sliding over one ear, chin proudly raised, eyes half closed with great self importance, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-hungry** (подскажет за еду)
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, sitting and hugging an empty dented metal bowl to its chest, one eyebrow raised, offended bargaining expression, a fork held upright in one paw, tiny round glasses pushed up on the forehead, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-used** (рабочий день окончен)
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, lying on its back on an open textbook, wearing a striped sleeping cap and a sleep mask pushed halfway up, one eye peeking open, paws folded on the belly, a tiny teacup beside it, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-hint-poor** (касса закрыта)
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, sitting behind a tiny wooden box like a market stall, holding out an open paw for payment, the other paw guarding a rolled paper scroll, businesslike squint, green accountant visor on its head, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

## Лестница котика-репетитора (как уровни гуся-ученика)

Задел на будущее: котик растёт в звании от числа подсказок. Пока это только картинки и шутки, самой системы уровней нет.

| Ур. | Файл | Звание | Шутка |
|---|---|---|---|
| 1 | `cat-tutor-01` | Двоечник с задней парты | «Подскажу. Но я сам это списал» |
| 2 | `cat-tutor-02` | Хранитель шпаргалки | «Шпора греет лучше батареи» |
| 3 | `cat-tutor-03` | Староста подоконника | «Тишина! Идёт урок и тихий час» |
| 4 | `cat-tutor-04` | Репетитор за сметану | «Тариф: банка в час» |
| 5 | `cat-tutor-05` | Сыщик дискриминанта | «Икс прятался. Недолго» |
| 6 | `cat-tutor-06` | Доцент мур-мур наук | «Это очевидно. Мне. После обеда» |
| 7 | `cat-tutor-07` | Гуру дзен-интегралов | «Не ты решаешь задачу. Лапа решает» |
| 8 | `cat-tutor-08` | Академик диванной академии | «Нобелевку положите рядом с миской» |

**cat-tutor-01**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, slouching on a tiny school desk, paper airplane in one paw, a crooked backwards cap, ink blot on the nose, cheeky innocent grin, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-02**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, opening one side of an oversized trench coat to show many tiny folded paper notes pinned inside, looking over its shoulder suspiciously, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-03**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, sitting very upright with a red armband, ringing a small brass hand bell, strict puffed cheeks, a class register notebook under one paw, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-04**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, wearing a knitted brown cardigan and tiny round glasses, holding a stick of chalk, an open jar of white sour cream beside it, a dab of sour cream on its whiskers, pleased smile, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-05**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, wearing a checked deerstalker detective hat and short cape, peering through a huge magnifying glass so one eye looks enormous, a small bubble pipe in its mouth, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-06**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, wearing a tweed jacket with elbow patches and a crooked bow tie, wild frizzy fur on the head, holding a mug, a tall tilting pile of papers beside it, tired genius expression, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-07**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, floating in a meditation pose above a faded cushion, eyes closed in perfect calm, long thin white wise beard, a small ball of yarn and a wooden ruler orbiting around it, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```

**cat-tutor-08**
```
the same small scruffy ginger tabby kitten with big round green eyes, white paws and one bent ear, sprawled like royalty on a worn red velvet armchair, golden laurel wreath over one ear, a huge medal on a ribbon across the chest, a fish held like a sceptre, majestic lazy look, cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single character, full view, centered, flat solid pure magenta #FF00FF background
```
