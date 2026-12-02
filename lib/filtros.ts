import type { Compatibilidade } from "@/lib/avaliacao";
import type { Escolaridade, TurnoId } from "@/lib/tipos";

export type Filtros = {
  /** Vazio = qualquer escolaridade. */
  escolaridades: Escolaridade[];
  /** Distância máxima a pé até a parada; null = sem limite. */
  distanciaMaxM: number | null;
  /** Disponível em pelo menos um destes turnos; vazio = qualquer. */
  turnos: TurnoId[];
  /** Só quem chega e serve para esta vaga (Compatível ou Realocável); null = qualquer. */
  vagaId: string | null;
  /** Só quem tem Candidatura (na vaga escolhida, ou em qualquer uma). */
  soComCandidatura: boolean;
  /** Dentro de uma vaga: só transporte Viável ou Apertado no turno principal. */
  soViaveis: boolean;
  /** Dentro de uma vaga: só quem atende todos os requisitos obrigatórios. */
  soAptos: boolean;
  /** Dentro de uma vaga: mostrar quem só serve com sugestão (turno alternativo ou treinamento interno). */
  incluirComSugestao: boolean;
};

export const FILTROS_VAZIOS: Filtros = {
  escolaridades: [],
  distanciaMaxM: null,
  turnos: [],
  vagaId: null,
  soComCandidatura: false,
  soViaveis: false,
  soAptos: false,
  incluirComSugestao: true,
};

export type ItemFiltravel = {
  escolaridade: Escolaridade;
  distanciaParadaM: number | null;
  turnosDisponiveis: TurnoId[];
  candidaturas: string[];
  compatibilidadePorVaga: Record<string, Compatibilidade>;
  /** Só no contexto de uma vaga. */
  chegaNoTurnoPrincipal?: boolean;
  apto?: boolean;
  dependeDeSugestao?: boolean;
};

const SERVE: Compatibilidade[] = ["Compatível", "Realocável"];

export function passaNoFiltro(item: ItemFiltravel, f: Filtros): boolean {
  if (f.escolaridades.length && !f.escolaridades.includes(item.escolaridade)) return false;
  if (f.distanciaMaxM !== null && (item.distanciaParadaM === null || item.distanciaParadaM > f.distanciaMaxM))
    return false;
  if (f.turnos.length && !f.turnos.some((t) => item.turnosDisponiveis.includes(t))) return false;
  if (f.vagaId && !SERVE.includes(item.compatibilidadePorVaga[f.vagaId])) return false;
  if (f.soComCandidatura) {
    const ok = f.vagaId ? item.candidaturas.includes(f.vagaId) : item.candidaturas.length > 0;
    if (!ok) return false;
  }
  if (f.soViaveis && item.chegaNoTurnoPrincipal === false) return false;
  if (f.soAptos && item.apto === false) return false;
  if (!f.incluirComSugestao && item.dependeDeSugestao === true) return false;
  return true;
}

export function filtrar<T>(itens: T[], f: Filtros, comoFiltravel: (t: T) => ItemFiltravel): T[] {
  return itens.filter((t) => passaNoFiltro(comoFiltravel(t), f));
}
