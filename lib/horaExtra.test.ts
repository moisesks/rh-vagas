import { describe, expect, it } from "vitest";
import { chaveHoraExtra, decidir, lerDecisoes, resumirHorasExtras, type DecisaoHoraExtra } from "./horaExtra";

const DIA = "2026-12-07";
const aprovada: DecisaoHoraExtra = { decisao: "APROVADA", por: "Gestor", em: "2026-12-08T09:00:00.000Z" };

describe("decisões de hora extra", () => {
  it("grava e desfaz uma decisão sem mexer nas outras", () => {
    const a = decidir({}, chaveHoraExtra("1004", DIA), aprovada);
    const b = decidir(a, chaveHoraExtra("1008", DIA), { ...aprovada, decisao: "RECUSADA" });
    expect(Object.keys(b)).toEqual(["1004@2026-12-07", "1008@2026-12-07"]);
    expect(decidir(b, "1004@2026-12-07", null)).toEqual({ "1008@2026-12-07": { ...aprovada, decisao: "RECUSADA" } });
    expect(a).toEqual({ "1004@2026-12-07": aprovada }); // não muda o original
  });

  it("lê só decisões válidas", () => {
    expect(lerDecisoes(null)).toEqual({});
    expect(lerDecisoes("{quebrado")).toEqual({});
    expect(lerDecisoes("[1]")).toEqual({});
    expect(lerDecisoes(JSON.stringify({ x: aprovada, y: { decisao: "TALVEZ", por: "a", em: "b" } }))).toEqual({ x: aprovada });
  });

  it("soma minutos aprovados, recusados e pendentes", () => {
    const itens = [
      { matricula: "1004", horaExtraMin: 58 },
      { matricula: "1008", horaExtraMin: 84 },
      { matricula: "1001", horaExtraMin: 0 },
      { matricula: "1009", horaExtraMin: 20 },
    ];
    const decisoes = { [chaveHoraExtra("1004", DIA)]: aprovada, [chaveHoraExtra("1008", DIA)]: { ...aprovada, decisao: "RECUSADA" as const } };
    expect(resumirHorasExtras(itens, DIA, decisoes)).toEqual({ aprovadaMin: 58, recusadaMin: 84, pendenteMin: 20, pendentes: 1 });
  });
});
