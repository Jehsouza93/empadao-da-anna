# Empadão da Anna

Site de pedidos: a pessoa escolhe no cardápio, preenche os dados e o WhatsApp abre com o pedido escrito.

## Arquivos

- `index.html`: o site pronto, com fotos, estilos e código dentro. É o único arquivo necessário para o site funcionar.
- `cardapio.js`: preços, sabores e número do WhatsApp.
- `modelo.html`: textos, visual e código do site, sem as fotos.
- `fotos/`: as fotos usadas no site.
- `montar.py`: junta tudo e gera o `index.html` de novo.

## Como mudar um preço ou o WhatsApp

Jeito rápido: abra `index.html`, procure por `CARDÁPIO` e altere o valor. Faça a mesma mudança em `cardapio.js`.

Com Python instalado: altere `cardapio.js` e rode `python3 montar.py`.

## Como colocar no ar com o GitHub Pages

1. No repositório, abra Settings e depois Pages.
2. Em Source, escolha "Deploy from a branch".
3. Escolha a branch `main` e a pasta `/ (root)` e salve.
