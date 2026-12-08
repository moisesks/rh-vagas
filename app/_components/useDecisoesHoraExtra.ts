"use client";

import { useCallback, useMemo } from "react";
import { decidir, lerDecisoes, type DecisaoHoraExtra } from "@/lib/horaExtra";
import { salvarTexto, useTextoSalvo } from "./armazenamento";

const CHAVE = "vqc:horas-extras";

/** Aprovações e recusas de hora extra, salvas só neste navegador (não há banco de dados). */
export function useDecisoesHoraExtra() {
  const texto = useTextoSalvo(CHAVE);
  const decisoes = useMemo(() => lerDecisoes(texto), [texto]);
  const registrar = useCallback(
    (chave: string, decisao: DecisaoHoraExtra | null) =>
      salvarTexto(CHAVE, JSON.stringify(decidir(decisoes, chave, decisao))),
    [decisoes],
  );
  return { decisoes, registrar };
}
