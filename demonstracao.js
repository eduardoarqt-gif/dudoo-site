/* Botão "Demonstração" do cabeçalho de TODAS as páginas do site dudoo.app.br (04/12/2026, pedido do Eduardo).
 *
 * O botão que já existe no topo de cada página (classe `nav-cta`: "Marcar conversa", "Quero conhecer", "Falar com a gente") vira "Demonstração" e abre uma janela
 * com o formulário de cadastro, no estilo das janelas de "peça uma demonstração" de outros sistemas. Um arquivo só para o site inteiro: a página (Arq, Lite e
 * seus negócios, Trips e a inicial) só carrega este script; o botão e a janela são montados aqui, então nenhuma página precisa ser reescrita.
 *
 * - Envia para a mesma função do site das fichas de interesse (`lead_site`), com o produto e a origem da página (a inicial pergunta qual Dudoo interessa).
 * - Um envio por abertura: o botão desliga ao enviar (o clique repetido já duplicou cadastros em 25/11/2026).
 * - Tema claro como o resto do site; Esc, o X e o clique fora fecham; o foco fica dentro da janela enquanto ela está aberta.
 * Fonte única em `ferramentas/paginas_site/fontes_site/demonstracao.js` (Lite); `publicar_dudoo_site.py` copia para a raiz do site. */
(function () {
  'use strict';
  if (window.__dudooDemonstracao) { return; }
  window.__dudooDemonstracao = true;

  var URL_LEAD = 'https://www.eduardoschmidt.arq.br/_functions/lead_site';
  var CHAVE_LEAD = 'dudoo-site-lead-v1';
  var WHATSAPP = 'https://wa.me/5548984212410?text=' + encodeURIComponent('Quero saber mais sobre o Dudoo');
  var COR_PADRAO = '#7E6A3F';
  var ESCOLHAS = [
    ['Dudoo Arq', 'Dudoo Arq (escritório de arquitetura ou engenharia)', 'duda-arquitetura'],
    ['Dudoo Lite', 'Dudoo Lite (qualquer negócio de serviço)', 'duda-lite-generico'],
    ['Dudoo Trips', 'Dudoo Trips (viagens)', 'dudoo-trips-site'],
    ['Dudoo', 'Ainda não sei', 'dudoo-site-inicio']
  ];

  // ---------------------------------------------------------------- onde estamos
  function contexto() {
    var partes = location.pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (partes[0] === 'arq') { return { produto: 'Dudoo Arq', origem: 'duda-arquitetura', rotuloEmpresa: 'Escritório' }; }
    if (partes[0] === 'trips') { return { produto: 'Dudoo Trips', origem: 'dudoo-trips-site', rotuloEmpresa: 'Empresa' }; }
    if (partes[0] === 'lite') { return { produto: 'Dudoo Lite', origem: 'duda-lite-' + (partes[1] || 'generico'), rotuloEmpresa: 'Empresa ou negócio' }; }
    return { produto: '', origem: 'dudoo-site-inicio', rotuloEmpresa: 'Empresa ou negócio', escolher: true };
  }

  function raizes() {
    var lista = [document];
    document.querySelectorAll('*').forEach(function (el) { if (el.shadowRoot) { lista.push(el.shadowRoot); } });
    return lista;
  }

  // ---------------------------------------------------------------- janela
  var fundo = null, ultimoFoco = null, enviando = false, cor = COR_PADRAO;

  var CSS = '' +
    '.dd-fundo{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(24,20,14,.58);overflow:auto;font-family:Jost,Sora,system-ui,sans-serif}' +
    '.dd-fundo.dd-aberto{display:flex}' +
    '.dd-cartao{position:relative;box-sizing:border-box;width:100%;max-width:640px;margin:auto;padding:30px 32px 26px;background:#fff;border:1px solid #DCD3B9;border-radius:20px;box-shadow:0 24px 70px rgba(24,20,14,.35);color:#1b1714}' +
    '.dd-cartao h2{margin:0 36px 6px 0;font-size:24px;line-height:1.2;font-weight:600;letter-spacing:-.01em}' +
    '.dd-sub{margin:0 0 20px;font-size:14.5px;line-height:1.45;color:#6b6252}' +
    '.dd-fechar{position:absolute;top:16px;right:16px;width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:#1b1714;font-size:24px;line-height:1;cursor:pointer}' +
    '.dd-fechar:hover{background:#F0EAD9}' +
    '.dd-grade{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}' +
    '.dd-campo{display:flex;flex-direction:column;gap:5px;min-width:0}.dd-campo.dd-cheio{grid-column:1/-1}' +
    '.dd-campo label{font-size:12.5px;font-weight:500;color:#6b6252}' +
    '.dd-campo input,.dd-campo select{box-sizing:border-box;width:100%;height:44px;padding:0 14px;border:1px solid #DCD3B9;border-radius:10px;background:#F7F4EC;color:#1b1714;font:inherit;font-size:15px}' +
    '.dd-campo input:focus,.dd-campo select:focus{outline:2px solid var(--dd-cor);outline-offset:1px;background:#fff}' +
    '.dd-aceite{display:flex;gap:10px;align-items:flex-start;margin:16px 0 0;font-size:13px;line-height:1.4;color:#6b6252}.dd-aceite input{margin:2px 0 0;flex-shrink:0}' +
    '.dd-enviar{display:block;width:100%;height:50px;margin-top:18px;border:0;border-radius:999px;background:var(--dd-cor);color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer}' +
    '.dd-enviar:hover{filter:brightness(1.08)}.dd-enviar:disabled{opacity:.6;cursor:default;filter:none}' +
    '.dd-erro{display:none;margin-top:12px;font-size:13.5px;color:#b3261e}.dd-erro.dd-ver{display:block}' +
    '.dd-nota{margin:14px 0 0;font-size:12.5px;line-height:1.45;color:#8a8069;text-align:center}.dd-nota a{color:inherit;text-decoration:underline}' +
    '.dd-pronto{display:none;padding:18px 0 6px;text-align:center}.dd-pronto strong{display:block;font-size:20px;margin-bottom:8px}.dd-pronto p{margin:0 0 18px;color:#6b6252;font-size:15px;line-height:1.5}' +
    '.dd-cartao.dd-feito form{display:none}.dd-cartao.dd-feito .dd-pronto{display:block}.dd-cartao.dd-feito .dd-sub{display:none}' +
    '@media(max-width:620px){.dd-grade{grid-template-columns:1fr}.dd-cartao{padding:26px 20px 22px}.dd-cartao h2{font-size:21px}}';

  function campo(id, rotulo, tipo, extra, cheio) {
    return '<div class="dd-campo' + (cheio ? ' dd-cheio' : '') + '"><label for="dd-' + id + '">' + rotulo + '</label><input id="dd-' + id + '" name="' + id + '" type="' + tipo + '" ' + (extra || '') + '></div>';
  }

  function montar(ctx) {
    var estilo = document.createElement('style');
    estilo.textContent = CSS;
    document.head.appendChild(estilo);
    var escolha = '';
    if (ctx.escolher) {
      escolha = '<div class="dd-campo dd-cheio"><label for="dd-produto">Qual Dudoo te interessa?</label><select id="dd-produto" name="produto">' +
        ESCOLHAS.map(function (e, i) { return '<option value="' + i + '">' + e[1] + '</option>'; }).join('') + '</select></div>';
    }
    fundo = document.createElement('div');
    fundo.className = 'dd-fundo';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-modal', 'true');
    fundo.setAttribute('aria-labelledby', 'dd-titulo');
    fundo.innerHTML = '<div class="dd-cartao">' +
      '<button type="button" class="dd-fechar" aria-label="Fechar">&times;</button>' +
      '<h2 id="dd-titulo">Peça uma demonstração</h2>' +
      '<p class="dd-sub">Deixe seus dados que nossa equipe entra em contato para combinar a demonstração.</p>' +
      '<form novalidate><div class="dd-grade">' +
      campo('nome', 'Nome', 'text', 'autocomplete="name" placeholder="Seu nome" required') +
      campo('email', 'E-mail', 'email', 'autocomplete="email" placeholder="voce@email.com.br" required') +
      campo('whatsapp', 'WhatsApp', 'tel', 'autocomplete="tel" inputmode="tel" placeholder="(00) 00000-0000" maxlength="16" required') +
      campo('empresa', ctx.rotuloEmpresa + ' <span style="font-weight:400">(opcional)</span>', 'text', 'autocomplete="organization" placeholder="Nome do ' + (ctx.produto === 'Dudoo Arq' ? 'escritório' : 'negócio') + '"') +
      escolha + '</div>' +
      '<label class="dd-aceite"><input type="checkbox" name="consentimento"><span>Concordo que meus dados sejam guardados para este contato.</span></label>' +
      '<div class="dd-erro" role="alert"></div>' +
      '<button type="submit" class="dd-enviar">Quero uma demonstração</button>' +
      '<p class="dd-nota">Prefere falar agora? <a href="' + WHATSAPP + '" target="_blank" rel="noopener">Chame no WhatsApp</a>.</p>' +
      '</form>' +
      '<div class="dd-pronto"><strong>Recebemos seus dados.</strong><p>Nossa equipe entra em contato em breve para combinar a demonstração.</p>' +
      '<button type="button" class="dd-enviar dd-ok">Fechar</button></div></div>';
    document.body.appendChild(fundo);

    var cartao = fundo.querySelector('.dd-cartao'), form = fundo.querySelector('form'), erro = fundo.querySelector('.dd-erro');
    fundo.addEventListener('mousedown', function (e) { if (e.target === fundo) { fechar(); } });
    fundo.querySelector('.dd-fechar').addEventListener('click', fechar);
    fundo.querySelector('.dd-ok').addEventListener('click', fechar);
    document.addEventListener('keydown', function (e) {
      if (!fundo.classList.contains('dd-aberto')) { return; }
      if (e.key === 'Escape') { fechar(); return; }
      if (e.key === 'Tab') {   // o foco não sai da janela
        var itens = [].slice.call(fundo.querySelectorAll('button,input,select,a[href]')).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
        if (!itens.length) { return; }
        var primeiro = itens[0], ultimo = itens[itens.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    });
    form.elements.whatsapp.addEventListener('input', function () {   // (00) 00000-0000
      var d = this.value.replace(/\D/g, '').slice(0, 11);
      this.value = d.length > 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7) : d.length > 6 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6) : d.length > 2 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : d;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (enviando) { return; }
      var v = form.elements, mostrar = function (t) { erro.textContent = t; erro.classList.add('dd-ver'); };
      erro.classList.remove('dd-ver');
      if (!v.nome.value.trim()) { mostrar('Digite o seu nome.'); v.nome.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.value.trim())) { mostrar('Digite um e-mail válido, como voce@email.com.br.'); v.email.focus(); return; }
      if (v.whatsapp.value.replace(/\D/g, '').length < 10) { mostrar('Digite o WhatsApp com DDD, como (48) 99999-9999.'); v.whatsapp.focus(); return; }
      if (!v.consentimento.checked) { mostrar('Para enviar, marque a caixa de concordância.'); v.consentimento.focus(); return; }
      var produto = ctx.produto, origem = ctx.origem;
      if (ctx.escolher) { var e2 = ESCOLHAS[parseInt(v.produto.value, 10) || 0]; produto = e2[0]; origem = e2[2]; }
      var lead = { type: 'duda-lead', produto: produto, origem: origem, nome: v.nome.value.trim(), empresa: v.empresa.value.trim(), segmento: '', email: v.email.value.trim(),
                   whatsapp: v.whatsapp.value.trim(), cpf_cnpj: '', mensagem: 'Pedido de demonstração (botão do topo do site)', chave_api: CHAVE_LEAD };
      enviando = true;
      fundo.querySelector('.dd-enviar').disabled = true;
      try { fetch(URL_LEAD, { method: 'POST', mode: 'no-cors', body: JSON.stringify(lead) }); } catch (x) { /* o aviso de sucesso não depende da resposta (no-cors) */ }
      cartao.classList.add('dd-feito');
      fundo.querySelector('.dd-ok').focus();
    });
  }

  function abrir() {
    ultimoFoco = document.activeElement;
    if (!fundo) { montar(contexto()); }
    fundo.style.setProperty('--dd-cor', cor);
    var cartao = fundo.querySelector('.dd-cartao');
    if (cartao.classList.contains('dd-feito')) {   // reaberta depois de enviar: formulário limpo para outro contato
      cartao.classList.remove('dd-feito'); fundo.querySelector('form').reset(); fundo.querySelector('.dd-enviar').disabled = false; enviando = false;
    }
    fundo.classList.add('dd-aberto');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var n = fundo.querySelector('input[name="nome"]'); if (n) { n.focus(); } }, 30);
  }

  function fechar() {
    if (!fundo) { return; }
    fundo.classList.remove('dd-aberto');
    document.documentElement.style.overflow = '';
    if (ultimoFoco && ultimoFoco.focus) { ultimoFoco.focus(); }
  }

  // ---------------------------------------------------------------- o botão do cabeçalho
  function corDaPagina(raiz) {
    var primario = raiz.querySelector('.btn-primary');
    var c = primario && getComputedStyle(primario).backgroundColor;
    return c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent' ? c : COR_PADRAO;
  }

  function ligarBotao(raiz, botao) {
    cor = corDaPagina(raiz);
    botao.textContent = 'Demonstração';
    botao.setAttribute('href', '#demonstracao');
    botao.removeAttribute('target');
    botao.setAttribute('role', 'button');
    botao.setAttribute('aria-haspopup', 'dialog');
    [['background', cor], ['border-color', cor], ['color', '#fff']].forEach(function (p) { botao.style.setProperty(p[0], p[1], 'important'); });
    botao.addEventListener('mouseenter', function () { botao.style.setProperty('filter', 'brightness(1.1)'); });
    botao.addEventListener('mouseleave', function () { botao.style.removeProperty('filter'); });
    botao.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); abrir(); }, true);
  }

  var tentativas = 0;
  (function procurar() {
    var achou = false;
    raizes().forEach(function (raiz) {
      raiz.querySelectorAll('.nav-cta').forEach(function (botao) {
        if (botao.__dudooDemo) { achou = true; return; }
        botao.__dudooDemo = true; achou = true; ligarBotao(raiz, botao);
      });
    });
    if (!achou && ++tentativas < 100) { setTimeout(procurar, 150); }   // a página do Lite e a do Arq desenham o cabeçalho depois de carregar
  })();
})();
