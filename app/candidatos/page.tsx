import { Cabecalho } from "@/app/_components/Cabecalho";
import { candidatos } from "@/data/candidatos";
import { vagas } from "@/data/vagas";
import { avaliarCandidato } from "@/lib/avaliacao";
import { paradaMaisProxima } from "@/lib/transporte";
import { ListaCandidatos, type CartaoCandidato } from "./ListaCandidatos";

export default function CandidatosPage() {
  const abertas = vagas.filter((v) => v.status === "ABERTA");
  const cartoes: CartaoCandidato[] = candidatos.map((c) => {
    const parada = paradaMaisProxima(c);
    return {
      candidato: c,
      parada: parada ? { nome: parada.parada.nome, linha: parada.linha.nome, distanciaM: parada.distanciaM } : null,
      porVaga: abertas.map((v) => {
        const a = avaliarCandidato(v, c);
        return { vagaId: v.id, cargo: v.cargo, compatibilidade: a.compatibilidade, score: a.score, scorePotencial: a.scorePotencial };
      }),
    };
  });

  return (
    <>
      <Cabecalho aba="candidatos" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Banco de candidatos</h1>
        <p className="mt-1 text-zinc-500">
          Filtre por nível de ensino, distância até a parada, turnos, vaga aberta e candidaturas.
        </p>
        <ListaCandidatos cartoes={cartoes} vagas={abertas.map((v) => ({ id: v.id, cargo: v.cargo }))} />
      </main>
    </>
  );
}
