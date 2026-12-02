import type { Requisito, RequisitoId } from "@/lib/tipos";

export const requisitos: Record<RequisitoId, Requisito> = {
  "ENSINO-MEDIO": { id: "ENSINO-MEDIO", nome: "Ensino Médio", escolaridadeMinima: "Médio" },
  "TECNICO-ELETRO": { id: "TECNICO-ELETRO", nome: "Técnico em Eletrotécnica/Eletrônica" },
  "NR-10": { id: "NR-10", nome: "NR-10" },
  "NR-11": { id: "NR-11", nome: "NR-11" },
  "NR-12": { id: "NR-12", nome: "NR-12" },
  EMPILHADEIRA: { id: "EMPILHADEIRA", nome: "Curso de Empilhadeira" },
  "CNH-B": { id: "CNH-B", nome: "CNH B" },
  "LEITURA-DESENHO": { id: "LEITURA-DESENHO", nome: "Leitura de desenho técnico" },
  CLP: { id: "CLP", nome: "CLP" },
  "DIAGRAMAS-ELETRICOS": { id: "DIAGRAMAS-ELETRICOS", nome: "Leitura de diagramas elétricos" },
};
