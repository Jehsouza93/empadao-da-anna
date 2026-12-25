# Empadão da Anna

Site de pedidos pelo WhatsApp, em fase de teste: https://empadao-da-anna.netlify.app/
O Netlify atualiza o site a cada mudança na branch `main`.

## Estrutura da página

```
Cabeçalho fixo ........ marca, menu, sacola com quantidade
Abertura .............. foto, título, [Montar meu pedido]
Como funciona ......... 4 passos curtos
Cardápio
  Empadões ............ 4 sabores, 3 tamanhos, [Selecionar] ou [-] 1 [+]
  Festa ............... conversa com a Anna no WhatsApp
Seu pedido ............ caixinha, dados, dia e horário, pagamento, total, [Enviar pelo WhatsApp]
  Seletor ............. Retirar no Jd. São Luís | Entrega por aplicativo
                        entrega: CEP preenche rua, bairro e cidade
                        [Personalizar] troca tamanho e sabor e inclui embalagem e bilhete
Sobre nós
Da panela ao forno
Quem já provou ........ (escondida)
Antes de encomendar ... (escondida)
Dúvidas
Barra fixa ............ X itens • R$ XX,XX [Ver pedido]
```

## Arquivos

- `dados.json`: sabores, preços, tamanhos, caixas, adicionais, horários e depoimentos.
- `modelo.html`, `estilo.css`, `app.js`: textos, visual e comportamento.
- `montar.py`: rode `python3 montar.py` depois de cada mudança. Ele escreve o cardápio no HTML e gera o `index.html` (usa a pasta `fotos/`) e o `empadao-da-anna-unico.html` (abre sozinho).

## Seções escondidas por enquanto

"Quem já provou" e "Antes de encomendar" estão prontas, mas escondidas. Para mostrar, troque `false` por `true` em `mostrar`, no `dados.json`, e rode `python3 montar.py`.

## O que falta preencher

Em `dados.json`, tudo o que está entre colchetes `[assim]` aparece tracejado no site. Troque pelo dado real e tire os colchetes.
Preço `null` aparece como "preço" e entra no pedido como "a confirmar". Troque pelo número, sem R$, como `48.5`.

- Preço da embalagem para presente e nome dos adicionais
- Prazo mínimo, dias e horários, bairros de entrega
- Três depoimentos reais, com autorização de quem escreveu

## Quando o teste acabar

1. Em `dados.json`, volte `whats` e `whatsTexto` para o número da Anna.
2. Em `modelo.html`, tire a faixa "Site em teste" e a linha `noindex`.
3. Rode `python3 montar.py` e envie para o GitHub.
