"use client";

import Link from "next/link";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import { resumirHorasExtras } from "@/lib/horaExtra";
import { espelhoDoDia, formatarDuracao, pontoIncompleto, rodarAutomacoes } from "@/lib/ponto";
import { formatarData } from "@/lib/texto";
import { cartao, tituloCartao } from "./ui";
import { useAutomacoes } from "./useAutomacoes";
import { useDecisoesHoraExtra } from "./useDecisoesHoraExtra";

const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));

/** Cartão do Painel com o ponto do dia: hora extra, pontos incompletos e e-mails do agente. */
export function ResumoPonto() {
  const { automacoes } = useAutomacoes();
  const { decisoes } = useDecisoesHoraExtra();
  const emails = rodarAutomacoes(automacoes, espelhos, AGENTE_RODOU_EM, EMAIL_RH);
  const extra = resumirHorasExtras(
    espelhos.map((e) => ({ matricula: e.colaborador.matricula, horaExtraMin: e.horaExtraMin })),
    DIA_DO_ESPELHO,
    decisoes,
  );
  const incompletos = espelhos.filter(pontoIncompleto);

  const itens = [
    {
      rotulo: "Hora extra",
      valor: formatarDuracao(extra.aprovadaMin + extra.recusadaMin + extra.pendenteMin),
      detalhe: extra.pendentes > 0 ? `${extra.pendentes} aguardando aprovação` : "todas decididas",
      alerta: extra.pendentes > 0,
    },
    {
      rotulo: "Pontos incompletos",
      valor: String(incompletos.length),
      detalhe: incompletos.map((e) => e.colaborador.nome.split(" ")[0]).join(", ") || "nenhum",
      alerta: incompletos.length > 0,
    },
    { rotulo: "E-mails do agente", valor: String(emails.length), detalhe: "na caixa de saída", alerta: false },
  ];

  return (
    <section className={cartao}>
      <h2 className={tituloCartao}>Ponto de {formatarData(DIA_DO_ESPELHO)}</h2>
      <ul className="mt-4 space-y-3 text-sm">
        {itens.map((i) => (
          <li key={i.rotulo} className="flex items-baseline justify-between gap-3">
            <span>
              {i.rotulo}
              <span className="block text-xs text-zinc-500">{i.detalhe}</span>
            </span>
            <span className={`text-xl font-semibold tabular-nums ${i.alerta ? "text-amber-600 dark:text-amber-400" : ""}`}>
              {i.valor}
            </span>
          </li>
        ))}
      </ul>
      <Link href="/ponto" className="mt-4 inline-block text-sm text-amber-700 hover:underline">
        Ver ponto →
      </Link>
    </section>
  );
}
