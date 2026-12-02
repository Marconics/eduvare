import jwt from '@fastify/jwt';

// Registra o JWT e os decorators `autenticar` e `exigirPapel`.
// Importante: este plugin NÃO usa fastify-plugin, então é exportado já
// "quebrando o encapsulamento" via Symbol.for('skip-override') abaixo.
export async function authPlugin(app) {
  await app.register(jwt, { secret: process.env.JWT_SECRET });

  app.decorate('autenticar', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.code(401).send({ erro: 'Token ausente ou inválido' });
    }
  });

  app.decorate('exigirPapel', (...papeis) => async (request, reply) => {
    if (!papeis.includes(request.user.papel)) {
      reply.code(403).send({ erro: 'Sem permissão para esta ação' });
    }
  });
}
authPlugin[Symbol.for('skip-override')] = true;
