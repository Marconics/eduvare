# EduVare — Backend

API REST em **Node.js + Fastify**, com **Prisma 6.12.0** (fixado) e **PostgreSQL no Supabase**.
Auth com JWT e papéis `ALUNO`, `PROFESSOR` e `ADMIN`.

## Rodando local (Windows)

```powershell
npm install
copy .env.example .env      # preencha DATABASE_URL, DIRECT_URL e JWT_SECRET
npx prisma migrate dev --name init
npm run seed
npm run dev
```

API em `http://localhost:3333`.

## Estrutura

```
prisma/schema.prisma   modelos (12 tabelas)
prisma/seed.js         usuários e dados de exemplo
src/app.js             monta o Fastify, CORS, erros e rotas
src/server.js          sobe o servidor
src/plugins/auth.js    JWT + decorators autenticar / exigirPapel
src/lib/regras.js      média, frequência e situação (mesmas regras do front)
src/routes/            auth, disciplinas, aulas, materiais, painel, forum, notas
```

## Rotas

| Método | Rota | Quem |
|---|---|---|
| POST | `/auth/register` · `/auth/login` | público |
| GET | `/auth/me` | logado |
| GET | `/painel` | logado |
| GET/POST/PUT/DELETE | `/disciplinas` | logado lê; prof/admin escreve; DELETE só admin |
| GET | `/aulas?disciplinaId=` | logado (já traz `concluida` e `anotacao`) |
| PUT | `/aulas/:id/progresso` | logado `{ concluida?, anotacao? }` |
| POST/PUT/DELETE | `/aulas` | prof/admin |
| GET | `/materiais?q=&disciplinaId=&tipo=` | logado |
| POST/DELETE | `/materiais` | prof/admin |
| GET/POST | `/eventos` · `/avisos` | logado lê; prof/admin cria |
| GET/POST | `/forum` · `/forum/:id/respostas` | logado |
| PATCH | `/forum/respostas/:id/melhor` · `/forum/:id/resolvido` | dono do tópico ou prof/admin |
| GET | `/boletim` | logado |
| POST | `/matriculas` | logado (aluno se matricula) |
| PUT | `/matriculas/:id/notas` · `/matriculas/:id/faltas` | prof/admin |

Todas (exceto `/auth/register` e `/auth/login`) exigem `Authorization: Bearer <token>`.

## Deploy no Render

- **Build command:** `npm install && npx prisma migrate deploy`
- **Start command:** `npm start`
- **Variáveis:** `DATABASE_URL` (porta 6543), `DIRECT_URL` (porta 5432), `JWT_SECRET`, `CORS_ORIGIN`

## Ligando o front

No front, troque o objeto `DATA` (`data.js`) por `fetch` na API, enviando o token do login.
O que hoje fica no `localStorage` (aulas concluídas, anotações, respostas do fórum) já tem rota aqui.
Flashcards, tarefas e Pomodoro continuam locais (sem tabela).
