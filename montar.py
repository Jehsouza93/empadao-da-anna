# Gera o site a partir de modelo.html + cardapio.js + fotos/
#   index.html                  versao leve, usa a pasta fotos/ (a que vai para o Netlify)
#   empadao-da-anna-unico.html  tudo em um arquivo so (para abrir ou enviar sozinho)
# Uso: python3 montar.py
import base64, json, pathlib, re
d = pathlib.Path(__file__).resolve().parent
cardapio = (d / "cardapio.js").read_text(encoding="utf-8")
modelo = (d / "modelo.html").read_text(encoding="utf-8")
ids = re.findall(r"id: '(\w+)'", cardapio)
embutida = lambda n: "data:image/webp;base64," + base64.b64encode((d / "fotos" / (n + ".webp")).read_bytes()).decode()
def montar(foto, nome):
    h = modelo.replace("@@CARDAPIO@@", cardapio).replace("@@FOTOS@@", "const FOTOS = " + json.dumps({i: foto(i) for i in ids}, indent=1) + ";")
    h = re.sub(r"@@([\w-]+)@@", lambda m: foto(m[1]), h)
    (d / nome).write_text(h, encoding="utf-8")
    print(nome, len(h))
montar(lambda n: "fotos/" + n + ".webp", "index.html")
montar(embutida, "empadao-da-anna-unico.html")
