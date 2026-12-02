import { describe, expect, it } from "vitest";
import { candidatos } from "@/data/candidatos";
import { turnos } from "@/data/empresa";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "./avaliacao";
import { avaliarTransporte, horariosDoDia } from "./transporte";
import { linhas } from "@/data/linhas";

const casa = (id: string) => candidatos.find((c) => c.id === id)!;

describe("dia de serviço", () => {
  it("dia útil usa os horários principais; domingo sem cadastro não opera", () => {
    const l12 = linhas.find((l) => l.id === "L12")!;
    expect(horariosDoDia(l12).ida).toEqual(l12.partidasIda);
    expect(horariosDoDia(l12, "domingo")).toEqual({ ida: [], volta: [] });
  });

  it("C1 chega no 1º turno em dia útil, mas não no sábado (sem ônibus antes das 05:30)", () => {
    expect(avaliarTransporte(casa("C1"), turnos["1º turno"]).situacao).toBe("Viável");
    const sabado = avaliarTransporte(casa("C1"), turnos["1º turno"], undefined, { dia: "sabado" });
    expect(sabado.situacao).toBe("Inviável");
  });

  it("o ranking muda com o dia", () => {
    const v1 = vagas.find((v) => v.id === "V1")!;
    const util = avaliarVaga(v1).find((a) => a.candidato.id === "C1")!;
    const sab = avaliarVaga(v1, undefined, { dia: "sabado" }).find((a) => a.candidato.id === "C1")!;
    expect(sab.score).toBeLessThan(util.score);
  });
});

describe("baldeação", () => {
  const comercial = turnos["Comercial"];

  it("por padrão só uma linha: C7 (só Linha 08) é inviável", () => {
    expect(avaliarTransporte(casa("C7"), comercial).situacao).toBe("Inviável");
  });

  it("com baldeação, C7 chega no Comercial: Linha 08 + Linha 25 em Novo Hamburgo Centro", () => {
    const t = avaliarTransporte(casa("C7"), comercial, undefined, { baldeacao: true });
    expect(t.ida?.linha.id).toBe("L08");
    expect(t.ida?.baldeacao?.linha.id).toBe("L25");
    expect(t.ida?.baldeacao?.esperaMin).toBeGreaterThanOrEqual(4);
    expect(t.ida?.folgaMin).toBeGreaterThanOrEqual(10);
    // Baldeação nunca é Viável: é sempre Apertado, com o motivo.
    expect(t.situacao).toBe("Apertado");
    expect(t.motivos.join(" ")).toContain("Baldeação");
    expect(t.volta?.comBaldeacao).toBe(true);
  });

  it("não usa baldeação quando há ônibus direto", () => {
    const t = avaliarTransporte(casa("C1"), turnos["1º turno"], undefined, { baldeacao: true });
    expect(t.ida?.baldeacao).toBeUndefined();
    expect(t.situacao).toBe("Viável");
  });

  it("no 1º turno nem a baldeação resolve para C7 (conexão chega tarde)", () => {
    expect(avaliarTransporte(casa("C7"), turnos["1º turno"], undefined, { baldeacao: true }).situacao).toBe("Inviável");
  });
});
