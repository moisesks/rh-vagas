import { Cabecalho } from "@/app/_components/Cabecalho";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import { espelhoDoDia, formatarDuracao, hora, REGRAS, rodarAgente, type RegraAgente, type TipoLeitor } from "@/lib/ponto";
import { formatarData } from "@/lib/texto";

const ICONE: Record<TipoLeitor, string> = { CATRACA: "🚪", PONTO: "⏱️", REFEITORIO: "☕" };

const COR_REGRA: Record<RegraAgente, string> = {
  SAIDA_NAO_BATIDA: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  SEM_PONTO: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  CAFE_DEPOIS_DO_PONTO: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  ATRASO: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  HORA_EXTRA: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
};

export default function PontoPage() {
  const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));
  const emails = rodarAgente(espelhos, AGENTE_RODOU_EM, EMAIL_RH);
  const regrasDe = (matricula: string) => [...new Set(emails.filter((e) => e.matricula === matricula).map((e) => e.regra))];
  const totalExtra = espelhos.reduce((s, e) => s + e.horaExtraMin, 0);

  const kpis = [
    { rotulo: "Colaboradores", valor: String(espelhos.length), detalhe: `${passagens.length} passagens de crachá` },
    { rotulo: "Pontos completos", valor: String(espelhos.filter((e) => e.saida).length), detalhe: "entrada e saída batidas" },
    { rotulo: "Hora extra no dia", valor: formatarDuracao(totalExtra), detalhe: "aguardando aprovação" },
    { rotulo: "E-mails do agente", valor: String(emails.length), detalhe: "na caixa de saída" },
  ];

  return (
    <>
      <Cabecalho aba="ponto" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Controle de ponto</h1>
        <p className="mt-1 text-zinc-500">
          Onde cada crachá passou em {formatarData(DIA_DO_ESPELHO)}: catracas das portarias, relógios de ponto dos prédios e
          refeitório.
        </p>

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
                  {regrasDe(e.colaborador.matricula).length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      {regrasDe(e.colaborador.matricula).map((r) => (
                        <li key={r} className={`rounded-md px-2 py-0.5 font-medium ${COR_REGRA[r]}`}>
                          {REGRAS[r].titulo}
                          {r === "HORA_EXTRA" && ` · ${formatarDuracao(e.horaExtraMin)}`}
                          {r === "ATRASO" && ` · ${formatarDuracao(e.atrasoMin)}`}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-6 lg:col-span-2">
            <section className={cartao}>
              <h2 className={tituloCartao}>Agente de ponto</h2>
              <p className="mt-1 text-xs text-zinc-500">
                Rodou em {formatarData(AGENTE_RODOU_EM.slice(0, 10))} às {hora(AGENTE_RODOU_EM)}. Regras que ele confere:
              </p>
              <ul className="mt-3 space-y-3 text-sm">
                {(Object.keys(REGRAS) as RegraAgente[]).map((r) => (
                  <li key={r}>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${COR_REGRA[r]}`}>{REGRAS[r].titulo}</span>
                    <p className="mt-1 text-zinc-600 dark:text-zinc-300">{REGRAS[r].quando}</p>
                    <p className="text-xs text-zinc-500">Avisa: {REGRAS[r].avisa}</p>
                  </li>
                ))}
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
                      <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${COR_REGRA[m.regra]}`}>
                        {REGRAS[m.regra].titulo}
                      </span>
                    </div>
                    <p className="mt-1 break-all text-xs text-zinc-500">
                      Para: {m.para}
                      {m.cc.length > 0 && ` · Cc: ${m.cc.join(", ")}`}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-zinc-700 dark:text-zinc-300">{m.corpo}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
