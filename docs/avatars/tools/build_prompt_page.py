# Собирает docs/avatars/leonardo-ladder.html из раздела «Лестница профессий» в ready-prompts.md:
# страница с кнопками копирования для Leonardo. Запуск: python3 docs/avatars/tools/build_prompt_page.py
import html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
md = open(os.path.join(HERE, '..', 'ready-prompts.md'), encoding='utf-8').read()
NEG, NEG_LIVE = [b.strip() for b in re.findall(r'```\n(.*?)```', md[:md.index('## Одежда')], re.S)][:2]
ladder = md[md.index('## Лестница профессий'):]

jobs = []
for chunk in re.split(r'\n### Уровень ', ladder)[1:]:
    head = re.match(r'(\d+)\. (.+)\nШутка: (.+)\n', chunk)
    items = [dict(name=n, folder=f, live=bool(l), prompt=p.strip())
             for n, f, l, p in re.findall(r'\*\*(\S+)\*\* \(папка `(\w+)`(, живое)?\)\n```\n(.*?)```', chunk, re.S)]
    jobs.append(dict(level=int(head[1]), title=head[2], items=items))

e = html.escape
rows = []
for j in jobs:
    if not j['items']:
        continue
    cards = []
    for it in j['items']:
        kind = 'Одежда' if it['folder'] == 'clothes' else 'Трофей'
        key = f"{it['folder']}/{it['name']}"
        live = ('<p class="warn">Для этой картинки другой негатив: <button type="button" class="mini" data-copy="neg-live">копировать негатив для живого</button></p>'
                if it['live'] else '')
        cards.append(f'''<div class="item" data-key="{key}">
<div class="bar"><b>{kind}</b><code>{it['name']}.png</code><label><input type="checkbox" id="done-{it['folder']}-{it['name']}"> готово</label></div>
<p class="prompt" id="p-{it['folder']}-{it['name']}">{e(it['prompt'])}</p>{live}
<button type="button" class="copy" data-copy="p-{it['folder']}-{it['name']}">Копировать промт</button>
</div>''')
    rows.append(f'<section id="l{j["level"]}"><h2><span>{j["level"]}</span>{e(j["title"])}</h2>{"".join(cards)}</section>')
total = sum(len(j['items']) for j in jobs)
jump = ''.join(f'<a href="#l{j["level"]}">{j["level"]}</a>' for j in jobs if j['items'])

page = f'''<meta charset="utf-8">
<title>Промты профессий гуся</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* одна колонка: настройки, переход по уровням, карточки с кнопкой копирования */
:root{{--bg:#eef2f4;--card:#fff;--fg:#16222a;--dim:#5d6e78;--line:#d3dde2;--accent:#f2b933;--edge:#b8871a;--ink:#231a05;--ok:#4f9a2c}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#131d22;--card:#1b262c;--fg:#f2f7fb;--dim:#9aadb8;--line:#32424b;--accent:#ffd66b;--edge:#8a6a22;--ink:#231a05;--ok:#a1d151;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#131d22;--card:#1b262c;--fg:#f2f7fb;--dim:#9aadb8;--line:#32424b;--accent:#ffd66b;--edge:#8a6a22;--ink:#231a05;--ok:#a1d151;color-scheme:dark}}
body{{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,sans-serif}}
main{{max-width:720px;margin:0 auto;padding-block:24px 80px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:20px}}
h1{{margin:0;font-size:26px}} p{{margin:0}} .dim{{color:var(--dim)}}
.box,.item{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}}
nav{{display:flex;flex-wrap:wrap;gap:6px}}
nav a{{width:36px;height:32px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);text-decoration:none;font-weight:700}}
section{{display:flex;flex-direction:column;gap:10px;scroll-margin-top:12px}}
h2{{margin:8px 0 0;font-size:20px;display:flex;gap:10px;align-items:center}}
h2 span{{background:var(--accent);color:var(--ink);border-radius:8px;min-width:32px;text-align:center;font-size:16px;padding:2px 6px}}
.bar{{display:flex;flex-wrap:wrap;gap:10px;align-items:center}} .bar code{{color:var(--dim);font-size:13px}} .bar label{{margin-left:auto;color:var(--dim);display:flex;gap:6px;align-items:center}}
.prompt{{font:13px/1.5 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;user-select:all}}
button{{font:inherit;font-weight:800;cursor:pointer;background:var(--accent);color:var(--ink);border:0;border-bottom:4px solid var(--edge);border-radius:12px;padding:11px 14px}}
button:active{{border-bottom-width:0;transform:translateY(4px)}} button:focus-visible,a:focus-visible{{outline:2px solid var(--fg);outline-offset:2px}}
.mini{{font-size:12px;padding:5px 10px;border-bottom-width:3px}}
.warn{{font-size:13px;color:var(--dim)}}
.item.done{{border-color:var(--ok)}} .item.done .prompt{{opacity:.4}}
</style>
<main>
<h1>Промты профессий гуся</h1>
<p class="dim">{total} картинки. Нажми «Копировать» и вставь в Leonardo. Формат 1:1, 4 варианта, Prompt Enhance выключить, референс не нужен.</p>
<div class="box"><b>Negative Prompt</b><p class="dim">Вставляется один раз в отдельное поле.</p>
<p class="prompt" id="neg">{e(NEG)}</p><button type="button" class="copy" data-copy="neg">Копировать негатив</button>
<p class="prompt" id="neg-live" hidden>{e(NEG_LIVE)}</p></div>
<nav aria-label="Уровни">{jump}</nav>
{"".join(rows)}
</main>
<script>
document.addEventListener('click', function (ev) {{
  var b = ev.target.closest('[data-copy]'); if (!b) return
  var el = document.getElementById(b.dataset.copy), label = b.dataset.label || (b.dataset.label = b.textContent)
  function say(t) {{ b.textContent = t; clearTimeout(b.timer); b.timer = setTimeout(function () {{ b.textContent = label }}, 1600) }}
  function manual() {{ el.hidden = false; var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); say('Выделено, нажми Cmd+C') }}
  try {{ navigator.clipboard.writeText(el.textContent).then(function () {{ say('Скопировано') }}, manual) }} catch (e) {{ manual() }}
}})
var KEY = 'ladder-done'
function load() {{ try {{ return JSON.parse(localStorage.getItem(KEY)) || {{}} }} catch (e) {{ return {{}} }} }}
var done = load()
document.querySelectorAll('.item').forEach(function (item) {{
  var box = item.querySelector('input'), key = item.dataset.key
  box.checked = !!done[key]; item.classList.toggle('done', box.checked)
  box.addEventListener('change', function () {{ done[key] = box.checked; item.classList.toggle('done', box.checked); try {{ localStorage.setItem(KEY, JSON.stringify(done)) }} catch (e) {{}} }})
}})
</script>
'''
open(os.path.join(HERE, '..', 'leonardo-ladder.html'), 'w', encoding='utf-8').write(page)
print(len(jobs), total)
print('NEG:', NEG[:50], '| LIVE:', NEG_LIVE[:80])
