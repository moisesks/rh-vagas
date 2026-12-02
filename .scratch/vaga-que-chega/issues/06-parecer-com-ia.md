# 06: Parecer com IA

**What to build:** Um botão "Explicar com IA" em cada Candidato do ranking mostra um **Parecer** de até 2 frases em português: se vale chamar para entrevista, o principal ponto forte e o principal risco, o treinamento/curso que resolve o requisito faltante e a recomendação de turno alternativo quando Realocável. A rota no servidor recebe a Vaga, o Candidato e a avaliação já calculada e chama um modelo Claude via Vercel AI Gateway com o prompt do sistema do briefing. Sem chave ou em caso de erro, devolve um parecer montado por template com os mesmos dados.

**Blocked by:** 04, 05

**Status:** resolved

- [x] Botão gera o parecer para o candidato da linha
- [x] A IA não recebe nada para calcular, só resultados prontos; o prompt proíbe idade, gênero, origem e características pessoais
- [x] Chave só via ambiente (OIDC na Vercel, chave local em desenvolvimento), nunca no código
- [x] Sem chave, o fallback por template responde e a demo não trava
- [x] Deploy atualizado e o parecer funciona na URL publicada

## Comments

- Resolvido com fallback. A rota recebe só vagaId e candidatoId e recalcula a avaliação no servidor; a IA recebe fatos já calculados, sem nome nem endereço. Modelo: anthropic/claude-haiku-5.5 via AI Gateway (OIDC).
- Pendente do usuário: o AI Gateway respondeu 403 "requires a valid credit card on file". Enquanto não houver cartão cadastrado na conta Vercel, todo parecer sai pelo template (aparece como "Parecer automático"). Depois de cadastrar, funciona sem mudar código; o caminho com IA ainda não foi visto funcionando.
