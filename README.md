# Empadão da Anna

Site de pedidos: a pessoa escolhe no cardápio, preenche os dados e o WhatsApp abre com o pedido escrito.

## Arquivos

- `index.html`: o site pronto. Precisa da pasta `fotos/` ao lado.
- `fotos/`: as fotos do site e `compartilhar.jpg`, a imagem que aparece quando o link é enviado no WhatsApp.
- `cardapio.js`: preços, sabores, detalhes dos tamanhos e número do WhatsApp.
- `modelo.html`: textos, visual e código do site.
- `montar.py`: gera o `index.html` e também o `empadao-da-anna-unico.html`, que tem tudo dentro e abre sozinho.

## Como mudar um preço ou o WhatsApp

Jeito rápido: abra `index.html`, procure por `CARDÁPIO` e altere o valor. Faça a mesma mudança em `cardapio.js`.

Com Python instalado: altere `cardapio.js` e rode `python3 montar.py`.

## Onde está no ar

https://empadao-da-anna.netlify.app/ é atualizado pelo Netlify a cada mudança na branch `main`.
Se o endereço mudar, troque também em `modelo.html` (procure por `netlify.app/`).
