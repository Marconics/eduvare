import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ZodError } from 'zod';
import { authPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.js';
import { disciplinasRoutes } from './routes/disciplinas.js';
import { aulasRoutes } from './routes/aulas.js';
import { materiaisRoutes } from './routes/materiais.js';
import { painelRoutes } from './routes/painel.js';
import { forumRoutes } from './routes/forum.js';
import { notasRoutes } from './routes/notas.js';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: (process.env.CORS_ORIGIN || '*').split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.register(authPlugin);

  app.setErrorHandler((err, request, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ erro: 'Dados inválidos', detalhes: err.flatten().fieldErrors });
    }
    if (err.code === 'P2002') return reply.code(409).send({ erro: 'Registro já existe' });
    if (err.code === 'P2025') return reply.code(404).send({ erro: 'Registro não encontrado' });
    request.log.error(err);
    reply.code(err.statusCode || 500).send({ erro: err.statusCode ? err.message : 'Erro interno' });
  });

  app.get('/', async () => ({ nome: 'EduVare API', status: 'ok' }));

  app.register(authRoutes, { prefix: '/auth' });
  app.register(disciplinasRoutes, { prefix: '/disciplinas' });
  app.register(aulasRoutes, { prefix: '/aulas' });
  app.register(materiaisRoutes, { prefix: '/materiais' });
  app.register(painelRoutes);
  app.register(forumRoutes, { prefix: '/forum' });
  app.register(notasRoutes);

  return app;
}
