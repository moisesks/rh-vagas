import type { Turno, TurnoId } from "@/lib/tipos";

export const empresa = {
  nome: "Metalúrgica Fictícia Vale S.A.",
  cidade: "Campo Bom/RS",
  lat: -29.678,
  lng: -51.053,
};

export const turnos: Record<TurnoId, Turno> = {
  "1º turno": { id: "1º turno", entrada: "05:40", saida: "14:00" },
  "2º turno": { id: "2º turno", entrada: "14:00", saida: "22:20" },
  Comercial: { id: "Comercial", entrada: "07:30", saida: "17:18" },
};
