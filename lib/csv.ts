import type { Avaliacao } from "@/lib/avaliacao";
import type { EspelhoDia } from "@/lib/ponto";
import { listarTurnos, textoExperiencia, textoParada, textoQualificacao, textoTransporte } from "@/lib/texto";
import type { Vaga } from "@/lib/tipos";

const COLUNAS = [
  "Posição",
  "Candidato",
  "Cidade",
  "Bairro",
  "Escolaridade",
  "Candidatura",
  "Compatibilidade",
  "Transporte",
  "Qualificação",
  "Experiência",
  "Parada",
  "Turnos disponíveis",
  "Score",
  "Score potencial",
] as const;

/** Escapa um campo para CSV (aspas, vírgula e quebra de linha). */
export function campoCsv(valor: string | number): string {
  const t = String(valor);
  return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

/** CSV do ranking na ordem recebida. Separador `;` e BOM, para abrir direto no Excel em pt-BR. */
export function rankingParaCsv(
  vaga: Vaga,
  ranking: Avaliacao[],
  temCandidatura: (a: Avaliacao) => boolean = (a) => a.candidato.candidaturas.includes(vaga.id),
): string {
  const linhas = ranking.map((a, i) =>
    [
      i + 1,
      a.candidato.nome,
      a.candidato.cidade,
      a.candidato.bairro,
      a.candidato.escolaridade,
      temCandidatura(a) ? "Sim" : "Não",
      a.compatibilidade,
      `${a.transporte.situacao}: ${textoTransporte(a)}`,
      textoQualificacao(a),
      textoExperiencia(a),
      textoParada(a),
      listarTurnos(a.candidato.turnosDisponiveis),
      a.score,
      a.scorePotencial,
    ]
      .map(campoCsv)
      .join(";"),
  );
  return "﻿" + [COLUNAS.join(";"), ...linhas].join("\r\n");
}

const COLUNAS_PONTO = [
  "Data",
  "Matrícula",
  "Colaborador",
  "Setor",
  "Turno",
  "Entrada",
  "Saída",
  "Jornada (min)",
  "Hora extra (min)",
  "Hora extra",
  "Atraso (min)",
  "Passagens do crachá",
] as const;

/** CSV do espelho de ponto do dia, no mesmo formato do ranking (`;` e BOM, para o Excel em pt-BR). */
export function espelhoParaCsv(
  dia: string,
  espelhos: EspelhoDia[],
  situacaoHoraExtra: (matricula: string) => string,
): string {
  const hhmm = (h: string | undefined) => (h ? h.slice(11, 16) : "");
  const linhas = espelhos.map((e) =>
    [
      dia.split("-").reverse().join("/"),
      e.colaborador.matricula,
      e.colaborador.nome,
      e.colaborador.setor,
      e.colaborador.turno,
      hhmm(e.entrada?.horario),
      hhmm(e.saida?.horario),
      e.jornadaMin ?? "",
      e.horaExtraMin,
      e.horaExtraMin > 0 ? situacaoHoraExtra(e.colaborador.matricula) : "",
      e.atrasoMin,
      e.linhaDoTempo.map((p) => `${hhmm(p.horario)} ${p.local.nome}`).join(" | "),
    ]
      .map(campoCsv)
      .join(";"),
  );
  return "﻿" + [COLUNAS_PONTO.join(";"), ...linhas].join("\r\n");
}
