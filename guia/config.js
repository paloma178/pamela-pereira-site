/*
  Configuração da página do guia. É o único arquivo que precisa mudar para pôr no ar.

  endpoint: o endereço do Apps Script publicado como app da web (termina em /exec).
            Veja pamela-pereira/apps-script-guia/LEIA-ME.md. Vazio = modo de teste: nada é salvo e a página
            mostra um aviso no topo.
*/
window.GUIA_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbyx7OgPNxoUiMRC2SKDw36BnuRvTf0GSsT5Rbulhp8OnTvfD_FnblNpfxtTJ8D43GY7jQ/exec',  // planilha "Guia: respostas" (ver apps-script-guia/LEIA-ME.md)
  pdf: 'menos-briga-mais-variedade-pamela-pereira.pdf',

  // Contatos: deixe vazio para usar os do site (../config.js). Aparecem no aviso de
  // privacidade e no fim do questionário.
  email: '',      // ex.: 'contato@pamelapereira.com.br'
  whatsapp: '',   // só números, com DDI e DDD, ex.: '5548999999999'
  instagram: ''   // sem @, ex.: 'pamelapereira.nutri'
};
