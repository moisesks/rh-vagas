import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const pedir = (corpo: unknown) =>
  POST(new Request("http://localhost/api/parecer", { method: "POST", body: JSON.stringify(corpo) }));

describe("POST /api/parecer (sem credencial do AI Gateway)", () => {
  beforeEach(() => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("responde com o parecer automático", async () => {
    const r = await pedir({ vagaId: "V1", candidatoId: "C3" });
    expect(r.status).toBe(200);
    const corpo = await r.json();
    expect(corpo.fonte).toBe("template");
    expect(corpo.texto).toContain("NR-12");
  });

  it("recalcula com os pesos recebidos", async () => {
    const padrao = await (await pedir({ vagaId: "V1", candidatoId: "C2" })).json();
    const outro = await (
      await pedir({ vagaId: "V1", candidatoId: "C2", pesos: { experiencia: 1, qualificacao: 0, transporte: 0, proximidade: 0 } })
    ).json();
    expect(outro.texto).not.toBe(padrao.texto);
  });

  it("404 para vaga ou candidato inexistente", async () => {
    expect((await pedir({ vagaId: "V99", candidatoId: "C1" })).status).toBe(404);
    expect((await pedir({ vagaId: "V1", candidatoId: "C99" })).status).toBe(404);
  });

  it("404 para corpo inválido", async () => {
    const r = await POST(new Request("http://localhost/api/parecer", { method: "POST", body: "isto não é json" }));
    expect(r.status).toBe(404);
  });
});
