export type Pesos = {
  qualificacao: number;
  experiencia: number;
  transporte: number;
  proximidade: number;
};

/** Pesos do Score (somam 1). */
export const pesos: Pesos = {
  qualificacao: 0.35,
  experiencia: 0.2,
  transporte: 0.3,
  proximidade: 0.15,
};

export const PESOS_PADRAO = pesos;

/** Escala qualquer conjunto de valores não negativos para somar 1; se tudo for 0, volta ao padrão. */
export function normalizarPesos(p: Partial<Record<keyof Pesos, number>>): Pesos {
  const bruto = {
    qualificacao: Math.max(0, Number(p.qualificacao) || 0),
    experiencia: Math.max(0, Number(p.experiencia) || 0),
    transporte: Math.max(0, Number(p.transporte) || 0),
    proximidade: Math.max(0, Number(p.proximidade) || 0),
  };
  const total = bruto.qualificacao + bruto.experiencia + bruto.transporte + bruto.proximidade;
  if (total <= 0) return PESOS_PADRAO;
  return {
    qualificacao: bruto.qualificacao / total,
    experiencia: bruto.experiencia / total,
    transporte: bruto.transporte / total,
    proximidade: bruto.proximidade / total,
  };
}
