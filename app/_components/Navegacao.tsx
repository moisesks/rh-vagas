"use client";

import Link from "next/link";
import { usePerfil } from "./usePerfil";

type Aba = "vagas" | "candidatos";

export function Navegacao({ aba }: { aba: Aba }) {
  const { perfil, permissoes } = usePerfil();
  const abas =
    perfil.tipo === "candidato"
      ? [{ id: "meu" as const, rotulo: "Meu painel", href: `/candidato/${perfil.candidatoId}` }]
      : [
          { id: "vagas" as const, rotulo: "Vagas", href: "/" },
          ...(permissoes.verTodosOsCandidatos ? [{ id: "candidatos" as const, rotulo: "Candidatos", href: "/candidatos" }] : []),
        ];
  return (
    <nav className="flex gap-1 self-stretch">
      {abas.map((a) => (
        <Link
          key={a.id}
          href={a.href}
          className={`flex items-center border-b-2 px-3 text-sm font-medium transition sm:px-4 ${
            perfil.tipo === "candidato" || a.id === aba
              ? "border-amber-500 text-zinc-900 dark:text-zinc-50"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          {a.rotulo}
        </Link>
      ))}
    </nav>
  );
}
