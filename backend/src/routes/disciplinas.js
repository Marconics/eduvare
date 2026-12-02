import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const schema = z.object({
  nome: z.string().min(2),
  cor: z.string().optional(),
  totalAulas: z.number().int().positive().optional(),
  professorId: z.number().int().nullable().optional(),
});

export async function disciplinasRoutes(app) {
  const gestao = [app.autenticar, app.exigirPapel('PROFESSOR', 'ADMIN')];

  app.get('/', { preHandler: [app.autenticar] }, async () =>
    prisma.disciplina.findMany({
      include: { professor: { select: { id: true, nome: true } } },
      orderBy: { nome: 'asc' },
    })
  );

  app.get('/:id', { preHandler: [app.autenticar] }, async (request) =>
    prisma.disciplina.findUniqueOrThrow({
      where: { id: Number(request.params.id) },
      include: { professor: { select: { id: true, nome: true } }, aulas: { orderBy: { ordem: 'asc' } } },
    })
  );

  app.post('/', { preHandler: gestao }, async (request, reply) => {
    const data = schema.parse(request.body);
    reply.code(201).send(await prisma.disciplina.create({ data }));
  });

  app.put('/:id', { preHandler: gestao }, async (request) =>
    prisma.disciplina.update({
      where: { id: Number(request.params.id) },
      data: schema.partial().parse(request.body),
    })
  );

  app.delete('/:id', { preHandler: [app.autenticar, app.exigirPapel('ADMIN')] }, async (request, reply) => {
    await prisma.disciplina.delete({ where: { id: Number(request.params.id) } });
    reply.code(204).send();
  });
}
