"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PontoCandidato } from "@/app/_components/MapaVaga";
import { BotaoParecer } from "@/app/_components/BotaoParecer";
import { PainelFiltros } from "@/app/_components/PainelFiltros";
import { CRITERIOS, PainelPesos, VALORES_PADRAO, type ValoresPesos } from "@/app/_components/PainelPesos";
import { normalizarPesos, type Pesos } from "@/config/pesos";
import { Chip, SeloCompatibilidade, SeloTransporte } from "@/app/_components/Selos";
import { aplicarPesos, ordenarRanking, type Avaliacao } from "@/lib/avaliacao";
import { filtrar, FILTROS_VAZIOS, type Filtros } from "@/lib/filtros";
import { apto, dependeDeSugestao, ORDENACOES, ordenar, type Ordenacao } from "@/lib/ordenacao";
import {
  listarTurnos,
  textoExperiencia,
  textoParada,
  textoQualificacao,
  textoSugestaoCurso,
  textoSugestaoTurno,
  textoTransporte,
  textoVoltaNoturna,
} from "@/lib/texto";
import type { Vaga } from "@/lib/tipos";

// Leaflet usa window: o mapa só carrega no navegador.
const MapaVaga = dynamic(() => import("@/app/_components/MapaVaga"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />,
});

function linhaUsada(a: Avaliacao): string | null {
  return (
    a.transporte.ida?.linha.id ??
    a.turnoSugerido?.transporte.ida?.linha.id ??
    a.transporte.paradaReferencia?.linha.id ??
    null
  );
}

export function RankingVaga({ vaga, ranking: rankingPadrao }: { vaga: Vaga; ranking: Avaliacao[] }) {
  const [valores, setValores] = useState<ValoresPesos>(VALORES_PADRAO);
  const pesos = useMemo(
    () =>
      normalizarPesos({
        qualificacao: valores.qualificacao,
        experiencia: valores.experiencia,
        transporte: valores.transporte,
        proximidade: valores.proximidade,
      }),
    [valores],
  );
  const ranking = useMemo(
    () => ordenarRanking(rankingPadrao.map((a) => aplicarPesos(a, pesos))),
    [rankingPadrao, pesos],
  );
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VAZIOS);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [ordem, setOrdem] = useState<Ordenacao>("score");
  const visiveis = useMemo(
    () =>
      filtrar(ordenar(ranking, ordem), filtros, (a) => ({
        escolaridade: a.candidato.escolaridade,
        distanciaParadaM: a.transporte.paradaReferencia?.distanciaM ?? null,
        turnosDisponiveis: a.candidato.turnosDisponiveis,
        // Dentro da vaga, só conta a Candidatura nesta vaga.
        candidaturas: a.candidato.candidaturas.filter((v) => v === vaga.id),
        compatibilidadePorVaga: { [vaga.id]: a.compatibilidade },
        chegaNoTurnoPrincipal: a.transporte.situacao !== "Inviável",
        apto: apto(a),
        dependeDeSugestao: dependeDeSugestao(a),
      })),
    [ranking, filtros, vaga.id, ordem],
  );
  const pontos: PontoCandidato[] = visiveis.map((a) => ({
    id: a.candidato.id,
    nome: a.candidato.nome,
    lat: a.candidato.lat,
    lng: a.candidato.lng,
    situacao: a.transporte.situacao,
    linhaId: linhaUsada(a),
  }));
  function selecionar(id: string) {
    setSelecionado((atual) => (atual === id ? null : id));
    document.getElementById(`candidato-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr] xl:grid-cols-[230px_minmax(0,1fr)_minmax(340px,36%)]">
      <div className="space-y-4">
      <PainelPesos valores={valores} efetivos={pesos} onChange={setValores} />
      <PainelFiltros
        filtros={filtros}
        onChange={setFiltros}
        rotuloCandidatura="Só quem se candidatou a esta vaga"
        total={ranking.length}
        visiveis={visiveis.length}
        filtrosDaVaga
      />
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Ranking de candidatos</h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-zinc-500">Ordenar por</span>
            <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
              {ORDENACOES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOrdem(o.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    ordem === o.id
                      ? "bg-amber-500 text-white"
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {o.rotulo}
                </button>
              ))}
            </div>
          </div>
        </div>
        {visiveis.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
            Nenhum candidato com esses filtros.
          </p>
        )}
        <ol className="space-y-3">
          {visiveis.map((a, i) => (
            <LinhaRanking
              key={a.candidato.id}
              a={a}
              pesos={pesos}
              posicao={i + 1}
              vaga={vaga}
              selecionado={selecionado === a.candidato.id}
              onSelecionar={() => selecionar(a.candidato.id)}
            />
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-4 text-xs text-zinc-500">
          {CRITERIOS.map((c) => (
            <span key={c.chave} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${c.cor}`} /> {c.rotulo} ({Math.round(pesos[c.chave] * 100)})
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Score = {CRITERIOS.map((c) => `${c.rotulo.toLowerCase()} ${Math.round(pesos[c.chave] * 100)}%`).join(" + ")}, no turno principal.
          Quem não chega no turno vai para o fim da lista. Score potencial aplica o turno alternativo sugerido e os treinamentos internos.
        </p>
      </section>

      <div className="order-first h-[420px] lg:col-span-2 xl:order-none xl:col-span-1 xl:sticky xl:top-20 xl:h-[calc(100vh-6rem)]">
        <MapaVaga pontos={pontos} selecionadoId={selecionado} onSelecionar={selecionar} />
      </div>
    </div>
  );
}

function LinhaRanking({
  a,
  posicao,
  vaga,
  selecionado,
  onSelecionar,
  pesos,
}: {
  pesos: Pesos;
  a: Avaliacao;
  posicao: number;
  vaga: Vaga;
  selecionado: boolean;
  onSelecionar: () => void;
}) {
  const sugestao = textoSugestaoTurno(a);
  const noturna = textoVoltaNoturna(a);
  const candidatou = a.candidato.candidaturas.includes(vaga.id);
  const inviavel = a.transporte.situacao === "Inviável";

  return (
    <li
      id={`candidato-${a.candidato.id}`}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("button")) onSelecionar();
      }}
      className={`cursor-pointer scroll-mt-24 rounded-2xl border bg-white p-5 shadow-sm transition dark:bg-zinc-900 ${
        selecionado
          ? "border-amber-500 ring-2 ring-amber-400/60"
          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800"
      } ${inviavel && !selecionado ? "opacity-80" : ""}`}
    >
      <div className="flex items-start gap-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {posicao}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/candidato/${a.candidato.id}`} className="font-semibold hover:text-amber-700 hover:underline">
              {a.candidato.nome}
            </Link>
            <span className="text-xs text-zinc-500">
              {a.candidato.cidade} · {a.candidato.bairro} · {a.candidato.escolaridade}
            </span>
            {candidatou && <Chip tom="destaque">📨 Candidatou-se</Chip>}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <SeloCompatibilidade valor={a.compatibilidade} />
            <SeloTransporte situacao={a.transporte.situacao} />
            {a.qualificacao.precisaDeCurso && <Chip tom="alerta">⚠️ precisa de curso</Chip>}
          </div>

          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            <Item icone="🎓" texto={textoQualificacao(a)} />
            <Item icone="💼" texto={textoExperiencia(a)} />
            <Item icone="🚏" texto={textoParada(a)} />
            <Item icone="🕐" texto={`Disponível: ${listarTurnos(a.candidato.turnosDisponiveis)}`} />
            <div className="sm:col-span-2">
              <Item
                icone="🚌"
                texto={
                  textoTransporte(a) +
                  (a.transporte.situacao === "Apertado" ? ` · ${a.transporte.motivos.join(" · ")}` : "")
                }
              />
            </div>
            {noturna && (
              <div className="sm:col-span-2">
                <Item icone="" texto={noturna} />
              </div>
            )}
          </dl>

          {(sugestao || a.sugestoesCurso.length > 0) && (
            <div className="mt-3 space-y-1.5 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900 dark:bg-sky-950 dark:text-sky-100">
              {sugestao && <p>💡 {sugestao}</p>}
              {a.sugestoesCurso.map((s) => (
                <p key={s.requisito} className={s.interno ? "" : "text-sky-800/80 dark:text-sky-200/80"}>
                  {s.interno ? "🏭" : s.externo ? "📚" : "—"} {textoSugestaoCurso(s)}
                  {!s.obrigatorio && <span className="ml-1 text-xs opacity-70">(desejável)</span>}
                </p>
              ))}
            </div>
          )}

          <BarraScore a={a} />
          <BotaoParecer vagaId={vaga.id} candidatoId={a.candidato.id} pesos={pesos} />
        </div>

        <div className="w-24 shrink-0 text-right">
          <p className="text-3xl font-semibold tabular-nums">{a.score}</p>
          <p className="text-xs text-zinc-500">score</p>
          {a.scorePotencial > a.score && (
            <p className="mt-2 text-sm font-medium text-sky-700 dark:text-sky-300">→ {a.scorePotencial}</p>
          )}
          {a.scorePotencial > a.score && <p className="text-xs text-zinc-500">potencial</p>}
        </div>
      </div>
    </li>
  );
}

function Item({ icone, texto }: { icone: string; texto: string }) {
  return (
    <p className="flex gap-2 text-zinc-700 dark:text-zinc-300">
      {icone && <span aria-hidden>{icone}</span>}
      <span>{texto}</span>
    </p>
  );
}


/** Quanto cada critério soma no Score (a barra inteira = 100 pontos). */
function BarraScore({ a }: { a: Avaliacao }) {
  return (
    <div className="mt-3">
      <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        {CRITERIOS.map((c) => {
          const pontos = a.contribuicoes[c.chave];
          return (
            <div
              key={c.chave}
              className={c.cor}
              style={{ width: `${pontos}%` }}
              title={`${c.rotulo.split(" (")[0]}: ${pontos.toFixed(1)} pontos`}
            />
          );
        })}
      </div>
    </div>
  );
}
