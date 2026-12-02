import { turnos } from "@/data/empresa";
import { vagas } from "@/data/vagas";
import type { Vaga } from "@/lib/tipos";
import { avaliarCandidato, type Avaliacao } from "@/lib/avaliacao";
import {
  avaliarTransporte,
  ESPERA_VOLTA_CONFORTAVEL_MIN,
  FOLGA_VIAVEL_MIN,
  IDA_VIAVEL_MAX_MIN,
  type Transporte,
} from "@/lib/transporte";
import type { Candidato, TurnoId } from "@/lib/tipos";

export type Sinal = "ok" | "atencao" | "nao";

export type LinhaMatriz = {
  turno: TurnoId;
  disponivel: boolean;
  ida: Sinal;
  volta: Sinal;
  transporte: Transporte;
};

/** Para cada turno da empresa: consegue ir e voltar? */
export function matrizTurnos(candidato: Candidato): LinhaMatriz[] {
  return Object.values(turnos).map((turno) => {
    const t = avaliarTransporte(candidato, turno);
    const ida: Sinal = !t.ida
      ? "nao"
      : t.ida.folgaMin >= FOLGA_VIAVEL_MIN && t.ida.tempoIdaMin <= IDA_VIAVEL_MAX_MIN
        ? "ok"
        : "atencao";
    const volta: Sinal = !t.volta ? "nao" : t.volta.esperaMin > ESPERA_VOLTA_CONFORTAVEL_MIN ? "atencao" : "ok";
    return { turno: turno.id, disponivel: candidato.turnosDisponiveis.includes(turno.id), ida, volta, transporte: t };
  });
}

export type VagaDoCandidato = { vaga: Vaga; avaliacao: Avaliacao };

/** Vagas abertas ordenadas pelo Score do candidato (ranking reverso). */
export function vagasDoCandidato(candidato: Candidato): VagaDoCandidato[] {
  return vagas
    .filter((v) => v.status === "ABERTA")
    .map((vaga) => ({ vaga, avaliacao: avaliarCandidato(vaga, candidato) }))
    .sort(
      (a, b) =>
        b.avaliacao.score - a.avaliacao.score || b.avaliacao.scorePotencial - a.avaliacao.scorePotencial,
    );
}
