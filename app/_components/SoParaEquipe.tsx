"use client";

import type { ReactNode } from "react";
import { usePerfil } from "./usePerfil";

/** Mostra o conteúdo só para recrutador e gestor (quem entra como candidato não vê o resto do sistema). */
export function SoParaEquipe({ children }: { children: ReactNode }) {
  const { permissoes } = usePerfil();
  return permissoes.verTodosOsCandidatos ? <>{children}</> : null;
}
