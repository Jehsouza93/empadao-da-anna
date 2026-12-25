{
const D = JSON.parse(document.getElementById('dados').textContent);
const $ = i => document.getElementById(i), todos = s => document.querySelectorAll(s);
const CHAVE = 'empadao2-pedido', ULTIMO = 'empadao2-ultimo', CAMPOS = ['nome', 'fone', 'data', 'hora', 'pag', 'obs', 'cep', 'rua', 'numero', 'compl', 'bairro', 'cidade'];
const texto = i => $(i).value.trim();
const brl = n => 'R$ ' + n.toFixed(2).replace('.', ',');
const dois = n => String(n).padStart(2, '0');
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const marca = t => esc(t).replace(/\[(.+?)\]/g, '<mark class="ph">$1</mark>');   // [texto] = falta confirmar
const acha = (lista, id) => lista.find(x => x.id === id);
const agora = new Date(), hoje = [agora.getFullYear(), dois(agora.getMonth() + 1), dois(agora.getDate())].join('-');

/* ---------- Pedido ----------
   Cada item: {tipo:'sabor'|'caixa', id, tam, sabores:{id:quantidade}, extras:[id], bilhete, q} */
let itens = [], modo = '', tentou = false;
const conta = s => Object.values(s).reduce((a, b) => a + b, 0);
const unitario = l => {
  const base = l.tipo === 'caixa' ? acha(D.caixas, l.id).preco : acha(D.sabores, Object.keys(l.sabores)[0])?.precos[l.tam];
  const partes = [base, ...l.extras.map(e => acha(D.adicionais, e).preco)];
  return {valor: partes.reduce((a, p) => a + (p ?? 0), 0), falta: partes.some(p => p == null)};
};
const nome = l => l.tipo === 'caixa' ? acha(D.caixas, l.id).nome : acha(D.sabores, Object.keys(l.sabores)[0]).produto;
const detalhes = l => [
  l.tipo === 'sabor' ? acha(D.tamanhos, l.tam).nome : 'Sabores: ' + Object.entries(l.sabores).map(([s, q]) => `${q} ${acha(D.sabores, s).nome}`).join(', '),
  ...l.extras.map(e => '+ ' + acha(D.adicionais, e).nome),
  l.bilhete && `Bilhete: "${l.bilhete}"`].filter(Boolean);
const valor = l => { const u = unitario(l); return u.falta ? (u.valor ? brl(u.valor * l.q) + ' + a confirmar' : 'Valor a confirmar') : brl(u.valor * l.q); };
const soma = () => itens.reduce((a, l) => { const u = unitario(l); return {n: a.n + l.q, v: a.v + u.valor * l.q, falta: a.falta || u.falta}; }, {n: 0, v: 0, falta: false});
const igual = (a, b) => JSON.stringify({...a, q: 0}) === JSON.stringify({...b, q: 0});

// Só aceita itens que ainda existem no cardápio (o que ficou salvo pode ser antigo)
const valido = l => { try {
  const ok = Object.entries(l.sabores).every(([s, q]) => acha(D.sabores, s) && q > 0) && l.extras.every(e => acha(D.adicionais, e)) && l.q > 0;
  return ok && (l.tipo === 'caixa' ? conta(l.sabores) === acha(D.caixas, l.id).quantidade : conta(l.sabores) === 1 && !!acha(D.tamanhos, l.tam));
} catch { return false; } };
const le = k => { try { const s = JSON.parse(localStorage.getItem(k)); return s && Array.isArray(s.itens) ? s : null; } catch { return null; } };
const guarda = k => { try { localStorage.setItem(k, JSON.stringify(estado())); } catch {} };
const estado = () => ({itens, modo, f: Object.fromEntries(CAMPOS.map(i => [i, $(i).value]))});
const aplica = s => {
  itens = (s.itens || []).filter(valido);
  modo = ['ret', 'ent'].includes(s.modo) ? s.modo : '';
  CAMPOS.forEach(i => { $(i).value = s.f?.[i] || ''; });
  if ($('data').value < hoje) $('data').value = '';
};

const endereco = () => [[texto('rua'), texto('numero'), texto('compl')].filter(Boolean).join(', '), texto('bairro'), texto('cidade'), texto('cep') && 'CEP ' + texto('cep')].filter(Boolean).join(' - ');

/* ---------- Mensagem do WhatsApp ---------- */
const LINHA = '------------------------------';
const mensagem = () => {
  const h = new Date(), dia = [dois(h.getDate()), dois(h.getMonth() + 1)], hora = [h.getHours(), h.getMinutes(), h.getSeconds()].map(dois);
  const s = soma(), ent = modo === 'ent', d = $('data').value, obs = $('obs').value.trim();
  const total = brl(s.v) + (s.falta ? ' + itens a confirmar' : '') + (ent ? ' + entrega' : '');
  return [`*Pedido Empadão da Anna: ${dia.join('')}-${hora.join('')}*`,
    `Feito em ${dia.join('/')}/${h.getFullYear()} às ${hora.slice(0, 2).join(':')}`, LINHA,
    `*Nome:* ${$('nome').value.trim()}`, `*Fone:* ${$('fone').value.trim()}`,
    `*Tipo:* ${ent ? 'Entrega por aplicativo' : 'Retirada no Jd. São Luís'}`,
    ent && `*Endereço:* ${endereco()}`,
    `*Para:* ${d.split('-').reverse().join('/')} às ${$('hora').value}`, LINHA,
    ...itens.flatMap(l => [`➡️ ${l.q}x ${nome(l)}: ${valor(l)}`, ...detalhes(l).map(t => '     ' + t)]),
    obs && `*Observações:* ${obs}`, LINHA,
    `*TOTAL (${s.n} ${s.n === 1 ? 'item' : 'itens'}): ${total}*`, LINHA,
    `*Pagamento:* ${$('pag').value} (a pagar)`].filter(Boolean).join('\n');
};
const linkWhats = () => `https://wa.me/${D.whats}?text=${encodeURIComponent(mensagem())}`;

/* ---------- Validação ---------- */
const problemas = () => {
  const p = [], d = $('data').value, h = $('hora').value, a = new Date();
  if (!itens.length) p.push(['comecar', '', 'Escolher um item do cardápio']);
  if (!modo) p.push(['modos-a', 'Escolha retirar ou receber em casa.', 'Dizer se vai retirar ou receber']);
  if (modo === 'ent') {
    if (!texto('rua')) p.push(['rua', 'Escreva a rua.', 'Escrever a rua da entrega']);
    if (!texto('numero')) p.push(['numero', 'Escreva o número.', 'Escrever o número da casa ou prédio']);
    if (!texto('bairro')) p.push(['bairro', 'Escreva o bairro.', 'Escrever o bairro']);
  }
  if (!$('nome').value.trim()) p.push(['nome', 'Escreva seu nome.', 'Escrever seu nome']);
  if (!/^\d{10,13}$/.test($('fone').value.replace(/\D/g, ''))) p.push(['fone', 'Escreva o telefone com DDD, como (11) 90000-0000.', 'Escrever seu telefone com DDD']);
  if (!d || d < hoje) p.push(['data', d ? 'Escolha um dia a partir de hoje.' : 'Escolha o dia.', 'Escolher o dia']);
  if (!h) p.push(['hora', 'Escolha o horário.', 'Escolher o horário']);
  else if (d === hoje && h <= dois(a.getHours()) + ':' + dois(a.getMinutes())) p.push(['hora', 'Esse horário já passou.', 'Escolher um horário mais tarde']);
  if (!$('pag').value) p.push(['pag', 'Escolha a forma de pagamento.', 'Escolher a forma de pagamento']);
  return p;
};
const mostraErros = so => {
  todos('#cardapio .erro, #form .erro').forEach(e => e.remove());
  todos('#cardapio [aria-invalid], #form [aria-invalid]').forEach(e => { e.removeAttribute('aria-invalid'); });
  const p = problemas().filter(x => so ? x[0] === so : tentou);
  p.filter(x => x[1]).forEach(([id, texto]) => {
    const e = document.createElement('p');
    e.className = 'erro'; e.textContent = texto; e.id = 'erro-' + id;
    $(id).after(e); $(id).setAttribute('aria-invalid', 'true'); $(id).setAttribute('aria-errormessage', e.id);
  });
  const caixa = $('faltou'), html = so ? '' : p.map(x => `<li><a href="#${x[0]}">${x[2]}</a></li>`).join('');
  if (caixa.lastChild.innerHTML !== html) caixa.lastChild.innerHTML = html;
  caixa.hidden = !html;
};
const vaiPara = id => { const e = $(id); (e.matches('.modos') ? e.querySelector('input') : e).focus({preventScroll: true}); e.scrollIntoView({block: 'center'}); };

/* ---------- Atualiza a página ---------- */
const doTamanho = chave => { const [s, tam] = chave.split(':'); return itens.filter(l => l.tipo === 'sabor' && l.id === s && l.tam === tam); };
const atualiza = () => {
  const s = soma(), foco = document.activeElement?.id, ultimo = le(ULTIMO)?.itens.filter(valido) || [], ent = modo === 'ent';
  $('itens').innerHTML = itens.map((l, i) => `<li><b>${marca(nome(l))}</b><b>${valor(l)}</b><div class="det">${detalhes(l).map(t => `<small>${t.startsWith('Bilhete') ? esc(t) : marca(t)}</small>`).join('')}</div>
    <span class="acoes"><span class="mais-menos"><button type="button" id="i-${i}-menos" data-i="${i}" data-v="-1" aria-label="Tirar um: ${esc(nome(l))}">−</button><output aria-label="Quantidade">${l.q}</output><button type="button" id="i-${i}-mais" data-i="${i}" data-v="1" aria-label="Colocar mais um: ${esc(nome(l))}">+</button></span>
    <button class="link" type="button" id="i-${i}-editar" data-i="${i}" aria-label="Personalizar: ${esc(nome(l))}">Personalizar</button></span></li>`).join('');
  todos('[data-add]').forEach(b => {
    const q = doTamanho(b.dataset.add).reduce((a, l) => a + l.q, 0), [menos, conta] = b.parentElement.children, rotulo = b.getAttribute('aria-label').split(': ')[1];
    menos.hidden = conta.hidden = !q; conta.textContent = q;
    b.textContent = q ? '+' : 'Selecionar'; b.classList.toggle('add', !q); b.setAttribute('aria-label', `${q ? 'Colocar mais um' : 'Selecionar'}: ${rotulo}`);
  });
  $('num').textContent = s.n;
  $('barra-txt').textContent = `${s.n} ${s.n === 1 ? 'item' : 'itens'} • ${brl(s.v)}${s.falta ? ' +' : ''}`;
  $('barra').hidden = !s.n; $('vazio').hidden = s.n > 0; $('rodape').hidden = !s.n;
  $('total').textContent = brl(s.v);
  $('ressalva').textContent = [s.falta && 'mais os itens a confirmar', ent && s.n && 'sem a entrega'].filter(Boolean).join(', ');
  $('volta').hidden = s.n > 0 || !ultimo.length; $('repetir2').hidden = !ultimo.length;
  $('volta-itens').textContent = ultimo.map(l => `${l.q}x ${nome(l)}`).join(', ');
  todos('[name=modo-a]').forEach(r => { r.checked = r.value === modo; });
  $('box-a').hidden = !ent; $('ret-msg-a').hidden = modo !== 'ret';
  $('receber').hidden = !modo;
  $('receber').firstElementChild.textContent = ent ? 'Entrega por aplicativo' + (texto('rua') ? ': ' + endereco() : '') : 'Retirada no Jd. São Luís';
  todos('.limpar').forEach(b => { b.hidden = !(s.n || modo || ['data', 'hora', 'pag', 'obs'].some(texto)); });
  $('enviar').href = problemas().length ? '#pedido' : linkWhats();
  $('passo').hidden = true;
  mostraErros(); guarda(CHAVE);
  try { window.claude?.hot?.snapshot(estado); } catch {}
  if (foco && document.activeElement?.id !== foco && $(foco)) $(foco).focus({preventScroll: true});
};
let relogio, antes = null;
const avisa = (texto, desfaz) => {
  $('aviso').firstElementChild.textContent = texto; $('desfazer').hidden = !desfaz; $('aviso').hidden = false;
  clearTimeout(relogio); relogio = setTimeout(() => { $('aviso').hidden = true; }, desfaz ? 8000 : 3000);
};

/* ---------- Tela "Personalize seu pedido" ---------- */
let t = null, aberta = '', erroEtapa = '';
const abre = (item, editar = -1) => {
  t = structuredClone(item); t.editar = editar;
  aberta = pendente()?.id || ''; erroEtapa = '';
  desenha(); $('tela').showModal(); document.querySelector('.corpo').scrollTop = 0;
};
const novo = chave => {
  const [tipo, id, tam] = chave.split(':');
  return {tipo, id, tam: tam || '', sabores: tipo === 'sabor' ? {[id]: 1} : {}, extras: [], bilhete: '', q: 1};
};
const etapas = () => {
  const lista = [];
  if (t.tipo === 'sabor') {
    const s = Object.keys(t.sabores)[0];
    lista.push({id: 'tam', titulo: 'Escolha o tamanho', regra: 'Escolha 1', obrigatoria: true, pronta: !!t.tam, escolha: t.tam && acha(D.tamanhos, t.tam).nome,
      corpo: D.tamanhos.map(x => opcao('radio', 'tam', x.id, x.nome, x.rende, acha(D.sabores, s).precos[x.id], t.tam === x.id)).join('')});
    lista.push({id: 'sab', titulo: 'Escolha o sabor', regra: 'Escolha 1', obrigatoria: true, pronta: true, escolha: acha(D.sabores, s).nome,
      corpo: D.sabores.map(x => opcao('radio', 'sab', x.id, x.nome, x.desc, t.tam ? x.precos[t.tam] : undefined, s === x.id)).join('')});
  } else {
    const total = acha(D.caixas, t.id).quantidade, n = conta(t.sabores);
    lista.push({id: 'sab', titulo: 'Escolha os sabores', regra: `Escolha ${total}`, obrigatoria: true, pronta: n === total,
      escolha: n ? `${n} de ${total}: ` + Object.entries(t.sabores).map(([s, q]) => `${q} ${acha(D.sabores, s).nome}`).join(', ') : '',
      corpo: D.sabores.map(x => { const q = t.sabores[x.id] || 0; return `<div class="linha conta"><span>${esc(x.nome)}</span><span class="mais-menos"><button type="button" id="c-${x.id}-menos" data-sab="${x.id}" data-v="-1" aria-label="Tirar um: ${esc(x.nome)}" ${q ? '' : 'disabled'}>−</button><output aria-label="Quantidade de ${esc(x.nome)}">${q}</output><button type="button" id="c-${x.id}-mais" data-sab="${x.id}" data-v="1" aria-label="Colocar mais um: ${esc(x.nome)}" ${n < total ? '' : 'disabled'}>+</button></span></div>`; }).join('')});
  }
  const extras = [...t.extras.map(e => acha(D.adicionais, e).nome), t.bilhete.trim() && 'Bilhete'].filter(Boolean);
  lista.push({id: 'ext', titulo: 'Adicionais, embalagem e bilhete', regra: 'Escolha se quiser', obrigatoria: false, pronta: extras.length > 0, escolha: extras.join(', '),
    corpo: D.adicionais.map(x => opcao('checkbox', 'ext', x.id, x.nome, '', x.preco, t.extras.includes(x.id))).join('') +
      `<label class="bilhete" for="bilhete">Bilhete para quem vai receber</label><textarea id="bilhete" maxlength="140" placeholder="Até 140 letras">${esc(t.bilhete)}</textarea>`});
  return lista;
};
const opcao = (tipo, grupo, id, titulo, sub, preco, marcada) => `<label class="linha"><input type="${tipo}" name="o-${grupo}" id="o-${grupo}-${id}" value="${id}" ${marcada ? 'checked' : ''}><span>${marca(titulo)}${sub ? `<small>${marca(sub)}</small>` : ''}</span>${preco === undefined ? '' : `<b>${preco === null ? '<mark class="ph">preço</mark>' : brl(preco)}</b>`}</label>`;
const pendente = () => etapas().find(e => e.obrigatoria && !e.pronta);
const desenha = () => {
  const foco = document.activeElement?.id, caixa = t.tipo === 'caixa' && acha(D.caixas, t.id), sab = !caixa && acha(D.sabores, Object.keys(t.sabores)[0]), p = caixa || sab;
  $('tela-foto').src = document.querySelector(`[data-foto="${p.foto}"]`).src; $('tela-foto').alt = p.alt;
  $('tela-nome').textContent = nome(t); $('tela-desc').innerHTML = marca(caixa ? caixa.rende : t.tam ? `${acha(D.tamanhos, t.tam).nome} ${acha(D.tamanhos, t.tam).rende}` : p.desc);
  $('etapas').innerHTML = etapas().map(e => {
    const on = aberta === e.id;
    return `<section class="etapa" id="et-${e.id}"><div class="cab"><div><h3>${e.titulo}</h3><p>${e.regra} <b>(${e.obrigatoria ? 'Obrigatório' : 'Opcional'})</b></p></div>
      <button type="button" class="sel ${e.pronta ? 'feito' : ''}" id="sel-${e.id}" data-etapa="${e.id}" aria-expanded="${on}" aria-label="${on ? 'Fechar' : e.pronta ? 'Trocar' : 'Selecionar'}: ${e.titulo}">${on ? 'Fechar' : e.pronta ? 'Trocar' : 'Selecionar'}</button>
      ${e.escolha ? `<span class="escolha">${e.pronta ? '✓ ' : ''}${marca(e.escolha)}</span>` : ''}</div>
      ${erroEtapa === e.id && !e.pronta ? `<p class="erro" role="alert">${e.id === 'tam' ? 'Escolha um tamanho para continuar.' : 'Complete os sabores para continuar.'}</p>` : ''}
      <div class="lista" ${on ? '' : 'hidden'} ${e.id === 'ext' ? '' : `role="group" aria-label="${e.titulo}"`}>${e.corpo}</div></section>`;
  }).join('');
  $('qtd').textContent = t.q; $('menos').disabled = t.q < 2; preco();
  if (foco && $(foco)) $(foco).focus({preventScroll: true});
};
const preco = () => { const falta = t.tipo === 'sabor' && !t.tam; $('por').textContent = (t.editar < 0 ? 'Adicionar' : 'Salvar') + (falta ? '' : ' • ' + valor(t).replace('Valor', 'valor')); };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-item],[data-add],[data-tira]');
  if (!b) return;
  if (b.dataset.item) return abre(novo(b.dataset.item));
  if (b.dataset.add) {
    const l = novo('sabor:' + b.dataset.add), mesmo = itens.find(x => igual(x, l));
    if (mesmo) mesmo.q = Math.min(99, mesmo.q + 1); else itens.push(l);
  } else {
    // Tira primeiro dos que não foram personalizados
    const lista = doTamanho(b.dataset.tira), l = lista.find(x => !x.extras.length && !x.bilhete) || lista.at(-1);
    if (l && --l.q < 1) itens.splice(itens.indexOf(l), 1);
  }
  atualiza();
  if (b.hidden) b.parentElement.querySelector('[data-add]').focus({preventScroll: true});
});
$('etapas').addEventListener('click', e => {
  const b = e.target.closest('[data-etapa]'), c = e.target.closest('[data-sab]');
  if (b) { aberta = aberta === b.dataset.etapa ? '' : b.dataset.etapa; desenha(); }
  if (c) {
    const q = (t.sabores[c.dataset.sab] || 0) + Number(c.dataset.v), id = c.id;
    if (q) t.sabores[c.dataset.sab] = q; else delete t.sabores[c.dataset.sab];
    desenha();
    if ($(id).disabled) $('sel-sab').focus({preventScroll: true});
  }
  // Toque em uma opção única: guarda e segue para a próxima etapa. Com as setas do teclado a lista fica aberta.
  if (e.target.matches('input[type=radio]') && e.detail > 0) setTimeout(() => {
    const veio = aberta; aberta = pendente()?.id || ''; desenha(); $('sel-' + veio)?.focus({preventScroll: true});
  }, 180);
});
$('etapas').addEventListener('change', e => {
  const i = e.target;
  if (i.name === 'o-tam') t.tam = i.value;
  else if (i.name === 'o-sab') { t.id = i.value; t.sabores = {[i.value]: 1}; }
  else if (i.name === 'o-ext') t.extras = D.adicionais.map(x => x.id).filter(x => $('o-ext-' + x).checked);
  else return;
  desenha();
});
$('etapas').addEventListener('input', e => { if (e.target.id === 'bilhete') t.bilhete = e.target.value; });
$('menos').addEventListener('click', () => { t.q = Math.max(1, t.q - 1); desenha(); });
$('mais').addEventListener('click', () => { t.q = Math.min(99, t.q + 1); desenha(); });
$('fechar').addEventListener('click', () => $('tela').close());
$('tela').addEventListener('click', e => { if (e.target === $('tela')) $('tela').close(); });
$('por').addEventListener('click', () => {
  const falta = pendente();
  if (falta) { aberta = erroEtapa = falta.id; desenha(); $('et-' + falta.id).scrollIntoView({block: 'start'}); $('et-' + falta.id).querySelector('.lista input,.lista button:enabled').focus({preventScroll: true}); return; }
  const {editar, ...l} = t; l.bilhete = l.bilhete.trim();
  l.sabores = Object.fromEntries(D.sabores.filter(s => l.sabores[s.id]).map(s => [s.id, l.sabores[s.id]]));
  if (editar >= 0) itens.splice(editar, 1);
  const mesmo = itens.find(x => igual(x, l));
  if (mesmo) mesmo.q = Math.min(99, mesmo.q + l.q); else itens.splice(editar < 0 ? itens.length : editar, 0, l);
  $('tela').close(); atualiza(); avisa(editar < 0 ? 'Entrou na sua caixinha' : 'Item atualizado');
});

/* ---------- Carrinho e formulário ---------- */
$('itens').addEventListener('click', e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const i = Number(b.dataset.i);
  if (!b.dataset.v) return abre(itens[i], i);
  const copia = structuredClone(estado());
  itens[i].q = Math.min(99, itens[i].q + Number(b.dataset.v));
  if (itens[i].q < 1) { antes = copia; itens.splice(i, 1); atualiza(); avisa('Item retirado.', true); $('desfazer').focus({preventScroll: true}); } else atualiza();
});
// Limpar zera itens, retirada ou entrega, dia, horário, pagamento e observações. Nome, telefone e endereço ficam.
todos('.limpar').forEach(b => b.addEventListener('click', () => {
  antes = structuredClone(estado()); itens = []; modo = ''; tentou = false;
  ['data', 'hora', 'pag', 'obs'].forEach(i => { $(i).value = ''; });
  atualiza(); avisa('Pedido limpo.', true); $('desfazer').focus({preventScroll: true});
}));
$('desfazer').addEventListener('click', () => { aplica(antes); $('aviso').hidden = true; atualiza(); });
todos('.repetir').forEach(b => b.addEventListener('click', () => { const s = le(ULTIMO); if (!s) return; aplica({...s, f: {...s.f, data: ''}}); atualiza(); vaiPara('enviar'); }));
todos('[name=modo-a]').forEach(r => r.addEventListener('change', () => { modo = r.value; atualiza(); }));

/* CEP: busca a rua no ViaCEP e, se ele não responder, na BrasilAPI. Sem resposta, a pessoa digita. */
const pega = async url => {
  const r = await fetch(url, {signal: AbortSignal.timeout(5000), referrerPolicy: 'no-referrer'});
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(r.status);
  return r.json();
};
const buscaCep = async n => {
  try { const d = await pega(`https://viacep.com.br/ws/${n}/json/`); return !d || d.erro ? null : {rua: d.logradouro, bairro: d.bairro, cidade: d.localidade, uf: d.uf}; }
  catch { const d = await pega(`https://brasilapi.com.br/api/cep/v1/${n}`); return d && {rua: d.street, bairro: d.neighborhood, cidade: d.city, uf: d.state}; }
};
const dizCep = t => { $('cep-msg').textContent = t; };
const ENDERECO = ['rua', 'bairro', 'cidade'];
let ultimoCep = '', veioDoCep = {};
$('cep').addEventListener('input', async () => {
  const c = $('cep'), n = c.value.replace(/\D/g, '').slice(0, 8);
  if (c.selectionStart === c.value.length) c.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n;
  if (n.length < 8) { ultimoCep = ''; return; }
  if (n === ultimoCep) return;
  ultimoCep = n; dizCep('Buscando o endereço...');
  let d, falhou = false;
  try { d = await buscaCep(n); } catch { falhou = true; }
  if (ultimoCep !== n) return;   // a pessoa já mudou o CEP
  // O que veio do CEP anterior não vale para o novo; o que a pessoa digitou fica
  if (!d) { ENDERECO.forEach(i => { if (veioDoCep[i] && $(i).value === veioDoCep[i]) $(i).value = ''; }); veioDoCep = {}; atualiza(); }
  if (falhou) return dizCep('Não consegui buscar agora. Preencha o endereço abaixo.');
  if (!d) return dizCep('Não encontrei esse CEP. Confira os números ou preencha abaixo.');
  $('rua').value = d.rua || ''; $('bairro').value = d.bairro || ''; $('cidade').value = d.cidade ? `${d.cidade}/${d.uf}` : '';
  veioDoCep = Object.fromEntries(ENDERECO.map(i => [i, $(i).value]));
  dizCep(d.rua ? 'Endereço encontrado. Falta o número.' : 'Encontrei a cidade. Complete a rua e o bairro.');
  atualiza();
  if (document.activeElement === c) $(d.rua ? 'numero' : 'rua').focus();
});
$('box-a').addEventListener('input', () => atualiza());
$('fone').addEventListener('input', () => {
  const c = $('fone'), d = c.value.replace(/\D/g, '');
  if (c.selectionStart !== c.value.length || d.length > 11 || d.length < 3) return;
  const m = d.length > 10 ? 7 : 6;
  c.value = `(${d.slice(0, 2)}) ${d.slice(2, m)}` + (d.length > m ? '-' + d.slice(m) : '');
});
$('fone').addEventListener('blur', () => { if ($('fone').value && !tentou) mostraErros('fone'); });
$('form').addEventListener('input', e => { atualiza(); });
$('form').addEventListener('submit', e => e.preventDefault());
$('enviar').addEventListener('click', e => {
  const p = problemas();
  if (p.length) { e.preventDefault(); tentou = true; mostraErros(); vaiPara(p[0][0]); return; }
  $('enviar').href = linkWhats(); guarda(ULTIMO);
  $('txt').hidden = true; $('passo').hidden = false; $('copiar').textContent = 'Copiar pedido';
  setTimeout(() => $('passo').scrollIntoView({block: 'nearest'}), 300);
});
$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(mensagem()); $('copiar').textContent = 'Pedido copiado'; }
  catch { $('txt').value = mensagem(); $('txt').hidden = false; $('txt').select(); }
});

/* ---------- Navegação ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.id === 'enviar' || e.defaultPrevented) return;
  const id = a.getAttribute('href').slice(1); if (!$(id)) return;
  e.preventDefault();
  if (a.closest('#faltou')) vaiPara(id); else $(id).scrollIntoView();
});
const olho = new IntersectionObserver(([e]) => { $('barra').style.visibility = e.isIntersecting ? 'hidden' : ''; });
olho.observe($('pedido'));
$('data').min = hoje;
if (location.hostname.endsWith('.netlify.app')) document.documentElement.classList.add('selo-netlify');
const inicia = s => { s = s?.itens ? s : le(CHAVE); if (s) aplica(s); atualiza(); };
if (window.claude?.hot?.ready) window.claude.hot.ready(inicia); else inicia(window.claude?.hot?.data);
}
