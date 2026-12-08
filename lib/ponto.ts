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
  /** Além do turno, já descontada a tolerância; 0 dentro dela. */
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
    horaExtraMin: alemDoTurno > TOLERANCIA_MIN ? alemDoTurno : 0,
    atrasoMin: atraso > TOLERANCIA_MIN ? atraso : 0,
  };
}

export type RegraAgente = "SAIDA_NAO_BATIDA" | "CAFE_DEPOIS_DO_PONTO" | "SEM_PONTO" | "HORA_EXTRA" | "ATRASO";

export const REGRAS: Record<RegraAgente, { titulo: string; quando: string; avisa: string }> = {
  SAIDA_NAO_BATIDA: {
    titulo: "Esqueceu a saída",
    quando: `Bateu a entrada e, ${PRAZO_SAIDA_MIN} min depois do fim do turno, ainda não bateu a saída.`,
    avisa: "Colaborador, com cópia para o gestor",
  },
  CAFE_DEPOIS_DO_PONTO: {
    titulo: "Café depois do ponto",
    quando: `Passou no refeitório até ${JANELA_CAFE_MIN} min depois de bater a entrada. O certo é tomar café antes e bater o ponto depois.`,
    avisa: "Colaborador, com cópia para o gestor",
  },
  SEM_PONTO: {
    titulo: "Entrou sem bater ponto",
    quando: "O crachá passou na catraca, mas não há nenhum ponto no dia.",
    avisa: "Colaborador, com cópia para o RH",
  },
  HORA_EXTRA: {
    titulo: "Hora extra para aprovar",
    quando: `A jornada passou do turno em mais de ${TOLERANCIA_MIN} min.`,
    avisa: "Gestor",
  },
  ATRASO: {
    titulo: "Atraso",
    quando: `Bateu a entrada mais de ${TOLERANCIA_MIN} min depois do início do turno.`,
    avisa: "Gestor",
  },
};

export type EmailAgente = {
  regra: RegraAgente;
  matricula: string;
  para: string;
  cc: string[];
  assunto: string;
  corpo: string;
};

/**
 * O agente de ponto: olha o espelho de cada colaborador e escreve os e-mails de aviso.
 * `agora` decide se a saída já deveria ter sido batida.
 */
export function rodarAgente(espelhos: EspelhoDia[], agora: string, emailRh: string): EmailAgente[] {
  const emails: EmailAgente[] = [];
  const agoraMin = emMinutos(agora);

  for (const e of espelhos) {
    const c = e.colaborador;
    const primeiroNome = c.nome.split(" ")[0];
    const dia = e.linhaDoTempo[0]?.horario.slice(0, 10).split("-").reverse().join("/") ?? "";
    const assinatura = "\n\nMensagem automática do agente de ponto. Em caso de dúvida, procure o RH.";

    if (e.entrada && !e.saida && agoraMin > e.previstoFim + PRAZO_SAIDA_MIN) {
      const catracaDepois = e.linhaDoTempo.find(
        (p) => p.local.tipo === "CATRACA" && p.horario > e.entrada!.horario,
      );
      emails.push({
        regra: "SAIDA_NAO_BATIDA",
        matricula: c.matricula,
        para: c.email,
        cc: [c.emailGestor],
        assunto: `Ponto de ${dia}: falta a saída`,
        corpo:
          `Olá, ${primeiroNome}. Você bateu a entrada às ${hora(e.entrada.horario)} (${e.entrada.local.nome}), mas não há saída registrada.` +
          (catracaDepois
            ? ` O crachá passou na ${catracaDepois.local.nome} às ${hora(catracaDepois.horario)}.`
            : "") +
          ` Peça ao seu gestor o ajuste do ponto.` +
          assinatura,
      });
    }

    if (e.entrada) {
      const entradaMin = emMinutos(e.entrada.horario);
      const cafe = e.linhaDoTempo.find((p) => {
        if (p.local.tipo !== "REFEITORIO") return false;
        const depois = emMinutos(p.horario) - entradaMin;
        return depois > 0 && depois <= JANELA_CAFE_MIN;
      });
      if (cafe) {
        emails.push({
          regra: "CAFE_DEPOIS_DO_PONTO",
          matricula: c.matricula,
          para: c.email,
          cc: [c.emailGestor],
          assunto: `Ponto de ${dia}: café depois da entrada`,
          corpo:
            `Olá, ${primeiroNome}. Você bateu o ponto às ${hora(e.entrada.horario)} e passou no refeitório às ${hora(cafe.horario)}.` +
            ` O combinado é tomar o café antes e bater o ponto depois, já pronto para começar no posto.` +
            assinatura,
        });
      }
    }

    if (!e.entrada && e.linhaDoTempo.some((p) => p.local.tipo === "CATRACA")) {
      const catraca = e.linhaDoTempo.find((p) => p.local.tipo === "CATRACA")!;
      emails.push({
        regra: "SEM_PONTO",
        matricula: c.matricula,
        para: c.email,
        cc: [emailRh],
        assunto: `Ponto de ${dia}: nenhuma marcação`,
        corpo:
          `Olá, ${primeiroNome}. O seu crachá passou na ${catraca.local.nome} às ${hora(catraca.horario)}, mas não há ponto batido no dia.` +
          ` Procure o RH para registrar a jornada.` +
          assinatura,
      });
    }

    if (e.horaExtraMin > 0 && e.entrada && e.saida) {
      emails.push({
        regra: "HORA_EXTRA",
        matricula: c.matricula,
        para: c.emailGestor,
        cc: [],
        assunto: `Hora extra para aprovar: ${c.nome} (${formatarDuracao(e.horaExtraMin)})`,
        corpo:
          `${c.nome} (${c.setor}, ${c.turno}) bateu ${hora(e.entrada.horario)} a ${hora(e.saida.horario)},` +
          ` ${formatarDuracao(e.horaExtraMin)} além do turno (${paraHorario(e.previstoInicio % 1440)} a ${paraHorario(e.previstoFim % 1440)}).` +
          ` Aprove ou recuse a hora extra no sistema de ponto.` +
          assinatura,
      });
    }

    if (e.atrasoMin > 0 && e.entrada) {
      emails.push({
        regra: "ATRASO",
        matricula: c.matricula,
        para: c.emailGestor,
        cc: [],
        assunto: `Atraso: ${c.nome} (${formatarDuracao(e.atrasoMin)})`,
        corpo:
          `${c.nome} (${c.setor}) bateu a entrada às ${hora(e.entrada.horario)}; o turno começa às ${paraHorario(e.previstoInicio % 1440)}.` +
          assinatura,
      });
    }
  }
  return emails;
}
