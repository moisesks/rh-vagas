import { describe, expect, it } from "vitest";
import { GET } from "./route";

type AvaliacaoJson = { candidato: { id: string }; transporte: { situacao: string } };
const pedir = (query: string) => GET(new Request(`http://localhost/api/ranking?${query}`));

describe("GET /api/ranking", () => {
  it("devolve o ranking da vaga com todos os candidatos", async () => {
    const r = await pedir("vaga=V1");
    expect(r.status).toBe(200);
    expect((await r.json()).length).toBe(10);
  });

  it("muda com o dia: C1 deixa de chegar no sábado", async () => {
    const util = (await (await pedir("vaga=V1&dia=util")).json()).find((a: AvaliacaoJson) => a.candidato.id === "C1");
    const sab = (await (await pedir("vaga=V1&dia=sabado")).json()).find((a: AvaliacaoJson) => a.candidato.id === "C1");
    expect(util.transporte.situacao).toBe("Viável");
    expect(sab.transporte.situacao).toBe("Inviável");
  });

  it("baldeação: C7 passa a chegar na V3 (Comercial)", async () => {
    const sem = (await (await pedir("vaga=V3")).json()).find((a: AvaliacaoJson) => a.candidato.id === "C7");
    const com = (await (await pedir("vaga=V3&baldeacao=1")).json()).find((a: AvaliacaoJson) => a.candidato.id === "C7");
    expect(sem.transporte.situacao).toBe("Inviável");
    expect(com.transporte.situacao).toBe("Apertado");
  });

  it("404 para vaga desconhecida; dia inválido cai em dia útil", async () => {
    expect((await pedir("vaga=V99")).status).toBe(404);
    expect((await pedir("vaga=V1&dia=xyz")).status).toBe(200);
  });
});
