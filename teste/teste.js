/* Teste rápido: 10 frases de SIM ou NÃO e o resultado por faixa (página /teste/). */
(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};
  var zap = (cfg.whatsapp || '').replace(/\D/g, '');
  function linkZap(texto) {
    return 'https://wa.me/' + zap + '?text=' + encodeURIComponent(texto);
  }

  var form = document.getElementById('quiz-perguntas');
  var res = document.getElementById('quiz-resultado');
  var barra = document.getElementById('quiz-barra');
  var conta = document.getElementById('quiz-conta');
  var aviso = document.getElementById('quiz-aviso');
  var grupos = [].slice.call(form.querySelectorAll('.pq'));
  var total = grupos.length;
  var NIVEIS = [
    { emoji: '🌱', tag: 'Dentro do esperado', titulo: 'Sinais comuns da infância',
      desc: 'Provavelmente não há seletividade alimentar significativa. Isso faz parte do desenvolvimento. Mantenha a oferta variada e respeitosa, sem pressões.',
      alerta: 'Continue observando. Se novos sinais surgirem ou a situação mudar, não hesite em buscar orientação profissional.' },
    { emoji: '👀', tag: 'Atenção', titulo: 'Pode haver um padrão seletivo',
      desc: 'Vale observar com mais cuidado e evitar pressões nas refeições. Busque formas lúdicas de apresentar novos alimentos e crie um ambiente positivo à mesa.',
      alerta: '<b>Dica importante:</b> evite transformar a refeição em campo de batalha. Ofereça novos alimentos com leveza e paciência, sem forçar a experiência.' },
    { emoji: '🚨', tag: 'Alerta', titulo: 'Alerta de seletividade alimentar',
      desc: 'Seu filho pode estar precisando de ajuda profissional. A seletividade tem causas variadas, e o acompanhamento faz toda a diferença. Quanto antes começar, melhor.',
      alerta: '<b>Recomendação:</b> se o comportamento alimentar está interferindo no crescimento, no convívio social ou trazendo sofrimento à família, busque orientação de uma nutricionista infantil.' }
  ];

  function resposta(g) {
    var r = g.querySelector('input:checked');
    return r ? Number(r.value) : null;
  }
  function atualiza() {
    var feitas = 0;
    grupos.forEach(function (g) {
      var ok = resposta(g) !== null;
      g.classList.toggle('ok', ok);
      if (ok) feitas++;
    });
    barra.style.width = (feitas / total * 100) + '%';
    conta.textContent = feitas + ' de ' + total;
    if (feitas === total) aviso.hidden = true;
  }
  form.addEventListener('change', atualiza);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var falta = grupos.filter(function (g) { return resposta(g) === null; });
    if (falta.length) {
      aviso.hidden = false;
      falta[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      falta[0].querySelector('input').focus({ preventScroll: true });
      return;
    }
    var sim = grupos.filter(function (g) { return resposta(g) === 1; });
    var n = sim.length;
    var nivel = n <= 2 ? 0 : n <= 5 ? 1 : 2;
    var c = NIVEIS[nivel];
    res.className = 'res nivel-' + nivel;
    document.getElementById('res-emoji').textContent = c.emoji;
    document.getElementById('res-tag').textContent = 'Resultado: ' + c.tag + ' · ' + n + ' de ' + total + ' SIM';
    document.getElementById('res-titulo').textContent = c.titulo;
    document.getElementById('res-desc').textContent = c.desc;
    document.getElementById('res-alerta').innerHTML = c.alerta;
    res.querySelectorAll('.niveis li').forEach(function (li) {
      li.classList.toggle('atual', Number(li.getAttribute('data-nivel')) === nivel);
    });

    var botao = document.getElementById('quiz-botao');
    if (zap) {
      var texto = 'Oi, Nutri! Fiz o teste no seu site: ' + n + ' de ' + total + ' respostas SIM (' + c.titulo.toLowerCase() + ').' +
        (n ? '\nNa minha casa:\n' + sim.map(function (g) { return '• ' + g.querySelector('.t').textContent; }).join('\n') : '') +
        '\nQueria conversar sobre a alimentação do meu filho.';
      botao.href = linkZap(texto); botao.target = '_blank'; botao.rel = 'noopener';
      botao.textContent = 'Mandar meu resultado no WhatsApp';
      document.getElementById('quiz-guia').hidden = false;
    }

    form.hidden = true;
    res.hidden = false;
    document.getElementById('teste').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('res-titulo').focus({ preventScroll: true });
  });

  document.getElementById('quiz-refazer').addEventListener('click', function () {
    form.reset();
    atualiza();
    aviso.hidden = true;
    res.hidden = true;
    form.hidden = false;
    document.getElementById('teste').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (!zap) {
    document.getElementById('teste-explica').textContent =
      'Responda SIM ou NÃO para cada frase. Leva 1 minuto. No fim, você vê o resultado e pode baixar o guia de seletividade da Nutri Pâmela.';
  }
  atualiza();

})();
