import type { Avaliacao } from "@/lib/avaliacao";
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
