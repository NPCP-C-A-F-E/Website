"""Depois de `npm run build`: confere se todo link e imagem interna existe, e se cada página tem um h1, título e descrição."""
import collections, html, re, sys
from pathlib import Path
from urllib.parse import unquote

root = Path(__file__).resolve().parent.parent
app = root / ".next/server/app"
pages = {}
for f in app.rglob("*.html"):
    r = "/" + f.relative_to(app).as_posix()[:-5]
    pages["/" if r == "/index" else r] = f.read_text(encoding="utf8")
bad, live, titles = collections.defaultdict(set), collections.Counter(), collections.defaultdict(list)
for page, s in pages.items():
    if page.startswith(("/_", "/admin")):
        continue
    body = re.sub(r"(?s)<script.*?</script>", "", s)
    ids = set(re.findall(r'\sid="([^"]+)"', body))
    for h in map(html.unescape, re.findall(r'<a\b[^>]*?\shref="([^"]*)"', body)):
        if h.startswith("#"):
            if h[1:] and h[1:] not in ids: bad["âncora " + h].add(page)
        elif h.startswith("/"):
            if h.split("#")[0].split("?")[0] not in pages: bad["link " + h].add(page)
        elif "cimatecjr.com.br" in h:
            live[h] += 1
        elif not re.match(r"https?:|tel:|mailto:", h):
            bad["estranho " + h].add(page)
    for src in map(html.unescape, re.findall(r'<img\b[^>]*?\ssrc="([^"]*)"', body)):
        m = re.search(r"[?&]url=([^&]+)", src)
        p = unquote(m[1]) if m else src
        if p.startswith("/") and not (root / "public" / p[1:]).exists(): bad["imagem " + p].add(page)
    n = len(re.findall(r"<h1\b", body))
    if n != 1: bad[f"{n} h1"].add(page)
    t = re.search(r"<title>(.*?)</title>", s)
    titles[t[1] if t else ""].append(page)
    if 'name="description"' not in s: bad["sem descrição"].add(page)
print(len(pages), "páginas")
for k, v in sorted(bad.items()): print("FALHA", k, "em", len(v), sorted(v)[:3])
for t, v in titles.items():
    if len(v) > 1: print("título repetido:", t, v)
print("links que ainda vão para o site atual:", dict(live.most_common(15)))
sys.exit(bool(bad))
