/* =========================================================
   DADOS DE EXEMPLO (mock)
   Quando o banco de dados estiver pronto, substitua este
   arquivo por chamadas à API (fetch) mantendo o mesmo formato.
   ========================================================= */
const DATA = {
  aluno: {
    nome: "Aluno Exemplo",
    ra: "2026001234",
    curso: "Desenvolvimento de Sistemas",
    turma: "3º Módulo - Noturno",
    email: "aluno.exemplo@escola.edu.br"
  },
  mediaMinima: 6,
  frequenciaMinima: 75,

  disciplinas: [
    { id: "port", nome: "Língua Portuguesa", prof: "Profa. Marta Lima", cor: "#b20e1e", notas: [7.5, 8.0, 6.5, null], faltas: 3, aulas: 40 },
    { id: "mat", nome: "Matemática", prof: "Prof. Rogério Alves", cor: "#0f4c81", notas: [5.0, 6.0, 4.5, null], faltas: 6, aulas: 40 },
    { id: "prog", nome: "Programação Web", prof: "Prof. Carlos Nunes", cor: "#15803d", notas: [9.0, 8.5, 9.5, null], faltas: 1, aulas: 60 },
    { id: "bd", nome: "Banco de Dados", prof: "Profa. Helena Souza", cor: "#7c3aed", notas: [7.0, 6.5, null, null], faltas: 2, aulas: 40 },
    { id: "hist", nome: "História", prof: "Prof. Paulo Ramos", cor: "#b45309", notas: [8.0, 7.0, 7.5, null], faltas: 4, aulas: 30 },
    { id: "ing", nome: "Inglês Técnico", prof: "Profa. Joana Reis", cor: "#0e7490", notas: [6.0, 7.5, 8.0, null], faltas: 0, aulas: 30 }
  ],

  aulas: [
    { id: 1, disc: "prog", titulo: "Introdução ao HTML5", duracao: "18:20", youtube: "" },
    { id: 2, disc: "prog", titulo: "CSS: Box Model e Flexbox", duracao: "25:40", youtube: "" },
    { id: 3, disc: "prog", titulo: "JavaScript: variáveis e funções", duracao: "31:05", youtube: "" },
    { id: 4, disc: "prog", titulo: "Manipulando o DOM", duracao: "28:10", youtube: "" },
    { id: 5, disc: "mat", titulo: "Funções do 1º grau", duracao: "22:00", youtube: "" },
    { id: 6, disc: "mat", titulo: "Funções do 2º grau", duracao: "27:30", youtube: "" },
    { id: 7, disc: "mat", titulo: "Progressões aritméticas", duracao: "19:45", youtube: "" },
    { id: 8, disc: "bd", titulo: "Modelo entidade-relacionamento", duracao: "30:00", youtube: "" },
    { id: 9, disc: "bd", titulo: "SQL: SELECT, WHERE e ORDER BY", duracao: "26:15", youtube: "" },
    { id: 10, disc: "port", titulo: "Interpretação de texto", duracao: "20:00", youtube: "" },
    { id: 11, disc: "port", titulo: "Concordância verbal", duracao: "17:30", youtube: "" },
    { id: 12, disc: "hist", titulo: "Revolução Industrial", duracao: "24:00", youtube: "" },
    { id: 13, disc: "ing", titulo: "Technical vocabulary", duracao: "15:50", youtube: "" }
  ],

  materiais: [
    { id: 1, disc: "prog", titulo: "Apostila de HTML e CSS", tipo: "PDF", data: "2026-03-10", tamanho: "2,4 MB" },
    { id: 2, disc: "prog", titulo: "Exercícios de JavaScript", tipo: "PDF", data: "2026-04-02", tamanho: "820 KB" },
    { id: 3, disc: "prog", titulo: "Slides - Manipulando o DOM", tipo: "Slides", data: "2026-05-15", tamanho: "3,1 MB" },
    { id: 4, disc: "mat", titulo: "Lista de exercícios - Funções", tipo: "PDF", data: "2026-03-22", tamanho: "540 KB" },
    { id: 5, disc: "mat", titulo: "Formulário de Matemática", tipo: "PDF", data: "2026-02-20", tamanho: "300 KB" },
    { id: 6, disc: "bd", titulo: "Script do banco de exemplo", tipo: "Código", data: "2026-04-18", tamanho: "12 KB" },
    { id: 7, disc: "bd", titulo: "Slides - Modelagem de dados", tipo: "Slides", data: "2026-04-05", tamanho: "2,0 MB" },
    { id: 8, disc: "port", titulo: "Texto base: crônicas selecionadas", tipo: "PDF", data: "2026-03-01", tamanho: "1,1 MB" },
    { id: 9, disc: "hist", titulo: "Mapa mental - Revolução Industrial", tipo: "Imagem", data: "2026-05-02", tamanho: "900 KB" },
    { id: 10, disc: "ing", titulo: "Glossário técnico EN-PT", tipo: "PDF", data: "2026-03-30", tamanho: "460 KB" }
  ],

  eventos: [
    { data: "2026-12-02", titulo: "Entrega final - Plataforma EaD", disc: "prog" },
    { data: "2026-12-05", titulo: "Prova de Matemática (recuperação)", disc: "mat" },
    { data: "2026-12-09", titulo: "Entrega: modelagem de banco de dados", disc: "bd" },
    { data: "2026-12-12", titulo: "Seminário de História", disc: "hist" }
  ],

  avisos: [
    { data: "2026-11-25", titulo: "Notas do 3º bimestre publicadas", texto: "Confira o boletim na aba Notas." },
    { data: "2026-11-20", titulo: "Calendário de recuperação", texto: "A recuperação final ocorre entre 5 e 12 de dezembro." }
  ],

  forum: [
    { id: 1, disc: "prog", autor: "Beatriz S.", titulo: "Diferença entre let, const e var?", texto: "Não entendi quando devo usar cada uma. Alguém explica?", data: "2026-11-24", resolvido: true,
      respostas: [
        { autor: "Prof. Carlos Nunes", prof: true, texto: "Use const por padrão, let quando o valor mudar e evite var, pois ela tem escopo de função.", data: "2026-11-24", melhor: true },
        { autor: "Lucas M.", prof: false, texto: "Complementando: const não deixa reatribuir, mas objetos continuam mutáveis.", data: "2026-11-25", melhor: false }
      ] },
    { id: 2, disc: "mat", autor: "Rafael T.", titulo: "Como achar o vértice da parábola?", texto: "Tenho dúvida na fórmula do xv e yv na função de 2º grau.", data: "2026-11-26", resolvido: false,
      respostas: [
        { autor: "Ana P.", prof: false, texto: "xv = -b/(2a) e yv = -Δ/(4a).", data: "2026-11-26", melhor: false }
      ] },
    { id: 3, disc: "bd", autor: "Camila R.", titulo: "Quando usar INNER JOIN e LEFT JOIN?", texto: "Fico confusa com os resultados quando faltam registros em uma das tabelas.", data: "2026-11-27", resolvido: false, respostas: [] }
  ]
};
