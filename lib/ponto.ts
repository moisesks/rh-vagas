import { turnos } from "@/data/empresa";
import { paraHorario, paraMinutos } from "@/lib/horario";
import type { TurnoId } from "@/lib/tipos";

export type TipoLeitor = "CATRACA" | "PONTO" | "REFEITORIO";

/** Equipamento onde o crachá passa: catraca de portaria, relógio de ponto ou refeitório. */
export type Leitor = { id: string; nome: string; tipo: TipoLeitor };

export type Colaborador = {
  matricula: string;
  nome: string;
  setor: string;
  turno: TurnoId;
  email: string;
  emailGestor: string;
};

/** Uma passagem do crachá num leitor. Horário local "AAAA-MM-DDTHH:MM". */
export type Passagem = { matricula: string; leitor: string; horario: string };

/** Variação de até 10 minutos no dia não conta como atraso nem hora extra (CLT, art. 58, § 1º). */
export const TOLERANCIA_MIN = 10;
/** Refeitório até 60 min depois do ponto de entrada é o café da manhã, que deveria vir antes do ponto. */
export const JANELA_CAFE_MIN = 60;
/** Quanto o agente espera, depois do fim do turno, para cobrar a saída que não foi batida. */
export const PRAZO_SAIDA_MIN = 30;

/** Minutos desde 1970, tratando o horário como local (sem fuso), para fazer contas. */
export function emMinutos(horario: string): number {
  const [data, hora] = horario.split("T");
  const [a, m, d] = data.split("-").map(Number);
  return Date.UTC(a, m - 1, d) / 60000 + paraMinutos(hora);
}

export function hora(horario: string): string {
  return horario.slice(11, 16);
}

export function formatarDuracao(min: number): string {
  const h = Math.floor(Math.abs(min) / 60);
  const m = Math.abs(min) % 60;
  return h === 0 ? `${m} min` : `${h}h${String(m).padStart(2, "0")}`;
}

export type EspelhoDia = {
  colaborador: Colaborador;
  /** Todas as passagens do crachá no dia, em ordem. */
  linhaDoTempo: (Passagem & { local: Leitor })[];
  entrada: (Passagem & { local: Leitor }) | null;
  saida: (Passagem & { local: Leitor }) | null;
  /** Início e fim previstos do Turno, em minutos (mesma escala de emMinutos). */
  previstoInicio: number;
  previstoFim: number;
  /** Tempo entre a entrada e a saída batidas; null sem as duas. */
  jornadaMin: number | null;
  /** Minutos além do turno, sem tolerância (negativo se saiu antes); 0 sem entrada e saída. */
  alemDoTurnoMin: number;
  /** Minutos entre o início do turno e a entrada, sem tolerância; 0 sem entrada. */
  atrasoBrutoMin: number;
  /** Além do turno, já descontada a tolerância da CLT; 0 dentro dela. */
  horaExtraMin: number;
  atrasoMin: number;
};

/** Monta o espelho de ponto de um colaborador num dia: primeiro ponto é a entrada, o seguinte é a saída. */
export function espelhoDoDia(
  colaborador: Colaborador,
  dia: string,
  passagens: Passagem[],
  leitores: Record<string, Leitor>,
): EspelhoDia {
  const linhaDoTempo = passagens
    .filter((p) => p.matricula === colaborador.matricula && p.horario.startsWith(dia))
    .map((p) => ({ ...p, local: leitores[p.leitor] }))
    .sort((a, b) => a.horario.localeCompare(b.horario));
  const pontos = linhaDoTempo.filter((p) => p.local.tipo === "PONTO");
  const entrada = pontos[0] ?? null;
  const saida = pontos[1] ?? null;

  const turno = turnos[colaborador.turno];
  const inicioDia = emMinutos(`${dia}T00:00`);
  const previstoInicio = inicioDia + paraMinutos(turno.entrada);
  let previstoFim = inicioDia + paraMinutos(turno.saida);
  if (previstoFim <= previstoInicio) previstoFim += 24 * 60;

  const jornadaMin = entrada && saida ? emMinutos(saida.horario) - emMinutos(entrada.horario) : null;
  const alemDoTurno = jornadaMin === null ? 0 : jornadaMin - (previstoFim - previstoInicio);
  const atraso = entrada ? emMinutos(entrada.horario) - previstoInicio : 0;

  return {
    colaborador,
    linhaDoTempo,
    entrada,
    saida,
    previstoInicio,
    previstoFim,
    jornadaMin,
    alemDoTurnoMin: alemDoTurno,
    atrasoBrutoMin: atraso,
    horaExtraMin: alemDoTurno > TOLERANCIA_MIN ? alemDoTurno : 0,
    atrasoMin: atraso > TOLERANCIA_MIN ? atraso : 0,
  };
}

/** O que faz uma automação disparar. */
export type Gatilho = "SAIDA_NAO_BATIDA" | "CAFE_DEPOIS_DO_PONTO" | "SEM_PONTO" | "HORA_EXTRA" | "ATRASO";
/** Ação da automação: para quem vai o e-mail. O primeiro marcado vai no "Para", os outros em cópia. */
export type Destinatario = "colaborador" | "gestor" | "rh";

export type Automacao = {
  id: string;
  nome: string;
  ativa: boolean;
  gatilho: Gatilho;
  /** Minutos do gatilho (prazo, janela ou tolerância); ignorado quando o gatilho não tem parâmetro. */
  minutos: number;
  /** Só colaboradores deste setor; null para todos. */
  setor: string | null;
  destinatarios: Destinatario[];
};

export const DESTINATARIOS: Record<Destinatario, string> = {
  colaborador: "Colaborador",
  gestor: "Gestor do setor",
  rh: "RH",
};

export const GATILHOS: Record<
  Gatilho,
  { titulo: string; quando: (min: number) => string; parametro: string | null; padraoMin: number }
> = {
  SAIDA_NAO_BATIDA: {
    titulo: "Esqueceu a saída",
    quando: (m) => `Bateu a entrada e, ${m} min depois do fim do turno, ainda não bateu a saída.`,
    parametro: "Esperar, depois do fim do turno (min)",
    padraoMin: 30,
  },
  CAFE_DEPOIS_DO_PONTO: {
    titulo: "Café depois do ponto",
    quando: (m) =>
      `Passou no refeitório até ${m} min depois de bater a entrada. O certo é tomar café antes e bater o ponto depois.`,
    parametro: "Janela depois da entrada (min)",
    padraoMin: 60,
  },
  SEM_PONTO: {
    titulo: "Entrou sem bater ponto",
    quando: () => "O crachá passou na catraca, mas não há nenhum ponto no dia.",
    parametro: null,
    padraoMin: 0,
  },
  HORA_EXTRA: {
    titulo: "Hora extra",
    quando: (m) => `A jornada passou do turno em mais de ${m} min.`,
    parametro: "Tolerância (min)",
    padraoMin: TOLERANCIA_MIN,
  },
  ATRASO: {
    titulo: "Atraso",
    quando: (m) => `Bateu a entrada mais de ${m} min depois do início do turno.`,
    parametro: "Tolerância (min)",
    padraoMin: TOLERANCIA_MIN,
  },
};

/** As automações com que o sistema começa; o RH pode mudar tudo na tela de Automações. */
export const AUTOMACOES_PADRAO: Automacao[] = [
  { id: "A1", nome: "Cobrar saída esquecida", ativa: true, gatilho: "SAIDA_NAO_BATIDA", minutos: PRAZO_SAIDA_MIN, setor: null, destinatarios: ["colaborador", "gestor"] },
  { id: "A2", nome: "Café antes do ponto", ativa: true, gatilho: "CAFE_DEPOIS_DO_PONTO", minutos: JANELA_CAFE_MIN, setor: null, destinatarios: ["colaborador", "gestor"] },
  { id: "A3", nome: "Entrada sem ponto", ativa: true, gatilho: "SEM_PONTO", minutos: 0, setor: null, destinatarios: ["colaborador", "rh"] },
  { id: "A4", nome: "Aprovar hora extra", ativa: true, gatilho: "HORA_EXTRA", minutos: TOLERANCIA_MIN, setor: null, destinatarios: ["gestor"] },
  { id: "A5", nome: "Avisar atraso", ativa: true, gatilho: "ATRASO", minutos: TOLERANCIA_MIN, setor: null, destinatarios: ["gestor"] },
];

export type EmailAgente = {
  automacao: string;
  gatilho: Gatilho;
  matricula: string;
  para: string;
  cc: string[];
  assunto: string;
  corpo: string;
  /** Minutos que entram no rótulo (hora extra, atraso); 0 quando não se aplica. */
  minutos: number;
};

type Ocorrencia = { assunto: string; paraColaborador: string; paraGestao: string; minutos: number };

/** Confere um gatilho no espelho de um colaborador; null se não disparou. */
function verificar(g: Gatilho, min: number, e: EspelhoDia, agoraMin: number): Ocorrencia | null {
  const c = e.colaborador;
  const dia = e.linhaDoTempo[0]?.horario.slice(0, 10).split("-").reverse().join("/") ?? "";
  const turno = `${paraHorario(e.previstoInicio % 1440)} a ${paraHorario(e.previstoFim % 1440)}`;
  switch (g) {
    case "SAIDA_NAO_BATIDA": {
      if (!e.entrada || e.saida || agoraMin <= e.previstoFim + min) return null;
      const ent = e.entrada;
      const catraca = e.linhaDoTempo.find((p) => p.local.tipo === "CATRACA" && p.horario > ent.horario);
      const viu = catraca ? ` O crachá passou na ${catraca.local.nome} às ${hora(catraca.horario)}.` : "";
      return {
        assunto: `Ponto de ${dia}: falta a saída`,
        paraColaborador: `Você bateu a entrada às ${hora(ent.horario)} (${ent.local.nome}), mas não há saída registrada.${viu} Peça ao seu gestor o ajuste do ponto.`,
        paraGestao: `${c.nome} bateu a entrada às ${hora(ent.horario)} (${ent.local.nome}), mas não há saída registrada.${viu} Ajuste o ponto.`,
        minutos: 0,
      };
    }
    case "CAFE_DEPOIS_DO_PONTO": {
      if (!e.entrada) return null;
      const entradaMin = emMinutos(e.entrada.horario);
      const cafe = e.linhaDoTempo.find((p) => {
        const depois = emMinutos(p.horario) - entradaMin;
        return p.local.tipo === "REFEITORIO" && depois > 0 && depois <= min;
      });
      if (!cafe) return null;
      return {
        assunto: `Ponto de ${dia}: café depois da entrada`,
        paraColaborador: `Você bateu o ponto às ${hora(e.entrada.horario)} e passou no refeitório às ${hora(cafe.horario)}. O combinado é tomar o café antes e bater o ponto depois, já pronto para começar no posto.`,
        paraGestao: `${c.nome} bateu o ponto às ${hora(e.entrada.horario)} e passou no refeitório às ${hora(cafe.horario)}, depois da entrada.`,
        minutos: 0,
      };
    }
    case "SEM_PONTO": {
      const catraca = e.linhaDoTempo.find((p) => p.local.tipo === "CATRACA");
      if (e.entrada || !catraca) return null;
      return {
        assunto: `Ponto de ${dia}: nenhuma marcação`,
        paraColaborador: `O seu crachá passou na ${catraca.local.nome} às ${hora(catraca.horario)}, mas não há ponto batido no dia. Procure o RH para registrar a jornada.`,
        paraGestao: `O crachá de ${c.nome} passou na ${catraca.local.nome} às ${hora(catraca.horario)}, mas não há ponto batido no dia.`,
        minutos: 0,
      };
    }
    case "HORA_EXTRA": {
      if (!e.entrada || !e.saida || e.alemDoTurnoMin <= min) return null;
      const extra = formatarDuracao(e.alemDoTurnoMin);
      return {
        assunto: `Hora extra para aprovar: ${c.nome} (${extra})`,
        paraColaborador: `Você bateu ${hora(e.entrada.horario)} a ${hora(e.saida.horario)}, ${extra} além do turno (${turno}). A hora extra vai para aprovação do seu gestor.`,
        paraGestao: `${c.nome} (${c.setor}, ${c.turno}) bateu ${hora(e.entrada.horario)} a ${hora(e.saida.horario)}, ${extra} além do turno (${turno}). Aprove ou recuse a hora extra no sistema de ponto.`,
        minutos: e.alemDoTurnoMin,
      };
    }
    case "ATRASO": {
      if (!e.entrada || e.atrasoBrutoMin <= min) return null;
      const atraso = formatarDuracao(e.atrasoBrutoMin);
      return {
        assunto: `Atraso: ${c.nome} (${atraso})`,
        paraColaborador: `Você bateu a entrada às ${hora(e.entrada.horario)}; o turno começa às ${paraHorario(e.previstoInicio % 1440)}.`,
        paraGestao: `${c.nome} (${c.setor}) bateu a entrada às ${hora(e.entrada.horario)}; o turno começa às ${paraHorario(e.previstoInicio % 1440)}.`,
        minutos: e.atrasoBrutoMin,
      };
    }
  }
}

const ASSINATURA = "\n\nMensagem automática do agente de ponto. Em caso de dúvida, procure o RH.";

/**
 * O agente de ponto: para cada colaborador, roda as automações ativas na ordem e escreve os e-mails.
 * `agora` decide se a saída já deveria ter sido batida.
 */
export function rodarAutomacoes(
  automacoes: Automacao[],
  espelhos: EspelhoDia[],
  agora: string,
  emailRh: string,
): EmailAgente[] {
  const emails: EmailAgente[] = [];
  const agoraMin = emMinutos(agora);
  const ativas = automacoes.filter((a) => a.ativa && a.destinatarios.length > 0);
  for (const e of espelhos) {
    const c = e.colaborador;
    for (const a of ativas) {
      if (a.setor && a.setor !== c.setor) continue;
      const o = verificar(a.gatilho, a.minutos, e, agoraMin);
      if (!o) continue;
      const enderecos = { colaborador: c.email, gestor: c.emailGestor, rh: emailRh };
      const [para, ...cc] = a.destinatarios.map((d) => enderecos[d]);
      const texto = a.destinatarios[0] === "colaborador" ? `Olá, ${c.nome.split(" ")[0]}. ${o.paraColaborador}` : o.paraGestao;
      emails.push({
        automacao: a.nome,
        gatilho: a.gatilho,
        matricula: c.matricula,
        para,
        cc,
        assunto: o.assunto,
        corpo: texto + ASSINATURA,
        minutos: o.minutos,
      });
    }
  }
  return emails;
}

/** Lê as automações salvas; texto ausente ou inválido volta para as padrão. */
export function lerAutomacoes(texto: string | null): Automacao[] {
  if (!texto) return AUTOMACOES_PADRAO;
  try {
    const lista = JSON.parse(texto) as Automacao[];
    const valida = (a: Automacao) =>
      typeof a.id === "string" && typeof a.nome === "string" && a.gatilho in GATILHOS &&
      Number.isFinite(a.minutos) && Array.isArray(a.destinatarios) &&
      a.destinatarios.every((d) => d in DESTINATARIOS);
    return Array.isArray(lista) && lista.every(valida) ? lista : AUTOMACOES_PADRAO;
  } catch {
    return AUTOMACOES_PADRAO;
  }
}

/** Ponto incompleto: bateu só a entrada, ou passou na catraca sem bater ponto. */
export const pontoIncompleto = (e: EspelhoDia) =>
  !e.saida && (e.entrada !== null || e.linhaDoTempo.some((p) => p.local.tipo === "CATRACA"));

export type ResumoSetor = {
  setor: string;
  colaboradores: number;
  horaExtraMin: number;
  atrasoMin: number;
  incompletos: number;
};

/** Totais do dia por setor, em ordem alfabética. */
export function resumoPorSetor(espelhos: EspelhoDia[]): ResumoSetor[] {
  const m = new Map<string, ResumoSetor>();
  for (const e of espelhos) {
    const setor = e.colaborador.setor;
    const r = m.get(setor) ?? { setor, colaboradores: 0, horaExtraMin: 0, atrasoMin: 0, incompletos: 0 };
    r.colaboradores += 1;
    r.horaExtraMin += e.horaExtraMin;
    r.atrasoMin += e.atrasoMin;
    if (pontoIncompleto(e)) r.incompletos += 1;
    m.set(setor, r);
  }
  return [...m.values()].sort((a, b) => a.setor.localeCompare(b.setor));
}
