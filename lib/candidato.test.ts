import { describe, expect, it } from "vitest";
import { candidatos } from "@/data/candidatos";
import { matrizTurnos, vagasDoCandidato } from "./candidato";

const c = (id: string) => candidatos.find((x) => x.id === id)!;

describe("matriz turno × transporte", () => {
  it("C2 não vai no 1º turno, mas vai e volta no 2º", () => {
    const m = matrizTurnos(c("C2"));
    expect(m.find((l) => l.turno === "1º turno")?.ida).toBe("nao");
    const segundo = m.find((l) => l.turno === "2º turno")!;
    expect(segundo.ida).toBe("ok");
    expect(segundo.volta).toBe("ok");
    expect(segundo.disponivel).toBe(true);
  });

  it("C4 no 2º turno: ida com atenção (folga de 12 min)", () => {
    expect(matrizTurnos(c("C4")).find((l) => l.turno === "2º turno")?.ida).toBe("atencao");
  });

  it("C7 não vai em nenhum turno", () => {
    expect(matrizTurnos(c("C7")).every((l) => l.ida === "nao")).toBe(true);
  });
});

describe("vagas do candidato", () => {
  it("C5 tem a V3 como melhor vaga", () => {
    const melhor = vagasDoCandidato(c("C5"))[0];
    expect(melhor.vaga.id).toBe("V3");
    expect(melhor.avaliacao.qualificacao.faltantesObrigatorios).toEqual([]);
  });

  it("só vagas abertas", () => {
    expect(vagasDoCandidato(c("C1"))).toHaveLength(3);
  });
});
