// Agenda e movimentações fictícias para o Painel do ERP.
export type Compromisso = { data: string; hora: string; candidatoId: string; vagaId: string; etapa: "Entrevista" | "Exame admissional" | "Integração" };

export const agenda: Compromisso[] = [
  { data: "2026-12-04", hora: "09:00", candidatoId: "C1", vagaId: "V1", etapa: "Entrevista" },
  { data: "2026-12-04", hora: "14:30", candidatoId: "C2", vagaId: "V1", etapa: "Entrevista" },
  { data: "2026-12-07", hora: "10:00", candidatoId: "C4", vagaId: "V2", etapa: "Exame admissional" },
  { data: "2026-12-09", hora: "08:00", candidatoId: "C3", vagaId: "V1", etapa: "Integração" },
];

export type Atividade = { quando: string; texto: string };

export const atividades: Atividade[] = [
  { quando: "Hoje, 08:12", texto: "Nova candidatura de C3 para Operador de Empilhadeira (V2)" },
  { quando: "Ontem, 17:40", texto: "Vaga V3 · Técnico de Manutenção Elétrica publicada" },
  { quando: "Ontem, 11:05", texto: "Turma T1 · Segurança em Máquinas e Prensas confirmada para 08/12" },
  { quando: "01/12, 15:20", texto: "Vaga V4 · Auxiliar de Produção encerrada (preenchida)" },
];
