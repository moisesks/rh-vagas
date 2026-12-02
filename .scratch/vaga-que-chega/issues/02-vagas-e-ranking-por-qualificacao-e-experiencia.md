# 02: Vagas e ranking por qualificação e experiência

**What to build:** O recrutador abre a lista de **Vagas** abertas (V1, V2, V3) e entra numa vaga para ver todos os **Candidatos** do banco ranqueados. Cada linha mostra nome, cidade/bairro, a qualificação ("4/5 requisitos — falta NR-12", com o aviso "precisa de curso" quando falta obrigatório) e a experiência relevante ("2a 6m em prensa (desejado: 1 ano)"). O **Score** parcial usa só qualificação e experiência por enquanto.

Inclui os dados mock de fábrica, **Turnos**, Vagas e os 10 Candidatos (com os casos de demo C1–C7 descritos na spec), os **Requisitos** como IDs canônicos com **Escolaridade** hierárquica, e o módulo de avaliação que recebe uma Vaga e devolve o ranking (seam 2 da spec).

**Blocked by:** 01

**Status:** resolved

- [x] Tela 1 lista só as Vagas ABERTAS, com cargo, setor e turno; clicar abre a vaga
- [x] Tela 2 mostra cabeçalho da Vaga (cargo, setor, turno com entrada/saída, requisitos obrigatórios e desejáveis)
- [x] Qualificação: obrigatório peso 2, desejável peso 1; Técnico/Superior atende Ensino Médio
- [x] Experiência soma só meses nas áreas da Vaga, limitada a 100
- [x] Ranking ordenado pelo Score parcial
- [x] Testes do módulo de avaliação cobrem qualificação e experiência (ex.: C3 sem NR-12, C1 100% apto)
- [x] Deploy atualizado

## Comments

- Resolvido. Requisitos com IDs canônicos; V4 (FECHADA) existe só para provar o filtro da Tela 1. O Score parcial soma só as contribuições de qualificação e experiência; o ticket 03 acrescenta transporte e proximidade. As coordenadas dos candidatos já foram pensadas para os casos de demo, mas as linhas (ticket 03) devem ser desenhadas em volta delas.
