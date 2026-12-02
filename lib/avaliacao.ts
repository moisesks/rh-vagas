import { pesos, type Pesos } from "@/config/pesos";
import { candidatos as candidatosPadrao } from "@/data/candidatos";
import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import { sugerirCursos, type SugestaoCurso } from "@/lib/treinamento";
import { avaliarTransporte, PONTOS_TRANSPORTE, pontosProximidade, type OpcoesTransporte, type Transporte } from "@/lib/transporte";
import type { Candidato, Escolaridade, RequisitoId, TurnoId, Vaga } from "@/lib/tipos";

const NIVEIS: Escolaridade[] = ["Fundamental", "Médio", "Técnico", "Superior"];

export type Qualificacao = {
  /** 0–100: obrigatório vale 2, desejável vale 1. */
  valor: number;
  atendidos: RequisitoId[];
  faltantesObrigatorios: RequisitoId[];
  faltantesDesejaveis: RequisitoId[];
  totalRequisitos: number;
  precisaDeCurso: boolean;
};

export type ExperienciaAvaliada = {
  /** 0–100. */
  valor: number;
  mesesRelevantes: number;
  mesesDesejados: number;
  /** Área com mais meses entre as relevantes (para o texto da tela). */
  areaPrincipal: string | null;
};

export type Contribuicoes = {
  qualificacao: number;
  experiencia: number;
  transporte: number;
  proximidade: number;
};

/** Notas 0–100 de cada critério, antes de aplicar os pesos. */
export type Componentes = Record<keyof Pesos, number>;

export type Compatibilidade = "Compatível" | "Realocável" | "Sem disponibilidade" | "Incompatível";

export type TurnoAvaliado = {
  turno: TurnoId;
  principal: boolean;
  disponivel: boolean;
  transporte: Transporte;
  /** Viável ou Apertado. */
  chega: boolean;
};

export type Avaliacao = {
  candidato: Candidato;
  qualificacao: Qualificacao;
  experiencia: ExperienciaAvaliada;
  /** Transporte no Turno principal da vaga. */
  transporte: Transporte;
  /** Marcou disponibilidade para o Turno principal. */
  disponivelNoTurnoPrincipal: boolean;
  /** 0–100 pela distância até a parada de referência. */
  proximidade: number;
  contribuicoes: Contribuicoes;
  /** Notas sem peso: permitem recalcular o Score com outros pesos. */
  componentes: { atual: Componentes; potencial: Componentes };
  /** 0–100, arredondado. */
  score: number;
  /** Turno principal e alternativos da vaga, nessa ordem. */
  turnos: TurnoAvaliado[];
  compatibilidade: Compatibilidade;
  /** Turno alternativo sugerido quando Realocável. */
  turnoSugerido: TurnoAvaliado | null;
  /** Treinamento interno ou curso externo para cada requisito faltante. */
  sugestoesCurso: SugestaoCurso[];
  /** Qualificação contando os requisitos cobertos por treinamento interno. */
  qualificacaoPotencial: Qualificacao;
  /** Score aplicando as sugestões (turno alternativo e treinamentos internos). */
  scorePotencial: number;
};

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function atende(candidato: Candidato, requisito: RequisitoId, extras: RequisitoId[] = []): boolean {
  if (extras.includes(requisito)) return true;
  const minimo = requisitos[requisito].escolaridadeMinima;
  if (minimo) return NIVEIS.indexOf(candidato.escolaridade) >= NIVEIS.indexOf(minimo);
  return candidato.cursos.includes(requisito);
}

/** `extras`: requisitos que passam a contar como atendidos (ex.: cobertos por treinamento interno). */
export function avaliarQualificacao(vaga: Vaga, candidato: Candidato, extras: RequisitoId[] = []): Qualificacao {
  const faltantesObrigatorios = vaga.obrigatorios.filter((r) => !atende(candidato, r, extras));
  const faltantesDesejaveis = vaga.desejaveis.filter((r) => !atende(candidato, r, extras));
  const atendidos = [...vaga.obrigatorios, ...vaga.desejaveis].filter((r) => atende(candidato, r, extras));
  const possiveis = vaga.obrigatorios.length * 2 + vaga.desejaveis.length;
  const pontos =
    (vaga.obrigatorios.length - faltantesObrigatorios.length) * 2 +
    (vaga.desejaveis.length - faltantesDesejaveis.length);
  return {
    valor: possiveis === 0 ? 100 : (pontos / possiveis) * 100,
    atendidos,
    faltantesObrigatorios,
    faltantesDesejaveis,
    totalRequisitos: vaga.obrigatorios.length + vaga.desejaveis.length,
    precisaDeCurso: faltantesObrigatorios.length > 0,
  };
}

export function avaliarExperiencia(vaga: Vaga, candidato: Candidato): ExperienciaAvaliada {
  const areas = vaga.areasExperiencia.map(normalizar);
  const porArea = new Map<string, number>();
  for (const e of candidato.experiencias) {
    if (areas.includes(normalizar(e.area))) porArea.set(e.area, (porArea.get(e.area) ?? 0) + e.meses);
  }
  const mesesRelevantes = [...porArea.values()].reduce((a, b) => a + b, 0);
  const areaPrincipal = [...porArea.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const desejados = vaga.experienciaDesejadaMeses;
  return {
    valor: desejados <= 0 ? 100 : Math.min(mesesRelevantes / desejados, 1) * 100,
    mesesRelevantes,
    mesesDesejados: desejados,
    areaPrincipal,
  };
}

function componentesDe(
  qualificacao: Qualificacao,
  experiencia: ExperienciaAvaliada,
  turno: TurnoAvaliado,
): { componentes: Componentes; proximidade: number } {
  const proximidade = pontosProximidade(turno.transporte.paradaReferencia?.distanciaM ?? null);
  // Sem disponibilidade no turno, transporte e proximidade não contam.
  const conta = turno.disponivel ? 1 : 0;
  return {
    proximidade,
    componentes: {
      qualificacao: qualificacao.valor,
      experiencia: experiencia.valor,
      transporte: PONTOS_TRANSPORTE[turno.transporte.situacao] * conta,
      proximidade: proximidade * conta,
    },
  };
}

function pontuar(componentes: Componentes, p: Pesos): { contribuicoes: Contribuicoes; score: number } {
  const contribuicoes = {
    qualificacao: componentes.qualificacao * p.qualificacao,
    experiencia: componentes.experiencia * p.experiencia,
    transporte: componentes.transporte * p.transporte,
    proximidade: componentes.proximidade * p.proximidade,
  };
  const score = Math.round(
    contribuicoes.qualificacao + contribuicoes.experiencia + contribuicoes.transporte + contribuicoes.proximidade,
  );
  return { contribuicoes, score };
}

/** Recalcula Score, Score potencial e contribuições com outros pesos (sem refazer o transporte). */
export function aplicarPesos(a: Avaliacao, p: Pesos): Avaliacao {
  const atual = pontuar(a.componentes.atual, p);
  const potencial = pontuar(a.componentes.potencial, p);
  return {
    ...a,
    contribuicoes: atual.contribuicoes,
    score: atual.score,
    scorePotencial: Math.max(atual.score, potencial.score),
  };
}

/** Inviáveis de transporte no fim, depois maior Score. */
export function ordenarRanking(lista: Avaliacao[]): Avaliacao[] {
  return [...lista].sort(
    (a, b) =>
      Number(a.transporte.situacao === "Inviável") - Number(b.transporte.situacao === "Inviável") ||
      b.score - a.score ||
      a.candidato.nome.localeCompare(b.candidato.nome),
  );
}

function compatibilidade(turnosAvaliados: TurnoAvaliado[]): { valor: Compatibilidade; sugerido: TurnoAvaliado | null } {
  const [principal, ...alternativos] = turnosAvaliados;
  if (principal.disponivel && principal.chega) return { valor: "Compatível", sugerido: null };
  const realocaveis = alternativos
    .filter((t) => t.disponivel && t.chega)
    .sort((a, b) => PONTOS_TRANSPORTE[b.transporte.situacao] - PONTOS_TRANSPORTE[a.transporte.situacao]);
  if (realocaveis.length) return { valor: "Realocável", sugerido: realocaveis[0] };
  if (turnosAvaliados.some((t) => t.chega)) return { valor: "Sem disponibilidade", sugerido: null };
  return { valor: "Incompatível", sugerido: null };
}

export function avaliarCandidato(vaga: Vaga, candidato: Candidato, opcoes: OpcoesTransporte = {}): Avaliacao {
  const qualificacao = avaliarQualificacao(vaga, candidato);
  const experiencia = avaliarExperiencia(vaga, candidato);
  const turnosAvaliados: TurnoAvaliado[] = [vaga.turnoPrincipal, ...vaga.turnosAlternativos].map((id, i) => {
    const transporte = avaliarTransporte(candidato, turnos[id], undefined, opcoes);
    return {
      turno: id,
      principal: i === 0,
      disponivel: candidato.turnosDisponiveis.includes(id),
      transporte,
      chega: transporte.situacao !== "Inviável",
    };
  });
  const principal = turnosAvaliados[0];
  const atual = componentesDe(qualificacao, experiencia, principal);
  const { contribuicoes, score } = pontuar(atual.componentes, pesos);
  const compat = compatibilidade(turnosAvaliados);
  const sugestoesCurso = sugerirCursos(vaga, [
    ...qualificacao.faltantesObrigatorios.map((requisito) => ({ requisito, obrigatorio: true })),
    ...qualificacao.faltantesDesejaveis.map((requisito) => ({ requisito, obrigatorio: false })),
  ]);
  const cobertosPorInterno = sugestoesCurso.filter((s) => s.interno).map((s) => s.requisito);
  const qualificacaoPotencial = avaliarQualificacao(vaga, candidato, cobertosPorInterno);
  const potencial = componentesDe(qualificacaoPotencial, experiencia, compat.sugerido ?? principal);
  const scorePotencial = pontuar(potencial.componentes, pesos).score;
  return {
    candidato,
    qualificacao,
    experiencia,
    transporte: principal.transporte,
    disponivelNoTurnoPrincipal: principal.disponivel,
    proximidade: atual.proximidade,
    contribuicoes,
    componentes: { atual: atual.componentes, potencial: potencial.componentes },
    score,
    turnos: turnosAvaliados,
    compatibilidade: compat.valor,
    turnoSugerido: compat.sugerido,
    sugestoesCurso,
    qualificacaoPotencial,
    scorePotencial: Math.max(score, scorePotencial),
  };
}

/** Ranking de todos os candidatos do banco: Inviáveis de transporte no fim, depois maior Score. */
export function avaliarVaga(
  vaga: Vaga,
  candidatos: Candidato[] = candidatosPadrao,
  opcoes: OpcoesTransporte = {},
): Avaliacao[] {
  return ordenarRanking(candidatos.map((c) => avaliarCandidato(vaga, c, opcoes)));
}
