# Промпты Leonardo: котик-подсказчик

Каждый блок — **полный промпт**, копируй целиком. Настройки: модель **FLUX.1 Kontext**, **Add Image =
`docs/hangar/leonardo/cat-sit.webp`**, сила 0.7–0.8 (котик тот же, а поза и реквизит новые), формат 1:1, 4 варианта,
Prompt Enhance выключить. Фон розовый, вырезаю сам. Сохранять в `docs/hangar/leonardo/<имя>.jpg` или присылать в чат.

Negative Prompt (если у модели есть поле):

```
text, letters, numbers, watermark, speech bubble, human, multiple cats, realistic photo, 3D render, background scenery, cropped ears, white border, drop shadow, scary
```

Если котик вышел другим (цвет, уши) — поднять силу. Если поза не меняется и реквизит не появляется — опустить до 0.6.

## Версия 2: боевой и харизматичный котик (2026-12-05)

Принято из первой партии: `cat-hint-hungry` (миска и вилка) и `cat-hint-used` (ночная шапочка на учебнике), подключены в окне.
Остальное вышло «милым и скучным»: сидит ровно и смотрит. Что меняем:
- **силу Image Guidance опустить до 0.45–0.55**, иначе поза копируется с сидячего котика;
- в каждом промпте — действие в разгаре, сильная эмоция и ракурс.

Negative Prompt: `sitting calmly, neutral face, static pose, text, letters, numbers, watermark, speech bubble, human, multiple cats, realistic photo, 3D render, background scenery, white border, blood, real weapons`

| Файл | Кто | Куда | Реплика |
|---|---|---|---|
| `cat-hero-radio` | радист | сыт, готов подсказать | «Приём, приём! Передаю правильные ответы» |
| `cat-hero-burglar` | грабитель | подсказку открыли | «Вынес прямо из сейфа составителей» |
| `cat-hero-rope` | агент на тросе | сыт, второй вариант | «Миссия выполнима. Только тихо» |
| `cat-hero-smuggler` | контрабандист | не хватает гемов | «Товар есть. Гемы есть?» |
| `cat-hero-commander` | командир с рупором | про запас | «В атаку на дискриминант!» |
| `cat-hero-scientist` | безумный учёный | про запас | «Оно решилось! ОНО РЕШИЛОСЬ!» |
| `cat-hero-hacker` | хакер | про запас | «Взломал логарифм за три мяу» |
| `cat-hero-pilot` | лётчик | про запас | «Доставляю формулу с воздуха» |
| `cat-hero-rocker` | рок-звезда | про запас | «Это хит: синус, косинус, тангенс» |
| `cat-hero-pirate` | пират | про запас | «Карта сокровищ. Крестиком отмечен икс» |

**cat-hero-radio**
```
wild ginger tabby cat with one bent ear, white paws and fierce green eyes, war movie radio operator crouching over a battered field radio, huge headphones sliding off, one paw pressing them to the ear, the other paw hammering a morse key at furious speed, mouth wide open shouting urgently, fur standing on end, sparks and zigzag signal waves bursting from a bent antenna, dented army helmet, dramatic low angle, dynamic action pose, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-burglar**
```
wild ginger tabby cat with one bent ear, white paws and sly green eyes, cartoon cat burglar sneaking on tiptoes in mid step, black eye mask, black and white striped shirt, black beanie, a bulging sack over the shoulder overflowing with paper scrolls, wicked toothy grin, glancing back over the shoulder, tail curled like a hook, exaggerated sneaky pose, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-rope**
```
wild ginger tabby cat with one bent ear, white paws and intense green eyes, secret agent hanging upside down from a rope tied around the belly, limbs spread flat in the air, black turtleneck, night vision goggles pushed up on the forehead, a stolen paper scroll clenched in the teeth, wide eyed tense expression, a single flying sweat drop, dramatic foreshortening, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-smuggler**
```
wild ginger tabby cat with one bent ear, white paws and narrowed green eyes, shady street dealer leaning toward the viewer, long dark coat held wide open with rolled cheat sheets strapped inside, fedora pulled low over one eye, one gold tooth in a crooked smirk, one eyebrow raised high, paw rubbing fingers together asking for payment, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-commander**
```
wild ginger tabby cat with one bent ear, white paws and blazing green eyes, battle commander leaping forward off a pile of textbooks, roaring into a red megaphone, other paw thrusting a giant pencil forward like a sabre, red bandana tails flying, war paint stripes on the cheeks, heroic dynamic diagonal pose, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-scientist**
```
wild ginger tabby cat with one bent ear, white paws and huge manic green eyes, mad scientist with both paws raised in triumph, fur frizzed and singed, soot on the face, cracked goggles on the forehead, torn white lab coat, a bubbling flask exploding with green smoke, enormous open mouth laugh, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-hacker**
```
wild ginger tabby cat with one bent ear, white paws and glowing green eyes, hacker hunched over a battered laptop, black hoodie, paws blurred from furious typing, devilish grin lit by green screen light, tangled cables, an energy drink can tipping over, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-pilot**
```
wild ginger tabby cat with one bent ear, white paws and daring green eyes, ace pilot bursting forward in a tiny patched cardboard airplane, leather flight cap and goggles, long scarf whipping in the wind, whiskers blown back, fearless wide grin, thumb up, strong perspective toward the viewer, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-rocker**
```
wild ginger tabby cat with one bent ear, white paws and wild green eyes, rock star sliding on the knees, shredding an electric guitar made from a wooden school ruler, studded leather jacket, spiky mohawk fur, tongue out, eyes squeezed with passion, small lightning bolts around, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
```

**cat-hero-pirate**
```
wild ginger tabby cat with one bent ear, white paws and one fierce green eye, pirate captain with an eye patch and a battered tricorn hat, one foot stomping on a treasure chest full of paper scrolls, brandishing a giant drawing compass like a cutlass, roaring laugh showing fangs, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, single character, full view, flat solid pure magenta #FF00FF background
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
