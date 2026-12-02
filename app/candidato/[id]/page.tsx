import Link from "next/link";
import { notFound } from "next/navigation";
import { SoParaEquipe } from "@/app/_components/SoParaEquipe";
import { Cabecalho } from "@/app/_components/Cabecalho";
import { Chip, SeloCompatibilidade, SeloTransporte } from "@/app/_components/Selos";
import { candidatos } from "@/data/candidatos";
import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import { matrizTurnos, vagasDoCandidato, type Sinal } from "@/lib/candidato";
import {
  formatarMeses,
  listarTurnos,
  textoSugestaoCurso,
  textoSugestaoTurno,
} from "@/lib/texto";
import { paradaMaisProxima } from "@/lib/transporte";

// MVP: a rota ainda não adota navegação instantânea (params fora de <Suspense>).
export const instant = false;

export function generateStaticParams() {
  return candidatos.map((c) => ({ id: c.id }));
}

const ICONE: Record<Sinal, string> = { ok: "✅", atencao: "⚠️", nao: "❌" };

export default async function CandidatoPage({ params }: PageProps<"/candidato/[id]">) {
  const { id } = await params;
  const candidato = candidatos.find((c) => c.id === id);
  if (!candidato) notFound();

  const matriz = matrizTurnos(candidato);
  const avaliacoes = vagasDoCandidato(candidato);
  const parada = paradaMaisProxima(candidato);
  const meses = candidato.experiencias.reduce((s, e) => s + e.meses, 0);

  const card = "rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
  const titulo = "mb-4 text-lg font-semibold";

  return (
    <>
      <Cabecalho aba="candidatos" />
      <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
        <SoParaEquipe>
          <Link href="/candidatos" className="text-sm text-zinc-500 hover:text-amber-700">← Banco de candidatos</Link>
        </SoParaEquipe>

        <section className={`${card} mt-4`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-500">
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono dark:bg-zinc-800">{candidato.id}</span>
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">{candidato.nome}</h1>
              <p className="mt-1 text-sm text-zinc-500">
                {candidato.cidade} · {candidato.bairro}
              </p>
            </div>
            <Chip>{candidato.escolaridade}</Chip>
          </div>
          <dl className="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            <p>🕐 Disponível: {listarTurnos(candidato.turnosDisponiveis)}</p>
            <p>🚏 {parada ? textoParadaCandidato(parada) : "Sem linha que passe na fábrica"}</p>
            <p>💼 {formatarMeses(meses)} de experiência: {candidato.experiencias.map((e) => `${e.cargo} (${formatarMeses(e.meses)})`).join(", ")}</p>
            <p className="flex flex-wrap items-center gap-1.5">
              🎓
              {candidato.cursos.length ? (
                candidato.cursos.map((r) => <Chip key={r}>{requisitos[r].nome}</Chip>)
              ) : (
                <span className="text-zinc-500">Nenhum curso</span>
              )}
            </p>
            <p>📨 Candidaturas: {candidato.candidaturas.length ? candidato.candidaturas.join(", ") : "nenhuma"}</p>
          </dl>
        </section>

        <section className={`${card} mt-6`}>
          <h2 className={titulo}>Turno × transporte</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="pb-2 font-semibold">Turno</th>
                  <th className="pb-2 font-semibold">Disponível</th>
                  <th className="pb-2 text-center font-semibold">Ida</th>
                  <th className="pb-2 text-center font-semibold">Volta</th>
                  <th className="pb-2 font-semibold">Situação</th>
                  <th className="pb-2 font-semibold">Detalhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {matriz.map((l) => (
                  <tr key={l.turno}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{l.turno}</p>
                      <p className="text-xs text-zinc-500">{turnos[l.turno].entrada}–{turnos[l.turno].saida}</p>
                    </td>
                    <td className="py-3 pr-4">{l.disponivel ? "✅ Sim" : "— Não marcou"}</td>
                    <td className="py-3 text-center text-lg">{ICONE[l.ida]}</td>
                    <td className="py-3 text-center text-lg">{ICONE[l.volta]}</td>
                    <td className="py-3 pr-4"><SeloTransporte situacao={l.transporte.situacao} /></td>
                    <td className="py-3 text-zinc-600 dark:text-zinc-400">
                      {l.transporte.ida
                        ? `${textoTransporte2(l.transporte)}`
                        : l.transporte.motivos.join(" · ")}
                      {l.transporte.volta?.naPorta && (
                        <span className="block text-xs">🌙 Volta {l.transporte.volta.partida} · desembarque na porta</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6">
          <h2 className={titulo}>Vagas para {candidato.nome.split(" ")[0]}</h2>
          <ol className="space-y-4">
            {avaliacoes.map(({ vaga, avaliacao: a }, i) => {
              const sugestao = textoSugestaoTurno(a);
              return (
                <li key={vaga.id} className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-zinc-500">
                        #{i + 1} · {vaga.id} · {vaga.setor} · {vaga.turnoPrincipal}
                      </p>
                      <Link href={`/vaga/${vaga.id}`} className="text-lg font-semibold hover:text-amber-700">
                        {vaga.cargo}
                      </Link>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <SeloCompatibilidade valor={a.compatibilidade} />
                        <SeloTransporte situacao={a.transporte.situacao} />
                        {candidato.candidaturas.includes(vaga.id) && <Chip tom="destaque">📨 Candidatou-se</Chip>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-semibold tabular-nums">{a.score}</p>
                      <p className="text-xs text-zinc-500">score</p>
                      {a.scorePotencial > a.score && (
                        <p className="mt-1 text-sm font-medium text-sky-700 dark:text-sky-300">→ {a.scorePotencial} potencial</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">O que falta</p>
                    {a.sugestoesCurso.length === 0 && !sugestao ? (
                      <p className="text-emerald-700 dark:text-emerald-300">✅ Nada: atende todos os requisitos e chega no turno.</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {sugestao && <li>💡 {sugestao}</li>}
                        {a.sugestoesCurso.map((s) => (
                          <li key={s.requisito}>
                            {s.interno ? "🏭" : s.externo ? "📚" : "—"} {textoSugestaoCurso(s)}
                            {!s.obrigatorio && <span className="ml-1 text-xs text-zinc-500">(desejável)</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </>
  );
}

function textoParadaCandidato(p: NonNullable<ReturnType<typeof paradaMaisProxima>>): string {
  return `Parada a ${p.distanciaM} m · ${p.linha.nome}`;
}

function textoTransporte2(t: ReturnType<typeof matrizTurnos>[number]["transporte"]): string {
  const ida = t.ida!;
  const partes = [ida.linha.nome, `chega ${ida.chegada}`, `${ida.folgaMin} min de folga`];
  if (t.volta && !t.volta.naPorta) partes.push(`volta ${t.volta.partida}`);
  return partes.join(" · ");
}
