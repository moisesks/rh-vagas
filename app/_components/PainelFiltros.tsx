"use client";

import { FILTROS_VAZIOS, type Filtros } from "@/lib/filtros";
import type { Escolaridade, TurnoId } from "@/lib/tipos";

const ESCOLARIDADES: Escolaridade[] = ["Fundamental", "Médio", "Técnico", "Superior"];
const TURNOS: TurnoId[] = ["1º turno", "2º turno", "Comercial"];
const DISTANCIAS: (number | null)[] = [null, 200, 400, 600, 800];

function alternar<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

type Props = {
  filtros: Filtros;
  onChange: (f: Filtros) => void;
  /** Vagas abertas para o filtro de vaga; omita para esconder o filtro (ex.: dentro de uma vaga). */
  vagas?: { id: string; cargo: string }[];
  /** Texto do filtro de candidatura. */
  rotuloCandidatura: string;
  total: number;
  visiveis: number;
  /** Mostra os filtros que só fazem sentido dentro de uma vaga. */
  filtrosDaVaga?: boolean;
};

export function PainelFiltros({ filtros, onChange, vagas, rotuloCandidatura, total, visiveis, filtrosDaVaga }: Props) {
  const set = (parcial: Partial<Filtros>) => onChange({ ...filtros, ...parcial });
  const secao = "border-t border-zinc-100 pt-4 dark:border-zinc-800";
  const titulo = "mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500";
  const pilula = (ativo: boolean) =>
    `rounded-full border px-3 py-1 text-xs transition ${
      ativo
        ? "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
        : "border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
    }`;

  return (
    <aside className="h-fit space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:sticky lg:top-20 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Filtros</h2>
        <button
          type="button"
          onClick={() => onChange(FILTROS_VAZIOS)}
          className="text-xs text-amber-700 hover:underline dark:text-amber-400"
        >
          Limpar
        </button>
      </div>
      <p className="text-sm text-zinc-500">
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{visiveis}</span> de {total} candidatos
      </p>

      {vagas && (
        <div className={secao}>
          <p className={titulo}>Vaga aberta</p>
          <select
            value={filtros.vagaId ?? ""}
            onChange={(e) => set({ vagaId: e.target.value || null })}
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="">Todas as vagas</option>
            {vagas.map((v) => (
              <option key={v.id} value={v.id}>
                {v.id} · {v.cargo}
              </option>
            ))}
          </select>
          {filtros.vagaId && <p className="mt-1 text-xs text-zinc-500">Só quem é Compatível ou Realocável nela.</p>}
        </div>
      )}

      {filtrosDaVaga && (
        <div className={`${secao} space-y-2`}>
          <Opcao marcado={filtros.soViaveis} onChange={(v) => set({ soViaveis: v })}>
            Só viáveis de transporte
          </Opcao>
          <Opcao marcado={filtros.soAptos} onChange={(v) => set({ soAptos: v })}>
            Só 100% aptos (obrigatórios)
          </Opcao>
          <Opcao marcado={filtros.incluirComSugestao} onChange={(v) => set({ incluirComSugestao: v })}>
            Incluir realocáveis e cobertos por treinamento interno
          </Opcao>
        </div>
      )}

      <div className={secao}>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filtros.soComCandidatura}
            onChange={(e) => set({ soComCandidatura: e.target.checked })}
            className="h-4 w-4 accent-amber-500"
          />
          {rotuloCandidatura}
        </label>
      </div>

      <div className={secao}>
        <p className={titulo}>Nível de ensino</p>
        <div className="flex flex-wrap gap-2">
          {ESCOLARIDADES.map((e) => (
            <button key={e} type="button" className={pilula(filtros.escolaridades.includes(e))}
              onClick={() => set({ escolaridades: alternar(filtros.escolaridades, e) })}>
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className={secao}>
        <p className={titulo}>Distância até a parada</p>
        <div className="flex flex-wrap gap-2">
          {DISTANCIAS.map((d) => (
            <button key={String(d)} type="button" className={pilula(filtros.distanciaMaxM === d)}
              onClick={() => set({ distanciaMaxM: d })}>
              {d === null ? "Qualquer" : `até ${d} m`}
            </button>
          ))}
        </div>
      </div>

      <div className={secao}>
        <p className={titulo}>Turnos disponíveis</p>
        <div className="flex flex-wrap gap-2">
          {TURNOS.map((t) => (
            <button key={t} type="button" className={pilula(filtros.turnos.includes(t))}
              onClick={() => set({ turnos: alternar(filtros.turnos, t) })}>
              {t}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

function Opcao({ marcado, onChange, children }: { marcado: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
      />
      {children}
    </label>
  );
}
