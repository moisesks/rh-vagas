"use client";

import { useSyncExternalStore } from "react";

const EVENTO = "vqc-armazenamento";

function assinar(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

/** Texto salvo no navegador (localStorage). No servidor e na primeira renderização vale null. */
export function useTextoSalvo(chave: string): string | null {
  return useSyncExternalStore(
    assinar,
    () => {
      try {
        return window.localStorage.getItem(chave);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

export function salvarTexto(chave: string, valor: string | null) {
  try {
    if (valor === null) window.localStorage.removeItem(chave);
    else window.localStorage.setItem(chave, valor);
  } catch {
    /* modo privado ou cota cheia: segue sem salvar */
  }
  window.dispatchEvent(new Event(EVENTO));
}
