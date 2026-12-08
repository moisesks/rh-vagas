import Link from "next/link";
import { Cabecalho } from "@/app/_components/Cabecalho";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { requisitos } from "@/data/requisitos";
import { cursosExternos, treinamentosInternos } from "@/data/treinamentos";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";
import { formatarData } from "@/lib/texto";
import type { AreaTreinamento } from "@/lib/tipos";

const AREAS: AreaTreinamento[] = ["Segurança", "Operação", "Qualidade", "Idiomas", "Inclusão"];

export default function TreinamentosPage() {
  const abertas = vagas.filter((v) => v.status === "ABERTA");
  // Quem o sistema indicaria para cada turma: candidatos que chegam na vaga e só falta o curso.
  const indicados = new Map<string, { candidato: string; nome: string; vaga: string }[]>();
  for (const vaga of abertas) {
    for (const a of avaliarVaga(vaga)) {
      if (a.compatibilidade === "Incompatível") continue;
      for (const s of a.sugestoesCurso) {
        if (!s.interno || !s.obrigatorio) continue;
        const lista = indicados.get(s.interno.id) ?? [];
        lista.push({ candidato: a.candidato.id, nome: a.candidato.nome, vaga: vaga.id });
        indicados.set(s.interno.id, lista);
      }
    }
  }

  return (
    <>
      <Cabecalho aba="treinamentos" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Treinamentos</h1>
        <p className="mt-1 text-zinc-500">
          Turmas internas (custo zero) e cursos externos que cobrem os requisitos das vagas.
        </p>

        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {AREAS.map((area) => (
            <a
              key={area}
              href={`#area-${area}`}
              className="rounded-full border border-zinc-200 px-3 py-1 hover:border-amber-400 dark:border-zinc-700"
            >
              {area} · {treinamentosInternos.filter((t) => t.area === area).length}
            </a>
          ))}
        </nav>

        {AREAS.map((area) => (
          <section key={area} id={`area-${area}`} className="mt-8 scroll-mt-32">
            <h2 className="text-lg font-semibold">{area}</h2>
            <ul className="mt-3 grid gap-5 md:grid-cols-2">
              {treinamentosInternos.filter((t) => t.area === area).map((t) => {
                const lista = indicados.get(t.id) ?? [];
                const ocupacao = Math.min(100, (lista.length / t.vagasNaTurma) * 100);
                return (
                  <li key={t.id} className={cartao}>
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono dark:bg-zinc-800">{t.id}</span>
                      <span>Turma {formatarData(t.proximaTurma)} · {t.cargaHoras}h</span>
                    </div>
                    <h3 className={`${tituloCartao} mt-2`}>{t.nome}</h3>
                    {t.cobre.length > 0 ? (
                      <p className="mt-1 text-xs text-zinc-500">Cobre {t.cobre.map((r) => requisitos[r].nome).join(", ")}</p>
                    ) : (
                      <p className="mt-1 text-xs text-zinc-500">{t.descricao}</p>
                    )}
                    <div className="mt-4 flex justify-between text-xs text-zinc-500">
                      <span>Indicados pelo sistema</span>
                      <span className="tabular-nums">{lista.length} / {t.vagasNaTurma} vagas</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div className="h-full rounded-full bg-violet-500" style={{ width: `${ocupacao}%` }} />
                    </div>
                    {lista.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
                        {lista.map((i) => (
                          <li key={`${i.candidato}${i.vaga}`}>
                            <Link
                              href={`/candidato/${i.candidato}`}
                              className="rounded-full border border-zinc-200 px-2 py-0.5 hover:border-amber-400 dark:border-zinc-700"
                            >
                              {i.nome} · {i.vaga}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section className={`${cartao} mt-8`}>
          <h2 className={tituloCartao}>Cursos externos</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-zinc-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Curso</th>
                  <th className="py-2 pr-3 font-medium">Instituição</th>
                  <th className="py-2 pr-3 font-medium">Cobre</th>
                  <th className="py-2 pr-3 font-medium">Carga</th>
                  <th className="py-2 font-medium">Modalidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {cursosExternos.map((c) => (
                  <tr key={c.nome}>
                    <td className="py-2 pr-3">{c.nome}</td>
                    <td className="py-2 pr-3 text-zinc-500">{c.instituicao}</td>
                    <td className="py-2 pr-3">{c.cobre.map((r) => requisitos[r].nome).join(", ")}</td>
                    <td className="py-2 pr-3 tabular-nums">{c.cargaHoras}h</td>
                    <td className="py-2">{c.modalidade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
