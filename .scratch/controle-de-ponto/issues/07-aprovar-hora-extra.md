# 07: Gestor aprova ou recusa a hora extra no sistema

**Status:** resolved
**Blocked by:** None

O e-mail de hora extra diz "aprove ou recuse no sistema de ponto", mas ainda não existe esse botão.

- [x] Na aba Ponto, o perfil Gestor vê "Aprovar" e "Recusar" em cada hora extra
- [x] A decisão fica salva no navegador (como as candidaturas) e aparece no espelho
- [x] Recrutador e Gestor veem quem decidiu e quando

## Comments

- Nova permissão `aprovarHoraExtra`, só do perfil Gestor (rótulo mudou de "Gestor (só leitura)" para "Gestor (aprova hora extra)"). Decisões em `vqc:horas-extras`, lógica em `lib/horaExtra.ts`. O CSV do espelho traz a situação (Aprovada, Recusada, Pendente).
