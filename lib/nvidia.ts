/**
 * Cliente mínimo da API da NVIDIA (build.nvidia.com, endpoints NIM gratuitos).
 * A API é compatível com a da OpenAI: POST {base}/chat/completions com
 * `Authorization: Bearer <chave>`. A chave vem só do ambiente do servidor
 * (NVIDIA_API_KEY na Vercel); nunca vai para o navegador.
 */

export const NVIDIA_URL_PADRAO = "https://integrate.api.nvidia.com/v1";

/** Modelo rápido (30B, 3B ativos) com endpoint gratuito. Troque com NVIDIA_MODELO. */
export const NVIDIA_MODELO_PADRAO = "nvidia/nemotron-3.5-lightning-30b-a3b";

export type ConfigNvidia = { chave: string | null; modelo: string; url: string };

export function configNvidia(env: Record<string, string | undefined> = process.env): ConfigNvidia {
  return {
    chave: env.NVIDIA_API_KEY?.trim() || null,
    modelo: env.NVIDIA_MODELO?.trim() || NVIDIA_MODELO_PADRAO,
    url: (env.NVIDIA_API_URL?.trim() || NVIDIA_URL_PADRAO).replace(/\/+$/, ""),
  };
}

export type PedidoNvidia = {
  sistema: string;
  usuario: string;
  maxTokens?: number;
  timeoutMs?: number;
};

type RespostaChat = { choices?: { message?: { content?: string | null } }[] };

/** Chama o modelo de chat e devolve só o texto final (sem o raciocínio). Lança erro em falha. */
export async function gerarTextoNvidia(
  cfg: ConfigNvidia,
  { sistema, usuario, maxTokens = 600, timeoutMs = 20_000 }: PedidoNvidia,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  if (!cfg.chave) throw new Error("NVIDIA_API_KEY não configurada");
  const r = await fetcher(`${cfg.url}/chat/completions`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${cfg.chave}`,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      model: cfg.modelo,
      messages: [
        { role: "system", content: sistema },
        { role: "user", content: usuario },
      ],
      max_tokens: maxTokens,
      stream: false,
      // Resposta direta, sem a etapa de "pensar": mais rápida e cabe no tempo da Vercel.
      chat_template_kwargs: { enable_thinking: false },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`NVIDIA respondeu ${r.status}`);
  const dados = (await r.json()) as RespostaChat;
  const texto = dados.choices?.[0]?.message?.content?.trim();
  if (!texto) throw new Error("NVIDIA respondeu sem texto");
  return texto;
}
