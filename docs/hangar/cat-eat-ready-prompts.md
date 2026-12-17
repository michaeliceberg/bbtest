# Готовые промпты Leonardo: котик ест аккуратно (копировать целиком)

Сейчас котик сидит одной позой `cat-eat.webp` с высунутым языком, лапами в миске. В коде (с 2026-12-17) он уже плавно кивает головой, миска стоит поверх его лап, еда лежит внутри миски. Чтобы выглядело, что он правда ест, нужны **3 кадра** с лапами **на полу рядом с миской** (не в ней). Модель **FLUX.1 Kontext**, в **Add Image** — `public/hangar/life/cat-eat.webp`, сила **0.8–0.9**. Фон розовый (вырежу сам). Миску и еду не рисуем: они отдельными слоями.

Negative / Avoid, если поле есть:

```
bowl, dish, plate, food, fish, text, letters, human, hands, clothes, collar, multiple cats, background scenery, floor, cropped ears, blurry, photo, realistic, 3D render, blood, crying
```

Имена файлов: `cat-eat-down.jpg`, `cat-eat-up.jpg`, `cat-eat-lick.jpg`, сохранять в `docs/hangar/leonardo/`.

## 1. Голова опущена к миске, жуёт (`cat-eat-down.jpg`)

```
the same small scruffy ginger tabby cat, big round green eyes, white paws and white chest, one ear slightly bent, thin tail with a white tip, exactly the same face, colours and outlines as the reference image; sitting, strict side view, facing right, head lowered forward and down as if eating from a bowl in front of it, mouth closed and chewing, cheeks slightly puffed, eyes half closed with a content look, both front paws flat on the ground behind the head, close to the body, not reaching forward, no tongue visible, no bowl, no food, in the same art style as the reference image: cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single object, full view, centered, isolated on a flat solid pure magenta background #FF00FF, no text, no shadow on the ground
```

## 2. Голова поднята, жуёт (`cat-eat-up.jpg`)

```
the same small scruffy ginger tabby cat, big round green eyes, white paws and white chest, one ear slightly bent, thin tail with a white tip, exactly the same face, colours and outlines as the reference image; sitting, strict side view, facing right, head raised and level, chewing happily with the mouth closed, eyes closed in bliss with a small smile, both front paws flat on the ground close to the body, no tongue visible, no bowl, no food, in the same art style as the reference image: cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single object, full view, centered, isolated on a flat solid pure magenta background #FF00FF, no text, no shadow on the ground
```

## 3. Облизывается (`cat-eat-lick.jpg`)

```
the same small scruffy ginger tabby cat, big round green eyes, white paws and white chest, one ear slightly bent, thin tail with a white tip, exactly the same face, colours and outlines as the reference image; sitting, strict side view, facing right, head slightly raised, a small pink tongue licking its nose, eyes happy and open, both front paws flat on the ground close to the body, no bowl, no food, in the same art style as the reference image: cartoon illustration, thick uneven dark-brown outlines, muted dusty colours, flat cel shading with soft texture, slightly worn comic look, single object, full view, centered, isolated on a flat solid pure magenta background #FF00FF, no text, no shadow on the ground
```

## Что дальше

Когда картинки будут готовы: вырезать фон, сохранить как `public/hangar/life/cat-eat-down.webp`, `cat-eat-up.webp`, `cat-eat-lick.webp`, прислать размеры. Я подключу их циклом: вниз (ест) → вверх (жуёт) → вниз → лизнул, вместе с кивком.
