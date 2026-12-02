# 07: Mapa

**What to build:** Na Tela 2, um mapa ao lado do ranking mostra a fábrica 🏭, as casas dos Candidatos com pinos coloridos pela Situação de transporte, as **Linhas** como traços coloridos e as **Paradas**. Clicar num Candidato no ranking destaca a casa dele e a Linha que ele usaria.

Leaflet com tiles do OpenStreetMap, carregado só no cliente.

**Blocked by:** 03

**Status:** resolved

- [x] Mapa centrado na região do Vale do Sinos com fábrica, casas, linhas e paradas
- [x] Cor do pino segue Viável / Apertado / Inviável
- [x] Clique no candidato destaca casa + linha
- [x] Página carrega sem erro de renderização no servidor
- [x] Deploy atualizado

## Comments

- Resolvido. Mapa à direita do ranking (em telas menores, aparece acima). Clicar no card ou no pino destaca a casa e a linha usada (ida no turno principal, senão a do turno sugerido, senão a da parada mais próxima) e enquadra casa + fábrica. Linha que não passa na fábrica (L08) aparece tracejada. O mapa mostra só os candidatos que passam nos filtros.
