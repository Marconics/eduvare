# EduVare

Plataforma de ensino a distância voltada ao aluno, inspirada em portais acadêmicos como o **NSA (Etec)** e o **SIGA (Fatec)**.

O projeto é dividido em um **front-end** (HTML, CSS e JavaScript puro) e um **back-end** (API REST em Node.js com Fastify, Prisma e PostgreSQL no Supabase).

> **Estado atual:** o front-end está pronto e funciona com dados de exemplo (`data.js`). O back-end já tem rotas para as funcionalidades, mas a integração entre os dois ainda precisa ser feita (veja [Integração](#integração-entre-front-end-e-back-end)).

## Sumário

- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Front-end](#front-end)
- [Back-end](#back-end)
- [Rotas da API](#rotas-da-api)
- [Regras de negócio](#regras-de-negócio)
- [Modelo de dados](#modelo-de-dados)
- [Mapeamento entre front-end e API](#mapeamento-entre-front-end-e-api)
- [Implantação](#implantação)
- [Integração entre front-end e back-end](#integração-entre-front-end-e-back-end)
- [Pontos em aberto](#pontos-em-aberto)
- [Tecnologias](#tecnologias)
- [Autores](#autores)

## Funcionalidades

O aluno acessa a plataforma com seu RA e senha e tem à disposição:

- **Painel** com resumo da vida acadêmica
- **Videoaulas** com progresso e anotações
- **Materiais de estudo** com busca e filtros
- **Fórum de dúvidas**
- **Boletim** de notas e frequência
- **Ferramentas de estudo**: Pomodoro, calculadora de nota, flashcards e lista de tarefas

O back-end oferece autenticação com JWT e três papéis de usuário: `ALUNO`, `PROFESSOR` e `ADMIN`.

## Arquitetura

| Camada | Tecnologia | Observação |
| --- | --- | --- |
| Front-end | HTML5, CSS3, JavaScript puro | Sem dependências, sem build |
| Back-end | Node.js + Fastify | API REST, CORS configurável |
| ORM | Prisma 6.12.0 (versão fixada) | Migrations e seed |
| Banco de dados | PostgreSQL no Supabase | 11 tabelas |
| Autenticação | JWT | Papéis ALUNO, PROFESSOR, ADMIN |
| Deploy do back-end | Render | Veja [Implantação](#implantação) |

**Fluxo previsto:** o navegador carrega as páginas estáticas do front-end, que chamam a API enviando `Authorization: Bearer <token>`. A API valida o token, aplica as regras de papel e consulta o PostgreSQL via Prisma.

## Front-end

### Páginas

| Página | Arquivo | O que faz |
| --- | --- | --- |
| Login | `index.html` | Acesso por RA e senha (simulado na versão atual) |
| Painel | `painel.html` | Média geral, frequência, próximos prazos, avisos e aula para continuar |
| Videoaulas | `aulas.html` | Player, lista por disciplina, progresso, marcar como concluída e anotações por aula |
| Materiais | `materiais.html` | Lista com busca e filtros por disciplina e tipo |
| Fórum de dúvidas | `forum.html` | Criar dúvidas, responder, marcar melhor resposta e resolvida |
| Notas e frequência | `notas.html` | Boletim por bimestre, média, faltas, frequência, situação e impressão |
| Ferramentas de estudo | `estudo.html` | Pomodoro, calculadora "quanto preciso tirar", flashcards e lista de estudos |

### Estrutura de arquivos

```
index.html  painel.html  aulas.html  materiais.html  forum.html  notas.html  estudo.html
style.css   estilos compartilhados (tema claro/escuro, responsivo)
app.js      layout comum (menu, topo), utilitários e regras de média/frequência/situação
data.js     dados de exemplo (objeto DATA)
```

### Como executar

Não precisa instalar nada. Abra `index.html` no navegador ou use a extensão **Live Server** do VS Code.

Na demonstração, qualquer RA com senha de 4 ou mais caracteres entra.

### Dados e regras

- Todos os dados vêm do objeto `DATA` em `data.js`. As listas `disciplinas`, `aulas`, `materiais`, `forum`, `eventos` e `avisos` correspondem a tabelas do banco.
- As regras de aprovação ficam em `DATA.mediaMinima` e `DATA.frequenciaMinima`.
- Para vincular um vídeo, preencha o campo `youtube` da aula com o ID do vídeo.
- Hoje, o que o aluno cria (respostas no fórum, aulas concluídas, anotações, flashcards, tarefas) é salvo no `localStorage`.

## Back-end

### Rodando localmente (Windows)

```bash
npm install
copy .env.example .env   # preencha DATABASE_URL, DIRECT_URL e JWT_SECRET
npx prisma migrate dev --name init
npm run seed
npm run dev
```

A API sobe em `http://localhost:3333`.

**Pré-requisitos:** Node.js e npm, e um projeto no Supabase com as URLs de conexão. O projeto usa módulos ES (`"type": "module"`). As dependências do `package-lock.json` pedem Node 20 ou superior, e uma delas (`cookie`) pede Node 22 ou superior, então a versão 22 é a mais segura.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe a API com recarga automática (`node --watch`) |
| `npm start` | Sobe a API (usado no Render) |
| `npm run migrate` | Cria e aplica migrations em desenvolvimento (`prisma migrate dev`) |
| `npm run migrate:deploy` | Aplica as migrations existentes (`prisma migrate deploy`) |
| `npm run seed` | Popula o banco com usuários e dados de exemplo |
| `npm run studio` | Abre o Prisma Studio para ver os dados |
| `postinstall` | Roda `prisma generate` automaticamente após `npm install` |

### Usuários criados pelo seed

Todos com a senha `123456`:

| E-mail | Papel | Observação |
| --- | --- | --- |
| `admin@eduvare.com` | ADMIN | Administrador |
| `prof@eduvare.com` | PROFESSOR | Prof. Carlos Nunes, professor das 3 disciplinas do seed |
| `aluno@eduvare.com` | ALUNO | Aluno Exemplo, RA 2026001234, Desenvolvimento de Sistemas, 3º Módulo - Noturno |

O seed também cria, apenas se ainda não houver nenhuma disciplina: Programação Web (4 aulas), Matemática (3 aulas) e Banco de Dados (2 aulas), com a matrícula do aluno, notas, faltas e uma apostila em PDF por disciplina, além de 1 aviso e 1 evento. Pode ser executado mais de uma vez sem duplicar usuários.

> **Segurança:** a senha `123456` serve só para testes. Troque-a ou não rode o seed no banco de produção.

### Dependências principais

| Pacote | Versão | Uso |
| --- | --- | --- |
| `fastify` | ^5.2.1 | Servidor da API |
| `@fastify/cors` | ^10.0.2 | CORS |
| `@fastify/jwt` | ^9.0.4 | Tokens JWT |
| `@prisma/client` | 6.12.0 (fixa) | Acesso ao banco |
| `prisma` | 6.12.0 (fixa, dev) | Migrations e geração do client |
| `bcryptjs` | ^2.4.3 | Hash das senhas |
| `dotenv` | ^16.4.5 | Leitura do `.env` |
| `zod` | ^3.24.1 | Validação dos dados recebidos |

### Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | Conexão com o Supabase (porta 6543) |
| `DIRECT_URL` | Conexão direta, usada nas migrations (porta 5432) |
| `JWT_SECRET` | Segredo para assinar os tokens JWT |
| `CORS_ORIGIN` | Origem do front-end autorizada a chamar a API |

### Estrutura de arquivos

```
prisma/schema.prisma   modelos (11 tabelas)
prisma/seed.js         usuários e dados de exemplo
src/app.js             monta o Fastify, CORS, erros e rotas
src/server.js          sobe o servidor
src/plugins/auth.js    JWT + decorators autenticar / exigirPapel
src/lib/regras.js      média, frequência e situação (mesmas regras do front)
src/routes/            auth, disciplinas, aulas, materiais, painel, forum, notas
```

### Autenticação

Todas as rotas, exceto `/auth/register` e `/auth/login`, exigem o cabeçalho `Authorization: Bearer <token>`. O token é obtido no login.

**Cadastro:** `POST /auth/register` (público).

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `nome` | Sim | Texto com no mínimo 2 caracteres |
| `email` | Sim | E-mail válido e único |
| `senha` | Sim | No mínimo 6 caracteres |
| `ra` | Não | No mínimo 3 caracteres e único |
| `curso` | Não | Texto |
| `turma` | Não | Texto |

O cadastro público sempre cria um usuário `ALUNO`; professor e admin só são criados pelo seed ou por um admin. A resposta é `201` com `{ token, usuario }`.

**Login:** `POST /auth/login` (público). O corpo tem dois campos: `login` (aceita o e-mail ou o RA do usuário) e `senha`. A resposta é `{ token, usuario }`. Com dados errados, devolve `401` e `{ "erro": "Credenciais inválidas" }`. No front, o RA digitado na tela de login deve ser enviado no campo `login`.

```json
POST /auth/login
{ "login": "2026001234", "senha": "123456" }
```

**Usuário logado:** `GET /auth/me` (exige token). Devolve os campos públicos do usuário: `id`, `nome`, `email`, `ra`, `papel`, `curso` e `turma`. O `senhaHash` nunca é devolvido.

**Token:** é um JWT com o id e o papel do usuário e expira em 7 dias. Depois disso as rotas devolvem erro de autenticação e o front precisa levar o aluno de volta ao login.

Um detalhe: `/auth/login` devolve o usuário com todos os campos exceto `senhaHash` (inclui `criadoEm`), enquanto `/auth/register` e `/auth/me` devolvem só os campos públicos acima.

### Erros, CORS e rota de status

**Formato dos erros.** Toda resposta de erro traz o campo `erro` com a mensagem, então o front pode ler sempre `erro`.

| Situação | Código | Corpo |
| --- | --- | --- |
| Dados inválidos no corpo da requisição | 400 | `{ "erro": "Dados inválidos", "detalhes": { "campo": ["mensagem"] } }` |
| Registro duplicado (ex.: e-mail ou RA já cadastrado) | 409 | `{ "erro": "Registro já existe" }` |
| Registro não encontrado | 404 | `{ "erro": "Registro não encontrado" }` |
| Login com credenciais erradas | 401 | `{ "erro": "Credenciais inválidas" }` |
| Token ausente ou inválido | 401 | `{ "erro": "Token ausente ou inválido" }` |
| Usuário logado sem o papel exigido | 403 | `{ "erro": "Sem permissão para esta ação" }` |
| Erro inesperado | 500 | `{ "erro": "Erro interno" }` |

No erro 400, `detalhes` lista os campos com problema e as mensagens de cada um, o que serve para mostrar o erro ao lado do campo no formulário.

**CORS.** A variável `CORS_ORIGIN` aceita uma ou várias origens separadas por vírgula (ex.: `https://meu-front.com,http://localhost:5500`). Se não for definida, a API aceita qualquer origem (`*`), o que é prático em desenvolvimento, mas deve ser evitado em produção. Métodos liberados: `GET`, `POST`, `PUT`, `PATCH`, `DELETE` e `OPTIONS`.

**Rota de status.** `GET /` não exige token e devolve `{ "nome": "EduVare API", "status": "ok" }`. Serve para conferir se a API está no ar depois do deploy.

**Organização das rotas.** As rotas de `/auth`, `/disciplinas`, `/aulas`, `/materiais` e `/forum` são registradas com prefixo próprio. As de painel e de notas (`/painel`, `/boletim`, `/matriculas` e as de notas e faltas) são registradas sem prefixo. O servidor também registra os logs de cada requisição (logger ativado).

## Rotas da API

| Método | Rota | Quem acessa |
| --- | --- | --- |
| POST | `/auth/register` · `/auth/login` | Público |
| GET | `/auth/me` | Logado |
| GET | `/painel` | Logado |
| GET/POST/PUT/DELETE | `/disciplinas` | Logado lê; professor/admin escreve; DELETE só admin |
| GET | `/aulas?disciplinaId=` | Logado (já traz `concluida` e `anotacao`) |
| PUT | `/aulas/:id/progresso` | Logado, corpo `{ concluida?, anotacao? }` |
| POST/PUT/DELETE | `/aulas` | Professor/admin |
| GET | `/materiais?q=&disciplinaId=&tipo=` | Logado |
| POST/DELETE | `/materiais` | Professor/admin |
| GET/POST | `/eventos` · `/avisos` | Logado lê; professor/admin cria |
| GET/POST | `/forum` · `/forum/:id/respostas` | Logado |
| PATCH | `/forum/respostas/:id/melhor` · `/forum/:id/resolvido` | Dono do tópico ou professor/admin |
| GET | `/boletim` | Logado |
| POST | `/matriculas` | Logado (o aluno se matricula) |
| PUT | `/matriculas/:id/notas` · `/matriculas/:id/faltas` | Professor/admin |

## Regras de negócio

O cálculo de média, frequência e situação (aprovado/reprovado) existe nos dois lados com as mesmas regras: no front em `app.js` e no back em `src/lib/regras.js`. Os valores mínimos ficam em `DATA.mediaMinima` e `DATA.frequenciaMinima` no front.

> **Atenção:** se essas regras mudarem, é preciso alterar os dois lugares.

Constantes em `src/lib/regras.js`:

| Constante | Valor | Significado |
| --- | --- | --- |
| `MEDIA_MINIMA` | 6 | Média para aprovação |
| `FREQUENCIA_MINIMA` | 75 | Frequência mínima, em % |
| `BIMESTRES` | 4 | Número de bimestres do ano |

**Como o boletim é calculado** (função `montarBoletim`, usada pelo `/boletim`):

- **Notas:** lista de 4 posições, uma por bimestre. O bimestre sem nota fica `null`.
- **Média:** média aritmética simples (sem pesos) só das notas já lançadas. Sem nenhuma nota, a média é `null`.
- **Frequência:** 100 menos (faltas ÷ total de aulas da disciplina × 100). Se o total de aulas for 0, o cálculo usa 1. O valor não é arredondado.

**Situação do aluno na disciplina**, avaliada nesta ordem (vale a primeira que se aplicar):

| Ordem | Situação | Quando |
| --- | --- | --- |
| 1 | Sem notas | Nenhuma nota lançada |
| 2 | Reprovado por falta | Frequência abaixo de 75% (75% exatos passam) |
| 3 | Em andamento (acima da média) | Menos de 4 notas e média de 6 ou mais |
| 4 | Em andamento (atenção) | Menos de 4 notas e média abaixo de 6 |
| 5 | Aprovado | 4 notas e média de 6 ou mais |
| 6 | Recuperação | 4 notas e média abaixo de 6 |

Cada item do boletim devolve: `matriculaId`, `disciplina` (`id`, `nome`, `cor` e `professor`, que é `null` se não houver), `notas`, `media`, `faltas`, `totalAulas`, `frequencia` e `situacao`.

## Modelo de dados

O `schema.prisma` define **11 modelos** e **2 enums**. Todos os IDs são inteiros autoincrementados.

**Enums:** `Papel` (`ALUNO`, `PROFESSOR`, `ADMIN`) e `TipoMaterial` (`PDF`, `SLIDES`, `CODIGO`, `IMAGEM`, `OUTRO`).

| Tabela | Campos principais | Relações |
| --- | --- | --- |
| `Usuario` | nome, email (único), ra (único, opcional), senhaHash, papel (padrão ALUNO), curso, turma, criadoEm | Leciona disciplinas, tem matrículas, progresso em aulas, tópicos e respostas |
| `Disciplina` | nome, cor (padrão #0f4c81), totalAulas (padrão 40), professorId (opcional) | Professor (Usuario); tem aulas, materiais, matrículas, eventos e tópicos |
| `Matricula` | usuarioId, disciplinaId, faltas (padrão 0) | Aluno e disciplina; tem notas. Par aluno + disciplina é único |
| `Nota` | matriculaId, bimestre, valor (decimal) | Pertence a uma matrícula. Par matrícula + bimestre é único |
| `Aula` | disciplinaId, titulo, duracao (texto, ex.: "18:20"), youtube (opcional), ordem | Pertence a uma disciplina; tem progressos |
| `ProgressoAula` | usuarioId, aulaId, concluida, anotacao, atualizadoEm | Par aluno + aula é único |
| `Material` | disciplinaId, titulo, tipo, url (opcional), tamanho (texto), criadoEm | Pertence a uma disciplina |
| `Evento` | disciplinaId (opcional), titulo, data | Disciplina opcional |
| `Aviso` | titulo, texto, criadoEm | Sem relações (avisos gerais) |
| `Topico` | disciplinaId, autorId, titulo, texto, resolvido, criadoEm | Disciplina e autor; tem respostas |
| `Resposta` | topicoId, autorId, texto, melhor, criadoEm | Tópico e autor |

**Comportamento ao apagar:** ao remover um usuário ou uma disciplina, matrículas, notas, aulas, progressos, materiais, tópicos e respostas ligados a eles também são apagados. Já `professorId` (em `Disciplina`) e `disciplinaId` (em `Evento`) apenas ficam vazios.

**Migration inicial:** o SQL da migration `init` cria as mesmas 11 tabelas e 2 enums do schema. Os IDs são `SERIAL` (inteiros autoincrementados) e há índices únicos em `Usuario.email`, `Usuario.ra`, `Matricula` (aluno + disciplina), `Nota` (matrícula + bimestre) e `ProgressoAula` (aluno + aula). O campo `atualizadoEm` de `ProgressoAula` não tem valor padrão no banco: quem o preenche é o Prisma, então inserções feitas direto no SQL precisam informá-lo.

### Diferenças entre o formato do front e o do banco

O `data.js` usa um formato diferente do banco. Ao trocar `DATA` por `fetch`, estas diferenças precisam ser tratadas (na API ou no front):

| No front (`data.js`) | No banco | O que fazer |
| --- | --- | --- |
| `disc: "prog"` (texto) | `disciplinaId` (número) | Usar o ID numérico vindo da API |
| `prof: "Prof. Carlos Nunes"` (nome) | `professorId` apontando para `Usuario` | A API precisa devolver o nome do professor |
| `aulas: 40` na disciplina | `totalAulas` | Renomear o campo |
| `notas: [7.5, 8.0, 6.5, null]` | Linhas em `Nota` (bimestre + valor) | Bimestre sem nota não tem linha; montar a lista de 4 posições com `null` |
| `faltas` na disciplina | `faltas` em `Matricula` | Vem do `/boletim`, por aluno |
| `data` em materiais e avisos | `criadoEm` | Renomear o campo |
| `tipo: "Slides"`, `"Código"`, `"Imagem"` | Enum `SLIDES`, `CODIGO`, `IMAGEM` | Converter maiúsculas e acentos |
| `data` em eventos | `data` (data e hora) | Mesmo nome |
| `autor: "Beatriz S."` e `prof: true` no fórum | `autorId`; o papel vem do `Usuario` | A API precisa devolver o nome do autor e se ele é professor |
| `respostas` dentro de cada tópico | Tabela `Resposta` separada | Ver como `/forum` devolve as respostas |
| Aluno com `ra`, `curso` e `turma` | Mesmos campos em `Usuario` (`ra` opcional) | Vem de `/auth/me` |

O banco não tem campo para `mediaMinima` e `frequenciaMinima`. Esses valores existem só no código (`DATA` no front e `src/lib/regras.js` no back).

## Mapeamento entre front-end e API

| Página do front | Dado hoje | Rota da API |
| --- | --- | --- |
| Login | Simulado | `POST /auth/login`, `GET /auth/me` |
| Painel | `DATA` | `GET /painel` |
| Videoaulas | `DATA.aulas` + `localStorage` | `GET /aulas`, `PUT /aulas/:id/progresso` |
| Materiais | `DATA.materiais` | `GET /materiais` |
| Fórum | `DATA.forum` + `localStorage` | `GET/POST /forum`, `POST /forum/:id/respostas`, `PATCH` de melhor resposta e resolvido |
| Notas e frequência | `DATA` | `GET /boletim` |
| Matrícula | Não existe tela | `POST /matriculas` |
| Eventos e avisos | `DATA.eventos`, `DATA.avisos` | `GET /eventos`, `GET /avisos` |
| Ferramentas de estudo | `localStorage` | Sem rota, continuam locais (Pomodoro, flashcards e tarefas não têm tabela) |

## Implantação

### Back-end (Render)

- **Build command:** `npm install && npx prisma migrate deploy`
- **Start command:** `npm start`
- **Variáveis:** `DATABASE_URL` (porta 6543), `DIRECT_URL` (porta 5432), `JWT_SECRET`, `CORS_ORIGIN`

### Front-end

A definir. Por ser estático, qualquer hospedagem de arquivos estáticos serve. O valor de `CORS_ORIGIN` no back-end deve ser a URL final do front.

## Integração entre front-end e back-end

1. Trocar o objeto `DATA` (`data.js`) por chamadas `fetch` à API.
2. Guardar o token recebido no login e enviá-lo em todas as requisições.
3. Migrar do `localStorage` para a API o que já tem rota: aulas concluídas, anotações e respostas do fórum.
4. Manter locais os flashcards, tarefas e o Pomodoro.

## Pontos em aberto

- **Nome do projeto:** o nome adotado é EduVare. O README do front-end ainda usa "Plataforma EaD" e deve ser atualizado.
- **Variáveis de ambiente:** o arquivo `.env.example` não foi conferido; as quatro variáveis listadas vêm do README do back-end.
- **Demais rotas:** estão descritos o login, o cadastro, `/auth/me`, o boletim (campos devolvidos) e `PUT /aulas/:id/progresso`. Faltam o corpo e a resposta de `/painel`, `/forum`, `/aulas`, `/materiais`, `/eventos`, `/avisos`, `/matriculas` e das rotas de escrita de disciplinas.
- **Contagem de tabelas:** o README do back falava em 12 tabelas, mas o schema e a migration `init` criam 11. Confirmar se alguma tabela foi planejada e não criada.
- **Seed menor que o `data.js`:** o seed cria 3 das 6 disciplinas do front e nenhum tópico de fórum. Se a ideia é o front funcionar igual à demonstração, faltam dados de exemplo.
- **Testes:** nenhum dos READMEs menciona testes automatizados.
- **Deploy do front-end:** não definido.

## Tecnologias

- **Front-end:** HTML5, CSS3 e JavaScript puro, sem dependências
- **Back-end:** Node.js, Fastify, Prisma 6.12.0, PostgreSQL (Supabase), JWT
- **Infraestrutura:** Supabase (banco) e Render (API)

## Autores

Projeto desenvolvido por alunos do 1º ano do curso de AMS da **Fatec Taubaté**, na disciplina de Técnicas Avançadas de Programação Web e Mobile:

- Alessandra Lino
- Marcos Camargo
- Melina Vasconcelos

**Orientador:** Prof. Wagner Luis dos Santos
