import type { Linha, Parada } from "@/lib/tipos";

// Linhas e horários fictícios. Paradas posicionadas para os casos de demo.
export const PARADA_FABRICA: Parada = { id: "PF", nome: "Parada da fábrica", lat: -29.678, lng: -51.053 };

const p = (id: string, nome: string, lat: number, lng: number): Parada => ({ id, nome, lat, lng });

const NH_CENTRO = p("NH-CENTRO", "Novo Hamburgo Centro", -29.6845, -51.1295);

export const linhas: Linha[] = [
  {
    id: "L25",
    nome: "Linha 25",
    cor: "#2563eb",
    paradas: [
      { parada: NH_CENTRO, offset: 0 },
      { parada: p("NH-LESTE", "Novo Hamburgo Leste", -29.682, -51.1), offset: 15 },
      { parada: p("CB-OESTE", "Campo Bom Bairro Oeste", -29.6805, -51.0693), offset: 30 },
      { parada: p("CB-VILA-LESTE", "Campo Bom Vila Leste", -29.6755, -51.0625), offset: 34 },
      { parada: p("CB-CENTRO", "Campo Bom Centro", -29.679, -51.0565), offset: 37 },
      { parada: PARADA_FABRICA, offset: 40 },
    ],
    partidasIda: ["04:40", "05:10", "06:20", "06:50", "13:00", "13:20"],
    partidasVolta: ["14:15", "14:40", "17:30", "17:50", "22:35"],
    horariosFimDeSemana: {
      sabado: { ida: ["06:20", "13:20"], volta: ["14:15", "22:35"] },
      domingo: { ida: ["13:20"], volta: ["22:35"] },
    },
  },
  {
    id: "L40",
    nome: "Linha 40",
    cor: "#16a34a",
    paradas: [
      { parada: p("SL-CENTRO", "São Leopoldo Centro", -29.7555, -51.147), offset: 0 },
      { parada: p("NH-SUL", "Novo Hamburgo Bairro Sul", -29.6935, -51.1235), offset: 30 },
      { parada: p("CB-ENTRADA", "Campo Bom Entrada", -29.68, -51.08), offset: 48 },
      { parada: PARADA_FABRICA, offset: 55 },
    ],
    partidasIda: ["05:50", "06:30", "12:40"],
    partidasVolta: ["14:20", "17:40", "22:40"],
    horariosFimDeSemana: { sabado: { ida: ["06:30", "12:40"], volta: ["14:20", "22:40"] } },
  },
  {
    id: "L12",
    nome: "Linha 12",
    cor: "#ea580c",
    paradas: [
      { parada: p("SAP-NORTE", "Sapiranga Bairro Norte", -29.631, -50.9985), offset: 0 },
      { parada: p("SAP-CENTRO", "Sapiranga Centro", -29.64, -50.996), offset: 5 },
      { parada: p("CB-NORTE", "Campo Bom Norte", -29.66, -51.03), offset: 20 },
      { parada: PARADA_FABRICA, offset: 33 },
    ],
    partidasIda: ["05:00", "06:45", "13:15"],
    partidasVolta: ["14:10", "17:25", "22:30"],
    horariosFimDeSemana: { sabado: { ida: ["06:45", "13:15"], volta: ["14:10", "22:30"] } },
  },
  {
    // Não passa na fábrica: prova que linha sem a PF nunca conta.
    id: "L08",
    nome: "Linha 08",
    cor: "#9333ea",
    paradas: [
      { parada: p("EV-CENTRO", "Estância Velha Centro", -29.6485, -51.1735), offset: 0 },
      { parada: NH_CENTRO, offset: 20 },
    ],
    partidasIda: ["05:30", "06:30"],
    partidasVolta: [],
    horariosFimDeSemana: { sabado: { ida: ["06:30"], volta: [] } },
  },
];
