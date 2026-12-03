"use client";

import { useRouter } from "next/navigation";
import { salvarTexto } from "./armazenamento";
import { CHAVE_SESSAO } from "./sessao";

export function BotaoSair() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        salvarTexto(CHAVE_SESSAO, null);
        router.push("/login");
      }}
      className="rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-600 transition hover:border-amber-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-50"
      title="Sair (login simulado)"
    >
      Sair
    </button>
  );
}
