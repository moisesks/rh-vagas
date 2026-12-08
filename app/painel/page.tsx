import Link from "next/link";
import { Cabecalho } from "@/app/_components/Cabecalho";
import { ResumoPonto } from "@/app/_components/ResumoPonto";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { agenda, atividades } from "@/data/agenda";
import { candidatos } from "@/data/candidatos";
import { treinamentosInternos } from "@/data/treinamentos";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";
import { formatarData } from "@/lib/texto";

export default function PainelPage() {
  const abertas = vagas.filter((v) => v.status === "ABERTA");
  const porVaga = abertas.map((v) => {
    const ranking = avaliarVaga(v);
    return {
      vaga: v,
      candidaturas: ranking.filter((a) => a.candidato.candidaturas.includes(v.id)).length,
      compativeis: ranking.filter((a) => a.compatibilidade === "Compatível").length,
      realocaveis: ranking.filter((a) => a.compatibilidade === "Realocável").length,
      total: ranking.length,
    };
  });
  const totalCandidaturas = candidatos.reduce((s, c) => s + c.candidaturas.length, 0);
  const nome = (id: string) => candidatos.find((c) => c.id === id)?.nome ?? id;
  const cargo = (id: string) => vagas.find((v) => v.id === id)?.cargo ?? id;

  const kpis = [
    { rotulo: "Vagas abertas", valor: abertas.length, detalhe: `${vagas.length} no total` },
    { rotulo: "Candidatos no banco", valor: candidatos.length, detalhe: "todos fictícios" },
    { rotulo: "Candidaturas", valor: totalCandidaturas, detalhe: "nas vagas abertas e fechadas" },
    { rotulo: "Compromissos", valor: agenda.length, detalhe: "nos próximos dias" },
  ];

  return (
    <>
      <Cabecalho aba="painel" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Painel</h1>
        <p className="mt-1 text-zinc-500">Resumo do recrutamento e do ponto.</p>

        <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map((k) => (
            <li key={k.rotulo} className={cartao}>
              <p className="text-sm text-zinc-500">{k.rotulo}</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">{k.valor}</p>
              <p className="mt-1 text-xs text-zinc-500">{k.detalhe}</p>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className={cartao}>
              <h2 className={tituloCartao}>Funil por vaga aberta</h2>
              <ul className="mt-4 space-y-5">
                {porVaga.map((p) => (
                  <li key={p.vaga.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <Link href={`/vaga/${p.vaga.id}`} className="font-medium hover:text-amber-700">
                        {p.vaga.id} · {p.vaga.cargo}
                      </Link>
                      <span className="text-xs text-zinc-500">{p.vaga.setor}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                      {[
                        { r: "📨 Candidaturas", n: p.candidaturas, cor: "bg-sky-500" },
                        { r: "✅ Compatíveis", n: p.compativeis, cor: "bg-emerald-500" },
                        { r: "🔁 Realocáveis", n: p.realocaveis, cor: "bg-amber-500" },
                      ].map((e) => (
                        <div key={e.r}>
                          <div className="flex justify-between text-zinc-500">
                            <span>{e.r}</span>
                            <span className="tabular-nums">{e.n}</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <div className={`h-full rounded-full ${e.cor}`} style={{ width: `${(e.n / p.total) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <section className={cartao}>
              <h2 className={tituloCartao}>Atividade recente</h2>
              <ul className="mt-4 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
                {atividades.map((a) => (
                  <li key={a.texto} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
                    <span className="w-28 shrink-0 text-xs text-zinc-500">{a.quando}</span>
                    <span>{a.texto}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="space-y-6">
            <ResumoPonto />
            <section className={cartao}>
              <h2 className={tituloCartao}>Agenda</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {agenda.map((c) => (
                  <li key={`${c.data}${c.hora}${c.candidatoId}`} className="flex gap-3">
                    <span className="w-20 shrink-0 text-xs text-zinc-500">
                      {formatarData(c.data)}
                      <br />
                      {c.hora}
                    </span>
                    <span>
                      <span className="font-medium">{c.etapa}</span> · {nome(c.candidatoId)}
                      <span className="block text-xs text-zinc-500">{cargo(c.vagaId)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={cartao}>
              <h2 className={tituloCartao}>Próximas turmas internas</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {[...treinamentosInternos]
                  .sort((a, b) => a.proximaTurma.localeCompare(b.proximaTurma))
                  .slice(0, 5)
                  .map((t) => (
                    <li key={t.id} className="flex justify-between gap-3">
                      <span>{t.nome}</span>
                      <span className="shrink-0 text-xs text-zinc-500">{formatarData(t.proximaTurma)}</span>
                    </li>
                  ))}
              </ul>
              <Link href="/treinamentos" className="mt-4 inline-block text-sm text-amber-700 hover:underline">
                Ver treinamentos →
              </Link>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
