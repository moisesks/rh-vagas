import type { Compatibilidade } from "@/lib/avaliacao";
import type { Situacao } from "@/lib/transporte";

const base = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap";

const TRANSPORTE: Record<Situacao, string> = {
  Viável: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  Apertado: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  Inviável: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
};
const ICONE_TRANSPORTE: Record<Situacao, string> = { Viável: "✅", Apertado: "⚠️", Inviável: "❌" };

export function SeloTransporte({ situacao }: { situacao: Situacao }) {
  return <span className={`${base} ${TRANSPORTE[situacao]}`}>{ICONE_TRANSPORTE[situacao]} {situacao}</span>;
}

const COMPAT: Record<Compatibilidade, { classe: string; icone: string }> = {
  Compatível: { classe: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200", icone: "✅" },
  Realocável: { classe: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200", icone: "🔁" },
  "Sem disponibilidade": { classe: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200", icone: "⚠️" },
  Incompatível: { classe: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200", icone: "❌" },
};

export function SeloCompatibilidade({ valor, prefixo }: { valor: Compatibilidade; prefixo?: string }) {
  return (
    <span className={`${base} ${COMPAT[valor].classe}`}>
      {COMPAT[valor].icone} {prefixo ? `${prefixo} · ` : ""}{valor}
    </span>
  );
}

export function Chip({ children, tom = "neutro" }: { children: React.ReactNode; tom?: "neutro" | "alerta" | "destaque" }) {
  const tons = {
    neutro: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    alerta: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    destaque: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
  };
  return <span className={`${base} ${tons[tom]}`}>{children}</span>;
}
