import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import type { Avaliacao } from "@/lib/avaliacao";
import {
  textoExperiencia,
  textoParada,
  textoQualificacao,
  textoSugestaoCurso,
  textoSugestaoTurno,
  textoTransporte,
  textoVoltaNoturna,
} from "@/lib/texto";
import type { Vaga } from "@/lib/tipos";

export const MODELO_PARECER = "anthropic/claude-haiku-5.5";

export const PROMPT_SISTEMA = `Você é um assistente de recrutamento industrial.
Recebe a vaga, o candidato e os resultados JÁ CALCULADOS de qualificação, experiência, transporte,
proximidade da parada, compatibilidade de turno e sugestões (turno alternativo, treinamento interno).

Escreva um parecer de no máximo 2 frases, em português do Brasil, direto, para o recrutador:
- Diga se vale chamar para entrevista.
- Cite o principal ponto forte e o principal risco (curso faltante ou transporte).
- Se faltar curso obrigatório, diga qual treinamento interno resolve (ou o curso externo, se não houver interno a tempo).
- Se o transporte for apertado ou inviável, explique o motivo concreto (horário/distância).
- Se o candidato for realocável, recomende oferecer o turno alternativo e diga por quê.

Não invente dados. Não mencione idade, gênero, origem ou qualquer característica pessoal.`;

/**
 * Tudo o que a IA pode usar, já calculado e em texto. Sem nome nem dados pessoais:
 * o parecer fala de "o candidato".
 */
export function fatosDoParecer(vaga: Vaga, a: Avaliacao) {
  const turno = turnos[vaga.turnoPrincipal];
  return {
    vaga: `${vaga.cargo} · ${vaga.setor} · ${turno.id} (${turno.entrada}–${turno.saida})`,
    requisitosObrigatorios: vaga.obrigatorios.map((r) => requisitos[r].nome),
    qualificacao: textoQualificacao(a),
    experiencia: textoExperiencia(a),
    paradaMaisProxima: textoParada(a),
    transporteNoTurnoPrincipal: `${a.transporte.situacao}: ${textoTransporte(a)}${
      a.transporte.situacao === "Apertado" ? ` (${a.transporte.motivos.join("; ")})` : ""
    }`,
    voltaNoturna: textoVoltaNoturna(a),
    turnosDisponiveisDoCandidato: a.candidato.turnosDisponiveis,
    compatibilidadeDeTurno: a.compatibilidade,
    sugestaoDeTurno: textoSugestaoTurno(a),
    sugestoesDeCurso: a.sugestoesCurso.map((s) => `${textoSugestaoCurso(s)}${s.obrigatorio ? "" : " (desejável)"}`),
    score: a.score,
    scorePotencial: a.scorePotencial,
  };
}

/** Parecer montado sem IA, com os mesmos dados (fallback). */
export function parecerTemplate(vaga: Vaga, a: Avaliacao): string {
  const turno = vaga.turnoPrincipal;
  const faltaObrig = a.sugestoesCurso.filter((s) => s.obrigatorio);
  const curso = faltaObrig[0];
  const riscoCurso = curso
    ? `Falta ${requisitos[curso.requisito].nome}: ${
        curso.interno
          ? `o treinamento interno ${curso.interno.nome} resolve antes da admissão, sem custo`
          : curso.externo
            ? `sugerir o curso externo ${curso.externo.nome}`
            : "não há curso cadastrado que cubra"
      }.`
    : null;

  switch (a.compatibilidade) {
    case "Compatível": {
      const forte = curso ? `chega bem no ${turno}` : `atende os requisitos e chega no ${turno}`;
      const primeira = `Vale chamar para entrevista: ${forte} (${textoTransporte(a)}).`;
      if (riscoCurso) return `${primeira} ${riscoCurso}`;
      if (a.transporte.situacao === "Apertado")
        return `${primeira} Risco: transporte apertado (${a.transporte.motivos.join("; ")}).`;
      return `${primeira} ${a.experiencia.valor >= 100 ? "Tem a experiência pedida." : `Experiência: ${textoExperiencia(a)}.`}`;
    }
    case "Realocável": {
      const ida = a.turnoSugerido!.transporte.ida!;
      return `Vale chamar oferecendo o ${a.turnoSugerido!.turno}: no ${turno} não chega (${a.transporte.motivos.join("; ")}), mas no ${a.turnoSugerido!.turno} chega com a ${ida.linha.nome} às ${ida.chegada} e marcou disponibilidade. ${riscoCurso ?? `Com isso o score vai de ${a.score} para ${a.scorePotencial}.`}`;
    }
    case "Sem disponibilidade":
      return `Só vale chamar se aceitar o ${turno}: consegue chegar, mas não marcou disponibilidade para esse turno. ${riscoCurso ?? "Confirme a disponibilidade antes da entrevista."}`;
    case "Incompatível":
      return `Não vale chamar para esta vaga agora: não consegue chegar em nenhum turno dela (${a.transporte.motivos.join("; ")}). ${riscoCurso ?? "Mantenha no banco para vagas com outra rota."}`;
  }
}
