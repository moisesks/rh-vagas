import type { Avaliacao } from "@/lib/avaliacao";

export type Ordenacao = "score" | "parada" | "tempo" | "experiencia";

export const ORDENACOES: { id: Ordenacao; rotulo: string }[] = [
  { id: "score", rotulo: "Score" },
  { id: "parada", rotulo: "Rota mais próxima" },
  { id: "tempo", rotulo: "Menor deslocamento" },
  { id: "experiencia", rotulo: "Experiência" },
];

const SEM_VALOR = Number.POSITIVE_INFINITY;

/** Reordena o ranking. "score" mantém a ordem do ranking (inviáveis no fim). */
export function ordenar(ranking: Avaliacao[], por: Ordenacao): Avaliacao[] {
  if (por === "score") return ranking;
  const chave: Record<Exclude<Ordenacao, "score">, (a: Avaliacao) => number> = {
    parada: (a) => a.transporte.paradaReferencia?.distanciaM ?? SEM_VALOR,
    tempo: (a) => a.transporte.ida?.tempoIdaMin ?? SEM_VALOR,
    experiencia: (a) => -a.experiencia.mesesRelevantes,
  };
  const k = chave[por];
  return [...ranking].sort((a, b) => k(a) - k(b) || b.score - a.score);
}

/** Atende todos os requisitos obrigatórios hoje. */
export function apto(a: Avaliacao): boolean {
  return a.qualificacao.faltantesObrigatorios.length === 0;
}

/** Só serve com sugestão: realocável, ou falta obrigatório que o treinamento interno cobre. */
export function dependeDeSugestao(a: Avaliacao): boolean {
  if (a.compatibilidade === "Realocável") return true;
  return !apto(a) && !a.qualificacaoPotencial.precisaDeCurso;
}
