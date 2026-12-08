import type { CursoExterno, TreinamentoInterno } from "@/lib/tipos";

// Treinamentos e cursos fictícios.
export const treinamentosInternos: TreinamentoInterno[] = [
  { id: "T1", nome: "Segurança em Máquinas e Prensas", area: "Segurança", cobre: ["NR-12"], cargaHoras: 8, proximaTurma: "2026-12-08", vagasNaTurma: 6, custo: 0 },
  { id: "T2", nome: "Movimentação de Cargas", area: "Segurança", cobre: ["NR-11"], cargaHoras: 16, proximaTurma: "2026-12-10", vagasNaTurma: 4, custo: 0 },
  { id: "T3", nome: "Leitura de Desenho Técnico na Prática", area: "Qualidade", cobre: ["LEITURA-DESENHO"], cargaHoras: 12, proximaTurma: "2026-12-12", vagasNaTurma: 8, custo: 0 },
  // Turma depois da admissão da V3: prova que aí vale o curso externo.
  { id: "T4", nome: "Integração de Segurança Elétrica", area: "Segurança", cobre: ["NR-10"], cargaHoras: 40, proximaTurma: "2027-01-20", vagasNaTurma: 5, custo: 0 },

  // Operação
  {
    id: "T5", nome: "Operação de Prensas Excêntricas e Hidráulicas", area: "Operação", cobre: [], cargaHoras: 24,
    proximaTurma: "2026-12-14", vagasNaTurma: 6, custo: 0,
    descricao: "Ajuste de curso e altura do martelo, bimanual, cortina de luz e check-list de início de turno. Pré-requisito: T1.",
  },
  {
    id: "T6", nome: "Troca Rápida de Ferramentas em Prensas (SMED)", area: "Operação", cobre: [], cargaHoras: 8,
    proximaTurma: "2026-12-18", vagasNaTurma: 8, custo: 0,
    descricao: "Setup interno e externo, carrinho de matrizes e cronometragem da troca.",
  },

  // Qualidade
  {
    id: "T7", nome: "Ferramentas da Qualidade: PDCA, Ishikawa e 5 Porquês", area: "Qualidade", cobre: [], cargaHoras: 16,
    proximaTurma: "2026-12-15", vagasNaTurma: 12, custo: 0,
    descricao: "Análise de causa de refugo com casos reais da estamparia.",
  },
  {
    id: "T8", nome: "Inspeção Dimensional: Paquímetro e Micrômetro", area: "Qualidade", cobre: [], cargaHoras: 12,
    proximaTurma: "2026-12-16", vagasNaTurma: 8, custo: 0,
    descricao: "Leitura de instrumentos, primeira peça e registro na carta de controle.",
  },
  {
    id: "T9", nome: "Programa 5S no Posto de Trabalho", area: "Qualidade", cobre: [], cargaHoras: 4,
    proximaTurma: "2026-12-11", vagasNaTurma: 20, custo: 0,
    descricao: "Senso de utilização, organização, limpeza, padronização e disciplina, com auditoria no setor.",
  },

  // Idiomas
  {
    id: "T10", nome: "Inglês Técnico Industrial", area: "Idiomas", cobre: [], cargaHoras: 30,
    proximaTurma: "2027-01-11", vagasNaTurma: 15, custo: 0,
    descricao: "Vocabulário de manuais de máquinas, fichas técnicas e e-mails com fornecedores.",
  },
  {
    id: "T11", nome: "Inglês Básico: Conversação no Trabalho", area: "Idiomas", cobre: [], cargaHoras: 40,
    proximaTurma: "2027-02-01", vagasNaTurma: 15, custo: 0,
    descricao: "Para quem atende visitas de clientes e auditores estrangeiros.",
  },

  // Inclusão
  {
    id: "T12", nome: "Libras Básico para o Chão de Fábrica", area: "Inclusão", cobre: [], cargaHoras: 20,
    proximaTurma: "2026-12-17", vagasNaTurma: 12, custo: 0,
    descricao: "Sinais de segurança, emergência e rotina de turno, para conversar com colegas surdos.",
  },
];

export const cursosExternos: CursoExterno[] = [
  { nome: "NR-12 Segurança em Máquinas", instituicao: "Centro de Formação Industrial Vale", cobre: ["NR-12"], cargaHoras: 8, modalidade: "Presencial" },
  { nome: "NR-11 Movimentação de Cargas", instituicao: "Centro de Formação Industrial Vale", cobre: ["NR-11"], cargaHoras: 16, modalidade: "Presencial" },
  { nome: "Operador de Empilhadeira", instituicao: "Escola Técnica Sinos", cobre: ["EMPILHADEIRA"], cargaHoras: 40, modalidade: "Presencial" },
  { nome: "NR-10 Segurança em Eletricidade", instituicao: "Escola Técnica Sinos", cobre: ["NR-10"], cargaHoras: 40, modalidade: "Híbrido" },
  { nome: "Leitura de Desenho Técnico", instituicao: "Plataforma EAD Fictícia", cobre: ["LEITURA-DESENHO"], cargaHoras: 20, modalidade: "EAD" },
];
