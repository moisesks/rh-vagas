"use client";

import Link from "next/link";
import { COR_GATILHO } from "@/app/_components/coresPonto";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { useAutomacoes } from "@/app/_components/useAutomacoes";
import { useDecisoesHoraExtra } from "@/app/_components/useDecisoesHoraExtra";
import { usePerfil } from "@/app/_components/usePerfil";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import { DESTINATARIOS, espelhoDoDia, formatarDuracao, GATILHOS, hora, rodarAutomacoes, type TipoLeitor } from "@/lib/ponto";
import { chaveHoraExtra, resumirHorasExtras, type DecisaoHoraExtra } from "@/lib/horaExtra";
import { ROTULO_PERFIL } from "@/lib/perfil";
import { formatarData } from "@/lib/texto";

const ICONE: Record<TipoLeitor, string> = { CATRACA: "🚪", PONTO: "⏱️", REFEITORIO: "☕" };

const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));

export function ConteudoPonto() {
  const { automacoes } = useAutomacoes();
  const emails = rodarAutomacoes(automacoes, espelhos, AGENTE_RODOU_EM, EMAIL_RH);
  const ativas = automacoes.filter((a) => a.ativa);
  const avisosDe = (matricula: string) => emails.filter((e) => e.matricula === matricula);
  const totalExtra = espelhos.reduce((s, e) => s + e.horaExtraMin, 0);
  const { decisoes, registrar } = useDecisoesHoraExtra();
  const { perfil, permissoes } = usePerfil();
  const resumo = resumirHorasExtras(
    espelhos.map((e) => ({ matricula: e.colaborador.matricula, horaExtraMin: e.horaExtraMin })),
    DIA_DO_ESPELHO,
    decisoes,
  );
  const decidirHoraExtra = (matricula: string, decisao: DecisaoHoraExtra["decisao"] | null) =>
    registrar(
      chaveHoraExtra(matricula, DIA_DO_ESPELHO),
      decisao && { decisao, por: ROTULO_PERFIL[perfil.tipo].split(" (")[0], em: new Date().toISOString() },
    );

  const kpis = [
    { rotulo: "Colaboradores", valor: String(espelhos.length), detalhe: `${passagens.length} passagens de crachá` },
    { rotulo: "Pontos completos", valor: String(espelhos.filter((e) => e.saida).length), detalhe: "entrada e saída batidas" },
    {
      rotulo: "Hora extra no dia",
      valor: formatarDuracao(totalExtra),
      detalhe:
        resumo.pendentes > 0
          ? `${resumo.pendentes} aguardando aprovação`
          : `${formatarDuracao(resumo.aprovadaMin)} aprovada · ${formatarDuracao(resumo.recusadaMin)} recusada`,
    },
    { rotulo: "E-mails do agente", valor: String(emails.length), detalhe: "na caixa de saída" },
  ];

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <li key={k.rotulo} className={cartao}>
            <p className="text-sm text-zinc-500">{k.rotulo}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{k.valor}</p>
            <p className="mt-1 text-xs text-zinc-500">{k.detalhe}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className={`${cartao} lg:col-span-3`}>
          <h2 className={tituloCartao}>Espelho do dia</h2>
          <p className="mt-1 text-xs text-zinc-500">
            {ICONE.CATRACA} catraca · {ICONE.PONTO} relógio de ponto · {ICONE.REFEITORIO} refeitório
          </p>
          <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
            {espelhos.map((e) => (
              <li key={e.colaborador.matricula} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="font-medium">
                    {e.colaborador.nome}{" "}
                    <span className="text-xs font-normal text-zinc-500">
                      {e.colaborador.matricula} · {e.colaborador.setor} · {e.colaborador.turno}
                    </span>
                  </p>
                  <p className="text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
                    {e.entrada ? hora(e.entrada.horario) : "--:--"} → {e.saida ? hora(e.saida.horario) : "--:--"}
                    {e.jornadaMin !== null && <span className="text-zinc-500"> · {formatarDuracao(e.jornadaMin)}</span>}
                  </p>
                </div>
                <ol className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {e.linhaDoTempo.map((p) => (
                    <li
                      key={p.horario + p.leitor}
                      title={p.local.nome}
                      className={`rounded-full border px-2 py-0.5 ${
                        p.local.tipo === "PONTO"
                          ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
                          : "border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      <span className="tabular-nums">{hora(p.horario)}</span> {ICONE[p.local.tipo]} {p.local.nome}
                    </li>
                  ))}
                </ol>
                {avisosDe(e.colaborador.matricula).length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    {avisosDe(e.colaborador.matricula).map((m) => (
                      <li key={m.automacao} className={`rounded-md px-2 py-0.5 font-medium ${COR_GATILHO[m.gatilho]}`}>
                        {GATILHOS[m.gatilho].titulo}
                        {m.minutos > 0 && ` · ${formatarDuracao(m.minutos)}`}
                      </li>
                    ))}
                  </ul>
                )}
                {e.horaExtraMin > 0 && (
                  <HoraExtra
                    minutos={e.horaExtraMin}
                    decisao={decisoes[chaveHoraExtra(e.colaborador.matricula, DIA_DO_ESPELHO)]}
                    podeDecidir={permissoes.aprovarHoraExtra}
                    aoDecidir={(d) => decidirHoraExtra(e.colaborador.matricula, d)}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className={cartao}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className={tituloCartao}>Agente de ponto</h2>
              <Link href="/automacoes" className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-400">
                Configurar automações →
              </Link>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Rodou em {formatarData(AGENTE_RODOU_EM.slice(0, 10))} às {hora(AGENTE_RODOU_EM)} com {ativas.length} de{" "}
              {automacoes.length} automações ligadas:
            </p>
            <ul className="mt-3 space-y-3 text-sm">
              {ativas.map((a) => (
                <li key={a.id}>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${COR_GATILHO[a.gatilho]}`}>{a.nome}</span>
                  <p className="mt-1 text-zinc-600 dark:text-zinc-300">{GATILHOS[a.gatilho].quando(a.minutos)}</p>
                  <p className="text-xs text-zinc-500">
                    {a.setor ? `Só ${a.setor}. ` : ""}Avisa: {a.destinatarios.map((d) => DESTINATARIOS[d]).join(", ")}
                  </p>
                </li>
              ))}
              {ativas.length === 0 && <li className="text-zinc-500">Nenhuma automação ligada.</li>}
            </ul>
          </section>

          <section className={cartao}>
            <h2 className={tituloCartao}>Caixa de saída</h2>
            <p className="mt-1 text-xs text-zinc-500">Protótipo: os e-mails são só mostrados aqui, nada é enviado.</p>
            <ul className="mt-3 space-y-3">
              {emails.map((m, i) => (
                <li key={i} className="rounded-xl border border-zinc-200 p-3 text-sm dark:border-zinc-700">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{m.assunto}</p>
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${COR_GATILHO[m.gatilho]}`}>
                      {m.automacao}
                    </span>
                  </div>
                  <p className="mt-1 break-all text-xs text-zinc-500">
                    Para: {m.para}
                    {m.cc.length > 0 && ` · Cc: ${m.cc.join(", ")}`}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-zinc-700 dark:text-zinc-300">{m.corpo}</p>
                </li>
              ))}
              {emails.length === 0 && <li className="text-sm text-zinc-500">Nenhum e-mail neste dia.</li>}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function HoraExtra({
  minutos,
  decisao,
  podeDecidir,
  aoDecidir,
}: {
  minutos: number;
  decisao: DecisaoHoraExtra | undefined;
  podeDecidir: boolean;
  aoDecidir: (d: DecisaoHoraExtra["decisao"] | null) => void;
}) {
  const botao = "rounded-lg border px-2.5 py-1 text-xs font-medium";
  const quando = decisao
    ? new Date(decisao.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "";
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 text-sm dark:bg-zinc-950">
      <span className="font-medium">Hora extra de {formatarDuracao(minutos)}:</span>
      {decisao ? (
        <span className={decisao.decisao === "APROVADA" ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}>
          {decisao.decisao === "APROVADA" ? "✔ aprovada" : "✖ recusada"} por {decisao.por} em {quando}
        </span>
      ) : (
        <span className="text-zinc-500">aguardando o gestor</span>
      )}
      {podeDecidir && (
        <span className="ml-auto flex gap-1.5">
          {decisao ? (
            <button onClick={() => aoDecidir(null)} className={`${botao} border-zinc-300 dark:border-zinc-700`}>
              Desfazer
            </button>
          ) : (
            <>
              <button
                onClick={() => aoDecidir("APROVADA")}
                className={`${botao} border-emerald-300 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950`}
              >
                Aprovar
              </button>
              <button
                onClick={() => aoDecidir("RECUSADA")}
                className={`${botao} border-red-300 text-red-800 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950`}
              >
                Recusar
              </button>
            </>
          )}
        </span>
      )}
    </div>
  );
}
