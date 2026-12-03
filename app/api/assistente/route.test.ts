import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

const pedir = (corpo: unknown) =>
  POST(new Request("http://localhost/api/assistente", { method: "POST", body: JSON.stringify(corpo) }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/assistente sem chave da NVIDIA", () => {
  it("responde com a triagem simulada", async () => {
    vi.stubEnv("NVIDIA_API_KEY", "");
    const r = await pedir({ vagaId: "V1" });
    expect(r.status).toBe(200);
    const corpo = await r.json();
    expect(corpo.fonte).toBe("simulado");
    expect(corpo.texto).toContain("Chamar primeiro");
  });

  it("404 para vaga inexistente ou corpo inválido", async () => {
    expect((await pedir({ vagaId: "V99" })).status).toBe(404);
    const r = await POST(new Request("http://localhost/api/assistente", { method: "POST", body: "x" }));
    expect(r.status).toBe(404);
  });

  it("GET diz que não está configurado", async () => {
    vi.stubEnv("NVIDIA_API_KEY", "");
    expect(await (await GET()).json()).toMatchObject({ configurado: false });
  });
});

describe("POST /api/assistente com chave da NVIDIA", () => {
  it("chama a API com a chave no servidor e sem nomes de candidatos", async () => {
    vi.stubEnv("NVIDIA_API_KEY", "nvapi-teste");
    const fetchFalso = vi.fn(async () =>
      Response.json({ choices: [{ message: { role: "assistant", content: "Chame C1 primeiro." } }] }),
    );
    vi.stubGlobal("fetch", fetchFalso);

    const corpo = await (await pedir({ vagaId: "V1", pergunta: "Quem chamar?" })).json();
    expect(corpo).toMatchObject({ fonte: "nvidia", texto: "Chame C1 primeiro." });

    const [url, init] = fetchFalso.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer nvapi-teste");
    const enviado = String(init.body);
    expect(enviado).toContain("Quem chamar?");
    expect(enviado).not.toContain("Ana Paula");
  });

  it("cai na resposta simulada se a API falhar", async () => {
    vi.stubEnv("NVIDIA_API_KEY", "nvapi-teste");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("erro", { status: 500 })));
    const corpo = await (await pedir({ vagaId: "V2" })).json();
    expect(corpo.fonte).toBe("simulado");
  });
});
