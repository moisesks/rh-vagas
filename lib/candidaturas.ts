/** Candidaturas registradas pelo recrutador. Só guarda o que difere dos dados de exemplo. */
export type Substituicoes = Record<string, string[]>;

/** Candidaturas de um candidato: a lista salva, se houver, senão a dos dados de exemplo. */
export function candidaturasEfetivas(base: string[], substituicoes: Substituicoes, candidatoId: string): string[] {
  return substituicoes[candidatoId] ?? base;
}

/** Liga ou desliga a Candidatura numa Vaga e devolve as novas substituições (sem mudar as de entrada). */
export function alternarCandidatura(
  base: string[],
  substituicoes: Substituicoes,
  candidatoId: string,
  vagaId: string,
): Substituicoes {
  const atual = candidaturasEfetivas(base, substituicoes, candidatoId);
  const nova = atual.includes(vagaId) ? atual.filter((v) => v !== vagaId) : [...atual, vagaId];
  const igualAoBase = nova.length === base.length && nova.every((v) => base.includes(v));
  const resultado = { ...substituicoes };
  delete resultado[candidatoId];
  return igualAoBase ? resultado : { ...resultado, [candidatoId]: nova };
}

export function lerSubstituicoes(texto: string | null): Substituicoes {
  if (!texto) return {};
  try {
    const dados = JSON.parse(texto);
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) return {};
    return Object.fromEntries(
      Object.entries(dados).filter(([, v]) => Array.isArray(v) && v.every((x) => typeof x === "string")),
    ) as Substituicoes;
  } catch {
    return {};
  }
}
