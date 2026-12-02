import type { Candidato } from "@/lib/tipos";

// Todos os dados são fictícios. Coordenadas aproximadas em bairros genéricos do Vale do Sinos.
export const candidatos: Candidato[] = [
  {
    // Demo: o candidato ideal para V1.
    id: "C1", candidaturas: ["V1"], nome: "Ana Paula Ferreira", cidade: "Campo Bom", bairro: "Bairro Oeste",
    lat: -29.6805, lng: -51.0705, escolaridade: "Médio",
    cursos: ["NR-12", "LEITURA-DESENHO"], turnosDisponiveis: ["1º turno", "2º turno"],
    experiencias: [{ cargo: "Operador de Prensa", area: "prensa", empresa: "Estampados Fictícios Ltda.", meses: 36 }],
  },
  {
    // Demo: o mais experiente e 100% apto para V1, mas não chega às 05:40; realocável no 2º turno.
    id: "C2", candidaturas: ["V1"], nome: "Carlos Eduardo Souza", cidade: "São Leopoldo", bairro: "Centro",
    lat: -29.76, lng: -51.147, escolaridade: "Médio",
    cursos: ["NR-12", "LEITURA-DESENHO"], turnosDisponiveis: ["1º turno", "2º turno"],
    experiencias: [
      { cargo: "Operador de Prensa", area: "prensa", empresa: "Metal Sul Fictícia", meses: 42 },
      { cargo: "Ajudante de Estamparia", area: "estamparia", empresa: "Forjados Exemplo S.A.", meses: 18 },
    ],
  },
  {
    // Demo: mora do lado da parada, falta NR-12, pouca experiência.
    id: "C3", candidaturas: ["V1", "V2"], nome: "Bruno Henrique Lima", cidade: "Campo Bom", bairro: "Vila Leste",
    lat: -29.6759, lng: -51.0625, escolaridade: "Médio",
    cursos: [], turnosDisponiveis: ["1º turno", "2º turno"],
    experiencias: [{ cargo: "Auxiliar de Produção", area: "metalúrgica", empresa: "Peças Modelo Ltda.", meses: 4 }],
  },
  {
    // Demo: apta para V2, transporte apertado no 2º turno.
    id: "C4", candidaturas: ["V2"], nome: "Juliana Rocha", cidade: "Sapiranga", bairro: "Centro",
    lat: -29.638, lng: -50.995, escolaridade: "Médio",
    cursos: ["EMPILHADEIRA", "NR-11", "CNH-B"], turnosDisponiveis: ["2º turno"],
    experiencias: [{ cargo: "Operadora de Empilhadeira", area: "empilhadeira", empresa: "Logística Exemplo", meses: 18 }],
  },
  {
    // Demo: técnico em eletrônica com NR-10, bom para V3.
    id: "C5", candidaturas: ["V3"], nome: "Rafael Mendes", cidade: "Novo Hamburgo", bairro: "Bairro Sul",
    lat: -29.695, lng: -51.125, escolaridade: "Técnico",
    cursos: ["TECNICO-ELETRO", "NR-10", "CLP"], turnosDisponiveis: ["Comercial", "1º turno"],
    experiencias: [{ cargo: "Técnico Eletricista", area: "manutenção elétrica", empresa: "Indústria Fictícia Norte", meses: 30 }],
  },
  {
    // Demo: apta para V1, transporte ok, mas só marcou disponibilidade para o comercial.
    id: "C6", candidaturas: ["V1"], nome: "Patrícia Alves", cidade: "Campo Bom", bairro: "Centro",
    lat: -29.6795, lng: -51.0565, escolaridade: "Médio",
    cursos: ["NR-12"], turnosDisponiveis: ["Comercial"],
    experiencias: [{ cargo: "Operadora de Prensa", area: "prensa", empresa: "Calçados Exemplo", meses: 20 }],
  },
  {
    // Demo: Estância Velha, só tem a Linha 08 (não passa na fábrica).
    id: "C7", candidaturas: [], nome: "Marcos Vieira", cidade: "Estância Velha", bairro: "Centro",
    lat: -29.648, lng: -51.174, escolaridade: "Médio",
    cursos: ["NR-12", "LEITURA-DESENHO"], turnosDisponiveis: ["1º turno", "2º turno", "Comercial"],
    experiencias: [{ cargo: "Estampador", area: "estamparia", empresa: "Metalúrgica Modelo", meses: 24 }],
  },
  {
    id: "C8", candidaturas: ["V2"], nome: "Fernanda Costa", cidade: "Novo Hamburgo", bairro: "Centro",
    lat: -29.684, lng: -51.13, escolaridade: "Superior",
    cursos: ["NR-11", "CNH-B"], turnosDisponiveis: ["1º turno", "2º turno"],
    experiencias: [
      { cargo: "Auxiliar de Almoxarifado", area: "almoxarifado", empresa: "Distribuidora Fictícia", meses: 8 },
      { cargo: "Vendedora", area: "vendas", empresa: "Loja Exemplo", meses: 12 },
    ],
  },
  {
    id: "C9", candidaturas: [], nome: "Diego Martins", cidade: "Sapiranga", bairro: "Bairro Norte",
    lat: -29.63, lng: -50.998, escolaridade: "Fundamental",
    cursos: ["NR-12"], turnosDisponiveis: ["1º turno"],
    experiencias: [{ cargo: "Operador de Prensa", area: "prensa", empresa: "Ferragens Modelo", meses: 14 }],
  },
  {
    id: "C10", candidaturas: ["V3"], nome: "Luciana Pereira", cidade: "São Leopoldo", bairro: "Vila Oeste",
    lat: -29.765, lng: -51.16, escolaridade: "Técnico",
    cursos: ["NR-10", "DIAGRAMAS-ELETRICOS"], turnosDisponiveis: ["Comercial"],
    experiencias: [{ cargo: "Técnica de Automação", area: "automação", empresa: "Sistemas Fictícios", meses: 10 }],
  },
];
