# 08: Filtros, ordenações e barra de score

**What to build:** No ranking, o recrutador pode filtrar ("só viáveis de transporte", "só 100% aptos", "parada a até X m", "incluir realocáveis / cobertos por treinamento interno") e ordenar (Score, rota mais próxima, menor tempo de deslocamento, experiência). Cada linha ganha uma barra empilhada mostrando quanto qualificação, experiência, transporte e proximidade contribuem para o Score.

**Blocked by:** 04, 05

**Status:** resolved

- [x] Os 4 filtros funcionam e podem ser combinados
- [x] As 4 ordenações funcionam; "rota mais próxima" coloca C3 no topo da V1
- [x] Barra empilhada soma o Score do candidato
- [x] Deploy atualizado

## Comments

- Parte dos filtros já entrou junto com o ticket 04: nível de ensino, distância até a parada (até 200/400/600/800 m), turnos disponíveis e só quem se candidatou. Ainda faltam: "só viáveis de transporte", "só 100% aptos", "incluir realocáveis / cobertos por treinamento", as 4 ordenações e a barra de score empilhada.
- Resolvido. Filtros da vaga: só viáveis, só 100% aptos (obrigatórios), incluir realocáveis e cobertos por treinamento interno (ligado por padrão). Ordenações: score, rota mais próxima, menor deslocamento, experiência. Barra empilhada com a contribuição de cada critério. Para a demo, C3 passou de 101 m para 58 m da parada (antes C6 e C8 ficavam na frente).
