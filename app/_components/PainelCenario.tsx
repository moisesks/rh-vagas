"use client";

import type { DiaServico } from "@/lib/tipos";

export type Cenario = { dia: DiaServico; baldeacao: boolean };
export const CENARIO_PADRAO: Cenario = { dia: "util", baldeacao: false };

const DIAS: { id: DiaServico; rotulo: string }[] = [
  { id: "util", rotulo: "Dia útil" },
  { id: "sabado", rotulo: "Sábado" },
  { id: "domingo", rotulo: "Dom./feriado" },
];

export function PainelCenario({
  cenario,
  onChange,
  carregando,
}: {
  cenario: Cenario;
  onChange: (c: Cenario) => void;
  carregando: boolean;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h3 className="text-sm font-semibold">
        🗓️ Cenário de transporte {carregando && <span className="ml-1 text-xs font-normal text-zinc-500">calculando…</span>}
      </h3>
      <div className="mt-3 flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs dark:border-zinc-700 dark:bg-zinc-800">
        {DIAS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onChange({ ...cenario, dia: d.id })}
            className={`flex-1 rounded-md px-2 py-1 font-medium transition ${
              cenario.dia === d.id ? "bg-amber-500 text-white" : "text-zinc-600 hover:bg-white dark:text-zinc-300"
            }`}
          >
            {d.rotulo}
          </button>
        ))}
      </div>
      <label className="mt-3 flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={cenario.baldeacao}
          onChange={(e) => onChange({ ...cenario, baldeacao: e.target.checked })}
          className="mt-0.5 accent-amber-500"
        />
        <span>
          Aceitar baldeação entre linhas
          <span className="block text-zinc-500">Só quando não há ônibus direto; nunca conta como Viável.</span>
        </span>
      </label>
    </section>
  );
}
