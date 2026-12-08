"use client";

import { cartao, tituloCartao } from "@/app/_components/ui";
import { useAutomacoes } from "@/app/_components/useAutomacoes";
import { useDecisoesHoraExtra } from "@/app/_components/useDecisoesHoraExtra";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import { espelhoParaCsv } from "@/lib/csv";
import { chaveHoraExtra } from "@/lib/horaExtra";
import { espelhoDoDia, formatarDuracao, resumoPorSetor, rodarAutomacoes, type Gatilho } from "@/lib/ponto";
import { formatarData } from "@/lib/texto";

const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));
const setores = resumoPorSetor(espelhos);
const COR_BARRA: Record<Gatilho, string> = {
  SAIDA_NAO_BATIDA: "bg-red-500",
  SEM_PONTO: "bg-red-500",
  CAFE_DEPOIS_DO_PONTO: "bg-amber-500",
  ATRASO: "bg-amber-500",
  HORA_EXTRA: "bg-violet-500",
};

/** Seção de ponto dos Relatórios: totais por setor, e-mails por automação e exportação em CSV. */
export function RelatorioPonto() {
  const { automacoes } = useAutomacoes();
  const { decisoes } = useDecisoesHoraExtra();
  const emails = rodarAutomacoes(automacoes, espelhos, AGENTE_RODOU_EM, EMAIL_RH);
  const porAutomacao = automacoes
    .filter((a) => a.ativa)
    .map((a) => ({ a, n: emails.filter((e) => e.automacao === a.nome).length }));
  const maximo = Math.max(1, ...porAutomacao.map((x) => x.n));
  const total = setores.reduce(
    (t, s) => ({
      colaboradores: t.colaboradores + s.colaboradores,
      horaExtraMin: t.horaExtraMin + s.horaExtraMin,
      atrasoMin: t.atrasoMin + s.atrasoMin,
      incompletos: t.incompletos + s.incompletos,
    }),
    { colaboradores: 0, horaExtraMin: 0, atrasoMin: 0, incompletos: 0 },
  );
  const minutos = (m: number) => (m > 0 ? formatarDuracao(m) : "—");

  function exportarCsv() {
    const situacao = (matricula: string) => {
      const d = decisoes[chaveHoraExtra(matricula, DIA_DO_ESPELHO)]?.decisao;
      return d === "APROVADA" ? "Aprovada" : d === "RECUSADA" ? "Recusada" : "Pendente";
    };
    const blob = new Blob([espelhoParaCsv(DIA_DO_ESPELHO, espelhos, situacao)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ponto-${DIA_DO_ESPELHO}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-5">
      <section className={`${cartao} lg:col-span-3`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className={tituloCartao}>Ponto por setor · {formatarData(DIA_DO_ESPELHO)}</h2>
          <button
            type="button"
            onClick={exportarCsv}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium transition hover:border-amber-400 print:hidden dark:border-zinc-700"
          >
            ⬇️ Espelho em CSV
          </button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Setor</th>
                <th className="py-2 pr-3 text-right font-medium">Colaboradores</th>
                <th className="py-2 pr-3 text-right font-medium">Hora extra</th>
                <th className="py-2 pr-3 text-right font-medium">Atraso</th>
                <th className="py-2 text-right font-medium">Ponto incompleto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {setores.map((s) => (
                <tr key={s.setor}>
                  <td className="py-2 pr-3">{s.setor}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{s.colaboradores}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{minutos(s.horaExtraMin)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{minutos(s.atrasoMin)}</td>
                  <td className="py-2 text-right tabular-nums">{s.incompletos || "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-zinc-200 font-semibold dark:border-zinc-700">
              <tr>
                <td className="py-2 pr-3">Total</td>
                <td className="py-2 pr-3 text-right tabular-nums">{total.colaboradores}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{minutos(total.horaExtraMin)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{minutos(total.atrasoMin)}</td>
                <td className="py-2 text-right tabular-nums">{total.incompletos || "—"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className={`${cartao} lg:col-span-2`}>
        <h2 className={tituloCartao}>E-mails por automação</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {porAutomacao.map(({ a, n }) => (
            <li key={a.id}>
              <div className="flex justify-between gap-3">
                <span>{a.nome}</span>
                <span className="tabular-nums text-zinc-500">{n}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className={`h-full rounded-full ${COR_BARRA[a.gatilho]}`} style={{ width: `${(n / maximo) * 100}%` }} />
              </div>
            </li>
          ))}
          {porAutomacao.length === 0 && <li className="text-zinc-500">Nenhuma automação ligada.</li>}
        </ul>
      </section>
    </div>
  );
}
