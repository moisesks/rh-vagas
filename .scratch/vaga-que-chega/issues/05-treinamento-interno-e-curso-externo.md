# 05: Treinamento interno e curso externo

**What to build:** Para cada **Requisito** faltante (obrigatório ou desejável), o ranking sugere o **Treinamento interno** que cobre, se a turma começa antes da admissão da Vaga ("NR-12 → Treinamento interno de Segurança em Máquinas · 8h · turma 08/12 · custo zero · 6 vagas"); senão, sugere o **Curso externo**. O **Score potencial** passa a contar como atendidos os requisitos cobertos por treinamento interno.

Inclui os dados mock dos treinamentos internos (T1–T4) e dos cursos externos. As vagas na turma só aparecem, sem reserva.

**Blocked by:** 02

**Status:** resolved

- [x] Testes do módulo de avaliação: C3 sem NR-12 recebe T1 e Score potencial > Score; na V3, NR-10 faltante sugere o curso externo porque o T4 é depois da admissão; T3 cobre o desejável "Leitura de desenho técnico"
- [x] Ensino Médio faltante aparece sem sugestão de curso
- [x] Sugestões visíveis na linha do candidato
- [x] Deploy atualizado

## Comments

- Resolvido. C3 na V1: T1 (NR-12) e T3 (desejável) → score 66, potencial 87. Na V3, NR-10 vai para o curso externo (T4 só em 20/01). Requisitos sem curso (Ensino Médio, CLP, diagramas, CNH, técnico) aparecem como "sem curso cadastrado". O score potencial junta treinamento interno e turno alternativo.
