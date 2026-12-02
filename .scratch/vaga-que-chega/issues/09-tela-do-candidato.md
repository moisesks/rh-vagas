# 09: Tela do candidato

**What to build:** Clicar no nome de um Candidato abre a página dele: dados, cursos, turnos em que está disponível, as Vagas ranqueadas pelo Score dele (ranking reverso), a matriz turno × transporte (✅/⚠️/❌ para ida e volta em cada turno) e "o que falta" para cada Vaga, com o Treinamento interno primeiro e o Curso externo depois.

**Blocked by:** 04, 05

**Status:** resolved

- [x] Página do candidato acessível a partir do ranking
- [x] Vagas ordenadas pelo Score do candidato
- [x] Matriz turno × transporte para os 3 turnos
- [x] "O que falta" por Vaga com treinamento interno antes do curso externo
- [x] Deploy atualizado

## Comments

- Resolvido. Página /candidato/[id] com dados, matriz turno × transporte (ida, volta, situação, detalhe e volta noturna), vagas abertas ranqueadas pelo score do candidato e "o que falta" por vaga (turno sugerido, treinamento interno antes do curso externo). O nome do candidato é link no ranking da vaga e na aba Candidatos.
