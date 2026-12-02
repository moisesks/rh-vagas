import { generateText } from "ai";
import { candidatos } from "@/data/candidatos";
import { vagas } from "@/data/vagas";
import { normalizarPesos, type Pesos } from "@/config/pesos";
import { aplicarPesos, avaliarCandidato } from "@/lib/avaliacao";
import type { DiaServico } from "@/lib/tipos";
import { fatosDoParecer, MODELO_PARECER, parecerTemplate, PROMPT_SISTEMA } from "@/lib/parecer";

export type RespostaParecer = { texto: string; fonte: "ia" | "template" };

/**
 * Recebe só os IDs; a avaliação é recalculada aqui no servidor, então a IA
 * só explica números que o código já calculou.
 */
export async function POST(request: Request) {
  const { vagaId, candidatoId, pesos, dia, baldeacao } = (await request.json().catch(() => ({}))) as {
    vagaId?: string;
    candidatoId?: string;
    pesos?: Partial<Pesos>;
    dia?: DiaServico;
    baldeacao?: boolean;
  };
  const vaga = vagas.find((v) => v.id === vagaId);
  const candidato = candidatos.find((c) => c.id === candidatoId);
  if (!vaga || !candidato) return Response.json({ erro: "Vaga ou candidato não encontrado" }, { status: 404 });

  const base = avaliarCandidato(vaga, candidato, {
    dia: dia === "sabado" || dia === "domingo" ? dia : "util",
    baldeacao: baldeacao === true,
  });
  // Usa os mesmos pesos que o recrutador vê na tela.
  const avaliacao = pesos ? aplicarPesos(base, normalizarPesos(pesos)) : base;
  const template: RespostaParecer = { texto: parecerTemplate(vaga, avaliacao), fonte: "template" };

  // Sem credencial do AI Gateway, nem tenta: responde pelo template.
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) return Response.json(template);

  try {
    const { text } = await generateText({
      model: MODELO_PARECER,
      instructions: PROMPT_SISTEMA,
      prompt: `Resultados já calculados (JSON):\n${JSON.stringify(fatosDoParecer(vaga, avaliacao), null, 2)}`,
      maxOutputTokens: 300,
      abortSignal: AbortSignal.timeout(10_000),
    });
    const texto = text.trim();
    return Response.json(texto ? ({ texto, fonte: "ia" } satisfies RespostaParecer) : template);
  } catch (erro) {
    console.error("Parecer: falha na IA, usando template:", erro instanceof Error ? erro.message : erro);
    return Response.json(template);
  }
}
