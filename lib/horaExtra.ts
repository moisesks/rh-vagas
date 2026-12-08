/** Decisão do gestor sobre a hora extra de um colaborador num dia. */
export type DecisaoHoraExtra = {
  decisao: "APROVADA" | "RECUSADA";
  /** Rótulo do perfil que decidiu. */
  por: string;
  /** Data e hora ISO da decisão. */
  em: string;
};

export type Decisoes = Record<string, DecisaoHoraExtra>;

export const chaveHoraExtra = (matricula: string, dia: string) => `${matricula}@${dia}`;

/** Lê as decisões salvas; ignora o que não tiver o formato certo. */
export function lerDecisoes(texto: string | null): Decisoes {
  if (!texto) return {};
  try {
    const bruto = JSON.parse(texto) as Record<string, Partial<DecisaoHoraExtra>>;
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return {};
    const ok: Decisoes = {};
    for (const [k, v] of Object.entries(bruto)) {
      if ((v?.decisao === "APROVADA" || v?.decisao === "RECUSADA") && typeof v.por === "string" && typeof v.em === "string") {
        ok[k] = { decisao: v.decisao, por: v.por, em: v.em };
      }
    }
    return ok;
  } catch {
    return {};
  }
}

/** Grava (ou, com null, desfaz) a decisão de uma hora extra, sem mexer nas outras. */
export function decidir(decisoes: Decisoes, chave: string, decisao: DecisaoHoraExtra | null): Decisoes {
  const nova = { ...decisoes };
  if (decisao) nova[chave] = decisao;
  else delete nova[chave];
  return nova;
}

export type ResumoHoraExtra = { aprovadaMin: number; recusadaMin: number; pendenteMin: number; pendentes: number };

/** Soma os minutos de hora extra do dia por situação. */
export function resumirHorasExtras(
  itens: { matricula: string; horaExtraMin: number }[],
  dia: string,
  decisoes: Decisoes,
): ResumoHoraExtra {
  const r: ResumoHoraExtra = { aprovadaMin: 0, recusadaMin: 0, pendenteMin: 0, pendentes: 0 };
  for (const i of itens) {
    if (i.horaExtraMin <= 0) continue;
    const d = decisoes[chaveHoraExtra(i.matricula, dia)]?.decisao;
    if (d === "APROVADA") r.aprovadaMin += i.horaExtraMin;
    else if (d === "RECUSADA") r.recusadaMin += i.horaExtraMin;
    else {
      r.pendenteMin += i.horaExtraMin;
      r.pendentes += 1;
    }
  }
  return r;
}
