import { describe, expect, it } from "vitest";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "./avaliacao";
import { fatosDoParecer, parecerTemplate } from "./parecer";

const v1 = vagas.find((v) => v.id === "V1")!;
const ranking = avaliarVaga(v1);
const de = (id: string) => ranking.find((a) => a.candidato.id === id)!;

describe("parecer por template", () => {
  it("C1: vale chamar", () => {
    expect(parecerTemplate(v1, de("C1"))).toMatch(/^Vale chamar para entrevista/);
  });

  it("C2: recomenda o 2º turno pela Linha 40", () => {
    const p = parecerTemplate(v1, de("C2"));
    expect(p).toContain("oferecendo o 2º turno");
    expect(p).toContain("Linha 40 às 13:35");
  });

  it("C3: cita o treinamento interno que resolve o NR-12", () => {
    expect(parecerTemplate(v1, de("C3"))).toContain("treinamento interno Segurança em Máquinas e Prensas");
  });

  it("C7: não vale chamar", () => {
    expect(parecerTemplate(v1, de("C7"))).toMatch(/^Não vale chamar/);
  });

  it("no máximo 2 frases para todos os candidatos", () => {
    for (const a of ranking) {
      const frases = parecerTemplate(v1, a).split(/(?<=[.!?])\s+/).filter(Boolean);
      expect(frases.length).toBeLessThanOrEqual(2);
    }
  });
});

describe("fatos enviados para a IA", () => {
  it("não levam nome, cidade ou bairro do candidato", () => {
    const fatos = JSON.stringify(fatosDoParecer(v1, de("C2")));
    expect(fatos).not.toContain("Carlos");
    expect(fatos).not.toContain("São Leopoldo / Centro");
    expect(fatos).toContain("Realocável");
  });
});
