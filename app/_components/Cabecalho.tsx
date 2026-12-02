import Link from "next/link";
import { empresa } from "@/data/empresa";

type Aba = "vagas" | "candidatos";

const ABAS: { id: Aba; rotulo: string; href: string }[] = [
  { id: "vagas", rotulo: "Vagas", href: "/" },
  { id: "candidatos", rotulo: "Candidatos", href: "/candidatos" },
];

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
        <nav className="flex gap-1 self-stretch">
          {ABAS.map((a) => (
            <Link
              key={a.id}
              href={a.href}
              className={`flex items-center border-b-2 px-3 text-sm font-medium transition sm:px-4 ${
                a.id === aba
                  ? "border-amber-500 text-zinc-900 dark:text-zinc-50"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              {a.rotulo}
            </Link>
          ))}
        </nav>
        <span className="ml-auto hidden rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 sm:block dark:bg-zinc-900">
          Protótipo · dados fictícios
        </span>
      </div>
    </header>
  );
}
