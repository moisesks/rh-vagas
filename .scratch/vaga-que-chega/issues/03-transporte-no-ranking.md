# 03: Transporte no ranking

**What to build:** Cada Candidato no ranking passa a mostrar a **Situação de transporte** no **Turno principal** (Viável / Apertado / Inviável) com resumo ("Linha 25 · parada a 350 m · chega 05:20 · 20 min de folga · volta 14:15") e a parada mais próxima ("🚏 Parada a 350 m · Linha 25"). O **Score** fica completo (qualificação 35%, experiência 20%, transporte 30%, proximidade 15%, pesos num módulo de configuração), e Inviáveis vão para o fim da lista com o motivo visível.

Inclui os dados mock das 4 **Linhas** (L25, L40, L12, L08) e o módulo de transporte (seam 1 da spec) com todas as regras: Haversine × 1,3, caminhada a 80 m/min, paradas até 800 m, uma linha só, ida = último ônibus com folga ≥ 10 min, volta = primeiro ônibus até 45 min, classificação por folga e tempo de ida, e a **Volta noturna** do 2º turno (desembarque na porta até 1.500 m da linha).

**Blocked by:** 02

**Status:** resolved

- [x] Testes do módulo de transporte: Viável; Apertado por folga de 12 min (C4 na V2); Inviável sem parada a 800 m; Inviável porque só a L08 atende (C7); sem ônibus de ida a tempo (C2 no 1º turno); Volta noturna dentro e além de 1.500 m
- [x] Proximidade por faixas (100/80/50/20/0) usando a parada de ida
- [x] Candidato sem disponibilidade no Turno principal tem transporte e proximidade = 0 no Score
- [x] Volta noturna aparece como "🌙 Volta 22:35 · desembarque na porta"
- [x] Inviáveis no fim do ranking, com o motivo
- [x] Deploy atualizado

## Comments

- Resolvido. Linhas desenhadas em volta das coordenadas dos candidatos: C1 chega 05:20 (L25), C2 sem ida no 1º turno e viável no 2º (L40, 13:35), C4 apertado com 12 min de folga (L12), C7 só tem a L08. C2 fica com score 58 na V1.
- A parada de referência para a proximidade é a de ida ou, sem ida, a mais próxima de uma linha que passa na fábrica.
- Volta noturna pode usar qualquer linha com parada a até 1.500 m da casa; como a ida exige parada a até 800 m, o limite de 1.500 m só faz diferença na volta isolada (coberto nos testes).
