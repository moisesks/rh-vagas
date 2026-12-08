# 06: Ponto no Painel e nos Relatórios

**Status:** resolved
**Blocked by:** None

O Painel e os Relatórios ainda não mostram nada do ponto.

- [x] Painel: cartões com hora extra do dia, pontos incompletos e e-mails do agente, com link para a aba Ponto
- [x] Relatórios: hora extra por setor e ocorrências por gatilho, com exportação em CSV (reaproveitar `lib/csv.ts`)

## Comments

- Painel: cartão "Ponto do dia" no alto da coluna da direita (`app/_components/ResumoPonto.tsx`). Relatórios: tabela por setor, e-mails por automação e botão "Espelho em CSV" (`app/relatorios/RelatorioPonto.tsx`, `espelhoParaCsv` em `lib/csv.ts`).
