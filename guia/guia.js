(function () {
  'use strict';

  var cfg = window.GUIA_CONFIG || {};
  // Contatos vêm do config.js do site (../config.js), a não ser que o do guia preencha outros.
  var site = window.SITE_CONFIG || {};
  ['email', 'whatsapp', 'instagram'].forEach(function (k) { if (!cfg[k] && site[k]) cfg[k] = site[k]; });
  if (cfg.whatsapp) cfg.whatsapp = String(cfg.whatsapp).replace(/\D/g, '');
  var secoes = window.QUESTIONARIO || [];
  var $ = function (id) { return document.getElementById(id); };

  // Em localhost dá para testar contra um servidor falso: ?endpoint=http://localhost:8766
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var pedido = new URLSearchParams(location.search);
  if (local && pedido.get('endpoint')) cfg.endpoint = pedido.get('endpoint');
  var modoTeste = !cfg.endpoint;
  if (modoTeste) $('aviso-teste').hidden = false;

  var abertoEm = Date.now();
  var origem = pedido.get('utm_source') || pedido.get('origem') ||
    (document.referrer ? hostDe(document.referrer) : '') || 'direto';

  // Contato da Pâmela vindo do config.js
  if (cfg.email) {
    document.querySelectorAll('[data-email-link]').forEach(function (a) { a.href = 'mailto:' + cfg.email; a.textContent = cfg.email; });
  } else {
    document.querySelectorAll('[data-contato-email]').forEach(function (el) { el.hidden = true; });
  }
  if (cfg.whatsapp) {
    document.querySelectorAll('[data-whatsapp-link]').forEach(function (a) {
      a.href = 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent('Oi, Nutri! Baixei o guia e respondi o questionário. Queria conversar sobre a alimentação do meu filho.');
    });
    document.querySelectorAll('[data-contato-whatsapp]').forEach(function (el) { el.hidden = false; });
  }
  $('baixar').href = cfg.pdf;
  $('baixar-presente').href = cfg.pdf;
  document.querySelectorAll('[data-pdf-link]').forEach(function (a) { a.href = cfg.pdf; });

  // Os dados ficam só nesta aba (sessionStorage): se a página recarregar, nada se perde,
  // e nada fica guardado no aparelho depois que a aba fecha.
  var guardado = lerSessao();

  // Link direto para o questionário (/questionario/ ou /guia/#questionario):
  // abre o questionário sem pedir o guia antes e pede nome e contato na primeira tela.
  var direto = location.hash === '#questionario';
  if (direto) ajustaTextosDireto();

  /* ---------------- passo 1: pedir o guia ---------------- */

  var form = $('form-guia');
  var tentativas = 0;

  $('preocupacao-outra-check').addEventListener('change', function () {
    $('preocupacao-outra').hidden = !this.checked;
    if (this.checked) $('preocupacao-outra').focus();
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!valida()) return;

    var dados = {
      tipo: 'download',
      id: guardado.id || (guardado.id = novoId()),
      nome: form.nome.value.trim(),
      email: form.email.value.trim(),
      whatsapp: form.whatsapp.value.trim(),
      idade: form.idade.value,
      preocupacoes: marcados(form, 'preocupacoes'),
      preocupacao_outra: $('preocupacao-outra-check').checked ? form.preocupacao_outra.value.trim() : '',
      consentimento: form.consentimento.checked,
      aceita_conteudos: form.aceita_conteudos.checked,
      origem: origem,
      site: form.site.value,
      segundos: Math.round((Date.now() - abertoEm) / 1000)
    };

    var botao = $('botao-guia');
    botao.disabled = true; botao.textContent = 'Enviando...';
    $('erro-envio').hidden = true;

    envia(dados).then(function () {
      var lead = { id: dados.id, nome: dados.nome, email: dados.email };
      guardado.lead = lead; salvaSessao();
      if (window.ppEvento) window.ppEvento('guia_pedido');
      mostraPronto(lead, false);
    }).catch(function (erro) {
      tentativas++;
      console.error('[guia] envio falhou', erro);
      botao.disabled = false; botao.textContent = 'Receber o guia';
      if (tentativas < 2) {
        erroEnvio('erro-envio', 'Não consegui enviar agora. Confira sua internet e tente de novo.');
      } else {
        // Depois de duas falhas, a família não fica sem o guia.
        var lead2 = { id: dados.id, nome: dados.nome, email: dados.email, emailFalhou: true };
        guardado.lead = lead2; salvaSessao();
        mostraPronto(lead2, true);
      }
    });
  });

  function valida() {
    var ok = true, primeiro = null;
    function marca(campo, idErro, valido) {
      campo.setAttribute('aria-invalid', valido ? 'false' : 'true');
      if (idErro) {
        $(idErro).hidden = valido;
        if (!valido) campo.setAttribute('aria-describedby', idErro); else campo.removeAttribute('aria-describedby');
      }
      if (!valido) { ok = false; primeiro = primeiro || campo; }
    }
    marca(form.nome, 'erro-nome', form.nome.value.trim().length >= 2);
    marca(form.email, 'erro-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim()));
    marca(form.idade, 'erro-idade', !!form.idade.value);
    marca(form.consentimento, 'erro-consentimento', form.consentimento.checked);
    if (primeiro) primeiro.focus();
    return ok;
  }

  function mostraPronto(lead, emailFalhou, semFoco) {
    form.hidden = true;
    var p = $('pronto');
    p.hidden = false;
    $('pronto-email').textContent = emailFalhou
      ? 'Não consegui registrar seus dados agora, mas o guia é seu: baixe por este botão.'
      : 'Baixe agora e guarde no celular ou no computador para ler com calma.';
    if (!guardado.questionarioEnviado) $('convite').hidden = false;
    if (!semFoco) p.focus();
  }

  /* ---------------- passo 2: questionário ---------------- */

  var telas = [];         // 0 = apresentação e consentimento, 1..n = seções
  var atual = 0;

  $('abrir-questionario').addEventListener('click', abreQuestionario);

  function abreQuestionario() {
    montaQuestionario();
    esconde('passo-guia'); esconde('convite');
    $('questionario').hidden = false;
    vaiPara(guardado.telaAtual || 0);
  }

  window.addEventListener('hashchange', function () {
    if (location.hash !== '#questionario' || !$('questionario').hidden) return;
    direto = true; ajustaTextosDireto();
    if (!guardado.questionarioEnviado) abreQuestionario();
  });

  function ajustaTextosDireto() {
    $('sem-consentimento').querySelector('[data-pdf-link]').textContent = 'Baixar o guia (PDF)';
    $('sem-consentimento').querySelector('p').textContent = 'Obrigada pela visita. Se quiser, o guia da Nutri Pâmela está aqui embaixo.';
  }

  // Fim do questionário: quem ainda não baixou o guia recebe o guia aqui; quem já baixou vê "baixar de novo".
  function mostraObrigada() {
    var jaBaixou = !!guardado.lead;
    $('presente').hidden = jaBaixou;
    $('baixar-de-novo').hidden = !jaBaixou;
    $('obrigada').hidden = false;
  }

  function montaQuestionario() {
    if (telas.length) return;
    var box = $('telas');

    var t0 = el('div', 'tela');
    t0.innerHTML =
      '<h3>Vamos conversar sobre a alimentação do seu filho?</h3>' +
      '<p>Responda com tranquilidade e compartilhe apenas aquilo com que se sentir confortável. Nenhuma pergunta é obrigatória. Sua experiência importa!</p>' +
      (direto && !guardado.lead ? '<p class="aviso-guia">No final, você recebe o guia “Menos brigas, mais variedade no prato” para baixar.</p>' : '') +
      '<div class="consentimento-q">' +
      '<p>As respostas serão utilizadas para compreender as necessidades e os desafios das famílias em relação à alimentação infantil e para orientar a melhoria da comunicação e dos serviços oferecidos. Evite incluir informações que identifiquem a criança além do necessário. As respostas serão tratadas com confidencialidade e não serão divulgadas individualmente.</p>' +
      '<fieldset class="pergunta" style="margin:0"><legend>Li as informações acima e concordo voluntariamente em responder a este questionário.</legend>' +
      '<label class="opcao"><input type="radio" name="consentimento_q" value="Sim, concordo"> Sim, concordo</label>' +
      '<label class="opcao"><input type="radio" name="consentimento_q" value="Não concordo"> Não concordo</label>' +
      '<p class="erro-campo" id="erro-consentimento-q" hidden>Escolha uma opção para continuar.</p></fieldset></div>';
    if (direto && !guardado.lead) {
      var contato = el('div', 'contato-q');
      contato.innerHTML = '<p>Se quiser que a Nutri Pâmela retorne o contato, deixe seu nome e um jeito de falar com você. É opcional.</p>';
      [{ id: 'contato_nome', tipo: 'texto', texto: 'Seu nome' },
       { id: 'contato_email', tipo: 'texto', texto: 'Seu e-mail' },
       { id: 'contato_whatsapp', tipo: 'texto', texto: 'Seu WhatsApp (com DDD)' }
      ].forEach(function (q) { contato.appendChild(campoPergunta(q)); });
      t0.insertBefore(contato, t0.querySelector('.consentimento-q'));
    }
    box.appendChild(t0); telas.push(t0);

    secoes.forEach(function (secao, i) {
      var t = el('div', 'tela');
      t.innerHTML = '<h3>' + esc(secao.titulo) + '</h3>';
      secao.perguntas.forEach(function (q) { t.appendChild(campoPergunta(q)); });
      t.hidden = true;
      box.appendChild(t); telas.push(t);
    });

    // restaura o que já foi digitado nesta aba
    var r = guardado.respostas || {};
    Object.keys(r).forEach(function (nome) {
      var campos = $('form-questionario').querySelectorAll('[name="' + nome + '"]');
      campos.forEach(function (c) {
        if (c.type === 'radio' || c.type === 'checkbox') c.checked = [].concat(r[nome]).indexOf(c.value) >= 0;
        else c.value = r[nome];
      });
    });
    atualizaOutros();

    $('form-questionario').addEventListener('input', function () { guardado.respostas = coletaBruto(); salvaSessao(); });
    $('form-questionario').addEventListener('change', function () { atualizaOutros(); guardado.respostas = coletaBruto(); salvaSessao(); });
  }

  function campoPergunta(q) {
    var id = 'q-' + q.id;
    var ajuda = q.ajuda ? '<p class="ajuda" id="' + id + '-ajuda">' + esc(q.ajuda) + '</p>' : '';
    var desc = q.ajuda ? ' aria-describedby="' + id + '-ajuda"' : '';
    var wrap;
    if (q.tipo === 'texto' || q.tipo === 'paragrafo' || q.tipo === 'lista') {
      wrap = el('div', 'pergunta');
      var html = '<label for="' + id + '">' + esc(q.texto) + '</label>' + ajuda;
      if (q.tipo === 'texto') html += '<input type="text" id="' + id + '" name="' + q.id + '" maxlength="200"' + desc + '>';
      if (q.tipo === 'paragrafo') html += '<textarea id="' + id + '" name="' + q.id + '" maxlength="3000"' + desc + '></textarea>';
      if (q.tipo === 'lista') html += '<select id="' + id + '" name="' + q.id + '"' + desc + '><option value="">Escolha</option>' +
        q.opcoes.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
      wrap.innerHTML = html;
    } else {
      wrap = el('fieldset', 'pergunta');
      var tipo = q.tipo === 'caixas' ? 'checkbox' : 'radio';
      var h = '<legend>' + esc(q.texto) + '</legend>' + ajuda;
      q.opcoes.forEach(function (o) {
        h += '<label class="opcao"><input type="' + tipo + '" name="' + q.id + '" value="' + esc(o) + '"> ' + esc(o) + '</label>';
      });
      if (q.outro) {
        h += '<label class="opcao"><input type="' + tipo + '" name="' + q.id + '" value="Outro" data-outro="' + q.id + '"> Outro</label>' +
             '<input type="text" class="outro-texto" name="' + q.id + '__outro" maxlength="300" aria-label="Outro: qual?" placeholder="Qual?" hidden>';
      }
      if (q.mais) {
        h += '<div class="mais"><label for="' + id + '-mais">' + esc(q.mais) + '</label>' +
             '<textarea id="' + id + '-mais" name="' + q.id + '__mais" maxlength="3000" style="min-height:80px"></textarea></div>';
      }
      wrap.innerHTML = h;
    }
    return wrap;
  }

  function atualizaOutros() {
    document.querySelectorAll('[data-outro]').forEach(function (c) {
      var txt = $('form-questionario').querySelector('[name="' + c.dataset.outro + '__outro"]');
      if (txt) txt.hidden = !c.checked;
    });
  }

  function vaiPara(n) {
    atual = Math.max(0, Math.min(n, telas.length - 1));
    telas.forEach(function (t, i) { t.hidden = i !== atual; });
    var total = telas.length - 1;
    $('barra').style.width = (atual === 0 ? 4 : Math.round(atual / total * 100)) + '%';
    $('progresso-texto').textContent = atual === 0 ? 'Antes de começar' : 'Parte ' + atual + ' de ' + total;
    $('voltar').style.visibility = atual === 0 ? 'hidden' : 'visible';
    var ultima = atual === telas.length - 1;
    $('continuar').hidden = ultima;
    $('enviar-questionario').hidden = !ultima;
    guardado.telaAtual = atual; salvaSessao();
    var h = telas[atual].querySelector('h3');
    $('questionario').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  $('voltar').addEventListener('click', function () { vaiPara(atual - 1); });
  $('continuar').addEventListener('click', function () {
    if (atual === 0) {
      var c = $('form-questionario').querySelector('[name="consentimento_q"]:checked');
      $('erro-consentimento-q').hidden = !!c;
      if (!c) return;
      if (c.value === 'Não concordo') {
        esconde('questionario');
        guardado.questionarioEnviado = true; salvaSessao();
        $('sem-consentimento').hidden = false; $('sem-consentimento').focus();
        return;
      }
    }
    vaiPara(atual + 1);
  });

  $('form-questionario').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var lead = guardado.lead || {};
    var fq = $('form-questionario');
    var campo = function (n) { var c = fq.querySelector('[name="' + n + '"]'); return c ? c.value.trim() : ''; };
    var respostas = coletaRespostas();
    var zap = campo('contato_whatsapp');
    if (zap) respostas.splice(1, 0, { pergunta: 'WhatsApp para contato', resposta: zap });
    var dados = {
      tipo: 'questionario',
      id: lead.id || guardado.id || novoId(),
      nome: lead.nome || campo('contato_nome'),
      email: lead.email || campo('contato_email'),
      respostas: respostas,
      site: form.site.value
    };
    var botao = $('enviar-questionario');
    botao.disabled = true; botao.textContent = 'Enviando...';
    $('erro-questionario').hidden = true;
    envia(dados).then(function () {
      guardado.questionarioEnviado = true; guardado.respostas = null; salvaSessao();
      if (window.ppEvento) window.ppEvento('questionario_enviado');
      esconde('questionario');
      mostraObrigada(); $('obrigada').focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (erro) {
      console.error('[guia] questionário falhou', erro);
      botao.disabled = false; botao.textContent = 'Enviar respostas';
      erroEnvio('erro-questionario', 'Não consegui enviar suas respostas agora. Elas continuam guardadas nesta página. Confira sua internet e tente de novo.');
    });
  });

  // Uma entrada por coluna da planilha: o texto da pergunta vira o cabeçalho.
  function coletaRespostas() {
    var f = $('form-questionario');
    var lista = [];
    var c = f.querySelector('[name="consentimento_q"]:checked');
    lista.push({ pergunta: 'Consentimento para o questionário', resposta: c ? c.value : '' });
    secoes.forEach(function (secao) {
      secao.perguntas.forEach(function (q) {
        var valor;
        if (q.tipo === 'caixas') {
          var marc = marcados(f, q.id).map(function (v) {
            if (v !== 'Outro') return v;
            var o = f.querySelector('[name="' + q.id + '__outro"]').value.trim();
            return o ? 'Outro: ' + o : 'Outro';
          });
          valor = marc.join('; ');
        } else if (q.tipo === 'escolha') {
          var r = f.querySelector('[name="' + q.id + '"]:checked');
          valor = r ? r.value : '';
        } else {
          valor = f.querySelector('[name="' + q.id + '"]').value.trim();
        }
        lista.push({ pergunta: q.texto, resposta: valor });
        if (q.mais) lista.push({ pergunta: q.texto + ' (explicação)', resposta: f.querySelector('[name="' + q.id + '__mais"]').value.trim() });
      });
    });
    return lista;
  }

  function coletaBruto() {
    var f = $('form-questionario'), r = {};
    [].forEach.call(f.elements, function (c) {
      if (!c.name) return;
      if (c.type === 'radio') { if (c.checked) r[c.name] = c.value; }
      else if (c.type === 'checkbox') { r[c.name] = r[c.name] || []; if (c.checked) r[c.name].push(c.value); }
      else r[c.name] = c.value;
    });
    return r;
  }

  /* ---------------- envio ---------------- */

  function envia(dados) {
    if (modoTeste) {
      console.info('[guia] modo de teste, nada foi salvo:', dados);
      return new Promise(function (ok) { setTimeout(ok, 400); });
    }
    var ctrl = new AbortController();
    var tempo = setTimeout(function () { ctrl.abort(); }, 20000);
    // text/plain evita a checagem prévia de CORS, que o Apps Script não responde.
    return fetch(cfg.endpoint, { method: 'POST', body: JSON.stringify(dados), signal: ctrl.signal, redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { clearTimeout(tempo); if (!j || !j.ok) throw new Error((j && j.erro) || 'resposta inesperada'); return j; })
      .catch(function (e) { clearTimeout(tempo); throw e; });
  }

  /* ---------------- utilidades ---------------- */

  function erroEnvio(id, msg) { var p = $(id); p.textContent = msg; p.hidden = false; }
  function esconde(id) { $(id).hidden = true; }
  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function marcados(f, nome) { return [].map.call(f.querySelectorAll('[name="' + nome + '"]:checked'), function (c) { return c.value; }); }
  function hostDe(url) { try { return new URL(url).hostname; } catch (e) { return ''; } }
  function novoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  // Logo: "NUTRICIONISTA INFANTIL" espaçado até terminar junto com o nome
  function ajustaMarca() {
    document.querySelectorAll('.marca .t').forEach(function (t) {
      var n = t.querySelector('.n'), d = t.querySelector('.d');
      d.style.letterSpacing = '0px'; d.style.marginRight = '0px';
      var ls = (n.getBoundingClientRect().width - d.getBoundingClientRect().width) / (d.textContent.length - 1);
      d.style.letterSpacing = ls + 'px'; d.style.marginRight = (-ls) + 'px';
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustaMarca); else ajustaMarca();

  // Se a página recarregou depois do pedido, volta direto para o download.
  if (guardado.lead) mostraPronto(guardado.lead, guardado.lead.emailFalhou, true);
  if (guardado.questionarioEnviado) esconde('convite');
  if (direto) {
    if (guardado.questionarioEnviado) { esconde('passo-guia'); mostraObrigada(); }
    else abreQuestionario();
  }

  function lerSessao() { try { return JSON.parse(sessionStorage.getItem('guia-pamela') || '{}'); } catch (e) { return {}; } }
  function salvaSessao() { try { sessionStorage.setItem('guia-pamela', JSON.stringify(guardado)); } catch (e) { /* modo privado */ } }
})();
