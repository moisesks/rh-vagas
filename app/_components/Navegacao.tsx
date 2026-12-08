"use client";

import Link from "next/link";
import { usePerfil } from "./usePerfil";

export type Aba =
  | "painel"
  | "vagas"
  | "candidatos"
  | "treinamentos"
  | "ponto"
  | "automacoes"
  | "relatorios"
  | "assistente"
  | "configuracoes";

const ABAS_EQUIPE: { id: Aba; rotulo: string; href: string; soQuemVeTodos?: boolean; icone?: string }[] = [
  { id: "painel", rotulo: "Painel", href: "/painel" },
  { id: "vagas", rotulo: "Vagas", href: "/" },
  { id: "candidatos", rotulo: "Candidatos", href: "/candidatos", soQuemVeTodos: true },
  { id: "treinamentos", rotulo: "Treinamentos", href: "/treinamentos" },
  { id: "ponto", rotulo: "Ponto", href: "/ponto" },
  { id: "automacoes", rotulo: "Automações", href: "/automacoes" },
  { id: "relatorios", rotulo: "Relatórios", href: "/relatorios" },
  { id: "assistente", rotulo: "✨ Assistente IA", href: "/assistente" },
  { id: "configuracoes", rotulo: "Configurações", href: "/configuracoes", icone: "⚙️" },
];

export function Navegacao({ aba }: { aba: Aba }) {
  const { perfil, permissoes } = usePerfil();
  const abas =
    perfil.tipo === "candidato"
      ? [{ id: "meu" as const, rotulo: "Meu painel", href: `/candidato/${perfil.candidatoId}` }]
      : ABAS_EQUIPE.filter((a) => !a.soQuemVeTodos || permissoes.verTodosOsCandidatos);
  return (
    <nav className="-mb-px flex flex-wrap gap-x-1">
      {abas.map((a) => (
        <Link
          key={a.id}
          href={a.href}
          title={a.rotulo}
          className={`relative flex items-center whitespace-nowrap border-b-2 px-2.5 py-2.5 text-sm font-medium transition sm:px-3 ${
            perfil.tipo === "candidato" || a.id === aba
              ? "border-amber-500 text-zinc-900 dark:text-zinc-50"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          {"icone" in a && a.icone ? (
            <>
              <span aria-hidden>{a.icone}</span>
              <span className="sr-only">{a.rotulo}</span>
            </>
          ) : (
            a.rotulo
          )}
        </Link>
      ))}
    </nav>
  );
}
