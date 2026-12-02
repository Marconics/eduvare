import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const schema = z.object({
  disciplinaId: z.number().int(),
  titulo: z.string().min(2),
  duracao: z.string().regex(/^\d{1,2}:\d{2}$/, 'Use o formato mm:ss'),
  youtube: z.string().nullable().optional(),
  ordem: z.number().int().optional(),
});

export async function aulasRoutes(app) {
  const gestao = [app.autenticar, app.exigirPapel('PROFESSOR', 'ADMIN')];

  // Lista aulas já com o progresso do usuário logado
  app.get('/', { preHandler: [app.autenticar] }, async (request) => {
    const { disciplinaId } = request.query;
    const aulas = await prisma.aula.findMany({
      where: disciplinaId ? { disciplinaId: Number(disciplinaId) } : {},
      orderBy: [{ disciplinaId: 'asc' }, { ordem: 'asc' }, { id: 'asc' }],
      include: { progressos: { where: { usuarioId: request.user.id } } },
    });
    return aulas.map(({ progressos, ...a }) => ({
      ...a,
      concluida: progressos[0]?.concluida ?? false,
      anotacao: progressos[0]?.anotacao ?? '',
    }));
  });

  app.post('/', { preHandler: gestao }, async (request, reply) => {
    reply.code(201).send(await prisma.aula.create({ data: schema.parse(request.body) }));
  });

  app.put('/:id', { preHandler: gestao }, async (request) =>
    prisma.aula.update({ where: { id: Number(request.params.id) }, data: schema.partial().parse(request.body) })
  );

  app.delete('/:id', { preHandler: gestao }, async (request, reply) => {
    await prisma.aula.delete({ where: { id: Number(request.params.id) } });
    reply.code(204).send();
  });

  // Marcar como concluída e/ou salvar anotação
  app.put('/:id/progresso', { preHandler: [app.autenticar] }, async (request) => {
    const data = z
      .object({ concluida: z.boolean().optional(), anotacao: z.string().max(5000).optional() })
      .parse(request.body);
    const aulaId = Number(request.params.id);
    const usuarioId = request.user.id;
    return prisma.progressoAula.upsert({
      where: { usuarioId_aulaId: { usuarioId, aulaId } },
      update: data,
      create: { usuarioId, aulaId, ...data },
    });
  });
}
