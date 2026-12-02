# 04: Compatibilidade de turno e realocação

**What to build:** Cada Candidato mostra a disponibilidade dele × o turno da Vaga e a **Compatibilidade de turno**: Compatível, Realocável, Sem disponibilidade ou Incompatível, decidida nessa ordem. O Realocável vem com a sugestão "Oferecer o 2º turno: chega com a Linha 40 às 13:35". Aparece o **Score potencial** ao lado do Score, usando o melhor **Turno alternativo**. Os cards da Tela 1 passam a mostrar "compatíveis / total".

**Blocked by:** 03

**Status:** resolved

- [x] Transporte calculado para cada turno da Vaga (principal e alternativos); Apertado conta como "consegue chegar"
- [x] Testes do módulo de avaliação: C1 Compatível e no topo da V1; C2 Realocável na V1 com Score potencial bem acima do Score; C6 Sem disponibilidade na V1; C7 Incompatível
- [x] Sugestão de turno alternativo visível na linha do candidato
- [x] Contador de compatíveis nos cards da Tela 1
- [x] Deploy atualizado

## Comments

- Resolvido. C2 Realocável na V1 (58 → 88), C6 Sem disponibilidade, C7 Incompatível, C4 Compatível na V2.
- Junto com este ticket, a pedido do usuário: visual novo com abas Vagas e Candidatos, termo Candidatura (dados fictícios em cada candidato) e painel de filtros (nível de ensino, distância até a parada, turnos disponíveis, vaga aberta, só quem se candidatou) na aba Candidatos e no ranking da vaga.
