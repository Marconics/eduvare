# Eduvare (front-end)

Portal de ensino a distância voltado ao aluno, inspirado em portais acadêmicos como o NSA (Etec) e o SIGA (Fatec).
Esta etapa contém **apenas o front-end**, com dados de exemplo. A API fica na pasta `backend/` do repositório.

## Páginas

| Página | Arquivo | O que faz |
|---|---|---|
| Entrar | `index.html` | Acesso simulado por RA e senha |
| Painel | `painel.html` | Média geral, frequência, prazos, avisos e aula para continuar |
| Videoaulas | `aulas.html` | Player, lista por disciplina, progresso, aulas concluídas e anotações |
| Materiais | `materiais.html` | Lista com busca e filtros por disciplina e tipo |
| Fórum de dúvidas | `forum.html` | Criar dúvidas, responder, marcar melhor resposta e resolvida |
| Notas e frequência | `notas.html` | Boletim por bimestre, média, faltas, frequência, situação e impressão |
| Ferramentas de estudo | `estudo.html` | Pomodoro, "quanto preciso tirar", flashcards e lista de estudos |

## Como executar

Não precisa instalar nada. Abra `index.html` no navegador (ou use a extensão Live Server do VS Code).
Na demonstração, qualquer RA com senha de 4 ou mais caracteres entra.
A fonte IBM Plex Sans carrega da internet; sem conexão, o navegador usa a fonte do sistema.

## Estrutura

```
index.html  painel.html  aulas.html  materiais.html  forum.html  notas.html  estudo.html
style.css   estilos compartilhados (tema claro e escuro, responsivo)
app.js      menu, topo, utilitários e regras de média, frequência e situação
data.js     dados de exemplo (objeto DATA)
```

## Ligação com o backend

- Cada lista de `DATA` (`disciplinas`, `aulas`, `materiais`, `forum`, `eventos`, `avisos`) corresponde a uma tabela da API.
- O que o aluno cria (respostas no fórum, aulas concluídas, anotações) está no `localStorage` e deve virar chamadas `fetch`.
- Flashcards, tarefas e Pomodoro continuam locais.
- Para vincular um vídeo, preencha o campo `youtube` da aula com o ID do vídeo.

## Tecnologias

HTML5, CSS3 e JavaScript puro, sem dependências.

## Relatório operacional

Link do relatório e do repositório: _(preencher na entrega)_
