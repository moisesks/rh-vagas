import Link from "next/link";
import { empresa } from "@/data/empresa";
import { BotaoSair } from "./BotaoSair";
import { ExigeLogin } from "./ExigeLogin";
import { Navegacao, type Aba } from "./Navegacao";
import { SeletorPerfil } from "./SeletorPerfil";
import { SeletorTema } from "./SeletorTema";

export function Cabecalho({ aba }: { aba: Aba }) {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <ExigeLogin />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 px-3 sm:gap-x-6 sm:px-6 lg:flex-nowrap">
        <Link href="/painel" className="flex items-center gap-2 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-500 text-lg">🚌</span>
          <span className="whitespace-nowrap leading-tight">
            <span className="block text-sm font-semibold sm:text-base">Vaga que Chega</span>
            <span className="hidden text-xs text-zinc-500 sm:block">{empresa.nome}</span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2 lg:order-last">
          <span className="hidden whitespace-nowrap rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 2xl:block dark:bg-zinc-900">
            Protótipo · dados fictícios
          </span>
          <SeletorTema />
          <SeletorPerfil />
          <BotaoSair />
        </div>
        <div className="order-last flex w-full min-w-0 self-stretch lg:order-none lg:w-auto">
          <Navegacao aba={aba} />
        </div>
      </div>
    </header>
  );
}
