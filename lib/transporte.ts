import { linhas as linhasPadrao, PARADA_FABRICA } from "@/data/linhas";
import { paraHorario, paraMinutos } from "@/lib/horario";
import type { DiaServico, HorariosDoDia, Linha, Parada, Turno } from "@/lib/tipos";

export const FATOR_RUA = 1.3;
export const VELOCIDADE_A_PE_M_POR_MIN = 80;
export const MAX_CAMINHADA_M = 800;
export const MAX_DESVIO_NOTURNO_M = 1500;
export const FOLGA_MINIMA_MIN = 10;
export const FOLGA_VIAVEL_MIN = 15;
export const MAX_ESPERA_VOLTA_MIN = 45;
export const ESPERA_VOLTA_CONFORTAVEL_MIN = 30;
export const IDA_VIAVEL_MAX_MIN = 75;
export const IDA_APERTADA_MAX_MIN = 100;
/** Turno cuja volta é noturna (desembarque na porta). */
export const TURNO_VOLTA_NOTURNA = "2º turno";


export type OpcoesTransporte = {
  /** Tipo de dia dos horários (padrão: dia útil). */
  dia?: DiaServico;
};

/** Partidas da linha no dia. Dia útil usa os horários principais; fim de semana sem cadastro = não opera. */
export function horariosDoDia(linha: Linha, dia: DiaServico = "util"): HorariosDoDia {
  if (dia === "util") return { ida: linha.partidasIda, volta: linha.partidasVolta };
  return linha.horariosFimDeSemana?.[dia] ?? { ida: [], volta: [] };
}

export type Situacao = "Viável" | "Apertado" | "Inviável";

export const PONTOS_TRANSPORTE: Record<Situacao, number> = { Viável: 100, Apertado: 60, Inviável: 0 };

export type Local = { lat: number; lng: number };

export type Ida = {
  linha: Linha;
  parada: Parada;
  distanciaM: number;
  caminhadaMin: number;
  /** Horário em que o ônibus passa na parada do candidato. */
  embarque: string;
  chegada: string;
  folgaMin: number;
  /** Caminhada + tempo dentro do ônibus (a folga não conta). */
  tempoIdaMin: number;
};

export type Volta = {
  linha: Linha;
  partida: string;
  esperaMin: number;
  /** Volta noturna: o ônibus desvia e deixa o candidato na porta de casa. */
  naPorta: boolean;
};

export type Transporte = {
  situacao: Situacao;
  ida: Ida | null;
  volta: Volta | null;
  /** Por que não é Viável (vazio quando é). */
  motivos: string[];
  /** Parada usada na ida, ou a mais próxima de uma linha que passa na fábrica. */
  paradaReferencia: { parada: Parada; linha: Linha; distanciaM: number } | null;
};

export function distanciaRetaM(a: Local, b: Local): number {
  const R = 6371000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distância a pé estimada (linha reta × fator de rua). */
export function distanciaAPeM(a: Local, b: Local): number {
  return Math.round(distanciaRetaM(a, b) * FATOR_RUA);
}

function offsetFabrica(linha: Linha): number | null {
  return linha.paradas.find((p) => p.parada.id === PARADA_FABRICA.id)?.offset ?? null;
}

/** Paradas da linha antes da fábrica, com a distância a pé da casa. */
function paradasDeEmbarque(casa: Local, linha: Linha) {
  const fim = offsetFabrica(linha);
  if (fim === null) return [];
  return linha.paradas
    .filter((p) => p.parada.id !== PARADA_FABRICA.id && p.offset < fim)
    .map((p) => ({ ...p, distanciaM: distanciaAPeM(casa, p.parada) }));
}

function melhorIda(casa: Local, turno: Turno, linhas: Linha[], dia: DiaServico): Ida | null {
  const limite = paraMinutos(turno.entrada) - FOLGA_MINIMA_MIN;
  const opcoes: Ida[] = [];
  for (const linha of linhas) {
    const fim = offsetFabrica(linha);
    if (fim === null) continue;
    for (const p of paradasDeEmbarque(casa, linha)) {
      if (p.distanciaM > MAX_CAMINHADA_M) continue;
      const chegadas = horariosDoDia(linha, dia).ida.map((h) => paraMinutos(h) + fim).filter((c) => c <= limite);
      if (chegadas.length === 0) continue;
      const chegada = Math.max(...chegadas); // o último ônibus que ainda chega a tempo
      const caminhadaMin = p.distanciaM / VELOCIDADE_A_PE_M_POR_MIN;
      opcoes.push({
        linha,
        parada: p.parada,
        distanciaM: p.distanciaM,
        caminhadaMin,
        embarque: paraHorario(chegada - fim + p.offset),
        chegada: paraHorario(chegada),
        folgaMin: paraMinutos(turno.entrada) - chegada,
        tempoIdaMin: Math.round(caminhadaMin + (fim - p.offset)),
      });
    }
  }
  return melhorOpcao(opcoes);
}

function melhorOpcao(opcoes: Ida[]): Ida | null {
  const classe = (i: Ida) =>
    i.folgaMin >= FOLGA_VIAVEL_MIN && i.tempoIdaMin <= IDA_VIAVEL_MAX_MIN ? 0 : i.tempoIdaMin <= IDA_APERTADA_MAX_MIN ? 1 : 2;
  return [...opcoes].sort((a, b) => classe(a) - classe(b) || a.tempoIdaMin - b.tempoIdaMin)[0] ?? null;
}

function melhorVolta(casa: Local, turno: Turno, linhas: Linha[], linhaIda: Linha | null, dia: DiaServico): Volta | null {
  const saida = paraMinutos(turno.saida);
  const naPorta = turno.id === TURNO_VOLTA_NOTURNA;
  const alcance = naPorta ? MAX_DESVIO_NOTURNO_M : MAX_CAMINHADA_M;
  const opcoes: Volta[] = [];
  for (const linha of linhas) {
    if (offsetFabrica(linha) === null) continue;
    if (!paradasDeEmbarque(casa, linha).some((p) => p.distanciaM <= alcance)) continue;
    const partidas = horariosDoDia(linha, dia).volta
      .map(paraMinutos)
      .filter((m) => m >= saida && m - saida <= MAX_ESPERA_VOLTA_MIN);
    if (partidas.length === 0) continue;
    const partida = Math.min(...partidas);
    opcoes.push({ linha, partida: paraHorario(partida), esperaMin: partida - saida, naPorta });
  }
  // Prefere a mesma linha da ida; depois, a que sai primeiro.
  opcoes.sort((a, b) => Number(b.linha === linhaIda) - Number(a.linha === linhaIda) || a.esperaMin - b.esperaMin);
  return opcoes[0] ?? null;
}

export function paradaMaisProxima(casa: Local, linhas: Linha[] = linhasPadrao) {
  let melhor: Transporte["paradaReferencia"] = null;
  for (const linha of linhas) {
    for (const p of paradasDeEmbarque(casa, linha)) {
      if (!melhor || p.distanciaM < melhor.distanciaM) melhor = { parada: p.parada, linha, distanciaM: p.distanciaM };
    }
  }
  return melhor;
}

/** Situação de transporte de quem mora em `casa` para trabalhar no `turno`. */
export function avaliarTransporte(
  casa: Local,
  turno: Turno,
  linhas: Linha[] = linhasPadrao,
  { dia = "util" }: OpcoesTransporte = {},
): Transporte {
  const ida = melhorIda(casa, turno, linhas, dia);
  const volta = melhorVolta(casa, turno, linhas, ida?.linha ?? null, dia);
  const paradaReferencia = ida
    ? { parada: ida.parada, linha: ida.linha, distanciaM: ida.distanciaM }
    : paradaMaisProxima(casa, linhas);

  const motivos: string[] = [];
  if (!ida) {
    const temParadaPerto = linhas.some((l) => l.paradas.some((p) => distanciaAPeM(casa, p.parada) <= MAX_CAMINHADA_M));
    const temLinhaDaFabricaPerto = linhas.some((l) =>
      paradasDeEmbarque(casa, l).some((p) => p.distanciaM <= MAX_CAMINHADA_M),
    );
    if (!temParadaPerto) motivos.push(`Sem parada a até ${MAX_CAMINHADA_M} m`);
    else if (!temLinhaDaFabricaPerto) motivos.push("Nenhuma linha perto de casa passa na fábrica");
    else motivos.push(`Nenhum ônibus chega até ${paraHorario(paraMinutos(turno.entrada) - FOLGA_MINIMA_MIN)}`);
  }
  if (!volta && ida) motivos.push(`Sem ônibus de volta até ${MAX_ESPERA_VOLTA_MIN} min após a saída`);
  if (ida && ida.tempoIdaMin > IDA_APERTADA_MAX_MIN) motivos.push(`Ida de ${ida.tempoIdaMin} min`);

  if (motivos.length > 0) return { situacao: "Inviável", ida, volta, motivos, paradaReferencia };

  const apertos: string[] = [];
  if (ida!.folgaMin < FOLGA_VIAVEL_MIN) apertos.push(`Folga de só ${ida!.folgaMin} min`);
  if (ida!.tempoIdaMin > IDA_VIAVEL_MAX_MIN) apertos.push(`Ida de ${ida!.tempoIdaMin} min`);
  if (volta!.esperaMin > ESPERA_VOLTA_CONFORTAVEL_MIN) apertos.push(`Espera de ${volta!.esperaMin} min na volta`);

  return { situacao: apertos.length ? "Apertado" : "Viável", ida, volta, motivos: apertos, paradaReferencia };
}

/** 0–100 pela distância a pé até a parada de referência. */
export function pontosProximidade(distanciaM: number | null): number {
  if (distanciaM === null) return 0;
  if (distanciaM <= 200) return 100;
  if (distanciaM <= 400) return 80;
  if (distanciaM <= 600) return 50;
  if (distanciaM <= 800) return 20;
  return 0;
}
