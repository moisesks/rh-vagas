import Link from "next/link";
import { Cabecalho } from "@/app/_components/Cabecalho";
import { turnos } from "@/data/empresa";
import { requisitos } from "@/data/requisitos";
import { vagas } from "@/data/vagas";
import { avaliarVaga } from "@/lib/avaliacao";

export default function VagasPage() {
  const abertas = vagas.filter((v) => v.status === "ABERTA");

  return (
    <>
      <Cabecalho aba="vagas" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Vagas abertas</h1>
        <p className="mt-1 text-zinc-500">
          Cada vaga cruza requisitos, experiência, rota de ônibus e turno de todos os candidatos do banco.
        </p>

        <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {abertas.map((vaga) => {
            const turno = turnos[vaga.turnoPrincipal];
            const ranking = avaliarVaga(vaga);
            const compativeis = ranking.filter((a) => a.compatibilidade === "Compatível").length;
            const realocaveis = ranking.filter((a) => a.compatibilidade === "Realocável").length;
            const candidaturas = ranking.filter((a) => a.candidato.candidaturas.includes(vaga.id)).length;
            const pct = Math.round((compativeis / ranking.length) * 100);
            return (
              <li key={vaga.id}>
                <Link
                  href={`/vaga/${vaga.id}`}
                  className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono dark:bg-zinc-800">{vaga.id}</span>
                    <span>{vaga.setor}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold group-hover:text-amber-700">{vaga.cargo}</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    🕐 {turno.id} · {turno.entrada}–{turno.saida}
                  </p>
                  <p className="mt-3 line-clamp-2 text-xs text-zinc-500">
                    Exige {vaga.obrigatorios.map((r) => requisitos[r].nome).join(", ")}
                  </p>

                  <div className="mt-auto pt-6">
                    <div className="flex items-baseline justify-between">
                      <p className="text-3xl font-semibold tabular-nums">
                        {compativeis}
                        <span className="text-base font-normal text-zinc-400"> / {ranking.length}</span>
                      </p>
                      <p className="text-xs text-zinc-500">✅ compatíveis</p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-3 flex gap-4 text-xs text-zinc-500">
                      <span>🔁 {realocaveis} realocáveis</span>
                      <span>📨 {candidaturas} candidaturas</span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
