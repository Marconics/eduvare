import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const senhaHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@eduvare.com' },
    update: {},
    create: { nome: 'Administrador', email: 'admin@eduvare.com', senhaHash, papel: 'ADMIN' },
  });
  const prof = await prisma.usuario.upsert({
    where: { email: 'prof@eduvare.com' },
    update: {},
    create: { nome: 'Prof. Carlos Nunes', email: 'prof@eduvare.com', senhaHash, papel: 'PROFESSOR' },
  });
  const aluno = await prisma.usuario.upsert({
    where: { email: 'aluno@eduvare.com' },
    update: {},
    create: {
      nome: 'Aluno Exemplo',
      email: 'aluno@eduvare.com',
      ra: '2026001234',
      senhaHash,
      curso: 'Desenvolvimento de Sistemas',
      turma: '3º Módulo - Noturno',
    },
  });

  // Só popula o catálogo se estiver vazio (seed pode rodar mais de uma vez)
  if ((await prisma.disciplina.count()) === 0) {
    const defs = [
      { nome: 'Programação Web', cor: '#15803d', totalAulas: 60, aulas: ['Introdução ao HTML5|18:20', 'CSS: Box Model e Flexbox|25:40', 'JavaScript: variáveis e funções|31:05', 'Manipulando o DOM|28:10'], notas: [9, 8.5, 9.5], faltas: 1 },
      { nome: 'Matemática', cor: '#0f4c81', totalAulas: 40, aulas: ['Funções do 1º grau|22:00', 'Funções do 2º grau|27:30', 'Progressões aritméticas|19:45'], notas: [5, 6, 4.5], faltas: 6 },
      { nome: 'Banco de Dados', cor: '#7c3aed', totalAulas: 40, aulas: ['Modelo entidade-relacionamento|30:00', 'SQL: SELECT, WHERE e ORDER BY|26:15'], notas: [7, 6.5], faltas: 2 },
    ];

    for (const d of defs) {
      const disc = await prisma.disciplina.create({
        data: {
          nome: d.nome,
          cor: d.cor,
          totalAulas: d.totalAulas,
          professorId: prof.id,
          aulas: {
            create: d.aulas.map((a, i) => {
              const [titulo, duracao] = a.split('|');
              return { titulo, duracao, ordem: i + 1 };
            }),
          },
        },
      });
      const mat = await prisma.matricula.create({
        data: { usuarioId: aluno.id, disciplinaId: disc.id, faltas: d.faltas },
      });
      await prisma.nota.createMany({
        data: d.notas.map((valor, i) => ({ matriculaId: mat.id, bimestre: i + 1, valor })),
      });
      await prisma.material.create({
        data: { disciplinaId: disc.id, titulo: `Apostila de ${d.nome}`, tipo: 'PDF', tamanho: '1,2 MB' },
      });
    }

    await prisma.aviso.create({
      data: { titulo: 'Notas do 3º bimestre publicadas', texto: 'Confira o boletim na aba Notas.' },
    });
    await prisma.evento.create({
      data: { titulo: 'Entrega: modelagem de banco de dados', data: new Date('2026-12-09T12:00:00') },
    });
  }

  console.log('Seed ok. Logins (senha 123456): admin@eduvare.com, prof@eduvare.com, aluno@eduvare.com / RA 2026001234');
  void admin;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
