import { requisitos } from "@/data/requisitos";
import type { Avaliacao } from "@/lib/avaliacao";

/** 30 → "2a 6m"; 12 → "1a"; 4 → "4m"; 0 → "0m". */
export function formatarMeses(meses: number): string {
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  if (anos === 0) return `${resto}m`;
  return resto === 0 ? `${anos}a` : `${anos}a ${resto}m`;
}

/** 12 → "1 ano"; 24 → "2 anos"; 6 → "6 meses". */
export function formatarDesejado(meses: number): string {
  if (meses > 0 && meses % 12 === 0) return meses === 12 ? "1 ano" : `${meses / 12} anos`;
  return meses === 1 ? "1 mês" : `${meses} meses`;
}

export function textoQualificacao(a: Avaliacao): string {
  const q = a.qualificacao;
  const faltam = [...q.faltantesObrigatorios, ...q.faltantesDesejaveis].map((r) => requisitos[r].nome);
  const base = `${q.atendidos.length}/${q.totalRequisitos} requisitos`;
  return faltam.length === 0 ? `${base} — completo` : `${base} — falta ${faltam.join(", ")}`;
}

export function textoExperiencia(a: Avaliacao): string {
  const e = a.experiencia;
  const desejado = `(desejado: ${formatarDesejado(e.mesesDesejados)})`;
  if (e.mesesRelevantes === 0) return `Sem experiência na área ${desejado}`;
  return `${formatarMeses(e.mesesRelevantes)} em ${e.areaPrincipal} ${desejado}`;
}

/** 650 → "650 m"; 7686 → "7,7 km". */
export function formatarDistancia(m: number): string {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

export function textoParada(a: Avaliacao): string {
  const r = a.transporte.paradaReferencia;
  return r ? `Parada a ${formatarDistancia(r.distanciaM)} · ${r.linha.nome}` : "Nenhuma parada de linha que passe na fábrica";
}

export function textoTransporte(a: Avaliacao): string {
  const { ida, volta } = a.transporte;
  if (!ida) return a.transporte.motivos.join(" · ");
  const trajeto = ida.baldeacao
    ? `${ida.linha.nome} + ${ida.baldeacao.linha.nome} (baldeação, ${ida.baldeacao.esperaMin} min de espera)`
    : ida.linha.nome;
  const partes = [trajeto, `parada a ${formatarDistancia(ida.distanciaM)}`, `chega ${ida.chegada}`, `${ida.folgaMin} min de folga`];
  if (volta && !volta.naPorta) partes.push(`volta ${volta.partida}`);
  return partes.join(" · ");
}

export function textoVoltaNoturna(a: Avaliacao): string | null {
  const v = a.transporte.volta;
  return v?.naPorta ? `🌙 Volta ${v.partida} · desembarque na porta` : null;
}

/** ["1º turno", "2º turno"] → "1º turno e 2º turno". */
export function listarTurnos(turnos: string[]): string {
  if (turnos.length <= 1) return turnos[0] ?? "nenhum turno";
  return `${turnos.slice(0, -1).join(", ")} e ${turnos[turnos.length - 1]}`;
}

export function textoSugestaoTurno(a: Avaliacao): string | null {
  if (a.compatibilidade === "Realocável" && a.turnoSugerido?.transporte.ida) {
    const ida = a.turnoSugerido.transporte.ida;
    return `Oferecer o ${a.turnoSugerido.turno}: chega com a ${ida.linha.nome} às ${ida.chegada} e marcou disponibilidade`;
  }
  if (a.compatibilidade === "Sem disponibilidade") {
    const chega = a.turnos.filter((t) => t.chega).map((t) => t.turno);
    return `Consegue chegar no ${listarTurnos(chega)}, mas não marcou disponibilidade: vale perguntar`;
  }
  return null;
}

/** "2026-12-08" → "08/12". */
export function formatarData(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function textoSugestaoCurso(s: import("@/lib/treinamento").SugestaoCurso): string {
  const nome = requisitos[s.requisito].nome;
  if (s.interno) {
    const t = s.interno;
    return `${nome} → Treinamento interno ${t.nome} · ${t.cargaHoras}h · turma ${formatarData(t.proximaTurma)} · custo zero · ${t.vagasNaTurma} vagas`;
  }
  const tarde = s.internoTarde ? ` (interno só em ${formatarData(s.internoTarde.proximaTurma)}, depois da admissão)` : "";
  if (s.externo) {
    const c = s.externo;
    return `${nome} → Curso externo ${c.nome} · ${c.instituicao} · ${c.cargaHoras}h · ${c.modalidade}${tarde}`;
  }
  return `${nome} → sem curso cadastrado que cubra`;
}
