import { Cabecalho } from "@/app/_components/Cabecalho";
import { DIA_DO_ESPELHO } from "@/data/ponto";
import { formatarData } from "@/lib/texto";
import { ConteudoPonto } from "./ConteudoPonto";

export default function PontoPage() {
  return (
    <>
      <Cabecalho aba="ponto" />
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Controle de ponto</h1>
        <p className="mt-1 text-zinc-500">
          Onde cada crachá passou em {formatarData(DIA_DO_ESPELHO)}: catracas das portarias, relógios de ponto dos prédios e
          refeitório.
        </p>
        <ConteudoPonto />
      </main>
    </>
  );
}
