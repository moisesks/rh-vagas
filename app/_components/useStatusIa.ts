"use client";

import { useEffect, useState } from "react";

export type StatusIa = { configurado: boolean; modelo: string } | null;

/** Pergunta ao servidor se a chave da NVIDIA está configurada (a chave em si nunca vem). */
export function useStatusIa(): StatusIa {
  const [status, setStatus] = useState<StatusIa>(null);
  useEffect(() => {
    let ativo = true;
    fetch("/api/assistente")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => ativo && setStatus(s))
      .catch(() => ativo && setStatus(null));
    return () => {
      ativo = false;
    };
  }, []);
  return status;
}
