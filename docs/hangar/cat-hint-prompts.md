# Промпты Leonardo: котик-подсказчик

Каждый блок — **полный промпт**, копируй целиком. Настройки: модель **FLUX.1 Kontext**, **Add Image =
`docs/hangar/leonardo/cat-sit.webp`**, сила 0.7–0.8 (котик тот же, а поза и реквизит новые), формат 1:1, 4 варианта,
Prompt Enhance выключить. Фон розовый, вырезаю сам. Сохранять в `docs/hangar/leonardo/<имя>.jpg` или присылать в чат.

Negative Prompt (если у модели есть поле):

```
text, letters, numbers, watermark, speech bubble, human, multiple cats, realistic photo, 3D render, background scenery, cropped ears, white border, drop shadow, scary
```

Если котик вышел другим (цвет, уши) — поднять силу. Если поза не меняется и реквизит не появляется — опустить до 0.6.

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
