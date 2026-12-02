"use client";

import { useCallback, useMemo } from "react";
import { alternarCandidatura, candidaturasEfetivas, lerSubstituicoes } from "@/lib/candidaturas";
import type { Candidato } from "@/lib/tipos";
import { salvarTexto, useTextoSalvo } from "./armazenamento";

const CHAVE = "vqc:candidaturas";

/** Candidaturas registradas na tela, salvas só neste navegador (não há banco de dados). */
export function useCandidaturas() {
  const texto = useTextoSalvo(CHAVE);
  const substituicoes = useMemo(() => lerSubstituicoes(texto), [texto]);
  const de = useCallback(
    (c: Candidato) => candidaturasEfetivas(c.candidaturas, substituicoes, c.id),
    [substituicoes],
  );
  const alternar = useCallback(
    (c: Candidato, vagaId: string) =>
      salvarTexto(CHAVE, JSON.stringify(alternarCandidatura(c.candidaturas, substituicoes, c.id, vagaId))),
    [substituicoes],
  );
  const restaurar = useCallback(() => salvarTexto(CHAVE, null), []);
  return { de, alternar, restaurar, alterado: Object.keys(substituicoes).length > 0 };
}
