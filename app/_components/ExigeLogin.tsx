"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { temSessao } from "./sessao";

/** Quem ainda não passou pela tela de login (simulada) é mandado para lá. */
export function ExigeLogin() {
  const caminho = usePathname();
  const router = useRouter();
  useEffect(() => {
    // Lê direto do navegador: na hidratação o valor salvo ainda não chegou ao estado.
    if (!temSessao()) router.replace(`/login?volta=${encodeURIComponent(caminho)}`);
  }, [caminho, router]);
  return null;
}
