import Link from "next/link";
import { empresa } from "@/data/empresa";
import { Navegacao } from "./Navegacao";
import { SeletorPerfil } from "./SeletorPerfil";
import { SeletorTema } from "./SeletorTema";

type Aba = "vagas" | "candidatos";


export function Cabecalho({ aba }: { aba: Aba }) {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 sm:gap-8 sm:px-6">
        <Link href="/" className="flex items-center gap-2 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-500 text-lg">🚌</span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold sm:text-base">Vaga que Chega</span>
            <span className="hidden text-xs text-zinc-500 sm:block">{empresa.nome}</span>
          </span>
        </Link>
        <Navegacao aba={aba} />
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 lg:block dark:bg-zinc-900">
            Protótipo · dados fictícios
          </span>
          <SeletorTema />
          <SeletorPerfil />
        </div>
      </div>
    </header>
  );
}
