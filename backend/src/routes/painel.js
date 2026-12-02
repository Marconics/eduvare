import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { montarBoletim } from '../lib/regras.js';

export async function painelRoutes(app) {
  const gestao = [app.autenticar, app.exigirPapel('PROFESSOR', 'ADMIN')];

  // Resumo do painel do aluno: média geral, frequência, prazos, avisos
  app.get('/painel', { preHandler: [app.autenticar] }, async (request) => {
    const usuarioId = request.user.id;
    const [matriculas, eventos, avisos, ultimaAula] = await Promise.all([
      prisma.matricula.findMany({
        where: { usuarioId },
        include: { notas: true, disciplina: { include: { professor: true } } },
      }),
      prisma.evento.findMany({
        where: { data: { gte: new Date() } },
        orderBy: { data: 'asc' },
        take: 5,
        include: { disciplina: { select: { nome: true, cor: true } } },
      }),
      prisma.aviso.findMany({ orderBy: { criadoEm: 'desc' }, take: 5 }),
      prisma.progressoAula.findFirst({
        where: { usuarioId },
        orderBy: { atualizadoEm: 'desc' },
        include: { aula: true },
      }),
    ]);

    const boletim = matriculas.map(montarBoletim);
    const medias = boletim.map((b) => b.media).filter((m) => m !== null);
    const freqs = boletim.map((b) => b.frequencia);
    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

    return {
      mediaGeral: avg(medias),
      frequenciaGeral: avg(freqs),
      eventos,
      avisos,
      continuar: ultimaAula?.aula ?? null,
    };
  });

  app.get('/eventos', { preHandler: [app.autenticar] }, async () =>
    prisma.evento.findMany({ orderBy: { data: 'asc' }, include: { disciplina: { select: { nome: true } } } })
  );
  app.post('/eventos', { preHandler: gestao }, async (request, reply) => {
    const data = z
      .object({ titulo: z.string().min(2), data: z.coerce.date(), disciplinaId: z.number().int().nullable().optional() })
      .parse(request.body);
    reply.code(201).send(await prisma.evento.create({ data }));
  });

  app.get('/avisos', { preHandler: [app.autenticar] }, async () =>
    prisma.aviso.findMany({ orderBy: { criadoEm: 'desc' } })
  );
  app.post('/avisos', { preHandler: gestao }, async (request, reply) => {
    const data = z.object({ titulo: z.string().min(2), texto: z.string().min(2) }).parse(request.body);
    reply.code(201).send(await prisma.aviso.create({ data }));
  });
}
