// Regras de média/frequência/situação (mesmas do front: app.js)
export const MEDIA_MINIMA = 6;
export const FREQUENCIA_MINIMA = 75;
export const BIMESTRES = 4;

export function montarBoletim(matricula) {
  const notas = Array.from({ length: BIMESTRES }, (_, i) => {
    const n = matricula.notas.find((x) => x.bimestre === i + 1);
    return n ? n.valor : null;
  });
  const lancadas = notas.filter((n) => n !== null);
  const media = lancadas.length ? lancadas.reduce((a, b) => a + b, 0) / lancadas.length : null;
  const total = matricula.disciplina.totalAulas || 1;
  const frequencia = 100 - (matricula.faltas / total) * 100;

  let situacao;
  if (media === null) situacao = 'Sem notas';
  else if (frequencia < FREQUENCIA_MINIMA) situacao = 'Reprovado por falta';
  else if (lancadas.length < BIMESTRES)
    situacao = media >= MEDIA_MINIMA ? 'Em andamento (acima da média)' : 'Em andamento (atenção)';
  else situacao = media >= MEDIA_MINIMA ? 'Aprovado' : 'Recuperação';

  return {
    matriculaId: matricula.id,
    disciplina: {
      id: matricula.disciplina.id,
      nome: matricula.disciplina.nome,
      cor: matricula.disciplina.cor,
      professor: matricula.disciplina.professor?.nome ?? null,
    },
    notas,
    media,
    faltas: matricula.faltas,
    totalAulas: matricula.disciplina.totalAulas,
    frequencia,
    situacao,
  };
}
