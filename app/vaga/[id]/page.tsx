import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/app/_components/Cabecalho";
import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";
import { formatarDesejado } from "@/lib/texto";
import { RankingVaga } from "./RankingVaga";

// MVP: a rota ainda não adota navegação instantânea (params fora de <Suspense>).
export const instant = false;

export function generateStaticParams() {
  return vagas.map((v) => ({ id: v.id }));
}

export default async function VagaPage({ params }: PageProps<"/vaga/[id]">) {
  const { id } = await params;
  const vaga = vagas.find((v) => v.id === id);
  if (!vaga) notFound();

  const turno = turnos[vaga.turnoPrincipal];
  const ranking = avaliarVaga(vaga);

  return (
    <>
      <Cabecalho aba="vagas" />
      <main className="mx-auto w-full max-w-[1680px] px-3 py-5 sm:px-6 sm:py-8">
        <Link href="/" className="text-sm text-zinc-500 hover:text-amber-700">← Todas as vagas</Link>

        <section className="mt-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-500">
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono dark:bg-zinc-800">{vaga.id}</span>{" "}
                {vaga.setor}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">{vaga.cargo}</h1>
            </div>
            <dl className="grid grid-cols-3 gap-6 text-sm">
              <div>
                <dt className="text-xs text-zinc-500">Turno</dt>
                <dd className="font-medium">{turno.id}</dd>
                <dd className="text-xs text-zinc-500">{turno.entrada}–{turno.saida}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Alternativos</dt>
                <dd className="font-medium">{vaga.turnosAlternativos.join(", ") || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Experiência</dt>
                <dd className="font-medium">{formatarDesejado(vaga.experienciaDesejadaMeses)}</dd>
              </div>
            </dl>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            {vaga.obrigatorios.map((r) => (
              <span key={r} className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-800 ring-1 ring-red-200 dark:bg-red-950 dark:text-red-200 dark:ring-red-900">
                Obrigatório · {requisitos[r].nome}
              </span>
            ))}
            {vaga.desejaveis.map((r) => (
              <span key={r} className="rounded-full bg-zinc-50 px-3 py-1 text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                Desejável · {requisitos[r].nome}
              </span>
            ))}
          </div>
        </section>

        <RankingVaga vaga={vaga} ranking={ranking} />
      </main>
    </>
  );
}
