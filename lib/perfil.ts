/** Perfil simulado: não há login de verdade, serve para mostrar o que cada papel enxerga. */
export type Perfil = { tipo: "recrutador" } | { tipo: "gestor" } | { tipo: "candidato"; candidatoId: string };

export const PERFIL_PADRAO: Perfil = { tipo: "recrutador" };

export type Permissoes = {
  registrarCandidatura: boolean;
  editarPesos: boolean;
  verTodosOsCandidatos: boolean;
  /** Criar, mudar e desligar automações (só o RH). */
  editarAutomacoes: boolean;
  /** Aprovar ou recusar hora extra (só o gestor). */
  aprovarHoraExtra: boolean;
};

export function permissoes(p: Perfil): Permissoes {
  switch (p.tipo) {
    case "recrutador":
      return { registrarCandidatura: true, editarPesos: true, verTodosOsCandidatos: true, editarAutomacoes: true, aprovarHoraExtra: false };
    case "gestor":
      return { registrarCandidatura: false, editarPesos: false, verTodosOsCandidatos: true, editarAutomacoes: false, aprovarHoraExtra: true };
    case "candidato":
      return { registrarCandidatura: false, editarPesos: false, verTodosOsCandidatos: false, editarAutomacoes: false, aprovarHoraExtra: false };
  }
}

export function lerPerfil(texto: string | null, idsValidos: string[]): Perfil {
  if (!texto) return PERFIL_PADRAO;
  try {
    const p = JSON.parse(texto) as Partial<Perfil> & { candidatoId?: string };
    if (p.tipo === "recrutador" || p.tipo === "gestor") return { tipo: p.tipo };
    if (p.tipo === "candidato" && p.candidatoId && idsValidos.includes(p.candidatoId)) {
      return { tipo: "candidato", candidatoId: p.candidatoId };
    }
  } catch {
    /* cai no padrão */
  }
  return PERFIL_PADRAO;
}

/** Rota que o perfil pode abrir; se não pode, para onde mandar. */
export function rotaPermitida(p: Perfil, caminho: string): string | null {
  if (caminho === "/login") return null;
  if (p.tipo !== "candidato") return null;
  const propria = `/candidato/${p.candidatoId}`;
  return caminho === propria ? null : propria;
}

/** Página inicial de cada perfil depois do login (simulado). */
export function rotaInicial(p: Perfil): string {
  return p.tipo === "candidato" ? `/candidato/${p.candidatoId}` : "/painel";
}

export const ROTULO_PERFIL: Record<Perfil["tipo"], string> = {
  recrutador: "Recrutador",
  gestor: "Gestor (aprova hora extra)",
  candidato: "Candidato",
};
