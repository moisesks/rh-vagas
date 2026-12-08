"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PainelFiltros } from "@/app/_components/PainelFiltros";
import { useCandidaturas } from "@/app/_components/useCandidaturas";
import { Chip, SeloCompatibilidade } from "@/app/_components/Selos";
import { requisitos } from "@/data/requisitos";
import type { Compatibilidade } from "@/lib/avaliacao";
import { filtrar, FILTROS_VAZIOS, type Filtros } from "@/lib/filtros";
import { formatarDistancia, formatarMeses, listarTurnos } from "@/lib/texto";
import type { Candidato } from "@/lib/tipos";

export type CartaoCandidato = {
  candidato: Candidato;
  parada: { nome: string; linha: string; distanciaM: number } | null;
  porVaga: { vagaId: string; cargo: string; compatibilidade: Compatibilidade; score: number; scorePotencial: number }[];
};

export function ListaCandidatos({ cartoes, vagas }: { cartoes: CartaoCandidato[]; vagas: { id: string; cargo: string }[] }) {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VAZIOS);
  const { de: candidaturaDe } = useCandidaturas();
  const visiveis = useMemo(() => {
    const lista = filtrar(cartoes, filtros, (c) => ({
      escolaridade: c.candidato.escolaridade,
      distanciaParadaM: c.parada?.distanciaM ?? null,
      turnosDisponiveis: c.candidato.turnosDisponiveis,
      candidaturas: candidaturaDe(c.candidato),
      compatibilidadePorVaga: Object.fromEntries(c.porVaga.map((v) => [v.vagaId, v.compatibilidade])),
    }));
    // Com uma vaga escolhida, ordena pelo score nela.
    if (filtros.vagaId) {
      const score = (c: CartaoCandidato) => c.porVaga.find((v) => v.vagaId === filtros.vagaId)?.score ?? 0;
      return [...lista].sort((a, b) => score(b) - score(a));
    }
    return lista;
  }, [cartoes, filtros, candidaturaDe]);

  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <PainelFiltros
        filtros={filtros}
        onChange={setFiltros}
        vagas={vagas}
        rotuloCandidatura={filtros.vagaId ? "Só quem se candidatou a esta vaga" : "Só quem já se candidatou"}
        total={cartoes.length}
        visiveis={visiveis.length}
      />
      <section>
        {visiveis.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
            Nenhum candidato com esses filtros.
          </p>
        )}
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[repeat(2,minmax(0,1fr))]">
          {visiveis.map((c) => (
            <Cartao key={c.candidato.id} c={c} vagaFoco={filtros.vagaId} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function Cartao({ c, vagaFoco }: { c: CartaoCandidato; vagaFoco: string | null }) {
  const { candidato } = c;
  const meses = candidato.experiencias.reduce((s, e) => s + e.meses, 0);
  return (
    <li className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link href={`/candidato/${candidato.id}`} className="font-semibold hover:text-amber-700 hover:underline">
            {candidato.nome}
          </Link>
          <p className="text-xs text-zinc-500">
            {candidato.cidade} · {candidato.bairro}
          </p>
        </div>
        <Chip>{candidato.escolaridade}</Chip>
      </div>

      <dl className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
        <p>🕐 Disponível: {listarTurnos(candidato.turnosDisponiveis)}</p>
        <p>
          🚏{" "}
          {c.parada
            ? `Parada a ${formatarDistancia(c.parada.distanciaM)} · ${c.parada.linha}`
            : "Sem linha que passe na fábrica"}
        </p>
        <p>💼 {formatarMeses(meses)} de experiência · {candidato.experiencias.map((e) => e.area).join(", ")}</p>
        <p className="flex flex-wrap gap-1.5">
          🎓
          {candidato.cursos.length ? (
            candidato.cursos.map((r) => <Chip key={r}>{requisitos[r].nome}</Chip>)
          ) : (
            <span className="text-zinc-500">Nenhum curso</span>
          )}
        </p>
      </dl>

      <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Vagas abertas</p>
        <ul className="space-y-1.5">
          {c.porVaga.map((v) => (
            <li
              key={v.vagaId}
              className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-sm ${
                vagaFoco === v.vagaId ? "bg-amber-50 dark:bg-amber-950" : ""
              }`}
            >
              <Link href={`/vaga/${v.vagaId}`} title={`${v.vagaId} · ${v.cargo}`} className="min-w-0 truncate hover:text-amber-700">
                {v.vagaId} · {v.cargo}
              </Link>
              <span className="flex shrink-0 items-center gap-2">
                {candidato.candidaturas.includes(v.vagaId) && <span title="Candidatou-se">📨</span>}
                <SeloCompatibilidade valor={v.compatibilidade} />
                <span className="w-14 text-right font-semibold tabular-nums">
                  {v.score}
                  {v.scorePotencial > v.score && <span className="text-xs font-normal text-sky-600">→{v.scorePotencial}</span>}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
