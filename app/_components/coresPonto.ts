import type { Gatilho } from "@/lib/ponto";

/** Cor do selo de cada gatilho: vermelho falta registro, âmbar fora do combinado, violeta hora extra. */
export const COR_GATILHO: Record<Gatilho, string> = {
  SAIDA_NAO_BATIDA: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  SEM_PONTO: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  CAFE_DEPOIS_DO_PONTO: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  ATRASO: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  HORA_EXTRA: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
};
