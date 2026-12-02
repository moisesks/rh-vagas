"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { candidatos } from "@/data/candidatos";
import { rotaPermitida, type Perfil } from "@/lib/perfil";
import { usePerfil } from "./usePerfil";

/** Escolha de perfil (simulada) e redirecionamento de quem entra como candidato. */
export function SeletorPerfil() {
  const { perfil, mudar } = usePerfil();
  const caminho = usePathname();
  const router = useRouter();

  useEffect(() => {
    const destino = rotaPermitida(perfil, caminho);
    if (destino) router.replace(destino);
  }, [perfil, caminho, router]);

  const valor = perfil.tipo === "candidato" ? `candidato:${perfil.candidatoId}` : perfil.tipo;
  function escolher(v: string) {
    const novo: Perfil = v.startsWith("candidato:")
      ? { tipo: "candidato", candidatoId: v.split(":")[1] }
      : { tipo: v as "recrutador" | "gestor" };
    mudar(novo);
  }

  return (
    <label className="flex items-center gap-1.5 text-xs text-zinc-500">
      <span className="hidden sm:inline">Entrar como</span>
      <select
        value={valor}
        onChange={(e) => escolher(e.target.value)}
        className="max-w-36 rounded-md border border-zinc-200 bg-white px-1.5 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 sm:max-w-none"
        aria-label="Perfil (simulado)"
      >
        <option value="recrutador">Recrutador</option>
        <option value="gestor">Gestor (só leitura)</option>
        <optgroup label="Candidato">
          {candidatos.map((c) => (
            <option key={c.id} value={`candidato:${c.id}`}>
              {c.nome}
            </option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}
