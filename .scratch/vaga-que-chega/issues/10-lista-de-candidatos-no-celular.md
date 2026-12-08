# 10: Lista de candidatos mais larga que a tela no celular

**Status:** resolved
**Blocked by:** None

Na página Candidatos, numa tela de 390 px a página fica com 520 px de largura e aparece rolagem lateral. Quem estoura é a lista de candidatos, não o cabeçalho.

- [x] A página Candidatos não rola para o lado em 390 px

## Comments

- Causa: colunas de grid sem `minmax(0, 1fr)` crescem até o conteúdo. Corrigido em `app/candidatos/ListaCandidatos.tsx`; a mesma correção foi aplicada na seção de ponto dos Relatórios. Nenhuma página rola para o lado em 390 px.
