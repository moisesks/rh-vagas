"use client";

import { useState } from "react";
import { pesos } from "@/config/pesos";
import { empresa, turnos } from "@/data/empresa";
import { ROTULO_PERFIL } from "@/lib/perfil";
import { salvarTexto } from "@/app/_components/armazenamento";
import { SeletorTema } from "@/app/_components/SeletorTema";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { usePerfil } from "@/app/_components/usePerfil";
import { useStatusIa } from "@/app/_components/useStatusIa";

const CHAVES_LOCAIS = ["vqc:candidaturas"];
const ROTULO_PESO: Record<string, string> = {
  qualificacao: "Qualificação",
  experiencia: "Experiência",
  transporte: "Transporte",
  proximidade: "Proximidade",
};

export function Configuracoes() {
  const { perfil } = usePerfil();
  const status = useStatusIa();
  const [limpo, setLimpo] = useState(false);

  const linha = "flex items-center justify-between gap-4 py-3";

  return (
    <div className="mt-6 space-y-6">
      <section className={cartao}>
        <h2 className={tituloCartao}>Preferências</h2>
        <div className="mt-2 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
          <div className={linha}>
            <span>Tema</span>
            <SeletorTema />
          </div>
          <div className={linha}>
            <span>Perfil atual (simulado)</span>
            <span className="text-zinc-500">{ROTULO_PERFIL[perfil.tipo]}</span>
          </div>
          <div className={linha}>
            <span>
              Dados salvos neste navegador
              <span className="block text-xs text-zinc-500">Candidaturas registradas pelo recrutador.</span>
            </span>
            <button
              type="button"
              onClick={() => {
                CHAVES_LOCAIS.forEach((c) => salvarTexto(c, null));
                setLimpo(true);
              }}
              className="shrink-0 rounded-md border border-zinc-200 px-2.5 py-1 text-xs hover:border-rose-400 dark:border-zinc-700"
            >
              {limpo ? "Limpo ✓" : "Restaurar exemplo"}
            </button>
          </div>
        </div>
      </section>

      <section className={cartao}>
        <h2 className={tituloCartao}>Integração de IA (NVIDIA)</h2>
        <div className="mt-2 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
          <div className={linha}>
            <span>Situação</span>
            <span className={status?.configurado ? "text-emerald-600" : "text-zinc-500"}>
              {status === null ? "verificando…" : status.configurado ? "Conectada" : "Modo simulado (sem chave)"}
            </span>
          </div>
          <div className={linha}>
            <span>Modelo</span>
            <span className="break-all text-right font-mono text-xs text-zinc-500">{status?.modelo ?? "—"}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          A chave fica só no servidor, na variável de ambiente <code>NVIDIA_API_KEY</code> da Vercel. Ela nunca é enviada ao
          navegador. Para trocar o modelo, use <code>NVIDIA_MODELO</code>.
        </p>
      </section>

      <section className={cartao}>
        <h2 className={tituloCartao}>Empresa</h2>
        <dl className="mt-2 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
          <div className={linha}>
            <dt>Razão social</dt>
            <dd className="text-zinc-500">{empresa.nome}</dd>
          </div>
          <div className={linha}>
            <dt>Cidade</dt>
            <dd className="text-zinc-500">{empresa.cidade}</dd>
          </div>
          {Object.values(turnos).map((t) => (
            <div key={t.id} className={linha}>
              <dt>{t.id}</dt>
              <dd className="tabular-nums text-zinc-500">{t.entrada}–{t.saida}</dd>
            </div>
          ))}
          <div className={linha}>
            <dt>Pesos padrão do score</dt>
            <dd className="text-right text-xs text-zinc-500">
              {Object.entries(pesos)
                .map(([k, v]) => `${ROTULO_PESO[k] ?? k} ${Math.round(Number(v) * 100)}%`)
                .join(" · ")}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
