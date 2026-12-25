// CARDÁPIO: mude aqui os preços, os sabores e o número do WhatsApp.
// O site, a mensagem do pedido e os dados para o Google usam estes valores.
const CARDAPIO = {
  WHATS: '5511968829808',            // 55 + DDD + número, só dígitos
  WHATS_TEXTO: '(11) 96882-9808',    // como aparece no site
  TAMANHOS: ['Individual', '500 ml', '1,5 litro'],
  DETALHES: ['1 unidade', 'Para dividir', 'O maior'],   // aparece embaixo do tamanho
  // precos: na mesma ordem dos tamanhos acima
  SABORES: [
    {
      id: 'frango', nome: 'Frango com Catupiry',
      desc: 'Frango cremoso com Catupiry.',
      precos: [18, 25, 115],
      largura: 540, altura: 405,
      alt: 'Recheio de frango desfiado cremoso com milho'
    },
    {
      id: 'palmito', nome: 'Palmito',
      desc: 'Recheio de palmito.',
      precos: [18, 25, 115],
      largura: 440, altura: 330,
      alt: 'Recheio cremoso claro em um pote'
    },
    {
      id: 'seca', nome: 'Carne seca',
      desc: 'Carne seca desfiada, no ponto certo.',
      selo: 'Queridinha dos clientes',   // etiqueta na foto (opcional)
      precos: [22, 29, 119],
      largura: 440, altura: 330,
      alt: 'Carne seca desfiada na frigideira'
    },
    {
      id: 'maluca', nome: 'Carne maluca',
      desc: 'Recheio de carne maluca.',
      precos: [22, 29, 119],
      largura: 480, altura: 360,
      alt: 'Empadas douradas sobre uma tábua de madeira'
    }
  ]
};
