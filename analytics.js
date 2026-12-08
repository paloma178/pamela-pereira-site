/*
  Google Analytics com aviso de cookies (LGPD).
  - Só liga quando SITE_CONFIG.analytics tem o código G- (config.js). Sem o código, não faz nada.
  - O Analytics só carrega depois do "Aceitar". A escolha fica guardada neste navegador.
  - O link "Cookies" do rodapé ([data-cookies]) abre a faixa de novo, para mudar a escolha.
  - Outros scripts registram eventos com window.ppEvento('nome', { ... }).
*/
(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};
  var id = (cfg.analytics || '').trim();
  window.ppEvento = function () {};
  if (!/^G-[A-Z0-9]+$/i.test(id)) return;

  var CHAVE = 'pp-cookies';
  var ligado = false;
  var faixa = null;

  window.ppEvento = function (nome, params) {
    if (ligado && !window['ga-disable-' + id]) window.gtag('event', nome, params || {});
  };

  function liga() {
    window['ga-disable-' + id] = false;
    if (ligado) return;
    ligado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }

  function desliga() {
    window['ga-disable-' + id] = true;
    // apaga os cookies do Analytics (_ga, _ga_XXXX)
    var dominio = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (/^_ga/.test(nome)) {
        ['', '; domain=' + dominio, '; domain=.' + dominio].forEach(function (d) {
          document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function le() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function grava(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }

  var css =
    '.pp-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:60;max-width:560px;margin:0 auto;' +
    'background:#fff;color:#2D3B36;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.22);padding:16px 18px;' +
    'font:14px/1.5 "DM Sans",system-ui,sans-serif;display:flex;gap:14px;align-items:center;flex-wrap:wrap}' +
    '.pp-cookies p{margin:0;flex:1 1 260px}' +
    '.pp-cookies .pp-botoes{display:flex;gap:8px;flex:none}' +
    '.pp-cookies button{font:inherit;font-weight:700;font-size:13px;border-radius:999px;padding:9px 18px;cursor:pointer;' +
    'border:1.5px solid #2D5A4E}' +
    '.pp-cookies .pp-sim{background:#2D5A4E;color:#fff}' +
    '.pp-cookies .pp-nao{background:#fff;color:#2D5A4E}' +
    '.pp-cookies button:focus-visible{outline:3px solid #C0704F;outline-offset:2px}' +
    '@media (max-width:760px){.pp-cookies{left:10px;right:10px;bottom:10px}.pp-cookies .pp-botoes{width:100%}' +
    '.pp-cookies button{flex:1}}';

  function mostra() {
    if (faixa) { faixa.hidden = false; faixa.querySelector('.pp-sim').focus(); return; }
    var estilo = document.createElement('style');
    estilo.textContent = css;
    document.head.appendChild(estilo);
    faixa = document.createElement('div');
    faixa.className = 'pp-cookies';
    faixa.setAttribute('role', 'region');
    faixa.setAttribute('aria-label', 'Aviso de cookies');
    faixa.innerHTML =
      '<p>Este site usa cookies do Google Analytics para contar as visitas, sem o seu nome nem e-mail, ' +
      'e entender quais páginas ajudam mais as famílias. Você aceita?</p>' +
      '<div class="pp-botoes"><button type="button" class="pp-nao">Recusar</button>' +
      '<button type="button" class="pp-sim">Aceitar</button></div>';
    faixa.querySelector('.pp-sim').addEventListener('click', function () {
      grava('sim'); faixa.hidden = true; liga();
    });
    faixa.querySelector('.pp-nao').addEventListener('click', function () {
      grava('nao'); faixa.hidden = true; desliga();
    });
    document.body.appendChild(faixa);
  }

  function inicia() {
    document.querySelectorAll('[data-cookies], [data-so-analytics]').forEach(function (el) { el.hidden = false; });
    var escolha = le();
    if (escolha === 'sim') liga();
    else if (escolha !== 'nao') mostra();
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest('[data-cookies]');
    if (c) { e.preventDefault(); mostra(); return; }
    var z = e.target.closest('a[href^="https://wa.me"]');
    if (z) window.ppEvento('clique_whatsapp', { pagina: location.pathname });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
  else inicia();
})();
