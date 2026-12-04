# Промты ступеней роста трофеев: собирает docs/avatars/leonardo-grown.html (кнопки копирования).
# Запуск: python3 docs/avatars/tools/build_grown_page.py. Оформление берётся из leonardo-ladder.html.
# Картинки складывать в docs/avatars/raw/grown/<имя>-s1.jpg и <имя>-s2.jpg.
import html, os, re

HERE = os.path.dirname(os.path.abspath(__file__))

TAIL = 'full object in view, gritty hand-inked comic illustration, bold uneven black outlines, flat colors with simple dark shading, a single isolated object centered on a plain solid bright {} background'
COLOR = {'green': 'green #00FF00', 'magenta': 'magenta #FF00FF'}
NEG = open(os.path.join(HERE, '..', 'leonardo-ladder.html'), encoding='utf-8').read()
NEG = html.unescape(re.search(r'id="neg">(.*?)</p>', NEG, re.S)[1])
NEG_LIVE = open(os.path.join(HERE, '..', 'leonardo-ladder.html'), encoding='utf-8').read()
NEG_LIVE = html.unescape(re.search(r'id="neg-live"[^>]*>(.*?)</p>', NEG_LIVE, re.S)[1])
LIVE = {'big-fish', 'cactus', 'honey', 'rescued-kitten', 'octopus', 'rabbit-hat', 'baby-giraffe', 'parrot-chest', 'baby-dragon'}

BG = [
    (2, 'pizza-tower', 'Башня из пиц', 'even taller leaning tower of pizza delivery boxes with a hot pizza on top', 'colossal golden tower of pizza boxes with a crown shaped pizza on top and sparkles', 'green'),
    (3, 'giant-bubble', 'Пузырь', 'cluster of three huge rainbow soap bubbles above a silver bucket', 'enormous glowing rainbow soap bubble with a tiny castle inside above a golden bucket', 'green'),
    (4, 'pickles', 'Огурцы', 'two big glass jars of pickled cucumbers tied with a ribbon', 'golden barrel overflowing with giant shiny pickles and a medal', 'magenta'),
    (5, 'icecream-tower', 'Рожок', 'waffle cone with ten colorful ice cream scoops and a cherry', 'golden waffle cone with a spiralling tower of glowing ice cream scoops and sparklers', 'green'),
    (6, 'pretzel', 'Крендель', 'gigantic chocolate glazed pretzel with colorful sprinkles', 'majestic golden pretzel on a velvet stand with gems instead of salt', 'green'),
    (7, 'big-fish', 'Рыба', 'even bigger silver fish with a long moustache in a large wooden barrel', 'giant shimmering golden fish wearing a tiny crown in an ornate tub', 'magenta'),
    (8, 'cactus', 'Кактус', 'potted cactus with a tall elaborate hairstyle and a bright flower', 'grand blooming cactus with a royal golden wig hairstyle in a golden pot', 'magenta'),
    (9, 'latte', 'Кофе', 'tall double cup of coffee with a detailed rosette in the foam', 'huge golden coffee cup with a swan made of milk foam and glowing steam', 'green'),
    (10, 'honey', 'Мёд', 'two jars of golden honey with three happy bees and a honeycomb', 'golden beehive throne dripping with honey and a queen bee with a tiny crown', 'green'),
    (11, 'taxi-car', 'Такси', 'shiny yellow taxi car with a spoiler and big wheels', 'golden luxury limousine taxi with wings, tiny and chubby', 'green'),
    (12, 'rescued-kitten', 'Котик', 'grown fluffy ginger cat wearing a red firefighter helmet', 'majestic ginger cat hero with a golden firefighter helmet and a medal', 'green'),
    (13, 'cheese-wheel', 'Сыр', 'stack of two huge cheese wheels with big holes', 'golden pyramid of cheese wheels with a glowing slice and a ribbon medal', 'green'),
    (14, 'choco-rabbit', 'Кролик', 'tall chocolate rabbit statue with a red bow and chocolate eggs', 'magnificent golden foil chocolate rabbit statue with a crown on a pedestal', 'green'),
    (15, 'sunflower', 'Подсолнух', 'three tall sunflowers in a big painted clay pot', 'towering sunflower with golden petals glowing like the sun in an ornate pot', 'magenta'),
    (16, 'octopus', 'Осьминог', 'bigger purple octopus juggling three pearls', 'royal purple octopus with a golden crown holding a giant glowing pearl', 'green'),
    (17, 'rabbit-hat', 'Кролик в шляпе', 'black top hat with two white rabbits peeking out and magic sparks', 'glittering purple top hat with a proud white rabbit wizard and golden stars', 'green'),
    (18, 'turntable', 'Пульт', 'large dj console with two glowing turntables and equalizer lights', 'golden dj console with floating speakers and laser lights', 'green'),
    (19, 'music-box', 'Шкатулка', 'open golden music box with pink ballet shoes and floating music notes shapes', 'grand jeweled music box with glowing crystal ballet shoes and sparkles', 'green'),
    (20, 'golden-boot', 'Бутса', 'golden football boot trophy with wings on a tall stand', 'huge golden champion cup with a flaming golden boot and confetti', 'green'),
    (21, 'ramen', 'Рамен', 'giant bowl of ramen piled high with eggs, shrimp and steam', 'legendary golden ramen cauldron with a steam cloud shaped like a dragon', 'green'),
    (22, 'cannon', 'Пушка', 'bigger red circus cannon firing colorful confetti', 'golden circus cannon with fireworks shooting out', 'green'),
    (23, 'guitar', 'Гитара', 'red lightning shaped electric guitar with a double neck', 'flaming golden lightning guitar with electric sparks', 'green'),
    (24, 'film-award', 'Кинокамера', 'tall golden movie camera statuette with laurel leaves', 'giant golden movie camera trophy with film ribbons and spotlights shine', 'green'),
    (25, 'piggy', 'Копилка', 'bigger golden piggy bank with a monocle and stacks of coins', 'royal golden piggy bank with a crown sitting on a mountain of coins and gems', 'green'),
    (26, 'diamond', 'Алмаз', 'cluster of three large blue diamonds on a red velvet cushion', 'enormous radiant diamond floating above a golden pedestal', 'green'),
    (27, 'jar-blackhole', 'Чёрная дыра', 'big glass jar with a glowing orange accretion disk around a black hole', 'cracked golden containment capsule with a mighty black hole and swirling galaxy', 'green'),
    (28, 'baby-giraffe', 'Жираф', 'young giraffe with a green leaf in mouth', 'proud tall giraffe with a flower garland and a golden collar', 'magenta'),
    (29, 'parrot-chest', 'Попугай', 'colorful parrot with a pirate hat on a bigger treasure chest', 'magnificent golden feathered parrot with a captain hat on a mountain of treasure', 'green'),
    (30, 'space-potato', 'Картошка', 'lush potato plant with several potatoes in a large silver space pod', 'alien glowing potato tree with golden potatoes inside a futuristic dome', 'green'),
    (31, 'baby-dragon', 'Дракон', 'young red dragon with small wings standing next to eggshell pieces', 'powerful red and gold dragon with spread wings breathing a small flame', 'green'),
    (32, 'diamond-broom', 'Метла', 'golden broom covered in more diamonds with a glowing handle, tilted', 'legendary radiant golden broom with wings and a huge diamond, tilted', 'green'),
]

e = html.escape
style = re.search(r'<style>.*?</style>', open(os.path.join(HERE, '..', 'leonardo-ladder.html'), encoding='utf-8').read(), re.S)[0]
def card(key, label, text, live):
    warn = '<p class="warn">Для этой картинки другой негатив: <button type="button" class="mini" data-copy="neg-live">копировать негатив для живого</button></p>' if live else ''
    return f'''<div class="item" data-key="{key}"><div class="bar"><b>{label}</b><code>{key}.jpg</code><label><input type="checkbox" id="done-{key}"> готово</label></div>
<p class="prompt" id="p-{key}">{e(text)}</p>{warn}<button type="button" class="copy" data-copy="p-{key}">Копировать промт</button></div>'''
rows = ''.join(f'<section id="l{lv}"><h2><span>{lv}</span>{e(name)}</h2>'
    + card(f'{i}-s1', 'Подрос', f'{a}, {TAIL.format(COLOR[c])}', i in LIVE) + card(f'{i}-s2', 'Легенда', f'{b}, {TAIL.format(COLOR[c])}', i in LIVE) + '</section>'
    for lv, i, name, a, b, c in BG)
jump = ''.join(f'<a href="#l{lv}">{lv}</a>' for lv, *_ in BG)

page = f'''<meta charset="utf-8">
<title>Рост трофеев гуся</title>
<meta name="claude:viewport-fit-sides" content="cover">
{style}
<main>
<h1>Рост трофеев гуся</h1>
<p class="dim">62 картинки: по две ступени на каждый трофей. Формат 1:1, 4 варианта, Prompt Enhance выключить. Игра уже работает и без них: пока картинки нет, трофей просто растёт и светится.</p>
<div class="box"><b>Negative Prompt</b><p class="dim">Тот же, что у одежды. Вставляется один раз в отдельное поле.</p>
<p class="prompt" id="neg">{e(NEG)}</p><button type="button" class="copy" data-copy="neg">Копировать негатив</button></div>
<p class="prompt" id="neg-live" hidden>{e(NEG_LIVE)}</p>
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
var KEY = 'grown-done'
function load() {{ try {{ return JSON.parse(localStorage.getItem(KEY)) || {{}} }} catch (e) {{ return {{}} }} }}
var done = load()
document.querySelectorAll('.item').forEach(function (item) {{
  var box = item.querySelector('input'), key = item.dataset.key
  box.checked = !!done[key]; item.classList.toggle('done', box.checked)
  box.addEventListener('change', function () {{ done[key] = box.checked; item.classList.toggle('done', box.checked); try {{ localStorage.setItem(KEY, JSON.stringify(done)) }} catch (e) {{}} }})
}})
</script>
'''
open(os.path.join(HERE, '..', 'leonardo-grown.html'), 'w', encoding='utf-8').write(page)
print(len(BG) * 2, len(page))
