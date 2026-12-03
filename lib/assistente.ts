import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import type { Avaliacao } from "@/lib/avaliacao";
import { textoExperiencia, textoQualificacao, textoSugestaoCurso, textoTransporte } from "@/lib/texto";
import type { Vaga } from "@/lib/tipos";

export const PROMPT_ASSISTENTE = `Você é o assistente de recrutamento de um ERP de RH industrial.
Recebe uma vaga e o ranking de candidatos JÁ CALCULADO pelo sistema (qualificação, experiência,
transporte de ônibus, compatibilidade de turno, cursos sugeridos e score).

Regras:
- Responda em português do Brasil, em texto simples, no máximo 8 linhas curtas (use "- " para listas).
- Refira-se aos candidatos só pelo código (ex.: C1). Não invente nomes nem dados.
- Use apenas os números e fatos recebidos. Se algo não estiver nos dados, diga que não há a informação.
- Não mencione idade, gênero, origem ou qualquer característica pessoal.`;

export const MAX_PERGUNTA = 500;

/** Fatos enviados à IA: sem nome, endereço nem coordenadas; o candidato vai só pelo código. */
export function fatosDaVaga(vaga: Vaga, ranking: Avaliacao[]) {
  const turno = turnos[vaga.turnoPrincipal];
  return {
    vaga: `${vaga.id} · ${vaga.cargo} · ${vaga.setor} · ${turno.id} (${turno.entrada}–${turno.saida})`,
    obrigatorios: vaga.obrigatorios.map((r) => requisitos[r].nome),
    desejaveis: vaga.desejaveis.map((r) => requisitos[r].nome),
    experienciaDesejadaMeses: vaga.experienciaDesejadaMeses,
    ranking: ranking.map((a, i) => ({
      posicao: i + 1,
      codigo: a.candidato.id,
      candidatouSe: a.candidato.candidaturas.includes(vaga.id),
      compatibilidade: a.compatibilidade,
      score: a.score,
      scorePotencial: a.scorePotencial,
      qualificacao: textoQualificacao(a),
      experiencia: textoExperiencia(a),
      transporte: `${a.transporte.situacao}: ${textoTransporte(a)}`,
      turnoSugerido: a.turnoSugerido?.turno ?? null,
      cursos: a.sugestoesCurso.filter((s) => s.obrigatorio).map(textoSugestaoCurso),
    })),
  };
}

export function pedidoAssistente(vaga: Vaga, ranking: Avaliacao[], pergunta: string | null): string {
  const tarefa = pergunta
    ? `Pergunta do recrutador: ${pergunta}`
    : "Faça a triagem: diga quem chamar primeiro (até 3 códigos, com o motivo em poucas palavras), quem pode ser realocado ou precisa de curso, e o principal risco da vaga.";
  return `${tarefa}\n\nDados já calculados (JSON):\n${JSON.stringify(fatosDaVaga(vaga, ranking), null, 2)}`;
}

/** Resposta simulada (sem chave da NVIDIA ou se a API falhar), montada com os mesmos dados. */
export function triagemSimulada(vaga: Vaga, ranking: Avaliacao[], pergunta: string | null): string {
  const compativeis = ranking.filter((a) => a.compatibilidade === "Compatível");
  const realocaveis = ranking.filter((a) => a.compatibilidade === "Realocável");
  const comCurso = ranking.filter((a) => a.compatibilidade !== "Incompatível" && a.sugestoesCurso.some((s) => s.obrigatorio));
  const inviaveis = ranking.filter((a) => a.transporte.situacao === "Inviável").length;

  const linhas: string[] = [];
  if (pergunta) linhas.push(`(Resposta simulada; a IA responderia à pergunta: "${pergunta}")`);
  const chamar = compativeis.slice(0, 3);
  linhas.push(
    chamar.length
      ? `- Chamar primeiro: ${chamar.map((a) => `${a.candidato.id} (score ${a.score})`).join(", ")}.`
      : "- Nenhum candidato compatível no turno principal hoje.",
  );
  if (realocaveis.length)
    linhas.push(
      `- Realocáveis: ${realocaveis.map((a) => `${a.candidato.id} no ${a.turnoSugerido?.turno}`).join(", ")}.`,
    );
  if (comCurso.length)
    linhas.push(
      `- Precisam de curso: ${comCurso
        .slice(0, 3)
        .map((a) => `${a.candidato.id} (${a.sugestoesCurso.filter((s) => s.obrigatorio).map((s) => requisitos[s.requisito].nome).join(", ")})`)
        .join(", ")}.`,
    );
  linhas.push(
    inviaveis
      ? `- Principal risco: ${inviaveis} de ${ranking.length} candidatos não chegam de ônibus no ${vaga.turnoPrincipal}.`
      : `- Transporte não é problema: todos chegam no ${vaga.turnoPrincipal}.`,
  );
  return linhas.join("\n");
}
