"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { candidatos } from "@/data/candidatos";
import { rotaInicial, rotaPermitida, type Perfil } from "@/lib/perfil";
import { salvarTexto } from "@/app/_components/armazenamento";
import { CHAVE_SESSAO } from "@/app/_components/sessao";
import { usePerfil } from "@/app/_components/usePerfil";

const campo =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400";

export function FormLogin() {
  const { perfil, mudar } = usePerfil();
  const router = useRouter();
  const [entrando, setEntrando] = useState(false);

  const valor = perfil.tipo === "candidato" ? `candidato:${perfil.candidatoId}` : perfil.tipo;
  function escolher(v: string) {
    const novo: Perfil = v.startsWith("candidato:")
      ? { tipo: "candidato", candidatoId: v.split(":")[1] }
      : { tipo: v as "recrutador" | "gestor" };
    mudar(novo);
  }

  function continuar(e: FormEvent) {
    e.preventDefault();
    setEntrando(true);
    salvarTexto(CHAVE_SESSAO, JSON.stringify({ desde: new Date().toISOString() }));
    // Volta para a página que pediu login, se o perfil puder abri-la.
    const volta = new URLSearchParams(window.location.search).get("volta");
    const destino =
      volta && volta.startsWith("/") && !volta.startsWith("//") && volta !== "/login" && !rotaPermitida(perfil, volta)
        ? volta
        : rotaInicial(perfil);
    router.push(destino);
  }

  return (
    <form
      onSubmit={continuar}
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h1 className="text-xl font-semibold tracking-tight">Entrar</h1>
      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
        Login simulado: escolha o perfil e clique em <strong>Continuar</strong>. Num sistema real aqui entraria o login da empresa.
      </div>

      <label className="mt-5 block text-sm font-medium">
        Usuário
        <input className={campo} value="demo@empresa-ficticia.com.br" readOnly aria-readonly />
      </label>
      <label className="mt-3 block text-sm font-medium">
        Senha
        <input className={campo} type="password" value="demonstracao" readOnly aria-readonly />
      </label>

      <label className="mt-3 block text-sm font-medium">
        Entrar como
        <select
          value={valor}
          onChange={(e) => escolher(e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="recrutador">Recrutador</option>
          <option value="gestor">Gestor (aprova hora extra)</option>
          <optgroup label="Candidato">
            {candidatos.map((c) => (
              <option key={c.id} value={`candidato:${c.id}`}>
                {c.nome}
              </option>
            ))}
          </optgroup>
        </select>
      </label>

      <button
        type="submit"
        disabled={entrando}
        className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
      >
        {entrando ? "Entrando…" : "Continuar"}
      </button>
    </form>
  );
}
