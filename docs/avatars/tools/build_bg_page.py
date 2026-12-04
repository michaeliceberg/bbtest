# Промты фонов для профессий гуся: собирает docs/avatars/leonardo-backgrounds.html (кнопки копирования).
# Запуск: python3 docs/avatars/tools/build_bg_page.py. Оформление берётся из leonardo-ladder.html.
# Картинки складывать в docs/avatars/raw/bg/<имя>.jpg.
import html, os, re

HERE = os.path.dirname(os.path.abspath(__file__))

TAIL = ('scenery backdrop with interesting details on the left and right sides, calm simple open space in the middle, '
        'soft muted colors, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, '
        'empty scene, full bleed square illustration')
NEG = ('text, letters, numbers, watermark, logo, signature, people, person, character, animals, creature, mascot, '
       'photo, photorealistic, 3d render, blurry, frame, border, sticker, comic panels, big object in the center')

# уровень, имя файла, профессия, сцена
BG = [
    (1, 'janitor', 'Дворник', 'quiet city courtyard at early morning, brick walls, a street lamp, piles of yellow autumn leaves'),
    (2, 'pizza', 'Разносчик пиццы', 'cozy evening city street with a glowing pizzeria window, a parked delivery scooter, blue dusk sky'),
    (3, 'windows', 'Мойщик окон', 'side of a tall glass skyscraper high above the city, a hanging cleaning platform, orange sunset sky with clouds'),
    (4, 'gardener', 'Садовод', 'sunny vegetable garden with a wooden greenhouse, tomato bushes, watering cans, a picket fence'),
    (5, 'icecream', 'Мороженщик', 'seaside boardwalk with a striped ice cream cart, beach umbrellas, turquoise sea and summer sky'),
    (6, 'baker', 'Пекарь', 'warm old bakery interior with a brick oven glowing orange, wooden shelves full of bread loaves, flour sacks'),
    (7, 'fisher', 'Рыбак', 'wooden pier on a misty lake at dawn, a small rowing boat, reeds, fishing nets, pale blue water'),
    (8, 'barber', 'Парикмахер', 'retro barbershop interior with a red leather chair, round mirrors, a spinning striped barber pole, teal tiled wall'),
    (9, 'barista', 'Бариста', 'cozy coffee shop counter with a shiny espresso machine, hanging warm lamps, shelves with cups, dark green wall'),
    (10, 'beekeeper', 'Пчеловод', 'blooming meadow with colorful wooden beehives, tall wildflowers, rolling green hills, bright blue sky'),
    (11, 'taxi', 'Таксист', 'night city boulevard with glowing traffic lights, tall buildings with lit windows, wet asphalt reflections'),
    (12, 'fireman', 'Пожарный', 'fire station garage with a fire truck at the side, coiled hoses, a brass sliding pole, cool blue evening light'),
    (13, 'cheese', 'Сыровар', 'stone cheese cellar with wooden shelves full of round cheese wheels, a hanging lantern, deep blue shadows'),
    (14, 'choco', 'Шоколатье', 'chocolate workshop with copper pots, a flowing chocolate fountain at the side, shelves of candy boxes, teal wall'),
    (15, 'florist', 'Флорист', 'flower shop full of bouquets in buckets, hanging plants, a big window with soft daylight, dusty blue wall'),
    (16, 'diver', 'Водолаз', 'deep underwater scene with a sunken shipwreck, coral reefs, rising bubbles, light rays in dark blue water'),
    (17, 'magician', 'Фокусник', 'theater stage with deep red velvet curtains, golden spotlights, floating playing cards without symbols, sparkles'),
    (18, 'dj', 'Диджей', 'night club stage with big speaker towers, neon purple and cyan light beams, a glittering disco ball'),
    (19, 'ballet', 'Балерина', 'elegant ballet theater stage with soft lilac curtains, a golden balcony, a warm spotlight circle on a wooden floor'),
    (20, 'football', 'Футболист', 'huge football stadium at night with bright floodlights, crowded stands as colorful dots, green pitch, goal net'),
    (21, 'sumo', 'Сумоист', 'japanese sumo arena with a wooden roof canopy, paper lanterns, hanging banners with plain patterns, warm beige light'),
    (22, 'stunt', 'Каскадёр', 'circus tent interior with red and cream stripes, a flaming hoop at the side, ramps, spotlights'),
    (23, 'rock', 'Рок-звезда', 'rock concert stage with huge amplifiers, red and orange stage lights, smoke, lighting rigs'),
    (24, 'director', 'Кинорежиссёр', 'film studio set with a movie camera on a crane, big studio lamps, film reels, a folding director chair, dark teal walls'),
    (25, 'banker', 'Банкир', 'grand bank vault with a giant round steel door, stacks of gold bars, marble columns, green carpet'),
    (26, 'jeweler', 'Ювелир', 'jewelry workshop with glass display cases of sparkling gems, a magnifying lamp, dark navy velvet curtains'),
    (27, 'collider', 'Сотрудник коллайдера', 'giant particle accelerator tunnel with a huge blue metal ring, thick cables, glowing control lights'),
    (28, 'zoo', 'Директор зоопарка', 'lush zoo park with tall tropical trees, a wooden entrance arch, bamboo fences, a pond, warm afternoon sky'),
    (29, 'pirate', 'Капитан пиратов', 'deck of a wooden pirate ship with masts and sails, ropes, barrels, a tropical island on the horizon, stormy blue sea'),
    (30, 'spacesuit', 'Космонавт', 'surface of the moon with craters, a small lander at the side, the blue Earth in a starry black sky'),
    (31, 'dragon', 'Укротитель драконов', 'dragon lair cave with glowing lava cracks, huge cracked eggs, piles of gold coins, purple crystal rocks'),
    (32, 'gold', 'Золотой дворник', 'magnificent golden palace courtyard at sunset, marble columns, floating golden leaves, deep royal purple sky, sparkles'),
]
assert len(BG) == 32

e = html.escape
style = re.search(r'<style>.*?</style>', open(os.path.join(HERE, '..', 'leonardo-ladder.html'), encoding='utf-8').read(), re.S)[0]
rows = ''.join(f'''<section id="l{lv}"><h2><span>{lv}</span>{e(job)}</h2><div class="item" data-key="{key}">
<div class="bar"><b>Фон</b><code>{key}.jpg</code><label><input type="checkbox" id="done-{key}"> готово</label></div>
<p class="prompt" id="p-{key}">{e(scene)}, {e(TAIL)}</p>
<button type="button" class="copy" data-copy="p-{key}">Копировать промт</button></div></section>''' for lv, key, job, scene in BG)
jump = ''.join(f'<a href="#l{lv}">{lv}</a>' for lv, *_ in BG)

page = f'''<meta charset="utf-8">
<title>Фоны профессий гуся</title>
<meta name="claude:viewport-fit-sides" content="cover">
{style}
<main>
<h1>Фоны профессий гуся</h1>
<p class="dim">32 картинки, по одной на уровень. Формат 1:1, 4 варианта, Prompt Enhance выключить, референс не нужен.</p>
<div class="box"><b>Negative Prompt для фонов</b><p class="dim">Он другой, чем у одежды. Вставляется один раз в отдельное поле.</p>
<p class="prompt" id="neg">{e(NEG)}</p><button type="button" class="copy" data-copy="neg">Копировать негатив</button></div>
<div class="box"><b>Что выбирать из четырёх</b><p>Середина спокойная, без крупных предметов: там будет гусь. Интересное по бокам. Без людей, зверей и надписей. Углы на круглой аватарке обрезаются.</p></div>
<nav aria-label="Уровни">{jump}</nav>
{rows}
</main>
<script>
document.addEventListener('click', function (ev) {{
  var b = ev.target.closest('[data-copy]'); if (!b) return
  var el = document.getElementById(b.dataset.copy), label = b.dataset.label || (b.dataset.label = b.textContent)
  function say(t) {{ b.textContent = t; clearTimeout(b.timer); b.timer = setTimeout(function () {{ b.textContent = label }}, 1600) }}
  function manual() {{ var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); say('Выделено, нажми Cmd+C') }}
  try {{ navigator.clipboard.writeText(el.textContent).then(function () {{ say('Скопировано') }}, manual) }} catch (e) {{ manual() }}
}})
var KEY = 'bg-done'
function load() {{ try {{ return JSON.parse(localStorage.getItem(KEY)) || {{}} }} catch (e) {{ return {{}} }} }}
var done = load()
document.querySelectorAll('.item').forEach(function (item) {{
  var box = item.querySelector('input'), key = item.dataset.key
  box.checked = !!done[key]; item.classList.toggle('done', box.checked)
  box.addEventListener('change', function () {{ done[key] = box.checked; item.classList.toggle('done', box.checked); try {{ localStorage.setItem(KEY, JSON.stringify(done)) }} catch (e) {{}} }})
}})
</script>
'''
open(os.path.join(HERE, '..', 'leonardo-backgrounds.html'), 'w', encoding='utf-8').write(page)
print(len(BG), len(page))
