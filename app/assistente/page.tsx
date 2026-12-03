import { Cabecalho } from "@/app/_components/Cabecalho";
import { candidatos } from "@/data/candidatos";
import { vagas } from "@/data/vagas";
import { Assistente } from "./Assistente";

export default function AssistentePage() {
  return (
    <>
      <Cabecalho aba="assistente" />
      <main className="mx-auto w-full max-w-4xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">✨ Assistente IA</h1>
        <p className="mt-1 text-zinc-500">
          Triagem e perguntas sobre uma vaga, respondidas por um modelo Nemotron da NVIDIA a partir do ranking que o
          sistema já calculou. A IA recebe só os códigos dos candidatos, sem nomes nem endereços.
        </p>
        <Assistente
          vagas={vagas.filter((v) => v.status === "ABERTA").map((v) => ({ id: v.id, cargo: v.cargo }))}
          nomes={Object.fromEntries(candidatos.map((c) => [c.id, c.nome]))}
        />
      </main>
    </>
  );
}
