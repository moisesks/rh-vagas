import type { Colaborador, Leitor, Passagem } from "@/lib/ponto";

// Tudo fictício. E-mails no domínio reservado example.com: nada chega a ninguém.

export const DIA_DO_ESPELHO = "2026-12-07";
/** Hora em que o agente rodou: depois do fim do 2º turno, com o dia fechado. */
export const AGENTE_RODOU_EM = "2026-12-07T23:30";
export const EMAIL_RH = "rh@example.com";

export const leitores: Record<string, Leitor> = {
  "CAT-P1": { id: "CAT-P1", nome: "Catraca da Portaria 1", tipo: "CATRACA" },
  "CAT-P2": { id: "CAT-P2", nome: "Catraca da Portaria 2", tipo: "CATRACA" },
  "PONTO-PR1": { id: "PONTO-PR1", nome: "Relógio de ponto do Prédio 1", tipo: "PONTO" },
  "PONTO-PR2": { id: "PONTO-PR2", nome: "Relógio de ponto do Prédio 2", tipo: "PONTO" },
  REFEITORIO: { id: "REFEITORIO", nome: "Refeitório", tipo: "REFEITORIO" },
};

export const colaboradores: Colaborador[] = [
  { matricula: "1001", nome: "Ana Ribeiro", setor: "Estamparia", turno: "1º turno", email: "ana.ribeiro@example.com", emailGestor: "gestor.estamparia@example.com" },
  { matricula: "1002", nome: "Bruno Martins", setor: "Estamparia", turno: "1º turno", email: "bruno.martins@example.com", emailGestor: "gestor.estamparia@example.com" },
  { matricula: "1003", nome: "Carla Souza", setor: "Solda", turno: "1º turno", email: "carla.souza@example.com", emailGestor: "gestor.solda@example.com" },
  { matricula: "1004", nome: "Diego Alves", setor: "Estamparia", turno: "2º turno", email: "diego.alves@example.com", emailGestor: "gestor.estamparia@example.com" },
  { matricula: "1005", nome: "Elisa Moraes", setor: "Qualidade", turno: "Comercial", email: "elisa.moraes@example.com", emailGestor: "gestor.qualidade@example.com" },
  { matricula: "1006", nome: "Felipe Costa", setor: "Solda", turno: "1º turno", email: "felipe.costa@example.com", emailGestor: "gestor.solda@example.com" },
  { matricula: "1007", nome: "Gabriela Lima", setor: "Expedição", turno: "2º turno", email: "gabriela.lima@example.com", emailGestor: "gestor.expedicao@example.com" },
  { matricula: "1008", nome: "Heitor Nunes", setor: "Qualidade", turno: "Comercial", email: "heitor.nunes@example.com", emailGestor: "gestor.qualidade@example.com" },
];

const d = (hhmm: string) => `${DIA_DO_ESPELHO}T${hhmm}`;

/** Cada vez que um crachá passou num leitor. */
export const passagens: Passagem[] = [
  // Ana: dia certinho. Catraca, café, ponto, ponto, catraca.
  { matricula: "1001", leitor: "CAT-P1", horario: d("05:18") },
  { matricula: "1001", leitor: "REFEITORIO", horario: d("05:21") },
  { matricula: "1001", leitor: "PONTO-PR1", horario: d("05:36") },
  { matricula: "1001", leitor: "REFEITORIO", horario: d("09:30") },
  { matricula: "1001", leitor: "PONTO-PR1", horario: d("14:02") },
  { matricula: "1001", leitor: "CAT-P1", horario: d("14:07") },

  // Bruno: bateu o ponto e depois foi tomar café.
  { matricula: "1002", leitor: "CAT-P2", horario: d("05:27") },
  { matricula: "1002", leitor: "PONTO-PR1", horario: d("05:33") },
  { matricula: "1002", leitor: "REFEITORIO", horario: d("05:41") },
  { matricula: "1002", leitor: "PONTO-PR1", horario: d("14:03") },
  { matricula: "1002", leitor: "CAT-P2", horario: d("14:09") },

  // Carla: bateu a entrada e esqueceu a saída (a catraca mostra que foi embora).
  { matricula: "1003", leitor: "CAT-P1", horario: d("05:25") },
  { matricula: "1003", leitor: "REFEITORIO", horario: d("05:28") },
  { matricula: "1003", leitor: "PONTO-PR1", horario: d("05:35") },
  { matricula: "1003", leitor: "CAT-P1", horario: d("14:08") },

  // Diego: ficou quase uma hora além do turno.
  { matricula: "1004", leitor: "CAT-P2", horario: d("13:45") },
  { matricula: "1004", leitor: "PONTO-PR1", horario: d("13:52") },
  { matricula: "1004", leitor: "REFEITORIO", horario: d("18:10") },
  { matricula: "1004", leitor: "PONTO-PR1", horario: d("23:10") },
  { matricula: "1004", leitor: "CAT-P2", horario: d("23:14") },

  // Elisa: horário comercial no Prédio 2, almoço no refeitório. Sem alerta.
  { matricula: "1005", leitor: "CAT-P1", horario: d("07:12") },
  { matricula: "1005", leitor: "REFEITORIO", horario: d("07:15") },
  { matricula: "1005", leitor: "PONTO-PR2", horario: d("07:26") },
  { matricula: "1005", leitor: "REFEITORIO", horario: d("12:02") },
  { matricula: "1005", leitor: "PONTO-PR2", horario: d("17:20") },
  { matricula: "1005", leitor: "CAT-P1", horario: d("17:26") },

  // Felipe: chegou atrasado.
  { matricula: "1006", leitor: "CAT-P2", horario: d("05:58") },
  { matricula: "1006", leitor: "PONTO-PR1", horario: d("06:04") },
  { matricula: "1006", leitor: "PONTO-PR1", horario: d("14:01") },
  { matricula: "1006", leitor: "CAT-P2", horario: d("14:05") },

  // Gabriela: passou na catraca e no refeitório, mas não bateu ponto nenhum.
  { matricula: "1007", leitor: "CAT-P2", horario: d("13:40") },
  { matricula: "1007", leitor: "REFEITORIO", horario: d("13:43") },
  { matricula: "1007", leitor: "CAT-P2", horario: d("22:26") },

  // Heitor: café depois do ponto e saída bem depois do horário.
  { matricula: "1008", leitor: "CAT-P1", horario: d("07:20") },
  { matricula: "1008", leitor: "PONTO-PR2", horario: d("07:28") },
  { matricula: "1008", leitor: "REFEITORIO", horario: d("07:50") },
  { matricula: "1008", leitor: "REFEITORIO", horario: d("12:10") },
  { matricula: "1008", leitor: "PONTO-PR2", horario: d("18:40") },
  { matricula: "1008", leitor: "CAT-P1", horario: d("18:45") },
];
