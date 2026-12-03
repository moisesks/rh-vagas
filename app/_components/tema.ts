export type Tema = "claro" | "escuro" | "sistema";

export const CHAVE_TEMA = "vqc:tema";

export function lerTema(texto: string | null): Tema {
  return texto === "claro" || texto === "escuro" ? texto : "sistema";
}

/**
 * Script que roda antes da primeira pintura: põe a classe `dark` no <html>
 * conforme a escolha salva (ou a preferência do sistema), evitando o "flash".
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem(${JSON.stringify(CHAVE_TEMA)});var e=t==="escuro"||(t!=="claro"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",e)}catch(_){}})()`;
