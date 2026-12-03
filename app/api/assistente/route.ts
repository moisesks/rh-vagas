import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";
import { MAX_PERGUNTA, pedidoAssistente, PROMPT_ASSISTENTE, triagemSimulada } from "@/lib/assistente";
import { configNvidia, gerarTextoNvidia } from "@/lib/nvidia";

export type RespostaAssistente = { texto: string; fonte: "nvidia" | "simulado"; modelo: string };

/** Diz se a IA da NVIDIA está configurada no servidor (sem revelar a chave). */
export async function GET() {
  const cfg = configNvidia();
  return Response.json({ configurado: Boolean(cfg.chave), modelo: cfg.modelo });
}

/**
 * Recebe o ID da vaga e, opcionalmente, uma pergunta. O ranking é calculado aqui
 * no servidor e a chave da NVIDIA nunca sai daqui.
 */
export async function POST(request: Request) {
  const { vagaId, pergunta } = (await request.json().catch(() => ({}))) as { vagaId?: string; pergunta?: string };
  const vaga = vagas.find((v) => v.id === vagaId);
  if (!vaga) return Response.json({ erro: "Vaga não encontrada" }, { status: 404 });

  const texto = typeof pergunta === "string" ? pergunta.trim().slice(0, MAX_PERGUNTA) : "";
  const perguntaLimpa = texto || null;
  const ranking = avaliarVaga(vaga);
  const cfg = configNvidia();
  const simulado: RespostaAssistente = {
    texto: triagemSimulada(vaga, ranking, perguntaLimpa),
    fonte: "simulado",
    modelo: cfg.modelo,
  };

  if (!cfg.chave) return Response.json(simulado);

  try {
    const resposta = await gerarTextoNvidia(cfg, {
      sistema: PROMPT_ASSISTENTE,
      usuario: pedidoAssistente(vaga, ranking, perguntaLimpa),
    });
    return Response.json({ texto: resposta, fonte: "nvidia", modelo: cfg.modelo } satisfies RespostaAssistente);
  } catch (erro) {
    console.error("Assistente: falha na NVIDIA, usando resposta simulada:", erro instanceof Error ? erro.message : erro);
    return Response.json(simulado);
  }
}
