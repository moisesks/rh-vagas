import { Cabecalho } from "@/app/_components/Cabecalho";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { candidatos } from "@/data/candidatos";
import { vagas } from "@/data/vagas";
import { avaliarVaga, type Compatibilidade } from "@/lib/avaliacao";
import type { Situacao } from "@/lib/transporte";
import { BotaoImprimir } from "./BotaoImprimir";
import { RelatorioPonto } from "./RelatorioPonto";

const COMPAT: { id: Compatibilidade; cor: string }[] = [
  { id: "Compatível", cor: "bg-emerald-500" },
  { id: "Realocável", cor: "bg-amber-500" },
  { id: "Sem disponibilidade", cor: "bg-sky-500" },
  { id: "Incompatível", cor: "bg-rose-500" },
];
const SITUACOES: Situacao[] = ["Viável", "Apertado", "Inviável"];

function contar<T extends string>(itens: T[]): [T, number][] {
  const m = new Map<T, number>();
  for (const i of itens) m.set(i, (m.get(i) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export default function RelatoriosPage() {
  const abertas = vagas.filter((v) => v.status === "ABERTA");
  const linhas = abertas.map((v) => {
    const ranking = avaliarVaga(v);
    return {
      vaga: v,
      total: ranking.length,
      compat: Object.fromEntries(COMPAT.map((c) => [c.id, ranking.filter((a) => a.compatibilidade === c.id).length])),
      transporte: Object.fromEntries(SITUACOES.map((s) => [s, ranking.filter((a) => a.transporte.situacao === s).length])),
      scoreMedio: Math.round(ranking.reduce((s, a) => s + a.score, 0) / ranking.length),
    };
  });
  const porCidade = contar(candidatos.map((c) => c.cidade));
  const porEscolaridade = contar(candidatos.map((c) => c.escolaridade));

  return (
    <>
      <Cabecalho aba="relatorios" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Relatórios</h1>
            <p className="mt-1 text-zinc-500">Compatibilidade e transporte de todo o banco, por vaga aberta, e o ponto do dia.</p>
          </div>
          <BotaoImprimir />
        </div>

        <section className={`${cartao} mt-6`}>
          <h2 className={tituloCartao}>Compatibilidade por vaga</h2>
          <ul className="mt-4 space-y-4">
            {linhas.map((l) => (
              <li key={l.vaga.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{l.vaga.id} · {l.vaga.cargo}</span>
                  <span className="text-xs text-zinc-500">score médio {l.scoreMedio}</span>
                </div>
                <div className="mt-1.5 flex h-3 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  {COMPAT.map((c) => (
                    <div
                      key={c.id}
                      className={c.cor}
                      style={{ width: `${(l.compat[c.id] / l.total) * 100}%` }}
                      title={`${c.id}: ${l.compat[c.id]}`}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-500">
            {COMPAT.map((c) => (
              <li key={c.id} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${c.cor}`} /> {c.id}
              </li>
            ))}
          </ul>
        </section>

        <section className={`${cartao} mt-6`}>
          <h2 className={tituloCartao}>Transporte no turno principal</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-zinc-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Vaga</th>
                  <th className="py-2 pr-3 font-medium">Turno</th>
                  {SITUACOES.map((s) => (
                    <th key={s} className="py-2 pr-3 text-right font-medium">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {linhas.map((l) => (
                  <tr key={l.vaga.id}>
                    <td className="py-2 pr-3">{l.vaga.id} · {l.vaga.cargo}</td>
                    <td className="py-2 pr-3 text-zinc-500">{l.vaga.turnoPrincipal}</td>
                    {SITUACOES.map((s) => (
                      <td key={s} className="py-2 pr-3 text-right tabular-nums">{l.transporte[s]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {[
            { titulo: "Candidatos por cidade", dados: porCidade },
            { titulo: "Candidatos por escolaridade", dados: porEscolaridade },
          ].map((bloco) => (
            <section key={bloco.titulo} className={cartao}>
              <h2 className={tituloCartao}>{bloco.titulo}</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {bloco.dados.map(([rotulo, n]) => (
                  <li key={rotulo}>
                    <div className="flex justify-between">
                      <span>{rotulo}</span>
                      <span className="tabular-nums text-zinc-500">{n}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${(n / candidatos.length) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <h2 className="mt-10 text-lg font-semibold">Ponto</h2>
        <RelatorioPonto />
      </main>
    </>
  );
}
