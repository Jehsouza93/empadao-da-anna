# Junta dados.json, modelo.html, estilo.css, app.js e as fotos e gera:
#   index.html                  versão leve, usa a pasta fotos/ (a que vai para o Netlify)
#   empadao-da-anna-unico.html  tudo em um arquivo só (para abrir ou enviar sozinho)
# Uso: python3 montar.py
import base64, html, json, pathlib, re, urllib.parse
aqui = pathlib.Path(__file__).resolve().parent
le = lambda n: (aqui / n).read_text(encoding="utf-8")
D = json.loads(le("dados.json"))
fotos = next(p for p in (aqui / "fotos", aqui.parent / "fotos") if p.is_dir())
embutida = lambda n: "data:image/webp;base64," + base64.b64encode((fotos / (n + ".webp")).read_bytes()).decode()
foto = lambda n: f"@@foto:{n}@@"  # trocada no fim, conforme a versão
marca = lambda t: re.sub(r"\[(.+?)\]", r'<mark class="ph">\1</mark>', html.escape(t, quote=False))  # [texto] = falta confirmar
brl = lambda n: f"R$ {n:.2f}".replace(".", ",")
acha = lambda lista, id: next(x for x in D[lista] if x["id"] == id)
svg = lambda c, d, extra="": f'<svg class="{c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{extra}>{d}</svg>'
LOJA = svg("ico", '<path d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5"/>')
MOTO = svg("ico", '<circle cx="5.5" cy="17" r="2.5"/><circle cx="18.5" cy="17" r="2.5"/><path d="M8 17h7c0-4 1-6 3-7l-1.5-5H14M3 13h7l1.5 4M3 6h6v5H3z"/>')
CERTO = '<span class="ok">' + svg("", '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>') + "</span>"

def modo(x, titulo):
    return f'''<fieldset class="modo"><legend>{titulo}</legend>
<div class="modos" id="modos-{x}">
<label>{LOJA}Retirar no Jd. São Luís<input type="radio" name="modo-{x}" id="ret-{x}" value="ret">{CERTO}</label>
<label>{MOTO}Entrega por aplicativo<input type="radio" name="modo-{x}" id="ent-{x}" value="ent">{CERTO}</label></div>
<div class="extra grade par endereco" id="box-{x}" hidden>
<div class="campo"><label for="cep">CEP</label><input id="cep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000" aria-describedby="cep-msg"></div>
<a class="sem-cep" target="_blank" rel="noopener" href="https://buscacepinter.correios.com.br/">Não sei meu CEP</a>
<p class="nota larga" id="cep-msg" role="status">Digite o CEP e o endereço aparece sozinho.</p>
<div class="campo larga"><label for="rua">Rua</label><input id="rua" autocomplete="address-line1" maxlength="120"></div>
<div class="campo"><label for="numero">Número</label><input id="numero" maxlength="12"></div>
<div class="campo"><label for="compl">Complemento</label><input id="compl" autocomplete="address-line2" maxlength="80" placeholder="Opcional"></div>
<div class="campo local"><label for="bairro">Bairro</label><input id="bairro" autocomplete="address-level3" maxlength="80"></div>
<div class="campo local"><label for="cidade">Cidade</label><input id="cidade" autocomplete="address-level2" maxlength="80"></div></div>
<p class="nota" id="ret-msg-{x}" hidden>Endereço exato enviado na confirmação pelo WhatsApp.</p></fieldset>'''

def tamanho(s, t):
    alvo, item = f'{s["id"]}:{t["id"]}', html.escape(f'{s["nome"]}, {t["nome"]}')
    return f'''<div class="size"><span><b>{t["nome"]}</b><small>{marca(t["rende"])}</small></span><span class="preco">{brl(s["precos"][t["id"]])}</span><span class="qty">
<button type="button" data-tira="{alvo}" aria-label="Tirar um: {item}" hidden>−</button><output aria-label="Quantidade: {item}" hidden>0</output>
<button type="button" class="add" data-add="{alvo}" aria-label="Selecionar: {item}">Selecionar</button></span></div>'''

def sabor(s):
    selo = f'<span class="tag">{marca(s["selo"])}</span>' if "selo" in s else ""
    return f'''<article class="dish"><img src="{foto(s["foto"])}" data-foto="{s["foto"]}" alt="{html.escape(s["alt"])}" width="440" height="330" decoding="async">
<div><div class="txt">{selo}<h4>{marca(s["nome"])}</h4><p>{marca(s["desc"])}</p></div>
<div class="sizes">{"".join(tamanho(s, t) for t in D["tamanhos"])}</div></div></article>'''

def caixa(c):
    selo = f'<span class="selo">{marca(c["selo"])}</span>' if "selo" in c else ""
    preco = brl(c["preco"]) if c["preco"] is not None else marca("[preço]")
    return f'''<article class="card"><img src="{foto(c["foto"])}" data-foto="{c["foto"]}" alt="{html.escape(c["alt"])}" width="640" height="853" decoding="async">
<div>{selo}<h4>{marca(c["nome"])}</h4><p>{marca(c["rende"])}</p><p>{marca(c["desc"])}</p>
<div class="pe"><span class="preco">{preco}</span><button class="btn escuro" type="button" data-item="caixa:{c["id"]}" aria-label="Escolher sabores: {html.escape(c["nome"])}">Escolher sabores</button></div></div></article>'''

link = lambda t: f'https://wa.me/{D["whats"]}?text=' + urllib.parse.quote(t)
FESTA = link("Olá, Anna! Quero fazer uma encomenda grande.\n\nData:\nQuantidade:\nSabores:")
festa = f'<article class="card festa"><div><h4>Precisa de mais para uma festa?</h4><p>Conte a data, a quantidade e os sabores.</p><a class="link" target="_blank" rel="noopener" href="{html.escape(FESTA)}">Combinar com a Anna</a></div></article>'
cardapio = f'''<section class="cat" id="cat-empadoes" aria-label="Empadões"><div class="menu">{"".join(map(sabor, D["sabores"]))}</div></section>
<section class="cat" id="cat-caixas" aria-label="Caixas e festas">{"<h3>Caixas e combos</h3>" if D["caixas"] else ""}<div class="{"cards" if D["caixas"] else ""}">{"".join(map(caixa, D["caixas"]))}{festa}</div></section>'''

troca = {
    "CSS": le("estilo.css"), "JS": le("app.js"), "DADOS": json.dumps(D, ensure_ascii=False).replace("<", "\\u003c"),
    "SACOLA": svg("", '<path d="M5 8h14l-1 12H6z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/>', ' width="22" height="22"'),
    "CARDAPIO": cardapio,
    "INFO": "".join(f'<div><dt>{i["titulo"]}</dt><dd>{marca(i["texto"])}</dd></div>' for i in D["info"]),
    "PRAZO": marca(D["info"][0]["texto"]),
    "DEPOIMENTOS": "".join(f'<blockquote>{marca(i["texto"])}<footer>{marca(i["nome"])}</footer></blockquote>' for i in D["depoimentos"]),
    "WHATS": D["whats"], "WHATSTEXTO": D["whatsTexto"],
    "LINKDUVIDA": html.escape(link("Olá, Anna! Vi o site e tenho uma dúvida: ")),
}
def montar(arquivo, endereco):
    def coloca(m):
        p = m[1].split(":")
        return endereco(p[1]) if p[0] == "foto" else modo(p[1], p[2]) if p[0] == "MODO" else troca[p[0]]
    pagina = le("modelo.html")
    # Partes entre <!--se:nome--> e <!--fim--> só entram quando "mostrar" em dados.json diz true
    pagina = re.sub(r"<!--se:(\w+)-->(.*?)<!--fim-->", lambda m: m[2] if D["mostrar"][m[1]] else "", pagina, flags=re.S)
    for _ in range(2):  # a segunda volta troca as fotos que vieram dentro do cardápio
        pagina = re.sub(r"@@([^@\n]+)@@", coloca, pagina)
    (aqui / arquivo).write_text(pagina, encoding="utf-8")
    print(arquivo, len(pagina) // 1024, "KB")
montar("index.html", lambda n: f"fotos/{n}.webp")
montar("empadao-da-anna-unico.html", embutida)
