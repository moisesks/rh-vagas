"use client";

import { useCallback, useMemo } from "react";
import { candidatos } from "@/data/candidatos";
import { lerPerfil, permissoes, type Perfil } from "@/lib/perfil";
import { salvarTexto, useTextoSalvo } from "./armazenamento";

const CHAVE = "vqc:perfil";
const IDS = candidatos.map((c) => c.id);

export function usePerfil() {
  const texto = useTextoSalvo(CHAVE);
  const perfil = useMemo(() => lerPerfil(texto, IDS), [texto]);
  const mudar = useCallback((p: Perfil) => salvarTexto(CHAVE, JSON.stringify(p)), []);
  return { perfil, permissoes: permissoes(perfil), mudar };
}
