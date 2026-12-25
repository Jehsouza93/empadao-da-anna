# Junta modelo.html + cardapio.js + fotos/ em um único index.html.
# Uso: python3 montar.py [saida.html]
import base64, json, pathlib, re, sys
d = pathlib.Path(__file__).resolve().parent
foto = lambda n: "data:image/webp;base64," + base64.b64encode((d / "fotos" / (n + ".webp")).read_bytes()).decode()
cardapio = (d / "cardapio.js").read_text(encoding="utf-8")
ids = re.findall(r"id: '(\w+)'", cardapio)
h = (d / "modelo.html").read_text(encoding="utf-8")
h = h.replace("@@CARDAPIO@@", cardapio).replace("@@FOTOS@@", "const FOTOS = " + json.dumps({i: foto(i) for i in ids}, indent=1) + ";")
h = re.sub(r"@@([\w-]+)@@", lambda m: foto(m[1]), h)
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else d / "index.html"
out.write_text(h, encoding="utf-8")
print(out, len(h))
