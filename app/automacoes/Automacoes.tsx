"use client";

import { useState } from "react";
import { COR_GATILHO } from "@/app/_components/coresPonto";
import { cartao, tituloCartao } from "@/app/_components/ui";
import { useAutomacoes } from "@/app/_components/useAutomacoes";
import { usePerfil } from "@/app/_components/usePerfil";
import { AGENTE_RODOU_EM, colaboradores, DIA_DO_ESPELHO, EMAIL_RH, leitores, passagens } from "@/data/ponto";
import {
  DESTINATARIOS,
  espelhoDoDia,
  GATILHOS,
  rodarAutomacoes,
  type Automacao,
  type Destinatario,
  type Gatilho,
} from "@/lib/ponto";
import { formatarData } from "@/lib/texto";

const espelhos = colaboradores.map((c) => espelhoDoDia(c, DIA_DO_ESPELHO, passagens, leitores));
const setores = [...new Set(colaboradores.map((c) => c.setor))].sort();
const ORDEM_DESTINATARIOS = Object.keys(DESTINATARIOS) as Destinatario[];
const campo =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950";

const testar = (a: Automacao) => rodarAutomacoes([{ ...a, ativa: true }], espelhos, AGENTE_RODOU_EM, EMAIL_RH);

function novaAutomacao(lista: Automacao[]): Automacao {
  const n = Math.max(0, ...lista.map((a) => Number(a.id.replace(/\D/g, "")) || 0)) + 1;
  return {
    id: `A${n}`,
    nome: "Nova automação",
    ativa: true,
    gatilho: "SAIDA_NAO_BATIDA",
    minutos: GATILHOS.SAIDA_NAO_BATIDA.padraoMin,
    setor: null,
    destinatarios: ["colaborador"],
  };
}

function Frase({ a }: { a: Automacao }) {
  const para = a.destinatarios.map((d) => DESTINATARIOS[d]);
  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Quando</span> {GATILHOS[a.gatilho].quando(a.minutos)}
      {a.setor && <> Só no setor {a.setor}.</>}
      <br />
      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Então</span>{" "}
      {para.length === 0 ? (
        <span className="text-red-600">nenhuma ação escolhida.</span>
      ) : (
        <>
          envia e-mail para {para[0]}
          {para.length > 1 && `, com cópia para ${para.slice(1).join(" e ")}`}.
        </>
      )}
    </p>
  );
}

function Editor({
  inicial,
  aoSalvar,
  aoCancelar,
}: {
  inicial: Automacao;
  aoSalvar: (a: Automacao) => void;
  aoCancelar: () => void;
}) {
  const [a, setA] = useState(inicial);
  const g = GATILHOS[a.gatilho];
  const previa = testar(a);

  const alternarDestinatario = (d: Destinatario) =>
    setA({
      ...a,
      destinatarios: a.destinatarios.includes(d)
        ? a.destinatarios.filter((x) => x !== d)
        : ORDEM_DESTINATARIOS.filter((x) => x === d || a.destinatarios.includes(x)),
    });

  return (
    <form
      className="mt-3 space-y-4"
      onSubmit={(ev) => {
        ev.preventDefault();
        aoSalvar({ ...a, nome: a.nome.trim() || g.titulo });
      }}
    >
      <label className="block text-sm">
        <span className="font-medium">Nome</span>
        <input className={`${campo} mt-1`} value={a.nome} onChange={(e) => setA({ ...a, nome: e.target.value })} />
      </label>

      <fieldset className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Gatilho: quando</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="font-medium">O que aconteceu no ponto</span>
            <select
              className={`${campo} mt-1`}
              value={a.gatilho}
              onChange={(e) => {
                const gatilho = e.target.value as Gatilho;
                setA({ ...a, gatilho, minutos: GATILHOS[gatilho].padraoMin });
              }}
            >
              {(Object.keys(GATILHOS) as Gatilho[]).map((k) => (
                <option key={k} value={k}>
                  {GATILHOS[k].titulo}
                </option>
              ))}
            </select>
          </label>
          {g.parametro && (
            <label className="block text-sm">
              <span className="font-medium">{g.parametro}</span>
              <input
                type="number"
                min={0}
                max={600}
                className={`${campo} mt-1`}
                value={a.minutos}
                onChange={(e) => setA({ ...a, minutos: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
              />
            </label>
          )}
          <label className="block text-sm">
            <span className="font-medium">Setor</span>
            <select
              className={`${campo} mt-1`}
              value={a.setor ?? ""}
              onChange={(e) => setA({ ...a, setor: e.target.value || null })}
            >
              <option value="">Todos os setores</option>
              {setores.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-zinc-500">{g.quando(a.minutos)}</p>
      </fieldset>

      <fieldset className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">Ação: então</legend>
        <p className="text-sm font-medium">Enviar e-mail para</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ORDEM_DESTINATARIOS.map((d) => (
            <label
              key={d}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                a.destinatarios.includes(d)
                  ? "border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40"
                  : "border-zinc-200 dark:border-zinc-700"
              }`}
            >
              <input type="checkbox" checked={a.destinatarios.includes(d)} onChange={() => alternarDestinatario(d)} />
              {DESTINATARIOS[d]}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          O primeiro marcado (nesta ordem) vai no &quot;Para&quot;, os outros em cópia.
        </p>
      </fieldset>

      <div className="rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-950">
        <p className="font-medium">
          Teste com {formatarData(DIA_DO_ESPELHO)}: {previa.length} e-mail{previa.length === 1 ? "" : "s"}
        </p>
        <ul className="mt-1 space-y-1 text-xs text-zinc-500">
          {previa.map((m, i) => (
            <li key={i}>
              {m.assunto} → {m.para}
              {m.cc.length > 0 && ` (cc ${m.cc.join(", ")})`}
            </li>
          ))}
          {previa.length === 0 && <li>Ninguém cairia nesta automação no dia de exemplo.</li>}
        </ul>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={a.destinatarios.length === 0}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={aoCancelar}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:border-zinc-400 dark:border-zinc-700"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function Automacoes() {
  const { automacoes, salvar, restaurar, alterado } = useAutomacoes();
  const { permissoes } = usePerfil();
  const pode = permissoes.editarAutomacoes;
  const [editando, setEditando] = useState<{ automacao: Automacao; nova: boolean } | null>(null);

  const trocar = (a: Automacao) => salvar(automacoes.map((x) => (x.id === a.id ? a : x)));
  const total = rodarAutomacoes(automacoes, espelhos, AGENTE_RODOU_EM, EMAIL_RH).length;

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {pode ? (
          <>
            <button
              onClick={() => setEditando({ automacao: novaAutomacao(automacoes), nova: true })}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
            >
              + Nova automação
            </button>
            {alterado && (
              <button
                onClick={() => {
                  restaurar();
                  setEditando(null);
                }}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:border-zinc-400 dark:border-zinc-700"
              >
                Restaurar padrão
              </button>
            )}
          </>
        ) : (
          <p className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
            Só leitura: apenas o RH (perfil Recrutador) cria e muda automações.
          </p>
        )}
        <p className="text-sm text-zinc-500">
          {automacoes.filter((a) => a.ativa).length} de {automacoes.length} ligadas · {total} e-mails em{" "}
          {formatarData(DIA_DO_ESPELHO)}
        </p>
      </div>

      <ul className="mt-6 grid gap-5 lg:grid-cols-2">
        {editando?.nova && (
          <li className={`${cartao} ring-2 ring-amber-400`}>
            <h2 className={tituloCartao}>Nova automação</h2>
            <Editor
              inicial={editando.automacao}
              aoSalvar={(a) => {
                salvar([...automacoes, a]);
                setEditando(null);
              }}
              aoCancelar={() => setEditando(null)}
            />
          </li>
        )}
        {automacoes.map((a) => {
          const emEdicao = editando && !editando.nova && editando.automacao.id === a.id;
          const disparos = testar(a).length;
          return (
            <li key={a.id} className={`${cartao} ${emEdicao ? "ring-2 ring-amber-400" : ""} ${a.ativa ? "" : "opacity-70"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${COR_GATILHO[a.gatilho]}`}>
                    {GATILHOS[a.gatilho].titulo}
                  </span>
                  <h2 className={`${tituloCartao} mt-2`}>{a.nome}</h2>
                </div>
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-zinc-500">
                  {a.ativa ? "Ligada" : "Desligada"}
                  <input
                    type="checkbox"
                    role="switch"
                    className="peer sr-only"
                    checked={a.ativa}
                    disabled={!pode}
                    onChange={() => trocar({ ...a, ativa: !a.ativa })}
                  />
                  <span className="relative h-6 w-11 rounded-full bg-zinc-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-amber-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400 peer-disabled:cursor-not-allowed dark:bg-zinc-700" />
                </label>
              </div>

              {emEdicao ? (
                <Editor
                  key={a.id}
                  inicial={a}
                  aoSalvar={(nova) => {
                    trocar(nova);
                    setEditando(null);
                  }}
                  aoCancelar={() => setEditando(null)}
                />
              ) : (
                <>
                  <Frase a={a} />
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-xs text-zinc-500">
                      Em {formatarData(DIA_DO_ESPELHO)}: {disparos} e-mail{disparos === 1 ? "" : "s"}
                    </span>
                    {pode && (
                      <span className="flex gap-2">
                        <button
                          onClick={() => setEditando({ automacao: a, nova: false })}
                          className="rounded-lg border border-zinc-300 px-3 py-1 hover:border-amber-400 dark:border-zinc-700"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Excluir a automação "${a.nome}"?`)) salvar(automacoes.filter((x) => x.id !== a.id));
                          }}
                          className="rounded-lg border border-zinc-300 px-3 py-1 text-red-700 hover:border-red-400 dark:border-zinc-700 dark:text-red-400"
                        >
                          Excluir
                        </button>
                      </span>
                    )}
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
