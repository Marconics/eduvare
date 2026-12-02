import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

const publico = { id: true, nome: true, email: true, ra: true, papel: true, curso: true, turma: true };

export async function authRoutes(app) {
  app.post('/register', async (request, reply) => {
    const body = z
      .object({
        nome: z.string().min(2),
        email: z.string().email(),
        senha: z.string().min(6),
        ra: z.string().min(3).optional(),
        curso: z.string().optional(),
        turma: z.string().optional(),
      })
      .parse(request.body);

    const { senha, ...dados } = body;
    // Cadastro público sempre cria ALUNO; professor/admin só via seed ou admin.
    const usuario = await prisma.usuario.create({
      data: { ...dados, senhaHash: await bcrypt.hash(senha, 10) },
      select: publico,
    });
    const token = app.jwt.sign({ id: usuario.id, papel: usuario.papel }, { expiresIn: '7d' });
    reply.code(201).send({ token, usuario });
  });

  app.post('/login', async (request, reply) => {
    const { login, senha } = z
      .object({ login: z.string().min(1), senha: z.string().min(1) })
      .parse(request.body);

    const u = await prisma.usuario.findFirst({ where: { OR: [{ email: login }, { ra: login }] } });
    if (!u || !(await bcrypt.compare(senha, u.senhaHash))) {
      return reply.code(401).send({ erro: 'Credenciais inválidas' });
    }
    const token = app.jwt.sign({ id: u.id, papel: u.papel }, { expiresIn: '7d' });
    const { senhaHash, ...usuario } = u;
    return { token, usuario };
  });

  app.get('/me', { preHandler: [app.autenticar] }, async (request) =>
    prisma.usuario.findUniqueOrThrow({ where: { id: request.user.id }, select: publico })
  );
}
