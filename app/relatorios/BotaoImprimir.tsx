"use client";

export function BotaoImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium transition hover:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900"
    >
      🖨️ Imprimir / salvar PDF
    </button>
  );
}
