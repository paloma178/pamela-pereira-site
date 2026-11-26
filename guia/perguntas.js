/*
  Questionário "Vamos conversar sobre a alimentação do seu filho?"
  Fonte: roteiro_formulario_alimentacao_infantil.docx (Pâmela, 25/11/2026).

  Para mudar uma pergunta, edite só este arquivo. A planilha cria a coluna nova
  sozinha na próxima resposta (o cabeçalho da coluna é o texto da pergunta).

  Tipos: texto (linha curta), paragrafo, escolha (uma opção), caixas (várias opções),
  lista (lista suspensa). "mais" acrescenta um campo de texto para explicar.
  "outro" acrescenta a opção "Outro" com campo de texto.

  Tudo é opcional: o próprio texto de apresentação diz "compartilhe apenas aquilo
  com que se sentir confortável", e a família já deixou o contato no primeiro passo.
*/
window.QUESTIONARIO = [
  {
    titulo: 'Conhecendo você e sua família',
    perguntas: [
      { id: 'relacao', tipo: 'lista', texto: 'Qual é sua relação com a criança?',
        opcoes: ['Mãe', 'Pai', 'Avó ou avô', 'Outro responsável'] },
      { id: 'crianca', tipo: 'texto', texto: 'Como a criança se chama?',
        ajuda: 'Pode ser só a inicial ou um apelido.' },
      { id: 'familia', tipo: 'paragrafo', texto: 'Como é composta a família que convive com a criança?' },
      { id: 'escola', tipo: 'paragrafo', texto: 'A criança frequenta escola ou creche? Como é a rotina escolar?' },
      { id: 'motivo', tipo: 'paragrafo', texto: 'Qual é o principal motivo que fez você buscar ajuda ou informações sobre a alimentação da criança?' },
      { id: 'quem_alimenta', tipo: 'paragrafo', texto: 'Quem costuma alimentar a criança no dia a dia?' }
    ]
  },
  {
    titulo: 'A história alimentar do seu filho',
    perguntas: [
      { id: 'preocupacao', tipo: 'paragrafo', texto: 'Qual é sua principal preocupação em relação à alimentação da criança?' },
      { id: 'quando', tipo: 'paragrafo', texto: 'Quando você começou a perceber essa dificuldade?' },
      { id: 'refeicao_comum', tipo: 'paragrafo', texto: 'Como é uma refeição comum na casa de vocês?' },
      { id: 'aceita', tipo: 'paragrafo', texto: 'Quais alimentos a criança aceita?' },
      { id: 'recusa', tipo: 'paragrafo', texto: 'Quais alimentos ela recusa?' },
      { id: 'variedade', tipo: 'escolha', texto: 'A variedade de alimentos que ela come aumentou ou diminuiu com o tempo?',
        opcoes: ['Aumentou', 'Ficou parecida', 'Diminuiu', 'Não sei dizer'], mais: 'Conte um pouco mais' },
      { id: 'alimento_novo', tipo: 'paragrafo', texto: 'O que acontece quando um alimento novo é oferecido?' }
    ]
  },
  {
    titulo: 'Como são os momentos das refeições',
    perguntas: [
      { id: 'reacao_crianca', tipo: 'paragrafo', texto: 'Como a criança reage durante as refeições?' },
      { id: 'reacao_voce', tipo: 'paragrafo', texto: 'Como você reage quando ela não come?' },
      { id: 'dinamica', tipo: 'caixas', texto: 'Na hora da refeição, acontece alguma destas coisas?',
        ajuda: 'Marque quantas quiser.',
        opcoes: ['Choro', 'Brigas ou discussões', 'Negociação, como “só mais uma colherada”',
                 'Distrações, como brinquedos, músicas ou aviãozinho',
                 'Recompensas, como doce, tela ou brinquedo', 'Castigos ou ameaças', 'Nada disso'],
        outro: true },
      { id: 'telas', tipo: 'escolha', texto: 'A criança come usando televisão, celular ou tablet?',
        opcoes: ['Nunca', 'Às vezes', 'Na maioria das refeições', 'Em todas as refeições'] },
      { id: 'duracao', tipo: 'escolha', texto: 'Quanto tempo normalmente dura uma refeição?',
        opcoes: ['Menos de 10 minutos', 'De 10 a 20 minutos', 'De 20 a 30 minutos', 'De 30 a 45 minutos', 'Mais de 45 minutos'] },
      { id: 'decide_o_que', tipo: 'paragrafo', texto: 'Quem decide o que será servido?' },
      { id: 'decide_quanto', tipo: 'paragrafo', texto: 'Quem decide quanto a criança precisa comer?' },
      { id: 'refeicoes_diferentes', tipo: 'escolha', texto: 'Existem refeições diferentes para a criança e para o restante da família?',
        opcoes: ['Não, comemos a mesma comida', 'Às vezes', 'Sim, quase sempre'], mais: 'Se quiser, explique' },
      { id: 'outros_cuidadores', tipo: 'paragrafo', texto: 'Como é a alimentação na escola, na casa dos avós ou com outros cuidadores?' },
      { id: 'familia_concorda', tipo: 'paragrafo', texto: 'Outras pessoas da família concordam sobre como conduzir a alimentação?' }
    ]
  },
  {
    titulo: 'O que vocês já viveram nessa caminhada',
    perguntas: [
      { id: 'ja_tentou', tipo: 'paragrafo', texto: 'O que você já tentou para melhorar?' },
      { id: 'orientacoes', tipo: 'paragrafo', texto: 'Que orientações você já recebeu?' },
      { id: 'como_se_sentiu', tipo: 'paragrafo', texto: 'Como você se sentiu ao tentar aplicá-las?' },
      { id: 'profissional', tipo: 'paragrafo', texto: 'O que você considera mais importante em um profissional que acompanha seu filho?' }
    ]
  },
  {
    titulo: 'Como você se sente diante dessas dificuldades',
    perguntas: [
      { id: 'frustra', tipo: 'paragrafo', texto: 'O que mais frustra você durante as refeições?' },
      { id: 'culpa', tipo: 'paragrafo', texto: 'Você sente culpa, medo ou sensação de fracasso? Em quais situações?' },
      { id: 'maior_medo', tipo: 'paragrafo', texto: 'Qual é seu maior medo em relação à saúde e ao desenvolvimento da criança?' },
      { id: 'afeta_familia', tipo: 'paragrafo', texto: 'Como essa dificuldade afeta a rotina e os relacionamentos da família?' },
      { id: 'feliz_responsavel', tipo: 'paragrafo', texto: 'O que deixa você feliz como mãe, pai ou responsável?' },
      { id: 'triste', tipo: 'paragrafo', texto: 'O que deixa você triste a ponto de chorar?' }
    ]
  },
  {
    titulo: 'Seu filho além da alimentação',
    perguntas: [
      { id: 'crianca_feliz', tipo: 'paragrafo', texto: 'O que deixa a criança feliz?' },
      { id: 'crianca_irritada', tipo: 'paragrafo', texto: 'O que costuma deixá-la irritada, triste ou insegura?' }
    ]
  },
  {
    titulo: 'O que você gostaria de mudar',
    perguntas: [
      { id: 'desejos', tipo: 'paragrafo', texto: 'Quais são seus principais desejos para a alimentação da criança?' },
      { id: 'impede', tipo: 'paragrafo', texto: 'O que impede sua família de fazer mudanças?' },
      { id: 'precisa', tipo: 'paragrafo', texto: 'O que você acredita que precisa para melhorar as refeições?' },
      { id: 'confiar', tipo: 'paragrafo', texto: 'O que faria você confiar em uma nutricionista infantil?' },
      { id: 'suporte', tipo: 'paragrafo', texto: 'Que tipo de suporte seria mais útil?' },
      { id: 'refeicao_tranquila', tipo: 'paragrafo', texto: 'Como seria uma refeição tranquila e satisfatória para sua família?' },
      { id: 'porque', tipo: 'paragrafo', texto: 'Complete a frase: “Quero melhorar a alimentação da criança porque...”' },
      { id: 'ajuda_agora', tipo: 'paragrafo', texto: 'Que tipo de ajuda faria diferença na rotina da sua família neste momento?' }
    ]
  }
];
