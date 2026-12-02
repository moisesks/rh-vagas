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
