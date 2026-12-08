"use client";

import { useCallback, useMemo } from "react";
import { AUTOMACOES_PADRAO, lerAutomacoes, type Automacao } from "@/lib/ponto";
import { salvarTexto, useTextoSalvo } from "./armazenamento";

const CHAVE = "vqc:automacoes";

/** Automações do agente de ponto, salvas só neste navegador (não há banco de dados). */
export function useAutomacoes() {
  const texto = useTextoSalvo(CHAVE);
  const automacoes = useMemo(() => lerAutomacoes(texto), [texto]);
  const salvar = useCallback((lista: Automacao[]) => salvarTexto(CHAVE, JSON.stringify(lista)), []);
  const restaurar = useCallback(() => salvarTexto(CHAVE, null), []);
  return { automacoes, salvar, restaurar, alterado: automacoes !== AUTOMACOES_PADRAO };
}
