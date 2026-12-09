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
      a.href = linkZap('Oi, Nutri! Vi seu site e queria conversar sobre a alimentação do meu filho.');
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
    document.querySelectorAll('[data-instagram]').forEach(function (ig) {
      ig.href = 'https://www.instagram.com/' + cfg.instagram.replace(/^@/, '') + '/'; ig.target = '_blank'; ig.rel = 'noopener'; ig.hidden = false;
    });
  }
  if (cfg.email) {
    var em = document.querySelector('[data-email]');
    em.href = 'mailto:' + cfg.email; em.hidden = false;
  }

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
