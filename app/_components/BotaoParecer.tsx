"use client";

import { useState } from "react";
import type { Cenario } from "@/app/_components/PainelCenario";
import type { Pesos } from "@/config/pesos";

type Resposta = { texto: string; fonte: "ia" | "template" };

export function BotaoParecer({ vagaId, candidatoId, pesos, cenario }: { vagaId: string; candidatoId: string; pesos?: Pesos; cenario?: Cenario }) {
  const [estado, setEstado] = useState<"parado" | "carregando" | "erro">("parado");
  const [parecer, setParecer] = useState<Resposta | null>(null);

  async function pedir() {
    setEstado("carregando");
    try {
      const r = await fetch("/api/parecer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vagaId, candidatoId, pesos, dia: cenario?.dia, baldeacao: cenario?.baldeacao }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setParecer((await r.json()) as Resposta);
      setEstado("parado");
    } catch {
      setEstado("erro");
    }
  }

  if (parecer)
    return (
      <div className="mt-3 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-950 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-100">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          {parecer.fonte === "ia" ? "✨ Parecer da IA" : "📝 Parecer automático (IA indisponível)"}
        </p>
        <p>{parecer.texto}</p>
      </div>
    );

  return (
    <button
      type="button"
      onClick={pedir}
      disabled={estado === "carregando"}
      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-sm font-medium text-violet-800 transition hover:bg-violet-50 disabled:opacity-60 dark:border-violet-800 dark:bg-zinc-900 dark:text-violet-200"
    >
      ✨ {estado === "carregando" ? "Gerando parecer…" : estado === "erro" ? "Tentar de novo" : "Explicar com IA"}
    </button>
  );
}
