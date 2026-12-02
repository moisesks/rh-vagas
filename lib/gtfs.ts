import { paraHorario, paraMinutos } from "@/lib/horario";
import type { DiaServico, HorariosDoDia, Linha, Parada } from "@/lib/tipos";

/**
 * Importa e exporta linhas no formato GTFS (arquivos de texto CSV), o padrão dos dados abertos de transporte.
 * Convenção: direction_id 0 = sentido da fábrica (ida), 1 = saindo da fábrica (volta).
 * Cada viagem da ida define uma partida da origem; as paradas e os offsets vêm da primeira viagem.
 */
export type FeedGtfs = {
  "stops.txt": string;
  "routes.txt": string;
  "trips.txt": string;
  "stop_times.txt": string;
  "calendar.txt": string;
};

type Registro = Record<string, string>;

function dividirLinha(linha: string): string[] {
  const campos: string[] = [];
  let atual = "";
  let aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (aspas) {
      if (c === '"' && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else if (c === '"') aspas = false;
      else atual += c;
    } else if (c === '"') aspas = true;
    else if (c === ",") {
      campos.push(atual);
      atual = "";
    } else atual += c;
  }
  campos.push(atual);
  return campos;
}

/** CSV com cabeçalho → lista de registros. Aceita BOM e CRLF. */
export function lerCsv(texto: string): Registro[] {
  const [cabecalho, ...linhas] = texto.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (!cabecalho) return [];
  const colunas = dividirLinha(cabecalho).map((c) => c.trim());
  return linhas.map((l) => {
    const valores = dividirLinha(l);
    return Object.fromEntries(colunas.map((c, i) => [c, (valores[i] ?? "").trim()]));
  });
}

function campo(valor: string): string {
  return /[",\n]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor;
}

function escreverCsv(colunas: string[], linhas: string[][]): string {
  return [colunas.join(","), ...linhas.map((l) => l.map(campo).join(","))].join("\n") + "\n";
}

/** "HH:MM:SS" (pode passar de 24h) → minutos. */
function minutosGtfs(hms: string): number {
  const [h, m] = hms.split(":").map(Number);
  return h * 60 + m;
}

const hms = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}:00`;

const unicos = (lista: string[]) => [...new Set(lista)].sort((a, b) => paraMinutos(a) - paraMinutos(b));

export function importarGtfs(feed: FeedGtfs): Linha[] {
  const paradas = new Map<string, Parada>(
    lerCsv(feed["stops.txt"]).map((s) => [
      s.stop_id,
      { id: s.stop_id, nome: s.stop_name, lat: Number(s.stop_lat), lng: Number(s.stop_lon) },
    ]),
  );
  const diasDoServico = new Map<string, DiaServico[]>(
    lerCsv(feed["calendar.txt"]).map((c) => {
      const dias: DiaServico[] = [];
      if (["monday", "tuesday", "wednesday", "thursday", "friday"].some((d) => c[d] === "1")) dias.push("util");
      if (c.saturday === "1") dias.push("sabado");
      if (c.sunday === "1") dias.push("domingo");
      return [c.service_id, dias];
    }),
  );
  const paradasDaViagem = new Map<string, { stop: string; chegada: number; partida: number; seq: number }[]>();
  for (const st of lerCsv(feed["stop_times.txt"])) {
    const lista = paradasDaViagem.get(st.trip_id) ?? [];
    lista.push({
      stop: st.stop_id,
      chegada: minutosGtfs(st.arrival_time || st.departure_time),
      partida: minutosGtfs(st.departure_time || st.arrival_time),
      seq: Number(st.stop_sequence),
    });
    paradasDaViagem.set(st.trip_id, lista);
  }
  for (const lista of paradasDaViagem.values()) lista.sort((a, b) => a.seq - b.seq);
  const viagens = lerCsv(feed["trips.txt"]);

  return lerCsv(feed["routes.txt"]).map((r) => {
    const doRoute = viagens.filter((v) => v.route_id === r.route_id);
    const ida = doRoute.filter((v) => (v.direction_id || "0") === "0");
    const volta = doRoute.filter((v) => v.direction_id === "1");
    const modelo = paradasDaViagem.get(ida[0]?.trip_id ?? "") ?? [];
    const origem = modelo[0]?.partida ?? 0;

    const horarios = (dia: DiaServico): HorariosDoDia => {
      const noDia = (v: Registro) => (diasDoServico.get(v.service_id) ?? []).includes(dia);
      const primeira = (v: Registro) => paraHorario(paradasDaViagem.get(v.trip_id)?.[0]?.partida ?? 0);
      return { ida: unicos(ida.filter(noDia).map(primeira)), volta: unicos(volta.filter(noDia).map(primeira)) };
    };

    const util = horarios("util");
    const fim: Linha["horariosFimDeSemana"] = {};
    for (const dia of ["sabado", "domingo"] as const) {
      const h = horarios(dia);
      if (h.ida.length || h.volta.length) fim[dia] = h;
    }
    return {
      id: r.route_id,
      nome: r.route_long_name || r.route_short_name || r.route_id,
      cor: r.route_color ? `#${r.route_color.replace(/^#/, "")}` : "#2563eb",
      paradas: modelo.map((p) => ({ parada: paradas.get(p.stop)!, offset: p.chegada - origem })),
      partidasIda: util.ida,
      partidasVolta: util.volta,
      ...(Object.keys(fim).length ? { horariosFimDeSemana: fim } : {}),
    };
  });
}

/** Gera o feed GTFS equivalente às linhas (útil para trocar os dados fictícios por um feed real depois). */
export function linhasParaGtfs(linhas: Linha[]): FeedGtfs {
  const paradas = new Map<string, Parada>();
  const viagens: string[][] = [];
  const horarios: string[][] = [];
  const servicos: Record<DiaServico, string> = { util: "UTIL", sabado: "SAB", domingo: "DOM" };

  for (const l of linhas) {
    for (const p of l.paradas) paradas.set(p.parada.id, p.parada);
    const fim = l.paradas[l.paradas.length - 1]?.offset ?? 0;
    const dias: Record<DiaServico, HorariosDoDia> = {
      util: { ida: l.partidasIda, volta: l.partidasVolta },
      sabado: l.horariosFimDeSemana?.sabado ?? { ida: [], volta: [] },
      domingo: l.horariosFimDeSemana?.domingo ?? { ida: [], volta: [] },
    };
    for (const dia of Object.keys(dias) as DiaServico[]) {
      dias[dia].ida.forEach((h, i) => {
        const id = `${l.id}-${dia}-ida-${i}`;
        viagens.push([l.id, servicos[dia], id, "0"]);
        for (const [seq, p] of l.paradas.entries()) {
          const t = hms(paraMinutos(h) + p.offset);
          horarios.push([id, t, t, p.parada.id, String(seq + 1)]);
        }
      });
      dias[dia].volta.forEach((h, i) => {
        const id = `${l.id}-${dia}-volta-${i}`;
        viagens.push([l.id, servicos[dia], id, "1"]);
        // Volta: percorre as paradas ao contrário, começando na última (a da fábrica).
        [...l.paradas].reverse().forEach((p, seq) => {
          const t = hms(paraMinutos(h) + (fim - p.offset));
          horarios.push([id, t, t, p.parada.id, String(seq + 1)]);
        });
      });
    }
  }
  return {
    "stops.txt": escreverCsv(
      ["stop_id", "stop_name", "stop_lat", "stop_lon"],
      [...paradas.values()].map((p) => [p.id, p.nome, String(p.lat), String(p.lng)]),
    ),
    "routes.txt": escreverCsv(
      ["route_id", "route_short_name", "route_long_name", "route_type", "route_color"],
      linhas.map((l) => [l.id, l.id, l.nome, "3", l.cor.replace("#", "")]),
    ),
    "trips.txt": escreverCsv(["route_id", "service_id", "trip_id", "direction_id"], viagens),
    "stop_times.txt": escreverCsv(
      ["trip_id", "arrival_time", "departure_time", "stop_id", "stop_sequence"],
      horarios,
    ),
    "calendar.txt": escreverCsv(
      ["service_id", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "start_date", "end_date"],
      [
        ["UTIL", "1", "1", "1", "1", "1", "0", "0", "20260101", "20261231"],
        ["SAB", "0", "0", "0", "0", "0", "1", "0", "20260101", "20261231"],
        ["DOM", "0", "0", "0", "0", "0", "0", "1", "20260101", "20261231"],
      ],
    ),
  };
}
