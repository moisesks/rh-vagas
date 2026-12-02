"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { empresa } from "@/data/empresa";
import { linhas, PARADA_FABRICA } from "@/data/linhas";
import type { Situacao } from "@/lib/transporte";

export type PontoCandidato = {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  situacao: Situacao;
  /** Linha que o candidato usaria (ou a da parada mais próxima). */
  linhaId: string | null;
};

const COR_SITUACAO: Record<Situacao, string> = { Viável: "#10b981", Apertado: "#f59e0b", Inviável: "#ef4444" };

const iconeFabrica = L.divIcon({
  className: "",
  html: '<div style="font-size:26px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">🏭</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const paradas = [
  ...new Map(
    linhas.flatMap((l) => l.paradas.map((p) => [p.parada.id, { ...p.parada, cor: l.cor }] as const)),
  ).values(),
].filter((p) => p.id !== PARADA_FABRICA.id);

function Enquadrar({ pontos, selecionado }: { pontos: PontoCandidato[]; selecionado: PontoCandidato | null }) {
  const mapa = useMap();
  useEffect(() => {
    if (selecionado) {
      mapa.flyToBounds(
        L.latLngBounds([
          [selecionado.lat, selecionado.lng],
          [empresa.lat, empresa.lng],
        ]),
        { padding: [40, 40], duration: 0.6, maxZoom: 15 },
      );
    }
  }, [mapa, selecionado]);
  useEffect(() => {
    const limites = L.latLngBounds([[empresa.lat, empresa.lng], ...pontos.map((p) => [p.lat, p.lng] as [number, number])]);
    mapa.fitBounds(limites, { padding: [30, 30] });
    // Só no primeiro carregamento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapa]);
  return null;
}

export default function MapaVaga({
  pontos,
  selecionadoId,
  onSelecionar,
}: {
  pontos: PontoCandidato[];
  selecionadoId: string | null;
  onSelecionar: (id: string) => void;
}) {
  const selecionado = pontos.find((p) => p.id === selecionadoId) ?? null;

  return (
    <div className="relative h-full overflow-hidden rounded-2xl border border-zinc-200 shadow-sm dark:border-zinc-800">
      <MapContainer center={[empresa.lat, empresa.lng]} zoom={11} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Enquadrar pontos={pontos} selecionado={selecionado} />

        {linhas.map((l) => {
          const destaque = selecionado?.linhaId === l.id;
          const apagada = selecionado !== null && !destaque;
          return (
            <Polyline
              key={l.id}
              positions={l.paradas.map((p) => [p.parada.lat, p.parada.lng])}
              pathOptions={{
                color: l.cor,
                weight: destaque ? 7 : 4,
                opacity: apagada ? 0.25 : 0.85,
                dashArray: l.paradas.some((p) => p.parada.id === PARADA_FABRICA.id) ? undefined : "6 8",
              }}
            >
              <Tooltip sticky>{l.nome}</Tooltip>
            </Polyline>
          );
        })}

        {paradas.map((p) => (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={4}
            pathOptions={{ color: p.cor, weight: 2, fillColor: "#fff", fillOpacity: 1 }}
          >
            <Tooltip>🚏 {p.nome}</Tooltip>
          </CircleMarker>
        ))}

        {pontos.map((p) => {
          const ativo = p.id === selecionadoId;
          return (
            <CircleMarker
              key={`${p.id}-${ativo}`}
              center={[p.lat, p.lng]}
              radius={ativo ? 11 : 7}
              pathOptions={{
                color: ativo ? "#18181b" : "#fff",
                weight: ativo ? 3 : 2,
                fillColor: COR_SITUACAO[p.situacao],
                fillOpacity: selecionado && !ativo ? 0.45 : 1,
              }}
              eventHandlers={{ click: () => onSelecionar(p.id) }}
            >
              <Tooltip direction="top" permanent={ativo}>
                🏠 {p.nome} · {p.situacao}
              </Tooltip>
            </CircleMarker>
          );
        })}

        <Marker position={[empresa.lat, empresa.lng]} icon={iconeFabrica} zIndexOffset={1000}>
          <Tooltip direction="bottom">{empresa.nome}</Tooltip>
        </Marker>
      </MapContainer>

      <div className="pointer-events-none absolute bottom-3 left-3 z-[1000] space-y-1 rounded-lg bg-white/95 px-3 py-2 text-xs shadow dark:bg-zinc-900/95">
        {(Object.keys(COR_SITUACAO) as Situacao[]).map((s) => (
          <p key={s} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-2 border-white" style={{ background: COR_SITUACAO[s] }} />
            {s}
          </p>
        ))}
        <p className="flex items-center gap-2 pt-1">
          <span className="w-4 border-t-2 border-dashed border-zinc-500" /> não passa na fábrica
        </p>
      </div>
    </div>
  );
}
