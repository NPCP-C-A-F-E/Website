"""Lê a cópia do site atual (../cimatecjr.com.br) e gera src/content/*.json e public/media/*.webp.
Uso, na pasta site:  python scripts/extrair.py"""
import base64, csv, html, io, json, re, hashlib, urllib.request
if "--apagar-edicoes" not in __import__("sys").argv: raise SystemExit("Parei: isto refaz src/content a partir do site antigo e apaga o que foi editado no painel. Para seguir mesmo assim, use --apagar-edicoes.")
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
OLD = SITE.parent / "cimatecjr.com.br"
CACHE = SITE / "scripts/cache"; CACHE.mkdir(exist_ok=True)
OUT, MEDIA = SITE / "src/content", SITE / "public/media"
(OUT / "posts").mkdir(parents=True, exist_ok=True); MEDIA.mkdir(parents=True, exist_ok=True)

plan = {r["URL atual"].replace("https://cimatecjr.com.br/", ""): r for r in csv.DictReader(open(SITE.parent / "docs/limpa-de-urls.csv", encoding="utf-8-sig"), delimiter=";") if r["Tipo"] != "tag do blog"}
kept = {k for k, r in plan.items() if r["Decisão proposta"].startswith("manter")}
problems = []

def fetch(url):
    """Baixa uma vez e guarda em scripts/cache. Devolve None se o endereço não responde mais."""
    f = CACHE / (hashlib.md5(url.encode()).hexdigest() + ".bin")
    if not f.exists():
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as r: f.write_bytes(r.read())
        except Exception: f.write_bytes(b"")
    return f.read_bytes() or None

def page(slug):
    f = OLD / f"{slug}.html"
    if not f.exists():
        d = fetch("https://cimatecjr.com.br/" + slug.replace("@", "?"))
        if not d: problems.append(f"sem arquivo: {slug}"); return None
        s = d.decode("utf8", "replace")
        return re.sub(r"(?s)<!--.*?-->|<(script|style|svg|noscript)\b.*?</\1>", "", s)
    s = f.read_text(encoding="utf8")
    s = re.sub(r"(?s)<!--.*?-->|<(script|style|svg|noscript)\b.*?</\1>", "", s)
    return s

def text(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()
def find(p, s): m = re.search(p, s, re.S); return m.group(1) if m else ""

def image(src):
    src = html.unescape(src).strip()
    if src.startswith("data:"): raw = base64.b64decode(src.split(",", 1)[1])
    else:
        local = src.replace("https://cimatecjr.com.br/", "").lstrip("/"); f = OLD / local
        raw = f.read_bytes() if not local.startswith("http") and f.is_file() else fetch(src if src.startswith("http") else "https://cimatecjr.com.br/" + local)
    if not raw: problems.append(f"sem imagem: {src[:60]}"); return None
    name = hashlib.md5(raw).hexdigest()[:10] + ".webp"; to = MEDIA / name
    try:
        if not to.exists():
            i = Image.open(io.BytesIO(raw)); i = i.convert("RGBA" if i.mode in ("P", "RGBA", "LA") else "RGB"); i.thumbnail((1400, 1400)); i.save(to, quality=80, method=4)
        w, h = Image.open(to).size
    except Exception as e: problems.append(f"imagem ruim: {src[:60]} {e}"); return None
    return {"src": f"/media/{name}", "w": w, "h": h}

def link(h):
    h = html.unescape(h or "").strip()
    m = re.match(r"^(?:https?://(?:www\.)?cimatecjr\.com\.br/?|/)?([^/:#?]*?)(?:\.html)?(?:[#?].*)?$", h)
    if not m: return (h, True) if h.startswith(("http", "mailto:", "tel:")) else None
    s = m.group(1)
    if s in ("", "index"): return ("/", False)
    if s == "videos": return ("https://www.youtube.com/@cimatecjr1938", True)
    if s in ("ebooks", "newsletter", "politica-de-privacidade"): return ("https://cimatecjr.com.br/" + s, True)  # ainda sem página nova
    if s in kept: return ("/" + s, False)
    d = plan.get(s, {}).get("Destino", "").replace("https://cimatecjr.com.br", "")
    return (d or None) and (d, False)

class Clean(HTMLParser):
    """Só parágrafos, títulos, listas, tabelas, links, negrito, itálico e imagens; sem estilos."""
    BLOCK = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "blockquote", "td", "th", "figcaption"}
    def __init__(s): super().__init__(convert_charrefs=True); s.blocks = []; s.kind = "p"; s.buf = ""; s.st = []; s.lists = []; s.cell = None
    def flush(s):
        b = s.buf; s.buf = ""
        while s.st and s.st[-1][1] and b.endswith(s.st[-1][2]): break
        opened = "".join(o for _, c, o in s.st if c); b += "".join(c for _, c, o in reversed(s.st) if c)
        b = re.sub(r"\s+", " ", b)
        for _ in range(3): b = re.sub(r"<(strong|em|a)\b[^>]*>(\s*)</\1>", r"\2", b); b = re.sub(r"</(strong|em)>(\s*)<\1>", r"\2", b)
        if text(b) or "<img" in b: s.blocks.append((s.kind, b.strip()))
        s.buf = opened
    def handle_starttag(s, t, a):
        a = dict(a); style = (a.get("style") or "").replace(" ", "")
        if t in s.BLOCK: s.flush(); s.kind = ("ol" if s.lists and s.lists[-1] == "ol" else "ul") if t == "li" or (t in ("p", "div") and s.lists) else "td" if t in ("td", "th") else t if t[0] == "h" or t == "blockquote" else s.kind if s.kind == "td" else "p"
        elif t in ("ul", "ol"): s.flush(); s.lists.append(t)
        elif t == "tr": s.flush(); s.blocks.append(("tr", ""))
        elif t == "br": s.flush() if s.kind != "td" else None
        elif t == "img":
            i = image(a.get("src", ""))
            if i: s.flush(); s.blocks.append(("img", f'<img src="{i["src"]}" width="{i["w"]}" height="{i["h"]}" alt="{html.escape(a.get("alt") or "")}" loading="lazy">'))
        elif t in ("b", "strong", "span", "i", "em", "a"):
            o = c = ""
            if t == "a":
                l = link(a.get("href"))
                if l: o, c = f'<a href="{html.escape(l[0])}"' + (' rel="noopener"' if l[1] else "") + ">", "</a>"
            elif t in ("b", "strong") or re.search(r"font-weight:(bold|[6-9]00)", style): o, c = "<strong>", "</strong>"
            elif t in ("i", "em") or "font-style:italic" in style: o, c = "<em>", "</em>"
            if any(x[2] == o for x in s.st if o): o = c = ""
            s.st.append((t, c, o)); s.buf += o
    def handle_endtag(s, t):
        if t in s.BLOCK: s.flush(); s.kind = "p" if t != "li" else s.kind
        elif t in ("ul", "ol"): s.flush(); s.lists and s.lists.pop(); s.kind = "p"
        elif t == "table": s.flush(); s.blocks.append(("endtable", "")); s.kind = "p"
        else:
            for i in range(len(s.st) - 1, -1, -1):
                if s.st[i][0] == t:
                    tail = s.st[i + 1:]; s.buf += "".join(x[1] for x in reversed(tail)) + s.st[i][1] + "".join(x[2] for x in tail); del s.st[i]; break
    def handle_data(s, d): s.buf += html.escape(d.replace("\xa0", " ").replace("\u200b", ""), quote=False)

def clean(raw, title=""):
    p = Clean(); p.feed(raw); p.flush(); out = []; open_ = None; toc = []
    norm = lambda x: re.sub(r"\W+", "", x.lower())
    def shut():
        nonlocal open_
        if open_: out.append({"ul": "</ul>", "ol": "</ol>", "table": "</tr></table></div>"}[open_]); open_ = None
    for k, b in p.blocks:
        t = text(b)
        if k == "tr":
            if open_ == "table": out.append("</tr><tr>")
            else: shut(); out.append('<div class="tab"><table><tr>'); open_ = "table"
            continue
        if k == "endtable": shut(); continue
        if k == "td" and open_ == "table": out.append(f"<td>{b}</td>"); continue
        if k == "td": k = "p"
        m = re.match(r"^((?:<\w+[^>]*>)*)\s*[•●▪·✔✓✅\-–]\s+", b)
        if k == "p" and m: k = "ul"; b = m.group(1) + b[m.end():]
        if k in ("ul", "ol"):
            if open_ != k: shut(); out.append(f"<{k}>"); open_ = k
            out.append(f"<li>{b}</li>"); continue
        shut()
        if k == "img": out.append(b); continue
        bold = k == "p" and re.fullmatch(r"<strong>(?:(?!</?strong>).)*</strong>[:\s]*", b) and len(t) < 110 and not t.endswith((".", "!", ","))
        if k[0] == "h" or bold:
            if not out and norm(t) == norm(title): continue
            i = re.sub(r"[^a-z0-9]+", "-", __import__("unicodedata").normalize("NFKD", t.lower()).encode("ascii", "ignore").decode()).strip("-")[:60]
            while i in [x["id"] for x in toc]: i += "-2"
            toc.append({"id": i, "text": t.rstrip(":")}); out.append(f'<h2 id="{i}">{html.escape(t.rstrip(":"), quote=False)}</h2>'); continue
        out.append(f"<{k}>{b}</{k}>" if k == "blockquote" else f"<p>{b}</p>")
    shut(); return "\n".join(out), toc

meta = lambda s: html.unescape(find(r'<meta name="description" content="([^"]*)"', s)).strip()
title_ = lambda s: text(find(r"<title>(.*?)</title>", s))
save = lambda n, d: (OUT / n).write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf8")

# adianta em paralelo tudo o que não está na cópia local
need = [k for k in kept if not (OLD / f"{k}.html").exists() and plan[k]["Tipo"] in ("artigo", "serviço")]
with ThreadPoolExecutor(6) as ex:
    list(ex.map(page, need))
    srcs = {html.unescape(m) for k in kept if plan[k]["Tipo"] == "artigo" for m in re.findall(r'<img[^>]+src="(https?://[^"]+)"', page(k) or "")}
    list(ex.map(fetch, [u for u in srcs if "cimatecjr.com.br" not in u]))

# áreas e serviços
areas, services = [], []
for slug in [k for k, r in plan.items() if r["Tipo"].startswith("área")]:
    s = page(slug)
    items = re.findall(r'<div class="single-item col-lg-4.*?<h4>\s*<a href="([^"]+?)(?:\.html)?">(.*?)</a>\s*</h4>.*?<p>(.*?)</p>', s, re.S)
    areas.append({"slug": slug, "name": text(find(r"<h1>(.*?)</h1>", s)), "intro": text(find(r'site-heading.*?</h2>\s*<p>(.*?)</p>', s)), "title": title_(s), "description": meta(s), "services": [k for k in dict.fromkeys(i[0].rsplit("/", 1)[-1] for i in items) if k in kept]})
for slug in [k for k, r in plan.items() if r["Tipo"] == "serviço"]:
    s = page(slug)
    if not s: continue
    c = find(r'<div class="col-lg-7 content">(.*?)<div class="col-lg-5 sidebar">', s); name = text(find(r"<h1>(.*?)</h1>", s))
    img = find(r'<img src="([^"]+)"', c); body = re.sub(r"(?s)^.*?<img[^>]*>", "", c, count=1) if img else c
    h, toc = clean(body, name)
    h = re.sub(r"(?s)<p>(?:(?!</p>).)*formulário ao lado(?:(?!</p>).)*</p>", "", h).strip()
    services.append({"slug": slug, "name": name, "tagline": text(find(r'background-color: #ff3514.*?<p[^>]*>(.*?)</p>', s)), "image": image(img) if img else None, "html": h, "title": title_(s), "description": meta(s), "area": next((a["slug"] for a in areas if slug in a["services"]), None)})
save("areas.json", areas); save("services.json", services)

# cases
order = list(dict.fromkeys(re.findall(r'<h5><a href="([^"]+)\.html"', page("cases")))); cases = []
for slug in order:
    s = page(slug); c = find(r'<div class="col-lg-8 content">(.*?)<div class="col-lg-4 sidebar">', s)
    q = text(find(r"Depoimento cliente</h4>(.*)", c)); m = re.match(r'^["“](.*?)["”]\s*-\s*(.+)$', q)
    cases.append({"slug": slug, "title": text(find(r"<h1>(.*?)</h1>", s)).rstrip("!"), "client": text(find(r"<h2>(.*?)</h2>", c)), "text": text(find(r"</h2>(.*?)<img", c)), "image": image(find(r'<img src="([^"]+)"', c)), "work": text(find(r"Serviços Prestados</h4>(.*?)(?:<h4>|$)", c)).rstrip("."), "quote": {"text": m.group(1).strip(), "name": m.group(2).strip()} if m else None, "metaTitle": title_(s), "description": meta(s)})
save("cases.json", cases)

# artigos, na ordem do blog atual (do mais novo ao mais antigo)
cards = {}
live = [fetch(f"https://cimatecjr.com.br/blog?page={n}") or b"" for n in (1, 2, 3, 4)]
for s in [x.decode("utf8", "replace") for x in live] + [page(f"blog@page={n}") for n in range(1, 60) if (OLD / f"blog@page={n}.html").exists()]:
    s = re.sub(r"(?s)<!--.*?-->", "", s)
    for m in re.finditer(r'<div class="thumb">\s*<a href="([^"]+?)(?:\.html)?"><img src="([^"]+)".*?<div class="cats">\s*<a href="([^"]+?)(?:\.html)?">(.*?)</a>.*?<p>(.*?)</p>', s, re.S): cards.setdefault(m[1].rsplit("/", 1)[-1], m)
arts = [k for k, r in plan.items() if r["Tipo"] == "artigo" and k in kept]
arts.sort(key=lambda k: list(cards).index(k) if k in cards else 9999)
index = []
for slug in arts:
    s = page(slug)
    if not s: continue
    t = text(find(r"<h1>(.*?)</h1>", s)); raw = find(r'<div class="content">\s*<h4>.*?</h4>(.*?)(?:<div class="[^"]*(?:post-tags|share|tags|post-pagi|comments)|<div class="sidebar|<!-- End)', s)
    h, toc = clean(raw, t); c = cards.get(slug)
    if not c: problems.append(f"fora da listagem: {slug}")
    words = len(text(h).split()); lead = next((x for x in (text(re.sub(r"</?(?:strong|em|a)\b[^>]*>", "", y)) for y in re.findall(r"(?s)<p>(.*?)</p>", h)) if len(x) >= 40), "")
    if words < 120: problems.append(f"artigo curto na extração ({words}): {slug}")
    cat = (c[3], text(c[4])) if c else (find(r'class="cats">\s*<a href="([^"]+?)(?:\.html)?"', s), text(find(r'class="cats">\s*<a[^>]*>(.*?)</a>', s)))
    if cat[0] in ("", "index", "index.html"): cat = ("inovacao", "Inovação")  # artigo sem categoria no site atual
    item = {"slug": slug, "title": t, "category": {"slug": cat[0].rsplit("/", 1)[-1], "name": cat[1]}, "image": image(c[2]) if c else None, "excerpt": (lead[:170].rsplit(" ", 1)[0] + "…") if len(lead) > 170 else lead, "minutes": max(1, round(words / 200))}
    # serviço citado que ainda depende de confirmação: aponta para a área
    h = h.replace('href="A VALIDAR"', 'href="/tecnologia-e-software"' if "commerce" in slug else 'href="/construcao-civil-e-arquitetura"')
    if item["image"]:  # a capa já aparece no topo da página
        m = re.search(r"<img [^>]*>", h)
        if m and item["image"]["src"] in m[0] and len(text(h[:m.start()])) < 40: h = re.sub(r"<p>\s*</p>", "", h[:m.start()] + h[m.end():]).strip()
    index.append(item); (OUT / "posts" / f"{slug}.json").write_text(json.dumps({"html": h, "toc": toc, "metaTitle": title_(s), "description": meta(s)}, ensure_ascii=False), encoding="utf8")
save("posts.json", index)
print(len(areas), "áreas", len(services), "serviços", len(cases), "cases", len(index), "artigos", len(list(MEDIA.iterdir())), "imagens")
print(*sorted(set(problems))[:60], sep="\n")
