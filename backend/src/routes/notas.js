import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { BIMESTRES, FREQUENCIA_MINIMA, MEDIA_MINIMA, montarBoletim } from '../lib/regras.js';

export async function notasRoutes(app) {
  const gestao = [app.autenticar, app.exigirPapel('PROFESSOR', 'ADMIN')];

  // Boletim do aluno logado
  app.get('/boletim', { preHandler: [app.autenticar] }, async (request) => {
    const matriculas = await prisma.matricula.findMany({
      where: { usuarioId: request.user.id },
      include: { notas: true, disciplina: { include: { professor: true } } },
    });
    return {
      mediaMinima: MEDIA_MINIMA,
      frequenciaMinima: FREQUENCIA_MINIMA,
      disciplinas: matriculas.map(montarBoletim),
    };
  });

  // Aluno se matricula numa disciplina (professor/admin podem matricular outro aluno)
  app.post('/matriculas', { preHandler: [app.autenticar] }, async (request, reply) => {
    const { disciplinaId, usuarioId } = z
      .object({ disciplinaId: z.number().int(), usuarioId: z.number().int().optional() })
      .parse(request.body);
    const gestor = ['PROFESSOR', 'ADMIN'].includes(request.user.papel);
    const alvo = gestor && usuarioId ? usuarioId : request.user.id;
    reply.code(201).send(await prisma.matricula.create({ data: { usuarioId: alvo, disciplinaId } }));
  });

  app.put('/matriculas/:id/notas', { preHandler: gestao }, async (request) => {
    const { bimestre, valor } = z
      .object({ bimestre: z.number().int().min(1).max(BIMESTRES), valor: z.number().min(0).max(10) })
      .parse(request.body);
    const matriculaId = Number(request.params.id);
    return prisma.nota.upsert({
      where: { matriculaId_bimestre: { matriculaId, bimestre } },
      update: { valor },
      create: { matriculaId, bimestre, valor },
    });
  });

  app.put('/matriculas/:id/faltas', { preHandler: gestao }, async (request) => {
    const { faltas } = z.object({ faltas: z.number().int().min(0) }).parse(request.body);
    return prisma.matricula.update({ where: { id: Number(request.params.id) }, data: { faltas } });
  });
}
