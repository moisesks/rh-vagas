import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";
import type { DiaServico } from "@/lib/tipos";

const DIAS: DiaServico[] = ["util", "sabado", "domingo"];

/** Ranking da vaga para um cenário: `?vaga=V1&dia=sabado&baldeacao=1`. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const vaga = vagas.find((v) => v.id === params.get("vaga"));
  if (!vaga) return Response.json({ erro: "Vaga não encontrada" }, { status: 404 });
  const dia = DIAS.find((d) => d === params.get("dia")) ?? "util";
  const baldeacao = params.get("baldeacao") === "1";
  return Response.json(avaliarVaga(vaga, undefined, { dia, baldeacao }));
}
