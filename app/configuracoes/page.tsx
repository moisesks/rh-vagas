import { Cabecalho } from "@/app/_components/Cabecalho";
import { Configuracoes } from "./Configuracoes";

export default function ConfiguracoesPage() {
  return (
    <>
      <Cabecalho aba="configuracoes" />
      <main className="mx-auto w-full max-w-4xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
        <p className="mt-1 text-zinc-500">Preferências deste navegador e dados da empresa.</p>
        <Configuracoes />
      </main>
    </>
  );
}
