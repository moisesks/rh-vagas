import { Cabecalho } from "@/app/_components/Cabecalho";
import { Automacoes } from "./Automacoes";

export default function AutomacoesPage() {
  return (
    <>
      <Cabecalho aba="automacoes" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Automações</h1>
        <p className="mt-1 text-zinc-500">
          Escolha um gatilho (o que aconteceu no ponto) e a ação (quem recebe o e-mail). O agente de ponto roda as
          automações ligadas no fim do dia.
        </p>
        <Automacoes />
      </main>
    </>
  );
}
