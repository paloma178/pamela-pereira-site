(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};
  var zap = (cfg.whatsapp || '').replace(/\D/g, '');

  function linkZap(texto) {
    return 'https://wa.me/' + zap + '?text=' + encodeURIComponent(texto);
  }

  // Botões de WhatsApp: com número, abrem a conversa; sem número, levam para o guia
  // (e os que só fazem sentido com WhatsApp somem).
  document.querySelectorAll('[data-contato]').forEach(function (a) {
    if (zap) {
      a.href = linkZap('Oi, Pâmela! Vi seu site e queria conversar sobre a alimentação do meu filho.');
      a.target = '_blank'; a.rel = 'noopener';
      if (a.hasAttribute('data-so-whatsapp')) a.hidden = false;
    } else if (a.hasAttribute('data-so-whatsapp')) {
      a.hidden = true;
    } else {
      a.href = 'guia/';
      a.textContent = a.classList.contains('y') ? 'Baixar o guia de seletividade' : 'Guia de seletividade';
    }
  });
  if (cfg.instagram) {
    var ig = document.querySelector('[data-instagram]');
    ig.href = 'https://instagram.com/' + cfg.instagram.replace(/^@/, ''); ig.target = '_blank'; ig.rel = 'noopener'; ig.hidden = false;
  }
  if (cfg.email) {
    var em = document.querySelector('[data-email]');
    em.href = 'mailto:' + cfg.email; em.hidden = false;
  }

  // Teste rápido
  var quiz = document.getElementById('quiz');
  var barra = document.getElementById('quiz-barra');
  var resultado = document.getElementById('quiz-resultado');
  var botao = document.getElementById('quiz-botao');
  var caixas = [].slice.call(quiz.querySelectorAll('input[type=checkbox]'));
  if (!zap) {
    document.getElementById('teste-explica').textContent =
      'Marque o que acontece na sua casa. Em seguida, baixe o guia de seletividade da Nutri Pâmela.';
  }

  function atualiza() {
    var marcadas = caixas.filter(function (c) { return c.checked; });
    var n = marcadas.length;
    barra.style.width = (n / caixas.length * 100) + '%';
    if (n === 0) resultado.textContent = 'Marque o que acontece na sua casa.';
    else if (n < 3) resultado.innerHTML = '<b>' + n + ' de 5:</b> pode ser só uma fase, mas vale ficar de olho.';
    else resultado.innerHTML = '<b>' + n + ' de 5:</b> vale uma conversa com uma nutricionista infantil.';

    if (zap) {
      var texto = 'Oi, Pâmela! Fiz o teste no seu site.' +
        (n ? ' Na minha casa:\n' + marcadas.map(function (c) { return '• ' + c.value; }).join('\n') : '') +
        '\nQueria conversar sobre a alimentação do meu filho.';
      botao.href = linkZap(texto); botao.target = '_blank'; botao.rel = 'noopener';
      botao.textContent = 'Mandar minhas respostas no WhatsApp';
    }
  }
  quiz.addEventListener('change', atualiza);
  quiz.addEventListener('submit', function (e) { e.preventDefault(); });
  atualiza();

  // Como funciona: o detalhe de cada passo abre no "Leia mais"
  document.querySelectorAll('.cb .mais').forEach(function (mais) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'leia-mais';
    b.setAttribute('aria-controls', mais.id);
    b.setAttribute('aria-expanded', 'false');
    b.textContent = 'Leia mais';
    mais.hidden = true;
    mais.parentNode.insertBefore(b, mais.nextSibling);
    b.addEventListener('click', function () {
      var abrir = mais.hidden;
      mais.hidden = !abrir;
      b.setAttribute('aria-expanded', String(abrir));
      b.textContent = abrir ? 'Ler menos' : 'Leia mais';
    });
  });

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
})();
