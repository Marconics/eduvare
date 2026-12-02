import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const autor = { select: { id: true, nome: true, papel: true } };

export async function forumRoutes(app) {
  const auth = { preHandler: [app.autenticar] };

  app.get('/', auth, async (request) => {
    const { disciplinaId } = request.query;
    return prisma.topico.findMany({
      where: disciplinaId ? { disciplinaId: Number(disciplinaId) } : {},
      orderBy: { criadoEm: 'desc' },
      include: {
        autor,
        disciplina: { select: { id: true, nome: true, cor: true } },
        respostas: { orderBy: { criadoEm: 'asc' }, include: { autor } },
      },
    });
  });

  app.post('/', auth, async (request, reply) => {
    const data = z
      .object({ disciplinaId: z.number().int(), titulo: z.string().min(3), texto: z.string().min(3) })
      .parse(request.body);
    reply.code(201).send(await prisma.topico.create({ data: { ...data, autorId: request.user.id } }));
  });

  app.post('/:id/respostas', auth, async (request, reply) => {
    const { texto } = z.object({ texto: z.string().min(1) }).parse(request.body);
    const resposta = await prisma.resposta.create({
      data: { topicoId: Number(request.params.id), autorId: request.user.id, texto },
      include: { autor },
    });
    reply.code(201).send(resposta);
  });

  // Dono do tópico (ou professor/admin) pode marcar melhor resposta / resolvido
  const podeModerar = (request, topico) =>
    topico.autorId === request.user.id || ['PROFESSOR', 'ADMIN'].includes(request.user.papel);

  app.patch('/respostas/:id/melhor', auth, async (request, reply) => {
    const resp = await prisma.resposta.findUniqueOrThrow({
      where: { id: Number(request.params.id) },
      include: { topico: true },
    });
    if (!podeModerar(request, resp.topico)) return reply.code(403).send({ erro: 'Sem permissão' });

    await prisma.$transaction([
      prisma.resposta.updateMany({ where: { topicoId: resp.topicoId }, data: { melhor: false } }),
      prisma.resposta.update({ where: { id: resp.id }, data: { melhor: true } }),
      prisma.topico.update({ where: { id: resp.topicoId }, data: { resolvido: true } }),
    ]);
    return { ok: true };
  });

  app.patch('/:id/resolvido', auth, async (request, reply) => {
    const { resolvido } = z.object({ resolvido: z.boolean() }).parse(request.body);
    const topico = await prisma.topico.findUniqueOrThrow({ where: { id: Number(request.params.id) } });
    if (!podeModerar(request, topico)) return reply.code(403).send({ erro: 'Sem permissão' });
    return prisma.topico.update({ where: { id: topico.id }, data: { resolvido } });
  });
}
