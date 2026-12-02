import { describe, expect, it } from "vitest";
import { candidatos } from "@/data/candidatos";
import { turnos } from "@/data/empresa";
import { avaliarTransporte, pontosProximidade } from "./transporte";

const casa = (id: string) => candidatos.find((c) => c.id === id)!;

describe("transporte", () => {
  it("C1 no 1º turno: viável pela Linha 25, chega 05:20 com 20 min de folga, volta 14:15", () => {
    const t = avaliarTransporte(casa("C1"), turnos["1º turno"]);
    expect(t.situacao).toBe("Viável");
    expect(t.ida?.linha.id).toBe("L25");
    expect(t.ida?.chegada).toBe("05:20");
    expect(t.ida?.folgaMin).toBe(20);
    expect(t.ida?.distanciaM).toBeGreaterThan(100);
    expect(t.ida?.distanciaM).toBeLessThanOrEqual(200);
    expect(t.volta?.partida).toBe("14:15");
    expect(t.volta?.naPorta).toBe(false);
  });

  it("pega o último ônibus que ainda chega com 10 min de folga", () => {
    // 2º turno (entrada 14:00): a partida das 13:20 chegaria 14:00; vale a das 13:00.
    const t = avaliarTransporte(casa("C3"), turnos["2º turno"]);
    expect(t.ida?.chegada).toBe("13:40");
  });

  it("C4 no 2º turno: apertado, chega 13:48 com folga de 12 min", () => {
    const t = avaliarTransporte(casa("C4"), turnos["2º turno"]);
    expect(t.situacao).toBe("Apertado");
    expect(t.ida?.linha.id).toBe("L12");
    expect(t.ida?.folgaMin).toBe(12);
    expect(t.motivos).toContain("Folga de só 12 min");
  });

  it("C2 no 1º turno: inviável, nenhum ônibus chega até 05:30", () => {
    const t = avaliarTransporte(casa("C2"), turnos["1º turno"]);
    expect(t.situacao).toBe("Inviável");
    expect(t.motivos).toEqual(["Nenhum ônibus chega até 05:30"]);
    // Ainda assim existe uma parada de referência para a proximidade.
    expect(t.paradaReferencia?.linha.id).toBe("L40");
  });

  it("C2 no 2º turno: viável pela Linha 40, chega 13:35", () => {
    const t = avaliarTransporte(casa("C2"), turnos["2º turno"]);
    expect(t.situacao).toBe("Viável");
    expect(t.ida?.linha.id).toBe("L40");
    expect(t.ida?.chegada).toBe("13:35");
  });

  it("C7: inviável, a única linha perto (Linha 08) não passa na fábrica", () => {
    for (const turno of Object.values(turnos)) {
      const t = avaliarTransporte(casa("C7"), turno);
      expect(t.situacao).toBe("Inviável");
      expect(t.motivos).toEqual(["Nenhuma linha perto de casa passa na fábrica"]);
    }
  });

  it("sem parada a até 800 m: inviável", () => {
    const longe = { lat: -29.6, lng: -51.3 };
    const t = avaliarTransporte(longe, turnos["1º turno"]);
    expect(t.situacao).toBe("Inviável");
    expect(t.motivos).toEqual(["Sem parada a até 800 m"]);
  });

  describe("volta noturna (2º turno)", () => {
    it("desembarque na porta para quem mora perto da linha", () => {
      const t = avaliarTransporte(casa("C1"), turnos["2º turno"]);
      expect(t.volta?.partida).toBe("22:35");
      expect(t.volta?.naPorta).toBe(true);
    });

    it("alcança casa entre 800 m e 1.500 m da linha, mesmo sem ida a pé", () => {
      // ~1.160 m a pé da parada Campo Bom Bairro Oeste (e longe das outras).
      const casaLonge = { lat: -29.6885, lng: -51.0693 };
      const t = avaliarTransporte(casaLonge, turnos["2º turno"]);
      expect(t.ida).toBeNull();
      expect(t.volta?.naPorta).toBe(true);
    });

    it("não alcança casa além de 1.500 m da linha", () => {
      // ~2.170 m a pé da parada mais próxima.
      const casaMuitoLonge = { lat: -29.6955, lng: -51.0693 };
      const t = avaliarTransporte(casaMuitoLonge, turnos["2º turno"]);
      expect(t.volta).toBeNull();
    });

    it("fora do 2º turno a volta é a pé até a parada", () => {
      expect(avaliarTransporte(casa("C1"), turnos["1º turno"]).volta?.naPorta).toBe(false);
    });
  });

  it("proximidade por faixas", () => {
    expect([150, 350, 550, 650, 900, null].map(pontosProximidade)).toEqual([100, 80, 50, 20, 0, 0]);
  });
});
