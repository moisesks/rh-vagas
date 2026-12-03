import type { Metadata } from "next";
import { empresa } from "@/data/empresa";
import { SeletorTema } from "@/app/_components/SeletorTema";
import { FormLogin } from "./FormLogin";

export const metadata: Metadata = { title: "Entrar · Vaga que Chega" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4">
        <SeletorTema />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-500 text-xl">🚌</span>
          <div className="leading-tight">
            <p className="text-lg font-semibold">Vaga que Chega</p>
            <p className="text-sm text-zinc-500">ERP de RH · {empresa.nome}</p>
          </div>
        </div>
        <FormLogin />
        <p className="mt-6 text-center text-xs text-zinc-500">Protótipo com dados fictícios. Nenhuma senha é verificada ou guardada.</p>
      </div>
    </main>
  );
}
