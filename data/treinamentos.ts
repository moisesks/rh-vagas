import type { CursoExterno, TreinamentoInterno } from "@/lib/tipos";

// Treinamentos e cursos fictícios.
export const treinamentosInternos: TreinamentoInterno[] = [
  { id: "T1", nome: "Segurança em Máquinas e Prensas", cobre: ["NR-12"], cargaHoras: 8, proximaTurma: "2026-12-08", vagasNaTurma: 6, custo: 0 },
  { id: "T2", nome: "Movimentação de Cargas", cobre: ["NR-11"], cargaHoras: 16, proximaTurma: "2026-12-10", vagasNaTurma: 4, custo: 0 },
  { id: "T3", nome: "Leitura de Desenho Técnico na Prática", cobre: ["LEITURA-DESENHO"], cargaHoras: 12, proximaTurma: "2026-12-12", vagasNaTurma: 8, custo: 0 },
  // Turma depois da admissão da V3: prova que aí vale o curso externo.
  { id: "T4", nome: "Integração de Segurança Elétrica", cobre: ["NR-10"], cargaHoras: 40, proximaTurma: "2027-01-20", vagasNaTurma: 5, custo: 0 },
];

export const cursosExternos: CursoExterno[] = [
  { nome: "NR-12 Segurança em Máquinas", instituicao: "Centro de Formação Industrial Vale", cobre: ["NR-12"], cargaHoras: 8, modalidade: "Presencial" },
  { nome: "NR-11 Movimentação de Cargas", instituicao: "Centro de Formação Industrial Vale", cobre: ["NR-11"], cargaHoras: 16, modalidade: "Presencial" },
  { nome: "Operador de Empilhadeira", instituicao: "Escola Técnica Sinos", cobre: ["EMPILHADEIRA"], cargaHoras: 40, modalidade: "Presencial" },
  { nome: "NR-10 Segurança em Eletricidade", instituicao: "Escola Técnica Sinos", cobre: ["NR-10"], cargaHoras: 40, modalidade: "Híbrido" },
  { nome: "Leitura de Desenho Técnico", instituicao: "Plataforma EAD Fictícia", cobre: ["LEITURA-DESENHO"], cargaHoras: 20, modalidade: "EAD" },
];
