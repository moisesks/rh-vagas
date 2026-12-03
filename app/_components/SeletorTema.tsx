"use client";

import { useLayoutEffect } from "react";
import { salvarTexto, useTextoSalvo } from "./armazenamento";
import { CHAVE_TEMA, lerTema, type Tema } from "./tema";

const OPCOES: { valor: Tema; icone: string; rotulo: string }[] = [
  { valor: "claro", icone: "☀️", rotulo: "Modo claro" },
  { valor: "escuro", icone: "🌙", rotulo: "Modo escuro" },
  { valor: "sistema", icone: "🖥️", rotulo: "Seguir o sistema" },
];

/** Escolha entre modo claro, escuro ou o do sistema (salva no navegador). */
export function SeletorTema() {
  const tema = lerTema(useTextoSalvo(CHAVE_TEMA));

  useLayoutEffect(() => {
    const midia = window.matchMedia("(prefers-color-scheme: dark)");
    const aplicar = () =>
      document.documentElement.classList.toggle(
        "dark",
        tema === "escuro" || (tema === "sistema" && midia.matches),
      );
    aplicar();
    if (tema !== "sistema") return;
    midia.addEventListener("change", aplicar);
    return () => midia.removeEventListener("change", aplicar);
  }, [tema]);

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="flex rounded-md border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900"
    >
      {OPCOES.map((o) => {
        const ativo = tema === o.valor;
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            aria-label={o.rotulo}
            title={o.rotulo}
            onClick={() => salvarTexto(CHAVE_TEMA, o.valor === "sistema" ? null : o.valor)}
            className={`grid h-6 w-6 place-items-center rounded text-xs transition ${
              ativo
                ? "bg-zinc-200 dark:bg-zinc-700"
                : "opacity-60 hover:opacity-100"
            }`}
          >
            {o.icone}
          </button>
        );
      })}
    </div>
  );
}
