# Plataforma EaD (front-end)

Plataforma de ensino a distância voltada ao aluno, inspirada em portais acadêmicos como o NSA (Etec) e o SIGA (Fatec).
Esta primeira etapa contém **apenas o front-end**, com dados de exemplo. O banco de dados e o back-end serão a próxima etapa.

## Funcionalidades

| Página | Arquivo | O que faz |
|---|---|---|
| Login | `index.html` | Acesso simulado por RA e senha |
| Painel | `painel.html` | Resumo: média geral, frequência, próximos prazos, avisos, aula para continuar |
| Videoaulas | `aulas.html` | Player, lista por disciplina, progresso, marcar como concluída, anotações por aula |
| Materiais | `materiais.html` | Lista com busca e filtros por disciplina e tipo |
| Fórum de dúvidas | `forum.html` | Criar dúvidas, responder, marcar melhor resposta e resolvida |
| Notas e frequência | `notas.html` | Boletim por bimestre, média, faltas, frequência, situação (estilo NSA/SIGA) e impressão |
| Ferramentas de estudo | `estudo.html` | Pomodoro, calculadora "quanto preciso tirar", flashcards e lista de estudos |

## Como executar

Não precisa instalar nada. Abra `index.html` no navegador (ou use a extensão Live Server do VS Code).
Na demonstração, qualquer RA com senha de 4+ caracteres entra.

## Estrutura

```
index.html  painel.html  aulas.html  materiais.html  forum.html  notas.html  estudo.html
style.css   estilos compartilhados (tema claro/escuro, responsivo)
app.js      layout comum (menu, topo), utilitários e regras de média/frequência/situação
data.js     dados de exemplo (objeto DATA)
```

## Preparando para o banco de dados

- Todos os dados vêm do objeto `DATA` em `data.js`. Cada lista (`disciplinas`, `aulas`, `materiais`, `forum`, `eventos`, `avisos`) corresponde a uma futura tabela.
- Hoje, o que o aluno cria (respostas no fórum, aulas concluídas, anotações, flashcards, tarefas) é salvo no `localStorage`. Isso deverá virar chamadas `fetch` para a API.
- Regras de aprovação ficam em `DATA.mediaMinima` e `DATA.frequenciaMinima`.
- Para vincular um vídeo, preencha o campo `youtube` da aula com o ID do vídeo.

## Tecnologias

HTML5, CSS3 e JavaScript puro (sem dependências).

## Relatório operacional

Link do relatório e do repositório: _(preencher na entrega)_
