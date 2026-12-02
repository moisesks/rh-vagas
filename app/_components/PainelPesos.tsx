"use client";

import { PESOS_PADRAO, type Pesos } from "@/config/pesos";

export const CRITERIOS = [
  { chave: "qualificacao", rotulo: "Qualificação", cor: "bg-indigo-500", acento: "accent-indigo-500" },
  { chave: "experiencia", rotulo: "Experiência", cor: "bg-violet-400", acento: "accent-violet-400" },
  { chave: "transporte", rotulo: "Transporte", cor: "bg-emerald-500", acento: "accent-emerald-500" },
  { chave: "proximidade", rotulo: "Proximidade da parada", cor: "bg-sky-400", acento: "accent-sky-400" },
] as const;

/** Valores brutos dos controles (0–100); o Score usa a versão normalizada para somar 100%. */
export type ValoresPesos = Record<keyof Pesos, number>;

export const VALORES_PADRAO: ValoresPesos = {
  qualificacao: Math.round(PESOS_PADRAO.qualificacao * 100),
  experiencia: Math.round(PESOS_PADRAO.experiencia * 100),
  transporte: Math.round(PESOS_PADRAO.transporte * 100),
  proximidade: Math.round(PESOS_PADRAO.proximidade * 100),
};

export function PainelPesos({
  valores,
  efetivos,
  onChange,
  somenteLeitura = false,
}: {
  somenteLeitura?: boolean;
  valores: ValoresPesos;
  efetivos: Pesos;
  onChange: (v: ValoresPesos) => void;
}) {
  const alterado = CRITERIOS.some((c) => valores[c.chave] !== VALORES_PADRAO[c.chave]);
  return (
    <details open className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <summary className="cursor-pointer text-sm font-semibold">⚖️ Pesos do score{somenteLeitura && <span className="ml-2 text-xs font-normal text-zinc-500">(fixos neste perfil)</span>}</summary>
      <div className="mt-3 space-y-3">
        {CRITERIOS.map((c) => (
          <label key={c.chave} className="block text-xs">
            <span className="flex justify-between text-zinc-600 dark:text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-sm ${c.cor}`} /> {c.rotulo}
              </span>
              <span className="tabular-nums font-medium">{Math.round(efetivos[c.chave] * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              disabled={somenteLeitura}
              value={valores[c.chave]}
              onChange={(e) => onChange({ ...valores, [c.chave]: Number(e.target.value) })}
              className={`mt-1 w-full ${c.acento}`}
            />
          </label>
        ))}
      </div>
      <p className="mt-3 text-xs text-zinc-500">Os pesos são ajustados para somar 100%.</p>
      {alterado && !somenteLeitura && (
        <button
          type="button"
          onClick={() => onChange(VALORES_PADRAO)}
          className="mt-2 text-xs font-medium text-amber-700 hover:underline"
        >
          Restaurar padrão
        </button>
      )}
    </details>
  );
}
