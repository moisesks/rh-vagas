/** Login simulado: só marca no navegador que a pessoa "entrou". Não há autenticação. */
export const CHAVE_SESSAO = "vqc:sessao";

export function temSessao(): boolean {
  try {
    return Boolean(window.localStorage.getItem(CHAVE_SESSAO));
  } catch {
    // Sem acesso ao armazenamento (modo privado restrito): não bloqueia a navegação.
    return true;
  }
}
