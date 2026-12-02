import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const schema = z.object({
  disciplinaId: z.number().int(),
  titulo: z.string().min(2),
  tipo: z.enum(['PDF', 'SLIDES', 'CODIGO', 'IMAGEM', 'OUTRO']).optional(),
  url: z.string().url().nullable().optional(),
  tamanho: z.string().nullable().optional(),
});

export async function materiaisRoutes(app) {
  const gestao = [app.autenticar, app.exigirPapel('PROFESSOR', 'ADMIN')];

  // ?q=busca&disciplinaId=1&tipo=PDF
  app.get('/', { preHandler: [app.autenticar] }, async (request) => {
    const { q, disciplinaId, tipo } = request.query;
    return prisma.material.findMany({
      where: {
        ...(q && { titulo: { contains: q, mode: 'insensitive' } }),
        ...(disciplinaId && { disciplinaId: Number(disciplinaId) }),
        ...(tipo && { tipo }),
      },
      include: { disciplina: { select: { id: true, nome: true, cor: true } } },
      orderBy: { criadoEm: 'desc' },
    });
  });

  app.post('/', { preHandler: gestao }, async (request, reply) => {
    reply.code(201).send(await prisma.material.create({ data: schema.parse(request.body) }));
  });

  app.delete('/:id', { preHandler: gestao }, async (request, reply) => {
    await prisma.material.delete({ where: { id: Number(request.params.id) } });
    reply.code(204).send();
  });
}
