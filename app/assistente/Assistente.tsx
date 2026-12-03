"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { cartao } from "@/app/_components/ui";
import { useStatusIa } from "@/app/_components/useStatusIa";

type Resposta = { texto: string; fonte: "nvidia" | "simulado"; modelo: string };

const SUGESTOES = [
  "Quem tem o melhor custo-benefício de treinamento?",
  "Qual o maior risco de transporte nesta vaga?",
  "Vale abrir a vaga em outro turno?",
];

export function Assistente({ vagas, nomes }: { vagas: { id: string; cargo: string }[]; nomes: Record<string, string> }) {
  const status = useStatusIa();
  const [vagaId, setVagaId] = useState(vagas[0]?.id ?? "");
  const [pergunta, setPergunta] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const [resposta, setResposta] = useState<Resposta | null>(null);

  async function enviar(comPergunta: boolean) {
    setCarregando(true);
    setErro(false);
    try {
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vagaId, pergunta: comPergunta ? pergunta : undefined }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setResposta((await r.json()) as Resposta);
    } catch {
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }

  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    if (pergunta.trim()) enviar(true);
  }

  const codigos = resposta ? [...new Set(resposta.texto.match(/\bC\d+\b/g) ?? [])].filter((c) => nomes[c]) : [];

  return (
    <div className="mt-6 space-y-5">
      <div
        className={`rounded-lg border px-3 py-2 text-sm ${
          status?.configurado
            ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
            : "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        }`}
      >
        {status === null
          ? "Verificando a conexão com a NVIDIA…"
          : status.configurado
            ? `Conectado à NVIDIA · modelo ${status.modelo}`
            : "Modo simulado: a chave da NVIDIA ainda não foi configurada no servidor, então as respostas são montadas pelo próprio sistema."}
      </div>

      <section className={cartao}>
        <label className="block text-sm font-medium">
          Vaga
          <select
            value={vagaId}
            onChange={(e) => {
              setVagaId(e.target.value);
              setResposta(null);
            }}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {vagas.map((v) => (
              <option key={v.id} value={v.id}>
                {v.id} · {v.cargo}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => enviar(false)}
          disabled={carregando}
          className="mt-4 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60 sm:w-auto"
        >
          {carregando ? "Pensando…" : "✨ Fazer triagem da vaga"}
        </button>

        <form onSubmit={aoEnviar} className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <label className="block text-sm font-medium" htmlFor="pergunta">
            Ou pergunte algo sobre esta vaga
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input
              id="pergunta"
              value={pergunta}
              onChange={(e) => setPergunta(e.target.value)}
              maxLength={500}
              placeholder="Ex.: quem chamar se só tenho 2 vagas de entrevista?"
              className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button
              type="submit"
              disabled={carregando || !pergunta.trim()}
              className="rounded-lg border border-violet-300 px-4 py-2 text-sm font-medium text-violet-800 transition hover:bg-violet-50 disabled:opacity-50 dark:border-violet-800 dark:text-violet-200 dark:hover:bg-violet-950"
            >
              Perguntar
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGESTOES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setPergunta(s)}
                className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs text-zinc-600 hover:border-violet-400 dark:border-zinc-700 dark:text-zinc-300"
              >
                {s}
              </button>
            ))}
          </div>
        </form>
      </section>

      {erro && <p className="text-sm text-rose-600">Não foi possível falar com o servidor. Tente de novo.</p>}

      {resposta && (
        <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5 text-violet-950 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            {resposta.fonte === "nvidia" ? `✨ Resposta da IA · ${resposta.modelo}` : "📝 Resposta simulada (sem chave da NVIDIA)"}
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{resposta.texto}</p>
          {codigos.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-1.5 text-xs">
              {codigos.map((c) => (
                <Link
                  key={c}
                  href={`/candidato/${c}`}
                  className="rounded-full bg-white/70 px-2 py-0.5 hover:underline dark:bg-zinc-900/60"
                >
                  {c} = {nomes[c]}
                </Link>
              ))}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
